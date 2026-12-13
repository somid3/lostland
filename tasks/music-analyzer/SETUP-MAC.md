# Music analyzer: setting it up on a Mac (Apple Silicon, e.g. a Mac mini)

The analyzer is one of the background jobs in `tasks/` (see `tasks/README.md`); it used to be in `scripts/music-analyzer/`, and every command below uses the new place.

The analyzer measures songs from **audio files you give it**: tempo and loudness always, and, if you set up Essentia as well, genre, instruments, mood and voice. It writes what it heard into the song catalog (`src/data/song-catalog`). It **never downloads audio and never contacts YouTube or any other music site**: you put the files in a folder, it does the rest. The audio is never committed; the catalog keeps only a fingerprint of each file (its SHA-256) and the recording's own page.

What it does with a file, in order: finds which catalog recording the file is (by the file name, see below) → measures it → writes the result into the catalog → moves the file to `done/` (or deletes it, `--after delete`) → writes `REPORT.md`. It never commits or pushes: you look at `git diff` and commit yourself.

**What is needed:** some hundreds of megabytes of disk for ffmpeg and the Python packages (more with Essentia). How long a song takes has not been timed yet; librosa itself is quick, and the first run is slower because it compiles its code once.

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

Get the audio of one recording yourself (a download, a file you have) and **name the file after the recording's id**, keeping the extension (`.mp3`, `.wav`, `.m4a` or `.flac`). The id of the most-heard song is `ali-youssefi-unite`:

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

A different recording of an already measured song replaces the earlier measurement (the report says so). Changed a threshold in `src/data/song-catalog/measurement-rules.json`? `python tasks/music-analyzer/analyzer.py apply` re-applies everything measured so far, without any audio.

What is in the inbox folder: `ids.csv`, `REPORT.md` (the last run), `reports/` (every run's report), `done/` (handled audio; delete it whenever you like, the catalog does not need it), `launchd.log` (the nightly run's output).

---

## Optional: Essentia (genre, instruments, mood, voice, who sings)

Without it you get tempo and loudness only. With it the analyzer also asks five pretrained models (Essentia + TensorFlow; the Discogs-EffNet family) and stores only the labels that stand for a word of `vocabulary.json`.

**Licence first.** The models are from the Music Technology Group (UPF). Their models page says CC BY-NC-SA 4.0 (non-commercial, share-alike); another page of theirs says CC BY-NC-ND 4.0. Read the licence that comes with the models and decide whether using the results fits your use of the site before you download them. Tempo and loudness (librosa) have no such restriction.

**Native route (recommended).** A second environment, because Essentia brings its own TensorFlow:

```bash
cd ~/Code/lostland
/opt/homebrew/bin/python3.12 -m venv ~/Lostland/essentia-venv
~/Lostland/essentia-venv/bin/pip install -r tasks/music-analyzer/requirements-essentia.txt
bash tasks/music-analyzer/fetch-models.sh            # the model files (12 small files) into ~/Lostland/essentia-models; the only download of the whole tool
source ~/Lostland/analyzer-venv/bin/activate
python tasks/music-analyzer/analyzer.py doctor       # "native" should now say [ok]
```

After that `run` uses Essentia on its own (`--essentia auto`); `--essentia off` skips it. The listening runs in the second environment (`essentia_worker.py`), so the two sets of packages never meet. If `fetch-models.sh` reports a 404, the file names on https://essentia.upf.edu/models.html have changed: edit the list in the script.

**Docker route (only if the native route fails).** The official Essentia images are retired, and Essentia's PyPI package has no Linux ARM build, so on Apple Silicon this runs an x86 image under emulation, where TensorFlow sometimes stops with "Illegal instruction". Docker Desktop or OrbStack must be running.

```bash
docker build --platform linux/amd64 -t lostland-essentia -f tasks/music-analyzer/Dockerfile.essentia tasks/music-analyzer
python tasks/music-analyzer/analyzer.py run --essentia docker
```

**What Essentia changes in the catalog:** a genre, instrument, mood or voice word is stored (`basis: measured`) only above the minimum confidence in `measurement-rules.json` and only if the rules map the model's label to a word of the vocabulary; a weaker reading becomes a *suggestion*; a model label with no word is listed in `REPORT.md` and **never stored**; a value written by a page (`stated`) is never replaced, a difference is listed in the report. Models for Persian classical music, chant and a cappella do not exist in this set, so those words are never produced; a recording of one may be labelled something close (`world`, `folk`), which is why thresholds are to be tuned against songs you know.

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
| A measurement looks wrong | `REPORT.md` shows the confidence; below the threshold it is only a suggestion. Thresholds are guesses until compared with songs you know: change `measurement-rules.json`, then `analyzer.py apply` |
| You want to undo a measurement | before committing: `git restore src/data/song-catalog`, and delete `measurements.json` if `git status` shows it as new. After committing: delete the recording's entry in `measurements.json` and run `analyzer.py apply`; the field goes back to what it was |

## Where things are

| Path | What |
|---|---|
| `~/Lostland/music-inbox/` | the inbox (`LOSTLAND_MUSIC_INBOX` or `--inbox` changes it) |
| `~/Lostland/analyzer-venv/` | the Python environment for librosa |
| `~/Lostland/essentia-venv/`, `~/Lostland/essentia-models/` | the optional Essentia environment and models |
| `src/data/song-catalog/measurements.json` | what was measured, per recording, with the SHA-256 of the audio |
| `src/data/song-catalog/measurement-rules.json` | thresholds and label-to-word maps |
| `tasks/music-analyzer/README.md` | how it works, for whoever maintains it |
