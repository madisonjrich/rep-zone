// Test: does the app open with no internet after one online visit?
// First start a local server from the folder ABOVE rep-zone:  python3 -m http.server 8123 --bind 127.0.0.1
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/rep-zone/');
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload();  // now controlled by the service worker
  console.log('controlled:', await p.evaluate(() => !!navigator.serviceWorker.controller));
  console.log('cached:', JSON.stringify(await p.evaluate(async () => {
    const out = {};
    for (const k of await caches.keys()) out[k] = (await (await caches.open(k)).keys()).map(r => r.url.replace(location.origin, ''));
    return out;
  })));
  await ctx.setOffline(true);
  for (const url of ['http://localhost:8123/rep-zone/', 'http://localhost:8123/rep-zone/index.html']) {
    try { await p.goto(url, { timeout: 8000 }); console.log('OFFLINE', url, '-> buttons:', await p.locator('.ex').count()); }
    catch (e) { console.log('OFFLINE', url, '-> FAILED:', e.message.split('\n')[0]); }
  }
  console.log('errors:', errs.slice(0, 5));
  await b.close();
})();
