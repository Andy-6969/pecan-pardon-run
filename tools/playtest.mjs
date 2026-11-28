// Plays the real page with real key and mouse events in headless Chrome: title -> Space -> pick a
// route with 1 -> run, jump and duck for a while -> pause and unpause -> check the page threw
// nothing and the status line followed the run.
//   node serve.ts 8131 &   node tools/playtest.mjs
import { openChrome } from './chrome.mjs';

const port = process.env.PORT || 8131;
const page = await openChrome({ port: 9352 });
await page.goto(`http://localhost:${port}/`);
await page.sleep(500);
await page.key('Space');
await page.sleep(400);
const started = await page.eval(`document.getElementById('status').textContent`);
await page.key('Digit1');
for (let i = 0; i < 40; i += 1) {
  await page.key(i % 5 === 0 ? 'KeyS' : 'Space');
  await page.sleep(150);
}
await page.click(640, 400);
await page.key('KeyP');
await page.sleep(300);
await page.key('KeyP');
await page.sleep(300);
const status = await page.eval(`document.getElementById('status').textContent`);
await page.shot('playtest-last.jpg', 70);
const errors = page.logs.filter((l) => l.startsWith('[exception]') || l.startsWith('[error]'));
console.log(`started: ${started}`);
console.log(`status now: ${status}`);
console.log(errors.length ? `page errors:\n${errors.join('\n')}` : 'no page errors');
await page.close();
process.exitCode = errors.length || !started.startsWith('Run started') ? 1 : 0;
