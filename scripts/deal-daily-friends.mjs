/**
 * Deals Daily's friends over the Bahá'í year: writes
 * src/data/daily-friends.json, one scene for each of its 19 × 19 days and
 * the five of Ayyám-i-Há. Run: npm run daily:friends (add -- --check to only
 * test the file that is there).
 *
 * Holy Days, the Fast and Ayyám-i-Há are set by hand below. All other days
 * share the thirty everyday scenes, each for one friend and for two, dealt
 * like a shuffled pack. The result is always the same for the same rules:
 *  - no two days of the year are alike;
 *  - an activity stays away for nine days after it was shown;
 *  - never more than three days running with the same number of friends;
 *  - an animal rests for two days after it was on stage.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { KINDS } from '../src/lib/daily-friends/cast.mjs';
import { FAST_SCENES, HOLY_SCENES } from '../src/lib/daily-friends/sacred-scenes.mjs';
import { SCENES } from '../src/lib/daily-friends/scenes.mjs';

const FILE = new URL('../src/data/daily-friends.json', import.meta.url);
const NAMES = Object.keys(KINDS);
const AWAY = 9;

/** The Holy Days that keep their date in the Bahá'í calendar: 'month/day'. */
const HOLY = {
  '1/1': 'nawruz hoopoe rabbit',
  '2/13': 'ridvan1 hedgehog robin',
  '3/2': 'ridvan9 robin',
  '3/5': 'ridvan12 fox duckling',
  '4/8': 'declarationBab panda cat',
  '4/13': 'ascensionBahaullah fox bluetit',
  '6/17': 'martyrdomBab panda',
  '14/4': 'dayCovenant elephant rabbit',
  '14/6': 'ascensionAbdulBaha bear mouse',
};
/** The Twin Holy Days, whose dates move: year.mjs puts them in place. */
const TWINS = { birthBab: 'holy birthBab hedgehog', birthBahaullah: 'holy birthBahaullah bluetit bear' };
/** Ayyám-i-Há: days of giving, hospitality and good cheer. */
const AYYAMIHA = ['gift 2', 'snack 2', 'drum 1', 'tea 2', 'dance 2'];
/** The Fast, day by day: from the first sunrise to the last sunset. */
const FAST = [
  'dawn 2',
  'lantern 1',
  'sunflower 2',
  'prayer 1',
  'sand 2',
  'page 1',
  'sunsong 2',
  'shade 1',
  'stars 2',
  'dusk 1',
  'dawn 1',
  'lantern 2',
  'sunflower 1',
  'prayer 2',
  'sand 1',
  'page 2',
  'sunsong 1',
  'shade 2',
  'dusk 2',
];

/** The year in order: months 1–18, Ayyám-i-Há, then 'Alá, the Fast. */
const slots = [];
for (let month = 1; month <= 18; month++) for (let day = 1; day <= 19; day++) slots.push({ month, day });
AYYAMIHA.forEach((_, i) => slots.push({ month: null, day: i + 1 }));
FAST.forEach((_, i) => slots.push({ month: 19, day: i + 1 }));

function deal() {
  let seed = 1844;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const shuffled = () => {
    const pack = Object.keys(SCENES).flatMap((id) => [`${id} 1`, `${id} 2`]);
    for (let i = pack.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [pack[i], pack[j]] = [pack[j], pack[i]];
    }
    return pack;
  };
  // the days set by hand first, so the days around them can keep their distance
  const set = slots.map(({ month, day }) => {
    const holy = HOLY[`${month}/${day}`];
    if (holy) {
      const [scene, ...kinds] = holy.split(' ');
      return { from: 'holy', scene, kinds, n: kinds.length };
    }
    const plan = month === null ? AYYAMIHA[day - 1] : month === 19 ? FAST[day - 1] : null;
    if (!plan) return null;
    const [scene, n] = plan.split(' ');
    return { from: month === null ? 'all' : 'fast', scene, kinds: null, n: Number(n) };
  });
  const out = [...set];
  // the year is a ring: its last days stand next to Naw-Rúz
  const by = (at, n) => out[(at + n + out.length) % out.length];
  const around = (at, span) =>
    Array.from({ length: span * 2 + 1 }, (_, i) => i - span)
      .filter((n) => n)
      .map((n) => by(at, n));
  const used = new Set();
  let pack = [];
  for (let at = 0; at < slots.length; at++) {
    if (!out[at]) {
      if (pack.length < 20) pack = [...pack, ...shuffled()];
      const near = around(at, AWAY).map((x) => x?.scene);
      const fits = (strict) => (card) => {
        const [scene, n] = card.split(' ');
        if (near.includes(scene)) return false;
        // would today make a fourth day running with this many friends?
        return !strict || ![-3, -2, -1, 0].some((from) => [0, 1, 2, 3].every((i) => from + i === 0 || by(at, from + i)?.n === Number(n)));
      };
      let i = pack.findIndex(fits(true));
      if (i < 0) i = pack.findIndex(fits(false));
      const [scene, n] = pack.splice(i, 1)[0].split(' ');
      out[at] = { from: 'all', scene, kinds: null, n: Number(n) };
    }
    const today = out[at];
    if (!today.kinds) {
      const resting = around(at, 2).flatMap((x) => x?.kinds ?? []);
      const pool = NAMES.filter((k) => !resting.includes(k));
      do {
        today.kinds = [];
        while (today.kinds.length < today.n) {
          const k = pool[Math.floor(next() * pool.length)];
          if (!today.kinds.includes(k)) today.kinds.push(k);
        }
      } while (used.has([today.scene, ...today.kinds].join()));
    }
    used.add([today.scene, ...today.kinds].join());
  }
  return out.map(({ from, scene, kinds }) => [from, scene, ...kinds].join(' '));
}

/** Everything the rules above promise, tested on the file as it is. */
function check({ months, ayyamiha, twins }) {
  const year = [...months.slice(0, 18).flat(), ...ayyamiha, ...months[18]];
  const wrong = [];
  const say = (ok, text) => ok || wrong.push(text);
  const days = year.map((entry) => {
    const [from, scene, ...kinds] = entry.split(' ');
    const act = from === 'holy' ? HOLY_SCENES[scene] : (from === 'fast' ? FAST_SCENES : SCENES)[scene]?.[kinds.length === 1 ? 'one' : 'two'];
    say(act && act.go.length === kinds.length + 1, `no such scene: ${entry}`);
    say(kinds.every((k) => KINDS[k]) && new Set(kinds).size === kinds.length, `wrong animals: ${entry}`);
    return { from, scene, kinds };
  });
  say(year.length === 366, `${year.length} days, not 366`);
  say(new Set([...year, ...Object.values(twins)]).size === year.length + 2, 'two days are alike');
  // leap years have five days of Ayyám-i-Há, the others four; the year then begins again
  for (const leap of [true, false]) {
    const round = days.filter((_, i) => leap || i !== 18 * 19 + 4);
    round.forEach((d, i) => {
      const ahead = (n) => round[(i + n) % round.length];
      for (let n = 1; n <= AWAY - 1; n++) say(ahead(n).scene !== d.scene, `${d.scene} comes back after ${n} days (day ${i + 1})`);
      say(![1, 2, 3].every((n) => ahead(n).kinds.length === d.kinds.length), `four days running with ${d.kinds.length} (day ${i + 1})`);
      say(!d.kinds.some((k) => ahead(1).kinds.includes(k)), `${d.kinds} on two days running (day ${i + 1})`);
    });
  }
  const count = {};
  days.forEach((d) => d.from === 'all' && (count[`${d.scene} ${d.kinds.length}`] = (count[`${d.scene} ${d.kinds.length}`] ?? 0) + 1));
  say(Object.keys(count).length === 60, `${Object.keys(count).length} of the 60 everyday scenes are used`);
  console.log(`${year.length} days: ${days.filter((d) => d.kinds.length === 1).length} with one friend, ${days.filter((d) => d.kinds.length === 2).length} with two.`);
  console.log(`Each everyday scene is shown ${Math.min(...Object.values(count))} to ${Math.max(...Object.values(count))} times a year.`);
  if (wrong.length) {
    console.error(wrong.join('\n'));
    process.exit(1);
  }
}

if (!process.argv.includes('--check')) {
  const year = deal();
  const months = Array.from({ length: 18 }, (_, m) => year.slice(m * 19, m * 19 + 19));
  months.push(year.slice(-19));
  writeFileSync(FILE, `${JSON.stringify({ months, ayyamiha: year.slice(18 * 19, 18 * 19 + 5), twins: TWINS }, null, 1)}\n`);
}
check(JSON.parse(readFileSync(FILE, 'utf8')));
