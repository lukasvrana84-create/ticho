// Trvalá data. Jeden záznam v úložišti telefonu, předchozí funkční stav se drží jako záloha.
const KEY = 'ticho', SPARE = 'ticho-zaloha', BAD = 'ticho-poskozena';
export const VERSION = 1;

const num = (v, d = 0, lo = -1e15, hi = 1e15) => v !== null && v !== '' && v !== undefined && Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : d;
const str = (v, n = 80) => typeof v === 'string' ? v.slice(0, n) : '';
const arr = v => Array.isArray(v) ? v : [];
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const id = v => str(v, 40).replace(/[^\w:-]/g, '');
const pick = (v, list, d) => list.includes(v) ? v : d;
const opt0 = (v, lo, hi) => v === null || v === undefined || v === '' ? null : num(v, null, lo, hi);

export const NOISES = ['off', 'white', 'pink', 'brown', 'band'];
export const NATURE = ['rain', 'stream', 'sea', 'forest'];

export function cleanMix(m) {
  m = obj(m); const n = obj(m.nat);
  return {
    noise: pick(m.noise, NOISES, 'pink'), nVol: num(m.nVol, 0.6, 0, 1), notch: !!m.notch,
    nat: Object.fromEntries(NATURE.map(k => [k, num(n[k], 0, 0, 1)])),
    ear: pick(m.ear, ['both', 'R', 'L'], 'both'), bal: num(m.bal, 0, -1, 1), vol: num(m.vol, 0.3, 0, 1),
  };
}

// Starší formát se převádí po krocích: klíč = verze, ze které se odchází.
const STEPS = {};

export function clean(raw) {
  let d = obj(raw); d.v = num(d.v, 1);
  if (d.v > VERSION) throw Error('Záloha je z novější verze aplikace. Nejdřív aplikaci aktualizujte.');
  while (d.v < VERSION) d = STEPS[d.v](d);
  const o = obj(d.opt), t = obj(d.tin), b = obj(d.breath), c = obj(b.custom);
  return {
    v: VERSION,
    opt: {
      theme: pick(o.theme, ['auto', 'light', 'dark'], 'auto'),
      cues: o.cues !== false, voice: o.voice !== false, amb: pick(o.amb, ['off', 'pink', 'rain', 'sea', 'stream'], 'off'), ambVol: num(o.ambVol, 0.3, 0, 1),
      cueVol: num(o.cueVol, 0.6, 0, 1), cap: num(o.cap, 0.6, 0.1, 1), // strop hlasitosti celé aplikace
      goal: num(o.goal, 60, 10, 180), wim: !!o.wim, wake: o.wake !== false, name: str(o.name, 30),
      fade: num(o.fade, 10, 1, 30), rVol: num(o.rVol, 0.35, 0, 1),
    },
    tin: {
      f: opt0(t.f, 100, 16000), type: pick(t.type, ['tone', 'band'], 'tone'), ear: pick(t.ear, ['L', 'R'], 'L'),
      hist: arr(t.hist).map(h => ({ t: num(h.t), f: num(h.f, 0, 100, 16000), type: pick(h.type, ['tone', 'band'], 'tone'), ear: pick(h.ear, ['L', 'R'], 'L') })).filter(h => h.t).slice(-30),
    },
    mix: cleanMix(d.mix),
    mixes: arr(d.mixes).map(x => ({ id: id(x.id), name: str(x.name, 30), mix: cleanMix(x.mix) })).filter(x => x.id && x.name).slice(0, 20),
    fav: [...new Set(arr(d.fav).map(id).filter(Boolean))].slice(0, 12),
    breath: {
      len: Object.fromEntries(Object.entries(obj(b.len)).map(([k, v]) => [id(k), num(v, 3, 1, 10)])),
      custom: { in: num(c.in, 4, 1, 20), hold: num(c.hold, 0, 0, 30), out: num(c.out, 6, 1, 30), hold2: num(c.hold2, 0, 0, 30) },
      rounds: num(b.rounds, 3, 1, 4), breaths: num(b.breaths, 30, 10, 40),
    },
    sleep: { min: num(obj(d.sleep).min, 45, 0, 600), snd: id(obj(d.sleep).snd) || 'rainbrown', vol: num(obj(d.sleep).vol, 0.3, 0, 1) },
    log: arr(d.log).map(l => ({ t: num(l.t), kind: pick(l.kind, ['sound', 'breath', 'sleep', 'relax'], 'sound'), id: id(l.id), name: str(l.name, 50), sec: num(l.sec, 0, 0, 86400), x: num(l.x, 0, 0, 1e6) }))
      .filter(l => l.t && l.sec > 0).slice(-5000),
    days: Object.fromEntries(Object.entries(obj(d.days)).filter(([k]) => /^\d{4}-\d\d-\d\d$/.test(k)).map(([k, v]) => {
      v = obj(v); const s = n => opt0(v[n], 0, 10);
      return [k, { loud: s('loud'), annoy: s('annoy'), sleep: s('sleep'), stress: s('stress'), hours: opt0(v.hours, 0, 16), note: str(v.note, 500) }];
    })),
    run: d.run && obj(d.run).t0 ? { kind: str(d.run.kind, 10), id: id(d.run.id), name: str(d.run.name, 50), t0: num(d.run.t0), last: num(d.run.last) } : null,
  };
}

let fail = null;
export const onFail = f => { fail = f; };
const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
function load() {
  const raw = read(KEY);
  if (raw) {
    try { const d = clean(JSON.parse(raw)); try { localStorage.setItem(SPARE, raw); } catch { /* záloha navíc */ } return d; } catch {
      try { localStorage.setItem(BAD, raw); } catch { /* bez místa */ }
      try { return clean(JSON.parse(read(SPARE))); } catch { /* pokračuje se od nuly, poškozená data zůstávají uložená */ }
    }
  }
  return clean({ v: VERSION });
}
export const D = load();
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(D)); fail?.(null); return true; } catch (e) {
    fail?.(e.name === 'QuotaExceededError' ? 'Úložiště telefonu je plné. Uvolněte místo, nebo si v nastavení uložte zálohu.' : 'Data nejde uložit. Nejste v anonymním okně?'); return false;
  }
}
export const spare = () => { try { localStorage.setItem(SPARE, JSON.stringify(D)); } catch { /* záloha navíc */ } };
export function restore(text) {
  let raw; try { raw = JSON.parse(text); } catch { throw Error('Soubor není záloha aplikace Ticho.'); }
  if (!obj(raw).v || raw.app !== 'ticho') throw Error('Soubor není záloha aplikace Ticho.');
  Object.assign(D, clean(raw), { run: null }); save();
}
export const dump = () => JSON.stringify({ app: 'ticho', ...D, run: null });

// Datum v místním čase (ne UTC).
export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const today = () => (D.days[dayKey()] ||= { loud: null, annoy: null, sleep: null, stress: null, hours: null, note: '' });

// Rozběhnutá činnost se průběžně zapisuje, aby po zavření aplikace nezmizel čas.
export function runStart(kind, idv, name) { D.run = { kind, id: idv, name, t0: Date.now(), last: Date.now() }; save(); }
export function runBeat() { if (D.run) { D.run.last = Date.now(); save(); } }
export function runEnd(x = 0, end = Date.now()) {
  const r = D.run; if (!r) return null; D.run = null;
  const sec = Math.round((end - r.t0) / 1000);
  let l = null;
  if (sec >= 20) { l = { t: r.t0, kind: r.kind, id: r.id, name: r.name, sec, x }; D.log.push(l); }
  save(); spare(); return l;
}
// Po nečekaném zavření se započítá čas do posledního zápisu.
export function recover() { if (D.run) runEnd(0, D.run.last); }

export const daySec = (k, kinds = ['sound', 'sleep', 'relax']) => D.log.filter(l => kinds.includes(l.kind) && dayKey(l.t) === k).reduce((a, l) => a + l.sec, 0);
export const dayCount = (k, kinds = ['sound']) => D.log.filter(l => kinds.includes(l.kind) && dayKey(l.t) === k && l.sec >= 300).length;
