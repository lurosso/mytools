// Documenti e immagini, solo su questo dispositivo (IndexedDB), e la coda che prepara le pagine.
export const SRC_MAX = 3000, OUT_MAX = 2560, MINI = 420;
export const FILTRI = ['Originale', 'Magia', 'Nitido', 'Grigio', 'B/N'];

// ---------------------------------------------------------------- preferenze
const BASE = {auto: true, filtro: 1, ombre: true, dita: true, foglio: 1, qualita: 1, ordine: 'data'};
export const pref = Object.assign({}, BASE, JSON.parse(localStorage.getItem('foglio') || '{}'));
export const salvaPref = (k, v) => { pref[k] = v; localStorage.setItem('foglio', JSON.stringify(pref)); };

// ---------------------------------------------------------------- database
let dbp;
const db = () => dbp ??= new Promise((ok, no) => {
  const r = indexedDB.open('foglio', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('doc', {keyPath: 'id'}); r.result.createObjectStore('file'); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { dbp = null; no(r.error); };
});
async function usa(store, modo, f) {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction(store, modo), r = f(t.objectStore(store));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = t.onabort = () => no(t.error || new Error('Memoria del telefono piena o non disponibile'));
  });
}
export const leggi = (k) => usa('file', 'readonly', (s) => s.get(k));
export const scrivi = (k, b) => usa('file', 'readwrite', (s) => s.put(b, k));
const via = (ks) => usa('file', 'readwrite', (s) => { ks.forEach((k) => s.delete(k)); });
export const nuovoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export let documenti = [];
export async function carica() { documenti = await usa('doc', 'readonly', (s) => s.getAll()); return documenti; }
const eventi = new EventTarget();
export const ascolta = (f) => { const g = (e) => f(e.detail); eventi.addEventListener('x', g); return () => eventi.removeEventListener('x', g); };
export const avvisa = (d, p) => eventi.dispatchEvent(new CustomEvent('x', {detail: {d, p}}));

export async function salva(d) {
  d.modificato = Date.now();
  if (!documenti.includes(d)) documenti.push(d);
  await usa('doc', 'readwrite', (s) => s.put(JSON.parse(JSON.stringify(d))));
  avvisa(d);
}
export function nomeData(t = new Date()) {
  const mesi = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  return `Scansione ${t.getDate()} ${mesi[t.getMonth()]} ${t.getFullYear()} ${String(t.getHours()).padStart(2, '0')}.${String(t.getMinutes()).padStart(2, '0')}`;
}
export const nuovoDoc = (nome) => ({id: nuovoId(), nome: nome || nomeData(), creato: Date.now(), modificato: Date.now(), pagine: []});
export const nuovaPagina = (foto, extra) => ({id: nuovoId(), foto, filtro: pref.filtro, ombre: pref.ombre, dita: pref.dita, rot: 0, firme: [], ver: 0, ...extra});
const chiavi = (p) => ['p_' + p.id, 't_' + p.id];

/** Toglie pagine; le foto si cancellano solo se nessun'altra pagina le usa. */
export async function togliPagine(d, pagine) {
  d.pagine = d.pagine.filter((p) => !pagine.includes(p));
  if (d.pagine.length) await salva(d); else await eliminaDoc(d, true);
  await pulisci(pagine);
}
export async function eliminaDoc(d, soloDoc) {
  documenti = documenti.filter((x) => x !== d);
  await usa('doc', 'readwrite', (s) => s.delete(d.id));
  if (!soloDoc) await pulisci(d.pagine);
  avvisa(d);
}
async function pulisci(pagine) {
  const usate = new Set(documenti.flatMap((d) => d.pagine.flatMap((p) => p.foto.map((f) => f.file))));
  pagine.forEach((p) => { dimentica('p_' + p.id); dimentica('t_' + p.id); });
  await via(pagine.flatMap((p) => [...chiavi(p), ...p.foto.map((f) => f.file).filter((f) => !usate.has(f))]));
}
/** Foto scattate ma non tenute. */
export async function butta(file) {
  const usate = new Set(documenti.flatMap((d) => d.pagine.flatMap((p) => p.foto.map((f) => f.file))));
  await via(file.filter((f) => !usate.has(f)));
}
export async function copiaPagine(pagine) {
  const o = [];
  for (const p of pagine) {
    const n = {...JSON.parse(JSON.stringify(p)), id: nuovoId()};
    for (const [a, b] of chiavi(p).map((k, i) => [k, chiavi(n)[i]])) { const x = await leggi(a); if (x) await scrivi(b, x); }
    o.push(n);
  }
  return o;
}
export async function spazio() {
  const l = await usa('file', 'readonly', (s) => s.getAll());
  return l.reduce((n, b) => n + (b.size || 0), 0);
}

// ---------------------------------------------------------------- indirizzi delle immagini
const url = new Map();
export async function indirizzo(k) {
  if (url.has(k)) return url.get(k);
  const b = await leggi(k);
  if (!b) return null;
  if (!url.has(k)) url.set(k, URL.createObjectURL(b));
  if (url.size > 80) { const [a, u] = url.entries().next().value; URL.revokeObjectURL(u); url.delete(a); }
  return url.get(k);
}
export function dimentica(k) { const u = url.get(k); if (u) { URL.revokeObjectURL(u); url.delete(k); } }

// ---------------------------------------------------------------- lavoro in background
class Operaio {
  attese = new Map(); n = 0;
  chiedi(op, arg, passa = []) {
    this.w ??= this.avvia();
    return new Promise((ok, no) => { const n = ++this.n; this.attese.set(n, {ok, no}); this.w.postMessage({n, op, arg}, passa); });
  }
  avvia() {
    const w = new Worker(new URL('operaio.js', import.meta.url), {type: 'module'});
    w.onmessage = ({data}) => { const a = this.attese.get(data.n); this.attese.delete(data.n); if (a) data.errore ? a.no(new Error(data.errore)) : a.ok(data.r); };
    w.onerror = (e) => { for (const a of this.attese.values()) a.no(new Error(e.message || 'Elaborazione non riuscita')); this.attese.clear(); this.w = null; };
    return w;
  }
}
export const occhio = new Operaio(), camera = new Operaio(), mani = new Operaio(); // foto intere, anteprima dal vivo, pagine

export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** iPhone tiene poca memoria per i canvas: si svuotano appena usati. */
export const libera = (c) => { c.width = c.height = 0; };
const jpeg = (c, q) => new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error('Immagine non salvata')), 'image/jpeg', q));

export async function apri(blob) {
  const u = URL.createObjectURL(blob), i = new Image();
  try { i.src = u; await i.decode(); return i; } catch { throw new Error('Questa immagine non si apre'); } finally { setTimeout(() => URL.revokeObjectURL(u), 2000); }
}
/** Disegna ridotto (a passi di metà, senza perdere le scritte sottili) su un canvas nuovo. */
export function ridotto(img, lato) {
  let w = img.naturalWidth || img.videoWidth || img.width, h = img.naturalHeight || img.videoHeight || img.height, s = img;
  const k = Math.min(1, lato / Math.max(w, h)), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
  while (w > W * 2 && h > H * 2) {
    const c = tela(Math.ceil(w / 2), Math.ceil(h / 2));
    c.getContext('2d').drawImage(s, 0, 0, c.width, c.height);
    if (s !== img) libera(s);
    s = c; w = c.width; h = c.height;
  }
  const c = tela(W, H), x = c.getContext('2d', {willReadFrequently: true});
  x.imageSmoothingQuality = 'high';
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.drawImage(s, 0, 0, W, H);
  if (s !== img) libera(s);
  return c;
}
export const punti = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer;

export async function trova(img, tessera) {
  const c = ridotto(img, 400), a = {dati: punti(c), w: c.width, h: c.height, tessera};
  libera(c);
  return occhio.chiedi('trova', a, [a.dati]);
}
/** Un filo più stretto, così non resta il bordo del tavolo. */
export const stringi = (q, f = 0.008) => { if (!q) return null; const cx = (q[0] + q[2] + q[4] + q[6]) / 4, cy = (q[1] + q[3] + q[5] + q[7]) / 4; return q.map((v, i) => v + ((i & 1 ? cy : cx) - v) * f); };

/** Salva la foto e cerca il foglio. Restituisce {file, quad, sicuro}. */
export async function acquisisci(img, {tessera, riserva} = {}) {
  const c = ridotto(img, SRC_MAX), file = 's_' + nuovoId();
  try {
    const s = await trova(c, tessera).catch(() => null);
    await scrivi(file, await jpeg(c, 0.93));
    return {file, quad: stringi(s ? s.quad : riserva || null), sicuro: !!(s && s.sicuro)};
  } finally { libera(c); }
}

const filtraCopie = new Map();
/** Pagina pronta su un canvas, con le firme. lato piccolo = anteprima veloce. */
export async function componi(p, lato, {firme = true, filtro = p.filtro} = {}) {
  const foto = [];
  for (const f of p.foto) {
    const b = await leggi(f.file);
    if (!b) throw new Error('Manca la foto originale');
    const c = ridotto(await apri(b), lato < 1000 ? Math.min(SRC_MAX, lato * 2) : SRC_MAX);
    foto.push({dati: punti(c), w: c.width, h: c.height, quad: f.quad});
    libera(c);
  }
  const r = await mani.chiedi('pagina', {foto, lato: p.tessera && lato === OUT_MAX ? 3508 : lato, rot: p.rot, tessera: p.tessera, filtro, ombre: p.ombre, dita: p.dita}, foto.map((f) => f.dati));
  const c = tela(r.w, r.h), x = c.getContext('2d');
  x.putImageData(new ImageData(new Uint8ClampedArray(r.dati), r.w, r.h), 0, 0);
  if (firme) for (const s of p.firme) await disegnaFirma(x, s, r.w, r.h);
  return c;
}
async function disegnaFirma(x, s, W, H) {
  let i = filtraCopie.get(s.img);
  if (!i) { i = new Image(); i.src = s.img; await i.decode(); filtraCopie.set(s.img, i); }
  const w = s.w * W, h = w * i.naturalHeight / i.naturalWidth;
  x.save(); x.translate(s.cx * W, s.cy * H); x.rotate(s.rot * Math.PI / 180); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore();
}

// coda: una pagina alla volta, vale solo l'ultima richiesta
let coda = Promise.resolve();
const inCorso = new Map();
export const occupata = (p) => inCorso.has(p.id);
export function prepara(d, p) {
  const giro = (p.giro = (p.giro || 0) + 1);
  p.daFare = true;
  const l = coda.then(async () => {
    if (p.giro !== giro || !d.pagine.includes(p)) return;
    try {
      const c = await componi(p, OUT_MAX), t = ridotto(c, MINI);
      await scrivi('p_' + p.id, await jpeg(c, 0.92));
      await scrivi('t_' + p.id, await jpeg(t, 0.8));
      p.w = c.width; p.h = c.height; p.ver++; p.errore = null;
      libera(c); libera(t); dimentica('p_' + p.id); dimentica('t_' + p.id);
    } catch (e) { p.errore = e.message; }
    if (p.giro === giro) { inCorso.delete(p.id); p.daFare = false; }
    if (d.pagine.includes(p)) await salva(d);
    avvisa(d, p);
  });
  inCorso.set(p.id, l); coda = l.catch(() => {}); avvisa(d, p);
  return l;
}
export const pronte = (pagine) => Promise.all(pagine.map((p) => inCorso.get(p.id)));

// ---------------------------------------------------------------- esportazione
const LATO = [3600, 2200, 1500], QUAL = [0.92, 0.82, 0.68];
export const nomeFile = (n) => (n.replace(/[\\/:*?"<>|\n\r\t]/g, '_').trim() || 'Documento').slice(0, 80);

export function filigrana(c, testo) {
  const t = testo.trim(), x = c.getContext('2d'), {width: w, height: h} = c, s = Math.max(12, w / 16);
  if (!t) return;
  x.save(); x.fillStyle = 'rgba(120,120,120,.27)'; x.font = `bold ${s}px -apple-system, Helvetica, Arial, sans-serif`;
  const passo = x.measureText(t).width + s * 2.5, riga = s * 3.6, diag = Math.hypot(w, h);
  x.translate(w / 2, h / 2); x.rotate(-Math.PI / 6); x.translate(-w / 2, -h / 2);
  for (let y = h / 2 - diag / 2, r = 0; y < h / 2 + diag / 2 + riga; y += riga, r++) for (let X = w / 2 - diag / 2 - passo + (r & 1 ? passo / 2 : 0); X < w / 2 + diag / 2; X += passo) x.fillText(t, X, y);
  x.restore();
}
/** Immagine finale di una pagina con filigrana, bianco e nero e margini. */
export async function immagine(p, {qualita = 0, filigrana: f = '', grigio = false, margine = 0} = {}) {
  await pronte([p]);
  const b = await leggi('p_' + p.id);
  if (!b) throw new Error(p.errore || 'Una pagina non è pronta');
  if (!f && !grigio && !margine && qualita === 0) return {blob: b, w: p.w, h: p.h};
  let c = ridotto(await apri(b), LATO[qualita]);
  if (f) filigrana(c, f);
  if (grigio || margine) {
    const m = margine ? Math.round(Math.min(c.width, c.height) * 0.06) : 0, o = tela(c.width + 2 * m, c.height + 2 * m), x = o.getContext('2d', {willReadFrequently: true});
    x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, m, m); libera(c); c = o;
    if (grigio) { const d = x.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = 0.213 * a[i] + 0.715 * a[i + 1] + 0.072 * a[i + 2]; x.putImageData(d, 0, 0); }
  }
  const r = {blob: await jpeg(c, QUAL[qualita]), w: c.width, h: c.height};
  libera(c);
  return r;
}
export async function esporta(d, pagine, o, avanti = () => {}) {
  const base = nomeFile(o.nome || d.nome), im = [];
  for (const [i, p] of pagine.entries()) { avanti(`Pagina ${i + 1} di ${pagine.length}`); im.push(await immagine(p, o)); }
  if (o.formato === 'jpg') return im.map((x, i) => new File([x.blob], im.length > 1 ? `${base} ${i + 1}.jpg` : `${base}.jpg`, {type: 'image/jpeg'}));
  const {creaPdf} = await import('./pdf.js');
  const pagineP = [];
  for (const x of im) pagineP.push({jpeg: new Uint8Array(await x.blob.arrayBuffer()), w: x.w, h: x.h});
  return [new File([await creaPdf({titolo: o.nome || d.nome, pagine: pagineP, foglio: o.foglio, password: o.password})], base + '.pdf', {type: 'application/pdf'})];
}
