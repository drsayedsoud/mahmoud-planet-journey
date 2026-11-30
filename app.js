'use strict';
/* ================= محمود ورحلة الكواكب ================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- الكواكب ---------- */
const PLANETS = [
  { n: 2,  name: 'كوكب الزمردة',  c1: '#34e8a8', c2: '#0b7f6a', friend: '👾', fname: 'زعتر' },
  { n: 3,  name: 'كوكب النجوم',   c1: '#ffd166', c2: '#a86b00', friend: '🐙', fname: 'أخطبوطو' },
  { n: 4,  name: 'كوكب الحلوى',   c1: '#ff9ecd', c2: '#b3226b', friend: '🍭', fname: 'لولي' },
  { n: 5,  name: 'كوكب المياه',   c1: '#7fd6ff', c2: '#0b5ea8', friend: '🐬', fname: 'دلفي' },
  { n: 6,  name: 'كوكب البراكين', c1: '#ff8a5c', c2: '#a32000', friend: '🐲', fname: 'تنينو' },
  { n: 7,  name: 'كوكب الأشجار',  c1: '#a8e063', c2: '#2f7d1f', friend: '🦉', fname: 'بومة' },
  { n: 8,  name: 'كوكب الثلج',    c1: '#cfe9ff', c2: '#3f7ea8', friend: '🐧', fname: 'بطبوط' },
  { n: 9,  name: 'كوكب الذهب',    c1: '#ffd86b', c2: '#a67c00', friend: '🦊', fname: 'فرفور' },
  { n: 10, name: 'كوكب السحر',    c1: '#c9a4ff', c2: '#5a2ba8', friend: '🦄', fname: 'يوني' },
  { n: 11, name: 'كوكب الرياح',   c1: '#9be7ff', c2: '#1d6f8c', friend: '🦅', fname: 'نسري' },
  { n: 12, name: 'كوكب الأبطال',  c1: '#ff9a9a', c2: '#8c1010', friend: '👽', fname: 'فضائي' }
];
const QPER = 10;

const PRAISE = ['صح يا بطل!', 'برافو يا محمود!', 'عاش! إجابة صح', 'تمام كده!', 'أنت جامد!', 'كده بالظبط!', 'يا سلام عليك!'];
const ENCOURAGE = ['مش مشكلة، جرب تاني', 'قربت خالص!', 'فكر شوية وجرب تاني', 'خلي بالك، بص على الإجابة كده'];

const SHIPS = [
  { icon: '🚀', name: 'المركبة الفضية', need: 0 },
  { icon: '🛸', name: 'المركبة الذهبية', need: 9 },
  { icon: '🛰️', name: 'مركبة النيون', need: 21 }
];

/* ---------- الحفظ ---------- */
const SAVE_KEY = 'mahmoud_planet_v1';
const DEFAULTS = { stars: 0, planets: {}, friends: [], ship: 0, sound: true, bestStreak: 0, bestChallenge: 0 };
let S = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return Object.assign({}, DEFAULTS, { planets: {}, friends: [] });
    const d = JSON.parse(raw);
    return Object.assign({}, DEFAULTS, d, { planets: d.planets || {}, friends: d.friends || [] });
  } catch (e) {
    return Object.assign({}, DEFAULTS, { planets: {}, friends: [] });
  }
}
function saveState() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function totalStars() { return Object.values(S.planets).reduce((a, p) => a + (p && p.stars ? p.stars : 0), 0); }
function doneCount() { return PLANETS.filter(p => S.planets[p.n] && S.planets[p.n].done).length; }
function isUnlocked(i) { return i === 0 || (S.planets[PLANETS[i - 1].n] && S.planets[PLANETS[i - 1].n].done); }
function currentPlanetIndex() { for (let i = 0; i < PLANETS.length; i++) if (!isUnlocked(i)) return i - 1; return PLANETS.length - 1; }

/* ---------- الصوت ---------- */
let AC = null;
function audioCtx() {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch (e) {}
  return AC;
}
function tone(freq, dur, type, vol, delay, slideTo) {
  if (!S.sound) return;
  const ac = audioCtx(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur, vol) {
  if (!S.sound) return;
  const ac = audioCtx(); if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const g = ac.createGain(); g.gain.value = vol || 0.12;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900;
  src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
}
function sfx(kind, step) {
  if (!S.sound) return;
  if (kind === 'ok') {
    const base = 880 + Math.min(step || 0, 6) * 40;
    tone(base, 0.9, 'sine', 0.16, 0);
    tone(base * 1.5, 0.7, 'sine', 0.09, 0.01);
    tone(base * 2.02, 0.5, 'sine', 0.05, 0.02);
    tone(base * 2.5, 0.35, 'triangle', 0.03, 0.03);
  } else if (kind === 'bad') {
    tone(180, 0.35, 'sawtooth', 0.11, 0, 70);
    tone(120, 0.4, 'square', 0.06, 0.06, 60);
  } else if (kind === 'star') {
    tone(1200, 0.1, 'sine', 0.1, 0);
    tone(1600, 0.12, 'sine', 0.08, 0.07);
  } else if (kind === 'launch') {
    noise(0.5, 0.1); tone(160, 0.5, 'sine', 0.1, 0, 520);
  } else if (kind === 'win') {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.12));
  } else if (kind === 'click') {
    tone(440, 0.06, 'sine', 0.07, 0);
  }
}

/* ---------- مقاطع صوتية (صوت محمود المعتمد) ---------- */
let clipAudio = null;
function playFile(path, vol) {
  return new Promise(res => {
    try {
      const a = new Audio(path);
      clipAudio = a;
      a.volume = vol == null ? 1 : vol;
      let done = false;
      const fin = v => { if (!done) { done = true; res(v); } };
      a.onended = () => fin(true);
      a.onerror = () => fin(false);
      a.play().then(() => {}).catch(() => fin(false));
      setTimeout(() => fin(true), 6000);
    } catch (e) { res(false); }
  });
}
function stopAllAudio() {
  try { if (clipAudio) { clipAudio.pause(); clipAudio = null; } } catch (e) {}
  stopSay();
}
const CHEERS = ['c_1', 'c_2', 'c_3', 'c_4', 'c_5', 'c_6', 'c_7'];
let lastCheer = '';
function cheer() {
  if (!S.sound) return;
  let k = pick(CHEERS);
  if (k === lastCheer) k = pick(CHEERS);
  lastCheer = k;
  playFile('audio/' + k + '.mp3');
}

/* ---------- الكلام ---------- */
let ttsAudio = null;
function sysSay(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-EG';
    const v = speechSynthesis.getVoices().find(x => /ar/i.test(x.lang));
    if (v) u.voice = v;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function stopSay() {
  try { if (ttsAudio) { ttsAudio.pause(); ttsAudio = null; } } catch (e) {}
  try { speechSynthesis.cancel(); } catch (e) {}
}

/* ---------- أرقام بالمصري ---------- */
const ONES = ['', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة'];
const TEENS = { 10: 'عشرة', 11: 'حداشر', 12: 'اتناشر', 13: 'تلاتاشر', 14: 'أربعتاشر', 15: 'خمستاشر', 16: 'ستاشر', 17: 'سبعتاشر', 18: 'تمنتاشر', 19: 'تسعتاشر' };
const TENS = { 20: 'عشرين', 30: 'تلاتين', 40: 'أربعين', 50: 'خمسين', 60: 'ستين', 70: 'سبعين', 80: 'تمانين', 90: 'تسعين' };
function arWord(n) {
  if (n === 0) return 'صفر';
  if (n < 10) return ONES[n];
  if (n < 20) return TEENS[n];
  if (n < 100) {
    const t = Math.floor(n / 10) * 10, o = n % 10;
    return o ? ONES[o] + ' و' + TENS[t] : TENS[t];
  }
  const h = Math.floor(n / 100), r = n % 100;
  const head = h === 1 ? 'مية' : h === 2 ? 'ميتين' : ONES[h] + 'مية';
  return r ? head + ' و' + arWord(r) : head;
}

/* ---------- أدوات ---------- */
function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
let timers = [];
function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; }
function clearTimers() { timers.forEach(clearTimeout); timers = []; }

/* ---------- نافذة منبثقة ---------- */
function pop(text, color) {
  const box = $('#pops'); if (!box) return;
  const d = document.createElement('div');
  d.className = 'pop';
  d.textContent = text;
  d.style.left = (28 + Math.random() * 44) + 'vw';
  d.style.top = (30 + Math.random() * 18) + 'vh';
  if (color) d.style.color = color;
  box.appendChild(d);
  setTimeout(() => d.remove(), 1200);
}
function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

/* ---------- الشاشات ---------- */
const SCREENS = ['home', 'map', 'play', 'done', 'friends', 'ships'];
function show(id) {
  SCREENS.forEach(s => $('#' + s).classList.toggle('hide', s !== id));
  window.scrollTo(0, 0);
  if (id !== 'play') { clearTimers(); if (G && G.timerId) { clearInterval(G.timerId); G.timerId = null; } }
}

function updateHud() {
  const st = totalStars();
  $('#starCount').textContent = st;
  $('#homeProg').textContent = doneCount() + ' من ' + PLANETS.length + ' كوكب';
  $('#homeStreak').textContent = 'أحسن سلسلة: ' + (S.bestStreak || 0);
  $('#heroShip').textContent = SHIPS[S.ship] ? SHIPS[S.ship].icon : '🚀';
}

/* ---------- الخريطة ---------- */
function renderMap() {
  const wrap = $('#path');
  wrap.innerHTML = '';
  PLANETS.forEach((p, i) => {
    const rec = S.planets[p.n] || { stars: 0, done: false };
    const unlocked = isUnlocked(i);
    const row = document.createElement('div');
    row.className = 'planet-row' + (unlocked ? '' : ' locked') + (unlocked && !rec.done ? ' current' : '');
    row.innerHTML =
      '<div class="orb" style="background:radial-gradient(circle at 35% 30%,' + p.c1 + ',' + p.c2 + ')">' + p.n + '</div>' +
      '<div class="meta"><div class="nm">' + p.name + '</div>' +
      '<div class="tb">جدول ' + p.n + ' ' + (rec.done ? '• خلصته ✔️' : unlocked ? '• مستنيك' : '• مقفول') + '</div>' +
      '<div class="pstars">' + starString(rec.stars) + '</div></div>';
    if (!unlocked) {
      const lk = document.createElement('div'); lk.className = 'lock'; lk.textContent = '🔒'; row.appendChild(lk);
    }
    row.addEventListener('click', () => {
      if (!unlocked) { sfx('bad'); flashRow(row); return; }
      sfx('click');
      startPlanet(i);
    });
    wrap.appendChild(row);
  });
  $('#mapStars').textContent = totalStars();
  const ch = $('#btnChallenge');
  ch.classList.toggle('hide', doneCount() < 2);
}
function flashRow(row) {
  row.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 });
}
function starString(n) {
  let s = '';
  for (let i = 0; i < 3; i++) s += i < n ? '⭐' : '☆';
  return s;
}

/* ---------- اللعب ---------- */
let G = null;

function buildQueue(n) {
  const all = [];
  for (let m = 2; m <= 12; m++) all.push(m);
  const hi = shuffle(all.filter(m => m >= n));
  const lo = shuffle(all.filter(m => m < n));
  return hi.concat(lo).slice(0, QPER).map(m => ({ a: n, b: m, ans: n * m }));
}
function makeOptions(ans, n) {
  const set = new Set([ans]);
  const cands = shuffle([ans + n, ans - n, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + n * 2]);
  for (const c of cands) { if (set.size >= 4) break; if (c > 0 && !set.has(c)) set.add(c); }
  while (set.size < 4) set.add(Math.max(1, Math.floor(Math.random() * 40)));
  return shuffle(Array.from(set));
}

function startPlanet(idx) {
  clearTimers();
  const p = PLANETS[idx];
  const q = buildQueue(p.n);
  G = { mode: 'planet', idx, p, queue: q, total: QPER, done: 0, mistakes: 0, streak: 0, locked: false, current: null, cells: [] };
  $('#pName').textContent = p.name;
  $('#pTable').textContent = 'جدول ' + p.n;
  $('#pDone').textContent = '0';
  $('#pTotal').textContent = QPER;
  $('#gate').style.setProperty('--pc', p.c1);
  $('#core').textContent = '🪐';
  $('#core').style.filter = 'drop-shadow(0 0 18px ' + p.c1 + ')';
  $('#core').style.transform = 'scale(1)';
  const cb0 = $('#combo'); if (cb0) { cb0.textContent = ''; cb0.classList.remove('on'); }
  $('#timer').classList.add('hide');
  $('#streakTxt').textContent = '';
  $('#fb').textContent = '';
  buildGate(QPER);
  const cc = $('#core');
  cc.textContent = '🪐';
  cc.style.filter = 'drop-shadow(0 0 18px ' + p.c1 + ')';
  cc.style.transform = 'scale(1)';
  show('play');
  sfx('launch');
  later(ask, 350);
}

function startChallenge() {
  clearTimers();
  const tables = PLANETS.filter(p => S.planets[p.n] && S.planets[p.n].done).map(p => p.n);
  if (tables.length < 2) { show('map'); return; }
  G = { mode: 'challenge', p: { name: 'تحدي سريع', c1: '#8fe3ff', c2: '#3aa8ff' }, tables, total: 0, done: 0, mistakes: 0, streak: 0, locked: false, current: null, score: 0, timeLeft: 60 };
  $('#pName').textContent = '⏱️ تحدي سريع';
  $('#pTable').textContent = 'كل الجداول اللي خلصتها';
  $('#pDone').textContent = '0';
  $('#pTotal').textContent = '∞';
  $('#core').textContent = '🌟';
  $('#core').style.transform = 'scale(1)';
  $('#gate').style.display = 'none';
  $('#timer').classList.remove('hide');
  $('#timer').textContent = '60';
  $('#streakTxt').textContent = '';
  $('#fb').textContent = '';
  show('play');
  sfx('launch');
  G.timerId = setInterval(() => {
    if (!G || G.mode !== 'challenge') return;
    G.timeLeft--;
    $('#timer').textContent = Math.max(0, G.timeLeft);
    if (G.timeLeft <= 5 && G.timeLeft > 0) tone(880, 0.08, 'square', 0.08);
    if (G.timeLeft <= 0) { clearInterval(G.timerId); G.timerId = null; finishChallenge(); }
  }, 1000);
  later(ask, 300);
}

function buildGate(count) {
  const gate = $('#gate');
  gate.style.display = '';
  gate.innerHTML = '';
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('class', 'gatesvg');
  const R = 82, CX = 100, CY = 100, gapPx = 5;
  const step = (2 * Math.PI) / count;
  const gap = gapPx / R;
  G.cells = [];
  for (let i = 0; i < count; i++) {
    const a0 = i * step - Math.PI / 2 + gap / 2;
    const a1 = (i + 1) * step - Math.PI / 2 - gap / 2;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M ' + (CX + R * Math.cos(a0)).toFixed(2) + ' ' + (CY + R * Math.sin(a0)).toFixed(2) +
      ' A ' + R + ' ' + R + ' 0 0 1 ' + (CX + R * Math.cos(a1)).toFixed(2) + ' ' + (CY + R * Math.sin(a1)).toFixed(2));
    p.setAttribute('class', 'gseg');
    svg.appendChild(p);
    G.cells.push(p);
  }
  gate.appendChild(svg);
  const core = document.createElement('div');
  core.className = 'core';
  core.id = 'core';
  core.textContent = '🪐';
  gate.appendChild(core);
}

function nextFact() {
  if (G.mode === 'challenge') {
    const t = pick(G.tables);
    let m = 2 + Math.floor(Math.random() * 11);
    return { a: t, b: m, ans: t * m };
  }
  if (!G.queue.length) {
    // إعادة تعبئة لو خلصت الأسئلة قبل ما نخلص
    G.queue = buildQueue(G.p.n);
  }
  return G.queue.shift();
}

function ask() {
  if (!G || G.mode === 'challenge' && G.timeLeft <= 0) return;
  clearTimers();
  G.locked = false;
  const f = nextFact();
  G.current = f;
  const eq = $('#eq');
  eq.innerHTML = '<span class="num">' + f.a + '</span><span class="op">×</span><span class="num">' + f.b + '</span><span class="op">=</span><span class="qm">؟</span>';
  const opts = makeOptions(f.ans, f.a);
  const box = $('#opts');
  box.innerHTML = '';
  opts.forEach(v => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.type = 'button';
    b.textContent = v;
    b.dataset.v = v;
    b.addEventListener('click', () => answer(b, v));
    box.appendChild(b);
  });
  $('#fb').textContent = '';
  $('#fb').classList.remove('bad');
}

function answer(btn, v) {
  if (!G || G.locked) return;
  G.locked = true;
  const f = G.current;
  const right = v === f.ans;

  if (right) {
    btn.classList.add('ok');
    $$('.opt').forEach(b => { if (b !== btn) b.classList.add('dim'); });
    G.streak++;
    if (G.streak > (S.bestStreak || 0)) { S.bestStreak = G.streak; }
    sfx('ok', G.streak);
    burst(btn, G.p.c1 || '#ffd166');
    $('#fb').textContent = pick(PRAISE) + (G.streak >= 3 ? ' 🔥 سلسلة ' + G.streak : '');
    $('#fb').classList.remove('bad');
    $('#streakTxt').textContent = G.streak >= 2 ? '🔥 شحنة ×' + Math.min(G.streak, 5) : '';
    const cb = $('#combo');
    if (cb) { cb.textContent = G.streak >= 2 ? '🔥 ×' + Math.min(G.streak, 9) : ''; cb.classList.toggle('on', G.streak >= 2); }
    if (G.mode === 'planet' && (G.streak === 3 || G.streak === 6 || G.streak === 9)) {
      later(() => { if (G && (G.streak === 3 || G.streak === 6 || G.streak === 9)) cheer(); }, 500);
    }
    const ship = $('#ship');
    ship.classList.add('go');
    later(() => ship.classList.remove('go'), 500);
    const beam = $('#beam');
    if (beam) { beam.classList.remove('on'); void beam.offsetWidth; beam.classList.add('on'); }
    pop('+1 ⭐', '#ffd166');
    if (G.streak === 3 || G.streak === 6 || G.streak === 9) pop('⚡ شحنة طاقة!', '#8fe3ff');
    if (G.streak >= 4) pop('🔥 سلسلة ' + G.streak, '#ffb36b');
    buzz(18);

    if (G.mode === 'planet') {
      if (G.cells[G.done]) { G.cells[G.done].classList.add('on'); }
      G.done++;
      $('#pDone').textContent = G.done;
      const core = $('#core');
      if (core) core.style.transform = 'scale(' + (1 + Math.min(G.done / G.total, 1) * 0.22) + ')';
      saveState();
      if (G.done >= G.total) { later(finishPlanet, 900); return; }
    } else {
      G.score++;
      G.done++;
      $('#pDone').textContent = G.score;
    }
    later(ask, 780);
  } else {
    btn.classList.add('bad');
    G.streak = 0;
    G.mistakes++;
    sfx('bad');
    $('#fb').textContent = pick(ENCOURAGE);
    $('#fb').classList.add('bad');
    $('#streakTxt').textContent = '';
    const cb2 = $('#combo'); if (cb2) { cb2.textContent = ''; cb2.classList.remove('on'); }
    $$('.opt').forEach(b => { if (Number(b.dataset.v) === f.ans) b.classList.add('ok'); else if (b !== btn) b.classList.add('dim'); });
    pop('👀 بص على الإجابة', '#ff9aab');
    buzz([30, 60, 30]);
    if (G.mode === 'planet') {
      G.queue.push(f); // هيسأله تاني في آخر الكوكب
    }
    later(ask, 1700);
  }
}

function finishPlanet() {
  clearTimers();
  const p = G.p;
  const stars = G.mistakes <= 1 ? 3 : G.mistakes <= 3 ? 2 : 1;
  const rec = S.planets[p.n] || { stars: 0, done: false };
  const best = Math.max(stars, rec.stars || 0);
  S.planets[p.n] = { stars: best, done: true };
  const isNewFriend = !S.friends.includes(p.friend);
  if (isNewFriend) S.friends.push(p.friend);
  saveState();
  updateHud();
  sfx('win');
  confetti(60);
  stopAllAudio();
  later(() => { if (G.idx === PLANETS.length - 1) playFile('audio/finish.mp3'); else cheer(); }, 400);

  $('#doneTitle').textContent = 'خلصت ' + p.name + '! 🎉';
  $('#bigStars').textContent = starString(best);
  $('#friendEmoji').textContent = p.friend;
  $('#friendName').textContent = p.fname;
  $('#friendCard').querySelector('.friendlabel').textContent = isNewFriend ? 'بقى صاحبك في الرحلة 🎁' : 'صاحبك من زمان';
  $('#doneStats').innerHTML = 'إجابات صح: <b>' + G.total + '</b> • أخطاء: <b>' + G.mistakes + '</b><br>مجموع نجومك: <b>' + totalStars() + '</b> ⭐';
  const nxt = G.idx + 1;
  const nb = $('#btnNext');
  if (nxt < PLANETS.length) {
    nb.classList.remove('hide');
    nb.textContent = 'الكوكب اللي بعده: ' + PLANETS[nxt].name + ' →';
    nb.onclick = () => { sfx('click'); startPlanet(nxt); };
  } else {
    nb.classList.remove('hide');
    nb.textContent = 'خلصت الرحلة كلها! 🏆 العب تحدي سريع';
    nb.onclick = () => { sfx('click'); startChallenge(); };
  }
  $('#btnAgain').onclick = () => { sfx('click'); startPlanet(G.idx); };
  $('#btnToMap').onclick = () => { sfx('click'); renderMap(); show('map'); };
  show('done');
}

function finishChallenge() {
  clearTimers();
  const score = G.score, mistakes = G.mistakes;
  const best = Math.max(score, S.bestChallenge || 0);
  const isRecord = score > (S.bestChallenge || 0);
  S.bestChallenge = best;
  saveState();
  sfx('win'); confetti(70);
  $('#doneTitle').textContent = isRecord ? 'رقم قياسي جديد! 🏆' : 'وقت خلص! ⏱️';
  $('#bigStars').textContent = '🌟';
  $('#friendEmoji').textContent = '🏅';
  $('#friendName').textContent = score + ' إجابة صح';
  $('#friendCard').querySelector('.friendlabel').textContent = 'أحسن نتيجة: ' + best;
  $('#doneStats').innerHTML = 'أخطاء: <b>' + mistakes + '</b><br>مجموع نجومك: <b>' + totalStars() + '</b> ⭐';
  const nb = $('#btnNext');
  nb.textContent = 'العب تاني ⏱️';
  nb.onclick = () => { sfx('click'); startChallenge(); };
  $('#btnAgain').onclick = () => { sfx('click'); startChallenge(); };
  $('#btnToMap').onclick = () => { sfx('click'); renderMap(); show('map'); };
  show('done');
}

/* ---------- الأصدقاء والمركبات ---------- */
function renderFriends() {
  const g = $('#friendsGrid');
  g.innerHTML = '';
  PLANETS.forEach(p => {
    const has = S.friends.includes(p.friend);
    const d = document.createElement('div');
    d.className = 'fcell' + (has ? '' : ' locked');
    d.innerHTML = '<div class="e">' + (has ? p.friend : '❓') + '</div><div class="n">' + (has ? p.fname : 'مقفول') + '</div>';
    g.appendChild(d);
  });
  $('#frCount').textContent = S.friends.length;
}
function renderShips() {
  const l = $('#shipsList');
  l.innerHTML = '';
  const st = totalStars();
  SHIPS.forEach((s, i) => {
    const ok = st >= s.need;
    const d = document.createElement('div');
    d.className = 'shipcard' + (S.ship === i ? ' on' : '') + (ok ? '' : ' locked');
    d.innerHTML = '<div class="e">' + s.icon + '</div><div class="t"><b>' + s.name + '</b><span>' +
      (ok ? (S.ship === i ? 'شغالة دلوقتي ✔️' : 'دوس لتركبها') : 'محتاج ' + s.need + ' نجمة (عندك ' + st + ')') + '</span></div>';
    d.addEventListener('click', () => {
      if (!ok) { sfx('bad'); return; }
      S.ship = i; saveState(); updateHud(); renderShips(); sfx('ok', 3);
    });
    l.appendChild(d);
  });
  $('#shStars').textContent = st;
}

/* ---------- نجوم الخلفية ---------- */
const sky = $('#sky'), sctx = sky.getContext('2d');
const fx = $('#fx'), fctx = fx.getContext('2d');
let stars = [], fxs = [], shots = [], dpr = Math.min(window.devicePixelRatio || 1, 2);

function sizeCanvases() {
  [sky, fx].forEach(c => {
    c.width = Math.floor(innerWidth * dpr);
    c.height = Math.floor(innerHeight * dpr);
    c.style.width = innerWidth + 'px';
    c.style.height = innerHeight + 'px';
  });
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  stars = [];
  const n = Math.min(130, Math.floor(innerWidth * innerHeight / 6500));
  for (let i = 0; i < n; i++) {
    stars.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.6 + 0.3, a: Math.random(), s: Math.random() * 0.02 + 0.004, v: Math.random() * 0.08 + 0.02 });
  }
}
sizeCanvases();
addEventListener('resize', sizeCanvases);

let t0 = performance.now();
function loop(t) {
  const dt = Math.min(40, t - t0); t0 = t;
  sctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const s of stars) {
    s.a += s.s; const al = 0.35 + Math.abs(Math.sin(s.a)) * 0.65;
    sctx.globalAlpha = al;
    sctx.fillStyle = s.r > 1.2 ? '#cfe0ff' : '#ffffff';
    sctx.beginPath(); sctx.arc(s.x, s.y, s.r, 0, 6.2832); sctx.fill();
    s.y += s.v * dt * 0.02;
    if (s.y > innerHeight) { s.y = -2; s.x = Math.random() * innerWidth; }
  }
  sctx.globalAlpha = 1;
  if (Math.random() < 0.006) shots.push({ x: Math.random() * innerWidth * 0.7, y: Math.random() * innerHeight * 0.45, vx: 7 + Math.random() * 5, vy: 2.5 + Math.random() * 2, life: 700 });
  shots = shots.filter(sh => sh.life > 0);
  for (const sh of shots) {
    sh.x += sh.vx * dt * 0.06; sh.y += sh.vy * dt * 0.06; sh.life -= dt;
    const g = sctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 6, sh.y - sh.vy * 6);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.strokeStyle = g; sctx.lineWidth = 2.2; sctx.beginPath();
    sctx.moveTo(sh.x, sh.y); sctx.lineTo(sh.x - sh.vx * 6, sh.y - sh.vy * 6); sctx.stroke();
  }

  fctx.clearRect(0, 0, innerWidth, innerHeight);
  fxs = fxs.filter(p => p.life > 0);
  for (const p of fxs) {
    p.vy += p.g * dt * 0.02; p.x += p.vx * dt * 0.06; p.y += p.vy * dt * 0.06;
    p.life -= dt;
    p.rot += p.vr * dt * 0.01;
    fctx.save();
    fctx.globalAlpha = Math.max(0, Math.min(1, p.life / 400));
    fctx.translate(p.x, p.y); fctx.rotate(p.rot);
    fctx.fillStyle = p.c;
    if (p.shape === 'star') { star4(fctx, p.r); } else fctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r);
    fctx.restore();
  }
  fctx.globalAlpha = 1;
  requestAnimationFrame(loop);
}
function star4(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (Math.PI / 4) * i, rad = i % 2 ? r * 0.42 : r;
    const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath(); ctx.fill();
}
requestAnimationFrame(loop);

const COLORS = ['#ffd166', '#2ee6a8', '#6bb8ff', '#ff9ecd', '#c9a4ff', '#ff8a5c'];
function burst(el, color) {
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 18; i++) {
    const ang = Math.random() * Math.PI * 2, sp = Math.random() * 5 + 2;
    fxs.push({ x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1.5, g: 0.18, r: Math.random() * 7 + 5,
      c: Math.random() < 0.5 ? (color || '#ffd166') : pick(COLORS), life: 700 + Math.random() * 300, rot: 0, vr: Math.random() * 6 - 3, shape: 'star' });
  }
}
function confetti(n) {
  for (let i = 0; i < n; i++) {
    fxs.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 120, vx: Math.random() * 3 - 1.5, vy: Math.random() * 2 + 1.4,
      g: 0.06, r: Math.random() * 8 + 5, c: pick(COLORS), life: 2600 + Math.random() * 1400, rot: Math.random() * 6, vr: Math.random() * 6 - 3, shape: 'rect' });
  }
}

/* ---------- أزرار ---------- */
$('#btnPlay').addEventListener('click', () => { audioCtx(); sfx('click'); renderMap(); show('map'); });
$('#btnHome').addEventListener('click', () => { sfx('click'); updateHud(); show('home'); });
$('#btnHome2').addEventListener('click', () => { sfx('click'); show('home'); });
$('#btnHome3').addEventListener('click', () => { sfx('click'); show('home'); });
$('#btnFriends').addEventListener('click', () => { sfx('click'); renderFriends(); show('friends'); });
$('#btnShips').addEventListener('click', () => { sfx('click'); renderShips(); show('ships'); });
$('#btnSound').addEventListener('click', () => {
  S.sound = !S.sound; saveState();
  $('#btnSound').textContent = S.sound ? '🔊' : '🔇';
  if (S.sound) sfx('ok', 2); else stopSay();
});
$('#btnQuit').addEventListener('click', () => {
  sfx('click'); stopAllAudio();
  if (G && G.mode === 'planet') { G.queue = []; }
  renderMap(); show('map');
});
$('#btnChallenge').addEventListener('click', () => { sfx('click'); startChallenge(); });

/* ---------- مشاركة ---------- */
$('#share').addEventListener('click', async () => {
  const url = location.origin + location.pathname;
  const text = 'جرّب لعبة رحلة الكواكب 🚀 محمود بيفتح بوابات الكواكب بجدول الضرب!';
  try {
    if (navigator.share) { await navigator.share({ title: document.title, text, url }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank');
});

/* ---------- تنزيل التطبيق ---------- */
let deferredPrompt = null, instShown = false;
const APP_URL = 'https://mahmoud-planet-journey.vercel.app';
const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const inAppBrowser = () => /WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter/i.test(navigator.userAgent);

function openInstallModal() { if (!isStandalone()) $('#instModal').classList.remove('hide'); }
function closeInstallModal() { $('#instModal').classList.add('hide'); }
function showInstallHint(text, withChrome) {
  $('#instText').textContent = text;
  $('#instYes').classList.add('hide');
  $('#instOpen').classList.toggle('hide', !withChrome);
  $('#instNo').textContent = 'تمام';
  openInstallModal();
}
function hideInstallButtons() {
  const a = $('#installTop'); if (a) a.classList.add('hide');
  const b = $('#installHome'); if (b) b.classList.add('hide');
}
function installFlow() {
  sfx('click');
  if (isStandalone()) return;
  if (inAppBrowser()) {
    showInstallHint('انت فاتح اللعبة جوه واتساب، والتسطيب مش بيشتغل جوه واتساب. افتح الرابط في كروم وبعدين نزّلها من هناك.', true);
    return;
  }
  if (deferredPrompt) {
    closeInstallModal();
    const d = deferredPrompt; deferredPrompt = null;
    d.prompt();
    try { d.userChoice.then(() => {}).catch(() => {}); } catch (e) {}
    return;
  }
  if (isIOS()) { showInstallHint('في سفاري: دوس زرار المشاركة ⬆️ تحت، واختار «إضافة إلى الشاشة الرئيسية».', false); return; }
  showInstallHint('من قايمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', false);
}

addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  const btn = $('#installTop');
  if (btn) btn.classList.add('ready');
  if (!instShown && !isStandalone()) {
    instShown = true;
    if (localStorage.getItem('inst_skip') !== '1') setTimeout(openInstallModal, 1200);
  }
});
addEventListener('appinstalled', () => { closeInstallModal(); hideInstallButtons(); });

$('#instYes').addEventListener('click', () => {
  sfx('click');
  if (deferredPrompt) {
    const d = deferredPrompt; deferredPrompt = null;
    closeInstallModal();
    d.prompt();
    try { d.userChoice.then(() => {}).catch(() => {}); } catch (e) {}
    return;
  }
  if (isIOS()) { showInstallHint('في سفاري: دوس زرار المشاركة ⬆️ تحت، واختار «إضافة إلى الشاشة الرئيسية».', false); return; }
  showInstallHint('من قايمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', false);
});
$('#instOpen').addEventListener('click', () => {
  sfx('click');
  if (isIOS()) location.href = 'googlechrome://navigate?url=' + encodeURIComponent(APP_URL);
  else location.href = 'intent://mahmoud-planet-journey.vercel.app/#Intent;scheme=https;package=com.android.chrome;end';
});
$('#instNo').addEventListener('click', () => {
  sfx('click');
  try { localStorage.setItem('inst_skip', '1'); } catch (e) {}
  closeInstallModal();
});
$('#installTop').addEventListener('click', installFlow);
$('#installHome').addEventListener('click', installFlow);
if (isStandalone()) hideInstallButtons();
if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// أول فتحة: نعرض له التنزيل (ينزّل أو مش دلوقتي)
if (!isStandalone() && !instShown && localStorage.getItem('inst_skip') !== '1') {
  instShown = true;
  setTimeout(openInstallModal, 1500);
}

/* ---------- لمعات فضائية من وقت للتاني ---------- */
setInterval(() => {
  if (document.hidden) return;
  const sp = ['✨', '⭐', '💫', '🌟'];
  pop(pick(sp), '#ffe9a8');
}, 4200);

/* ---------- إقلاع ---------- */
$('#btnSound').textContent = S.sound ? '🔊' : '🔇';
updateHud();
show('home');
