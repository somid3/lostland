#!/bin/zsh
cd "$(dirname "$0")/.."; date
echo "meta $(wc -l < meta.jsonl)  errors $(wc -l < meta_errors.tsv 2>/dev/null)  queue $(wc -l < queue.txt)  candidates $(wc -l < candidates.tsv)  unreviewed $(wc -l < unreviewed_leads.tsv 2>/dev/null)"
echo "listings $(wc -l < listings.jsonl)  pl_leads $(wc -l < playlist_leads.jsonl)  ch_leads $(wc -l < channel_leads.jsonl)  listed $(wc -l < listed.tsv)  siterefs $(wc -l < site_youtube_refs.tsv)"
echo "crawl bb $(wc -l < raw/crawl-bahaiblog.done)/$(wc -l < raw/crawl-bahaiblog.urls)  bt $(wc -l < raw/crawl-bahaiteachings.done)/$(wc -l < raw/crawl-bahaiteachings.urls)"
echo "judge in $(ls judge/in | wc -l) out $(ls judge/out | wc -l)"
for f in raw/*.log; do echo "$f: $(grep -c . $f) lines, ERR $(grep -c '^ERR' $f)"; done
ls HALT STOP 2>/dev/null; ps aux | grep -E "fetch_meta|ytflat|crawl_site" | grep -v grep | awk '{print $12,$13,$14}'
