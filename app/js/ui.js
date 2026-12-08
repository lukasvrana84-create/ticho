// Společné prvky rozhraní.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const P = {
  home: '<path d="M4 11l8-7 8 7v9H4z"/>',
  wave: '<path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>',
  breath: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  nose: '<path d="M10.5 3.5c0 4.5-4 7-4 10.5a3 3 0 0 0 3 3"/><path d="M13.5 3.5c0 4.5 4 7 4 10.5a3 3 0 0 1-3 3"/><path d="M9.5 17c1 1.3 4 1.3 5 0"/><circle cx="9.6" cy="14.6" r=".9"/><circle cx="14.4" cy="14.6" r=".9"/>',
  mouth: '<path d="M4 12c3-3 5-3 8-1 3-2 5-2 8 1-3 4-13 4-16 0z"/><path d="M4 12h16"/>',
  hold: '<path d="M9 6v12M15 6v12"/>',
  repeat: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4h-4"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  heart: '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>',
  pulse: '<path d="M2 12h3l3-7 4 14 4-10 2 3h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  stream: '<path d="M3 8c3-2 6 2 9 0s6-2 9 0M3 13c3-2 6 2 9 0s6-2 9 0M3 18c3-2 6 2 9 0s6-2 9 0"/>',
  sea: '<path d="M2 16c2 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2"/><path d="M5 12c1-4 4-6 8-6 3 0 5 2 5 4-2-1-5 0-5 3"/>',
  leaf: '<path d="M5 19c0-9 6-15 15-15 0 9-6 15-15 15z"/><path d="M5 19l8-8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  phones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>',
  save: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
};
export const ic = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

export function toast(t, ms = 2600) {
  const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => { e.hidden = true; }, ms);
}

// Spodní panel (sheet): obsah, tlačítka. Vrací prvek, zavírá se klepnutím mimo.
export function sheet(html, onOpen) {
  const s = $('#sheet');
  s.innerHTML = `<div class="sheet-bg" data-close></div><div class="sheet-card" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  s.hidden = false; requestAnimationFrame(() => s.classList.add('on'));
  s.onclick = e => { if (e.target.closest('[data-close]')) closeSheet(); };
  onOpen?.(s.querySelector('.sheet-card'));
  return s.querySelector('.sheet-card');
}
let onClose = null;
export const sheetClosed = f => { onClose = f; };
export function closeSheet() {
  const s = $('#sheet'); if (s.hidden) return; s.classList.remove('on');
  const f = onClose; onClose = null; f?.();
  setTimeout(() => { if (!s.classList.contains('on')) { s.hidden = true; s.innerHTML = ''; } }, 250);
}
export function ask(title, text, yes = 'Ano', no = 'Zrušit', danger = false) {
  return new Promise(res => {
    let done = false;
    const fin = v => { if (done) return; done = true; res(v); closeSheet(); };
    sheetClosed(() => { if (!done) { done = true; res(false); } });
    const c = sheet(`<h3 class="sh-t">${esc(title)}</h3><p class="sh-p">${esc(text)}</p><div class="sh-b"><button class="btn ghost" data-no>${esc(no)}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-yes>${esc(yes)}</button></div>`);
    c.querySelector('[data-yes]').onclick = () => fin(true); c.querySelector('[data-no]').onclick = () => fin(false);
  });
}

// Posuvník 0–1 (nebo vlastní rozsah) s popiskem.
export const range = (name, val, { min = 0, max = 1, step = 0.01, label = '', right = '', dis = false } = {}) =>
  `<label class="rng${dis ? ' dis' : ''}"><span class="lbl"><span>${label}</span><b data-out="${name}">${right}</b></span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${val}" ${dis ? 'disabled' : ''}></label>`;
export const chips = (name, list, cur) => `<div class="chips" role="group">${list.map(([v, t]) => `<button class="chip${String(v) === String(cur) ? ' on' : ''}" data-chip="${name}" data-v="${esc(v)}">${t}</button>`).join('')}</div>`;
export const badge = (lvl, cls) => `<span class="badge ${cls}">Důkazy: ${esc(lvl)}</span>`;

export const mmss = s => { s = Math.max(0, Math.round(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
export const hm = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
export const dateCz = t => new Date(t).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' });

// Displej během cvičení a přehrávání nezhasíná (pokud to telefon dovolí).
let lock = null, want = false;
export async function keepScreen(on) {
  want = on;
  try {
    if (on && !lock && 'wakeLock' in navigator) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
    if (!on && lock) { await lock.release(); lock = null; }
  } catch { lock = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && want && !lock) keepScreen(true); });

// Navigace mezi obrazovkami (naplní ji app.js), aby se moduly nemusely navzájem importovat.
export const nav = { go() {}, back() {}, refresh() {}, busy: { breath: false } };
