# YouTube catalog — progress (auto-written 2026-12-20 17:14 PST)

| item | count |
|---|---|
| candidate video IDs (all traces) | 856581 |
| leads not promoted (weak search hits, kept unjudged) | 145548 |
| metadata fetched | 199081 |
| metadata unavailable (private/removed) | 26 |
| still in fetch queue | 623389 (fetcher skips done ones) |
| listings done (searches, playlists, channel tabs) | 43580 |
| site pages crawled (Bahá'í Blog / BahaiTeachings) | 4386 / 10351 |
| judge batches in / out | 366 / 582 |

Stats from the last assemble:

```json
{
 "meta_fetched": 199071,
 "model_judged": 107570,
 "rule_judged": 91071,
 "accepted": 31674,
 "rejected": 166967,
 "accepted_by_kind": [
  [
   "sung_prayer",
   8775
  ],
  [
   "song",
   7668
  ],
  [
   "sung_quote",
   4070
  ],
  [
   "hidden_word",
   2777
  ],
  [
   "recitation",
   2407
  ],
  [
   "other",
   2165
  ],
  [
   "recited_with_music",
   1650
  ],
  [
   "performance",
   1226
  ],
  [
   "compilation",
   559
  ],
  [
   "instrumental",
   377
  ]
 ],
 "accepted_by_lang": [
  [
   "en",
   16359
  ],
  [
   "fa",
   3699
  ],
  [
   "ar",
   2882
  ],
  [
   "es",
   2079
  ],
  [
   "unknown",
   1197
  ],
  [
   "fr",
   1001
  ],
  [
   "lb",
   599
  ],
  [
   "pt",
   568
  ],
  [
   "hi",
   527
  ],
  [
   "zh",
   452
  ],
  [
   "bn",
   401
  ],
  [
   "zxx",
   363
  ],
  [
   "de",
   312
  ],
  [
   "it",
   212
  ],
  [
   "ru",
   204
  ],
  [
   "sw",
   170
  ],
  [
   "id",
   154
  ],
  [
   "tr",
   125
  ],
  [
   "ta",
   99
  ],
  [
   "is",
   91
  ],
  [
   "tl",
   85
  ],
  [
   "ur",
   84
  ],
  [
   "ne",
   80
  ],
  [
   "th",
   80
  ],
  [
   "pl",
   70
  ],
  [
   "az",
   66
  ],
  [
   "ms",
   59
  ],
  [
   "kn",
   58
  ],
  [
   "mn",
   42
  ],
  [
   "hy",
   35
  ],
  [
   "ja",
   34
  ],
  [
   "sv",
   33
  ],
  [
   "ko",
   32
  ],
  [
   "am",
   31
  ],
  [
   "zu",
   30
  ],
  [
   "hu",
   30
  ],
  [
   "lo",
   29
  ],
  [
   "or",
   29
  ],
  [
   "kk",
   27
  ],
  [
   "mi",
   26
  ]
 ],
 "accepted_music_unsure": 8399,
 "channels_with_accepted": 3779,
 "accepted_without_bahai_word_in_title_or_channel": 11663,
 "accepted_without_bahai_word_anywhere": 4145
}
```

## What is left / how to resume
- Fetch: `./scripts/fetch_meta.py 5` (reads queue.txt, skips IDs already in meta.jsonl or meta_errors.tsv; stops on `touch STOP`; writes HALT on a bot check).
- New leads → candidates/queue/playlists/channels: `./scripts/promote.py`, then list the new `raw/tolist-*.tsv` with `./scripts/ytflat.py FILE 2`.
- Judge: `./scripts/triage.py` then `./scripts/make_batches.py 120`, then the judge workflow over the new `judge/in` batches.
- Rebuild deliverables: `./scripts/assemble.py`; refresh this file: `./scripts/progress.sh`.
