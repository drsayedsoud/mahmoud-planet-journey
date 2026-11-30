import { chromium } from 'playwright-core';
const errs = [];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });

// 1) normal Chrome
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
p.on('pageerror', e => errs.push('A:' + e.message));
await p.goto('http://localhost:8095/index.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(2200);
await p.screenshot({ path: '/tmp/i1-auto.png' });
await p.click('#instNo');
await p.waitForTimeout(400);
await p.screenshot({ path: '/tmp/i2-home.png' });
const hasCta = await p.evaluate(() => { const e = document.querySelector('#installHome'); return !!e && !e.classList.contains('hide'); });
await p.click('#installHome');
await p.waitForTimeout(500);
await p.screenshot({ path: '/tmp/i3-hint.png' });
await p.close();

// 2) WhatsApp in-app browser UA
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 WhatsApp/2.24.1.2 A' });
const q = await ctx.newPage();
q.on('pageerror', e => errs.push('B:' + e.message));
await q.goto('http://localhost:8095/index.html', { waitUntil: 'networkidle' });
await q.waitForTimeout(2200);
await q.click('#instNo');
await q.waitForTimeout(300);
await q.click('#installHome');
await q.waitForTimeout(500);
await q.screenshot({ path: '/tmp/i4-whatsapp.png' });
const chromeBtn = await q.evaluate(() => { const e = document.querySelector('#instOpen'); return !!e && !e.classList.contains('hide'); });
console.log('cta visible:', hasCta, 'chrome btn in whatsapp:', chromeBtn, 'errs:', errs.slice(0, 3));
await b.close();
