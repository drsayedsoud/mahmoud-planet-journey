import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto('https://mahmoud-planet-journey.vercel.app/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2200);
await p.screenshot({ path: '/tmp/H0-modal.png' });
try { await p.click('#instNo', { timeout: 1500 }); } catch (e) {}
await p.waitForTimeout(400);
await p.screenshot({ path: '/tmp/H1-home.png' });
const r = await p.evaluate(() => {
  const h = document.querySelector('#hud').getBoundingClientRect();
  const s = document.querySelector('#share').getBoundingClientRect();
  const i = document.querySelector('#installTop').getBoundingClientRect();
  const st = document.querySelector('#hud').style;
  return { hud: [h.x, h.y, h.width, h.height], share: [Math.round(s.x), Math.round(s.y), Math.round(s.width), Math.round(s.height)],
    install: [Math.round(i.x), Math.round(i.y), Math.round(i.width), Math.round(i.height)],
    shareVisible: getComputedStyle(document.querySelector('#share')).display,
    shareText: document.querySelector('#share').textContent };
});
console.log(JSON.stringify(r));
await b.close();
