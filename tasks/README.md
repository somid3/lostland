# tasks/

The background jobs of lostland.com: tools that gather, measure and check things on their own, to be kept running, apart from the code that visitors use. **Nothing here ships to visitors.** The site never imports from `tasks/`, and `tsc` (tsconfig `exclude`), ESLint (`ignores`) and `next build` all skip it. The data a task produces for the site stays under `src/` (for example `src/data/song-catalog/`); only the tools live here.

| Task | What it does | Run it | Schedule | Where its output lands |
|---|---|---|---|---|
| [`song-catalog/`](song-catalog/README.md) | Builds and guards the catalog of Bahá'í songs: reads the pages of recordings (text only), lines the sung words up with the official text, keeps the view counts fresh, records where every fact came from, and checks the whole catalog | `node tasks/song-catalog/check-song-catalog.mjs` checks it; `python3 tasks/song-catalog/build.py …` rebuilds a batch; `python3 tasks/song-catalog/refresh_counts.py` re-reads the counts (other commands: its README) | none yet; by hand. The checker warns when a count was read more than 180 days ago, which is the cue to refresh | `src/data/song-catalog/` (`recordings/*.json`, `texts.json`, `REVIEW.md`, `PLAYLIST.md`, `OWNER-PICKS.md`); pages read from the web are cached in `tasks/song-catalog/.cache/` (git-ignored) |
| [`music-analyzer/`](music-analyzer/README.md) | Measures songs from audio files the owner supplies: tempo, duration and loudness (librosa); genre, instruments, mood and voice (Essentia, optional). It never downloads audio and never contacts a music site | `python tasks/music-analyzer/analyzer.py run`, from the Python environment of [`SETUP-MAC.md`](music-analyzer/SETUP-MAC.md) | nightly at 03:30 with launchd, if installed (`com.lostland.music-analyzer.plist`, same guide) | `src/data/song-catalog/measurements.json` and the sound fields of `recordings/*.json`; in the inbox `~/Lostland/music-inbox/`: `REPORT.md`, `ids.csv`, `reports/`, `done/` |

Checking everything:

```bash
python3 -I tasks/song-catalog/test_tools.py
~/Lostland/analyzer-venv/bin/python -m unittest tasks/music-analyzer/test_analyzer.py
node tasks/song-catalog/check-song-catalog.mjs
```

## Rules for every task

- **Apart from the site.** Code lives in `tasks/<name>/`, with its own README (what it does, how to run it, its schedule, where its output lands), its own tests and a row in the table above. Data the site reads lives under `src/`; a task may write there, and nothing in `src/` imports a task.
- **Changes files, never ships them.** A task changes the working copy and prints what it did. It never commits, pushes or deploys: a person (or a session) reads `git diff` and commits.
- **No audio and no raw source material is committed.** Audio is supplied from outside the repository, measured, then moved to `done/` or deleted; only its SHA-256 is kept. Pages read from the web are kept in git-ignored `.cache/` folders, never committed. `.gitignore` also blocks audio and video files in the task folders and in the catalog data. What is committed is derived data that says where it came from: catalog records, measurements, and the passages of official text the songs sing (cut from the official library, each with its page address).
- **A source URL on everything.** Every record, text, count and measurement keeps the exact page address it came from and the day it was read, so what came from one site can be listed and removed (`python3 tasks/song-catalog/by-source.py <domain>`).
- **Gentle with other people's sites.** Pages are read one at a time with a pause, `robots.txt` is obeyed, and a CAPTCHA page stops the run: it is never bypassed. Nothing downloads audio or video.
- **Private state stays out of the repository.** Python environments, models and inboxes live in `~/Lostland/` (`analyzer-venv`, `essentia-venv`, `essentia-models`, `music-inbox`).

Other build scripts of the site (Daily, covers, translations check) are still in `scripts/`; they move here when their owners decide.
