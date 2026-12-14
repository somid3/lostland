# Music analyzer: setting it up on a Mac (Apple Silicon, e.g. a Mac mini)

The analyzer is one of the background jobs in `tasks/` (see `tasks/README.md`); it used to be in `scripts/music-analyzer/`, and every command below uses the new place.

The analyzer measures songs from **audio files in a folder**: tempo, loudness and length always, and, if you set up the optional listeners as well, genre, instruments, mood and voice, how acoustic, danceable, calm or lively it sounds, and its key (Essentia), and which language is sung (Whisper). It writes what it heard into the song catalog (`src/data/song-catalog`). **Measuring never downloads anything**: you put the files in the folder (or, if you choose, let the `fetch` command save the audio of YouTube videos you name: see *Getting the audio from YouTube* below), and it does the rest. The audio is never committed; the catalog keeps only a fingerprint of each file (its SHA-256) and the recording's own page (and, for audio that `fetch` saved, the address it came from).

What it does with a file, in order: finds which catalog recording the file is (by the file name, see below) → measures it → writes the result into the catalog → moves the file to `done/` (or deletes it, `--after delete`) → writes `REPORT.md`. It never commits or pushes: you look at `git diff` and commit yourself.

**What is needed:** some hundreds of megabytes of disk for ffmpeg and the Python packages; about 108 MB (the Essentia package) and 31 MB (its models) more for Essentia and 3.1 GB for the Whisper model if you set those up. How long a song takes has not been timed yet; librosa itself is quick, and the first run is slower because it compiles its code once. Whisper is the slow one (see its section).

---

## One time: from a fresh Mac to the first measured song

Every command is typed in **Terminal** (Spotlight: "Terminal"). Lines starting with `#` are comments.

### 1. Homebrew, ffmpeg and Python 3.12

```bash
# Homebrew (asks for your Mac password; installs Apple's command line tools if they are missing)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"

# ffmpeg decodes mp3/m4a/flac and reads tags; Python 3.12 is the newest Python the pinned librosa works with
brew install ffmpeg python@3.12
```

Why Python 3.12 and not the newest: the pinned `librosa 0.10.2.post1` needs `numba 0.59`, which does not support Python 3.13 or later. (Node, `brew install node`, is only needed to run the catalog check, step 7.)

### 2. The code

```bash
mkdir -p ~/Code && cd ~/Code
git clone PASTE-THE-REPOSITORY-ADDRESS-HERE lostland     # the HTTPS address from the repository's GitHub page (green "Code" button)
cd lostland
ls tasks/music-analyzer/analyzer.py        # must exist; if not, `git checkout` the branch that has the analyzer
```

If you already have the repository on this Mac: `cd` into it and `git pull`. If GitHub asks for a login (a private repository): `brew install gh && gh auth login`, then clone again.

### 3. Python environment (outside the repository)

```bash
mkdir -p ~/Lostland
/opt/homebrew/bin/python3.12 -m venv ~/Lostland/analyzer-venv
~/Lostland/analyzer-venv/bin/pip install -r tasks/music-analyzer/requirements.txt
```

`requirements.txt` has every package pinned to one version (librosa, numpy, scipy, numba and what they need), so the install is the same on every machine. It downloads packages from PyPI once; nothing is downloaded when the analyzer runs.

### 4. Check it

```bash
source ~/Lostland/analyzer-venv/bin/activate        # every new Terminal window needs this line again
python tasks/music-analyzer/analyzer.py doctor
```

`doctor` lists what is installed. Everything under *required* must say `[ok]`; Essentia (below) is optional and may say `--`.

### 5. The checklist and the inbox

```bash
python tasks/music-analyzer/analyzer.py ids
```

This makes the inbox folder `~/Lostland/music-inbox/` and writes **`ids.csv`** in it: every recording of the catalog with its **id**, title, artist, the page of the recording, how often it was heard (most-heard first) and whether it is already measured. Open it in Numbers or Excel. Run `ids` again any time to see which songs still lack audio.

### 6. The first song

Get the audio of one recording yourself (a file you have; or let `fetch` save it, see below) and **name the file after the recording's id**, keeping the extension (`.mp3`, `.wav`, `.m4a` or `.flac`). The id of the most-heard song is `ali-youssefi-unite`:

```bash
cp ~/Downloads/the-file.mp3 ~/Lostland/music-inbox/ali-youssefi-unite.mp3
python tasks/music-analyzer/analyzer.py run --dry-run        # says what would happen, changes nothing
python tasks/music-analyzer/analyzer.py run
cat ~/Lostland/music-inbox/REPORT.md
git status --short src/data/song-catalog
git diff src/data/song-catalog/recordings
```

The first run is slower (librosa compiles its code once). `REPORT.md` says what matched, what was measured and what the rules did with it (adopted, suggested, disagreed with a stated value). The catalog changed in two places: `src/data/song-catalog/measurements.json` (new) and the recording in `recordings/*.json`. To keep it:

```bash
node tasks/song-catalog/check-song-catalog.mjs          # optional: checks the whole catalog, needs node
git add src/data/song-catalog && git commit -m "Song catalog: measured Unite from the audio"
```

That is the whole path. More songs: copy more files into the inbox and run again.

---

## Day to day

```bash
source ~/Lostland/analyzer-venv/bin/activate
cd ~/Code/lostland
python tasks/music-analyzer/analyzer.py run
```

**How a file is matched to a recording** (`matching.py`; only a clear match is taken, nothing is guessed):

1. **The file name is the record id** (`ali-youssefi-unite.mp3`). Always works; this is what `ids.csv` is for.
2. **A YouTube video id or address of exactly one recording** in the file name or in the tags. Downloaders that keep the id in the name (`Title [zfPzUZ_25yw].mp3`) need no renaming.
3. **Title and artist** together, from the tags and the name (`Artist - Title.mp3`, `Title - Artist.mp3`, track numbers and `(Official Audio)` ignored). The artist has to agree: a file named only by a title (`Healing.mp3`) is *not* matched, because it can be any recording of that song, and neither is one named only by an artist.

Everything that is not a clear match **stays in the inbox**, is listed under *Needs a name* in `REPORT.md` with its closest recordings, and is picked up on the next run once you rename it to the id.

| Option | Meaning |
|---|---|
| `--dry-run` | say what would happen; change nothing |
| `--after move` (default) / `delete` / `keep` | the file goes to `done/` / is deleted / stays, once handled (a file that failed or was not matched is never touched) |
| `--force` | measure again even if this very file was measured before (a file with the same SHA-256 is otherwise skipped) |
| `--limit N` | handle at most N files |
| `--min-age S` | leave files changed in the last S seconds (still being downloaded); default 60 |
| `--inbox DIR` | another inbox folder (or set `LOSTLAND_MUSIC_INBOX`) |
| `--essentia auto/native/docker/off` | see below |
| `--whisper auto/off` | listen for the language that is sung, if Whisper is set up (default `auto`); see below |
| `--whisper-models DIR`, `--whisper-model NAME` | where the Whisper model is (default `~/Lostland/whisper-models`) and which one (default `large-v3`; `turbo` is the faster one) |
| `--lyrics` | with Whisper also write the sung words down and compare them with the texts of the catalog; the words are never kept (see below) |

A different recording of an already measured song replaces the earlier measurement (the report says so). Changed a threshold in `src/data/song-catalog/measurement-rules.json`? `python tasks/music-analyzer/analyzer.py apply` re-applies everything measured so far, without any audio.

What is in the inbox folder: `ids.csv`, `REPORT.md` (the last run), `reports/` (every run's report), `done/` (handled audio; delete it whenever you like, the catalog does not need it), `launchd.log` (the nightly run's output).

---

## Getting the audio from YouTube (optional)

`fetch` saves the audio of YouTube videos into the inbox, so that you do not have to download and rename files yourself. It is the only part of the analyzer that goes on the internet, and you start it by hand: nothing runs it by itself, not even the nightly job.

**Read this first.** YouTube's terms of service do not allow downloading its videos except through its own features (its offline feature, for example), and most recordings are protected by copyright. Fetch only recordings whose artists allow it, or that you have the right to use. The choice is yours; the command cannot check it for you.

**One time: install the tool.** `fetch` starts a separate program, **yt-dlp**. Installing it downloads it from PyPI, so nothing does it for you. It needs three things, and `doctor` checks them:

```bash
node --version                                        # YouTube is read with a JavaScript runtime: Node 22 or newer is enough (it is probably there already) ...
brew install deno                                     # ... if node is missing or older: Deno is the one yt-dlp prefers
~/Lostland/analyzer-venv/bin/pip install "yt-dlp[default]"   # yt-dlp with its "default" extra (the quotes matter); ffmpeg is already there from step 1
python tasks/music-analyzer/analyzer.py doctor        # under "optional: fetch", yt-dlp, ffmpeg and the JavaScript runtime should say [ok]
```

**Each time.** Give it links of videos and/or song ids from `ids.csv` (in Terminal, put a link in quotes, because of the `?`):

```bash
# look first: says what would be fetched and what skipped; contacts nothing, writes nothing
python tasks/music-analyzer/analyzer.py fetch --dry-run 'https://www.youtube.com/watch?v=VIDEO_ID' ali-youssefi-unite
# then for real
python tasks/music-analyzer/analyzer.py fetch 'https://www.youtube.com/watch?v=VIDEO_ID' ali-youssefi-unite
# or many, from a text file with one link or song id per line (# starts a comment)
python tasks/music-analyzer/analyzer.py fetch --file ~/Lostland/urls.txt
```

A song id is looked up in the catalog and its first YouTube link is used; a file is saved as `<song id>.mp3` when the catalog has that video, else as `Title [video id].mp3` (which `run` lists under *Needs a name*, with where it came from, until you rename it to the song's id). It saves one video at a time, waits ten seconds between videos, uses no cookies and no sign-in, skips what it fetched before or what is measured already, and tells you about each video it could not take (private, removed, age-restricted, too long, a live stream) and carries on. If YouTube asks for a sign-in ("confirm you're not a bot") or limits the requests, it **stops**, and nothing is done to get around that: wait some hours and run the same command again. At the end it prints a summary and the exact line that measures what it saved, which looks like this:

```bash
~/Lostland/analyzer-venv/bin/python tasks/music-analyzer/analyzer.py run --min-age 0
```

Run that line yourself, or ask a Claude session on this Mac to run it and read `~/Lostland/music-inbox/REPORT.md`. The measurement then says where its audio came from (`fetched.json` in the inbox keeps the address, the day and the tool for every file). The full list of options and rules: `tasks/music-analyzer/README.md`.

---

## Optional: Essentia (genre, instruments, mood, voice, who sings, how it feels, the key)

Without it you get tempo and loudness only. With it the analyzer also asks pretrained models (Essentia + TensorFlow; the Discogs-EffNet family) and stores only the labels that stand for a word of `vocabulary.json`: five models give genre, instruments, mood, voice and who sings. Three small extra models (optional, 4 MB together) give numbers that are no word of the vocabulary and are stored as numbers: **acoustic** (0 to 1), **danceability** (0 to 1), and **arousal** and **valence** (1 to 9: how calm or lively, how sad or happy). Valence is the least reliable of them across cultures: take it as a hint. And Essentia's key finder gives the **key** of the music: two key profiles (one made for classical, one for dance music) each name a tonic and a mode, and the key is written only where they agree (where they agree on the tonic alone, the tonic is written without a mode; where they disagree, no key). Neither profile was made for sung devotional music or for modes that are neither major nor minor, which is most of the music of Persia, Arabia and India: treat the key as a hint until you have compared it with songs you know.

**Licence and credit first.** The models are from the Music Technology Group (UPF). Their models page says CC BY-NC-SA 4.0 (non-commercial, share-alike); the LICENSE file in their models folder says CC BY-NC-ND 4.0. A non-commercial site fits both; read the one that comes with the models, and ask the group which applies if you ever republish the measurement files themselves. Credit is owed in both: if numbers measured with these models are shown on the site, add a line like "Music analysis with Essentia models (Alonso-Jiménez, Bogdanov, Pons, Serra: TensorFlow Audio Models in Essentia, ICASSP 2020), Music Technology Group, Universitat Pompeu Fabra". The Essentia library itself is AGPL-3.0; the analyzer only runs it, unchanged, as a program of its own. Tempo and loudness (librosa, ffmpeg) have no such restriction.

**Native route (recommended).** A second environment, because Essentia brings its own TensorFlow. Both steps are downloads and need your OK: `essentia-tensorflow` from PyPI (about 108 MB) and the model files from essentia.upf.edu (about 31 MB in 20 files):

```bash
cd ~/Code/lostland
python3.12 -m venv ~/Lostland/essentia-venv && ~/Lostland/essentia-venv/bin/pip install -r tasks/music-analyzer/requirements-essentia.txt
bash tasks/music-analyzer/fetch-models.sh            # the model files into ~/Lostland/essentia-models; run it again after an update to get new ones, it skips what is there
source ~/Lostland/analyzer-venv/bin/activate
python tasks/music-analyzer/analyzer.py doctor       # "native" should now say [ok], with the extra models and the key listed below it
```

Or let `tasks/measure-songs.sh --setup-essentia` do both (it says what it downloads, and only does it when you give that flag).

After that `run` uses Essentia on its own (`--essentia auto`); `--essentia off` skips it. The listening runs in the second environment (`essentia_worker.py`), so the two sets of packages never meet. The three extra models and the key are each optional: one that is missing or fails is left out and named under *Warnings* in `REPORT.md`, and the other measurements are kept. If `fetch-models.sh` reports a 404, the file names on https://essentia.upf.edu/models.html have changed: edit the list in the script.

**Docker route (only if the native route fails).** The official Essentia images are retired, and Essentia's PyPI package has no Linux ARM build, so on Apple Silicon this runs an x86 image under emulation, where TensorFlow sometimes stops with "Illegal instruction". Docker Desktop or OrbStack must be running.

```bash
docker build --platform linux/amd64 -t lostland-essentia -f tasks/music-analyzer/Dockerfile.essentia tasks/music-analyzer
python tasks/music-analyzer/analyzer.py run --essentia docker
```

**What Essentia changes in the catalog:** a genre, instrument, mood or voice word is stored (`basis: measured`) only above the minimum confidence in `measurement-rules.json` and only if the rules map the model's label to a word of the vocabulary; a weaker reading becomes a *suggestion*; a model label with no word is listed in `REPORT.md` and **never stored**; a value written by a page (`stated`) is never replaced, a difference is listed in the report. The acoustic, danceability, arousal and valence numbers and the key are stored in `measurements.json` only (with their model and tool) and are shown in the report; no record or page changes because of them (a possible filter for the Music page is proposed in `src/data/song-catalog/README.md`, not built). Models for Persian classical music, chant and a cappella do not exist in this set, so those words are never produced; a recording of one may be labelled something close (`world`, `folk`), which is why thresholds are to be tuned against songs you know.

---

## Optional: Whisper (the language that is sung, and the sung words against the texts)

Without it the `lang` of a recording is only what a page says. With it the analyzer listens to up to five stretches of 30 seconds of each song (only where there is a voice), asks Whisper, a speech model, which language it hears, lets the stretches vote, and compares the winner with the recording's stated `lang`. **It only tells you**: a clear disagreement is listed in `REPORT.md` under *Disagrees with a stated value* (both languages, the confidence, how many stretches agreed), a doubtful one under *Kept as suggestions*, and the record is never changed.

What to expect. The vote is limited to the languages the catalog uses (a Whisper model chooses among about 100; among a few dozen it is much surer), and the unrestricted answer is kept beside it, so "the model hears a language the catalog does not have" stays visible. Whisper was trained on speech, not singing: it is least sure of sung Persian, Arabic and Hindi-Urdu, which sound alike to it (those pairs are only ever *suggestions*), and it has no word for Zulu, Xhosa, Swati or Bislama (songs in those are not checked: the report says nothing about them). Instrumental recordings are left alone. Every threshold (0.6 confidence, half of the stretches agreeing) is a guess until the first real run: listen to 20 or 30 songs you know and compare with the report before you trust a disagreement.

`--lyrics` goes further and slower: Whisper writes the words of the stretches down, and the analyzer compares them with the texts of the catalog (`texts.json`) to see whether the song sings the text the record says (or another one). **Copyright:** the sung words are a copy of what somebody else sings and may be protected. They are held in memory for the comparison only: not written to any file, not logged (an error message quotes the program's error output, never its answer), and **thrown away**. What is stored is the key of the closest text, a score and a verdict. Keep it that way: storing or publishing transcripts needs a decision about copyright first.

**Licence.** Whisper (code and weights) is MIT-licensed (OpenAI); faster-whisper and CTranslate2, which run it, are MIT too. There is no duty on what they output.

**One time.** Two downloads, each needs your OK: the Python packages (faster-whisper and ctranslate2 from PyPI; no PyTorch) and the model `large-v3` from Hugging Face (about 3.1 GB, into `~/Lostland/whisper-models`):

```bash
cd ~/Code/lostland
python3.12 -m venv ~/Lostland/whisper-venv && ~/Lostland/whisper-venv/bin/pip install -r tasks/music-analyzer/requirements-whisper.txt
bash tasks/music-analyzer/fetch-whisper-model.sh     # large-v3; add a folder and a model name for another: ... ~/Lostland/whisper-models turbo
source ~/Lostland/analyzer-venv/bin/activate
python tasks/music-analyzer/analyzer.py doctor       # "faster-whisper" should now say [ok]
```

Or `tasks/measure-songs.sh --setup-whisper` does both. After that `run` listens on its own (`--whisper auto`); `--whisper off` skips it; add `--lyrics` for the words. The analyzer never downloads the model (the worker only loads it from the folder, and starts with `HF_HUB_OFFLINE=1`): a missing model is an error that names the script above. `large-v3` is the surest about the language; `turbo` (about 1.6 GB: `bash tasks/music-analyzer/fetch-whisper-model.sh ~/Lostland/whisper-models turbo`, then `--whisper-model turbo`) is faster and fine for `--lyrics`; `small` (0.5 GB) is much less sure about singing. Time per song has not been measured here: on the CPU of an M1 expect something like 15 to 20 seconds for the language vote with `large-v3`, and minutes with `--lyrics`, so the first full run of the catalog is an evening job; the report names the model that listened.

---

### Songs that were measured before a listener existed

A file that was moved to `done/` can be listened to again for just the blocks its entry lacks (loudness, key, language, ...), without measuring the tempo again or replacing anything measured before:

```bash
tasks/measure-songs.sh ~/Lostland/music-inbox/done --after keep
```

It finds each record by the file name, leaves the files where they are, and only adds what is missing (`--force` would measure everything again). It also says "no fetched.json" for that folder: ignore that, the entries already say where each file came from.

---

## Install record: the first real install (2026-12-13)

What was installed on the first Mac (Apple M1 Pro, 16 GB, macOS 27.2.1; Homebrew Python 3.12.3, ffmpeg 8.0.1, Node 22.22.0), with the command, the size on disk and the time it took. Every download came from an official place (PyPI, essentia.upf.edu, Hugging Face's `Systran` repository), every version is pinned, and none of it needed `sudo`. The Mac mini takes the same commands.

| What | Command (from the repository) | On disk | Took |
|---|---|---|---|
| Whisper environment: faster-whisper 1.2.1, ctranslate2 4.9.3 and 21 small packages, all pinned in `requirements-whisper.txt` | `python3.12 -m venv ~/Lostland/whisper-venv && ~/Lostland/whisper-venv/bin/pip install -r tasks/music-analyzer/requirements-whisper.txt` | 229 MB | 15 s |
| Essentia environment: essentia-tensorflow 2.1b6.dev1177 (the wheel is 108 MB), numpy 1.26.4, PyYAML 6.0.2, six 1.16.0 | `python3.12 -m venv ~/Lostland/essentia-venv && ~/Lostland/essentia-venv/bin/pip install -r tasks/music-analyzer/requirements-essentia.txt` | 529 MB | 25 s |
| Essentia models: 20 files, 31 MB | `bash tasks/music-analyzer/fetch-models.sh` | 33 MB | 3 min 42 s, after 7 min lost to time-outs (below) |
| Whisper model `large-v3`: Hugging Face `Systran/faster-whisper-large-v3`, revision `edaa852ec7e145841d8ffdb056a99866b5f0a478` (`model.bin` 3.09 GB) | `bash tasks/music-analyzer/fetch-whisper-model.sh` | 2.9 GiB | 3 min 50 s |
| Loudness | nothing to install: ffmpeg's `ebur128` filter (and `pyloudnorm`, which would do the same, is not needed) | | |

After it, `analyzer.py doctor` ends with: *ready to measure tempo and loudness; also genre, instruments, mood, voice and key (Essentia); also the language sung (Whisper)*, `pip check` finds no broken requirement in any of the three environments, and both workers answer `--check` with `ok`.

- **essentia.upf.edu is slow and drops about four connections in ten** (the TLS handshake or the first byte never comes; measured with repeated requests, over IPv4 and IPv6 alike). The first version of `fetch-models.sh` (three retries, no stall limit) got 2 of the 20 files in seven minutes and then stopped on a time-out. It now gives up on an attempt that moves under 20 KB/s for 20 seconds and tries again, up to ten times; the second run fetched the other 18 files in 3 min 42 s. It skips files it already has, so it can simply be run again.
- Hugging Face prints "unauthenticated requests" (no token was needed and nothing was refused; the warning says a token would give higher rate limits and faster downloads). `fetch-whisper-model.sh` prints the revision it got and says so if it is not the tested one above: the weights of a model can change in its repository, and the measurements record the model by its name only.
- **Time per song on this Mac** (CPU only; Whisper has no Apple GPU route): loudness about 2 s, Essentia about 6 s, Whisper's language check about 19 s (large-v3, five stretches of 30 s), `--lyrics` about 15 s more; five songs took 2.5 minutes in all, so the 159 songs of the catalog take about 80 minutes without `--lyrics`. Run it at night.

---

## Every night (launchd)

A LaunchAgent runs the analyzer at 03:30 on what is in the inbox. It needs you to be logged in (a Mac mini that stays on is fine), the repository **not** under Desktop, Documents or Downloads (macOS keeps background jobs out of those), and the inbox folder to exist.

```bash
cd ~/Code/lostland
mkdir -p ~/Lostland/music-inbox ~/Library/LaunchAgents
sed -e "s|__HOME__|$HOME|g" -e "s|__REPO__|$PWD|g" tasks/music-analyzer/com.lostland.music-analyzer.plist \
  > ~/Library/LaunchAgents/com.lostland.music-analyzer.plist
plutil -lint ~/Library/LaunchAgents/com.lostland.music-analyzer.plist
launchctl bootstrap "gui/$(id -u)" ~/Library/LaunchAgents/com.lostland.music-analyzer.plist
```

**Installed the job when the analyzer was still in `scripts/music-analyzer/`?** That plist names a file that is gone. Take it out and install again with the commands above:

```bash
launchctl bootout "gui/$(id -u)/com.lostland.music-analyzer"      # "no such process" just means it was not loaded
```

Run it once now to see that it works, and read its log:

```bash
launchctl kickstart -k "gui/$(id -u)/com.lostland.music-analyzer"
cat ~/Lostland/music-inbox/launchd.log
```

To stop it: `launchctl bootout "gui/$(id -u)/com.lostland.music-analyzer"` and delete the plist. To change the hour, edit `Hour` and `Minute` in the installed plist, then `bootout` and `bootstrap` again. It only changes files in the working copy of the repository; in the morning look at `git status` and `git diff`, and commit what is right (it never commits, pushes or deploys). `--min-age 300` in the plist leaves files changed in the last five minutes, so a download in progress is not touched.

---

## If something goes wrong

| What you see | What to do |
|---|---|
| `librosa` missing in `doctor`, or `ModuleNotFoundError` | you are not in the environment: `source ~/Lostland/analyzer-venv/bin/activate` |
| `pip install` fails on `numba` or `llvmlite` | the environment was made with a Python newer than 3.12: `python --version` must say 3.12; recreate it with `/opt/homebrew/bin/python3.12 -m venv` |
| `ffmpeg: not found` | `brew install ffmpeg`; the nightly job needs `/opt/homebrew/bin` in its PATH (the plist has it) |
| A file stays in the inbox | read `REPORT.md`: *Needs a name* (rename it to the id), *Still being written* (wait, or `--min-age 0`), or *Failed* (its reason is written there; often a file that is not really audio) |
| Terminal asks to access Downloads or Desktop | allow it (System Settings → Privacy & Security → Files and Folders) |
| Essentia says `[--]` in `doctor` | the reason is printed beside it: no models yet (`fetch-models.sh`), or the environment is missing |
| `doctor` lists extra models as not ready, or says the key is missing | those are optional: run `bash tasks/music-analyzer/fetch-models.sh` again for the extra models; the key needs the `essentia-tensorflow` build pinned in `requirements-essentia.txt` |
| `faster-whisper` says `[--]` in `doctor`, or the report says `language: off (...)` | the reason is printed beside it, with the two commands that set it up (your OK: downloads); `--whisper off` silences it |
| The report says the language heard differs from `lang` | it only tells you: listen to the song, then change `lang` in the recordings yourself if the catalog is wrong. Persian, Arabic and Urdu and Hindi are easily confused; a doubtful reading is a suggestion only |
| `cannot fetch: yt-dlp is not installed`, or `[--] yt-dlp` in `doctor` | install it (your OK, a download from PyPI): `~/Lostland/analyzer-venv/bin/pip install "yt-dlp[default]"` |
| `[--] JavaScript runtime` or `[--] yt-dlp-ejs` in `doctor` | yt-dlp cannot read YouTube without them: `brew install deno` (or Node 22 or newer), and `~/Lostland/analyzer-venv/bin/pip install -U "yt-dlp[default]"` for the add-on (your OK) |
| `fetch` stops at "confirm you're not a bot" or a "limiting the requests" message | by design: YouTube wants a sign-in or is limiting this computer, and nothing is done to get around it. Wait some hours, give fewer videos at a time, and run the same command again (what was fetched is skipped) |
| `fetch` says "update yt-dlp" or `unable to extract` | YouTube changed something, or the JavaScript runtime or the yt-dlp-ejs add-on is missing (`doctor` shows both): `~/Lostland/analyzer-venv/bin/pip install -U "yt-dlp[default]"` (your OK), then run the same command again |
| `fetch` says a video is private, removed, age-restricted, too long or a live stream | it cannot take that one and went on with the others; `--max-minutes 90` lets a longer video through (default 60) |
| A measurement looks wrong | `REPORT.md` shows the confidence; below the threshold it is only a suggestion. Thresholds are guesses until compared with songs you know: change `measurement-rules.json`, then `analyzer.py apply` |
| You want to undo a measurement | before committing: `git restore src/data/song-catalog`, and delete `measurements.json` if `git status` shows it as new. After committing: delete the recording's entry in `measurements.json` and run `analyzer.py apply`; the field goes back to what it was |

## Where things are

| Path | What |
|---|---|
| `~/Lostland/music-inbox/` | the inbox (`LOSTLAND_MUSIC_INBOX` or `--inbox` changes it); `fetched.json` in it is what `fetch` saved and from where |
| `~/Lostland/analyzer-venv/` | the Python environment for librosa |
| `~/Lostland/essentia-venv/`, `~/Lostland/essentia-models/` | the optional Essentia environment and models |
| `~/Lostland/whisper-venv/`, `~/Lostland/whisper-models/` | the optional Whisper environment (faster-whisper) and model |
| `src/data/song-catalog/measurements.json` | what was measured, per recording, with the SHA-256 of the audio |
| `src/data/song-catalog/measurement-rules.json` | thresholds and label-to-word maps |
| `tasks/music-analyzer/README.md` | how it works, for whoever maintains it |
