/**
 * Feast Cards v4 — persistence proof (FR-47) + More-settings capture.
 *
 *   P1  one full hold → 94, then RELOAD (same tab) → count restored (94)
 *       — the sessionStorage in-progress count (FR-47.2).
 *   P2  open "More settings", nudge dwell 3.0→3.5 s (ArrowRight on the
 *       native range) and switch Sound off, RELOAD → both persisted
 *       (localStorage settings — FR-47.1); screenshot the open panel.
 *   P3  a brand-NEW TAB (fresh sessionStorage, same localStorage) starts
 *       at the target again (95) while keeping dwell 3.5/sound-off —
 *       "a fresh visit starts at the target" (FR-47.2).
 *
 * Run:  node tools/persistence-test.mjs   (app on :3000)
 */
import { createRequire } from 'module';

// Reuse the UI-test harness's Playwright install (no new dependency).
const require = createRequire(
  '/Users/omid/Claude/Cowork/Orchestration/tools/screenshot-api/index.js',
);
const { chromium } = require('playwright');

const APP = 'http://localhost:3000/en/transcendental';
const SHOTS = '/Users/omid/Claude/Cowork/Orchestration/apps/feast-fury-v1/v4/developer/screenshots';

const results = [];
const check = (name, ok, detail) => {
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`);
};

/** Current big count, dwell readout, and sound-toggle state. */
async function readState(page) {
  return page.evaluate(() => ({
    num: document.querySelector('.cc-num')?.textContent ?? '?',
    dwell: document.querySelector('.cslider--dwell .cslider-val')?.textContent ?? '?',
    sound:
      document
        .querySelectorAll('.toggle')[0]
        ?.getAttribute('aria-checked') ?? '?',
  }));
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 960 } });
const page = await context.newPage();
await page.goto(APP, { waitUntil: 'networkidle' });
await page.waitForSelector('.count-circle');
await page.waitForTimeout(400);

/* P1 — commit one, reload, count survives (sessionStorage) */
const box = await page.locator('.count-circle').boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await page.waitForTimeout(3700);
await page.mouse.up();
await page.waitForTimeout(400);
let s = await readState(page);
check('P1a hold → 94', s.num === '94', JSON.stringify(s));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(600);
s = await readState(page);
check('P1b reload keeps 94', s.num === '94', JSON.stringify(s));

/* P2 — settings persist across reload (localStorage) */
await page.locator('.counter-more > summary').click();
await page.waitForTimeout(300);
await page.locator('#tc-dwell').focus();
await page.keyboard.press('ArrowRight'); // 3.0 → 3.5 s (step 0.5)
await page.locator('.toggle').first().click(); // sound on → off
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOTS}/counter-more-open-en-1280.png` });
s = await readState(page);
check('P2a dwell 3.5 s + sound off', s.dwell.includes('3.5') && s.sound === 'false', JSON.stringify(s));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await page.locator('.counter-more > summary').click();
await page.waitForTimeout(300);
s = await readState(page);
check(
  'P2b reload keeps settings + count',
  s.dwell.includes('3.5') && s.sound === 'false' && s.num === '94',
  JSON.stringify(s),
);

/* P3 — a new tab: fresh count at target, same persisted settings */
const fresh = await context.newPage();
await fresh.goto(APP, { waitUntil: 'networkidle' });
await fresh.waitForTimeout(600);
await fresh.locator('.counter-more > summary').click();
await fresh.waitForTimeout(300);
s = await readState(fresh);
check(
  'P3  fresh tab: 95 + settings kept',
  s.num === '95' && s.dwell.includes('3.5') && s.sound === 'false',
  JSON.stringify(s),
);

await browser.close();
console.log(results.join('\n'));
console.log(results.every((r) => r.startsWith('PASS')) ? 'ALL PASS' : 'SOME FAILED');
