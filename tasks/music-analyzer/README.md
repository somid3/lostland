# Music analyzer

A background task of `tasks/` (its rules: `../README.md`).

Measures songs from audio files the owner supplies and writes the result into the song catalog (`src/data/song-catalog`) as a fourth basis, `measured`, beside `stated`, `inferred` and `unknown`. **To set it up and run it on a Mac: [SETUP-MAC.md](SETUP-MAC.md).**

Rules it keeps:

- It **never downloads audio and never contacts YouTube or any other music site.** The only network use of the whole family is the owner running `fetch-models.sh` (Essentia's models) and `pip install`. A test fails if the code mentions a downloader or a music site.
- **No audio is ever committed.** A file is moved to `done/` (default), deleted, or kept, only after its measurement is written. The catalog keeps the file's **SHA-256** and the recording's own page (one of its `links`).
- **A stated value is never overwritten.** A difference is listed in the report and kept as a suggestion.
- **Only words of `vocabulary.json` are stored.** A model label without a word goes into the report only.
- **Idempotent.** A file with the SHA-256 already measured (by the tools asked for) is skipped; running twice changes nothing.
- It changes files in the working copy and **commits and pushes nothing.**

## Files

| File | What |
|---|---|
| `analyzer.py` | the command: `ids` (checklist), `run` (match, measure, store, apply, move), `apply` (re-apply the store), `doctor` |
| `matching.py` | file → catalog recording: the record id as the name, a YouTube id or address, or title and artist together; only a clear match is taken |
| `measure_librosa.py` | decoding (ffmpeg), duration, loudness, tempo with a confidence |
| `measure_essentia.py` | the host side of Essentia: finds a native environment or Docker, runs the worker, turns its labels into the store format |
| `essentia_worker.py` | runs where Essentia is installed: five models over one file, prints JSON |
| `requirements.txt`, `requirements-essentia.txt` | every package pinned; `Dockerfile.essentia`; `fetch-models.sh` |
| `com.lostland.music-analyzer.plist` | the nightly run (launchd) |
| `test_analyzer.py` | the tests |
| `../song-catalog/measured.py` | the part shared with the catalog build: the rules, the merge into a record, the store (stdlib only, no audio libraries) |
| `../../src/data/song-catalog/measurement-rules.json` | thresholds and label maps, in one place |

## From file to catalog

1. `matching.match` names the recording or says `uncertain` / `none` (the report lists up to three candidates). A file that is not matched is left where it is.
2. `measure_librosa.measure` decodes the file (ffmpeg → mono 22.05 kHz WAV) and returns the duration and loudness (RMS, peak, dynamic range in dBFS) and a tempo: the beats are found by `librosa.beat.beat_track`, and the **tempo is 60 / the mean beat interval** (outliers dropped), not librosa's own whole-frame number. Its **confidence** is the product of four numbers from 0 to 1: how steady the beat intervals are, whether librosa's separate global estimate agrees (half or double counts less), whether the double tempo is as strong as the chosen one (it could be felt at half speed), and how strong the periodicity is (noise has none). The formula is a heuristic, **not calibrated on real songs yet**.
3. If Essentia is available, `measure_essentia` runs `discogs-effnet` embeddings into five heads: genre (Discogs 400 styles), instruments (MTG-Jamendo), mood/theme, voice vs instrumental, and male vs female voice. The raw labels above 0.05 are kept in the store only where the rules map them to a word; the rest is reported.
4. The result is written to `measurements.json` (what the tools said) and `measured.apply_all` merges it into `recordings/*.json` by the rules in `measurement-rules.json`; only then is the audio file settled. `build.py` applies the same store whenever the catalog is rebuilt, so a rebuild keeps every measurement.

The merge, per field: `stated` is frozen (a different measurement becomes `suggested` with the reason; the report says *disagrees*). For `inferred` and `unknown` fields, words at or above the field's minimum confidence are **measured** and replace or extend the field (`was` keeps what it was), words from 0.25 up to the minimum are **suggested**. Voice words are only produced when the voice model is confident (0.8), and *male/female* only when the recording is not heard as instrumental. `tempo.bpm` is the measured number rounded; the class comes from it (`slow` under 76, `medium` to 120, `fast` from 120). The shape of every field and entry is in `src/data/song-catalog/types.ts`, the reasons in `src/data/song-catalog/README.md`.

## Tests

```
python3 -I tasks/music-analyzer/test_analyzer.py
```

Needs nothing installed beyond Python's standard library, except what a test says it needs: **numpy** (the audio arithmetic), **ffmpeg** (decoding mp3/m4a/flac, embedded tags), **node** (the checker tests) and **librosa** (the tempo tests on generated click tracks at 60, 90, 120 and 140 BPM, which must land within ±2 BPM with confidence above the threshold, a tone and noise, which must not). A test whose tool is missing is *skipped* and says why. The Essentia models are never needed: their results are tested as fixtures, the worker is only compiled here and has run on no machine yet.

## Known limits

- The thresholds in `measurement-rules.json` are judgments, not calibrated; compare a few songs you know before trusting a genre.
- Tempo of free-rhythm recordings (chant, much of Persian classical music) is not measurable: they get no tempo, or a low-confidence suggestion.
- The Essentia models know Western popular genres; they have no label for chant, a cappella or Persian classical music, so those words are never produced.
- Essentia on Apple Silicon: the native wheel is from PyPI (checked in its metadata, not installed on a Mac mini yet); the Docker route is emulated x86 and may fail.
- Model licence is non-commercial (CC BY-NC-SA 4.0 on the models page, CC BY-NC-ND 4.0 on another): the owner decides whether to use them.
