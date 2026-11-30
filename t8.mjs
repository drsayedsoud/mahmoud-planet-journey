import { chromium } from 'playwright-core';
const errs = [];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const url = process.argv[2] || 'http://localhost:8098/index.html';
for (const [w, h, tag] of [[390, 844, 'narrow'], [360, 780, 'small'], [430, 932, 'wide']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  p.on('pageerror', e => errs.push(tag + ':' + e.message));
  await p.addInitScript(() => {
    window.__shared = null;
    navigator.share = async (d) => { window.__shared = d; };
  });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  try { await p.click('#instNo', { timeout: 1200 }); } catch (e) {}
  await p.waitForTimeout(300);
  await p.screenshot({ path: `/tmp/S-${tag}.png` });
  const box = await p.evaluate(() => {
    const r = id => { const e = document.querySelector(id).getBoundingClientRect(); return [Math.round(e.x), Math.round(e.y), Math.round(e.width), Math.round(e.height)]; };
    const sh = document.querySelector('#share');
    return { share: r('#share'), install: r('#installTop'), brand: r('.brand'), stars: r('.hudstars'), label: sh.innerText.replace(/\n/g, ' '), hudH: r('#hud')[3] };
  });
  await p.click('#share');
  await p.waitForTimeout(300);
  const shared = await p.evaluate(() => window.__shared);
  console.log(tag, JSON.stringify({ ...box, shared: shared && shared.url }));
  await p.close();
}
const p2 = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p2.addInitScript(() => { delete Navigator.prototype.share; });
await p2.context().grantPermissions(['clipboard-read', 'clipboard-write']);
await p2.goto(url, { waitUntil: 'networkidle' });
await p2.waitForTimeout(1800);
try { await p2.click('#instNo', { timeout: 1200 }); } catch (e) {}
await p2.click('#share');
await p2.waitForTimeout(400);
const clip = await p2.evaluate(async () => { try { return await navigator.clipboard.readText(); } catch (e) { return 'ERR:' + e.message; } });
const toast = await p2.evaluate(() => (document.querySelector('#pops') || {}).innerText || '');
await p2.screenshot({ path: '/tmp/S-toast.png' });
console.log('fallback clipboard:', JSON.stringify(clip), 'pops:', JSON.stringify(toast));
console.log('errs', errs);
await b.close();
