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
      // the ?u= part gets past GitHub's 10-minute cache
      const r = await fetch('./?u='+Date.now(), {cache:'no-store', signal:AbortSignal.timeout(6000)});
      if (r.ok) {
        const page = new Response(await r.blob(), {headers:{'Content-Type':'text/html; charset=utf-8'}});
        await c.put('./', page.clone()); return page;
      }
    } catch (err) {}
    return (await c.match('./')) || Response.error();
  })());
});
