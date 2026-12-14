#!/bin/bash
# fetch-songs.sh: one command on the Mac Mini that saves the audio of every
# catalog song with a YouTube link as an MP3, ready for the tempo analysis.
#
#   git pull && tasks/fetch-songs.sh                  # into ~/Lostland/music-inbox
#   git pull && tasks/fetch-songs.sh ~/Music/lostland # or into a folder you choose
#
# What it does, each time:
#   1. the first time only: makes the Python environment ~/Lostland/analyzer-venv
#      and installs yt-dlp in it (a download from PyPI); later runs update yt-dlp,
#      because YouTube changes often
#   2. lists every song of the catalog (this checkout) that has a YouTube link
#   3. fetches them one at a time, 10 s apart, into the inbox; songs fetched before
#      are skipped, so running it again only fetches what is new or failed
#
# The MP3s and fetched.json (where each came from) land in the folder given as the
# first argument (made if missing), else $LOSTLAND_MUSIC_INBOX, else
# ~/Lostland/music-inbox. Copy that whole folder to the machine that measures,
# then run tasks/measure-songs.sh there.
#
# YouTube's terms do not allow downloading except through its own features, and
# most recordings are protected by copyright: fetch only recordings whose artists
# allow it, or that you have the right to use (tasks/music-analyzer/README.md).
#
# Arguments after the folder go to `analyzer.py fetch`, e.g. --dry-run to look first.
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
VENV="$HOME/Lostland/analyzer-venv"
PY="$VENV/bin/python"
ANALYZER="$REPO/tasks/music-analyzer/analyzer.py"
INBOX="${LOSTLAND_MUSIC_INBOX:-$HOME/Lostland/music-inbox}"
if [ $# -gt 0 ] && [ "${1#-}" = "$1" ]; then INBOX="$1"; shift; fi

say() { printf '\n== %s\n' "$*"; }

# ffmpeg turns the audio into MP3, and yt-dlp needs a JavaScript runtime for YouTube
missing=()
command -v ffmpeg >/dev/null || missing+=("ffmpeg")
command -v node >/dev/null || command -v deno >/dev/null || missing+=("deno")
if [ ${#missing[@]} -gt 0 ]; then
  echo "Missing: ${missing[*]}. Install with Homebrew, then run this again:"
  echo "  brew install ${missing[*]}"
  exit 1
fi

if [ ! -x "$PY" ]; then
  say "First run: making the Python environment $VENV"
  BASE="$(command -v python3.12 || command -v python3)"
  mkdir -p "$(dirname "$VENV")"
  "$BASE" -m venv "$VENV"
fi

say "Installing or updating yt-dlp"
"$PY" -m pip install -q --disable-pip-version-check -U "yt-dlp[default]"

mkdir -p "$INBOX"
INBOX="$(cd "$INBOX" && pwd)"
say "Listing the catalog's songs"
LIST="$INBOX/to-fetch.txt"
"$PY" "$ANALYZER" ids --inbox "$INBOX" >/dev/null
"$PY" - "$INBOX/ids.csv" "$LIST" <<'EOF'
import csv, sys
rows = list(csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')))
ids = [r['id'] for r in rows if 'youtube.com' in (r.get('url') or '') or 'youtu.be' in (r.get('url') or '')]
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(ids) + '\n')
print(f"{len(ids)} of {len(rows)} songs have a YouTube link")
EOF

say "Fetching (songs fetched before are skipped)"
"$PY" "$ANALYZER" fetch --inbox "$INBOX" --file "$LIST" --limit 0 "$@"

say "Done. The MP3s and fetched.json are in $INBOX"
echo "Copy that whole folder to the machine that measures, then run there:"
echo "  tasks/measure-songs.sh /path/to/the/copied/folder"
