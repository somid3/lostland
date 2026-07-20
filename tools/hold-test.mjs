/**
 * Feast Cards v4 — press-hold interaction proof (developer self-test).
 *
 * The screenshot-api /flow has no separate mouse-down/up steps (its click
 * is atomic), so this script drives the REAL dwell gesture with Playwright
 * (borrowed from the harness's own node_modules — nothing new installed):
 *
 *   A. mouse down → 1.5 s → shot HOLDING (ring part-filled, number frozen)
 *        → 3.8 s → shot ARMED → release → count 95 → 94 (one commit)
 *   B. mouse down 0.8 s → release EARLY → still 94 (counts nothing)
 *   C. keyboard Space held 3.8 s → release → 93 (desktop parity, D5)
 *   D. target slider → Home key (target 1) → one full hold → 0 →
 *        DONE + completion state shot
 *
 * Run:  node tools/hold-test.mjs   (app must be on :3000)
 * PNGs land in screenshots/; a PASS/FAIL line per stage prints to stdout.
 */
import { createRequire } from 'module';

// Reuse the UI-test harness's Playwright install (no new dependency).
const require = createRequire(
  '/Users/omid/Claude/Cowork/Orchestration/tools/screenshot-api/index.js',
);
const { chromium } = require('playwright');

const APP = 'http://localhost:3000/en/transcendental';
const SHOTS = '/Users/omid/Claude/Cowork/Orchestration/apps/feast-fury-v1/v4/developer/screenshots';

/** Read the big count + state word straight from the live DOM. */
async function readCircle(page) {
  return page.evaluate(() => ({
    num: document.querySelector('.cc-num')?.textContent ?? '?',
    state: document.querySelector('.cc-state')?.textContent ?? '',
    cls: document.querySelector('.count-circle')?.className ?? '',
  }));
}

const results = [];
const check = (name, ok, detail) => {
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`);
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });
await page.goto(APP, { waitUntil: 'networkidle' });
await page.waitForSelector('.count-circle');
await page.waitForTimeout(500);

const box = await page.locator('.count-circle').boundingBox();
const cx = box.x + box.width / 2;
const cy = box.y + box.height / 2;

/* ---- A. full dwell hold: 95 → HOLDING → ARMED → release → 94 ---- */
await page.mouse.move(cx, cy);
await page.mouse.down();
await page.waitForTimeout(1500); // mid-dwell
let s = await readCircle(page);
check('A1 holding: number frozen', s.num === '95' && s.cls.includes('is-holding'), JSON.stringify(s));
await page.screenshot({ path: `${SHOTS}/counter-holding-en-1280.png` });
await page.waitForTimeout(2400); // past the 3 s dwell → armed
s = await readCircle(page);
check('A2 armed: still frozen', s.num === '95' && s.cls.includes('is-armed'), JSON.stringify(s));
await page.screenshot({ path: `${SHOTS}/counter-armed-en-1280.png` });
await page.mouse.up(); // deliberate release AFTER the dwell
await page.waitForTimeout(600);
s = await readCircle(page);
check('A3 release counts ONE', s.num === '94', JSON.stringify(s));
await page.screenshot({ path: `${SHOTS}/counter-after-hold-94-en-1280.png` });

/* ---- B. early release: counts nothing ---- */
await page.mouse.move(cx, cy);
await page.mouse.down();
await page.waitForTimeout(800); // well under the 3 s dwell
await page.mouse.up();
await page.waitForTimeout(400);
s = await readCircle(page);
check('B  early release counts 0', s.num === '94', JSON.stringify(s));

/* ---- C. keyboard Space parity (D5) ---- */
await page.locator('.count-circle').focus();
await page.keyboard.down('Space');
await page.waitForTimeout(3800);
await page.keyboard.up('Space');
await page.waitForTimeout(400);
s = await readCircle(page);
check('C  Space hold counts ONE', s.num === '93', JSON.stringify(s));

/* ---- D. completion: target 1 → one hold → 0 → DONE + cue ---- */
await page.locator('#tc-target').focus();
await page.keyboard.press('Home'); // native range → min (1); resets count
await page.waitForTimeout(300);
s = await readCircle(page);
check('D1 target change resets', s.num === '1', JSON.stringify(s));
await page.mouse.move(cx, cy);
await page.mouse.down();
await page.waitForTimeout(3800);
await page.mouse.up();
await page.waitForTimeout(500); // completion cue window
s = await readCircle(page);
check('D2 completion → DONE at 0', s.num === '0' && s.cls.includes('is-done'), JSON.stringify(s));
await page.screenshot({ path: `${SHOTS}/counter-done-en-1280.png` });

/* ---- E. reset returns to target ---- */
await page.locator('.counter-reset').click();
await page.waitForTimeout(300);
s = await readCircle(page);
check('E  reset → target', s.num === '1', JSON.stringify(s));

await browser.close();
console.log(results.join('\n'));
console.log(results.every((r) => r.startsWith('PASS')) ? 'ALL PASS' : 'SOME FAILED');
