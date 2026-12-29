// Generato da ios/strumenti/prepara.py. Tiene tutto sul telefono: dopo la prima apertura l'app parte anche senza rete.
const CACHE = 'obdmaster-9bc046c88a1e';
const FILE = ['./', 'app.js', 'apple-touch-icon.png', 'archivio.js', 'collegamenti.js', 'dati.js', 'dtc.txt', 'icone/192.png', 'icone/512.png', 'index.html', 'manifest.webmanifest', 'motore.js', 'schermate.js', 'sessione.js', 'sim.js', 'stile.css', 'vista.js'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE.map((f) => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((nomi) => Promise.all(nomi.filter((n) => n.startsWith('obdmaster-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, {ignoreSearch: true})).then((copia) => copia ?? fetch(e.request)));
});
