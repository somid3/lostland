#!/bin/bash
# Fetches the Essentia models the analyzer uses (optional; for genre, instruments, mood, voice and who sings, and with the extra models
# for how acoustic, danceable, calm or lively and sad or happy it sounds). Run by the owner, once; run it again after an update of the
# analyzer to get the extras. The analyzer itself never downloads anything.
#
#   bash tasks/music-analyzer/fetch-models.sh [FOLDER]        default FOLDER: ~/Lostland/essentia-models
#
# The five heads and their embedding are needed (about 27 MB); the extras are optional (about 4 MB more): without them the run simply
# leaves those numbers out and says so in the report.
#
# Source: https://essentia.upf.edu/models.html (Music Technology Group, Universitat Pompeu Fabra). Their licence for the models is
# CC BY-NC-SA 4.0 (the LICENSE file next to the models says CC BY-NC-ND 4.0: read it): free for non-commercial use, with a separate
# commercial licence on request, and credit owed (SETUP-MAC.md has the line to credit). Read both before using the results for anything
# commercial.
set -euo pipefail
DEST="${1:-$HOME/Lostland/essentia-models}"
BASE="https://essentia.upf.edu/models"
mkdir -p "$DEST"

# essentia.upf.edu drops about four connections in ten (the TLS handshake or the answer never comes): a stalled attempt is given up after
# 20 seconds under 20 KB/s and tried again, up to 10 times (measured on 2026-12-13, IPv4 or IPv6, HTTP/1.1 or 2 alike).
fetch() {
  local file
  file="$(basename "$1")"
  if [ -s "$DEST/$file" ]; then echo "have   $file"; return; fi
  echo "fetch  $file"
  curl --fail --location --silent --show-error --retry 10 --retry-all-errors --retry-delay 2 --connect-timeout 10 --speed-limit 20000 --speed-time 20 --max-time 900 -o "$DEST/$file.part" "$BASE/$1"
  mv "$DEST/$file.part" "$DEST/$file"
}

fetch feature-extractors/discogs-effnet/discogs-effnet-bs64-1.pb
fetch feature-extractors/discogs-effnet/discogs-effnet-bs64-1.json
for m in genre_discogs400/genre_discogs400-discogs-effnet-1 \
         mtg_jamendo_instrument/mtg_jamendo_instrument-discogs-effnet-1 \
         mtg_jamendo_moodtheme/mtg_jamendo_moodtheme-discogs-effnet-1 \
         voice_instrumental/voice_instrumental-discogs-effnet-1 \
         gender/gender-discogs-effnet-1; do
  fetch "classification-heads/$m.pb"
  fetch "classification-heads/$m.json"
done

# the extras: the embedding of MusiCNN (for the DEAM head) and three small heads
fetch feature-extractors/musicnn/msd-musicnn-1.pb
fetch feature-extractors/musicnn/msd-musicnn-1.json
for m in danceability/danceability-discogs-effnet-1 \
         mood_acoustic/mood_acoustic-discogs-effnet-1 \
         deam/deam-msd-musicnn-2; do
  fetch "classification-heads/$m.pb"
  fetch "classification-heads/$m.json"
done
echo "models are in $DEST"
