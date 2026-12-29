/* CYP EDU: keeps the app on the device so that it opens without a connection.
   Newest version first when there is internet, the kept copy when there is none. Change V at every update.
   Beta 1.85 (the owner, 22/12/2026): a phone with signal but no data waited for the internet without end. Now the kept copy opens after
   WAIT (the page) or 1 second (icons, fonts); the download goes on behind it and the next opening has the newest version. */
const V = 'cyp-edu-72898f5b07';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './fonts/Ubuntu-Medium.woff2', './fonts/Ubuntu-Bold.woff2', './fonts/OpenSans-Regular.woff2', './fonts/OpenSans-SemiBold.woff2', './fonts/OpenSans-Bold.woff2'];
const WAIT = 4000;
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  const page = r.mode === 'navigate';
  const kept = () => caches.match(r, { ignoreSearch: true }).then(hit => hit || (page ? caches.match('./index.html') : undefined));
  /* the whole file, not its first bytes: a connection can stop in the middle of the page */
  /* the page is asked by its address (beta 1.96): of a page opened by the person Chrome gives the worker the first 2 MB and holds the rest until
     the page is shown, so a page over 2 MB opened after WAIT, and with the version of before */
  const net = (page ? fetch(r.url, { cache: r.cache, credentials: 'same-origin' }) : fetch(r)).then(async res => {
    if (!res || !res.ok) return res;
    const body = await res.blob(), make = () => new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
    await caches.open(V).then(c => c.put(r, make())).catch(() => {});
    return make();
  });
  const late = new Promise(done => setTimeout(done, page ? WAIT : 1000)).then(kept).then(hit => hit || net);
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, late]).catch(() => kept().then(hit => hit || net)));
});
