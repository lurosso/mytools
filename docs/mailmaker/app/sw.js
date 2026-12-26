// Tiene una copia dell'app sul dispositivo: si apre subito e anche senza rete.
// Risponde dalla copia e intanto la aggiorna, così la versione nuova arriva all'avvio successivo.
const FILES = ['./', 'style.css', 'app.js', 'icon.svg', 'manifest.webmanifest'];

oninstall = e => e.waitUntil(caches.open('mailmaker').then(c => c.addAll(FILES)).then(() => skipWaiting()));
onactivate = e => e.waitUntil(clients.claim());
onfetch = e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith(caches.open('mailmaker').then(async c => {
    const saved = await c.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
};

// Tocco su una notifica: riporta davanti MailMaker e apre quella mail.
onnotificationclick = e => {
  const mail = e.notification.data;
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(([w]) => w ? w.focus().then(() => w.postMessage(mail)) : clients.openWindow('./#' + encodeURIComponent(mail))));
};
