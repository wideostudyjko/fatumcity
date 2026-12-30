// Strona otwiera się też bez internetu. Najpierw zawsze próbuje pobrać świeżą wersję.
const N = 'fatum-strona-2', START = ['./', 'styl.css', 'strona.js', 'ustawienia.js', 'ikona-192.png', 'naglowek-800.woff2', 'tekst-400.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(c => c.addAll(START)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('fatum-strona-') && x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url), baza = new URL('./', self.location).pathname; if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.mp4$/.test(u.pathname) || !u.pathname.startsWith(baza) || u.pathname.slice(baza.length).includes('/')) return;
  e.respondWith(fetch(r).then(o => { if (o.ok) { const k = o.clone(); caches.open(N).then(c => c.put(r, k)); } return o; }).catch(async () => (await caches.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' ? caches.match('./') : Response.error()))); });
