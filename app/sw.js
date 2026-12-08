// Offline provoz. Každá verze má vlastní úplnou mezipaměť, takže se nikdy nesmíchají soubory dvou verzí.
const BUILD = '__BUILD__', CACHE = 'ticho-' + BUILD;
const FILES = ['./', 'css/app.css', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/version.js', 'js/app.js', 'js/ui.js', 'js/store.js', 'js/sound.js', 'js/breath.js', 'js/breathui.js', 'js/content.js', 'js/pwa.js'];

// Safari odmítne pro otevření stránky odpověď, která prošla přesměrováním. Proto se ukládá jen její čistá kopie.
const pure = async r => r.redirected ? new Response(await r.blob(), { status: 200, headers: { 'Content-Type': r.headers.get('Content-Type') || 'text/html; charset=utf-8' } }) : r;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(FILES.map(async f => {
    const r = await fetch(new Request(f, { cache: 'reload' }));
    if (!r.ok) throw Error(f + ' ' + r.status); // neúplná verze se nenainstaluje, zůstane předchozí
    await c.put(f, await pure(r));
  }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('ticho-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return; // odkazy ven jdou mimo
  const page = e.request.mode === 'navigate', rel = u.pathname.slice(scope.pathname.length);
  if (page && rel !== '' && rel !== 'index.html') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(page ? './' : e.request, { ignoreSearch: true });
    return hit || pure(await fetch(page ? './' : e.request));
  })());
});
