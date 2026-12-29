// Tiene l'app sul telefono: dopo la prima apertura parte anche senza rete. A ogni versione nuova cambia CACHE.
const CACHE = 'foglio-1.2.0';
const FILE = ['./', 'index.html', 'stile.css', 'app.js', 'base.js', 'archivio.js', 'schermate.js', 'fotocamera.js', 'pdf.js', 'operaio.js', 'motore.js',
  'manifest.webmanifest', 'apple-touch-icon.png', 'icone/192.png', 'icone/512.png'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE.map((f) => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((n) => Promise.all(n.filter((x) => x.startsWith('foglio-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request.url, {ignoreSearch: true})).then((r) => r || fetch(e.request)));
});
