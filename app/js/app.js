// Obrazovky a navigace.
import { D, save, spare, onFail, dump, restore, today, dayKey, runStart, runBeat, runEnd, recover, daySec, dayCount, NATURE } from './store.js';
import * as S from './sound.js';
import { $, esc, ic, toast, sheet, closeSheet, ask, range, chips, badge, mmss, hm, dateCz, nav, keepScreen } from './ui.js';
import { list as breathList, detail as breathDetail, bindDetail, progCard, scene, sos, running, PROGRAMS } from './breathui.js';
import { EV, WARN, METHODS, MIXING, SOLF, BEATS, BIN_NOTE, LINKS } from './content.js';
import * as PWA from './pwa.js';

recover();
onFail(m => m && toast(m, 5000));

// ---------- vzhled ----------
const mq = matchMedia('(prefers-color-scheme: dark)');
function theme() {
  const dark = D.opt.theme === 'dark' || (D.opt.theme === 'auto' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#17131F' : '#F8EEF5';
}
mq.addEventListener?.('change', theme); theme();

// ---------- navigace ----------
const TABS = [['home', 'Domů', 'home'], ['sound', 'Zvuk', 'wave'], ['breaths', 'Dech', 'breath'], ['sleep', 'Spánek', 'moon'], ['journal', 'Deník', 'chart']];
let stack = [{ n: 'home' }];
const cur = () => stack.at(-1);
nav.go = (n, arg) => { if (TABS.some(t => t[0] === n)) stack = [{ n, arg }]; else stack.push({ n, arg }); render(true); };
nav.back = () => { if (stack.length > 1) stack.pop(); render(true); };
nav.refresh = () => render(false);
const view = $('#view'), tabs = $('#tabs');

function render(top) {
  stopProbe();
  const { n, arg } = cur(), y = view.scrollTop;
  view.innerHTML = (SCREENS[n] || SCREENS.home)(arg);
  view.dataset.screen = n;
  const tab = TABS.find(t => t[0] === n) || TABS.find(t => t[0] === stack[0].n);
  tabs.innerHTML = TABS.map(([k, t, i]) => `<button class="tab${tab?.[0] === k ? ' on' : ''}" data-go="${k}">${ic(i)}<span>${t}</span></button>`).join('');
  document.body.classList.toggle('sub', !TABS.some(t => t[0] === n));
  BIND[n]?.(view, arg);
  view.scrollTop = top ? 0 : y;
  tick();
}

// Společné ovládání: přechody, oblíbené, čipy.
// iPhone povolí zvuk jen při skutečném klepnutí (touchend/click), proto odemykáme při všech.
for (const ev of ['pointerdown', 'touchend', 'click']) document.addEventListener(ev, () => S.unlock(), { capture: true, passive: true });
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); return nav.go(g.dataset.go, g.dataset.arg); }
  if (e.target.closest('[data-back]')) return nav.back();
  const f = e.target.closest('[data-fav]');
  if (f) { const k = f.dataset.fav, i = D.fav.indexOf(k); if (i >= 0) D.fav.splice(i, 1); else D.fav.unshift(k); save(); toast(i >= 0 ? 'Odebráno z oblíbených' : 'Přidáno do oblíbených'); return nav.refresh(); }
});

// ---------- přehrávání (terapie, relaxace, spánek) ----------
let beat = null;
function startPlay(spec, tag, min, fade) {
  if (D.run) runEnd();
  S.play(spec, tag, min, fade); runStart(tag.kind, tag.id, tag.name);
  clearInterval(beat); beat = setInterval(() => { if (S.P.mix) runBeat(); }, 30000);
  keepScreen(false); tick();
}
function stopPlay(end) {
  if (!S.P.mix && !D.run) return;
  const at = end || Date.now(); S.stopMain(); clearInterval(beat);
  const l = runEnd(0, at); if (l) toast(`Uloženo: ${l.name}, ${hm(l.sec)}`);
  nav.refresh();
}
S.setRemote(a => { if (a !== 'play') stopPlay(); });
// Kontrola konce časovače (i po návratu ze zamčeného telefonu).
function tick() {
  if (S.P.end && Date.now() >= S.P.end) return stopPlay(S.P.end);
  document.querySelectorAll('[data-live]').forEach(e => { e.textContent = liveText(e.dataset.live); });
}
setInterval(tick, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); if (S.P.mix) runBeat(); } });
const playingKind = k => S.P.mix && S.P.tag?.kind === k;
function liveText(k) {
  if (!S.P.mix) return '';
  const el = Math.round((Date.now() - (D.run?.t0 || Date.now())) / 1000);
  if (k === 'left') return S.P.end ? mmss((S.P.end - Date.now()) / 1000) : mmss(el);
  return S.P.end ? `zbývá ${mmss((S.P.end - Date.now()) / 1000)}` : `hraje ${mmss(el)}`;
}

// ---------- DOMŮ ----------
const greet = () => { const h = new Date().getHours(); return h < 10 ? 'Dobré ráno' : h < 18 ? 'Dobrý den' : 'Dobrý večer'; };
function favCards() {
  const keys = D.fav.length ? D.fav : ['b:res', 'b:sigh', 'b:x46'];
  return keys.map(k => {
    const [t, id] = k.split(':');
    if (t === 'b') { const p = PROGRAMS.find(x => x.id === id); return p ? progCard(p) : ''; }
    if (t === 'm') { const m = D.mixes.find(x => x.id === id); return m ? `<button class="pcard" data-mix="${m.id}"><div class="art pink">${ic('wave')}</div><b>${esc(m.name)}</b><span>zvuková směs</span></button>` : ''; }
    if (t === 'r') { const r = [...SOLF, ...BEATS].find(x => x.id === id); return r ? `<button class="pcard" data-go="sound" data-arg="relax"><div class="art blue">${ic('note')}</div><b>${esc(r.n)}</b><span>relaxace</span></button>` : ''; }
    return '';
  }).join('');
}
function streak() {
  let n = 0; const d = new Date();
  if (daySec(dayKey(d)) / 60 < D.opt.goal) d.setDate(d.getDate() - 1);
  while (daySec(dayKey(d)) / 60 >= D.opt.goal) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const SCREENS = {};
const BIND = {};
SCREENS.home = () => {
  const min = Math.round(daySec(dayKey()) / 60), goal = D.opt.goal, pct = Math.min(1, min / goal), cnt = dayCount(dayKey(), ['sound', 'sleep']), t = today(), st = streak();
  return `<div class="pad">
    <div class="top"><div><p class="sub">${new Date().toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${greet()}</h1></div>
      <button class="rb" data-go="settings" aria-label="Nastavení">${ic('gear')}</button></div>
    <button class="sos" data-sos><div class="circ">${ic('heart')}</div><div class="grow"><b>SOS zklidnění</b><span>2 min · povzdech + tichý šum</span></div>${ic('next')}</button>
    ${S.P.mix ? `<div class="card now">${ic('wave', 'acc')}<div class="grow"><b>${esc(S.P.tag.name)}</b><span data-live="txt">${liveText('txt')}</span></div><button class="rb" data-stop aria-label="Zastavit">${ic('stop')}</button></div>` : ''}
    <h2>Dnešní zvuková terapie</h2>
    <button class="card prog" data-go="sound"><div class="ring" style="--p:${pct}"><span>${min}<small>min</small></span></div>
      <div class="grow"><b>${goal >= 60 ? '2× ' + goal / 2 : goal} min denně</b><span>${pct >= 1 ? 'Splněno, výborně.' : `Hotovo ${cnt} ${cnt === 1 ? 'blok' : cnt >= 2 && cnt <= 4 ? 'bloky' : 'bloků'} · zbývá ${goal - min} min`}${st ? ` · ${st} ${st === 1 ? 'den' : st < 5 ? 'dny' : 'dní'} v řadě` : ''}</span></div>
      <span class="badge g">${pct >= 1 ? 'Hotovo' : 'Pokračovat'}</span></button>
    <h2>Oblíbené</h2><div class="hscroll">${favCards()}</div>
    <h2>Jak je dnes?</h2><div class="card">${range('annoy', t.annoy ?? 0, { min: 0, max: 10, step: 1, label: 'Obtěžování tinnitem', right: t.annoy == null ? '–' : t.annoy + ' / 10' })}
      <button class="link" data-go="journal">Celý deník ${ic('next')}</button></div>
    <h2>Poradna</h2>
    <button class="card lrow" data-go="info"><div class="circ soft">${ic('book')}</div><div class="grow"><b>Co na tinnitus opravdu funguje</b><span>Metody a síla důkazů, bod mísení</span></div>${ic('next', 'mut')}</button>
    <button class="card lrow" data-go="info" data-arg="warn"><div class="circ warnc">${ic('alert')}</div><div class="grow"><b>Kdy hned k lékaři</b><span>Varovné příznaky</span></div>${ic('next', 'mut')}</button>
  </div>`;
};
BIND.home = v => {
  v.querySelector('[data-sos]').onclick = () => { S.unlock(); sos(); };
  v.querySelector('[data-stop]')?.addEventListener('click', () => stopPlay());
  v.querySelectorAll('[data-mix]').forEach(b => b.onclick = () => { const m = D.mixes.find(x => x.id === b.dataset.mix); if (!m) return; Object.assign(D.mix, structuredClone(m.mix)); save(); startPlay(specMix(), { kind: 'sound', id: 'mix', name: m.name }, soundMin); nav.go('sound'); });
  const r = v.querySelector('[name=annoy]'); r.oninput = () => { today().annoy = +r.value; save(); v.querySelector('[data-out=annoy]').textContent = r.value + ' / 10'; };
};

// ---------- ZVUK ----------
let soundTab = 'tin', soundMin = 30;
const specMix = () => ({ ...D.mix, f: D.tin.f });
const NOISE_T = [['off', 'Bez šumu'], ['white', 'Bílý'], ['pink', 'Růžový'], ['brown', 'Hnědý'], ['band', 'Úzkopásmový']];
const NAT_T = { rain: ['Déšť', 'drop'], stream: ['Potok', 'stream'], sea: ['Moře', 'sea'], forest: ['Les', 'leaf'] };
const fHz = f => f >= 1000 ? (Math.round(f / 100) / 10).toString().replace('.', ',') + ' kHz' : Math.round(f) + ' Hz';

SCREENS.sound = arg => {
  if (arg === 'relax') soundTab = 'relax';
  const seg = `<div class="seg"><button class="${soundTab === 'tin' ? 'on' : ''}" data-tab="tin">Tinnitus</button><button class="${soundTab === 'relax' ? 'on' : ''}" data-tab="relax">Relaxace</button></div>`;
  return `<div class="pad"><h1>Zvuk</h1>${seg}${soundTab === 'tin' ? tinHtml() : relaxHtml()}</div>${soundBar()}`;
};
function tinHtml() {
  const m = D.mix, f = D.tin.f;
  return `<button class="card lrow" data-go="pitch">${ic('pulse', 'acc big')}<div class="grow"><b>Frekvence tinnitu</b><span>${f ? `${fHz(f)} · změřeno ${dateCz(D.tin.hist.at(-1)?.t || Date.now())}` : 'Zatím neurčena · test asi 5 minut'}</span></div><span class="badge">${f ? 'Znovu' : 'Najít'}</span></button>
    <h2>Šum</h2>${chips('noise', NOISE_T.map(([v, t]) => [v, v === 'band' && !f ? t + ' 🔒' : t]), m.noise)}
    ${m.noise === 'band' && !f ? '<p class="hint">Úzkopásmový šum potřebuje změřenou frekvenci tinnitu.</p>' : ''}
    ${m.noise !== 'off' ? `<div class="card">${range('nVol', m.nVol, { label: 'Hlasitost šumu' })}
      <label class="sw${m.noise === 'band' || m.noise === 'brown' || !f ? ' dis' : ''}"><span><b>Vyříznout pásmo tinnitu</b><small>Režim „notched“, ${f ? '1 oktáva kolem ' + fHz(f) : 'nejdřív změřte frekvenci'}</small></span>
      <input type="checkbox" name="notch" ${m.notch ? 'checked' : ''} ${m.noise === 'band' || m.noise === 'brown' || !f ? 'disabled' : ''}><i></i></label>
      ${m.notch ? `<p class="ev">${badge('slabé', 'o')} Větší studie přínos notched zvuku nepotvrdily. Pokud vám vyhovuje, neuškodí.</p>` : ''}</div>` : ''}
    <h2>Příroda</h2><div class="card">${NATURE.map(k => `<div class="natrow">${ic(NAT_T[k][1], 'acc')}${range('nat_' + k, m.nat[k], { label: NAT_T[k][0] })}</div>`).join('')}</div>
    <h2>Uši a hlasitost</h2><div class="card">${chips('ear', [['both', 'Obě uši'], ['R', 'Jen pravé'], ['L', 'Jen levé']], m.ear)}
      ${m.ear === 'both' ? range('bal', m.bal, { min: -1, max: 1, step: 0.05, label: 'Vyvážení', right: balTxt(m.bal) }) : ''}
      ${range('vol', m.vol, { label: 'Celková hlasitost', right: Math.round(m.vol * 100) + ' %' })}
      <p class="hint">${esc(MIXING)}</p><p class="hint">Pravé ucho se podle ztráty sluchu nezesiluje samo. Vyvážení nastavte podle sebe.</p></div>
    <h2>Délka</h2>${chips('smin', [[15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '60 min'], [0, 'Bez konce']], soundMin)}
    <div class="row gap"><button class="btn ghost sm" data-savemix>${ic('star')} Uložit směs</button></div>
    ${D.mixes.length ? `<h2>Uložené směsi</h2><div class="list">${D.mixes.map(x => `<div class="lrow"><button class="grow txt" data-load="${x.id}"><b>${esc(x.name)}</b></button><button class="rb sm" data-del="${x.id}" aria-label="Smazat">${ic('trash')}</button></div>`).join('')}</div>` : ''}
    <p class="ev">${badge('slabé až střední', 'o')} Zvuková terapie pomáhá hlavně s poradenstvím a pravidelně (např. 2× 30 min denně, měsíce). Tinnitus neodstraní, usnadní zvykání.</p>`;
}
const balTxt = b => Math.abs(b) < 0.03 ? 'vyváženě' : b > 0 ? `víc vpravo ${Math.round(b * 100)} %` : `víc vlevo ${Math.round(-b * 100)} %`;
let relaxMin = 20;
function relaxHtml() {
  const on = id => playingKind('relax') && S.P.tag.id === id;
  const row = (id, title, t, star = true) => `<div class="lrow card"><button class="rb play${on(id) ? ' on' : ''}" data-relax="${id}" aria-label="Přehrát">${ic(on(id) ? 'stop' : 'play')}</button>
    <div class="grow"><b>${title}</b><span>${t}</span></div>${star ? `<button class="rb sm${D.fav.includes('r:' + id) ? ' fav' : ''}" data-fav="r:${id}" aria-label="Oblíbené">${ic('star')}</button>` : ''}</div>`;
  return `<div class="card note">${ic('info', 'acc')}<p>Tóny a rytmy jsou na <b>relaxaci, ne na léčbu</b> tinnitu. Odborné důkazy pro jejich účinek chybí, mnoha lidem jsou ale příjemné.</p></div>
    <h2>Solfeggio a ladění</h2><div class="list">${SOLF.map(x => row(x.id, x.n, x.t)).join('')}</div>
    <h2>Binaurální rytmy ${ic('phones', 'mut')}</h2><p class="hint">${esc(BIN_NOTE)}</p><div class="list">${BEATS.map(x => row('b_' + x.id, x.n, x.t + ' Jen se sluchátky.')).join('')}</div>
    <h2>Izochronní tóny</h2><p class="hint">Alternativa bez sluchátek, funguje i jedním uchem.</p><div class="list">${BEATS.map(x => row('i_' + x.id, x.n.replace(' ', ' izochronní '), x.t, false)).join('')}</div>
    <div class="card">${range('rvol', D.opt.rVol, { label: 'Hlasitost', right: Math.round(D.opt.rVol * 100) + ' %' })}${range('bal', D.mix.bal, { min: -1, max: 1, step: 0.05, label: 'Vyvážení uší', right: balTxt(D.mix.bal) })}</div>
    <h2>Délka</h2>${chips('rmin', [[10, '10 min'], [20, '20 min'], [30, '30 min'], [60, '60 min']], relaxMin)}`;
}
function relaxSpec(id) {
  const base = { noise: 'off', nVol: 0, nat: {}, ear: 'both', bal: D.mix.bal, vol: D.opt.rVol };
  if (id.startsWith('b_') || id.startsWith('i_')) { const b = BEATS.find(x => x.id === id.slice(2)); return { spec: { ...base, tone: { kind: id[0] === 'b' ? 'bin' : 'iso', f: b.f, beat: b.beat, vol: 0.7 } }, name: (id[0] === 'b' ? 'Binaurální ' : 'Izochronní ') + b.n }; }
  const s = SOLF.find(x => x.id === id); return { spec: { ...base, tone: { kind: 'solf', f: s.f, vol: 0.7 } }, name: 'Tón ' + s.n };
}
function soundBar() {
  if (soundTab === 'relax') return '';
  const on = playingKind('sound');
  return `<div class="bottombar"><button class="btn ${on ? 'stopb' : 'start'}" data-play>${on ? ic('stop') + ' Zastavit · <span data-live="left">' + liveText('left') + '</span>' : ic('play') + ' Přehrát' + (soundMin ? ` · ${soundMin} min` : '')}</button></div>`;
}
BIND.sound = v => {
  v.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { soundTab = b.dataset.tab; nav.refresh(); });
  const live = () => { if (playingKind('sound')) S.P.mix.set(specMix()); if (playingKind('relax')) S.P.mix.set({ ...S.P.mix.spec, bal: D.mix.bal, vol: D.opt.rVol }); };
  v.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => {
    const k = b.dataset.chip, val = b.dataset.v;
    if (k === 'noise') { if (val === 'band' && !D.tin.f) return toast('Nejdřív změřte frekvenci tinnitu.'); D.mix.noise = val; if (val === 'band' || val === 'brown') D.mix.notch = false; }
    if (k === 'ear') D.mix.ear = val;
    if (k === 'smin') { soundMin = +val; if (playingKind('sound')) { S.setTimer(soundMin, 1); toast(soundMin ? `Skončí za ${soundMin} min` : 'Hraje bez konce'); } }
    if (k === 'rmin') { relaxMin = +val; if (playingKind('relax')) S.setTimer(relaxMin, 1); }
    save(); live(); nav.refresh();
  });
  v.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => {
    const n = r.name, x = +r.value, out = v.querySelector(`[data-out="${n}"]`);
    if (n.startsWith('nat_')) D.mix.nat[n.slice(4)] = x; else if (n === 'rvol') D.opt.rVol = x; else D.mix[n] = x;
    if (out) out.textContent = n === 'bal' ? balTxt(x) : n === 'vol' || n === 'rvol' ? Math.round(x * 100) + ' %' : '';
    live(); save();
  });
  v.querySelector('[name=notch]')?.addEventListener('change', e => { D.mix.notch = e.target.checked; save(); live(); nav.refresh(); });
  v.querySelector('[data-play]')?.addEventListener('click', () => {
    if (playingKind('sound')) return stopPlay();
    const m = D.mix; if (m.noise === 'off' && !NATURE.some(k => m.nat[k] > 0)) return toast('Zapněte šum nebo přírodní zvuk.');
    startPlay(specMix(), { kind: 'sound', id: 'mix', name: 'Zvuková terapie' }, soundMin, 1); nav.refresh();
  });
  v.querySelectorAll('[data-relax]').forEach(b => b.onclick = () => {
    const id = b.dataset.relax; if (playingKind('relax') && S.P.tag.id === id) return stopPlay();
    const { spec, name } = relaxSpec(id); startPlay(spec, { kind: 'relax', id, name }, relaxMin, 1); nav.refresh();
  });
  v.querySelector('[data-savemix]')?.addEventListener('click', () => {
    const c = sheet(`<h3 class="sh-t">Uložit směs</h3><input class="inp" maxlength="30" placeholder="Název, např. Večerní déšť" value=""><div class="sh-b"><button class="btn ghost" data-close>Zrušit</button><button class="btn primary" data-ok>Uložit</button></div>`);
    const i = c.querySelector('input'); setTimeout(() => i.focus(), 300);
    c.querySelector('[data-ok]').onclick = () => { const name = i.value.trim() || 'Moje směs', id = 'm' + Date.now().toString(36); D.mixes.unshift({ id, name, mix: structuredClone(D.mix) }); D.fav.unshift('m:' + id); save(); closeSheet(); toast('Směs uložena do oblíbených'); nav.refresh(); };
  });
  v.querySelectorAll('[data-load]').forEach(b => b.onclick = () => { const m = D.mixes.find(x => x.id === b.dataset.load); Object.assign(D.mix, structuredClone(m.mix)); save(); live(); toast('Načteno: ' + m.name); nav.refresh(); });
  v.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { const m = D.mixes.find(x => x.id === b.dataset.del); if (await ask('Smazat směs?', m.name, 'Smazat', 'Zrušit', true)) { D.mixes = D.mixes.filter(x => x !== m); D.fav = D.fav.filter(k => k !== 'm:' + m.id); save(); nav.refresh(); } });
};

// ---------- TEST FREKVENCE ----------
const T = { step: 0, ear: 'L', type: 'tone', f: 4000, level: 0.25, pr: null, pick: null };
const fToX = f => Math.round(Math.log(f / 200) / Math.log(12000 / 200) * 1000), xToF = x => 200 * (12000 / 200) ** (x / 1000);
function stopProbe() { if (T.pr) { T.pr.stop(); T.pr = null; } }
function probe(f) { if (T.pr) T.pr.f(f); else T.pr = S.probe(f, T.type, T.ear, T.level); }
SCREENS.pitch = () => {
  const head = `<div class="top"><button class="rb" data-back aria-label="Zpět">${ic('back')}</button><h1 class="h-sm">Frekvence tinnitu</h1><span></span></div><div class="dots">${[0, 1, 2, 3].map(i => `<i class="${i <= T.step ? 'on' : ''}"></i>`).join('')}</div>`;
  if (T.step === 0) return `<div class="pad">${head}
    <div class="card text"><p>Hledáme tón, který se vašemu tinnitu nejvíc podobá. Výsledek se použije pro úzkopásmový šum a režim notched.</p>
    <div class="safe">${ic('alert')}<p>Začínáme velmi potichu. Hlasitost zvyšujte jen tak, abyste tón zřetelně slyšel. Nikdy nehrajte hlasitě. Použijte sluchátka v tiché místnosti.</p></div></div>
    <h2>Do kterého ucha hrát</h2>${chips('tear', [['L', 'Levé (opačné)'], ['R', 'Pravé']], T.ear)}
    <p class="hint">U tinnitu na jednom uchu se tón obvykle porovnává v opačném, lépe slyšícím uchu. Zkreslení ze ztráty sluchu tak výsledek tolik neovlivní.</p>
    <h2>Čemu se tinnitus podobá</h2>${chips('ttype', [['tone', 'Čistý tón (pískání)'], ['band', 'Úzký šum (syčení)']], T.type)}
    <p class="hint">Pokud tinnitus pulzuje s tepem, tato složka se měřit nedá. Test se týká jen tónové nebo šumové složky.</p></div>
    <div class="bottombar"><button class="btn start" data-tnext>Začít</button></div>`;
  if (T.step === 1) return `<div class="pad">${head}<h2>Najděte nejpodobnější výšku</h2>
    <div class="card center"><div class="bigf">${fHz(T.f)}</div>
      <input type="range" name="tf" min="0" max="1000" step="1" value="${fToX(T.f)}" class="wide">
      <div class="lbl"><span>200 Hz</span><span>12 kHz</span></div>
      <div class="row gap center"><button class="btn ghost sm" data-fine="-1">${ic('minus')} níž</button><button class="rb play big${T.pr ? ' on' : ''}" data-tplay aria-label="Přehrát">${ic(T.pr ? 'stop' : 'play')}</button><button class="btn ghost sm" data-fine="1">výš ${ic('plus')}</button></div></div>
    <div class="card">${range('tlvl', T.level, { label: 'Hlasitost testu', right: Math.round(T.level * 100) + ' %' })}<p class="hint">Jen tak hlasitě, abyste tón dobře slyšel. Pravidlo: nikdy hlasitěji než váš tinnitus.</p></div></div>
    <div class="bottombar"><button class="btn start" data-tnext>Dál: kontrola oktávy</button></div>`;
  if (T.step === 2) {
    const opts = [[T.f / 2, 'O oktávu níž'], [T.f, 'Vybraný tón'], [T.f * 2, 'O oktávu výš']].filter(([f]) => f >= 125 && f <= 16000);
    return `<div class="pad">${head}<h2>Kontrola oktávy</h2><p class="sub">Tóny vzdálené o oktávu se snadno spletou. Přehrajte všechny a vyberte ten, který se tinnitu podobá nejvíc.</p>
      <div class="list">${opts.map(([f, t]) => `<div class="lrow card${T.pick === f ? ' sel' : ''}"><button class="rb play" data-oct="${f}" aria-label="Přehrát">${ic('play')}</button><div class="grow"><b>${fHz(f)}</b><span>${t}</span></div><button class="btn ${T.pick === f ? 'primary' : 'ghost'} sm" data-pick="${f}">${T.pick === f ? 'Vybráno' : 'Vybrat'}</button></div>`).join('')}</div></div>
      <div class="bottombar"><button class="btn start" data-tsave ${T.pick ? '' : 'disabled'}>Uložit výsledek</button></div>`;
  }
  const h = D.tin.hist, last = h.slice(-3).map(x => x.f).sort((a, b) => a - b), med = last[Math.floor(last.length / 2)];
  return `<div class="pad">${head}<div class="card center"><div class="ok">${ic('check')}</div><div class="bigf">${fHz(D.tin.f)}</div><p class="sub">Uloženo jako frekvence vašeho tinnitu.</p></div>
    <div class="card text"><p>Výsledky takových měření bývají den ode dne odlišné, často až o oktávu. Test proto zopakujte ve třech různých dnech. Aplikace pak použije střední hodnotu.</p>
    ${h.length > 1 ? `<p><b>Posledních ${last.length} měření:</b> ${h.slice(-3).map(x => fHz(x.f)).join(', ')}. Střední hodnota: <b>${fHz(med)}</b>.</p>` : ''}</div>
    ${h.length >= 3 && Math.abs(Math.log2(med / D.tin.f)) > 0.2 ? `<button class="btn ghost" data-usemed="${med}">Použít střední hodnotu ${fHz(med)}</button>` : ''}</div>
    <div class="bottombar"><button class="btn start" data-go="sound">Hotovo</button></div>`;
};
BIND.pitch = v => {
  v.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => { if (b.dataset.chip === 'tear') T.ear = b.dataset.v; else T.type = b.dataset.v; nav.refresh(); });
  v.querySelector('[data-tnext]')?.addEventListener('click', () => { stopProbe(); if (T.step === 0 && D.tin.f) T.f = D.tin.f; T.step++; T.pick = null; nav.refresh(); });
  const f = v.querySelector('[name=tf]');
  if (f) f.oninput = () => { T.f = Math.round(xToF(+f.value)); v.querySelector('.bigf').textContent = fHz(T.f); if (T.pr) T.pr.f(T.f); };
  v.querySelectorAll('[data-fine]').forEach(b => b.onclick = () => { T.f = Math.round(Math.min(12000, Math.max(200, T.f * 2 ** (+b.dataset.fine / 12)))); f.value = fToX(T.f); v.querySelector('.bigf').textContent = fHz(T.f); if (T.pr) T.pr.f(T.f); });
  v.querySelector('[data-tplay]')?.addEventListener('click', e => { if (T.pr) stopProbe(); else probe(T.f); e.currentTarget.classList.toggle('on', !!T.pr); e.currentTarget.innerHTML = ic(T.pr ? 'stop' : 'play'); });
  const l = v.querySelector('[name=tlvl]'); if (l) l.oninput = () => { T.level = +l.value; v.querySelector('[data-out=tlvl]').textContent = Math.round(T.level * 100) + ' %'; T.pr?.level(T.level); };
  v.querySelectorAll('[data-oct]').forEach(b => b.onclick = () => { stopProbe(); probe(+b.dataset.oct); setTimeout(stopProbe, 2000); });
  v.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { T.pick = +b.dataset.pick; nav.refresh(); });
  v.querySelector('[data-tsave]')?.addEventListener('click', () => {
    stopProbe(); const fr = Math.round(T.pick); D.tin.f = fr; D.tin.type = T.type; D.tin.ear = T.ear; D.tin.hist.push({ t: Date.now(), f: fr, type: T.type, ear: T.ear }); save(); spare(); T.step = 3; nav.refresh();
  });
  v.querySelector('[data-usemed]')?.addEventListener('click', e => { D.tin.f = +e.currentTarget.dataset.usemed; save(); toast('Použita střední hodnota'); nav.refresh(); });
};
const _goPitch = nav.go; nav.go = (n, a) => { if (n === 'pitch') { T.step = 0; T.pick = null; } _goPitch(n, a); };

// ---------- DECH ----------
SCREENS.breaths = () => breathList();
SCREENS.breath = id => breathDetail(id);
BIND.breath = (v, id) => bindDetail(v, id);

// ---------- SPÁNEK ----------
const SLEEP = [
  ['rainbrown', 'Déšť + hnědý šum', { noise: 'brown', nVol: 0.5, nat: { rain: 0.65 } }],
  ['sea', 'Moře', { noise: 'off', nat: { sea: 0.8 } }], ['stream', 'Potok', { noise: 'off', nat: { stream: 0.7 } }],
  ['forest', 'Les', { noise: 'off', nat: { forest: 0.8 } }], ['brown', 'Hnědý šum', { noise: 'brown', nVol: 0.7, nat: {} }], ['mix', 'Moje směs', null],
];
const sleepSpec = () => { const s = SLEEP.find(x => x[0] === D.sleep.snd) || SLEEP[0]; const b = s[2] ? { nVol: 0.6, notch: false, ...s[2] } : { ...D.mix }; return { ...b, ear: D.mix.ear, bal: D.mix.bal, vol: D.sleep.vol, f: D.tin.f }; };
SCREENS.sleep = () => {
  const on = playingKind('sleep'), min = D.sleep.min, left = on && S.P.end ? (S.P.end - Date.now()) / 1000 : min * 60, tot = (on ? (S.P.end - (D.run?.t0 || Date.now())) / 1000 : min * 60) || 1;
  const p = on && S.P.end ? left / tot : 1, C = 2 * Math.PI * 86;
  return `<div class="pad"><h1>Spánek</h1><p class="sub">Zvuk na konci pomalu zeslábne, abyste se ze spánku nevytrhl.</p>
    <div class="card center"><svg class="tring" viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" class="bg"/><circle cx="100" cy="100" r="86" class="fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}" transform="rotate(-90 100 100)"/>
      <text x="100" y="100" class="big" ${on ? 'data-live="left"' : ''}>${min || on ? mmss(left) : '∞'}</text><text x="100" y="128" class="small">${min ? `ztlumení posledních ${Math.min(D.opt.fade, Math.round(min / 2))} min` : 'hraje celou noc'}</text></svg>
      ${chips('slmin', [[15, '15'], [30, '30'], [45, '45'], [60, '60'], [90, '90 min'], [0, 'Celou noc']], min)}</div>
    <h2>Zvuk</h2>${chips('slsnd', SLEEP.map(x => [x[0], x[1]]), D.sleep.snd)}
    <div class="card">${range('slvol', D.sleep.vol, { label: 'Hlasitost', right: Math.round(D.sleep.vol * 100) + ' %' })}<p class="hint">Na spaní ještě tišeji než přes den. Telefon nechte na nočním stolku, ne pod polštářem.</p></div>
    <div class="card note">${ic('lock', 'acc')}<p>Zvuk hraje i při zamčeném displeji. Zamkněte telefon až po spuštění. ${on ? '' : 'Na iPhonu vypněte režim „Ztlumit“ jen pokud zvuk neslyšíte.'}</p></div></div>
    <div class="bottombar">${on ? `<div class="row gap"><button class="btn ghost" data-dim>${ic('moon')} Ztmavit</button><button class="btn stopb" data-slstop>${ic('stop')} Zastavit</button></div>` : `<button class="btn start" data-slgo>${ic('moon')} Spustit usínání</button>`}</div>`;
};
BIND.sleep = v => {
  v.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => {
    if (b.dataset.chip === 'slmin') { D.sleep.min = +b.dataset.v; if (playingKind('sleep')) S.setTimer(D.sleep.min, D.opt.fade); }
    else { D.sleep.snd = b.dataset.v; if (playingKind('sleep')) S.P.mix.set(sleepSpec()); }
    save(); nav.refresh();
  });
  const r = v.querySelector('[name=slvol]'); r.oninput = () => { D.sleep.vol = +r.value; v.querySelector('[data-out=slvol]').textContent = Math.round(D.sleep.vol * 100) + ' %'; if (playingKind('sleep')) S.P.mix.set(sleepSpec()); save(); };
  v.querySelector('[data-slgo]')?.addEventListener('click', () => { const s = SLEEP.find(x => x[0] === D.sleep.snd); startPlay(sleepSpec(), { kind: 'sleep', id: D.sleep.snd, name: 'Spánek: ' + (s?.[1] || '') }, D.sleep.min, D.opt.fade); nav.refresh(); });
  v.querySelector('[data-slstop]')?.addEventListener('click', () => stopPlay());
  v.querySelector('[data-dim]')?.addEventListener('click', () => { const d = $('#dim'); d.hidden = false; d.onclick = () => { d.hidden = true; }; });
};

// ---------- DENÍK ----------
let jr = 30, series = { annoy: 1, loud: 1, sleep: 1, stress: 0 };
const SER = { annoy: ['Obtěžování', 'var(--violet)'], loud: ['Hlasitost', 'var(--rose)'], sleep: ['Spánek', 'var(--green)'], stress: ['Stres', 'var(--amber)'] };
function chart(days) {
  const W = 320, H = 150, n = days.length, x = i => n < 2 ? W / 2 : i * W / (n - 1), y = v => 10 + (10 - v) * (H - 20) / 10;
  const lines = Object.keys(SER).filter(k => series[k]).map(k => {
    let d = '', pen = false;
    days.forEach((day, i) => { const v = D.days[day]?.[k]; if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; });
    const dots = days.map((day, i) => D.days[day]?.[k] != null ? `<circle cx="${x(i)}" cy="${y(D.days[day][k])}" r="2.4" fill="${SER[k][1]}"/>` : '').join('');
    return `<path d="${d}" fill="none" stroke="${SER[k][1]}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>${n <= 31 ? dots : ''}`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g class="grid">${[0, 5, 10].map(v => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>`).join('')}</g>${lines}</svg>`;
}
const lastDays = n => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return dayKey(d); });
function helps() {
  const days = Object.keys(D.days).filter(k => D.days[k].annoy != null);
  const groups = [['Zvuková terapie 20+ min', k => daySec(k, ['sound']) >= 1200], ['Dechové cvičení', k => daySec(k, ['breath']) > 0], ['Zvuk na spaní (večer předtím)', k => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() - 1); return daySec(dayKey(d), ['sleep']) > 0; }],
    ['Relaxační tóny', k => daySec(k, ['relax']) > 0], ['Spánek 7 h a víc', k => (D.days[k].hours ?? 0) >= 7], ['Nízký stres (0–3)', k => D.days[k].stress != null && D.days[k].stress <= 3]];
  const avg = a => a.reduce((s, k) => s + D.days[k].annoy, 0) / a.length;
  return groups.map(([n, f]) => { const a = days.filter(f), b = days.filter(k => !f(k)); return a.length >= 3 && b.length >= 3 ? { n, d: avg(a) - avg(b), c: a.length } : { n, d: null, c: a.length }; });
}
SCREENS.journal = () => {
  const t = today(), days = lastDays(jr), H = helps(), max = Math.max(1, ...H.map(h => Math.abs(h.d || 0)));
  const wk = lastDays(7), sMin = Math.round(wk.reduce((a, k) => a + daySec(k, ['sound', 'sleep']), 0) / 60), bN = D.log.filter(l => l.kind === 'breath' && wk.includes(dayKey(l.t))).length;
  const av = ks => { const v = ks.map(k => D.days[k]?.annoy).filter(x => x != null); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length) : null; };
  const a1 = av(wk), a0 = av(lastDays(14).slice(0, 7));
  const sl = (k, label, lo, hi) => range('j_' + k, t[k] ?? 0, { min: 0, max: 10, step: 1, label: `${label} <small>${lo} → ${hi}</small>`, right: t[k] == null ? '–' : t[k] });
  return `<div class="pad"><h1>Deník</h1>
    <h2>Dnes</h2><div class="card">${sl('loud', 'Hlasitost tinnitu', 'ticho', 'velmi hlasitý')}${sl('annoy', 'Obtěžování', 'vůbec', 'nesnesitelně')}${sl('sleep', 'Kvalita spánku', 'špatná', 'výborná')}${sl('stress', 'Stres', 'klid', 'velký')}
      <div class="stepper inline"><span>Spánek v hodinách</span><button class="rb sm" data-h="-0.5">${ic('minus')}</button><b>${t.hours == null ? '–' : String(t.hours).replace('.', ',') + ' h'}</b><button class="rb sm" data-h="0.5">${ic('plus')}</button></div>
      <textarea class="inp" name="note" maxlength="500" rows="2" placeholder="Poznámka: hluk, káva, alkohol, nachlazení…">${esc(t.note)}</textarea></div>
    <h2>Týden</h2><div class="stats3"><div class="card"><b>${hm(sMin * 60)}</b><span>zvukové terapie</span></div><div class="card"><b>${bN}×</b><span>dechové cvičení</span></div>
      <div class="card"><b>${a1 == null ? '–' : a1.toFixed(1).replace('.', ',')}</b><span>průměrné obtěžování${a1 != null && a0 != null ? ` (${a1 - a0 <= 0 ? '' : '+'}${(a1 - a0).toFixed(1).replace('.', ',')})` : ''}</span></div></div>
    <h2>Vývoj</h2>${chips('jr', [[7, '7 dní'], [30, '30 dní'], [90, '3 měsíce']], jr)}
    <div class="card">${Object.keys(D.days).length ? chart(days) : '<p class="hint">Graf se ukáže po prvních zápisech.</p>'}
      <div class="legend">${Object.entries(SER).map(([k, [n, c]]) => `<button class="lg${series[k] ? ' on' : ''}" data-ser="${k}" style="--c:${c}"><i></i>${n}</button>`).join('')}</div>
      <div class="lbl"><span>${new Date(days[0] + 'T12:00').toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })}</span><span>dnes</span></div></div>
    <h2>Co vám pomáhá</h2><div class="card">${H.map(h => `<div class="hb"><span class="t">${h.n}</span>${h.d == null ? `<span class="mut s">málo dat (${h.c} dní)</span>` : `<div class="b"><i class="${h.d <= 0 ? 'good' : 'bad'}" style="width:${Math.abs(h.d) / max * 100}%"></i></div><b>${h.d > 0 ? '+' : ''}${h.d.toFixed(1).replace('.', ',')}</b>`}</div>`).join('')}
      <p class="hint">Rozdíl v průměrném obtěžování ve dnech s danou činností a bez ní (záporné číslo = méně obtěžování). Je to souvislost, ne důkaz příčiny. Potřeba aspoň 3 dny s činností i bez ní.</p></div>
    <h2>Historie</h2><div class="list">${D.log.slice(-25).reverse().map(l => `<div class="lrow card sm"><div class="grow"><b>${esc(l.name)}</b><span>${new Date(l.t).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })} · ${hm(l.sec)}${l.x ? ` · zadržení ${l.x} s` : ''}</span></div></div>`).join('') || '<p class="hint">Zatím prázdné.</p>'}</div></div>`;
};
BIND.journal = v => {
  const t = today();
  v.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => { const k = r.name.slice(2); t[k] = +r.value; v.querySelector(`[data-out="${r.name}"]`).textContent = r.value; save(); });
  v.querySelectorAll('input[type=range]').forEach(r => r.onchange = () => nav.refresh());
  v.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { t.hours = Math.max(0, Math.min(16, (t.hours ?? 7) + (t.hours == null ? 0 : +b.dataset.h))); save(); nav.refresh(); });
  const n = v.querySelector('[name=note]'); n.oninput = () => { t.note = n.value.slice(0, 500); save(); };
  v.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => { jr = +b.dataset.v; nav.refresh(); });
  v.querySelectorAll('[data-ser]').forEach(b => b.onclick = () => { series[b.dataset.ser] ^= 1; nav.refresh(); });
};

// ---------- PORADNA ----------
SCREENS.info = arg => `<div class="pad"><div class="top"><button class="rb" data-back aria-label="Zpět">${ic('back')}</button><h1 class="h-sm">Poradna</h1><span></span></div>
  <div class="card warnbox" id="warn"><h2>${ic('alert')} Kdy hned k lékaři</h2>${WARN.map(([a, b]) => `<p><b>${esc(a)}</b><br>${esc(b)}</p>`).join('')}</div>
  <div class="card text"><p>Tinnitus vzniká v mozku jako odpověď na sníženou informaci z ucha. Nejde o nemoc mozku ani o znamení, že hluchnete úplně. U většiny lidí obtěžování časem klesá, protože si mozek zvykne. Tomu říkáme habituace. Pomáhá klid, dobrý spánek a tichý zvuk v pozadí. Naopak napětí a soustředění na tinnitus ho zesilují.</p></div>
  <h2>Metody a síla důkazů</h2><div class="list">${METHODS.map(m => `<div class="card text"><b>${esc(m.n)}</b><p class="ev">${badge(m.ev, EV[m.ev])}</p><p>${esc(m.t)}</p></div>`).join('')}</div>
  <h2>Bod mísení</h2><div class="card text"><p>${esc(MIXING)}</p></div>
  <h2>Hluk a ochrana sluchu</h2><div class="card text"><p>Chraňte se před hlasitým hlukem (sekačka, vrtačka, koncert) chrániči nebo špunty. V tichu ale chrániče nenoste, protože ticho tinnitus zvýrazňuje. Sluchátka nastavte nejvýš na 60 % hlasitosti a dělejte přestávky.</p></div>
  <h2>Ověřené zdroje a aplikace</h2><div class="list">${LINKS.map(([n, u, t]) => `<a class="lrow card" href="${u}" target="_blank" rel="noopener"><div class="grow"><b>${esc(n)}</b><span>${esc(t)}</span></div>${ic('next', 'mut')}</a>`).join('')}</div>
  <p class="hint">Odkazy ověřeny v prosinci 2026. Aplikace nenahrazuje vyšetření ORL, audiologa ani foniatra.</p></div>`;
BIND.info = (v, arg) => { if (arg === 'warn') setTimeout(() => v.querySelector('#warn').scrollIntoView({ block: 'start' }), 30); };

// ---------- NASTAVENÍ ----------
SCREENS.settings = () => {
  const o = D.opt, sw = (n, on, t, s = '') => `<label class="sw"><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" name="${n}" ${on ? 'checked' : ''}><i></i></label>`;
  return `<div class="pad"><div class="top"><button class="rb" data-back aria-label="Zpět">${ic('back')}</button><h1 class="h-sm">Nastavení</h1><span></span></div>
  <h2>Vzhled</h2>${chips('theme', [['auto', 'Podle systému'], ['light', 'Světlý'], ['dark', 'Tmavý']], o.theme)}
  <h2>Dechová cvičení</h2><div class="card">${sw('cues', o.cues, 'Zvukové signály fází')}${sw('voice', o.voice, 'Český hlasový pokyn', S.hasVoice() ? '' : 'V tomto zařízení zatím nebyl nalezen český hlas.')}
    ${range('cueVol', o.cueVol, { label: 'Hlasitost signálů', right: Math.round(o.cueVol * 100) + ' %' })}
    <p class="lab">Podkladový zvuk</p>${chips('amb', [['off', 'Žádný'], ['pink', 'Šum'], ['rain', 'Déšť'], ['sea', 'Moře'], ['stream', 'Potok']], o.amb)}
    ${range('ambVol', o.ambVol, { label: 'Hlasitost podkladu', right: Math.round(o.ambVol * 100) + ' %' })}
    ${sw('wake', o.wake, 'Displej nezhasíná během cvičení')}${sw('wim', o.wim, 'Aktivační dech (W. Hof)', 'Jen po poradě s lékařem, hlavně při poruše srdečního rytmu.')}</div>
  <h2>Test zvuku</h2><div class="card"><p class="hint">Když nic neslyšíte, zkuste postupně všechna tři tlačítka. Hlasitost telefonu nastavte tlačítky na boku.</p>
    <div class="row gap"><button class="btn ghost sm" data-t="1">1 · Tón</button><button class="btn ghost sm" data-t="2">2 · Přehrávač</button><button class="btn ghost sm" data-t="3">3 · Šum 3 s</button></div>
    <p class="hint" data-diag>${esc(S.diag())}</p></div>
  <h2>Bezpečná hlasitost</h2><div class="card">${range('cap', o.cap, { min: 0.1, max: 1, step: 0.05, label: 'Strop hlasitosti aplikace', right: Math.round(o.cap * 100) + ' %' })}<p class="hint">Omezuje všechny zvuky aplikace. Výchozí 60 %. Terapeutický zvuk má být vždy tišší než tinnitus.</p></div>
  <h2>Denní cíl a spánek</h2><div class="card"><p class="lab">Zvuková terapie denně</p>${chips('goal', [[30, '30 min'], [60, '2× 30 min'], [90, '90 min'], [120, '2 h']], o.goal)}
    <p class="lab">Ztlumení před koncem spánku</p>${chips('fade', [[5, '5 min'], [10, '10 min'], [15, '15 min'], [20, '20 min']], o.fade)}</div>
  <h2>Záloha dat</h2><div class="card"><p class="hint">Deník a nastavení jsou uložené jen v tomto telefonu. Zálohu si občas uložte do Souborů nebo na iCloud. Po každém cvičení se navíc vytvoří záložní kopie uvnitř aplikace.</p>
    <div class="row gap"><button class="btn ghost sm" data-export>${ic('save')} Uložit zálohu</button><label class="btn ghost sm">Obnovit ze zálohy<input type="file" accept=".json,application/json" hidden name="imp"></label></div></div>
  <h2>Aplikace</h2><div class="card"><p>Verze: <b>${esc(PWA.V.build)}</b></p><p class="hint" data-upd>${esc(PWA.V.st)}</p><button class="btn ghost sm" data-check>Zkontrolovat aktualizaci</button></div>
  <p class="hint">Ticho je osobní pomůcka pro zvládání tinnitu a stresu. Nenahrazuje lékaře.</p></div>`;
};
BIND.settings = v => {
  v.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => { const k = b.dataset.chip; D.opt[k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; save(); if (k === 'theme') theme(); nav.refresh(); });
  v.querySelectorAll('input[type=checkbox]').forEach(c => c.onchange = async () => {
    if (c.name === 'wim' && c.checked && !await ask('Zapnout aktivační dech?', 'Rychlé dýchání a zadržování dechu mohou vyvolat závrať, mdlobu nebo poruchu srdečního rytmu. Zapněte ho jen po poradě s lékařem.', 'Probral jsem to, zapnout', 'Nechat vypnuté', true)) { c.checked = false; return; }
    D.opt[c.name] = c.checked; save();
  });
  v.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => { D.opt[r.name] = +r.value; v.querySelector(`[data-out="${r.name}"]`).textContent = Math.round(r.value * 100) + ' %'; save(); if (r.name === 'cueVol') S.cue('in'); });
  v.querySelector('[data-export]').onclick = async () => {
    const name = `ticho-zaloha-${dayKey()}.json`, file = new File([dump()], name, { type: 'application/json' });
    try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Záloha se ukládá jako ' + name);
  };
  v.querySelector('[name=imp]').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    if (!await ask('Obnovit ze zálohy?', 'Současný deník a nastavení se nahradí obsahem zálohy.', 'Obnovit', 'Zrušit', true)) return;
    try { restore(await f.text()); theme(); toast('Záloha obnovena'); nav.refresh(); } catch (er) { toast(er.message, 5000); }
  };
  const dg = v.querySelector('[data-diag]'), upd = () => setTimeout(() => { dg.textContent = S.diag(); }, 400);
  v.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const t = b.dataset.t;
    if (t === '1') S.testEngine();
    if (t === '2') S.testElement().catch(e => toast('Přehrávač odmítl hrát: ' + (e?.name || e)));
    if (t === '3') S.testNoise();
    upd();
  });
  v.querySelector('[data-check]').onclick =() => { PWA.check(); toast('Kontroluji…'); };
};

// ---------- start ----------
PWA.init(() => running() || S.isPlaying(), () => { const e = document.querySelector('[data-upd]'); if (e) e.textContent = PWA.V.st; });
render(true);
window.__ok = true;
window.__ticho = { D, S, nav }; // pro automatické testy
