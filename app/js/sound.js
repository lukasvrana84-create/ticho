// Všechny zvuky vznikají přímo v telefonu (žádné nahrávky), takže fungují offline a bez licencí.
import { D } from './store.js';

let ac, keep, lim, primed = false;
const session = t => { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch { /* starší iOS */ } };
// iPhone: typ zvukové relace se nastavuje před prvním zvukem. „playback“ hraje i v tichém režimu a při zamčení.
session('playback');

// Volat z klepnutí, jinak iPhone zvuk nepustí.
export function unlock() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      lim = ac.createDynamicsCompressor(); // pojistka proti přebuzení, ne zesilovač
      lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.25;
      lim.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (!primed) { // iPhone: krátký tichý zvuk přímo v klepnutí odemkne výstup
      const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); primed = true;
    }
  } catch { /* bez zvuku */ }
  return ac;
}
export const ready = () => !!ac && ac.state === 'running';
document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && (mixes.size) && ac.state !== 'running') ac.resume().catch(() => {}); });

// Zvuk ve formátu WAV pro prvek <audio> (tichá smyčka a test zvuku).
function wav(sec, f) {
  const sr = 22050, n = Math.round(sr * sec), b = new DataView(new ArrayBuffer(44 + n * 2));
  const w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, Math.round(f(i / sr) * 32767))), true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
// Tichá smyčka v prvku <audio> drží na iPhonu zvukovou relaci aktivní i při zamčení a ukáže ovládání na zamčené obrazovce.
const silentWav = () => wav(1, t => (Math.round(t * 22050) % 2 ? 1 : -1) / 32767);
function keepAlive(on, title) {
  try {
    if (on) {
      if (!keep) { keep = new Audio(silentWav()); keep.loop = true; keep.setAttribute('playsinline', ''); }
      keep.play().catch(() => {});
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: title || 'Ticho', artist: 'Ticho' });
        navigator.mediaSession.setActionHandler('pause', () => onRemote?.('pause'));
        navigator.mediaSession.setActionHandler('play', () => onRemote?.('play'));
        try { navigator.mediaSession.setActionHandler('stop', () => onRemote?.('stop')); } catch { /* nepodporováno */ }
      }
    } else if (keep) keep.pause();
  } catch { /* volitelné */ }
}
let onRemote = null;
export const setRemote = f => { onRemote = f; };

// ---------- zvukové smyčky ----------
const rnd = () => Math.random() * 2 - 1;
function loopBuf(sec, fill) {
  const sr = ac.sampleRate, n = Math.round(sec * sr), xf = Math.round(sr * 0.5);
  const raw = [new Float32Array(n + xf), new Float32Array(n + xf)];
  fill(raw, sr, n + xf);
  const b = ac.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const r = raw[c], o = b.getChannelData(c); let s = 0, pk = 0;
    for (let i = 0; i < n + xf; i++) { if (i < n) s += r[i] * r[i]; pk = Math.max(pk, Math.abs(r[i])); }
    const k = Math.min(0.17 / (Math.sqrt(s / n) || 1), 0.95 / (pk || 1)); // stejná průměrná hlasitost, bez přebuzení
    for (let i = 0; i < n; i++) {
      let v = r[i];
      if (i < xf) { const a = i / xf; v = r[i] * Math.sin(a * Math.PI / 2) + r[n + i] * Math.cos(a * Math.PI / 2); } // plynulé navázání smyčky
      o[i] = v * k;
    }
  }
  return b;
}
const pinkGen = () => { let b0 = 0, b1 = 0, b2 = 0; return () => { const w = rnd(); b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; return b0 + b1 + b2 + w * 0.1848; }; };
const brownGen = () => { let l = 0; return () => { l = (l + 0.02 * rnd()) / 1.02; return l; }; };
const onePole = (fc, sr) => { const a = Math.exp(-2 * Math.PI * fc / sr); let y = 0; return x => (y = (1 - a) * x + a * y); };
function bp(sr) { // pásmová propust s měnitelnou frekvencí
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b2, a1, a2;
  return { set(f, q) { const w = 2 * Math.PI * f / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al; b0 = al / a0; b2 = -al / a0; a1 = -2 * Math.cos(w) / a0; a2 = (1 - al) / a0; },
    run(x) { const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; } };
}

const GEN = {
  white: (ch, sr, n) => ch.forEach(c => { for (let i = 0; i < n; i++) c[i] = rnd(); }),
  pink: (ch, sr, n) => ch.forEach(c => { const g = pinkGen(); for (let i = 0; i < n; i++) c[i] = g(); }),
  brown: (ch, sr, n) => ch.forEach(c => { const g = brownGen(); for (let i = 0; i < n; i++) c[i] = g(); }),
  rain: (ch, sr, n) => ch.forEach(c => {
    const g = pinkGen(), hp = onePole(400, sr);
    for (let i = 0; i < n; i++) { const x = g(); c[i] = (x - hp(x)) * 0.7; }
    const drops = Math.round(n / sr * 70);
    for (let k = 0; k < drops; k++) {
      const s = Math.floor(Math.random() * n), tau = (0.002 + Math.random() * 0.01) * sr, a = Math.random() ** 2 * 2.5, lp = onePole(1500 + Math.random() * 5000, sr);
      for (let j = 0; j < tau * 5 && s + j < n; j++) c[s + j] += a * Math.exp(-j / tau) * lp(rnd());
    }
    const soft = onePole(7000, sr); for (let i = 0; i < n; i++) c[i] = soft(c[i]);
  }),
  stream: (ch, sr, n) => ch.forEach(c => {
    const g = brownGen(), F = [bp(sr), bp(sr), bp(sr)], f = [500, 900, 1600];
    for (let i = 0; i < n; i++) {
      if (i % 64 === 0) F.forEach((b, k) => { f[k] = Math.min(3000, Math.max(250, f[k] * (1 + 0.04 * rnd()))); b.set(f[k], 2.5); });
      const w = rnd(); c[i] = g() * 6 + F.reduce((a, b) => a + b.run(w), 0) * 0.9;
    }
  }),
  sea: (ch, sr, n) => {
    const T = 10, waves = Math.ceil(n / sr / T) + 1, amp = Array.from({ length: waves }, () => 0.6 + Math.random() * 0.4);
    ch.forEach((c, ci) => {
      const g = brownGen(), w = pinkGen(), hp = onePole(1500, sr), off = ci * 0.6;
      for (let i = 0; i < n; i++) {
        const t = i / sr + off, k = Math.floor(t / T) % waves, ph = (t % T) / T, e = 0.2 + 0.8 * amp[k] * Math.sin(Math.PI * ph) ** 3;
        const x = w(), h = x - hp(x); c[i] = g() * 8 * e + h * 0.25 * e ** 3;
      }
    });
  },
  forest: (ch, sr, n) => {
    const L = n / sr;
    ch.forEach((c, ci) => {
      const g = brownGen(), lp = onePole(600, sr), p = pinkGen(), hl = onePole(2000, sr);
      for (let i = 0; i < n; i++) {
        const t = i / sr, m = 0.55 + 0.25 * Math.sin(2 * Math.PI * 2 * t / L + ci) + 0.2 * Math.sin(2 * Math.PI * 5 * t / L);
        const x = p(); c[i] = lp(g() * 10) * m * 1.4 + (x - hl(x)) * 0.05 * m;
      }
    });
    // ptáci: krátké klouzavé tóny v náhodných skupinách, tiše a do strany
    for (let t = 1; t < L - 2; t += 1.5 + Math.random() * 3) {
      const side = Math.random(), base = 2200 + Math.random() * 2200, syl = 2 + Math.floor(Math.random() * 4), a = 0.06 + Math.random() * 0.08;
      for (let s = 0; s < syl; s++) {
        const st = Math.floor((t + s * 0.16) * sr), d = Math.floor((0.06 + Math.random() * 0.07) * sr), f1 = base * (0.9 + Math.random() * 0.3), f2 = f1 * (0.7 + Math.random() * 0.6);
        let ph = 0;
        for (let j = 0; j < d && st + j < n; j++) {
          const q = j / d; ph += 2 * Math.PI * (f1 + (f2 - f1) * q) / sr; const v = Math.sin(ph) * Math.sin(Math.PI * q) ** 2 * a;
          ch[0][st + j] += v * (1 - side); ch[1][st + j] += v * side;
        }
      }
    }
  },
};
const LEN = { white: 8, pink: 8, brown: 8, rain: 20, stream: 20, sea: 20, forest: 24 };
const bufs = {};
export const buf = k => (bufs[k] ||= loopBuf(LEN[k], GEN[k]));

// ---------- přehrávač (jedna „směs“ = jeden zvukový graf) ----------
const mixes = new Set();
const gainOf = v => v * v; // posuvník odpovídá vnímané hlasitosti
const now = () => ac.currentTime;

export class Mix {
  constructor() {
    unlock(); mixes.add(this);
    this.fade = ac.createGain(); this.fade.gain.value = 0; this.fade.connect(lim);
    this.tg = ac.createGain(); this.tg.connect(this.fade); this.master = ac.createGain(); this.master.connect(this.tg);
    const m = ac.createChannelMerger(2), s = ac.createChannelSplitter(2);
    this.gL = ac.createGain(); this.gR = ac.createGain();
    s.connect(this.gL, 0); s.connect(this.gR, 1); this.gL.connect(m, 0, 0); this.gR.connect(m, 0, 1); m.connect(this.master);
    this.bus = ac.createGain(); Object.assign(this.bus, { channelCount: 2, channelCountMode: 'explicit', channelInterpretation: 'speakers' }); this.bus.connect(s);
    this.L = {}; this.spec = {};
  }
  layer(key, build) { // vrstva = zdroj(e) → hlasitost → sběrnice
    const old = this.L[key]; if (old) this.drop(key);
    const g = ac.createGain(); g.gain.value = 0; g.connect(this.bus);
    const nodes = build(g); this.L[key] = { g, nodes, sig: null }; return this.L[key];
  }
  drop(key) {
    const l = this.L[key]; if (!l) return; delete this.L[key];
    l.g.gain.setTargetAtTime(0, now(), 0.15);
    setTimeout(() => { l.nodes.forEach(n => { try { n.stop?.(); } catch { /* už stojí */ } try { n.disconnect(); } catch { /* */ } }); l.g.disconnect(); }, 900);
  }
  loop(k, dst) { const s = ac.createBufferSource(); s.buffer = buf(k); s.loop = true; s.connect(dst); s.start(now(), Math.random() * s.buffer.duration * 0.9); return s; }
  set(p) {
    const t = now(), f = p.f || 1000;
    // šum
    const nSig = p.noise === 'off' ? null : [p.noise, p.notch && p.noise !== 'band' && p.noise !== 'brown' ? 1 : 0, p.noise === 'band' || p.notch ? Math.round(f) : 0].join();
    if (!nSig) this.L.noise && this.drop('noise');
    else if (this.L.noise?.sig !== nSig) {
      const l = this.layer('noise', g => {
        const src = p.noise === 'band' ? 'white' : p.noise, chain = [];
        if (p.noise === 'band') for (let i = 0; i < 2; i++) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 4.3; chain.push(b); }
        else if (p.notch && p.noise !== 'brown') for (const k of [-0.25, 0, 0.25]) { const b = ac.createBiquadFilter(); b.type = 'notch'; b.frequency.value = f * 2 ** k; b.Q.value = 2.9; chain.push(b); }
        const mk = ac.createGain(); mk.gain.value = p.noise === 'band' ? 5 : 1; chain.push(mk); mk.connect(g);
        chain.reduce((a, b) => (a.connect(b), b));
        return [this.loop(src, chain[0]), ...chain];
      }); l.sig = nSig;
    }
    if (this.L.noise) this.L.noise.g.gain.setTargetAtTime(gainOf(p.nVol), t, 0.1);
    // příroda
    for (const k of ['rain', 'stream', 'sea', 'forest']) {
      const v = p.nat?.[k] || 0;
      if (v <= 0) { this.L[k] && this.drop(k); continue; }
      if (!this.L[k]) this.layer(k, g => [this.loop(k, g)]);
      this.L[k].g.gain.setTargetAtTime(gainOf(v), t, 0.1);
    }
    // relaxační tóny
    const T = p.tone, tSig = T ? [T.kind, T.f, T.beat].join() : null;
    if (!tSig) this.L.tone && this.drop('tone');
    else if (this.L.tone?.sig !== tSig) { const l = this.layer('tone', g => toneNodes(T, g)); l.sig = tSig; }
    if (this.L.tone) this.L.tone.g.gain.setTargetAtTime(gainOf(T.vol ?? 0.6) * 0.15, t, 0.1); // čistý tón zní hlasitěji než šum, proto nižší úroveň
    // uši a celková hlasitost (pravé ucho se nikdy nezesiluje automaticky)
    const b = p.ear === 'R' ? [0, 1] : p.ear === 'L' ? [1, 0] : [Math.min(1, 1 - (p.bal || 0)), Math.min(1, 1 + (p.bal || 0))];
    this.gL.gain.setTargetAtTime(b[0], t, 0.08); this.gR.gain.setTargetAtTime(b[1], t, 0.08);
    this.master.gain.setTargetAtTime(gainOf(p.vol) * D.opt.cap * 1.4, t, 0.1);
    this.spec = p;
  }
  start(p, fadeIn = 3) { this.set(p); this.fade.gain.cancelScheduledValues(now()); this.fade.gain.setValueAtTime(0.0001, now()); this.fade.gain.linearRampToValueAtTime(1, now() + fadeIn); this.on = true; return this; }
  // Konec i ztlumení plánuje zvukové vlákno, takže proběhnou i při zamčeném telefonu.
  endIn(sec, fadeSec) {
    const g = this.tg.gain, t = now(); g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
    if (!sec) { g.linearRampToValueAtTime(1, t + 0.5); this.endAt = 0; return; }
    const fs = Math.min(fadeSec, sec);
    g.setValueAtTime(1, t + sec - fs); g.linearRampToValueAtTime(0.0001, t + sec);
    this.endAt = Date.now() + sec * 1000;
  }
  stop(fadeSec = 1.2) {
    if (!this.on) return; this.on = false; mixes.delete(this);
    const g = this.fade.gain, t = now(); g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + fadeSec);
    setTimeout(() => { Object.keys(this.L).forEach(k => this.drop(k)); setTimeout(() => this.fade.disconnect(), 1000); }, fadeSec * 1000 + 50);
    if (!mixes.size) keepAlive(false);
  }
}

function toneNodes(T, g) {
  const o = (f, type = 'sine') => { const x = ac.createOscillator(); x.type = type; x.frequency.value = f; x.start(); return x; };
  if (T.kind === 'bin') { // binaurální: každé ucho jiný tón, rozdíl vnímá mozek
    const m = ac.createChannelMerger(2), a = o(T.f), b = o(T.f + T.beat); a.connect(m, 0, 0); b.connect(m, 0, 1); m.connect(g); return [a, b, m];
  }
  if (T.kind === 'iso') { // izochronní: tón pravidelně zesiluje a zeslabuje, stačí jedno ucho i reproduktor
    const a = o(T.f), am = ac.createGain(), lfo = o(T.beat, 'square'), lp = ac.createBiquadFilter(), d = ac.createGain();
    am.gain.value = 0.5; lp.type = 'lowpass'; lp.frequency.value = Math.max(8, T.beat * 4); d.gain.value = 0.5;
    lfo.connect(lp).connect(d).connect(am.gain); a.connect(am).connect(g); return [a, lfo, lp, d, am];
  }
  // tón pro relaxaci: čistý tón, tichá spodní oktáva a pomalé „dýchání“ hlasitosti
  const a = o(T.f), s = o(T.f / 2), sg = ac.createGain(), am = ac.createGain(), lfo = o(0.08), d = ac.createGain();
  sg.gain.value = 0.25; am.gain.value = 0.8; d.gain.value = 0.2;
  lfo.connect(d).connect(am.gain); a.connect(am); s.connect(sg).connect(am); am.connect(g); return [a, s, sg, lfo, d, am];
}

// Hlavní přehrávač aplikace: hraje vždy jen jedna směs (terapie, relaxace, nebo spánek).
export const P = { mix: null, tag: null, end: 0 };
export function play(spec, tag, min = 0, fade = 10) {
  stopMain(0.4); session('playback'); keepAlive(true, tag.name);
  P.mix = new Mix().start(spec); P.tag = tag;
  P.mix.endIn(min * 60, Math.min(fade * 60, min * 30)); P.end = P.mix.endAt;
  return P.mix;
}
export function setTimer(min, fade = 10) { if (!P.mix) return; P.mix.endIn(min * 60, Math.min(fade * 60, min * 30)); P.end = P.mix.endAt; }
export function stopMain(f = 1.2) { if (P.mix) P.mix.stop(f); P.mix = null; P.tag = null; P.end = 0; }
export const isPlaying = () => !!P.mix && (!P.end || Date.now() < P.end);

// ---------- test frekvence tinnitu ----------
export function probe(f, type, ear, level) {
  unlock(); session('playback');
  const g = ac.createGain(), m = ac.createChannelMerger(2), out = ac.createGain();
  g.gain.value = 0; out.gain.value = 1; g.connect(m, 0, ear === 'R' ? 1 : 0); m.connect(out).connect(lim);
  let src, fl = [];
  if (type === 'band') {
    src = ac.createBufferSource(); src.buffer = buf('white'); src.loop = true;
    fl = [0, 1].map(() => { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 4.3; b.frequency.value = f; return b; });
    src.connect(fl[0]).connect(fl[1]).connect(g);
  } else { src = ac.createOscillator(); src.frequency.value = f; src.connect(g); }
  src.start();
  const lvl = l => gainOf(l) * D.opt.cap * (type === 'band' ? 2.5 : 0.35);
  g.gain.setTargetAtTime(lvl(level), now(), 0.05);
  return {
    f(x) { if (src.frequency) src.frequency.setTargetAtTime(x, now(), 0.02); fl.forEach(b => b.frequency.setTargetAtTime(x, now(), 0.02)); },
    level(l) { g.gain.setTargetAtTime(lvl(l), now(), 0.05); },
    stop() { g.gain.setTargetAtTime(0, now(), 0.05); setTimeout(() => { try { src.stop(); } catch { /* */ } out.disconnect(); }, 400); },
  };
}

// ---------- signály dechových cvičení ----------
function bell(f1, f2, at, d, v) {
  const t = now() + 0.02 + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + d * 0.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(lim); o.start(t); o.stop(t + d + 0.05);
}
const CUES = {
  in: [[392, 587, 0, 0.9]], in2: [[587, 698, 0, 0.5]], hold: [[523, 523, 0, 0.35], [523, 523, 0.4, 0.35]], out: [[587, 392, 0, 1.1]], hold2: [[392, 392, 0, 0.5]],
  tick: [[880, 880, 0, 0.12]], go: [[660, 660, 0, 0.15], [990, 990, 0.16, 0.5]], done: [[523, 523, 0, 0.3], [659, 659, 0.25, 0.3], [784, 784, 0.5, 0.9]],
};
export function cue(n) {
  if (!D.opt.cues || !ac || !CUES[n]) return; if (ac.state !== 'running') ac.resume();
  for (const [a, b, at, d] of CUES[n]) bell(a, b, at, d, 0.35 * gainOf(D.opt.cueVol) * D.opt.cap + 0.02);
}
let voice;
const pickVoice = () => { try { voice = speechSynthesis.getVoices().find(v => /^cs/i.test(v.lang)) || null; } catch { voice = null; } };
try { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); } catch { /* bez hlasu */ }
export const hasVoice = () => { pickVoice(); return !!voice; };
export function say(text) {
  if (!D.opt.voice || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'cs-CZ'; if (voice) u.voice = voice; u.rate = 0.9; u.volume = Math.min(1, D.opt.cueVol + 0.2); speechSynthesis.speak(u); } catch { /* bez hlasu */ }
}

// Doprovodný zvuk k dechovému cvičení (vlastní malá směs, nezávislá na hlavním přehrávači).
let amb = null;
export function ambient(on, k = D.opt.amb) {
  if (amb) { amb.stop(1.5); amb = null; }
  if (!on || k === 'off') return;
  session('playback'); keepAlive(true, 'Dechové cvičení');
  const spec = { noise: k === 'pink' ? 'pink' : 'off', nVol: 0.6, nat: k === 'pink' ? {} : { [k]: 0.7 }, ear: 'both', bal: 0, vol: D.opt.ambVol };
  amb = new Mix().start(spec, 2);
}
export const ambPause = p => { if (amb) amb.fade.gain.setTargetAtTime(p ? 0.0001 : 1, now(), 0.3); };

// ---------- test zvuku (Nastavení) ----------
export function diag() {
  const sa = navigator.audioSession;
  return `Zvukový engine: ${ac ? ({ running: 'běží', suspended: 'pozastavený', interrupted: 'přerušený', closed: 'zavřený' }[ac.state] || ac.state) : 'zatím nespuštěn'}`
    + ` · relace: ${sa ? sa.type : 'starší iOS'} · ${navigator.standalone || matchMedia('(display-mode: standalone)').matches ? 'z plochy' : 'v prohlížeči'}`;
}
export function testEngine() { unlock(); setTimeout(() => bell(660, 880, 0, 0.8, 0.25), 60); }
let tEl;
export function testElement() {
  try { tEl?.pause(); tEl = new Audio(wav(1, t => Math.sin(2 * Math.PI * 523 * t) * 0.25 * Math.min(1, t * 20, (1 - t) * 20))); tEl.setAttribute('playsinline', ''); return tEl.play(); } catch (e) { return Promise.reject(e); }
}
export function testNoise() {
  keepAlive(true, 'Test zvuku');
  const m = new Mix().start({ noise: 'pink', nVol: 0.8, nat: {}, ear: 'both', bal: 0, vol: 0.6 }, 0.3);
  setTimeout(() => m.stop(0.5), 3000);
}
