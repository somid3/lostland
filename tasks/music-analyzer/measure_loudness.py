"""Loudness the way broadcasters and streaming services state it: EBU R128 (ITU-R BS.1770-4), measured by ffmpeg's ebur128 filter.

  lufs       integrated loudness of the whole recording, in LUFS (gated: silence and very quiet passages do not count)
  lra        loudness range, in LU: the spread between the quiet and the loud parts (the standard "dynamic range" of broadcasting)
  truePeak   the highest sample after oversampling, in dBFS (above 0 the file can clip when it is played or converted)

ffmpeg reads the file as it is, every channel (BS.1770 weights the channels; a mono downmix would read 3 to 6 LU low), a mono file as
"dual mono" (it is played on two speakers), and only ffmpeg is needed: it is installed already (the analyzer decodes with it), so this adds no package. Offline; nothing is sent
anywhere. The numbers are measurements, not judgments: no word of the catalog's vocabulary is made from them.
"""
import datetime, math, os, re, shutil, subprocess

TIMEOUT = 600
# peak=true: the true peak. dualmono=true: a mono file is measured as it sounds on two speakers (BS.1770 counts a lone channel as a
# centre speaker, 3 LU quieter than the same sound in stereo, and the songs of the site are played on two); stereo is not affected.
FILTER = 'ebur128=peak=true:dualmono=true'
FLOOR = -70.0              # the absolute gate of BS.1770: a recording that never rises above it has no integrated loudness
_NUM = r'(-?\d+(?:\.\d+)?|-?inf|nan)'
_SUMMARY = re.compile(r'Summary:')


class LoudnessError(Exception):
    pass


def _number(text, label, unit):
    """The number after `label` and before `unit` in the summary, as a float; None when it is absent or not a finite number."""
    m = re.search(rf'^\s*{label}\s+{_NUM}\s+{unit}\b', text, re.M)
    if not m:
        return None
    v = float(m.group(1))
    return v if math.isfinite(v) else None


def parse_summary(stderr):
    """{'lufs', 'lra', 'truePeak'} from what ffmpeg's ebur128 filter prints at the end (the text after its last "Summary:"), or None
    when there is no summary or no loudness in it (a silent file, or one shorter than the 400 ms the standard needs: ffmpeg says -70.0).
    A value that cannot be read is None: lra and truePeak may be missing while lufs is there, never the other way round."""
    parts = _SUMMARY.split(stderr or '')
    if len(parts) < 2:
        return None
    tail = parts[-1]
    lufs = _number(tail, 'I:', 'LUFS')
    if lufs is None or lufs <= FLOOR:       # -70.0 is what ffmpeg prints when nothing rose above the standard's absolute gate: silence
        return None
    return {'lufs': round(lufs, 1), 'lra': _round(_number(tail, 'LRA:', 'LU')), 'truePeak': _round(_number(tail, 'Peak:', 'dBFS'))}


def _round(x):
    return None if x is None else round(x, 1)


def ffmpeg_version(ffmpeg='ffmpeg', run=None):
    """The version ffmpeg says it is ('8.0.1'), or None."""
    try:
        r = (run or subprocess.run)([ffmpeg, '-version'], capture_output=True, text=True, timeout=30, stdin=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError):
        return None
    m = re.match(r'ffmpeg version (\S+)', (r.stdout or '').strip())
    return m.group(1) if m else None


def has_filter(ffmpeg='ffmpeg', run=None):
    """Whether this ffmpeg has the ebur128 filter (a build made without libebur128-less filters is rare, but `doctor` says so)."""
    try:
        r = (run or subprocess.run)([ffmpeg, '-hide_banner', '-filters'], capture_output=True, text=True, timeout=30, stdin=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError):
        return False
    return re.search(r'\sebur128\s', r.stdout or '') is not None


def measure(path, ffmpeg='ffmpeg', today=None, run=None):
    """The loudness block of a store entry: {tool, version, model, date, lufs, lra, truePeak}, or None for a recording with no
    loudness to measure (silent, or too short). Raises LoudnessError when ffmpeg cannot read the file."""
    if not shutil.which(ffmpeg):
        raise LoudnessError(f'ffmpeg was not found ({ffmpeg}): install it (brew install ffmpeg)')
    try:
        r = (run or subprocess.run)([ffmpeg, '-hide_banner', '-nostats', '-nostdin', '-i', path, '-vn', '-filter_complex', FILTER,
                                     '-f', 'null', '-'], capture_output=True, text=True, timeout=TIMEOUT, stdin=subprocess.DEVNULL)
    except subprocess.TimeoutExpired:
        raise LoudnessError(f'ffmpeg did not finish measuring {os.path.basename(path)} within {TIMEOUT} seconds')
    if r.returncode != 0:
        raise LoudnessError(f'ffmpeg could not measure {os.path.basename(path)}: {(r.stderr or "").strip()[-300:]}')
    got = parse_summary(r.stderr)
    if got is None:
        return None
    return {'tool': 'ffmpeg', 'version': ffmpeg_version(ffmpeg, run) or 'unknown', 'model': 'ebur128',
            'date': today or datetime.date.today().isoformat(), **got}
