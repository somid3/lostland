#!/bin/bash
# measure-songs.sh: one command that measures the tempo and loudness of the
# MP3s fetched by tasks/fetch-songs.sh, and writes them into the song catalog.
# With the optional listeners set up it also hears the language that is sung
# (Whisper), and genre, instruments, mood, voice, acoustic, danceability,
# calm or lively, and the key (Essentia).
#
#   tasks/measure-songs.sh                     # the inbox: ~/Lostland/music-inbox
#   tasks/measure-songs.sh ~/Desktop/inbox     # or a folder copied from the Mac Mini
#   tasks/measure-songs.sh ~/Desktop/inbox/done --after keep   # the same files again, for what was added since
#
# Copy the whole folder from the Mac Mini, fetched.json included: it holds each
# file's YouTube address, which the catalog keeps beside every measurement.
#
# The first time only, it makes ~/Lostland/analyzer-venv with the analyzer's
# pinned packages (a download from PyPI, needs Python 3.12). Nothing is
# downloaded while measuring. Each measured file moves to done/ in the folder.
# Nothing is committed: look with `git diff src/data/song-catalog` afterwards.
#
# The optional listeners are each set up once, and only when you ask, because
# each is a download (it says which, and from where, before it starts):
#
#   --setup-whisper     ~/Lostland/whisper-venv with faster-whisper (PyPI), and the
#                       Whisper model large-v3 (Hugging Face, about 3.1 GB)
#   --setup-essentia    ~/Lostland/essentia-venv with essentia-tensorflow (PyPI), and
#                       the Essentia models (essentia.upf.edu, about 31 MB)
#
# A run with a listener that is not set up goes on without it and says so in the
# report. Arguments after the folder go to `analyzer.py run`, e.g. --dry-run to
# look first, or --lyrics to also compare the sung words with the texts.
set -euo pipefail

SETUP_WHISPER=0
SETUP_ESSENTIA=0
REST=()
for arg in "$@"; do
  case "$arg" in
    --setup-whisper) SETUP_WHISPER=1 ;;
    --setup-essentia) SETUP_ESSENTIA=1 ;;
    *) REST+=("$arg") ;;
  esac
done
set -- ${REST[@]+"${REST[@]}"}

REPO="$(cd "$(dirname "$0")/.." && pwd)"
VENV="$HOME/Lostland/analyzer-venv"
PY="$VENV/bin/python"
ANALYZER="$REPO/tasks/music-analyzer/analyzer.py"
INBOX="${LOSTLAND_MUSIC_INBOX:-$HOME/Lostland/music-inbox}"
if [ $# -gt 0 ] && [ "${1#-}" = "$1" ]; then INBOX="$1"; shift; fi

if [ ! -d "$INBOX" ]; then
  echo "No folder at $INBOX"
  exit 1
fi
INBOX="$(cd "$INBOX" && pwd)"

command -v ffprobe >/dev/null || { echo "Missing ffmpeg. Install it, then run this again:"; echo "  brew install ffmpeg"; exit 1; }

if [ ! -x "$PY" ] || ! "$PY" -c 'import librosa' 2>/dev/null; then
  BASE="$(command -v python3.12 || true)"
  [ -n "$BASE" ] || { echo "The analyzer needs Python 3.12:"; echo "  brew install python@3.12"; exit 1; }
  [ -x "$PY" ] || { echo "== First run: making the Python environment $VENV"; "$BASE" -m venv "$VENV"; }
  echo "== Installing the analyzer's packages"
  "$PY" -m pip install -q --disable-pip-version-check -r "$REPO/tasks/music-analyzer/requirements.txt"
fi

if [ "$SETUP_ESSENTIA" = 1 ] || [ "$SETUP_WHISPER" = 1 ]; then
  BASE="$(command -v python3.12 || true)"
  [ -n "$BASE" ] || { echo "The listeners need Python 3.12:"; echo "  brew install python@3.12"; exit 1; }
fi
if [ "$SETUP_ESSENTIA" = 1 ]; then
  echo "== Essentia: the environment (essentia-tensorflow from PyPI) and the models (from essentia.upf.edu)"
  [ -x "$HOME/Lostland/essentia-venv/bin/python" ] || "$BASE" -m venv "$HOME/Lostland/essentia-venv"
  "$HOME/Lostland/essentia-venv/bin/pip" install -q --disable-pip-version-check -r "$REPO/tasks/music-analyzer/requirements-essentia.txt"
  bash "$REPO/tasks/music-analyzer/fetch-models.sh"
fi
if [ "$SETUP_WHISPER" = 1 ]; then
  echo "== Whisper: the environment (faster-whisper from PyPI) and the model large-v3 (from Hugging Face, about 3.1 GB)"
  [ -x "$HOME/Lostland/whisper-venv/bin/python" ] || "$BASE" -m venv "$HOME/Lostland/whisper-venv"
  "$HOME/Lostland/whisper-venv/bin/pip" install -q --disable-pip-version-check -r "$REPO/tasks/music-analyzer/requirements-whisper.txt"
  bash "$REPO/tasks/music-analyzer/fetch-whisper-model.sh"
fi

[ -f "$INBOX/fetched.json" ] || echo "Note: no fetched.json in $INBOX, so the YouTube address of each file will not be recorded. Copy it from the Mac Mini's inbox if you can."

shopt -s nullglob nocaseglob
files=("$INBOX"/*.mp3 "$INBOX"/*.wav "$INBOX"/*.m4a "$INBOX"/*.flac)
echo "== Measuring ${#files[@]} audio file(s) in $INBOX"
"$PY" "$ANALYZER" run --inbox "$INBOX" --min-age 0 "$@"

echo
echo "== Done. Report: $INBOX/REPORT.md"
echo "What changed in the catalog: git diff src/data/song-catalog"
