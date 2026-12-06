// Take the 4 real screenshots of the game with headless Chrome (puppeteer from the
// shared tools/shots install). Each shot loads game/index.html?shot=<name>, waits for the
// staged frame, and saves a 1280x720 JPEG. Usage: node tools/shot.mjs [port]
import puppeteer from 'puppeteer';
import { statSync } from 'node:fs';

const port = process.argv[2] ?? '8123';
const shots = [
  { name: '1-play.jpg', query: '?shot=play' },
  { name: '2-dialogue.jpg', query: '?shot=dialogue' },
  { name: '3-inventory.jpg', query: '?shot=inventory' },
  { name: '4-win.jpg', query: '?shot=win' },
];
const dest = '/home/hatch/workspace/makefun/pointclick-entry-1/screenshots';

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
for (const shot of shots) {
  await page.goto(`http://localhost:${port}/${shot.query}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  await page.screenshot({ path: `${dest}/${shot.name}`, type: 'jpeg', quality: 85 });
  const bytes = statSync(`${dest}/${shot.name}`).size;
  console.log(shot.name, bytes, 'bytes', bytes <= 262144 ? 'OK' : 'OVER 256KiB!');
}
await browser.close();
console.log('screenshots done');
