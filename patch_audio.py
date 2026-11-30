import io

p = '/downloads/planet-game/app.js'
s = io.open(p, encoding='utf-8').read()

start = s.find("/* ---------- مقاطع صوتية (صوت محمود المعتمد) ---------- */")
end = s.find("/* ---------- أرقام بالمصري ---------- */")
assert start > 0 and end > start, (start, end)

new_audio = """/* ---------- الصوت: جرس بس (نجاح / خطأ) ---------- */
let chimeNodes = [];
function stopChime() {
  chimeNodes.forEach(o => { try { o.stop(); } catch (e) {} });
  chimeNodes = [];
}
function bell(freq, dur, vol, delay, type) {
  if (!S.sound) return;
  const ac = audioCtx(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.14, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
  chimeNodes.push(o);
}
function chime(kind) {
  if (!S.sound) return;
  audioCtx();
  stopChime();
  if (kind === 'ok') {
    bell(1046, 0.55, 0.15, 0);
    bell(1318, 0.5, 0.11, 0.06);
    bell(1568, 0.45, 0.08, 0.12);
  } else {
    bell(466, 0.5, 0.15, 0);
    bell(349, 0.6, 0.13, 0.11);
  }
}

"""
s = s[:start] + new_audio + s[end:]

old_ok = """  if (kind === 'ok') {
    const base = 880 + Math.min(step || 0, 6) * 40;
    tone(base, 0.9, 'sine', 0.16, 0);
    tone(base * 1.5, 0.7, 'sine', 0.09, 0.01);
    tone(base * 2.02, 0.5, 'sine', 0.05, 0.02);
    tone(base * 2.5, 0.35, 'triangle', 0.03, 0.03);
  } else if (kind === 'bad') {
    tone(180, 0.35, 'sawtooth', 0.11, 0, 70);
    tone(120, 0.4, 'square', 0.06, 0.06, 60);
  } else if (kind === 'star') {"""
new_ok = """  if (kind === 'ok' || kind === 'win') {
    chime('ok');
  } else if (kind === 'bad') {
    chime('bad');
  } else if (kind === 'star') {"""
assert old_ok in s
s = s.replace(old_ok, new_ok)

old_win = """  } else if (kind === 'win') {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.12));
  } else if (kind === 'click') {"""
new_win = """  } else if (kind === 'click') {"""
assert old_win in s
s = s.replace(old_win, new_win)

old_cheer = """    if (G.mode === 'planet' && (G.streak === 3 || G.streak === 6 || G.streak === 9)) {
      later(() => { if (G && (G.streak === 3 || G.streak === 6 || G.streak === 9)) cheer(); }, 500);
    }"""
assert old_cheer in s
s = s.replace(old_cheer, "")

old_fin = """  stopAllAudio();
  later(() => { if (G.idx === PLANETS.length - 1) playFile('audio/finish.mp3'); else cheer(); }, 400);"""
assert old_fin in s
s = s.replace(old_fin, "  stopChime();")

s = s.replace("  if (S.sound) sfx('ok', 2); else stopSay();", "  if (S.sound) sfx('ok', 2); else stopChime();")
s = s.replace("  sfx('click'); stopAllAudio();", "  sfx('click'); stopChime();")

io.open(p, 'w', encoding='utf-8').write(s)
print('patched ok')
