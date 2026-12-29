// Tiene tutta l'app sul telefono: dopo la prima apertura parte anche senza rete.
// Nell'.ipa non serve e non c'e'. A ogni nuova versione dei file va cambiato il nome qui sotto.
const CACHE = 'voicerust-2';
const FILE = ['./', 'index.html', 'stile.css', 'app.js', 'motore.js', 'operaio.js', 'motore.wasm',
  'manifest.webmanifest', 'apple-touch-icon.png', 'icone/192.png', 'icone/512.png'];

// I file si chiedono di nuovo al sito, senza fidarsi della memoria del browser: altrimenti
// la copia sul telefono potrebbe restare quella della versione precedente.
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE)
  .then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Si tolgono solo le copie vecchie di questa app: sullo stesso indirizzo possono esserci altre app.
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((nomi) => Promise.all(nomi.filter((n) => n.startsWith('voicerust-') && n !== CACHE).map((n) => caches.delete(n))))
  .then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request.url, { ignoreSearch: true }).then((copia) => copia || fetch(e.request)));
});
