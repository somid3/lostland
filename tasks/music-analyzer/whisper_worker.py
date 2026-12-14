#!/usr/bin/env python3
"""Runs where faster-whisper is installed (a separate virtual environment, SETUP-MAC.md): it is the only code that imports it. The analyzer
starts it as a separate process and reads one line of JSON from it.

  whisper_worker.py --models DIR [--model NAME] AUDIO.wav [--windows N] [--lyrics] [--hint LANG] [--candidates fa,en,...]
      listen to a 16 kHz mono WAV and print  WHISPER-RESULT {json}
  whisper_worker.py --models DIR [--model NAME] --check
      say whether faster-whisper, its voice detector and the model files are all here

What it does with a recording. It picks N stretches of 30 seconds spread over the middle of it (language_vote.plan_windows); for each it
measures how many seconds hold a voice (the voice detector that comes with faster-whisper) and asks the speech model which language it hears,
with the probability of every language it gives more than a sliver to. With --lyrics it then lets the model write down the words of the
stretches that hold a voice, in the language the stretches voted for (the vote restricted to --candidates, the languages the catalog
uses; else --hint, the language the catalog states, else none: then nothing is written down). The words go
back to the analyzer on the standard output, in memory and nowhere else: this program writes no file and keeps no log of them, and the
analyzer compares them with the texts the catalog holds and throws them away.
The model is only ever loaded from the folder given (local_files_only): a missing model is an error, never a download. Nothing here reads
the catalog or opens the network."""
import argparse, json, os, sys, time, wave

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import language_vote as LV  # noqa: E402

SENTINEL = 'WHISPER-RESULT '
DEFAULT_MODEL = 'large-v3'      # language identification improves with the size of the model; `turbo` is the faster one for the words
RATE = 16000
LYRICS_CONFIDENT = 0.5      # the language of the words written down is the voted one only from this probability; else the catalog's hint
SLIVER = 0.001              # a language with less probability than this is left out of the answer about a stretch
NO_SPEECH = 0.9             # a stretch of words the model itself thinks is not speech (its no-speech probability above this) is dropped (LyricWhiz)
COMPRESSION = 2.4           # a stretch of words that gzips better than this is the model repeating itself, not a song: dropped. Whisper's own cut (its
                            # paper); seen on real singing: loops with ratios of 12 and 16 that carried a no-speech probability of only 0.6 to 0.8


def say(obj):
    print(SENTINEL + json.dumps(obj, ensure_ascii=False), flush=True)


def read_wav(path):
    """(samples as float32 in [-1, 1], seconds) of a 16 kHz mono 16-bit WAV."""
    import numpy as np
    with wave.open(path, 'rb') as w:
        if (w.getframerate(), w.getnchannels(), w.getsampwidth()) != (RATE, 1, 2):
            raise ValueError(f'{os.path.basename(path)} is not a {RATE} Hz mono 16-bit WAV')
        data = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32) / 32768.0
    return data, len(data) / RATE


def readable(segments):
    """The words of the segments that are worth comparing, joined: not those the model itself thinks are not speech (no-speech probability above
    NO_SPEECH) and not those that are a loop (compression ratio above COMPRESSION). With a single temperature the model never decodes a loop again,
    so the worker leaves it out; a segment without these numbers is kept."""
    kept = (s.text.strip() for s in segments if (getattr(s, 'no_speech_prob', 0.0) or 0.0) <= NO_SPEECH and (getattr(s, 'compression_ratio', 0.0) or 0.0) <= COMPRESSION)
    return ' '.join(t for t in kept if t).strip()


class Engine:
    """faster-whisper, on the CPU (it has no Apple GPU route), quantised to 8 bits. The three questions the worker asks."""

    def __init__(self, models_dir, name):
        from faster_whisper import WhisperModel
        self.name = name
        self.model = WhisperModel(name, device='cpu', compute_type='int8', download_root=models_dir, local_files_only=True)

    def voice_seconds(self, chunk):
        from faster_whisper.vad import VadOptions, get_speech_timestamps
        stamps = get_speech_timestamps(chunk, VadOptions(min_silence_duration_ms=500, speech_pad_ms=100))
        return sum(s['end'] - s['start'] for s in stamps) / RATE

    def languages(self, chunk):
        """{code: probability} of the languages the model gives more than a sliver to, for a stretch (they add up to 1 over all of them)."""
        _, _, ranked = self.model.detect_language(chunk, vad_filter=False, language_detection_segments=1)
        return {code: round(float(p), 4) for code, p in sorted(ranked, key=lambda cp: -cp[1]) if p >= SLIVER}

    def words(self, chunk, language):
        segments, _ = self.model.transcribe(chunk, language=language, task='transcribe', beam_size=1, temperature=0.0, condition_on_previous_text=False,
                                            vad_filter=True, without_timestamps=True)
        return readable(segments)


def listen(engine, samples, seconds, count=LV.COUNT, length=LV.LENGTH, lyrics=False, hint=None, candidates=None):
    """The answer for one recording: {'windows': [{'start', 'length', 'voice', 'probs', 'text' (with lyrics, only where a voice was heard)}],
    'lyricsLanguage': the language the words were written down in, or None}. `engine` answers voice_seconds, languages and words about a chunk
    of samples."""
    chunks, windows = [], []
    for start, ln in LV.plan_windows(seconds, count, length):
        chunk = samples[int(start * RATE):int((start + ln) * RATE)]
        chunks.append(chunk)
        windows.append({'start': start, 'length': ln, 'voice': round(float(engine.voice_seconds(chunk)), 1), 'probs': engine.languages(chunk)})
    spoken = None
    if lyrics:
        voted = LV.vote(windows, candidates=candidates)
        spoken = voted['detected'] if voted['detected'] and voted['confidence'] >= LYRICS_CONFIDENT else (hint or None)
        if spoken:
            for w, chunk in zip(windows, chunks):
                if w['voice'] >= LV.MIN_VOICE:
                    w['text'] = engine.words(chunk, spoken)
    return {'windows': windows, 'lyricsLanguage': spoken if lyrics else None}


def problems(models_dir, name):
    """Messages about what is missing: faster-whisper, a function of it the worker uses, the model. Empty when all is here."""
    try:
        import faster_whisper
        import numpy  # noqa: F401
    except Exception as e:                                          # noqa: BLE001 (any import failure is the same answer)
        return [f'faster-whisper cannot be imported: {e}'], None
    out = []
    if not hasattr(faster_whisper.WhisperModel, 'detect_language'):
        out.append('this faster-whisper has no detect_language (it needs 1.0 or newer)')
    try:
        from faster_whisper.vad import VadOptions, get_speech_timestamps  # noqa: F401
    except Exception as e:                                          # noqa: BLE001
        out.append(f'the voice detector of faster-whisper cannot be imported: {e}')
    try:
        from faster_whisper.utils import download_model
        download_model(name, cache_dir=models_dir, local_files_only=True)
    except Exception as e:                                          # noqa: BLE001
        out.append(f'the model {name} is not in {models_dir} (fetch-whisper-model.sh): {str(e)[:120]}')
    return out, faster_whisper


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--models', required=True)
    ap.add_argument('--model', default=DEFAULT_MODEL)
    ap.add_argument('--windows', type=int, default=LV.COUNT)
    ap.add_argument('--lyrics', action='store_true')
    ap.add_argument('--hint', help='the language to write the words down in when the stretches do not vote clearly')
    ap.add_argument('--candidates', help='language codes, comma separated: the vote for the language of the words is restricted to them')
    ap.add_argument('--check', action='store_true')
    ap.add_argument('audio', nargs='?')
    a = ap.parse_args()
    found, fw = problems(a.models, a.model)
    if a.check:
        say({'ok': not found, 'faster-whisper': getattr(fw, '__version__', None), 'model': a.model, 'problems': found})
        return 0 if not found else 3
    if found:
        print('; '.join(found), file=sys.stderr)
        return 3
    if not a.audio or not os.path.exists(a.audio):
        print('no audio file given', file=sys.stderr)
        return 2
    t0 = time.time()
    samples, seconds = read_wav(a.audio)
    candidates = [c for c in a.candidates.split(',') if c] if a.candidates else None
    got = listen(Engine(a.models, a.model), samples, seconds, count=a.windows, lyrics=a.lyrics, hint=a.hint, candidates=candidates)
    say({'tool': 'faster-whisper', 'version': fw.__version__, 'model': a.model, 'seconds': round(seconds, 1), 'took': round(time.time() - t0, 1), **got})
    return 0


if __name__ == '__main__':
    sys.exit(main())
