"""Measure a recording with librosa: tempo (with a confidence), duration and loudness. Offline; nothing is sent anywhere.

The audio is decoded by ffmpeg to mono 22.05 kHz 16-bit WAV (a WAV that already is that is read as it is), read with the
standard library, and measured. Only the tempo needs librosa (imported when it is used); duration, loudness, the tempo from beat
times and the confidence are plain numpy, so they are tested without librosa.

Tempo. librosa finds the beats (librosa.beat.beat_track on the onset strength). Its own tempo is a whole number of frames
between beats, which is up to 3 BPM off, so the tempo reported is 60 / the mean interval of the beats found (an interval that is
not within 35% of the median, a skipped or doubled beat, is left out of the mean). A steady track is then right to a fraction of a BPM.
Class: slow / medium / fast by the thresholds of src/data/song-catalog/measurement-rules.json (slow under 76, fast from 120).

Confidence of the tempo, in [0, 1], the product of four numbers in [0, 1]. Heuristic, not calibrated on a set of songs yet:
  steadiness  the share of beat intervals within 10% of the median interval (a steady pulse is 1, rubato is lower)
  agreement   1 when librosa's separate global tempo estimate is within 6% of the tempo, 0.5 when it is half or double,
              0.3 when it is something else
  octave      1 - 0.5 * (strength of the double tempo / strength of the tempo): a song with an eighth-note pulse as strong
              as its beat may be felt at half the tempo reported
  strength    the periodicity at the tempo (mean tempogram, 0..1), full credit from 0.4: noise has none
"""
import datetime, math, os, shutil, subprocess, sys, tempfile, wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'song-catalog'))
from measured import tempo_class  # noqa: E402  (one definition of the classes, shared with the catalog)

SR = 22050
HOP = 512
MIN_SECONDS = 8          # a shorter recording has too few beats to say a tempo
STEADY_WITHIN = 0.10
AGREE_WITHIN = 0.06
FULL_STRENGTH = 0.4


class AudioError(Exception):
    pass


# ---------- decoding ----------
def ffmpeg_wav(path, out_path, sr, ffmpeg='ffmpeg'):
    """Decode any audio file ffmpeg reads to a mono 16-bit WAV at sr. Raises AudioError when it cannot be done.
    (The mono downmix is ffmpeg's own, so the loudness of a stereo file is that of the downmix, within a few dB.)"""
    if not shutil.which(ffmpeg):
        raise AudioError(f'ffmpeg was not found ({ffmpeg}): install it (brew install ffmpeg)')
    r = subprocess.run([ffmpeg, '-v', 'error', '-nostdin', '-y', '-i', path, '-vn', '-ac', '1', '-ar', str(sr),
                        '-sample_fmt', 's16', '-f', 'wav', out_path], capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(out_path):
        raise AudioError(f'ffmpeg could not read {os.path.basename(path)}: {r.stderr.strip()[-300:]}')


def decode(path, sr=SR, ffmpeg='ffmpeg'):
    """(samples float32 in [-1, 1], sr): mono, 16-bit, at sr. A WAV that already is that is read as it is."""
    try:
        with wave.open(path, 'rb') as w:
            if w.getnchannels() == 1 and w.getsampwidth() == 2 and w.getframerate() == sr and w.getcomptype() == 'NONE':
                return _pcm16(w.readframes(w.getnframes())), sr
    except (wave.Error, EOFError, OSError):
        pass                         # not a plain WAV: ffmpeg reads it
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'audio.wav')
        ffmpeg_wav(path, out, sr, ffmpeg)
        with wave.open(out, 'rb') as w:
            return _pcm16(w.readframes(w.getnframes())), w.getframerate()


def _pcm16(raw):
    return np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768.0


# ---------- loudness and duration (numpy only) ----------
def db(x):
    return 20.0 * math.log10(max(float(x), 1e-9))


def loudness(y, sr, block=0.5, floor_db=-60.0):
    """{rmsDb, peakDb, dynamicRangeDb}: level of the whole recording (energy), its highest sample, and the spread of the level of
    half-second blocks (95th minus 10th percentile, blocks below -60 dBFS are silence and not counted). Decibels relative to full scale."""
    y = np.asarray(y, dtype=np.float64)
    if y.size == 0:
        raise AudioError('the recording has no samples')
    n = max(1, int(block * sr))
    blocks = [db(math.sqrt(float(np.mean(y[i:i + n] ** 2)))) for i in range(0, len(y) - n + 1, n)] or [db(math.sqrt(float(np.mean(y ** 2))))]
    live = [b for b in blocks if b > floor_db] or blocks
    return {'rmsDb': round(db(math.sqrt(float(np.mean(y ** 2)))), 1), 'peakDb': round(db(float(np.max(np.abs(y)))), 1),
            'dynamicRangeDb': round(float(np.percentile(live, 95) - np.percentile(live, 10)), 1)}


# ---------- tempo from beat times, and its confidence (numpy only) ----------
def beat_tempo(beat_times):
    """(bpm, steadiness) from beat times in seconds, or None with fewer than 4 beats. bpm = 60 / the mean of the intervals
    within 35% of the median interval; steadiness = the share of intervals within 10% of the median."""
    t = np.asarray(beat_times, dtype=float)
    if t.size < 4:
        return None
    ibi = np.diff(t)
    med = float(np.median(ibi))
    if med <= 0:
        return None
    inliers = ibi[np.abs(ibi - med) <= 0.35 * med]
    if inliers.size < 3:
        return None
    return 60.0 / float(inliers.mean()), float(np.mean(np.abs(ibi - med) <= STEADY_WITHIN * med))


def _strength_at(strengths, freqs, bpm):
    """The periodicity (0..1) at a tempo: the highest of the tempogram bin nearest to it and its two neighbours (lag 0 is excluded)."""
    f = np.asarray(freqs, dtype=float)
    if not np.isfinite(bpm) or bpm < np.nanmin(f[1:]) * 0.9 or bpm > np.nanmax(f[1:]) * 1.1:
        return 0.0
    i = 1 + int(np.argmin(np.abs(f[1:] - bpm)))
    return float(np.max(np.asarray(strengths, dtype=float)[max(1, i - 1):i + 2]))


def tempo_confidence(steadiness, bpm, global_bpm, strengths, freqs):
    """(confidence, details) for a tempo, as described at the top of this file."""
    ratio = global_bpm / bpm if bpm else 0.0
    if abs(ratio - 1) <= AGREE_WITHIN:
        agree = 1.0
    elif abs(ratio - 2) <= 2 * AGREE_WITHIN or abs(ratio - 0.5) <= AGREE_WITHIN:
        agree = 0.5
    else:
        agree = 0.3
    s_main = _strength_at(strengths, freqs, bpm)
    s_double = _strength_at(strengths, freqs, 2 * bpm)
    octave = 1.0 - 0.5 * min(1.0, s_double / s_main) if s_main > 0 else 0.0
    strength = min(1.0, s_main / FULL_STRENGTH)
    conf = max(0.0, min(1.0, steadiness * agree * octave * strength))
    return conf, {'steadiness': round(steadiness, 3), 'agreement': agree, 'octave': round(octave, 3), 'strength': round(strength, 3),
                  'globalBpm': round(float(global_bpm), 1)}


# ---------- librosa ----------
def analyze_tempo(y, sr):
    """{bpm, confidence, details} of a recording, or None when no steady beat was found. Needs librosa."""
    import librosa
    onset = librosa.onset.onset_strength(y=y, sr=sr, hop_length=HOP)
    if not np.any(onset > 0):
        return None
    _, beats = librosa.beat.beat_track(onset_envelope=onset, sr=sr, hop_length=HOP)
    found = beat_tempo(librosa.frames_to_time(beats, sr=sr, hop_length=HOP))
    if not found:
        return None
    bpm, steady = found
    global_bpm = float(np.atleast_1d(librosa.feature.tempo(onset_envelope=onset, sr=sr, hop_length=HOP))[0])
    tg = librosa.feature.tempogram(onset_envelope=onset, sr=sr, hop_length=HOP)
    freqs = librosa.tempo_frequencies(tg.shape[0], sr=sr, hop_length=HOP)
    conf, details = tempo_confidence(steady, bpm, global_bpm, tg.mean(axis=1), freqs)
    return {'bpm': round(bpm, 1), 'confidence': round(conf, 3), 'details': {**details, 'beats': int(len(beats))}}


def measure(path, ffmpeg='ffmpeg', today=None):
    """What librosa and numpy find in one file: {'audio': {seconds, rmsDb, peakDb, dynamicRangeDb}, 'tempo': {...} or None}.
    Raises AudioError when the file cannot be read."""
    y, sr = decode(path, SR, ffmpeg)
    out = {'audio': {'seconds': round(len(y) / sr, 1), **loudness(y, sr)}, 'tempo': None}
    if len(y) / sr < MIN_SECONDS:
        return out
    import librosa
    t = analyze_tempo(y, sr)
    if t:
        out['tempo'] = {'tool': 'librosa', 'version': librosa.__version__, 'model': 'beat_track',
                        'date': today or datetime.date.today().isoformat(), **t}
    return out


def class_of(bpm, rules):
    return tempo_class(bpm, rules)
