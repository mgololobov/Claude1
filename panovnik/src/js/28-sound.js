// Zvuky a hudba skládané přímo v prohlížeči (žádné stahované nahrávky).
const SND = { fx: 1, mus: 0, vol: 0.5, ctx: null, g: null, timer: null, step: 0, deg: 4 };
try { Object.assign(SND, JSON.parse(localStorage.getItem("panovnik_snd") || "{}")); } catch (e) {}
function sndSave() { try { localStorage.setItem("panovnik_snd", JSON.stringify({ fx: SND.fx, mus: SND.mus, vol: SND.vol })); } catch (e) {} }
function audio() { if (SND.ctx) return SND.ctx; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { SND.ctx = new A(); SND.g = SND.ctx.createGain(); SND.g.gain.value = SND.vol; SND.g.connect(SND.ctx.destination); } catch (e) { SND.ctx = null; } return SND.ctx; }
function pluck(f, t, d = 1.2, v = 0.16, type = "triangle") { const c = SND.ctx, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = "lowpass"; l.frequency.setValueAtTime(f * 7, t); l.frequency.exponentialRampToValueAtTime(f * 1.5, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(l); l.connect(g); g.connect(SND.g); o.start(t); o.stop(t + d + 0.05); }
function thump(t, v = 0.4, f = 110) { const c = SND.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.18); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(SND.g); o.start(t); o.stop(t + 0.35); }
function noise(t, d = 0.12, v = 0.12, f = 3200) { const c = SND.ctx, b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length); const s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = b; l.type = "bandpass"; l.frequency.value = f; g.gain.value = v; s.connect(l); l.connect(g); g.connect(SND.g); s.start(t); }
function fx(k) {
  if (!SND.fx || !audio()) return; const t = SND.ctx.currentTime + 0.01;
  if (k === "klik") noise(t, 0.03, 0.08, 1800); else if (k === "mesic") { thump(t, 0.35); thump(t + 0.16, 0.22, 90); } else if (k === "udalost") { pluck(293.7, t, 1.6, 0.14, "sine"); pluck(440, t + 0.14, 1.8, 0.12, "sine"); }
  else if (k === "bitva") { for (let i = 0; i < 5; i++) noise(t + i * 0.13, 0.16, 0.16, 2600 + i * 500); thump(t, 0.45); thump(t + 0.3, 0.4); } else if (k === "chyba") pluck(130.8, t, 0.35, 0.18, "square");
}
// dórská stupnice, loutna nad prázdnou kvintou
const DOR = [146.8, 164.8, 174.6, 196, 220, 246.9, 261.6, 293.7, 329.6, 349.2];
function musicStep() {
  if (!SND.mus || !SND.ctx || SND.ctx.state !== "running" || document.hidden) return; const t = SND.ctx.currentTime + 0.05, i = SND.step++ % 16;
  if (i % 8 === 0) { pluck(73.4, t, 3, 0.13); pluck(110, t + 0.02, 3, 0.09); } if (i % 8 === 0 || i % 8 === 5) thump(t, 0.09, 85);
  if (i % 4 === 0 || Math.random() < 0.55) { SND.deg = clamp(SND.deg + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)], 0, DOR.length - 1); if (i === 15) SND.deg = Math.random() < 0.5 ? 0 : 4; pluck(DOR[SND.deg], t, 1.3, 0.12); if (i % 8 === 4) pluck(DOR[Math.max(0, SND.deg - 2)], t + 0.03, 1.2, 0.07); }
}
function music() { clearInterval(SND.timer); SND.timer = null; if (SND.mus && audio()) { if (SND.ctx.resume) SND.ctx.resume(); SND.timer = setInterval(musicStep, 330); } }
const run0_ = run;
run = function (a, args) {
  const b0 = S && S.battles && S.battles[0], e0 = S ? S.events.length : 0; if (SND.ctx && SND.ctx.state === "suspended") SND.ctx.resume(); if (SND.mus && !SND.timer) music();
  run0_(a, args); if (!S) return; fx(S.battles && S.battles[0] !== b0 && S.battles[0] && [S.battles[0].a, S.battles[0].b].includes(me()) ? "bitva" : a === "end" ? (S.events.length > e0 ? "udalost" : "mesic") : "klik");
};
