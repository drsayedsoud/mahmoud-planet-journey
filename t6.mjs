import { chromium } from 'playwright-core';
const errs = [], audioReqs = [];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
p.on('pageerror', e => errs.push(e.message));
p.on('request', r => { if (/audio|\.mp3/i.test(r.url())) audioReqs.push(r.url()); });
await p.addInitScript(() => {
  window.__osc = []; window.__speak = 0;
  const orig = AudioContext.prototype.createOscillator;
  AudioContext.prototype.createOscillator = function () {
    const o = orig.call(this);
    const st=o.start.bind(o); o.start=(t)=>{window.__osc.push(Math.round(o.frequency.value)); return st(t);};
    return o;
  };
  if (window.speechSynthesis) {
    const s = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = (u) => { window.__speak++; return s(u); };
  }
});
await p.goto('https://mahmoud-planet-journey.vercel.app/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2200);
try { await p.click('#instNo', { timeout: 1500 }); } catch (e) {}
await p.waitForTimeout(300);
await p.click('#btnPlay'); await p.waitForTimeout(500); await p.click('.planet-row.current');
await p.waitForTimeout(900);

async function q() {
  const t = await p.textContent('#eq');
  const nums = t.replace(/[^\d×]/g, '').split('×').filter(Boolean).map(Number);
  return { a: nums[0], b: nums[1], ans: nums[0] * nums[1] };
}
const q1 = await q();
await p.evaluate(() => { window.__osc = []; });
await p.click(`.opt[data-v="${q1.ans}"]`);
await p.waitForTimeout(700);
const okOsc = await p.evaluate(() => window.__osc.slice());
await p.screenshot({ path: '/tmp/A1-correct.png' });

await p.waitForTimeout(1200);
const q2 = await q();
await p.evaluate(() => { window.__osc = []; });
const wrong = await p.evaluate((ans) => {
  const bs = [...document.querySelectorAll('.opt')].map(x => Number(x.dataset.v));
  return bs.find(v => v !== ans);
}, q2.ans);
await p.click(`.opt[data-v="${wrong}"]`);
await p.waitForTimeout(700);
const badOsc = await p.evaluate(() => window.__osc.slice());
await p.screenshot({ path: '/tmp/A2-wrong.png' });

const info = await p.evaluate(() => ({
  speak: window.__speak,
  audioEls: document.querySelectorAll('audio').length,
  sound: (() => { try { return JSON.parse(localStorage.getItem('planetJourneySave_v1') || '{}').sound; } catch (e) { return 'n/a'; } })()
}));
console.log(JSON.stringify({ q1, q2, okOsc, badOsc, wrong, info, audioReqs, errs }, null, 1));
await b.close();
