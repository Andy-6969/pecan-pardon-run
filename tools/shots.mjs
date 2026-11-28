// Takes the game's screenshots: opens each staged moment in shots.json in real Chrome at 1280x800
// and saves the frame as drawn (JPEG, kept under the 256 KiB cap) into screenshots/.
//   node serve.ts 8131 &   node tools/shots.mjs [outDir] [only]
import { readFileSync, statSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { openChrome } from './chrome.mjs';

const out = process.argv[2] || 'screenshots';
const only = process.argv[3];
const port = process.env.PORT || 8131;
mkdirSync(out, { recursive: true });
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
for (const shot of shots) {
  if (only && !shot.name.includes(only)) continue;
  // a fresh browser per shot, so each starts from an empty save
  const page = await openChrome();
  await page.goto(`http://localhost:${port}/${shot.query}`);
  await page.waitFor(`document.title === 'shot-ready'`);
  await page.sleep(200);
  const file = join(out, shot.name);
  let q = 92;
  await page.shot(file, q);
  while (statSync(file).size > 250 * 1024 && q > 50) {
    q -= 6;
    await page.shot(file, q);
  }
  console.log(shot.name, statSync(file).size, 'bytes, q', q);
  if (page.logs.length) console.log(page.logs.join('\n'));
  await page.close();
}
