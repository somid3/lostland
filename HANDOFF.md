# Hand-over: continuing the Bahá'í YouTube music catalog

This folder is a snapshot of a running catalog of every YouTube video or playlist that is a Bahá'í
song, sung or chanted prayer, Hidden Word, or sung or recited Bahá'í quotation. It also catches
videos that never say "Bahá'í". README.md describes the method, files and catalog columns, and
progress.md gives the counts at export time. This page is for the Claude session that picks
the work up.

## Rules (from the owner; they still hold)

- **Collect metadata only.** Do not download audio or video until the owner says so.
  `scripts/beat_batch.py` downloads, measures and deletes, and it waits for that word.
- Do not install software or download tools without the owner's OK. That includes setting up
  the Python environment below on a new machine.
- Never get around a bot check, CAPTCHA or sign-in wall, and never log in. Keep requests polite:
  5 fetch threads at most, with the pauses the scripts already use. When YouTube pushes back,
  the scripts write a `HALT` file and stop; wait hours, not minutes, before going on.
- Do not push, deploy or change the site without the owner's word.
- Keep judging below 85% of the 5-hour usage window. Check usage before each wave.
- The Greatest Name is never decoration.

## Getting the snapshot

The snapshot sits on its own branch of the site repo, `data/youtube-catalog`, which shares no
history with `main`. Never merge it into `main`. Commenter handles were removed for this public
copy, so comments carry text without authors.

    git clone --single-branch --branch data/youtube-catalog https://github.com/somid3/lostland.git yt-catalog-snapshot
    python3 yt-catalog-snapshot/scripts/import.py ~/Claude/lostland/music/youtube-catalog

To publish a newer snapshot, check the branch out in a separate worktree (for example
`git worktree add /tmp/ytc data/youtube-catalog`), run `scripts/export.py /tmp/ytc --no-commenters`
from the working folder, commit there, and push only with the owner's OK.

## Only one machine works at a time

All state is in plain files, and two fetchers would duplicate work and conflict. Before you start:
1. On the old machine, stop the background jobs: `touch STOP` in its catalog folder stops
   fetch_meta.py. Stop the listing and related jobs by their process ids.
2. Export again there: `scripts/export.py <folder in the repo>`. Commit that export, and push
   only with the owner's OK.

## Setting up on a new machine

1. You need Python 3.12 with yt-dlp in a virtual environment, plus Node and ffmpeg. yt-dlp needs
   Node, through yt-dlp-ejs, for YouTube. ffmpeg is only for the later beat analysis. Ask the
   owner before installing any of them. The original machine used
   `~/Lostland/analyzer-venv` with yt-dlp 2026.12.12 and yt-dlp-ejs 0.9.0.
2. Unpack the snapshot into a working folder outside the repo:
   `python3 <export>/scripts/import.py ~/Claude/lostland/music/youtube-catalog`
3. Run the scripts with that venv's Python, for example
   `~/Lostland/analyzer-venv/bin/python scripts/fetch_meta.py 5`. Three scripts carry the
   original venv path in their first line: fetch_meta.py, ytflat.py and beat_batch.py. Fix
   those lines if the venv is somewhere else.

## Where to start

Nothing needs to be worked out by hand. Every job skips what is already done, so starting
the jobs below picks up exactly where the snapshot stopped:

| Job | Reads its to-do from | Skips what is already in |
|---|---|---|
| Metadata fetch | `queue.txt` (highest priority first) | `meta.jsonl`, `meta_errors.tsv` |
| Channel and playlist listing | the newest `raw/tolist-playlists-*.tsv` and `raw/tolist-channels-*.tsv` | `listed.tsv` |
| Related videos | `raw/rel-2.txt` | `raw/related.done` |
| Judging | `judge/in/batch-*.jsonl` | batches that already have `judge/out/batch-*.jsonl` |

First run `scripts/promote.py` once, so that `queue.txt` and the newest `tolist` files are
current. Then start the fetch, one lister at a time and the related trace, and judge the
batches waiting in `judge/in/`.

## The loop

Run everything from the working folder.

1. **Fetch metadata** in the background:
   `nohup scripts/fetch_meta.py 5 > raw/fetch.log 2>&1 &`
   It reads `queue.txt` (id, priority 1–4), skips ids already in `meta.jsonl` or
   `meta_errors.tsv`, and waits when the queue is empty. Expect about 130 videos a minute.
2. **List the remaining channels and playlists**, one at a time, in the background:
   `scripts/ytflat.py raw/<file>.tsv 2 > raw/<file>.log 2>&1`
   Each promote.py run writes the complete pending list to a new, time-stamped pair of files.
   Only the newest `raw/tolist-playlists-*.tsv` and the newest `raw/tolist-channels-*.tsv`
   are needed; older ones are subsets. URLs already in `listed.tsv` are skipped, so running
   a file again costs nothing.
3. **Follow related videos**: `scripts/related.py raw/rel-2.txt 2.5`. It skips ids already in
   `raw/related.done`.
4. **Promote and triage**, about once an hour:
   `scripts/promote.py && scripts/triage.py && scripts/make_batches.py 200 80`
   promote.py turns new leads into candidates and queue entries. triage.py settles the clear
   cases by rule. make_batches.py writes `judge/in/batch-NNNN.jsonl` with 200 rows each.
5. **Judge** the new batches with the Workflow tool:
   `Workflow({scriptPath: "<workdir>/scripts/judge_workflow.js", args: {root: "<absolute workdir>", batches: ["0223", ...]}})`
   Each agent (Sonnet, medium effort) reads one batch and writes `judge/out/batch-NNNN.jsonl`.
   A 2,400-video wave used about 7% of the 5-hour window. Add a line to `judge/models.tsv`
   naming the batch range and the model.
6. **Rebuild the deliverables**: `scripts/assemble.py && scripts/progress.sh`. That writes
   catalog.tsv/jsonl, rejected.tsv, channels.tsv, playlists.tsv and progress.md.
   `scripts/status.sh` gives quick counts.

A batch that has an in/ file and no out/ file has not been judged yet; give it to step 5.
Verdicts are keyed by video id, so judging a batch again only replaces its rows.

## Where it stood at export

See progress.md for the numbers. Still open:
- About 114,000 queued videos had no metadata yet. Two-thirds of them are priority-4 weak leads.
- Thousands of playlists and channel tabs were not yet listed, and the related trace was part way.
- 161 accepted rows tagged `lb` (Luxembourgish) look wrong and need a check.
- Genre is free text with about 900 values; the owner has put off normalising it.
- README.md still needs its final totals, coverage gaps and resume notes once the leads run dry
  (two rounds in a row adding almost nothing).
- Beat analysis (`scripts/beat_batch.py`) waits for the owner to allow downloads.

## State on 2026-12-20 (stopped by the owner)

- All jobs stopped (`STOP` file). 201,684 videos with metadata; 31,674 accepted by the judges.
- The site lists follow the owner's rule: only songs that set a Bahá'í prayer or Writing, Yá Bahá'u'l-Abhá, or
  Alláh-u-Abhá (kept apart for Meditation). `scripts/site_lists.py` writes `site/songs.tsv`,
  `site/meditation-allahuabha.tsv` and `site/music.jsonl`, the file the site's `scripts/build-music-youtube.mjs` reads.
  It also takes in the second check (`judge2/`), the spoken-reading check (`judge3/`, from
  `make_reading_batches.py` and `reading_check_workflow.js`) and the owner's hand-picked `owner_include.tsv`,
  and drops clips under 20 seconds and previews or teasers.
- Files over 50 MB compressed are stored in 45 MB parts (`data/X.gz.00`, `.01` …); `import.py` joins them.
