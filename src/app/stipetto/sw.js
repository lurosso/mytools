// Service worker dell'edizione iPhone: tutta l'app sta nella cache e si apre senza rete.
// ios/prepara.py scrive qui sotto l'elenco dei file e una versione calcolata dal loro contenuto.
const PREFISSO = 'stipetto-iphone-';
const CACHE = PREFISSO + 'f8080c7ec4bd';
const APP = ["./", "index.html", "styles.css", "app.js", "store.js", "util.js", "glass.js", "categorize.js", "receipts.js", "fonts/manrope-latin.woff2", "firebase-config.js", "manifest.webmanifest", "apple-touch-icon.png", "icona-192.png", "icona-512.png"];
const LETTORE = ["vendor/tesseract/tesseract.min.js", "vendor/tesseract/worker.min.js", "vendor/tesseract/tesseract-core-simd-lstm.js", "vendor/tesseract/tesseract-core-simd-lstm.wasm", "vendor/tesseract/lang/ita.traineddata.gz", "vendor/pdfjs/pdf.min.js", "vendor/pdfjs/pdf.worker.min.js"]; // lettura di scontrini e PDF: pesa, ma non deve bloccare l'installazione

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(APP.map((f) => new Request(f, { cache: 'reload' })));
    await Promise.allSettled(LETTORE.map((f) => cache.add(f)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Solo le proprie: sullo stesso sito possono esserci altre app
    for (const k of await caches.keys()) if (k.startsWith(PREFISSO) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});
