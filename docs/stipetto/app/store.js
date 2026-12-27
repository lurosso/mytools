// Archivio dati. Tre modalità, scelte in automatico:
//  - "server": l'app è aperta dal mini PC di casa → dati sul mini PC, sync in tempo reale
//  - "cloud":  Firebase configurato → dati online, accesso con Google
//  - "local":  nessuno dei due → dati solo su questo dispositivo
import { firebaseConfig } from './firebase-config.js';
import { round2, isISODate, IPHONE } from './util.js';

const LS_ITEMS = 'stipetto.items.v1';
const LS_MODE = 'stipetto.mode';
const LS_SRV_ITEMS = 'stipetto.server.items';
const LS_SRV_QUEUE = 'stipetto.server.queue';
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const isConfigured = () => !!(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);

export function normalize(raw) {
  const type = raw.type === 'income' ? 'income' : 'expense';
  const now = Date.now();
  return {
    id: String(raw.id),
    type,
    amount: round2(Math.abs(Number(raw.amount) || 0)),
    date: isISODate(raw.date) ? raw.date : new Date().toISOString().slice(0, 10),
    note: String(raw.note ?? '').slice(0, 200),
    cat: type === 'expense' ? String(raw.cat || 'other') : null,
    kind: type === 'income' ? (raw.kind === 'extra' ? 'extra' : 'salary') : null,
    source: raw.source ? String(raw.source) : null,
    period: raw.period ? String(raw.period) : null, // mese scelto a mano (id dello stipetto)
    receipt: raw.receipt && raw.receipt.id ? { // ricevuta allegata (il file sta a parte)
      id: String(raw.receipt.id), type: String(raw.receipt.type || 'image/jpeg'), name: String(raw.receipt.name || '').slice(0, 120),
      size: Number(raw.receipt.size) || 0, preview: !!raw.receipt.preview,
    } : null,
    createdAt: Number(raw.createdAt) || now,
    updatedAt: now,
  };
}

const readMap = (key) => {
  try { return new Map(JSON.parse(localStorage.getItem(key) || '[]').map((i) => [i.id, i])); }
  catch { return new Map(); }
};
const writeMap = (key, map) => { try { localStorage.setItem(key, JSON.stringify([...map.values()])); } catch { /* spazio pieno */ } };

async function fetchJSON(url, opts = {}) {
  const res = await fetch(url, {
    cache: 'no-store',
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    signal: opts.signal || AbortSignal.timeout?.(15000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Errore ${res.status}`);
  return data;
}

// Nell'APK i dati locali li salva Android in un file (subito, con copia di riserva):
// localStorage della WebView può perdere le ultime modifiche se l'app viene chiusa di colpo.
const native = typeof window !== 'undefined' && window.StipettoNative?.saveItems ? window.StipettoNative : null;
function readLocal() {
  if (native) {
    try {
      const raw = native.loadItems();
      if (raw) return new Map(JSON.parse(raw).map((i) => [i.id, i]));
    } catch { /* file illeggibile: provo localStorage */ }
  }
  return readMap(LS_ITEMS);
}
function writeLocal(map) {
  if (native && native.saveItems(JSON.stringify([...map.values()]))) return;
  writeMap(LS_ITEMS, map);
}

export function createStore() {
  const listeners = new Set();
  let local = readLocal();
  let cloud = null;
  let fb = null;
  let unsub = null;
  const srv = { items: new Map(), queue: new Map(), es: null, flushing: false, started: false };
  let status = {
    configured: isConfigured(),
    loading: true,
    mode: 'local',
    user: null,
    pending: false,
    offline: false,
    error: null,
    server: null,
  };
  const api = { onNotice: null };

  const items = () => {
    if (status.mode === 'server') return [...srv.items.values()].filter((i) => !i.deleted);
    return [...(status.mode === 'cloud' && cloud ? cloud : local).values()];
  };
  const emit = () => { const list = items(); listeners.forEach((fn) => fn(list, status)); };
  const setStatus = (patch) => { status = { ...status, ...patch }; emit(); };
  const saveLocal = () => writeLocal(local);

  /* ---------------- Server di casa ---------------- */
  function startServer(health) {
    if (srv.started) { if (health) setStatus({ server: health, offline: false }); return; }
    srv.started = true;
    try { localStorage.setItem(LS_MODE, 'server'); } catch { /* */ }
    srv.items = readMap(LS_SRV_ITEMS);
    srv.queue = readMap(LS_SRV_QUEUE);
    // Prima volta sul server: porta con sé i dati già presenti su questo dispositivo
    if (local.size && !srv.items.size) {
      const now = Date.now();
      for (const it of local.values()) { const x = { ...it, updatedAt: now }; srv.items.set(x.id, x); srv.queue.set(x.id, x); }
      local.clear(); saveLocal();
      api.onNotice?.('Dati di questo dispositivo inviati al mini PC');
    }
    persistSrv();
    // Con dati in cache li mostro subito; altrimenti aspetto il primo scaricamento
    status = { ...status, mode: 'server', loading: srv.items.size === 0, server: health || null, pending: srv.queue.size > 0 };
    emit();
    connectEvents();
    pull().then(flush);
    addEventListener('online', () => { pull().then(flush); });
    setInterval(() => { if (srv.queue.size) flush(); }, 15000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pull().then(flush); });
  }
  const persistSrv = () => { writeMap(LS_SRV_ITEMS, srv.items); writeMap(LS_SRV_QUEUE, srv.queue); };

  async function pull() {
    try {
      const r = await fetchJSON('api/items');
      const map = new Map(r.items.map((i) => [i.id, i]));
      for (const q of srv.queue.values()) {
        const cur = map.get(q.id);
        if (!cur || cur.updatedAt < q.updatedAt) map.set(q.id, q);
      }
      srv.items = map;
      persistSrv();
      setStatus({ loading: false, offline: false, pending: srv.queue.size > 0, error: null });
    } catch {
      setStatus({ loading: false, offline: true });
    }
  }

  async function flush() {
    if (!srv.queue.size || srv.flushing) return;
    srv.flushing = true;
    const batch = [...srv.queue.values()];
    try {
      await fetchJSON('api/items', { method: 'POST', body: JSON.stringify({ items: batch }) });
      for (const it of batch) if (srv.queue.get(it.id) === it) srv.queue.delete(it.id);
      persistSrv();
      setStatus({ offline: false, pending: srv.queue.size > 0 });
    } catch {
      setStatus({ offline: true, pending: true });
    } finally {
      srv.flushing = false;
    }
  }

  function connectEvents() {
    if (!('EventSource' in window)) return;
    srv.es = new EventSource('api/events');
    let first = true;
    srv.es.addEventListener('change', () => { if (first) { first = false; return; } pull(); });
    srv.es.onopen = () => { if (!first) { pull().then(flush); } setStatus({ offline: false }); };
    srv.es.onerror = () => { first = true; setStatus({ offline: true }); };
  }

  function srvWrite(list) {
    for (const it of list) { srv.items.set(it.id, it); srv.queue.set(it.id, it); }
    persistSrv();
    status = { ...status, pending: true };
    emit();
    flush();
  }

  /* ---------------- Firebase ---------------- */
  const ref = (id) => fb.fs.doc(fb.db, 'users', status.user.uid, 'items', id);

  async function migrateLocal(uid) {
    if (!local.size) return;
    const all = [...local.values()];
    for (let i = 0; i < all.length; i += 400) {
      const batch = fb.fs.writeBatch(fb.db);
      all.slice(i, i + 400).forEach((it) => batch.set(fb.fs.doc(fb.db, 'users', uid, 'items', it.id), it));
      await batch.commit();
    }
    local.clear(); saveLocal();
    api.onNotice?.(`${all.length} movimenti di questo dispositivo caricati nel cloud`);
  }

  async function initCloud() {
    try {
      const [appM, authM, fsM] = await Promise.all([
        import(FB + 'firebase-app.js'),
        import(FB + 'firebase-auth.js'),
        import(FB + 'firebase-firestore.js'),
      ]);
      const app = appM.initializeApp(firebaseConfig);
      const auth = authM.getAuth(app);
      let db;
      try {
        db = fsM.initializeFirestore(app, { localCache: fsM.persistentLocalCache({ tabManager: fsM.persistentMultipleTabManager() }) });
      } catch { db = fsM.getFirestore(app); }
      fb = { authM, fs: fsM, auth, db };

      authM.onAuthStateChanged(auth, (user) => {
        unsub?.(); unsub = null; cloud = null;
        if (!user) { setStatus({ loading: false, mode: 'local', user: null }); return; }
        cloud = new Map();
        setStatus({ loading: true, mode: 'cloud', user: { uid: user.uid, name: user.displayName || '', email: user.email || '', photo: user.photoURL || '' } });
        const col = fsM.collection(db, 'users', user.uid, 'items');
        unsub = fsM.onSnapshot(col, { includeMetadataChanges: true }, (snap) => {
          cloud = new Map(snap.docs.map((d) => [d.id, d.data()]));
          setStatus({ loading: false, pending: snap.metadata.hasPendingWrites, offline: snap.metadata.fromCache && !navigator.onLine, error: null });
        }, (err) => setStatus({ loading: false, error: err.message }));
        migrateLocal(user.uid).catch((e) => api.onNotice?.('Caricamento dati locali non riuscito: ' + e.message));
      });
    } catch (e) {
      setStatus({ loading: false, error: 'Firebase non raggiungibile: ' + e.message });
    }
  }

  /* ---------------- Scritture (uguali per tutte le modalità) ---------------- */
  async function putMany(list) {
    const norm = list.map(normalize);
    if (status.mode === 'server') { srvWrite(norm); return norm.length; }
    if (status.mode === 'cloud' && fb && status.user) {
      norm.forEach((it) => cloud.set(it.id, it)); emit();
      for (let i = 0; i < norm.length; i += 400) {
        const batch = fb.fs.writeBatch(fb.db);
        norm.slice(i, i + 400).forEach((it) => batch.set(ref(it.id), it));
        await batch.commit();
      }
      return norm.length;
    }
    norm.forEach((it) => local.set(it.id, it)); saveLocal(); emit();
    return norm.length;
  }

  async function removeMany(ids) {
    if (status.mode === 'server') {
      const now = Date.now();
      srvWrite(ids.map((id) => srv.items.get(id)).filter(Boolean).map((it) => ({ ...it, deleted: true, updatedAt: now })));
      return;
    }
    if (status.mode === 'cloud' && fb && status.user) {
      ids.forEach((id) => cloud.delete(id)); emit();
      for (let i = 0; i < ids.length; i += 400) {
        const batch = fb.fs.writeBatch(fb.db);
        ids.slice(i, i + 400).forEach((id) => batch.delete(ref(id)));
        await batch.commit();
      }
      return;
    }
    ids.forEach((id) => local.delete(id)); saveLocal(); emit();
  }

  // defineProperties (non Object.assign) per mantenere i getter "vivi"
  Object.defineProperties(api, Object.getOwnPropertyDescriptors({
    get status() { return status; },
    get items() { return items(); },
    /** true anche per movimenti eliminati (così un import non li fa ricomparire) */
    has(id) { return status.mode === 'server' ? srv.items.has(id) : items().some((i) => i.id === id); },
    subscribe(fn) { listeners.add(fn); fn(items(), status); return () => listeners.delete(fn); },
    put: (item) => putMany([item]),
    bulkPut: putMany,
    remove: (id) => removeMany([id]),
    clearAll: () => removeMany(items().map((i) => i.id)),
    refresh: () => (status.mode === 'server' ? pull().then(flush) : Promise.resolve()),
    async health() {
      const h = await fetchJSON('api/health');
      if (status.mode === 'server') setStatus({ server: h, offline: false });
      return h;
    },
    async signIn() {
      if (!fb) throw new Error('Sincronizzazione online non configurata');
      const { authM, auth } = fb;
      const provider = new authM.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try { await authM.signInWithPopup(auth, provider); }
      catch (e) {
        if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return;
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') return authM.signInWithRedirect(auth, provider);
        throw e;
      }
    },
    async signOut() { if (fb) await fb.authM.signOut(fb.auth); },
  }));

  /* ---------------- Avvio: quale modalità? ---------------- */
  if (IPHONE) { status = { ...status, loading: false }; return api; } // iPhone: solo sul dispositivo
  if (window.StipettoNative) {
    // APK Android: versione "da sola" (o online, se Firebase è configurato)
    if (status.configured) initCloud(); else status = { ...status, loading: false };
    return api;
  }
  const hinted = (() => { try { return localStorage.getItem(LS_MODE) === 'server'; } catch { return false; } })();
  if (hinted) startServer(null); // subito con i dati in cache, anche offline
  fetchJSON('api/health', { signal: AbortSignal.timeout?.(3000) })
    .then((h) => {
      if (h?.app !== 'stipetto') throw new Error('no');
      startServer(h);
    })
    .catch(() => {
      if (srv.started) return;
      if (status.configured) initCloud();
      else setStatus({ loading: false });
    });

  return api;
}
