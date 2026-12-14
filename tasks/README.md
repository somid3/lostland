# tasks/

The background jobs of lostland.com: tools that gather, measure and check things on their own, to be kept running, apart from the code that visitors use. **Nothing here ships to visitors.** The site never imports from `tasks/`, and `tsc` (tsconfig `exclude`), ESLint (`ignores`) and `next build` all skip it. The data a task produces for the site stays under `src/` (for example `src/data/song-catalog/`); only the tools live here.

| Task | What it does | Run it | Schedule | Where its output lands |
|---|---|---|---|---|
| [`song-catalog/`](song-catalog/README.md) | Builds and guards the catalog of Bahá'í songs: reads the pages of recordings (text only), lines the sung words up with the official text, keeps the view counts fresh, records where every fact came from, and checks the whole catalog | `node tasks/song-catalog/check-song-catalog.mjs` checks it; `python3 tasks/song-catalog/build.py …` rebuilds a batch; `python3 tasks/song-catalog/refresh_counts.py` re-reads the counts (other commands: its README) | none yet; by hand. The checker warns when a count was read more than 180 days ago, which is the cue to refresh | `src/data/song-catalog/` (`recordings/*.json`, `texts.json`, `REVIEW.md`, `PLAYLIST.md`, `OWNER-PICKS.md`); pages read from the web are cached in `tasks/song-catalog/.cache/` (git-ignored) |
| [`music-analyzer/`](music-analyzer/README.md) | Measures songs from audio files in an inbox: tempo, duration and loudness (librosa, ffmpeg); genre, instruments, mood, voice, how acoustic, danceable, calm or lively it sounds, and the key (Essentia, optional); the language that is sung and, if asked, the sung words against the held texts (Whisper, optional; the words are never kept). The owner puts the files there, or has `fetch` save the audio of YouTube videos the owner names (see below). Measuring itself never downloads anything | `python tasks/music-analyzer/analyzer.py run`, from the Python environment of [`SETUP-MAC.md`](music-analyzer/SETUP-MAC.md); `analyzer.py fetch LINK_OR_SONG_ID …` first, to get the audio | `run` nightly at 03:30 with launchd, if installed (`com.lostland.music-analyzer.plist`, same guide); `fetch` never runs by itself | `src/data/song-catalog/measurements.json` and the sound fields of `recordings/*.json`; in the inbox `~/Lostland/music-inbox/`: `REPORT.md`, `ids.csv`, `fetched.json`, `reports/`, `done/` |

## Two commands: fetch on the Mac Mini, measure here

```bash
git pull && tasks/fetch-songs.sh ~/path/to/inbox  # on the Mac Mini: saves every catalog song with a YouTube link as an MP3
tasks/measure-songs.sh ~/path/to/inbox            # on the measuring Mac: tempo and loudness into the catalog
```

- `fetch-songs.sh` makes `~/Lostland/analyzer-venv` the first time and installs or updates `yt-dlp` in it (a download from PyPI), lists the catalog's songs that have a YouTube link, and fetches them all into the folder you give it (default `~/Lostland/music-inbox/`, made if missing), skipping what it fetched before. It needs `ffmpeg` and Node or Deno (`brew install ffmpeg deno` if it says they are missing). `--dry-run` looks first.
- Copy the **whole** inbox folder to the measuring Mac, `fetched.json` included: it holds each file's YouTube address, which the catalog keeps beside each measurement.
- `measure-songs.sh` installs the analyzer's pinned packages the first time (Python 3.12), measures every audio file in the folder (default `~/Lostland/music-inbox/`), moves each to `done/`, and writes `REPORT.md`. Nothing is committed: see `git diff src/data/song-catalog`. The optional listeners are set up once, only when asked (each is a download): `tasks/measure-songs.sh --setup-whisper` (faster-whisper from PyPI and the Whisper model, 3.1 GB) and `--setup-essentia` (essentia-tensorflow from PyPI, about 108 MB, and the Essentia models, about 31 MB); a run without them simply leaves their measurements out and says so in the report. To add what a new listener measures to songs already measured: `tasks/measure-songs.sh ~/Lostland/music-inbox/done --after keep`.

## Saving the audio of YouTube videos (`analyzer.py fetch`)

`fetch` is the one command in `tasks/` that downloads audio. The owner runs it by hand, on the Mac that holds the inbox, for the videos the owner names; no schedule starts it. It needs `yt-dlp` (installed with its `default` extra), `ffmpeg` and a JavaScript runtime that yt-dlp uses to read YouTube (Node 22 or newer, or Deno); the owner installs them (nothing installs itself), and `analyzer.py doctor` says what is missing and the line that installs it.

**What YouTube allows.** YouTube's terms of service do not allow downloading its videos except through its own features (its offline feature, for example), and most recordings are protected by copyright. Fetch only recordings whose artists allow it, or that you have the right to use. Whether a recording may be fetched is the owner's choice; the command does not decide it and cannot check it.

```bash
~/Lostland/analyzer-venv/bin/python tasks/music-analyzer/analyzer.py doctor                    # is yt-dlp there? ("optional: fetch")
~/Lostland/analyzer-venv/bin/pip install "yt-dlp[default]"                                       # once; a download from PyPI, so only with the owner's OK (Node 22+ is probably there already: node --version)
~/Lostland/analyzer-venv/bin/python tasks/music-analyzer/analyzer.py fetch --dry-run 'https://www.youtube.com/watch?v=VIDEO_ID' SONG_ID
~/Lostland/analyzer-venv/bin/python tasks/music-analyzer/analyzer.py fetch 'https://www.youtube.com/watch?v=VIDEO_ID' SONG_ID    # links and/or song ids from ids.csv
~/Lostland/analyzer-venv/bin/python tasks/music-analyzer/analyzer.py fetch --file urls.txt     # one link or song id per line; # starts a comment
```

It saves each video's audio as an MP3 in `~/Lostland/music-inbox/`, named after the song's id when the catalog has that video, one video at a time with a pause between, with no cookies and no sign-in, and it stops when YouTube asks for a sign-in or limits the requests (it never works around either). It writes where every file came from into `fetched.json`, and ends by printing the exact `run` command that measures what it saved. Details, flags and what it does on each kind of error: [`music-analyzer/README.md`](music-analyzer/README.md).

Checking everything:

```bash
python3 -I tasks/song-catalog/test_tools.py
~/Lostland/analyzer-venv/bin/python -m unittest tasks/music-analyzer/test_analyzer.py
node tasks/song-catalog/check-song-catalog.mjs
```

## Rules for every task

- **Apart from the site.** Code lives in `tasks/<name>/`, with its own README (what it does, how to run it, its schedule, where its output lands), its own tests and a row in the table above. Data the site reads lives under `src/`; a task may write there, and nothing in `src/` imports a task.
- **Changes files, never ships them.** A task changes the working copy and prints what it did. It never commits, pushes or deploys: a person (or a session) reads `git diff` and commits.
- **No audio and no raw source material is committed.** Audio comes from outside the repository (put in the inbox by the owner, or saved there by `fetch`), is measured, then moved to `done/` or deleted; only its SHA-256 is kept, with the address it was fetched from when `fetch` saved it. Pages read from the web are kept in git-ignored `.cache/` folders, never committed. `.gitignore` also blocks audio and video files in the task folders and in the catalog data. What is committed is derived data that says where it came from: catalog records, measurements, and the passages of official text the songs sing (cut from the official library, each with its page address).
- **A source URL on everything.** Every record, text, count and measurement keeps the exact page address it came from and the day it was read (for audio saved by `fetch`, the video's address and the day it was fetched), so what came from one site can be listed and removed (`python3 tasks/song-catalog/by-source.py <domain>`).
- **Gentle with other people's sites.** Pages are read one at a time with a pause, `robots.txt` is obeyed, and a CAPTCHA page stops the run: it is never bypassed. Nothing downloads audio or video except `analyzer.py fetch`, started by hand, and nothing downloads a model or a package except the owner's own commands (`fetch-models.sh`, `fetch-whisper-model.sh`, `pip install`, or `measure-songs.sh --setup-*`): the analyzer only loads models from their folders. `fetch` works like this: one video at a time with a pause, no cookies, no sign-in, and a stop (never a workaround) when YouTube asks for a sign-in or limits the requests.
- **Private state stays out of the repository.** Python environments, models and inboxes live in `~/Lostland/` (`analyzer-venv`, `essentia-venv`, `essentia-models`, `whisper-venv`, `whisper-models`, `music-inbox`).

Other build scripts of the site (Daily, covers, translations check) are still in `scripts/`; they move here when their owners decide.
