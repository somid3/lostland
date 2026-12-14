# Music analyzer

A background task of `tasks/` (its rules: `../README.md`).

Measures songs from the audio files in an inbox (files the owner supplies, or the audio of YouTube videos that `fetch` saves there) and writes the result into the song catalog (`src/data/song-catalog`) as a fourth basis, `measured`, beside `stated`, `inferred` and `unknown`. **To set it up and run it on a Mac: [SETUP-MAC.md](SETUP-MAC.md).**

Rules it keeps:

- **Measuring never downloads anything.** `run`, `apply`, `ids` and `doctor` read local files and open no connection. The one command that goes near the network is `fetch` (below): the owner starts it by hand, and it only starts `yt-dlp`, a separate program the owner installs; `fetch_youtube.py` is the only module that names a music site. The other network use of the whole family is the owner running `fetch-models.sh` (Essentia's models), `fetch-whisper-model.sh` (Whisper's model) and `pip install`, or `tasks/measure-songs.sh --setup-whisper` / `--setup-essentia`, which only run those when asked. The analyzer itself only loads a model from its folder (a test checks that no module calls a download function, and that the Whisper worker passes `local_files_only=True`). A test fails if any other module mentions a downloader or a music site, or if any module opens a connection itself.
- **No audio is ever committed.** A file is moved to `done/` (default), deleted, or kept, only after its measurement is written. The catalog keeps the file's **SHA-256** and the recording's own page (one of its `links`).
- **A stated value is never overwritten.** A difference is listed in the report and kept as a suggestion.
- **Only words of `vocabulary.json` are stored.** A model label without a word goes into the report only.
- **Idempotent.** A file with the SHA-256 already measured (by the tools asked for) is skipped; running twice changes nothing.
- It changes files in the working copy and **commits and pushes nothing.**

## Files

| File | What |
|---|---|
| `analyzer.py` | the command: `ids` (checklist), `fetch` (save the audio of YouTube videos in the inbox), `run` (match, measure, store, apply, move), `apply` (re-apply the store), `doctor` |
| `fetch_youtube.py` | everything `fetch` does: reads links and song ids, starts yt-dlp for one video at a time, names and moves the MP3, keeps `fetched.json` |
| `matching.py` | file → catalog recording: the record id as the name, a YouTube id or address, or title and artist together; only a clear match is taken |
| `measure_librosa.py` | decoding (ffmpeg), duration, level (RMS, peak, dynamic range), tempo with a confidence |
| `measure_loudness.py` | loudness in LUFS (EBU R128: integrated loudness, loudness range, true peak) from ffmpeg's `ebur128` filter; no extra install |
| `measure_whisper.py`, `whisper_worker.py`, `language_vote.py` | the language that is sung, and with `--lyrics` the words: the host side, the worker that runs in a Python environment of its own, and the vote of several stretches of the recording |
| `lyrics_match.py` | compares the words heard with the texts of `texts.json` and keeps only scores (never the words) |
| `measure_essentia.py` | the host side of Essentia: finds a native environment or Docker, runs the worker, turns its labels into the store format (words by the label map, numbers as `scores`, and the `key` block from the two key profiles) |
| `essentia_worker.py` | runs where Essentia is installed: five models over one file, optionally three more (acoustic, danceability, arousal and valence) and the key, prints JSON; an optional model that fails is named in the answer and costs nothing else |
| `requirements.txt`, `requirements-essentia.txt`, `requirements-whisper.txt` | every package pinned (faster-whisper's own small dependencies float: `pip freeze` once it works); `Dockerfile.essentia` |
| `fetch-models.sh`, `fetch-whisper-model.sh` | the two downloads of models, run by the owner: Essentia's (about 31 MB, the extras included) and Whisper's (`large-v3`, about 3.1 GB) |
| `com.lostland.music-analyzer.plist` | the nightly run (launchd) |
| `test_analyzer.py` | the tests |
| `../song-catalog/measured.py` | the part shared with the catalog build: the rules, the merge into a record, the store (stdlib only, no audio libraries) |
| `../../src/data/song-catalog/measurement-rules.json` | thresholds and label maps, in one place |

## From file to catalog

1. `matching.match` names the recording or says `uncertain` / `none` (the report lists up to three candidates). A file that is not matched is left where it is.
2. `measure_librosa.measure` decodes the file (ffmpeg → mono 22.05 kHz WAV) and returns the duration and loudness (RMS, peak, dynamic range in dBFS) and a tempo: the beats are found by `librosa.beat.beat_track`, and the **tempo is 60 / the mean beat interval** (outliers dropped), not librosa's own whole-frame number. Its **confidence** is the product of four numbers from 0 to 1: how steady the beat intervals are, whether librosa's separate global estimate agrees (half or double counts less), whether the double tempo is as strong as the chosen one (it could be felt at half speed), and how strong the periodicity is (noise has none). The formula is a heuristic, **not calibrated on real songs yet**.
3. If Essentia is available, `measure_essentia` runs `discogs-effnet` embeddings into five heads: genre (Discogs 400 styles), instruments (MTG-Jamendo), mood/theme, voice vs instrumental, and male vs female voice. The raw labels above 0.05 are kept in the store only where the rules map them to a word; the rest is reported. The same listening also asks three optional small models if their files are there: **acoustic** and **danceability** (`discogs-effnet` heads, 0 to 1) and **arousal and valence** (`deam-msd-musicnn-2`, with the MusiCNN embedding; 1 to 9, DEAM's scale); they are no word of the vocabulary, so they are stored as `essentia.scores` (`{name: {model, value}}`, the names and scales are `scores` in `measurement-rules.json`) and shown in the report only. And Essentia's `KeyExtractor` runs with two key profiles (`temperley`, made for classical music, and `edma`, for electronic dance music); the block `key` says the tonic and mode where both agree (confidence = the weaker strength), the tonic alone where they agree only on that (mode `null`, confidence halved: music that is neither major nor minor reads one way or the other), and no tonic where they do not (confidence 0); both answers are kept under `profiles`. The strength is Essentia's own number, not calibrated; neither profile was made for sung modal music.
4. `measure_loudness` asks ffmpeg's `ebur128` filter for the loudness: integrated loudness in LUFS, loudness range in LU and true peak in dBFS (EBU R128, the broadcast standard; the file as it is, stereo included, which is why it is separate from the mono level of step 2). It is stored as `loudness`; a silent or very short file has none.
5. If Whisper is set up (SETUP-MAC.md), `measure_whisper` listens to five stretches of 30 seconds spread over the middle of the recording (the default model is `large-v3`: it identifies languages best) and asks which language each one is sung in, with the probability of every language it gives more than a sliver to; the stretches that hold a voice (the voice detector of faster-whisper, at least 5 seconds) vote (`language_vote.py`). **The vote is restricted to the languages the catalog uses** that the model can name (`language.restrictToCatalog` in the rules): each stretch's answer is cut down to them and rescaled, and a stretch with under 30% of its probability among them (`minCandidateShare`) does not vote, because rescaling a sliver would make noise look sure. The block `language` keeps who listened, how many stretches were asked, held a voice (`voiced`) and voted (`voted`), the mean probabilities, the winner (`detected`, `null` when the model hears only languages the catalog does not use), its confidence, the share of stretches that agree, the languages it was restricted to (`restrictedTo`) and the answer of the vote without the restriction (`open`). It is **compared with the record's stated `lang` and never written over it**: a note in the report (`agrees`, `disagrees`, or `suggested` when the model is unsure, or names a close language such as Hindi for Urdu). The model has no word for Zulu, Xhosa, Swati or Bislama, so a record in one of those is not checked. With `run --lyrics` the model also writes down the words of those stretches; `lyrics_match` compares them with the texts the record names and the texts of the language heard, then **throws them away**: the block `lyrics` keeps scores and text keys only. The words are someone else's song: they are never logged, stored or published.
6. The result is written to `measurements.json` (what the tools said) and `measured.apply_all` merges it into `recordings/*.json` by the rules in `measurement-rules.json`; only then is the audio file settled. `build.py` applies the same store whenever the catalog is rebuilt, so a rebuild keeps every measurement.

Each tool makes its own block of a store entry (`audio`, `loudness`, `tempo`, `key`, `essentia`, `language`, `lyrics`), in that order, each with its tool, version, model and date. (Essentia's listening makes `essentia` and `key` together and is asked for when `essentia` is missing.) **A block that is missing is made on the next run without making the others again**, so a measurement added later (or one that failed: the file then stays in the inbox and the report says *Measured in part*) costs only itself. To add the newer measurements to songs that were measured earlier, run on their folder: `tasks/measure-songs.sh INBOX/done --after keep`.

The merge, per field: `stated` is frozen (a different measurement becomes `suggested` with the reason; the report says *disagrees*). For `inferred` and `unknown` fields, words at or above the field's minimum confidence are **measured** and replace or extend the field (`was` keeps what it was), words from 0.25 up to the minimum are **suggested**. Voice words are only produced when the voice model is confident (0.8), and *male/female* only when the recording is not heard as instrumental. `tempo.bpm` is the measured number rounded; the class comes from it (`slow` under 76, `medium` to 120, `fast` from 120). The shape of every field and entry is in `src/data/song-catalog/types.ts`, the reasons in `src/data/song-catalog/README.md`.

## Saving the audio of YouTube videos (`fetch`)

`analyzer.py fetch` saves the audio of YouTube videos as MP3 files in the inbox, ready for `run`. The owner runs it by hand; nothing schedules it.

**What YouTube allows.** YouTube's terms of service do not allow downloading its videos except through its own features (its offline feature, for example), and most recordings are protected by copyright. Fetch only recordings whose artists allow it, or that you have the right to use. Whether a recording may be fetched is the owner's choice: the command does not decide it and cannot check it.

```
analyzer.py fetch LINK_OR_SONG_ID [LINK_OR_SONG_ID ...]      # links in quotes in Terminal: 'https://www.youtube.com/watch?v=ID'
analyzer.py fetch --file urls.txt                            # one link or song id per line; blank lines and # comments are ignored; - reads the standard input
analyzer.py fetch --dry-run ...                              # what would be fetched and what skipped; contacts nothing, writes nothing
```

| Option | Meaning |
|---|---|
| `--file FILE`, `-f` | a text file with one link or song id per line (repeatable; `-` is the standard input) |
| `--dry-run` | say what would be fetched and skipped; contact nothing, write nothing (needs no yt-dlp) |
| `--delay S` | seconds to wait between videos (default 10, never below 3) |
| `--limit N` | at most N videos per run (default 40; 0 for no limit); run the same command again for the rest |
| `--max-minutes M` | do not take a video longer than M minutes, or a live stream (default 60) |
| `--force` | fetch again what was fetched, is in the inbox or `done/`, or is measured already (it never replaces a file this command did not fetch) |
| `--verbose`, `-v` | show the yt-dlp command and what it says |
| `--inbox DIR` | another inbox folder (or `LOSTLAND_MUSIC_INBOX`) |

**What it accepts.** The address of **one video** (`watch?v=`, `youtu.be/`, `/shorts/`, `/embed/` or `/live/`, on youtube.com, m.youtube.com, music.youtube.com or youtube-nocookie.com), or a **song id of the catalog** (its first YouTube link is used). Anything else is listed as *not taken* with the reason, and the rest goes on: a playlist, a channel, another site, an address with a user name or a port, a video id of the wrong shape, a song with no YouTube link. A bare 11-character video id is not accepted (it could be a song id). The address is **rebuilt** as `https://www.youtube.com/watch?v=ID` from the video id alone, so nothing else a link carries (a playlist, a start time, tracking) ever reaches yt-dlp, and yt-dlp is started with a list of arguments, never through a shell.

**What it does, per video, one at a time:**

1. **Skips** a video that was fetched before (`fetched.json`), a video whose file (`<song id>.*` or `[video id]` in the name) is already in the inbox or `done/`, and a song that is already in `measurements.json`. `--force` overrides.
2. Starts **yt-dlp** with `--ignore-config --no-playlist --match-filters '!is_live & duration<=?MAX' -f bestaudio/best -x --audio-format mp3 --write-info-json`, in a staging folder `.fetching/` of the inbox (ffmpeg makes the MP3). **No cookies, no sign-in, no user agent or impersonation, no proxy**, and none of the owner's own yt-dlp configuration.
3. Moves the finished file into the inbox in one step (so `run` never sees half a file), named **`<song id>.mp3`** when exactly one song of the catalog has that video among its links (the name `run` matches first), else **`Title [video id].mp3`**: `run` ties it to the song by the id in brackets if the catalog has that link, or lists it under *Needs a name*, with where it came from, for a person to rename to the song id. A file already there that `fetch` did not make is never replaced.
4. **Waits** (ten seconds by default) before the next video; nothing is waited for after the last one or for a skipped one.

**Errors.** A private, removed, age-restricted, members-only, region-blocked, too long or live video is reported with its reason and the run goes on. The run **stops**, and says so, when YouTube asks for a sign-in ("confirm you're not a bot") or limits the requests (HTTP 429): nothing is done to get around either, so wait some hours and run the same command again (what was fetched is skipped). It also stops when yt-dlp or ffmpeg is missing or does not know an option, and after three videos in a row that failed for a reason that is not about the video (a network problem, a yt-dlp that YouTube has outgrown: `~/Lostland/analyzer-venv/bin/pip install -U "yt-dlp[default]"`, with the owner's OK). A second `fetch` while one is running does nothing (its own lock, `.fetch.lock`, so `run` is not held up). Exit codes: 0 all fine, 1 some link or video failed or the run stopped, 2 a setup problem (no yt-dlp or ffmpeg, nothing to fetch, an unreadable list).

**Where each file came from.** `fetched.json` in the inbox has one entry per video: the address, the video id, the song id when known, the file name, the title, channel and length yt-dlp reported, the day, the yt-dlp version, and the SHA-256 and size of the MP3. `run` reads it and ties each file to its entry by name, then by SHA-256 (a renamed file is still found; a file changed after it was fetched is not), and for a file it measures it writes `fetched: {url, on, by}` into the song's entry of `measurements.json` (the check requires a YouTube address and a date) and the address into `REPORT.md`. A song's `url` there stays one of the record's own `links` (the one carrying the video fetched, when there is one). Audio the owner supplied by hand has no `fetched`. If `fetched.json` is deleted, `fetch` forgets what it fetched (its skip checks still see the files and the measured songs); if it is damaged, `fetch` stops until it is fixed or moved away, and `run` goes on without sources and says so under *Warnings*.

**Tools.** `fetch` needs three things. Nothing installs itself: `analyzer.py doctor` shows them under *optional: fetch*, with the line that installs what is missing.

- **yt-dlp, with its `default` extra** (`~/Lostland/analyzer-venv/bin/pip install "yt-dlp[default]"`, a download from PyPI that needs the owner's OK; the quotes matter in zsh). Since late 2025 YouTube can only be read with the extra's `yt-dlp-ejs` add-on, so plain `pip install yt-dlp` is not enough; `doctor` checks for the add-on when yt-dlp is in this Python environment.
- **ffmpeg, with ffprobe** (`brew install ffmpeg`, already needed to decode audio).
- **A JavaScript runtime** that yt-dlp runs the add-on's scripts in: **Deno** (`brew install deno`, the one yt-dlp uses by default; 2.3.0 or newer) or **Node 22 or newer** (a Mac that has Node for the catalog check usually has it: `node --version`). `fetch` finds the runtime itself (Deno first, then Node) and tells yt-dlp where it is with `--js-runtimes` (yt-dlp is started with `--ignore-config`, so nothing else would). With no runtime, `fetch` says so and tries anyway; some videos then fail.

**At the end** it prints how many files were saved, skipped and failed, what is left (past `--limit`, or after a stop), and the exact command that measures them: `…/python …/analyzer.py run --min-age 0` (`--min-age 0` because a fetched file is complete when it appears in the inbox).

## Tests

```
python3 -I tasks/music-analyzer/test_analyzer.py
```

Needs nothing installed beyond Python's standard library, except what a test says it needs: **numpy** (the audio arithmetic), **ffmpeg** (decoding mp3/m4a/flac, embedded tags), **node** (the checker tests) and **librosa** (the tempo tests on generated click tracks at 60, 90, 120 and 140 BPM, which must land within ±2 BPM with confidence above the threshold, a tone and noise, which must not). A test whose tool is missing is *skipped* and says why. The tests of `fetch` (links, names, the manifest, the yt-dlp command, each kind of error, the run that follows) start a stand-in program in place of yt-dlp and never touch the network; they need neither yt-dlp nor ffmpeg. The Essentia and Whisper models and libraries are never needed: the workers are tested with stand-ins for `essentia.standard` and `faster_whisper` (what each is asked, with which arguments, what it makes of the answers), the host side with stand-in programs, the scripts (`measure-songs.sh --setup-*`, `fetch-whisper-model.sh`) with stand-ins for `python3.12`, `pip` and `curl`. **The workers have run against the real libraries on no machine yet**: their calls follow the documentation and the example scripts of Essentia and faster-whisper, which is as far as a test can check.

## Known limits

- The thresholds in `measurement-rules.json` are judgments, not calibrated; compare a few songs you know before trusting a genre.
- Tempo of free-rhythm recordings (chant, much of Persian classical music) is not measurable: they get no tempo, or a low-confidence suggestion.
- The Essentia models know Western popular genres; they have no label for chant, a cappella or Persian classical music, so those words are never produced.
- Essentia on Apple Silicon: the native wheel is from PyPI (checked in its metadata, not installed on a Mac mini yet); the Docker route is emulated x86 and may fail.
- The key profiles were made for classical and dance music; for sung devotional music and modes that are neither major nor minor the key is a hint. Arousal is usable coarsely, valence not reliably across cultures. The acoustic, danceability, arousal and valence numbers are for filtering and sorting, never for a claim about a song.
- Whisper was trained on speech. Nobody has published how well it names the language of *singing*; the restricted vote, `large-v3` and the five stretches are the best of what the research offers, and the thresholds (`language.minConfidence` 0.6, `minAgreement` 0.5, `minCandidateShare` 0.3) are guesses until a first real run on 20 to 30 songs you know. The voice detector is also unvalidated on singing. Closely related languages (Persian, Dari, Tajik; Hindi, Urdu; Spanish, Portuguese) are confused, and the rules list the close pairs, which are only ever suggestions.
- `--lyrics` is slow and its transcripts of sung words are poor; they are only used as a signal against the held texts, never shown or stored.
- Model licence is non-commercial (CC BY-NC-SA 4.0 on the models page, CC BY-NC-ND 4.0 on another): the owner decides whether to use them.
- `fetch` has been tested only against a stand-in for yt-dlp (no network, nothing installed): the options it passes were checked against yt-dlp's current README and wiki (including `--js-runtimes` and the yt-dlp-ejs requirement) but have not yet run against the real program or YouTube, and the wording of some of yt-dlp's error messages (a video rejected by the length filter, a sign-in request) is matched from memory. Look first with `--dry-run`, then fetch one video with `--verbose`, before a list. YouTube changes its pages often; when yt-dlp starts failing with "unable to extract", updating yt-dlp (`~/Lostland/analyzer-venv/bin/pip install -U "yt-dlp[default]"`) is the usual fix.
