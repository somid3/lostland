"""Listen with Essentia, optionally: genre, instruments, mood, voice and who sings. Runs essentia_worker.py in a separate process,
so that the analyzer itself never imports TensorFlow. Two ways to run it (SETUP-MAC.md):
  native   a separate virtual environment with essentia-tensorflow (a macOS arm64 wheel exists; no emulation)
  docker   a container built from Dockerfile.essentia. On Apple Silicon it is an x86-64 container (essentia-tensorflow has no Linux
           arm64 wheel), run by emulation: slower, and TensorFlow may refuse to start there. Try native first.
`auto` picks native when it is ready, else docker when it is ready, else Essentia is skipped (the report says why) and the tempo and
loudness from librosa are still measured. The models are never downloaded by the analyzer: fetch-models.sh does, once, by the owner.

The worker's answer holds every label of every model. Here each label is mapped to a word of vocabulary.json by the label map of
measurement-rules.json; only mapped labels go on (to measurements.json); a label with no word is returned to the report and is not stored."""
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


def native_ready(cfg):
    """(ready, why not)."""
    py = cfg['python']
    if not (os.path.isfile(py) and os.access(py, os.X_OK)):
        return False, f'no Python for Essentia at {py} (SETUP-MAC.md, step "Essentia, native")'
    r = _run([py, WORKER, '--models', cfg['models'], '--check'], 120)
    got = parse_result(r.stdout)
    if got is None:
        return False, f'the Essentia environment did not answer: {(r.stderr or r.stdout).strip()[-200:]}'
    return (True, '') if got.get('ok') else (False, '; '.join(got.get('problems') or ['not ready']))


def docker_ready(cfg):
    d = cfg['docker']
    if not shutil.which(d):
        return False, 'docker is not installed'
    if _run([d, 'info'], 30).returncode != 0:
        return False, 'the Docker daemon is not running (open Docker Desktop or OrbStack)'
    if _run([d, 'image', 'inspect', cfg['image']], 30).returncode != 0:
        return False, f'the image {cfg["image"]} is not built (SETUP-MAC.md, step "Essentia, Docker")'
    r = _run([d, 'run', '--rm', '--platform', 'linux/amd64', '-v', f'{cfg["models"]}:/models:ro', '-v', f'{HERE}:/worker:ro', cfg['image'],
              'python', '/worker/essentia_worker.py', '--models', '/models', '--check'], 300)
    got = parse_result(r.stdout)
    if got is None:
        return False, f'the container did not answer: {(r.stderr or r.stdout).strip()[-200:]}'
    return (True, '') if got.get('ok') else (False, '; '.join(got.get('problems') or ['not ready']))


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
    return {'version': raw['essentia'], 'date': today, 'models': models}, unmapped
