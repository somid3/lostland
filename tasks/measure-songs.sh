#!/bin/bash
# measure-songs.sh: one command that measures the tempo and loudness of the
# MP3s fetched by tasks/fetch-songs.sh, and writes them into the song catalog.
#
#   tasks/measure-songs.sh                     # the inbox: ~/Lostland/music-inbox
#   tasks/measure-songs.sh ~/Desktop/inbox     # or a folder copied from the Mac Mini
#
# Copy the whole folder from the Mac Mini, fetched.json included: it holds each
# file's YouTube address, which the catalog keeps beside every measurement.
#
# The first time only, it makes ~/Lostland/analyzer-venv with the analyzer's
# pinned packages (a download from PyPI, needs Python 3.12). Nothing is
# downloaded while measuring. Each measured file moves to done/ in the folder.
# Nothing is committed: look with `git diff src/data/song-catalog` afterwards.
#
# Arguments after the folder go to `analyzer.py run`, e.g. --dry-run to look first.
set -euo pipefail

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

[ -f "$INBOX/fetched.json" ] || echo "Note: no fetched.json in $INBOX, so the YouTube address of each file will not be recorded. Copy it from the Mac Mini's inbox if you can."

shopt -s nullglob nocaseglob
files=("$INBOX"/*.mp3 "$INBOX"/*.wav "$INBOX"/*.m4a "$INBOX"/*.flac)
echo "== Measuring ${#files[@]} audio file(s) in $INBOX"
"$PY" "$ANALYZER" run --inbox "$INBOX" --min-age 0 "$@"

echo
echo "== Done. Report: $INBOX/REPORT.md"
echo "What changed in the catalog: git diff src/data/song-catalog"
