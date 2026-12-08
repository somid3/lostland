# Lostland — feature todo list

Nice features to add, roughly in priority order within each group.

## Requested

- [x] **Bookmarks: save a quote for later**
  - Select text in a Daily quote or prayer, and a small bookmark button appears beside the selection. Tapping it saves that passage. With no selection, a bookmark icon on the card saves the whole text.
  - Each saved item keeps the exact words plus author, source and Bahá'í date, so it can always be cited.
  - Store bookmarks on the device (localStorage, like the other features), and add a "Saved" page to list, open and delete them.
  - [ ] Later: bookmark Feast Cards prompts too.

- [x] **Meditation: make it cute**
  - Bring in the pastel palette and animated SVG kit from the deck covers (`scripts/build-svg-covers.mjs`): soft sky, hills and clouds behind the dial.
  - Animate each count, for example a bloom or a spark rising as the count goes up, with a small celebration at 95.
  - Keep it calm: slow motion only, nothing during the dwell, and everything stops under reduced motion. Must work in light and dark mode.

- [x] **Share the Daily quote from a phone**
  - Share the whole quote or a selected part, as a card with the month's scene, the text, author and source, and the bahai.org copyright notice.
  - Step 1: a still image (PNG), sent through the phone's share sheet (Web Share API with files); download as a fallback on desktop.
  - Step 2: a short looping video (MP4 where the browser can record it; no GIF).
  - [ ] Still to do: try image and video sharing on a real iPhone and Android phone.
  - Can reuse the bookmark selection UI: select text, then choose Bookmark or Share.

## Suggested

- [x] **Daily: browse other days.** Previous / next arrows and a date picker, so a missed day can still be read.
- [ ] **Daily: original-language texts.** bahai.org publishes many of these works in Persian and Arabic; show the original on the fa and ar sites where it exists.
- [x] **Daily: read aloud.** A play button using the device's speech voice.
- [x] **Daily: text size control.** Larger type for reading prayers aloud at a gathering.
- [ ] **Daily: sunset day change (optional).** The Bahá'í day begins at sunset; offer it as a setting using the visitor's location, keeping midnight as the default.
- [x] **Works offline.** Cache the pages and daily texts so the app opens without a connection once installed to the home screen.
- [x] **Share Feast Cards prompts** as images, using the same share card as Daily.

## Content review

- [ ] Read through the 366 Daily quotes and prayers and swap out any that read poorly on their own.
- [ ] Check the Huqúqu'lláh deck facts and their six translations.
- [ ] Translate the 19 Feast decks' cards (non-English sites currently show the English cards).

## Maintenance

- [x] Fix linting: ESLint 10 finds no `eslint.config.*` since the Next 16 upgrade, so lint does not run.
- [x] Add a test for the Daily date mapping (`bahaiDayFor`), especially the Ayyám-i-Há days and the year rollover at Naw-Rúz.
