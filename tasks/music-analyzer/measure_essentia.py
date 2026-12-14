"""Listen with Essentia, optionally: genre, instruments, mood, voice and who sings, and (with the optional models) how acoustic, danceable,
calm or lively and sad or happy it sounds, and the key. Runs essentia_worker.py in a separate process,
so that the analyzer itself never imports TensorFlow. Two ways to run it (SETUP-MAC.md):
  native   a separate virtual environment with essentia-tensorflow (a macOS arm64 wheel exists; no emulation)
  docker   a container built from Dockerfile.essentia. On Apple Silicon it is an x86-64 container (essentia-tensorflow has no Linux
           arm64 wheel), run by emulation: slower, and TensorFlow may refuse to start there. Try native first.
`auto` picks native when it is ready, else docker when it is ready, else Essentia is skipped (the report says why) and the tempo and
loudness from librosa are still measured. The models are never downloaded by the analyzer: fetch-models.sh does, once, by the owner.

The worker's answer holds every label of every model. Here each label is mapped to a word of vocabulary.json by the label map of
measurement-rules.json; only mapped labels go on (to measurements.json); a label with no word is returned to the report and is not stored.
Numbers that are no word (acoustic, danceability, arousal, valence: the `scores` of the rules) are stored as numbers, with their model.
The key comes from two key profiles that are asked separately; the tonic and mode are written only where they agree, and `agreement` says how
they agreed (key_block)."""
import json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'song-catalog'))
from measured import map_labels  # noqa: E402
from measure_librosa import ffmpeg_wav, AudioError  # noqa: E402

WORKER = os.path.join(HERE, 'essentia_worker.py')
SENTINEL = 'ESSENTIA-RESULT '
FIELD_OF = {'genres': 'genres', 'instruments': 'instruments', 'mood': 'mood', 'voice': 'voices', 'gender': 'voices'}
HOME = os.path.expanduser('~/Lostland')
DEFAULTS = {
    'mode': 'auto',
    'models': os.path.join(HOME, 'essentia-models'),
    'python': os.path.join(HOME, 'essentia-venv', 'bin', 'python'),
    'image': 'lostland-essentia',
    'docker': 'docker',
    'timeout': 1800,
}


class EssentiaError(Exception):
    pass


def settings(**override):
    """The settings: defaults, then LOSTLAND_ESSENTIA / _MODELS / _PYTHON / _IMAGE from the environment, then override."""
    s = dict(DEFAULTS)
    for key, env in (('mode', 'LOSTLAND_ESSENTIA'), ('models', 'LOSTLAND_ESSENTIA_MODELS'), ('python', 'LOSTLAND_ESSENTIA_PYTHON'),
                     ('image', 'LOSTLAND_ESSENTIA_IMAGE')):
        if os.environ.get(env):
            s[key] = os.path.expanduser(os.environ[env])
    s.update({k: v for k, v in override.items() if v is not None})
    return s


def install_line():
    """The line that makes the native environment (a download from PyPI, about 108 MB), for `doctor` and the guides."""
    return 'python3.12 -m venv ~/Lostland/essentia-venv && ~/Lostland/essentia-venv/bin/pip install -r tasks/music-analyzer/requirements-essentia.txt'


def models_line():
    """The line that fetches the model files (about 31 MB, the extras included), for `doctor` and the guides."""
    return 'bash tasks/music-analyzer/fetch-models.sh'


def _run(cmd, timeout):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        raise EssentiaError(f'{os.path.basename(cmd[0])} did not finish within {timeout} seconds')
    except OSError as e:
        raise EssentiaError(f'cannot run {cmd[0]}: {e}')


def parse_result(stdout):
    """The JSON the worker printed after its sentinel (the last such line), or None."""
    for line in reversed((stdout or '').splitlines()):
        if line.startswith(SENTINEL):
            return json.loads(line[len(SENTINEL):])
    return None


def _verdict(got):
    return (True, '') if got.get('ok') else (False, '; '.join(got.get('problems') or ['not ready']))


def native_check(cfg):
    """(the worker's answer to --check, why not): the answer is a dict, or None when the worker did not answer."""
    py = cfg['python']
    if not (os.path.isfile(py) and os.access(py, os.X_OK)):
        return None, f'no Python for Essentia at {py} (SETUP-MAC.md, "Optional: Essentia", native route)'
    r = _run([py, WORKER, '--models', cfg['models'], '--check'], 120)
    got = parse_result(r.stdout)
    if got is None:
        return None, f'the Essentia environment did not answer: {(r.stderr or r.stdout).strip()[-200:]}'
    return got, ''


def docker_check(cfg):
    d = cfg['docker']
    if not shutil.which(d):
        return None, 'docker is not installed'
    if _run([d, 'info'], 30).returncode != 0:
        return None, 'the Docker daemon is not running (open Docker Desktop or OrbStack)'
    if _run([d, 'image', 'inspect', cfg['image']], 30).returncode != 0:
        return None, f'the image {cfg["image"]} is not built (SETUP-MAC.md, "Optional: Essentia", Docker route)'
    r = _run([d, 'run', '--rm', '--platform', 'linux/amd64', '-v', f'{cfg["models"]}:/models:ro', '-v', f'{HERE}:/worker:ro', cfg['image'],
              'python', '/worker/essentia_worker.py', '--models', '/models', '--check'], 300)
    got = parse_result(r.stdout)
    if got is None:
        return None, f'the container did not answer: {(r.stderr or r.stdout).strip()[-200:]}'
    return got, ''


def native_ready(cfg):
    """(ready, why not)."""
    got, why = native_check(cfg)
    return _verdict(got) if got is not None else (False, why)


def docker_ready(cfg):
    got, why = docker_check(cfg)
    return _verdict(got) if got is not None else (False, why)


def pick(cfg):
    """(mode or None, why): the route Essentia will run by. mode is native or docker."""
    want = cfg['mode']
    if want == 'off':
        return None, 'Essentia is switched off'
    notes = []
    if want in ('auto', 'native'):
        ok, why = native_ready(cfg)
        if ok:
            return 'native', ''
        notes.append('native: ' + why)
    if want in ('auto', 'docker'):
        ok, why = docker_ready(cfg)
        if ok:
            return 'docker', ''
        notes.append('docker: ' + why)
    return None, '; '.join(notes)


def listen(cfg, mode, audio_path, ffmpeg='ffmpeg', work_dir=None):
    """The worker's raw answer for one file: {essentia, seconds, models: {key: {model, labels}}}. The audio is first made a 16 kHz
    mono WAV in a temporary folder (deleted after), so the worker never has to decode."""
    with tempfile.TemporaryDirectory(prefix='.analyzer-', dir=work_dir) as d:
        wav = os.path.join(d, 'audio.wav')
        ffmpeg_wav(audio_path, wav, 16000, ffmpeg)
        if mode == 'native':
            cmd = [cfg['python'], WORKER, '--models', cfg['models'], wav]
        else:
            cmd = [cfg['docker'], 'run', '--rm', '--platform', 'linux/amd64', '-v', f'{d}:/audio:ro', '-v', f'{cfg["models"]}:/models:ro',
                   '-v', f'{HERE}:/worker:ro', cfg['image'], 'python', '/worker/essentia_worker.py', '--models', '/models', '/audio/audio.wav']
        r = _run(cmd, cfg['timeout'])
    got = parse_result(r.stdout)
    if r.returncode != 0 or got is None:
        raise EssentiaError(f'Essentia ({mode}) failed: {(r.stderr or r.stdout).strip()[-300:]}')
    return got


KEY_PRIMARY = 'temperley'      # the profile whose tonic and mode are written when the profiles agree (made for classical music, nearest to hymns)


def scores_of(models, rules):
    """{name: {'model', 'value'}} for the `scores` of the rules that the worker's answer holds: the number that is the class `label` of the
    model of `head`, kept inside the scale of the score."""
    out = {}
    for name, spec in (rules.get('scores') or {}).items():
        if not isinstance(spec, dict):
            continue                                              # the "about" line
        m = models.get(spec['head'])
        v = ((m or {}).get('labels') or {}).get(spec['label'])
        if v is None:
            continue
        lo, hi = spec['scale']
        out[name] = {'model': m['model'], 'value': round(float(min(hi, max(lo, float(v)))), 3)}
    return out


def to_store(raw, rules, today):
    """(block for entry['essentia'], unmapped): the labels of the models turned into what is stored, and the labels that have no
    word of the vocabulary (at the report floor), for the report only."""
    models, unmapped = {}, []
    for key, field in FIELD_OF.items():
        m = (raw.get('models') or {}).get(key)
        if not m:
            continue
        _, kept, drop = map_labels(field, m.get('labels') or {}, rules)
        models[key] = {'model': m['model'], 'labels': kept}
        for label, p in sorted(drop.items(), key=lambda kv: -kv[1]):
            if p >= rules['reportUnmappedFrom']:
                unmapped.append({'field': field, 'model': m['model'], 'label': label, 'confidence': round(p, 3)})
    block = {'version': raw['essentia'], 'date': today, 'models': models}
    scores = scores_of(raw.get('models') or {}, rules)
    if scores:
        block['scores'] = scores
    return block, unmapped


NOTE_NUMBER = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10,
               'Bb': 10, 'B': 11}


def signature(tonic, mode):
    """The number (0 to 11) of the major key that has the same seven notes as the key: itself for a major key, the one three semitones above for a
    minor key (E minor and G major share one). None for a note this does not know."""
    n = NOTE_NUMBER.get(tonic)
    return None if n is None else (n if mode == 'major' else (n + 3) % 12)


def key_block(raw, today):
    """The block for entry['key'] from the answers of the key profiles ({profile: {tonic, mode, strength}}), or None when there are none.
    The profiles are two different guesses at the same thing, so their agreement is the evidence, and `agreement` says which kind it was:
      exact     all name the same tonic and mode: that is the key, with the smallest of their strengths as the confidence;
      tonic     the same tonic and not the same mode (as for music that is neither major nor minor, which is most of the music of Persia, Arabia and
                India, and chant): the tonic is kept, the mode is None and the confidence is halved;
      relative  a major key and its relative minor (G major and E minor): the same seven notes, only the tonic is in doubt, the commonest way key
                finders differ (MIREX gives a relative answer 0.3 of a right one): no tonic, no mode, half the confidence; the profiles say which two;
      none      anything else: no key.
    Heuristic, not calibrated on songs yet (on the first five real songs: 3 exact, 1 relative, 1 none)."""
    profiles = {name: {'tonic': p['tonic'], 'mode': p['mode'], 'strength': float(p['strength'])} for name, p in (raw.get('key') or {}).items()}
    if not profiles:
        return None
    first = profiles.get(KEY_PRIMARY) or next(iter(profiles.values()))
    same_tonic = all(p['tonic'] == first['tonic'] for p in profiles.values())
    same_mode = same_tonic and all(p['mode'] == first['mode'] for p in profiles.values())
    sigs = {signature(p['tonic'], p['mode']) for p in profiles.values()}
    strength = min(p['strength'] for p in profiles.values())
    if same_mode:
        agreement, tonic, mode, confidence = 'exact', first['tonic'], first['mode'], strength
    elif same_tonic:
        agreement, tonic, mode, confidence = 'tonic', first['tonic'], None, strength * 0.5
    elif len(sigs) == 1 and None not in sigs:
        agreement, tonic, mode, confidence = 'relative', None, None, strength * 0.5
    else:
        agreement, tonic, mode, confidence = 'none', None, None, 0.0
    return {'tool': 'essentia', 'version': raw['essentia'], 'model': 'KeyExtractor ' + '+'.join(profiles), 'date': today, 'tonic': tonic, 'mode': mode,
            'confidence': round(confidence, 3), 'agreement': agreement, 'profiles': profiles}


def to_blocks(raw, rules, today):
    """What the analyzer takes from one listening: {'essentia': block, 'unmapped': [...], 'key': block or None, 'warnings': [...]}.
    A warning says which optional model or the key the worker had to leave out, and why."""
    block, unmapped = to_store(raw, rules, today)
    return {'essentia': block, 'unmapped': unmapped, 'key': key_block(raw, today),
            'warnings': [f'Essentia left out {name}: {why}' for name, why in sorted((raw.get('skipped') or {}).items())]}
