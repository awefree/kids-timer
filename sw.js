// Keeps a copy of the timer on the phone so it opens without Wi-Fi.
// With Wi-Fi it fetches the newest version first.
const CACHE = 'kids-timer';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request('./', {cache:'reload'}))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, {cache:'no-cache', signal:AbortSignal.timeout(6000)});
      if (r.ok) { await c.put('./', r.clone()); return r; }
    } catch (err) {}
    return (await c.match('./')) || Response.error();
  })());
});
