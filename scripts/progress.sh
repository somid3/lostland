#!/bin/zsh
# Rewrites progress.md from live counts. Safe to run any time.
cd "$(dirname "$0")/.."
python3 scripts/assemble.py > /dev/null
S=$(cat raw/stats.json)
cat > progress.md <<MD
# YouTube catalog — progress (auto-written $(date '+%Y-%m-%d %H:%M %Z'))

| item | count |
|---|---|
| candidate video IDs (all traces) | $(cut -f1 candidates.tsv | sort -u | wc -l | tr -d ' ') |
| leads not promoted (weak search hits, kept unjudged) | $(cut -f1 unreviewed_leads.tsv | sort -u | wc -l | tr -d ' ') |
| metadata fetched | $(wc -l < meta.jsonl | tr -d ' ') |
| metadata unavailable (private/removed) | $(cat meta_errors.tsv 2>/dev/null | wc -l | tr -d ' ') |
| still in fetch queue | $(wc -l < queue.txt | tr -d ' ') (fetcher skips done ones) |
| listings done (searches, playlists, channel tabs) | $(wc -l < listed.tsv | tr -d ' ') |
| site pages crawled (Bahá'í Blog / BahaiTeachings) | $(wc -l < raw/crawl-bahaiblog.done | tr -d ' ') / $(wc -l < raw/crawl-bahaiteachings.done | tr -d ' ') |
| judge batches in / out | $(ls judge/in | wc -l | tr -d ' ') / $(ls judge/out | wc -l | tr -d ' ') |

Stats from the last assemble:

\`\`\`json
$S
\`\`\`

## What is left / how to resume
- Fetch: \`./scripts/fetch_meta.py 5\` (reads queue.txt, skips IDs already in meta.jsonl or meta_errors.tsv; stops on \`touch STOP\`; writes HALT on a bot check).
- New leads → candidates/queue/playlists/channels: \`./scripts/promote.py\`, then list the new \`raw/tolist-*.tsv\` with \`./scripts/ytflat.py FILE 2\`.
- Judge: \`./scripts/triage.py\` then \`./scripts/make_batches.py 120\`, then the judge workflow over the new \`judge/in\` batches.
- Rebuild deliverables: \`./scripts/assemble.py\`; refresh this file: \`./scripts/progress.sh\`.
MD
echo written
