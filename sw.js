/* CYP EDU: keeps the app on the device so that it opens without a connection.
   Newest version first when there is internet, the kept copy when there is none. Change V at every update. */
const V = 'cyp-edu-6ccdaff3c0';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './fonts/Ubuntu-Medium.woff2', './fonts/Ubuntu-Bold.woff2', './fonts/OpenSans-Regular.woff2', './fonts/OpenSans-SemiBold.woff2', './fonts/OpenSans-Bold.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'))));
});
