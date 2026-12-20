# Bahá'í music on YouTube — per-video catalog

Status: **in progress**. Live counts are in `progress.md` (rewritten by `scripts/progress.sh`). The totals section below is filled in at the end of the run.

Metadata only: no audio or video was downloaded. No login, no bot-check bypass. Requests were paced (1–3 s between listing requests; 5 metadata workers, 1 s apart; the fetcher writes `HALT` and stops by itself on any bot-check / 429 sign). yt-dlp was already on the machine in `~/Lostland/analyzer-venv` (from the music-analyzer work) and was used as-is; nothing was installed.

## Files

| file | what |
|---|---|
| `catalog.tsv` | **Accepted videos**: Bahá'í confidence ≥ 0.6 and music = yes or unsure (and kind ≠ talk). One row per video, sorted by confidence. |
| `catalog.jsonl` | Same rows as JSON, with the **full description** untruncated. |
| `rejected.tsv` | Judged and not accepted (not Bahá'í, or not music), with the reason and who judged it (model or rule), so nothing is judged twice. |
| `unreviewed_leads.tsv` | Weak leads never fetched (e.g. a search hit with no Bahá'í word, prayer incipit, known artist or confirmed channel). Reason column says why. ~2,200 of them were rescued by a title screen and moved into the queue. |
| `playlists.tsv` | Playlists that were listed and contain at least one accepted video: URL, id, title, owner, owner channel id, videos listed, accepted videos in it, how it was found. |
| `channels.tsv` | Channels with at least one accepted video: name, URL, id, accepted and rejected counts, whether all uploads were listed. |
| `artists_leads.tsv` | 1,393 Bahá'í musicians, choirs, labels and chanters gathered from Bahá'í Blog, BahaiTeachings, 9 Star Media / Bahá'í Music Store, Bahá'í Library (BAFA list), Wikipedia/Bahaipedia, choir festivals, Ruhi/children's resources, Persian/Arabic, Iberian/Latin American, European and Africa/Asia/Pacific sources, and SoundCloud/Spotify/site-catalog uploaders. Columns: name, kind, languages, country, evidence URL, YouTube, other links, notes, which lead angle found it. |
| `leads/` | Raw lead files per angle, the 1,045 prayer/passage incipit queries in 26 languages (`incipit-queries.tsv`), and the lead agents' own reports (`_agent-reports.md`). |
| `candidates.tsv` | Every video id seen with its trace (append-only; one id may have several trace rows). |
| `meta.jsonl` | Raw metadata per fetched video (title, channel, full description, dates, duration, counts, tags, category, music-rights fields, up to 12 newest comments, caption languages, capture date). |
| `site_youtube_refs.tsv` | Every YouTube video/playlist/channel reference found on 4,386 Bahá'í Blog pages and 10,351 BahaiTeachings.org pages (whole sitemaps walked), with the page URL. |
| `listings.jsonl`, `listed.tsv` | Raw results of every search, playlist, channel-tab and related-video listing, and the log of what was listed. |
| `judge/` | Judging inputs (`in/`), verdicts (`out/`), rule decisions (`rule_decisions.jsonl`), which model judged which batch (`models.tsv`). |
| `scripts/` | Everything used (see "How to resume"). |

### catalog.tsv columns

`url`, `video_id`, `title`, `channel`, `channel_url`, `upload_date` (YYYY-MM-DD), `duration_s`, `views`, `likes`, `comments` (count), `latest_comment_date` (newest of the comments read; YouTube gives relative times like "2 months ago", so this is approximate to that unit), `pinned_comment` (text, if the channel pinned one), `languages` (ISO 639-1 codes sung/spoken; `zxx` instrumental), `genre`, `kind` (song / sung_prayer / hidden_word / sung_quote / recited_with_music / instrumental / compilation / performance / recitation / other), `is_music` (yes / unsure), `music_reason` (one line), `bahai_text` (the Bahá'í text it sets, when identifiable), `artist`, `bahai_confidence` (0–1), `judged_by` (model and effort, or rule), `found_by` (every trace: search term, playlist, channel, page URL, related-to video), `captured` (date the metadata was read), `description` (full text, tabs/newlines flattened), `note`.

## Method

1. **Seeds**: 29,204 ids from the earlier count run (84 + 40 keyword searches); 12,743 had a Bahá'í word in title or channel and went first.
2. **Lead discovery** (12 research agents, one per angle, listed above) → `artists_leads.tsv` and `leads/`.
3. **Searches**: each artist name with and without "Bahá'í"; 1,045 incipit/title queries in 26 languages; playlist and channel searches for 210 phrases in ~40 languages and scripts.
4. **Sites**: full sitemap crawl of bahaiblog.net and bahaiteachings.org logging every YouTube link or embed.
5. **Playlists**: every playlist found whose title or owner looks Bahá'í, or that a Bahá'í site links, listed in full; music/prayer-titled first.
6. **Channels**: all uploads (videos, shorts, streams) and playlists of channels that a lead names, that a Bahá'í site links, whose name matches an artist lead, or that have several Bahá'í-looking fetched videos.
7. **Related / up next**: the watch page of each accepted video read once for its related videos.
8. **Title screen**: the ~45k weak leftovers (no Bahá'í word) screened by title and channel; plausible ones queued.
9. **Promotion rules** (`scripts/promote.py`): a lead becomes a candidate if it carries a Bahá'í word (Unicode-normalised, many scripts), matches a prayer incipit, comes from a known artist or confirmed channel, or is linked by a Bahá'í site; otherwise it is kept in `unreviewed_leads.tsv`.
10. **Metadata** for each candidate (`scripts/fetch_meta.py`).
11. **Rule triage** (`scripts/triage.py`): R1 no Bahá'í signal anywhere (title, channel, description, tags, incipit, artist, confirmed channel, Bahá'í-site link) → not Bahá'í; R2 title reads as talk/interview/news/class with no music word, Music category or incipit → not music; R3 under 20 s with no music signal → not music.
12. **Judging** by a model, in batches grouped by channel (`judge/models.tsv`): batches 1–29 by Fable (high effort), later batches by Sonnet (medium effort) to save usage. Each verdict gives Bahá'í confidence, music yes/no/unsure with a reason, kind, languages, genre, text set, artist, note.

## Totals, coverage gaps, how to resume

Filled in at the end of the run; until then see `progress.md`.
