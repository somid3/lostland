## v2:3f73179ba9509b955b30e92d87ebde318923b9623940d53d0f8aec8461869024
Wrote 51 artist rows and 14 URL rows. The target is well over 100 artists, so this is only partial coverage. Search returned little on Persian and Arabic script queries. The reader tools were also weak at following lists.

Files:
- /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/artists-persian-arabic.tsv
- /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/urls-persian-arabic.tsv

Richest sources:
- Baha'i Blog Persian list (bahaiblog.net/articles/music_language/persian/, 24 items plus page 2) and Arabic list (.../arabic/, 14 items). The Studio Sessions YouTube playlist is PLePDtgwcyKAScvchcLzY-XZTmP2tdN-EY, and the channel is UC_wNlQnJNP8LRAhjGF3ZLKA.
- bahaimusicstore.com artist menu, which lists about 150 artists. I only expanded Sonbol Taefi and did not go through the rest.
- Ahdieh's Bandcamp, with about 12 Persian and multilingual albums.
- fundacionnehal.org, the Nehal Foundation in Spain, with Shokouh Rezaie, Behnam, and Pedram, Behnam and Hoda.
- Elahi Tarani (Arabic) and Salman Rafeei's Arabic album 44.

Names you suggested that I could not confirm as Bahá'í musicians:
- Narges Nouhnejad Fani, Gity Vahid, Mansoor Sobhani, Farzad Khozein, Parviz Meshkatian and Hooshmand Aghili.
- Fathieh Honari and the Vashaan Ensemble: they appear in the Bahá'í Music Store menu, but nothing I found links them to the Faith.

Several rows also have gaps:
- Persian-script spellings are given only where I was reasonably sure, and some are guesses.
- Most YouTube channel handles are missing. Only Baha'i Blog, Elahi Tarani, Vedad and the Rafeei playlist have URLs.
- Shokouh Rezaie and Shohreh Shahrezaei may be the same person; I did not confirm that.
- Ahdi, Pouya Ebrahimi and Behnam Rohani-Fard are rap or pop acts rather than devotional chant.

Not covered:
- Persian-language Bahá'í media (Payam-e-Doost, Noveen/Aasoo, BahaiView, Negah) and Iranian-diaspora YouTube channels.
- Channels that post chanted prayers without naming the Faith.
- Most of the Bahá'í Music Store Persian artists.
- Baha'i Blog's Studio Sessions beyond the Persian and Arabic tags.
- Arabic-world chanters beyond Bahrain, Kuwait and Tunisia, and historical or Iran-based chanters.
- Persian and Arabic search queries mostly returned irrelevant results, so many names are probably still missing.

## v2:ce07fa8c244629baead2edaefe155dbc2808b698f55a1e93cb0b89fefccd7322
Wrote 402 artist rows to /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/artists-bahaiblog.tsv and 17 rows to .../leads/urls-bahaiblog.tsv.

- Richest source: the Studio Sessions archive at https://www.bahaiblog.net/all-music/?music_category=studio-session. It runs 24 pages (about 570 sessions, 24 per page), and I walked all 24. Pagination is /all-music/page/N/?music_category=studio-session. A session post carries the performer name in its title.
- Second source: the Recording Artist archive (?music_category=recording-artist), 12 pages. I walked all 12. It covers Ali Youssefi, Elika Mahony, Luke Slott, Colby Jeffers, NAIM, Smith & Dragoman, the Toloui-Wallace family, Karim Rushdy, Erfan and others.
- Bahá'í Blog's YouTube channel is https://www.youtube.com/channel/UC_wNlQnJNP8LRAhjGF3ZLKA. A Studio Sessions playlist is PLePDtgwcyKAScvchcLzY-XZTmP2tdN-EY. SoundCloud is soundcloud.com/bahai-blog.
- Not covered:
  - Individual video URLs. Fetch results showed no YouTube embeds, so the urls file has no per-video links. It holds the channel, the playlist, SoundCloud, the two archives and curated list posts.
  - The other music categories (audio and other sub-categories), and the playlists on Bahá'í Blog's own channel beyond that one.
  - Per-artist YouTube channels (the column is empty), and most countries.
  - Lyrics and prayer text on post pages.
- Artist rows are grouped. Many performers are listed as combined entries ("A, B & C"), not split into individuals. Some names and languages are inferred from song titles and may be wrong.
- Next step: fetch an individual post page, for example https://www.bahaiblog.net/music/studio-session/rose-of-love-by-beeta-vahdat/, to get the embedded video ID. Then loop over the post URLs from the archive pages.

## v2:d9a5f9f051f026eedcca68be84ed84a2a367543a7e424a4b73aaf15c7ec371bd
Files written to /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/
- artists-bahaiteachings.tsv: 426 rows (151 from the 9 Star Media roster, about 260 from the Bahá'í Blog archive, plus BahaiTeachings.org features).
- urls-bahaiteachings.tsv: 13 rows. It holds only 2 YouTube URLs: the Bahá'í Blog channel UC_wNlQnJNP8LRAhjGF3ZLKA and one BWNS video page. The rest are archive or site pages. Another agent's file covers bahaiblog (artists-bahaiblog.tsv, 402 rows), so expect heavy overlap with mine.

Richest sources:
1. bahaiblog.net/all-music/ (42 pages of 24 items). I walked all 42 pages, but only artist and title were captured. Each item page embeds a YouTube video, so a follow-up should fetch the item pages to extract the video IDs. This is the best YouTube lead source.
2. 9starmedia.com/our-artists (151 artists on one page). The product-page slugs in the "other links" column are guessed from the names, so verify them.
3. BahaiTeachings.org music features. I read only the first search page and tag pages 1-2, and found about 15 named musicians.

Not covered:
- Most of the 612 BahaiTeachings.org search results and the later tag pages.
- Individual 9 Star Media artist pages (they may carry YouTube links), the BWNS music stories, bahai.org media, and the Brilliant Star "Music Café" archive on bahai.works.
- Many Bahá'í Blog entries credit only first names ("Nik, Matty & Howard", "Mariann & Laci"). I did not add those as artists, so the artist counts above leave them out. Their YouTube videos still need extracting from the item pages.
- Radio Bahá'í (WLGI) plays mostly general gospel and R&B, so I added only the station itself as a low-yield lead. last.fm returned HTTP 402.

## v2:ef27a5b22429df33592aa0c7c94c77b5883a163ab0d5b80d0a10c5375ae42d03
Partial result: I wrote 46 artist rows and 14 URL rows, far short of the 100+ artists you asked for. Almost everything comes from one aggregator, and I confirmed few YouTube channel URLs.

Files:
- /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/artists-africa-asia-pacific.tsv (46 rows)
- /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/urls-africa-asia-pacific.tsv (14 rows)

Richest sources:
- Baha'i Blog (bahaiblog.net) is the main one. Its YouTube channel is https://www.youtube.com/channel/UC_wNlQnJNP8LRAhjGF3ZLKA (@BahaiBlog), with 200-270+ Studio Sessions in 30-40 languages.
- Its language index at https://bahaiblog.net/articles/music_language/<lang> worked for Swahili, Hindi, Chinese, Japanese, Zulu, Xhosa, Urdu, Mandarin, Iban, Samoan, Te Reo Māori, Fijian, Hawaiian, Bislama, Lingala, Chichewa, Mongolian, Kazakh, Motu, Nalik, Lunda and Swati.
- Its all-music index (https://www.bahaiblog.net/all-music/, 42 pages) is not yet walked. I only read pages 1 and 6.
- Those pages list artists and titles but rarely give per-artist YouTube links.
- Other leads: bicentenary.bahai.org cards, the Baha'i Waiata Project (NZ), MANA (Pacific, with a Bandcamp page and an album video), Keiling Badi (Lingala, @KeilingBadi), Shimama and the Celebration Congo Choir (DRC), and the Baha'i Song Project (Dayyan Smith).

Not covered:
- The Baha'i Blog language index returned 404 for Tagalog, Thai, Korean, Indonesian, Tongan, Bengali, Amharic and Malay. Bahaiblog has no tags for these.
- I did not find any of these on YouTube: Tamil, Telugu, Marathi, Nepali, Sinhala, Vietnamese, Khmer, Tok Pisin, Kiribati, Marshallese, Luganda, Kikongo, Shona, Yoruba, Twi, Amharic.
- Most bicentenary.bahai.org card pages returned 404 or were only seen as search snippets. These include the Kampala, Lotus Temple, Battambang, Samoa and Kinshasa choirs, and the Thai, Indian and Nigerian songs.
- Native-script and local-platform searches (Baidu, Naver, Bilibili) were not run. The search tool is US-only and rarely returns YouTube URLs.
- Several artist rows have uncertain details and no YouTube channel. The Baha'i Waiata Project channel ID is unverified. The Nakhjavani & Gaone, Wei Han Wilhelm Eng & Nishana Rajan, Ellie/Rose/Steve and Mtali Shaka Banda rows have guessed languages or countries.

## v2:25e34d5c2aa8289be876de8c777e7aeffdb87e17fa7faff34de429ec09bf7eb0
Iberian/Latin America/indigenous angle, partial coverage only. This is far below the 100-artist target and I stopped early.

Counts: artists-iberian-latam.tsv has 53 rows, and urls-iberian-latam.tsv has 19 rows. Of the artist rows, about 35 are individual artists or groups and the rest are projects or institutions. The row count includes Bahá'í Blog's own sub-artists.

Both files are in /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/.

Richest sources:
- Bahá'í Blog Spanish listing, https://www.bahaiblog.net/articles/music_language/spanish. It has about 72 tracks over 3 pages, but I only read page 1 because the /page/2 and /page/3 fetches returned page 1 again. It also has a Portuguese listing of 9 tracks and a "43 studio sessions" page (?p=28464).
- Its YouTube channel is UC_wNlQnJNP8LRAhjGF3ZLKA, and its Studio Sessions playlist is PLePDtgwcyKAScvchcLzY-XZTmP2tdN-EY. The playlist has 200+ sessions.
- The Bahá'í Music Store roster at https://bahaimusicstore.com/our-artists lists 137 artists. I did not sort out language or country for most of them.
- bahaisongs.org Spanish catalog. Its content loads by script, so I couldn't list the songs.
- Bahá'í Association for the Arts profiles, e.g. Darío Cardoso at bahai-library.com/bafa.

Main leads:
- Leonor Dely & Millero Congo (Colombia)
- Arrayanes (Chile)
- Joze Marcelino (Portugal) and his choir Brisas da Alvorada
- Bruno Silvestre and Sonia Gomes (Portuguese)
- Roman Orona (Apache) and Kevin Locke (Lakota), both sing Bahá'í prayers

Not covered:
- Direct YouTube search. WebSearch returned almost no youtube.com URLs, so I found only 3 real YouTube URLs: the Bahá'í Blog channel, one Arrayanes video and one other video.
- Individual videos for most artists.
- Radio Bahá'í stations in Ecuador, Bolivia, Peru, Panama and Chile. I only confirmed the stations and the Chilean Mapuche music archive.
- Aymara, Guaraní, Mapudungun, Inuit and Navajo performers. I found nothing concrete.
- Names behind the Spain bicentenary album, the Costa Rica setting of the Báb's prayer, and the Guinea-Bissau and Angola songs (bicentenary.bahai.org pages).
- Brazilian children's-class and choir artists, and Lusophone Africa.
- Ruhi songs in Spanish.
- Bahá'í Blog Spanish pages 2 and 3.
- Several store-roster names (Alí Gómez, Paloma Marin, Bruno AR, Ladjamaya, Peter Held & Corinne Bahia) are unverified.
- The 'Planeta Paz' group (Cardoso's 1991 tour) left no online trace.

## v2:53183672a7a4b4617825784fcf3b4f97ff61ed2ba5bc0c6f6b0caf6b513525b7
Files written, though most rows are discovery-grade rather than YouTube-verified.

Counts (rows in each file):
- artists-wikis-history.tsv: 272 rows (names include some duplicates by spelling or alias; some rows are albums, compilations or one-off recordings rather than artists).
- urls-wikis-history.tsv: 27 rows. All are site, playlist or channel pages; I found no individual YouTube video or playlist URLs, and only one YouTube channel, the Baha'i Blog channel UC_wNlQnJNP8LRAhjGF3ZLKA.
- The YouTube channel column in the artists file is empty for every row. Albums and years are in the notes column where the sources gave them.
- Paths: /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/artists-wikis-history.tsv and .../leads/urls-wikis-history.tsv.

Richest sources:
- 9starmedia.com catalogs: bahai-music-devotions (164 albums, all 10 pages read) and bahai-music-inspired (209 albums, pages 1-12 read; items 19-36 may be missing). The same catalog is mirrored at bahaimusicstore.com.
- bahaiblog.net music category, all 7 pages: about 160 album and interview articles.
- Wikipedia and Bahaipedia "List of Bahá'ís", musicians section.
- Bahá'í Library "Music" tag and Simon Mawhinney's 1998 and 1999 recording reviews.
- The 1974 Hawaii LP "The New World Vol. 1" (alohagotsoul.com).

Not covered:
- Discogs, AllMusic and RateYourMusic are blocked or unreadable, so the 1960s-80s discographies are thin. Seals & Crofts, Dizzy Gillespie and Dan Seals are noted only from Wikipedia and Bahá'í sources, with no album lists.
- Several names in your brief were not confirmed on any page I read: Leslie & Kelly, Parrish & Toppano, Voices of Bahá, Narges, Kiu Haghighi, Buffy and The Dawnbreakers as a separate act.
- The Dawnbreakers appear only as the Seals & Crofts band name.
- I found no YouTube channels, so the next stage has to look them up per artist.
- Pages I could not open: last.fm (402 error), bahaipedia.org/Music (404), the Wikipedia Bahá'í Faith and the arts page (404), bahaichoralmusic.com (home page only, composer and choir lists not opened), and the Bahaipedia Children's Music category.
- Persian, Spanish and other non-English regional artists are only covered where 9starmedia or Baha'i Blog list them.

## v2:6b626074502028c9bee86532c8a6d800138d06b073e03b44604baaec3ca861c8
Wrote 143 artist/choir/channel rows to /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/artists-europe.tsv. Wrote 25 URL rows to urls-europe.tsv in the same folder. The URL count is small because WebSearch returned almost no YouTube URLs, so I mostly found channel handles via page text.

Richest sources:
- Baha'i Blog Studio Sessions: YouTube channel UC_wNlQnJNP8LRAhjGF3ZLKA, playlist PLePDtgwcyKAScvchcLzY-XZTmP2tdN-EY. It has 400+ sessions in 33 languages. European filming cities include Essen, Frankfurt, Genoa, Helsinki, Hluboka nad Vltavou, Belgrade, Bristol, London, Lisbon, Madrid, Paris, Stockholm, Tilburg, Budapest and Edinburgh. Per-session performers are only partly captured, so a separate pass on the playlist itself would add many more names.
- The European Baha'i Choral Festival 2019 playlist (PLePDtgwcyKAQmuE8CkBp0m0nv71i2bfMl), plus the European Baha'i Choir (virtual choir, Naw-Ruz 2021).
- https://bahai-library.com/bafa/music.htm, an old artist list by country. I took about 80 European names from it, and every one of those rows still needs checking and a channel lookup.
- The bicentenary.bahai.org country cards and the Bahá'í Music Store.

Standalone European leads with their own pages: Luke Slott (Dublin), Siria Rutstein (Edinburgh), Refuge (Finland), Projekt Leuchtfeuer (Stuttgart), Omid Gollmer (Stuttgart, own YouTube channel UC1xatmbFool9famt8NTp9sQ), Peter Held and Corinne Bahia, James Mohajer (Essen), Lemon Soul Trio, and Lucie Dubé (French Hidden Words, though she is Canadian).

Not covered:
- Almost no YouTube channel URLs for individual artists, since search results did not surface them. The channel column is mostly empty.
- The Russian, Ukrainian, Polish, Greek, Romanian, Scandinavian (outside Sweden and Finland) and Turkish scenes. I found only bicentenary mentions, with no named artists or channels.
- WebFetch failed on many bicentenary.bahai.org card pages (404s), the Stimmen Bahás site (an SSL error) and last.fm (402).
- Persian chanters based in Europe.
- Facebook and Instagram-only groups.
- Many languages likely exist only inside the Baha'i Blog playlist.

## v2:7a2bb570dbc6ba50d876e4a30841f9d39ffebd2da672c7c9c9e619eab71f3cdd
Wrote 287 rows to artists-labels-stores.tsv and 69 rows to urls-labels-stores.tsv (the other lead files in that folder belong to other agents). Both are in /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/.

Richest sources:
- **bahaimusicstore.com/our-artists:** 137 artists. I also read most of its devotional catalog (pages 1-8 of 9, 148 albums) and the first two pages of its inspired-music catalog.
- **bahaiblog.net:** the /all-music/ archive (42 pages, only page 1 read), the "?p=13135" artist roundup, and the Studio Sessions playlist.
- **bahai-library.com/bafa/music.htm:** a historical list of roughly 150 musicians and bands.
- **Others:** the Mawhinney CD reviews on Bahá'í Library, the Bahá'í Song Project site (about 20 credited contributors, 2011 founders Dayyan Smith and Nadine Reyhani), the Nehal Foundation (Persian prayer CDs), and Elika Mahony's 16-language Ridvan video set (16 video URLs plus a playlist).

Not covered:
- **Fetch failures:** the Bandcamp tag pages and last.fm returned errors. bahaisongproject.com showed only the homepage, so its full song and contributor list is missing, and so are its YouTube video links. The bicentenary.bahai.org album pages (Russia, Spain, Canada, Italy) returned 404, and 9starmedia.com/artists also returned 404.
- **Not looked at:** 9 Star Media's full roster, Special Ideas, Live Unity Productions, Kalimát Press, Images International, CD Baby, Spotify and Apple Music.
- **Not read:** inspired-music pages 3-8, devotional page 9, and pages 2-42 of the bahaiblog archive.
- **Missing links:** most artists have no YouTube handle yet, because I did not search YouTube for them. Names in the BAFA list and the Songsheets entry are only in my notes, not in the TSV. A few rows from the search summaries (Joel, Ahdieh, The Bird and the Butterfly) are unverified.

## v2:37c5ebc15ed419674eaad8ee082d2b021e9ff50bee11f927a15bb0a6adeb6099
Wrote 382 artist rows and 134 URL rows. All of it came from the local files. I did no web research, so the one allowed WebSearch was never used.

Files (in /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/):
- artists-platform-artists.tsv has 382 rows, 8 TAB columns, no header. About 28 rows are marked UNCERTAIN in the notes, mostly odd single-row hits from SoundCloud or Spotify. Column 5 holds a track or video URL. The notes start with "src: <file> (N rows)".
- urls-platform-artists.tsv has 134 rows. All are YouTube video URLs taken from the site's recordings/*.json. I left out SoundCloud and Spotify track URLs because they are not YouTube or listing sites.

Richest sources:
- Spotify, Bahá'í-flagged rows: about 230 distinct artists. Most are the individual performers on the Baha'i Blog Studio Sessions volumes and the Temple of Chile compilation. Other big contributors are "Arabic Baha'i Prayers & Songs" (155 rows), Jack Lenz, Bob Alcivar, Zohrab Chong, the festival choirs, M.N.E, Unite The Hearts and Ian Garbinato.
- Site catalog, 124 distinct artist strings. Most are Baha'i Blog collaborations; the others are individuals.
- SoundCloud flagged rows: 180 uploaders, about 125 kept. Top ones are Baha'i Blog (520 rows), Baha'i Prayers (83), Baha'i Ladder for the soul (36), Triangle Bahá'í (35), ما لي سواك (26) and monamozhgan1 (22).

Cleaning:
- I dropped news and talks uploaders (BWNS, Baha'i Talks, Wilmette Institute, US Baha'i News and similar).
- I dropped spam "background music FREE DOWNLOAD" accounts and unrelated Bahá'í-keyword hits (Sheikh Baha'i, Bahia, Bahamut, Indian songs with "bahai", the Hebrew song "Paam Bahaim").
- I dropped the Spotify noise.

Not covered:
- Column 6 (YouTube channel URL) is empty everywhere. The catalog only gives channel display names, and those are in the notes column. A later program must resolve them.
- Country is filled for only about 25 rows. Languages are filled only for the catalog rows.
- Many Baha'i Blog Studio Sessions names are one person's name or a group label. They are sub-artists of the one Baha'i Blog channel and are probably worth merging later.
- The SoundCloud flag is a keyword match. Artists whose title and uploader name never say "Bahá'í" are missed, for example heathsongs "I Have Returned To Thee", which is flagged False.
- I only used each catalog artist's first one or two video URLs.

## v2:53155b16e35e7a1d9970b8381dbd54a041dbfd7be0dbc9539df4840207301813
Wrote 52 rows to artists-children-ruhi.tsv (about 44 artists/projects plus 4 "song-title" rows) and 19 rows to urls-children-ruhi.tsv. Both are in /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/. This is well short of the 100+ artists you asked for. The angle held fewer than that, and the search tool rarely returns YouTube URLs.

Richest sources:
- ruhi.org/en/songs-for-childrens-classes: the full Ruhi title lists (24 Grade 1 songs, about 40 other English titles, Spanish titles) and a 16-language selector (Arabic, Bengali, Chinese, Czech, German, Hindi, Italian, Japanese, Swahili, Persian, Portuguese, Russian, Turkish and others).
- bahaiblog.net posts on Devon Gundry, Larry Magee, Jozi Children's Class, Studio Sessions and the junior youth albums.
- bahaimusicstore.com and 9starmedia.com for children's albums.
- bahai-library.com/6680 (the only direct YouTube link found: "We Are Drops").
- The Parksville Bahá'í children's class songs page (title list only).

Only about 6 YouTube URLs were found, mainly @jozichildrenclass, the Baha'i Blog channel and playlist, and the BahaiTeachings.org channel.

Not covered:
- No YouTube search was possible, so most artists have no channel URL. Their YouTube channels still need to be searched by name.
- The final 54k characters of the Ruhi songs page were not read. That means the rest of the Spanish titles and the French, Tagalog, Portuguese, Russian, Hindi, Swahili and Persian title lists are missing.
- I found nothing on Tim Urbonya, Nancy Ward or Radiance Kids, and Dayspring/Varqá only surfaced as names.
- Brilliant Star, the children's album by a couple, is listed but the creators are unverified.
- Persian, Arabic and other non-English children's artists, and camp songs, are thin.
- books.bahai.org.uk/products/songs-of-the-spirit-vol1 returned HTTP 429, so its details come from search snippets only.

## v2:d8fd185ac0f582a802138ac532f812729b6402adad7d724ef96df659b2a66581
Counts: 338 rows in artists-choirs-festivals.tsv and 35 rows in urls-choirs-festivals.tsv. Both are in /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/. Rows are tab-separated in the specified columns. About 70 rows are core choir/festival leads. About 125 come from the Bahá'í Music Store artist list and about 110 from the Arts Dialogue directory.
- Store and directory rows: many carry only the country, because I took names and countries from the list pages and did not open the artists' own pages. The store rows' website column holds a bahaimusicstore.com slug I guessed from the name (the site's own links are on its our-artists page), so treat those slugs as unverified. Other agents' label/store files probably overlap.
- Richest sources:
  - bahai.us Wilmette choral festival articles, with the festival playlist https://www.youtube.com/playlist?list=PLI2MCtLnHm7rqbLNbhrSxhl8LVFt8rJ23 and the bahai.us channel.
  - bahaiblog.net music/choir category (24 videos on page 1) plus the Studio Sessions playlist https://www.youtube.com/playlist?list=PLePDtgwcyKAScvchcLzY-XZTmP2tdN-EY and the Bahá'í Blog channel.
  - The two Australian Baha'i Choral Festival channels.
  - bahai-library.com/bafa/music.htm (Arts Dialogue directory, about 150 artists).
  - bahaimusicstore.com/our-artists (137 artists).
  - bahai.media/Category:Choirs, which lists many historical choirs by country.
  - news.bahai.org stories 162, 285, 304, 325, 730 and 1117.
- Not covered, with no pages found or opened:
  - A YouTube channel for Voices of Bahá itself.
  - Performer line-ups for the 1992 World Congress (the PDF was unreadable).
  - Bahá'í Chorale (Atlanta) and Abha Voices YouTube channels.
  - Rhythms of One World and Louhelen/Green Acre/Bosch line-ups (searches returned nothing).
  - Page 2 of the bahaiblog choir listing.
  - The 2026 European Choral Festival playlist.
  - Individual bicentenary pages: the Italy, Spain, and Canada/Australia album pages returned 404 or were never opened.
  - Direct links to individual video pages for Light of Unity, Wilmette, and the Australian festival; I recorded only channels and playlists.
  - Persian, Hindi, and African-language choirs, which are barely covered; the Congo festival and Lunda singing leads are in the notes only.
  - Direct YouTube channel URLs for most listed artists.

## v2:1d4043a365e08dea2cb03f7dd73fb66f7d0b7e845cd433e3149fba78bbf85659
{"summary": "Wrote 1,045 queries (slightly over the 600-1000 target; no duplicates, every row has 4 tab-separated columns, note may be empty) to /Users/omid/Library/Application Support/Claude/side-session-notes/local_9a5471fb-5063-4024-bb77-01c357432a09/youtube-catalog/leads/incipit-queries.tsv. All wording is from memory: no web confirmation was done, so nothing was checked against bahai.org or bahaiprayers.org. Coverage by language tag: English 394, Persian script 110, Arabic transliteration 70, Spanish 67, Arabic script 63, Portuguese 56, Persian transliteration 49, German 48, French 47, Russian 28, Italian 20, Swahili 17, Chinese 12, Dutch 12, Hindi 11, Indonesian 10, Turkish 9, Tagalog 6, Japanese 4, Korean 4, Samoan 3, and one each for Malay, Tongan, Vietnamese, Urdu and Hawaiian. Texts covered: every prayer, tablet, quotation and invocation named in the task, about 75 English Hidden Words openings (Arabic and Persian sets) plus roughly 25 in the original scripts, the Greatest Name in a dozen spellings, Persian monajat openings, poems of Táhirih, Bahá'u'lláh and 'Abdu'l-Bahá, and about 80 further English prayer and quotation incipits. Confidence is highest for English, the Arabic originals and their transliterations, and the core Spanish, Portuguese, French and German renderings. 75 rows are explicitly marked \"unsure\" in the note column and more are marked \"fairly sure\". The weakest areas are: (1) Turkish, Hindi, Chinese, Japanese, Korean, Indonesian, Tagalog, Samoan and Tongan, where most incipits are my best rendering and I added generic keyword fallbacks (e.g. \"Bahá'í prayer song\" in that language) rather than trust them; (2) Russian and Dutch Remover of Difficulties, given in two candidate wordings each; (3) \"Say: God sufficeth\" and \"God is sufficient unto me\" in Spanish, Portuguese and French, also given as alternates; (4) Persian originals of \"O God! Educate these children\" and \"O Lord! Make this youth radiant\"; (5) Persian poetry: \"Ey Bolbol\" could not be tied to a specific text, and Na'ím, Varqá, 'Andalíb and Nabíl are covered by poet-name queries only, not incipits; (6) no Arabic original is given for the unity prayer, \"Armed with the power of Thy name\" or \"God is sufficient unto me\". The low-confidence languages should be verified against the authorised prayer books before relying on a zero-result search as evidence of absence."}

