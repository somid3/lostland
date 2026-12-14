"""Listen for the language that is sung, and optionally for the words, with a speech model (Whisper, run by faster-whisper). Optional, like
Essentia: whisper_worker.py runs in a separate process in a separate virtual environment, so that the analyzer itself never imports
the speech model's libraries. SETUP-MAC.md has the steps. The analyzer never downloads anything: the model is fetched once, by the owner
(fetch-whisper-model.sh), and the worker only ever loads it from its folder.

Two blocks of a store entry come out of one listening:
  language   which language the singing is in: several stretches of the recording vote (language_vote.py); the block keeps the tool,
             version, model, how many stretches were asked and held a voice, the mean probabilities, the winner, its confidence and the
             share of stretches that agree. It is compared with the record's stated `lang` in measured.py, and never written over it.
  lyrics     only with --lyrics: the model writes down the words of the stretches that hold a voice; they are compared with the texts
             of texts.json (lyrics_match.py) and THROWN AWAY. The block keeps scores and the keys of texts, never a word that was heard.
             The words are a copy of what somebody else sings, which may be under copyright: they are held in memory for this comparison
             only, are not logged (an error message quotes the program's error output, never its answer), and are not stored or published.
`auto` runs Whisper when it is set up, else the run goes on without it and says why in the report."""
import json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'song-catalog'))
import language_vote as LV  # noqa: E402
from measure_librosa import ffmpeg_wav  # noqa: E402

WORKER = os.path.join(HERE, 'whisper_worker.py')
SENTINEL = 'WHISPER-RESULT '
HOME = os.path.expanduser('~/Lostland')
DEFAULTS = {
    'mode': 'auto',
    'models': os.path.join(HOME, 'whisper-models'),
    'python': os.path.join(HOME, 'whisper-venv', 'bin', 'python'),
    'model': 'large-v3',
    'windows': LV.COUNT,
    'timeout': 1800,
}


class WhisperError(Exception):
    pass


def settings(**override):
    """The settings: defaults, then LOSTLAND_WHISPER / _MODELS / _PYTHON / _MODEL from the environment, then override."""
    s = dict(DEFAULTS)
    for key, env in (('mode', 'LOSTLAND_WHISPER'), ('models', 'LOSTLAND_WHISPER_MODELS'), ('python', 'LOSTLAND_WHISPER_PYTHON'), ('model', 'LOSTLAND_WHISPER_MODEL')):
        if os.environ.get(env):
            s[key] = os.path.expanduser(os.environ[env])
    s.update({k: v for k, v in override.items() if v is not None})
    return s


def _run(cmd, timeout):
    """Run the worker. HF_HUB_OFFLINE keeps the Hugging Face library from touching the network whatever it is asked (the worker also loads
    only from the models folder)."""
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, env={**os.environ, 'HF_HUB_OFFLINE': '1', 'HF_HUB_DISABLE_TELEMETRY': '1'})
    except subprocess.TimeoutExpired:
        raise WhisperError(f'{os.path.basename(cmd[0])} did not finish within {timeout} seconds')
    except OSError as e:
        raise WhisperError(f'cannot run {cmd[0]}: {e}')


# what the owner is told to run, once, with their OK: nothing in the analyzer runs these
MODEL_SIZES = {'large-v3': 'about 3.1 GB', 'turbo': 'about 1.6 GB', 'small': 'about 0.5 GB', 'base': 'about 0.15 GB'}


def install_line():
    return 'python3.12 -m venv ~/Lostland/whisper-venv && ~/Lostland/whisper-venv/bin/pip install -r tasks/music-analyzer/requirements-whisper.txt'


def model_line(model):
    return 'bash tasks/music-analyzer/fetch-whisper-model.sh' + ('' if model == DEFAULTS['model'] else f' ~/Lostland/whisper-models {model}')


def parse_result(stdout):
    """The JSON the worker printed after its sentinel (the last such line), or None."""
    for line in reversed((stdout or '').splitlines()):
        if line.startswith(SENTINEL):
            return json.loads(line[len(SENTINEL):])
    return None


def check(cfg):
    """(the worker's answer to --check, why not): the answer is a dict ({ok, faster-whisper, model, problems}), or None with the reason."""
    if cfg['mode'] == 'off':
        return None, 'Whisper is switched off'
    py = cfg['python']
    if not (os.path.isfile(py) and os.access(py, os.X_OK)):
        return None, f'no Python for Whisper at {py} (SETUP-MAC.md, "Optional: Whisper")'
    try:
        r = _run([py, WORKER, '--models', cfg['models'], '--model', cfg['model'], '--check'], 180)
    except WhisperError as e:
        return None, str(e)
    got = parse_result(r.stdout)
    if got is None:
        return None, f'the Whisper environment did not answer: {(r.stderr or "").strip()[-200:] or "no output"}'
    return got, ''


def ready(cfg):
    """(ready, why not). 'off' is a way of being not ready, with its reason."""
    got, why = check(cfg)
    if got is None:
        return False, why
    return (True, '') if got.get('ok') else (False, '; '.join(got.get('problems') or ['not ready']))


def listen(cfg, audio_path, lyrics=False, hint=None, ffmpeg='ffmpeg', work_dir=None, candidates=None):
    """The worker's raw answer for one file: {tool, version, model, seconds, windows: [{start, length, voice, probs, text?}], lyricsLanguage}.
    `candidates` are the language codes the vote for the language of the words is restricted to.
    The audio is first made a 16 kHz mono WAV in a temporary folder (deleted after). With lyrics, `windows[i]['text']` holds the words that
    were heard: the caller compares them and drops them."""
    with tempfile.TemporaryDirectory(prefix='.analyzer-', dir=work_dir) as d:
        wav = os.path.join(d, 'audio.wav')
        ffmpeg_wav(audio_path, wav, 16000, ffmpeg)
        cmd = [cfg['python'], WORKER, '--models', cfg['models'], '--model', cfg['model'], '--windows', str(cfg['windows'])]
        if lyrics:
            cmd.append('--lyrics')
            if hint:
                cmd += ['--hint', hint]
            if candidates:
                cmd += ['--candidates', ','.join(candidates)]
        r = _run(cmd + [wav], cfg['timeout'])
    got = parse_result(r.stdout)
    if r.returncode != 0 or got is None:
        raise WhisperError(f'Whisper failed: {(r.stderr or "").strip()[-300:] or "no answer"}')       # the error output only: the answer may hold the words sung
    return got


def language_block(raw, today, candidates=None, min_share=LV.MIN_SHARE):
    """The block for entry['language']: who listened, then the vote of the stretches (language_vote.vote), restricted to `candidates` when
    they are given. None when no stretch was asked."""
    if not raw.get('windows'):
        return None
    return {'tool': raw['tool'], 'version': raw['version'], 'model': raw['model'], 'date': today,
            **LV.vote(raw['windows'], candidates=candidates, min_share=min_share)}


def lyrics_block(raw, record, corpus, rules, today):
    """The block for entry['lyrics']: how much the words heard look like the texts (lyrics_match.Corpus.compare), with scores and text keys only.
    None when no word was written down or too little to compare. The words are not in the block, nor in anything that is returned."""
    language = raw.get('lyricsLanguage')
    heard = [w['text'] for w in raw.get('windows') or [] if (w.get('text') or '').strip()]
    if not language or not heard:
        return None
    got = corpus.compare(' '.join(heard), record.get('texts') or [], lang=language, rules=(rules or {}).get('lyrics'))
    if got is None:
        return None
    return {'tool': raw['tool'], 'version': raw['version'], 'model': raw['model'], 'date': today, 'language': language, 'windows': len(heard),
            'grams': got['grams'], 'verdict': got['verdict'], 'stated': got['stated'], 'closest': got['closest']}
