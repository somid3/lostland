# YouTube catalog — progress (auto-written 2026-12-19 18:48 PST)

| item | count |
|---|---|
| candidate video IDs (all traces) | 180884 |
| leads not promoted (weak search hits, kept unjudged) | 75713 |
| metadata fetched | 51698 |
| metadata unavailable (private/removed) | 26 |
| still in fetch queue | 114760 (fetcher skips done ones) |
| listings done (searches, playlists, channel tabs) | 16770 |
| site pages crawled (Bahá'í Blog / BahaiTeachings) | 4386 / 10351 |
| judge batches in / out | 214 / 216 |

Stats from the last assemble:

```json
{
 "meta_fetched": 51690,
 "model_judged": 34370,
 "rule_judged": 16818,
 "accepted": 18672,
 "rejected": 32516,
 "accepted_by_kind": [
  [
   "sung_prayer",
   5573
  ],
  [
   "song",
   5171
  ],
  [
   "sung_quote",
   2769
  ],
  [
   "hidden_word",
   1527
  ],
  [
   "other",
   814
  ],
  [
   "recitation",
   812
  ],
  [
   "performance",
   710
  ],
  [
   "recited_with_music",
   672
  ],
  [
   "compilation",
   394
  ],
  [
   "instrumental",
   230
  ]
 ],
 "accepted_by_lang": [
  [
   "en",
   10793
  ],
  [
   "fa",
   2231
  ],
  [
   "ar",
   1455
  ],
  [
   "es",
   1104
  ],
  [
   "unknown",
   620
  ],
  [
   "fr",
   387
  ],
  [
   "lb",
   281
  ],
  [
   "hi",
   275
  ],
  [
   "zxx",
   216
  ],
  [
   "pt",
   201
  ],
  [
   "zh",
   191
  ],
  [
   "bn",
   177
  ],
  [
   "de",
   157
  ],
  [
   "it",
   102
  ],
  [
   "sw",
   99
  ],
  [
   "tl",
   81
  ],
  [
   "ru",
   73
  ],
  [
   "ne",
   55
  ],
  [
   "id",
   53
  ],
  [
   "ta",
   52
  ],
  [
   "pl",
   49
  ],
  [
   "kn",
   47
  ],
  [
   "ur",
   38
  ],
  [
   "az",
   38
  ],
  [
   "tr",
   38
  ],
  [
   "ms",
   31
  ],
  [
   "hy",
   31
  ],
  [
   "sv",
   30
  ],
  [
   "mn",
   30
  ],
  [
   "th",
   28
  ],
  [
   "zu",
   25
  ],
  [
   "hu",
   25
  ],
  [
   "am",
   25
  ],
  [
   "mi",
   24
  ],
  [
   "ko",
   23
  ],
  [
   "lo",
   18
  ],
  [
   "ja",
   15
  ],
  [
   "sm",
   14
  ],
  [
   "hr",
   13
  ],
  [
   "fi",
   13
  ]
 ],
 "accepted_music_unsure": 3381,
 "channels_with_accepted": 2950,
 "accepted_without_bahai_word_in_title_or_channel": 7035,
 "accepted_without_bahai_word_anywhere": 2459
}
```

## What is left / how to resume
- Fetch: `./scripts/fetch_meta.py 5` (reads queue.txt, skips IDs already in meta.jsonl or meta_errors.tsv; stops on `touch STOP`; writes HALT on a bot check).
- New leads → candidates/queue/playlists/channels: `./scripts/promote.py`, then list the new `raw/tolist-*.tsv` with `./scripts/ytflat.py FILE 2`.
- Judge: `./scripts/triage.py` then `./scripts/make_batches.py 120`, then the judge workflow over the new `judge/in` batches.
- Rebuild deliverables: `./scripts/assemble.py`; refresh this file: `./scripts/progress.sh`.
