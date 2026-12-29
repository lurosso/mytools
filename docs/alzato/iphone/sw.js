// Tiene Alzato sul telefono: dopo la prima apertura parte anche senza rete. Nell'.ipa non serve e non c'e'.
// Il nome cambia con il contenuto: a ogni versione nuova si scarica tutto di nuovo e la copia vecchia si butta. Si toccano solo le copie di Alzato, sullo stesso sito possono essercene altre.
const CACHE = 'alzato-1.5.1-e83972c7d8';
const FILE = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icone/192.png', 'icone/512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('alzato-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => await c.match(e.request.url, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
});
