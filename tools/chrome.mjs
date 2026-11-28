// Opens desktop Chrome headless over the DevTools protocol (Node 22+, no packages) with a fresh
// profile each time, so the game's save starts empty, and gives a small page API: goto, eval,
// waitFor, key presses, clicks and JPEG screenshots.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openChrome({ width = 1280, height = 800, port = 9351 } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'pecan-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 60 && !target; i += 1) {
    await sleep(200);
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
    } catch {
      // still starting
    }
  }
  if (!target) throw new Error('Chrome did not start');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, bad) => {
    ws.onopen = ok;
    ws.onerror = bad;
  });
  let id = 1;
  const waiting = new Map();
  const logs = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && waiting.has(msg.id)) {
      waiting.get(msg.id)(msg);
      waiting.delete(msg.id);
    }
    if (msg.method === 'Runtime.consoleAPICalled') logs.push(`[${msg.params.type}] ${msg.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    if (msg.method === 'Runtime.exceptionThrown') logs.push(`[exception] ${msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text}`);
  };
  const send = (method, params = {}) => new Promise((ok, bad) => {
    const n = id++;
    waiting.set(n, (msg) => (msg.error ? bad(new Error(`${method}: ${msg.error.message}`)) : ok(msg.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const page = {
    logs,
    sleep,
    async goto(url) {
      await send('Page.navigate', { url });
      await sleep(800);
    },
    async eval(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async waitFor(expression, ms = 60000) {
      for (let t = 0; t < ms; t += 100) {
        if (await page.eval(expression)) return;
        await sleep(100);
      }
      throw new Error(`timed out waiting for ${expression}`);
    },
    async key(code, type = 'press') {
      const key = code === 'Space' ? ' ' : code.replace(/^Key/, '').toLowerCase();
      if (type !== 'up') await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key });
      if (type !== 'down') await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key });
    },
    async click(x, y) {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    },
    async shot(file, quality = 90) {
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality });
      writeFileSync(file, Buffer.from(r.data, 'base64'));
    },
    async close() {
      ws.close();
      proc.kill();
    },
  };
  return page;
}
