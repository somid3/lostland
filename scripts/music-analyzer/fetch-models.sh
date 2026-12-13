#!/bin/bash
# Fetches the Essentia models the analyzer uses (optional; only for genre, instruments, mood, voice and who sings).
# Run by the owner, once. The analyzer itself never downloads anything.
#
#   bash scripts/music-analyzer/fetch-models.sh [FOLDER]        default FOLDER: ~/Lostland/essentia-models
#
# Source: https://essentia.upf.edu/models.html (Music Technology Group, Universitat Pompeu Fabra). Their licence for the models is
# CC BY-NC-SA 4.0: free for non-commercial use, share-alike, with a separate commercial licence on request. Read it, and the
# LICENSE next to the models, before using the results for anything commercial.
set -euo pipefail
DEST="${1:-$HOME/Lostland/essentia-models}"
BASE="https://essentia.upf.edu/models"
mkdir -p "$DEST"

fetch() {
  local file
  file="$(basename "$1")"
  if [ -s "$DEST/$file" ]; then echo "have   $file"; return; fi
  echo "fetch  $file"
  curl --fail --location --silent --show-error --retry 3 --connect-timeout 20 --max-time 900 -o "$DEST/$file.part" "$BASE/$1"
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
echo "models are in $DEST"
