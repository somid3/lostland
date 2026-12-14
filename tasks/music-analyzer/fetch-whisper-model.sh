#!/bin/bash
# Fetches a Whisper model for the language check (optional). Run by the owner, once. The analyzer itself never downloads anything.
#
#   bash tasks/music-analyzer/fetch-whisper-model.sh [FOLDER] [MODEL ...]
#       default FOLDER: ~/Lostland/whisper-models
#       default MODEL:  large-v3 (about 3.1 GB). `turbo` (about 1.6 GB) is the faster one, for `analyzer.py run --lyrics --whisper-model turbo`;
#                       `small` (about 0.5 GB) is much less sure about the language of singing.
#
# Needs the Whisper environment first (requirements-whisper.txt; SETUP-MAC.md, "Whisper"): faster-whisper does the download, from
# Hugging Face (the CTranslate2 conversions of OpenAI's Whisper, whose own licence is MIT), and keeps the files under FOLDER.
# Afterwards it asks the worker whether it can load the model from there.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PY="${LOSTLAND_WHISPER_PYTHON:-$HOME/Lostland/whisper-venv/bin/python}"
DEST="${1:-$HOME/Lostland/whisper-models}"
[ $# -gt 0 ] && shift
[ $# -gt 0 ] || set -- large-v3

if [ ! -x "$PY" ] || ! "$PY" -c 'import faster_whisper' 2>/dev/null; then
  echo "faster-whisper is not installed at $PY. Make the environment first:"
  echo "  python3.12 -m venv ~/Lostland/whisper-venv && ~/Lostland/whisper-venv/bin/pip install -r tasks/music-analyzer/requirements-whisper.txt"
  exit 1
fi
# The Hugging Face revision (commit) of each model that this was tested with. Another revision is only a warning: the weights may have changed,
# and the measurements say which model made them by its name only, so keep a note of the revision beside them.
tested_revision() { case "$1" in large-v3) echo edaa852ec7e145841d8ffdb056a99866b5f0a478 ;; esac; }
mkdir -p "$DEST"
for model in "$@"; do
  echo "fetch  $model  (into $DEST)"
  snapshot="$(HF_HUB_DISABLE_TELEMETRY=1 "$PY" -c 'import sys; from faster_whisper.utils import download_model; print(download_model(sys.argv[1], cache_dir=sys.argv[2]))' "$model" "$DEST" | tail -n 1)"
  echo "$snapshot"
  revision="$(basename "$snapshot")"
  wanted="$(tested_revision "$model")"
  if [ -n "$snapshot" ] && [ -n "$wanted" ] && [ "$revision" != "$wanted" ]; then
    echo "NOTE: $model is at revision $revision; it was tested at $wanted (the repository has changed since). Results may differ a little."
  elif [ -n "$snapshot" ]; then
    echo "revision $revision"
  fi
  "$PY" "$HERE/whisper_worker.py" --models "$DEST" --model "$model" --check
done
echo "the model(s) are in $DEST"
