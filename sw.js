/* Armario: funciona sin internet. La página siempre intenta la red primero (para actualizarse) y cae al caché si no hay. */
const V = 'armario-v4';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png','./clip-labels.json','./clip-styles.json','./clip-worn.json'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'api.open-meteo.com') return;
  if (u.origin !== location.origin && !/fonts.(googleapis|gstatic).com$/.test(u.hostname)) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('/index.html')) {
    e.respondWith(
      fetch(r.url, { cache: 'no-store' }).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })
        .catch(() => caches.match(r).then(m => m || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok && (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) {
        const cp = res.clone(); caches.open(V).then(c => c.put(r, cp));
      }
      return res;
    }))
  );
});
