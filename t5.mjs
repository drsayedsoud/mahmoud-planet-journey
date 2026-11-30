import { chromium } from 'playwright-core';
const errs = [];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
p.on('pageerror', e => errs.push(e.message));
await p.goto('https://mahmoud-planet-journey.vercel.app/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2400);
await p.screenshot({ path: '/tmp/Z1-auto.png' });
await p.click('#instNo');
await p.waitForTimeout(400);
await p.screenshot({ path: '/tmp/Z2-home.png' });

const report = await p.evaluate(async () => {
  const m = await (await fetch('manifest.webmanifest')).json();
  const icons = [];
  for (const ic of m.icons || []) {
    const r = await fetch(ic.src);
    icons.push(ic.sizes + ':' + r.status);
  }
  const reg = await navigator.serviceWorker.getRegistration();
  const swUrl = reg ? (reg.active && reg.active.scriptURL) : null;
  const ctrl = !!navigator.serviceWorker.controller;
  return {
    name: m.name, short: m.short_name, start: m.start_url, display: m.display,
    icons, sw: swUrl, controlled: ctrl,
    cta: !document.querySelector('#installHome').classList.contains('hide'),
    top: !document.querySelector('#installTop').classList.contains('hide')
  };
});
console.log(JSON.stringify(report, null, 1));
console.log('errs', errs.slice(0, 3));
await b.close();
