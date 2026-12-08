// Aktualizace: nová verze se stáhne celá na pozadí a přepne se jen ve chvíli, kdy nic nehraje a neprobíhá cvičení.
import { BUILD } from './version.js';

export const V = { build: BUILD.startsWith('__') ? 'náhled' : BUILD, st: 'Kontroluji…' };
let reg, asked = false, busy = () => false, tell = () => {}, wait;
const say = s => { V.st = s; tell(); };

export function apply(force) {
  if (!reg?.waiting) return;
  if (busy() && !force) { say('Nová verze je stažená, načte se po skončení přehrávání nebo cvičení.'); clearInterval(wait); wait = setInterval(() => { if (!busy()) { clearInterval(wait); apply(); } }, 5000); return; }
  asked = true; reg.waiting.postMessage('skip');
}
export async function check() {
  if (!reg) return;
  try { await reg.update(); if (reg.waiting) apply(); else if (!reg.installing) say('Máte nejnovější verzi.'); } catch { say(navigator.onLine ? 'Kontrola se nepovedla, používáte uloženou verzi.' : 'Bez internetu, používáte uloženou verzi.'); }
}
export async function init(isBusy, onChange) {
  busy = isBusy; tell = onChange;
  if (!('serviceWorker' in navigator) || BUILD.startsWith('__')) return say('Dočasný náhled, aktualizace se tu nekontrolují.');
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  try {
    reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => {
      if (w.state === 'installed') navigator.serviceWorker.controller ? apply() : say('Připraveno i bez internetu.');
      if (w.state === 'redundant' && !asked) say('Novou verzi se nepodařilo stáhnout, používáte předchozí.');
    }); });
    if (reg.waiting) apply();
    check();
  } catch { say('Offline režim tu není dostupný.'); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  addEventListener('online', check);
  try { navigator.storage?.persist?.(); } catch { /* nepovinné */ }
}
