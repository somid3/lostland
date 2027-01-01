# Lostland

[Lostland](https://lostland.com) is a quiet website for Bahá'í devotional life, in seven languages. It has three parts:

- **Daily** (`/en`, the home page): a quote and a prayer for each day of the Bahá'í year, taken word for word from the Bahá'í Reference Library. Choose a short, medium or long prayer, save passages, share them as a picture or a short video, and find sung versions.
- **Meditation** (`/en/meditation`): a counter for the daily ninety-five repetitions of "Alláh-u-Abhá", counted at a dwelling pace by pressing and holding, with gentle chimes, optional nature soundtracks and a calendar of past days.
- **Feast Cards** (`/en/feast-cards`): decks of conversation cards for the Nineteen Day Feast, with a deck for each Bahá'í month.

The interface is in English, Español, فارسی, Português, हिन्दी, العربية and Srpski (Persian and Arabic read right to left), with light and dark themes. It can be installed as an app and opens offline once visited. There are no accounts and no database: what you save stays on your device.

Lostland is free and open source under the GNU AGPL-3.0 (see [License](#license)). You may download it, change it and host your own copy.

## Get the code

- Download a ZIP: https://github.com/somid3/lostland/archive/refs/heads/main.zip
- Or clone it with git. The full history is about 170 MB, so a shallow clone (about 35 MB) is quicker:

  ```bash
  git clone --depth 1 https://github.com/somid3/lostland.git
  ```

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer, which includes npm. The install and the build need an internet connection: npm downloads the packages, and the build fetches one web font (Caveat) from Google Fonts.

In the project folder:

```bash
npm ci
npm run dev
```

Then open http://localhost:3000. It sends you to your language (`/en`, `/fa` …) and reloads as you edit. On Windows, run `npx next dev` instead of `npm run dev`: the `dev` script sets `NODE_ENV` in a way the Windows command prompt does not understand.

To run the production build, as a host would:

```bash
npm run build
npm start
```

`npm start` serves on port 3000. To use another port, set `PORT` (`PORT=8080 npm start`) or pass it on (`npm start -- -p 8080`). Opening offline (the service worker in `public/sw.js`) only works in this production mode.

## Put it online

Lostland needs a host that runs Next.js as a Node.js server: a small proxy (`src/proxy.ts`) sends each visitor to their language, so a host that only serves static files is not enough. It needs no keys or database, and only one optional environment variable:

- `FLAG_WEBHOOK_URL`: where flags are sent. Every passage, song and card has a small flag that opens a form (`/[locale]/flag`) for reporting a problem with it; the form posts to `/api/flag`. With this set to a webhook address (a Slack or Discord incoming webhook, or anything that accepts JSON), each flag is posted there as a readable `text` line plus the full report. Without it, flags are written to the server's log.

**Vercel**

1. Fork https://github.com/somid3/lostland on GitHub, or push your copy to a repository of your own.
2. In Vercel, choose **Add New → Project** and import that repository. Vercel recognises Next.js; keep the default settings.
3. Deploy. Each push to the main branch deploys again.
4. Optional: to count visits, enable **Analytics** for the project in Vercel, then deploy again. It uses no cookies, and builds made anywhere else leave it out.

**Any other server**

Install Node.js 20.9 or newer, run `npm ci`, `npm run build` and `npm start`, and put your web server or reverse proxy in front of port 3000.

### If you host a changed copy

The AGPL asks anyone who runs a changed copy for other people to offer them the changed source code (section 13). Every page already ends with a **Download source code** link to `/[locale]/source`. Point that page at your own repository by changing `SOURCE_REPO_URL` (and `SOURCE_BRANCH`, if you deploy another branch) in `src/lib/source-code.ts`.

## Check your changes

```bash
npx tsc --noEmit         # type check
npm run lint             # ESLint
npm run validate:i18n    # every language has every string and card
npm run test:calendar    # the Bahá'í calendar
```

## Data scripts

The site's data is already in the repository; these scripts rebuild it.

| Command | What it does |
|---|---|
| `npm run daily` | Rebuilds Daily's texts (`public/data/daily/*.json`) from the Bahá'í Reference Library. The first run downloads the eight source pages into `.cache/daily-src/` (ignored by git); delete that folder to fetch fresh copies. `node scripts/build-daily.mjs --report` also prints statistics. |
| `npm run daily:friends` | Deals the small animals on Daily over the Bahá'í year (`src/data/daily-friends.json`), one scene a day. Add `-- --check` to only test the file. |
| `npm run covers:svg` | Redraws the animated deck covers and Bahá'í month scenes (`public/images/decks/*.svg`) and their list in `src/data/cover-manifest.ts`. |
| `node scripts/build-slow-scenes.mjs` | Makes the copies of the month scenes that Daily shows (`public/images/decks/slow/`): half speed, and with a clear upper sky so the scene melts into the page. Run it after `npm run covers:svg`. |
| `python3 scripts/build-initials.py <font file>` | Redraws the illuminated first letters (`public/images/initials/`) from a Great Vibes font file. Needs Python with `fonttools` (and `brotli` for a `.woff2` file). |
| `npm run validate:i18n` | Checks that every language has every string and card. |
| `npm run test:calendar` | Tests the Bahá'í calendar code (`src/lib/bahai-calendar.mjs`), whose table of dates comes from the Universal House of Justice's list in `reference/`. |

Older scripts, kept for reference:

- `npm run icon` draws the first "FF" app icon. **It overwrites the current Lostland icon (`src/app/icon.png`)**, so don't run it unless you want that.
- `npm run covers`, `npm run videos:preflight` and `npm run videos` made the earlier painted covers and cover videos with OpenAI's image and video APIs. They need `OPENAI_API_KEY` in the environment and cost money to run, and the site no longer shows their output. Without a key they stop at once.

## Where things are

- `src/app/[locale]/`: the pages. `src/proxy.ts` sends visitors to their language, and old addresses (`/feast-fury`, `/transcendental`, `/deck/…`) to the new ones.
- `src/components/`: one folder per component, with five files: `.tsx` (rendering), `.logic.ts` (behaviour), `.types.ts`, `.styles.css` and `index.ts`.
- `src/i18n/`: the languages (`config.ts`), each language's interface strings (`dictionaries/`, typed by `types.ts`) and number formatting.
- `src/data/`: the Feast Cards decks in English, and their translations in `src/data/i18n/<language>/`.
- `src/lib/`: routes, the Bahá'í calendar, what is stored on the device, and the source-code links.
- `public/`: Daily's texts (`data/daily/`), images, soundtracks and the service worker.
- `scripts/`: the data scripts above. `tools/` holds two older browser tests that need a screenshot tool which is not in this repository.
- `IMPLEMENTATION.md`, `implementation-notes.md` and `TODO.md` are development notes from earlier versions; some of what they describe has changed since.

## License

**The code** is Copyright © 2026 Lostland and licensed under the GNU Affero General Public License, version 3 only (AGPL-3.0-only); see [LICENSE](LICENSE). The same goes for everything else in this repository that is not listed below.

**The Bahá'í texts** are not Lostland's, and Lostland claims no rights over them. Daily's quotes and prayers (`public/data/daily/`) come from the [Bahá'í Reference Library](https://www.bahai.org/library/), and `reference/uhj_bahai_dates_172-221.pdf` was published by the Universal House of Justice at bahai.org. They are not under the AGPL. Their publisher's terms of use ([bahai.org/legal](https://www.bahai.org/legal)) ask that:

- every use carries the notice "Copyright © Bahá'í International Community", with credit to the source;
- any commercial use has permission first (termsofuse@bahai.org);
- the texts are not used in a way that misrepresents their intent.

Lostland shows that notice under the texts on Daily and on every picture and video it makes for sharing. Keep it in any copy.

**Soundtracks** (`public/soundtracks/`): nature recordings from [Freesound](https://freesound.org), made into five-minute loops. They are not under the AGPL; keep their credits, which are also in `public/soundtracks/CREDITS.txt`.

| File | Freesound sound | By | License |
|---|---|---|---|
| `track-01.mp3` | [827530](https://freesound.org/s/827530/) | YevgVerh | [CC0](https://creativecommons.org/publicdomain/zero/1.0/): no conditions |
| `track-02.mp3` | [851641](https://freesound.org/s/851641/) | JanRou | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): credit the author; no commercial use |
| `track-03.mp3` | [482049](https://freesound.org/s/482049/) | GregorQuendel | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): credit the author |
| `track-04.mp3` | [656124](https://freesound.org/s/656124/) | ItsTheGoodstuff | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): credit the author |
| `track-05.mp3` | [863743](https://freesound.org/s/863743/) | mickie_southpaw | [CC0](https://creativecommons.org/publicdomain/zero/1.0/): no conditions |
| `track-06.mp3` | [863788](https://freesound.org/s/863788/) | Valerie-Vivegnis | [CC0](https://creativecommons.org/publicdomain/zero/1.0/): no conditions |

**Fonts**: the Feast notes use [Caveat](https://fonts.google.com/specimen/Caveat), which the build downloads from Google Fonts, and the illuminated letters are drawn from [Great Vibes](https://fonts.google.com/specimen/Great+Vibes). Both are under the SIL Open Font License 1.1. Everything else uses the fonts already on the visitor's device.

**Browser logos** (`public/images/browsers/`): each is a trademark of the company that makes that browser (Chrome: Google; Safari: Apple), shown only to label the steps for that browser. They are not under the AGPL.
