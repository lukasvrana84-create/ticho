// Detail dechového cvičení a jeho průběh s animovaným kruhem.
import { D, save, spare } from './store.js';
import { PROGRAMS, GROUPS, prog, phasesOf, lenOf, cycleSec, timeline, estSec, LABEL, SAY, COLOR } from './breath.js';
import { EV } from './content.js';
import { ic, esc, mmss, ask, toast, badge, nav, keepScreen, sheet, closeSheet } from './ui.js';
import * as S from './sound.js';

export const scene = (sky, h = 200) => `<svg class="scene" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="g${sky[0].slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
  <rect width="390" height="${h}" fill="url(#g${sky[0].slice(1)})"/><circle cx="292" cy="${h * 0.36}" r="${h * 0.16}" fill="#fff" opacity=".6"/>
  <path d="M0 ${h * .72} C80 ${h * .58} 140 ${h * .82} 220 ${h * .67} S350 ${h * .57} 390 ${h * .66} V${h} H0z" fill="#fff" opacity=".22"/>
  <path d="M0 ${h * .84} C90 ${h * .72} 170 ${h * .94} 260 ${h * .82} S360 ${h * .77} 390 ${h * .82} V${h} H0z" fill="#fff" opacity=".3"/></svg>`;

export const progCard = p => `<button class="pcard" data-go="breath" data-arg="${p.id}"><div class="art">${scene(p.sky, 90)}</div><b>${esc(p.name)}</b><span>${p.mode === 'wim' ? `${D.breath.rounds} kola` : `${lenOf(p)} min`}</span></button>`;

export function list() {
  return `<div class="pad"><h1>Dech</h1><p class="sub">Krátká cvičení s průvodcem. Klepnutím otevřete detail.</p>
    ${GROUPS.map(([g, t]) => `<h2>${t}</h2><div class="list">${PROGRAMS.filter(p => p.g === g).map(p => `<button class="lrow" data-go="breath" data-arg="${p.id}">
      <div class="thumb">${scene(p.sky, 60)}</div><div class="grow"><b>${esc(p.name)}</b><span>${esc(p.sum)}</span></div>${p.lock && !D.opt.wim ? ic('lock', 'mut') : ic('next', 'mut')}</button>`).join('')}</div>`).join('')}</div>`;
}

const step = (name, val, unit, lo, hi) => `<div class="card stepper"><button class="rb" data-step="${name}" data-d="-1" aria-label="Méně">${ic('minus')}</button>
  <div><small>${unit[0]}</small><b>${val} ${unit[1]}</b></div><button class="rb" data-step="${name}" data-d="1" aria-label="Více">${ic('plus')}</button></div>`;

export function detail(id) {
  const p = prog(id); if (!p) return '';
  const locked = p.lock && !D.opt.wim, fav = D.fav.includes('b:' + p.id);
  const ph = p.mode === 'wim' ? null : phasesOf(p), sum = k => ph?.filter(x => x[0] === k || (k === 'in' && x[0] === 'in2')).reduce((a, x) => a + x[1], 0) || 0;
  const outVia = ph?.find(x => x[0] === 'out')?.[2] === 'n' ? 'nose' : 'mouth';
  const n = ph ? Math.max(1, Math.round(lenOf(p) * 60 / cycleSec(p))) : 0;
  const cell = (i, v, t, dim) => `<div class="${dim ? 'dim' : ''}">${ic(i)}<b>${v}</b><small>${t}</small></div>`;
  const instr = p.mode === 'wim'
    ? cell('nose', D.breath.breaths + '×', 'hluboký dech') + cell('hold', 'stopky', 'zadržení') + cell('nose', '15 s', 'obnovovací') + cell('repeat', D.breath.rounds + '×', 'kola')
    : cell('nose', fmt(sum('in')) + ' s', 'nádech nosem') + cell('hold', fmt(sum('hold') + sum('hold2')) + ' s', 'zadržení', !sum('hold') && !sum('hold2')) + cell(outVia, fmt(sum('out')) + ' s', outVia === 'nose' ? 'výdech nosem' : 'výdech ústy') + cell('repeat', n + '×', 'opakuj');
  const len = p.mode === 'wim'
    ? step('rounds', D.breath.rounds, ['Počet kol', ''], 1, 4) + step('breaths', D.breath.breaths, ['Nádechů v kole', ''], 10, 40)
    : step('len', lenOf(p), ['Délka', 'min'], 1, 10);
  const own = p.custom ? `<h2>Rytmus</h2><div class="grid2">${[['in', 'Nádech'], ['hold', 'Zadržení'], ['out', 'Výdech'], ['hold2', 'Pauza po výdechu']].map(([k, t]) => step('c_' + k, D.breath.custom[k], [t, 's'], 0, 30)).join('')}</div>` : '';
  return `<div class="detail"><div class="hero">${scene(p.sky, 220)}
      <button class="rb float l" data-back aria-label="Zpět">${ic('back')}</button>
      <button class="rb float r${fav ? ' fav' : ''}" data-fav="b:${p.id}" aria-label="Oblíbené">${ic('star')}</button></div>
    <div class="pad"><h1>${esc(p.name)}</h1><p class="sub">${esc(p.sum)}</p>
    ${locked ? `<div class="card warn">${ic('alert')}<div><b>Program je vypnutý</b><p>${esc(p.safe)}</p><button class="btn ghost sm" data-unlock>Zapnout po poradě s lékařem</button></div></div>` : ''}
    <h2>Instrukce</h2><div class="instr">${instr}</div>
    ${own}${len}
    <h2>Popis</h2><div class="card text"><p>${esc(p.how)}</p>
      <div class="safe">${ic('alert')}<p>${esc(p.safe)}</p></div>
      <p class="ev">${badge(p.ev[0], EV[p.ev[0]])} ${esc(p.ev[1])}</p></div></div>
    <div class="bottombar"><button class="btn start" data-start="${p.id}" ${locked ? 'disabled' : ''}>Start</button></div></div>`;
}
const fmt = v => String(Math.round(v * 10) / 10).replace('.', ',');

export function bindDetail(root, id) {
  const p = prog(id);
  root.querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
    const k = b.dataset.step, d = +b.dataset.d;
    if (k === 'len') D.breath.len[p.id] = Math.max(1, Math.min(10, lenOf(p) + d));
    else if (k === 'rounds') D.breath.rounds = Math.max(1, Math.min(4, D.breath.rounds + d));
    else if (k === 'breaths') D.breath.breaths = Math.max(10, Math.min(40, D.breath.breaths + d * 5));
    else { const c = k.slice(2), lo = c === 'in' || c === 'out' ? 1 : 0; D.breath.custom[c] = Math.max(lo, Math.min(30, D.breath.custom[c] + d)); }
    save(); nav.refresh();
  });
  root.querySelector('[data-unlock]')?.addEventListener('click', async () => {
    if (await ask('Zapnout aktivační dech?', 'Rychlé dýchání a zadržování dechu mohou vyvolat závrať, mdlobu nebo poruchu srdečního rytmu. Zapněte ho jen tehdy, když jste ho probral s lékařem (u poruchy srdečního rytmu s kardiologem).', 'Probral jsem to, zapnout', 'Nechat vypnuté', true)) { D.opt.wim = true; save(); nav.refresh(); }
  });
  root.querySelector('[data-start]')?.addEventListener('click', () => run(p));
}

// ---------- průběh cvičení ----------
const MINS = 0.3;
let R = null;
export const running = () => !!R;

export function run(p, { min, amb } = {}) {
  S.unlock();
  const keepLen = D.breath.len[p.id]; if (min) D.breath.len[p.id] = min;
  const steps = timeline(p); if (min) { if (keepLen) D.breath.len[p.id] = keepLen; else delete D.breath.len[p.id]; }
  const el = document.getElementById('run');
  el.innerHTML = `<div class="ex">
    <div class="bar"><i></i></div>
    <div class="head"><button class="rb" data-x aria-label="Ukončit">${ic('x')}</button><div class="time">--:--</div><button class="rb" data-i aria-label="Informace">${ic('info')}</button></div>
    <div class="lungs"><div class="glow"></div><div class="outer"></div><div class="layers">${[1, .8, .62, .45].map((f, i) => `<div style="width:${f * 100}%;height:${f * 100}%;opacity:${.32 + i * .18}"></div>`).join('')}</div>
      <svg class="prep" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg><div class="num"></div></div>
    <div class="phase"><span class="pico"></span><span class="pname">Připrav se</span></div>
    <div class="hint">Klepnutím kamkoli pozastavíte</div>
    <button class="btn start breathe" hidden>Nadechnout</button></div>`;
  el.hidden = false; document.body.classList.add('running');
  const q = s => el.querySelector(s);
  const E = { bar: q('.bar i'), time: q('.time'), layers: q('.layers'), glow: q('.glow'), num: q('.num'), name: q('.pname'), icon: q('.pico'), hint: q('.hint'), prep: q('.prep'), btn: q('.breathe') };
  R = { p, steps, i: -1, t: 0, t0: 0, paused: false, last: performance.now(), longest: 0, rounds: 0, est: estSec(steps), done: 0, prep: 3, held: 0 };
  nav.busy.breath = true; keepScreen(D.opt.wake);
  const ak = amb === true && D.opt.amb === 'off' ? 'pink' : D.opt.amb;
  if (amb !== false && ak !== 'off') S.ambient(true, ak);
  setTimeout(() => S.cue('tick'), 50);

  const pause = v => { R.paused = v; E.hint.textContent = v ? 'Pozastaveno · klepnutím pokračujte' : 'Klepnutím kamkoli pozastavíte'; el.classList.toggle('paused', v); S.ambPause(v); if (v) try { speechSynthesis.cancel(); } catch { /* */ } };
  el.onclick = e => {
    if (e.target.closest('[data-x]')) return quit();
    if (e.target.closest('[data-i]')) { pause(true); return sheet(`<h3 class="sh-t">${esc(p.name)}</h3><p class="sh-p">${esc(p.how)}</p><div class="safe">${ic('alert')}<p>${esc(p.safe)}</p></div><button class="btn primary" data-close>Pokračovat</button>`); }
    if (e.target.closest('.breathe')) return nextStep();
    pause(!R.paused);
  };
  async function quit() {
    pause(true);
    if (await ask('Ukončit cvičení?', R.done > 30 ? 'Dosavadní čas se uloží do deníku.' : 'Cvičení zatím nebude uloženo.', 'Ukončit', 'Pokračovat')) finish(true); else pause(false);
  }
  function enter(i) {
    R.i = i; R.t = 0; const s = steps[i];
    if (!s) return finish();
    const c = COLOR[s.k]; E.layers.querySelectorAll('div').forEach(d => { d.style.background = c; }); E.glow.style.background = c;
    E.name.textContent = s.quick ? (s.k === 'in' ? 'Nádech' : 'Výdech') : LABEL[s.k];
    E.icon.innerHTML = s.via === 'n' ? ic('nose') : s.via === 'm' ? ic('mouth') : ic('hold');
    E.btn.hidden = s.k !== 'ret';
    if (s.quick) { if (s.k === 'in') S.cue('tick'); if (s.n === 1 && s.k === 'in') S.say('Dýchej zhluboka'); }
    else { S.cue(s.k === 'ret' ? 'hold2' : s.k === 'rin' ? 'in' : s.k); S.say(SAY[s.k]); }
  }
  function nextStep() {
    const s = steps[R.i];
    if (s && (s.k === 'hold' || s.k === 'hold2' || s.k === 'ret')) R.longest = Math.max(R.longest, s.d ? Math.min(R.t, s.d) : R.t);
    enter(R.i + 1);
  }
  const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
  function frame(now) {
    if (!R) return;
    const dt = Math.min(0.25, (now - R.last) / 1000); R.last = now;
    if (!R.paused && !document.getElementById('sheet').classList.contains('on')) {
      if (R.prep > 0) {
        const before = Math.ceil(R.prep); R.prep -= dt; const after = Math.ceil(R.prep);
        if (after !== before && after > 0) S.cue('tick');
        if (R.prep <= 0) { E.prep.style.display = 'none'; S.cue('go'); enter(0); }
      } else { R.t += dt; R.done += dt; const s = steps[R.i]; if (s.d !== null && R.t >= s.d) nextStep(); else if (s.k === 'ret' && R.t >= s.max) nextStep(); }
    }
    if (!R) return; // cvičení právě skončilo
    let scale = MINS, num = '', left = R.est - R.done;
    if (R.prep > 0) { num = Math.ceil(R.prep); E.prep.style.strokeDashoffset = 289 * (1 - R.prep / 3); E.time.textContent = mmss(R.est); }
    else if (R) {
      const s = steps[R.i]; if (!s) return;
      const f = s.d ? R.t / s.d : 0;
      scale = s.a + (s.b - s.a) * ease(f);
      if (s.k === 'hold' || s.k === 'hold2' || s.k === 'ret') scale *= 1 + 0.025 * Math.sin(R.t * 3);
      num = s.k === 'ret' ? mmss(R.t) : s.quick ? `${s.n}` : Math.max(1, Math.ceil(s.d - R.t));
      if (s.k === 'ret') left = R.est - R.done + Math.max(0, 60 - R.t); // odhad: zadržení počítáme za minutu
      E.time.textContent = mmss(Math.max(0, left));
      E.bar.style.width = Math.min(100, R.done / R.est * 100) + '%';
    }
    E.layers.style.transform = `scale(${scale})`; E.glow.style.transform = `scale(${0.55 + 0.55 * scale})`;
    if (E.num.textContent !== String(num)) E.num.textContent = num; E.num.classList.toggle('small', String(num).length > 2);
    requestAnimationFrame(frame);
  }
  E.prep.style.strokeDasharray = 289; requestAnimationFrame(frame);

  function finish(early) {
    if (!R) return;
    const r = R; R = null; nav.busy.breath = false; S.ambient(false); keepScreen(false); try { speechSynthesis.cancel(); } catch { /* */ }
    const sec = Math.round(r.done), end = early ? Math.max(0, r.i) : steps.length;
    let rounds = 0; for (let k = 0; k < end; k++) if (steps[k + 1]?.round !== steps[k].round) rounds = steps[k].round;
    if (!early) S.cue('done');
    const saved = sec >= 30;
    if (saved) { D.log.push({ t: Date.now() - sec * 1000, kind: 'breath', id: p.id, name: p.name, sec, x: Math.round(r.longest) }); save(); spare(); }
    el.innerHTML = `<div class="done"><div class="ok">${ic('check')}</div><h1>${early ? 'Cvičení ukončeno' : 'Hotovo'}</h1><p class="sub">${esc(p.name)}</p>
      <div class="stats"><div><b>${mmss(sec)}</b><span>délka</span></div><div><b>${rounds}</b><span>${p.mode === 'wim' ? 'kol' : 'dechů'}</span></div><div><b>${r.longest ? Math.round(r.longest) + ' s' : '–'}</b><span>nejdelší zadržení</span></div></div>
      <p class="sub">${saved ? 'Uloženo do deníku.' : 'Kratší než 30 s, neukládá se.'}</p>
      <button class="btn start" data-ok>Hotovo</button><button class="btn ghost" data-j>Zapsat, jak se cítím</button></div>`;
    el.onclick = e => { if (e.target.closest('[data-ok]')) close(); if (e.target.closest('[data-j]')) { close(); nav.go('journal'); } };
  }
  function close() { el.hidden = true; el.innerHTML = ''; document.body.classList.remove('running'); closeSheet(); nav.refresh(); }
}
export { PROGRAMS };
export const sos = () => run(prog('sigh'), { min: 2, amb: true });
export const favProg = id => prog(id);
export function toastLocked() { toast('Program je vypnutý kvůli bezpečnosti.'); }
