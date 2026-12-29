// Dopo la prima apertura l'app parte anche senza rete. A ogni versione nuova cambia CACHE.
const CACHE = 'livella-1.0.0';
const FILE = ['./', 'index.html', 'stile.css', 'app.js', 'base.js', 'disegno.js', 'livelle.js', 'misure.js', 'suono.js', 'tempo.js',
  'manifest.webmanifest', 'apple-touch-icon.png', 'icone/192.png', 'icone/512.png'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE.map((f) => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((nomi) => Promise.all(nomi.filter((n) => n.startsWith('livella-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, {ignoreSearch: true})).then((copia) => copia || fetch(e.request)));
});
