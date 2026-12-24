// Lets the app open instantly and offline once installed. Cloud data requests are never cached here.
const V = 'dayend-v7';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-180.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.cache === 'no-store') return;   // the app's own "new version?" check always goes to the network
  // Round 104: open from the saved copy at once, refresh it in the background (it used to wait for the whole download every time)
  const net = fetch(r, { cache: 'no-store' }).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; });
  // Round 145: the split script files carry their content hash in the name, so a cached one can never
  // be out of date - a change means a new name. Serve those straight from the cache and skip the
  // background refresh, instead of re-checking 23 files on every open.
  const hashed = /\/app-\d+\.[0-9a-f]{10}\.js$/.test(u.pathname) || (/\/art\/\w+\.webp$/.test(u.pathname) && u.search);   // R437: shop pictures carry their version in ?v=
  e.respondWith(caches.match(r).then(m => {
    if (m) { if (!hashed) e.waitUntil(net.catch(() => {})); return m; }
    return net.catch(() => /\.webp$/.test(u.pathname) ? Response.error() : caches.match('./index.html'));
  }));
});
