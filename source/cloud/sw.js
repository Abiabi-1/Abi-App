// Lets the app open instantly and offline once installed. Cloud data requests are never cached here.
const V = 'dayend-v6';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-180.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.cache === 'no-store') return;   // the app's own "new version?" check always goes to the network
  // Round 104: open from the saved copy at once, refresh it in the background (it used to wait for the whole download every time)
  const net = fetch(r, { cache: 'no-store' }).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; });
  e.respondWith(caches.match(r).then(m => { if (m) { e.waitUntil(net.catch(() => {})); return m; } return net.catch(() => caches.match('./index.html')); }));
});
