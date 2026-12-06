// Real play-test: drive the game with genuine mouse clicks, the way a player would —
// title -> drawer (key) -> shelf (oil) -> select oil -> clock (oil) -> select key ->
// clock (wind) -> win screen. Fails loudly if any step does not reach its state.
// Usage: node tools/playtest.mjs [port]
import puppeteer from 'puppeteer';

const port = process.argv[2] ?? '8123';
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 });

const state = () => page.evaluate(() => {
  const w = window.__game.world;
  return {
    screen: w.screen, hasKey: w.hasKey, hasOil: w.hasOil, oiled: w.oiled,
    wound: w.wound, selected: w.selected, walking: w.walking,
    dialogue: w.dialogue.length > 0 ? w.dialogue[0].text : null,
    wrenX: Math.round(w.wrenX),
  };
});
const click = async (x, y) => { await page.mouse.click(x, y); await new Promise((r) => setTimeout(r, 150)); };
const waitIdle = async () => page.waitForFunction(() => !window.__game.world.walking, { timeout: 8000 });
const check = (cond, label) => { console.log(cond ? 'PASS' : 'FAIL', '-', label); if (!cond) process.exitCode = 1; };

let s = await state();
check(s.screen === 'title', `title screen shows (got ${s.screen})`);

// Click to begin; intro dialogue appears.
await click(640, 360);
await new Promise((r) => setTimeout(r, 300));
s = await state();
check(s.screen === 'play', `game starts (got ${s.screen})`);
check(s.dialogue !== null && s.dialogue.includes('Great Clock'), `intro dialogue shows: "${s.dialogue}"`);

// Walk to the drawer and take the key (real click on the hotspot).
await click(190, 425);
await waitIdle();
await new Promise((r) => setTimeout(r, 200));
s = await state();
check(s.hasKey, `brass key collected (wren at ${s.wrenX})`);
check(s.dialogue !== null && s.dialogue.includes('brass winding key'), `key dialogue: "${s.dialogue}"`);

// Walk to the shelf and take the oil.
await click(1110, 180);
await waitIdle();
await new Promise((r) => setTimeout(r, 200));
s = await state();
check(s.hasOil, 'clock oil collected');
check(s.dialogue !== null && s.dialogue.includes('Clock oil'), `oil dialogue: "${s.dialogue}"`);

// Try the key first without oil: it must stick.
await click(165, 676); // inventory slot 1 (the key)
s = await state();
check(s.selected === 'key', `key selected in inventory (got ${s.selected})`);
await click(660, 160); // the clock
await waitIdle();
await new Promise((r) => setTimeout(r, 200));
s = await state();
check(!s.wound && s.dialogue !== null && s.dialogue.includes('sticks'), `key sticks without oil: "${s.dialogue}"`);

// Oil the clock, then wind it.
await click(287, 676); // inventory slot 2 (the oil)
s = await state();
check(s.selected === 'oil', `oil selected (got ${s.selected})`);
await click(660, 160);
await waitIdle();
await new Promise((r) => setTimeout(r, 200));
s = await state();
check(s.oiled, 'gears oiled');
check(s.dialogue !== null && s.dialogue.includes('drink the oil'), `oil dialogue: "${s.dialogue}"`);
await click(165, 676); // key again
await click(660, 160);
await waitIdle();
await new Promise((r) => setTimeout(r, 2500)); // win chime + delay
s = await state();
check(s.wound, 'clock wound');
check(s.screen === 'win', `win screen shows (got ${s.screen})`);

// Keyboard: R restarts to the title.
await page.keyboard.press('r');
await new Promise((r) => setTimeout(r, 200));
s = await state();
check(s.screen === 'title' && !s.hasKey, 'R restarts to title');

console.log('page errors:', errors.length === 0 ? 'none' : errors);
if (errors.length > 0) process.exitCode = 1;
await browser.close();
console.log(process.exitCode === 1 ? 'PLAYTEST FAILED' : 'PLAYTEST PASSED');
