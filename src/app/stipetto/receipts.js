// Ricevute: le conserva (APK: file nel telefono · altrimenti nel browser, IndexedDB · in più sul
// mini PC se usi il server di casa), le legge in automatico (OCR Tesseract, tutto sul dispositivo,
// niente internet) e ne ricava totale, data, negozio, articoli e categoria.
import { guessCategory, tidyMerchant } from './categorize.js';
import { todayISO, addDaysISO, isISODate, round2, IPHONE, saveFile } from './util.js';

const nat = () => (window.StipettoNative && window.StipettoNative.putReceipt ? window.StipettoNative : null);
const abs = (p) => new URL(p, location.href).href;

/* ---------------- base64 ---------------- */
export async function blobToBase64(blob) {
  const u8 = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
export function base64ToBlob(b64, type) {
  const bin = atob(b64);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new Blob([u8], { type });
}

/* ---------------- Archivio ---------------- */
let dbp = null;
function idb() {
  dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open('stipetto-receipts', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function idbOp(mode, fn) {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction('files', mode);
    const req = fn(tx.objectStore('files'));
    tx.oncomplete = () => res(req ? req.result : undefined);
    tx.onerror = () => rej(tx.error);
  });
}

let serverMode = false;
export function setServerMode(on) { serverMode = !!on; }
const srvUrl = (key) => `api/receipts/${encodeURIComponent(key)}`;

async function putFile(key, blob) {
  const n = nat();
  if (n) { if (!n.putReceipt(key, await blobToBase64(blob))) throw new Error('memoria del telefono piena?'); }
  else {
    // Safari a volte rifiuta i Blob in IndexedDB (per esempio in navigazione privata): lì salvo i byte
    const valore = IPHONE ? { dati: await blob.arrayBuffer(), tipo: blob.type } : blob;
    await idbOp('readwrite', (st) => st.put(valore, key));
  }
  if (serverMode) {
    fetch(srvUrl(key), { method: 'PUT', headers: { 'Content-Type': blob.type || 'application/octet-stream' }, body: blob }).catch(() => {});
  }
}
async function getFile(key, type) {
  const n = nat();
  if (n) {
    const b64 = n.getReceipt(key);
    if (b64) return base64ToBlob(b64, type);
  } else {
    const b = await idbOp('readonly', (st) => st.get(key)).catch(() => null);
    if (b) return b.dati ? new Blob([b.dati], { type: b.tipo || type }) : b;
  }
  if (serverMode) {
    const r = await fetch(srvUrl(key)).catch(() => null);
    if (r?.ok) {
      const b = await r.blob();
      if (!n) idbOp('readwrite', (st) => st.put(b, key)).catch(() => {});
      return b;
    }
  }
  return null;
}
async function deleteFile(key) {
  const n = nat();
  if (n) n.deleteReceipt(key);
  else await idbOp('readwrite', (st) => st.delete(key)).catch(() => {});
  if (serverMode) fetch(srvUrl(key), { method: 'DELETE', headers: { 'Content-Type': 'application/json' } }).catch(() => {});
}

/** Salva la ricevuta (file originale + anteprima per i PDF). Restituisce il riferimento da mettere nella spesa. */
export async function saveReceipt(id, prepared) {
  await putFile(id, prepared.blob);
  if (prepared.preview) await putFile(id + '.preview', prepared.preview);
  return { id, type: prepared.blob.type, name: prepared.name, size: prepared.blob.size, preview: !!prepared.preview };
}
export const loadReceipt = (ref) => getFile(ref.id, ref.type);
/** Immagine da mostrare: la foto stessa o l'anteprima del PDF. */
export const loadReceiptImage = (ref) => (ref.type.startsWith('image/') ? getFile(ref.id, ref.type) : ref.preview ? getFile(ref.id + '.preview', 'image/jpeg') : Promise.resolve(null));
export async function deleteReceipt(ref) { await deleteFile(ref.id); if (ref.preview) await deleteFile(ref.id + '.preview'); }

const extOf = (type) => (type === 'application/pdf' ? 'pdf' : type === 'image/png' ? 'png' : 'jpg');

/**
 * Salva una copia: nell'APK va in Galleria (foto) o in Download (PDF); nel browser si scarica.
 * src è il riferimento salvato nella spesa oppure una ricevuta appena preparata ({ blob }).
 */
export async function exportReceipt(src, baseName) {
  const blob = src.blob || (await loadReceipt(src));
  if (!blob) throw new Error('ricevuta non trovata su questo dispositivo');
  const type = blob.type || src.type || 'image/jpeg';
  const name = `${baseName.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'ricevuta'}.${extOf(type)}`;
  const n = window.StipettoNative;
  if (n?.saveToGallery) {
    const where = n.saveToGallery(name, type, await blobToBase64(blob));
    if (where) return where; // "gallery" | "downloads" | "picker"
    throw new Error('salvataggio non riuscito');
  }
  if (IPHONE) return saveFile(name, blob.type ? blob : new Blob([blob], { type }), { foto: true });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'download';
}

/* ---------------- Immagini ---------------- */
async function loadImage(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode(); // il browser applica già la rotazione EXIF delle foto
    return img;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
}
function toCanvas(img, maxSide) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const k = Math.min(1, maxSide / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
const canvasBlob = (c, type = 'image/jpeg', q = 0.85) => new Promise((res) => c.toBlob(res, type, q));

/** Scala di grigi + contrasto: lo scontrino diventa più leggibile per l'OCR. */
function enhance(canvas) {
  const ctx = canvas.getContext('2d');
  const im = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = im.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) {
    const g = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
    d[i] = g; hist[g | 0]++;
  }
  const total = d.length / 4;
  let lo = 0, hi = 255, acc = 0;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > total * 0.02) { lo = v; break; } }
  acc = 0;
  for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > total * 0.02) { hi = v; break; } }
  // Pagine quasi tutte bianche (ricevute digitali): il testo è meno del 2%, non devo "bruciarlo"
  lo = Math.min(lo, 110);
  hi = Math.max(hi, 170);
  const span = hi - lo;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.max(0, Math.min(255, ((d[i] - lo) * 255) / span));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(im, 0, 0);
  return canvas;
}

/* ---------------- PDF ---------------- */
let pdfjsP = null;
function loadScript(src) {
  return new Promise((res, rej) => {
    const s = Object.assign(document.createElement('script'), { src, onload: res, onerror: () => rej(new Error('impossibile caricare ' + src)) });
    document.head.append(s);
  });
}
async function pdfToImageAndText(file) {
  const n = window.StipettoNative;
  if (n?.renderPdf) {
    // APK: Android disegna la prima pagina del PDF
    const b64 = n.renderPdf(await blobToBase64(file));
    if (!b64) throw new Error('PDF non leggibile');
    return { image: base64ToBlob(b64, 'image/png'), text: '' };
  }
  // Browser: pdf.js, incluso nell'app (niente siti esterni)
  pdfjsP ??= loadScript('vendor/pdfjs/pdf.min.js').then(() => {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = abs('vendor/pdfjs/pdf.worker.min.js');
    return window.pdfjsLib;
  });
  const pdfjs = await pdfjsP;
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  const lines = [];
  for (let p = 1; p <= Math.min(2, pdf.numPages); p++) {
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    const rows = new Map();
    for (const it of tc.items) {
      const y = Math.round(it.transform[5] / 3);
      if (!rows.has(y)) rows.set(y, []);
      rows.get(y).push(it);
    }
    [...rows.entries()].sort((a, b) => b[0] - a[0]).forEach(([, its]) => lines.push(its.sort((a, b) => a.transform[4] - b.transform[4]).map((i) => i.str).join(' ')));
  }
  const page = await pdf.getPage(1);
  const vp = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(3, 1600 / vp.width) });
  const c = document.createElement('canvas');
  c.width = viewport.width; c.height = viewport.height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  return { image: await canvasBlob(c, 'image/png'), text: lines.join('\n') };
}

/* ---------------- OCR (Tesseract, incluso nell'app) ---------------- */
let workerP = null;
let onProgress = null;
function getWorker() {
  workerP ??= (async () => {
    await loadScript('vendor/tesseract/tesseract.min.js');
    const w = await window.Tesseract.createWorker('ita', 1, {
      workerPath: abs('vendor/tesseract/worker.min.js'),
      corePath: abs('vendor/tesseract/tesseract-core-simd-lstm.js'),
      langPath: abs('vendor/tesseract/lang'),
      gzip: true,
      workerBlobURL: false,
      cacheMethod: 'none',
      logger: (m) => onProgress?.(m),
    });
    // 4 = una colonna di testo di grandezza variabile: com'è fatto uno scontrino
    await w.setParameters({ tessedit_pageseg_mode: '4', preserve_interword_spaces: '1' });
    return w;
  })().catch((e) => { workerP = null; throw e; });
  return workerP;
}

/**
 * Prepara un file scelto dall'utente: foto compressa (o PDF originale + anteprima),
 * testo letto e dati riconosciuti. progress(fase, 0..1) per la barra di avanzamento.
 */
export async function processReceipt(file, progress = () => {}) {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  const name = file.name || (isPdf ? 'ricevuta.pdf' : 'ricevuta.jpg');
  let blob, preview = null, ocrSource, text = '';
  progress('Preparo la ricevuta', 0.03);
  if (isPdf) {
    const r = await pdfToImageAndText(file);
    blob = new Blob([await file.arrayBuffer()], { type: 'application/pdf' });
    const img = await loadImage(r.image);
    preview = await canvasBlob(toCanvas(img, 1600), 'image/jpeg', 0.85);
    text = r.text;
    ocrSource = img;
  } else {
    const img = await loadImage(file);
    blob = await canvasBlob(toCanvas(img, 2000), 'image/jpeg', 0.86); // foto leggera ma ben leggibile
    ocrSource = img;
  }
  if (text.replace(/\s/g, '').length < 40) {
    progress('Leggo la ricevuta', 0.08);
    const canvas = enhance(toCanvas(ocrSource, 2400));
    onProgress = (m) => {
      if (m.status === 'recognizing text') progress('Leggo la ricevuta', 0.25 + m.progress * 0.73);
      else if (/load|initializ/i.test(m.status)) progress('Avvio il lettore', 0.08 + (m.progress || 0) * 0.15);
    };
    const worker = await getWorker();
    const { data } = await worker.recognize(canvas);
    onProgress = null;
    text = data.text || '';
  }
  progress('Fatto', 1);
  return { blob, preview, name, text, parsed: parseReceipt(text) };
}

/* ---------------- Riconoscimento dei dati ---------------- */
// Il primo gruppo è il carattere prima del numero: un lookbehind fermerebbe l'app sugli iPhone prima di iOS 16.4
const AMT = /(^|[^\d,.])(\d{1,3}(?:[.\s]\d{3})+|\d+)\s?[,.]\s?(\d{2})(?![\d%])/g;
const amountsIn = (line) => [...line.matchAll(AMT)].map((m) => round2(parseFloat(m[2].replace(/[.\s]/g, '') + '.' + m[3]))).filter((v) => v > 0 && v < 100000);

const STRONG = /(totale\s*(complessivo|euro|eur|documento|da\s*pagare|pagato|ordine|€)|importo\s*(pagato|totale|da\s*pagare|transazione)|tot\.?\s*complessivo|pagamento\s*(elettronico|carta|bancomat)|totale\b|\btotal\b|\bimporto\b)/i;
const PRIORITY = /(totale\s*complessivo|importo\s*pagato|totale\s*euro|totale\s*eur\b|totale\s*documento|totale\s*pagato|totale\s*ordine|total\s*paid|totale\s*da\s*pagare)/i;
const NOT_TOTAL = /(sub\s*-?\s*tot|subtotal|\biva\b|imponibile|resto|sconto|risparmi|punti|non\s*riscosso|di\s*cui|contante|n\.?\s*pezzi|articoli)/i;
const SKIP_ITEM = /(tot|iva|imponibile|resto|contante|bancomat|carta|pagamento|elettronico|euro\s*$|importo|sconto|resto|scontrino|documento|operatore|cassa|p\.?\s*iva|c\.?\s*f\.|tel\b|www|grazie|arrivederci|transazione|autorizz|^\W*$)/i;
const HEADER_BAD = /(via\b|viale|piazza|corso|p\.?\s*iva|partita|c\.?\s*f\.|tel\b|fax|www|http|@|documento|commerciale|scontrino|vendita|cassa|operatore|fiscale|^\d|cap\b|\d{5})/i;

function pickDate(text) {
  const today = todayISO();
  const oldest = addDaysISO(today, -800);
  for (const m of text.matchAll(/(?:^|\D)(\d{1,2})\s?[/.\-]\s?(\d{1,2})\s?[/.\-]\s?(\d{2,4})(?!\d)/g)) {
    const d = +m[1], mo = +m[2];
    let y = +m[3];
    if (y < 100) y += 2000;
    if (d < 1 || d > 31 || mo < 1 || mo > 12) continue;
    const iso = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (isISODate(iso) && iso <= addDaysISO(today, 1) && iso >= oldest) return iso;
  }
  return null;
}

const BRANDS = /\b(esselunga|conad|coop|carrefour|lidl|eurospin|pam|despar|aldi|penny|iper|bennet|tigros|crai|sigma|todis|famila|naturasi|mcdonald'?s?|burger ?king|kfc|deliveroo|glovo|just ?eat|starbucks|autogrill|trenitalia|italo|eni|q8|esso|tamoil|shell|ip|amazon|zalando|shein|temu|aliexpress|ikea|decathlon|zara|h&m|primark|mediaworld|unieuro|euronics|ebay|vinted|douglas|sephora|kiko|tigot[aà]|acqua ?& ?sapone|ovs|bershka|feltrinelli|mondadori|leroy ?merlin|obi|netflix|spotify|apple|google|uber|bolt|ryanair|easyjet|flixbus)\b/i;

export function parseReceipt(raw) {
  const lines = String(raw || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/[|_~]+/g, ' ').replace(/(\d)\s+([,.])\s*(\d{2})\b/g, '$1$2$3').replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 1);

  // Totale: righe con "totale / importo pagato…", poi il valore più ricorrente
  const cands = [];
  let firstTotalLine = lines.length;
  lines.forEach((l, i) => {
    if (!STRONG.test(l) || NOT_TOTAL.test(l)) return;
    let a = amountsIn(l);
    if (!a.length && lines[i + 1]) a = amountsIn(lines[i + 1]);
    if (!a.length) return;
    firstTotalLine = Math.min(firstTotalLine, i);
    cands.push({ v: a[a.length - 1], w: PRIORITY.test(l) ? 3 : 1 });
  });
  let amount = null, confident = false;
  if (cands.length) {
    const score = new Map();
    cands.forEach((c) => score.set(c.v, (score.get(c.v) || 0) + c.w));
    amount = [...score.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
    confident = true;
  } else {
    const all = lines.filter((l) => !NOT_TOTAL.test(l)).flatMap(amountsIn);
    if (all.length) amount = Math.max(...all);
  }

  // Negozio: un marchio conosciuto, altrimenti la prima riga "sensata" in cima
  let merchant = '';
  const brand = BRANDS.exec(lines.join(' '));
  if (brand) merchant = tidyMerchant(brand[0].toUpperCase());
  if (!merchant) {
    const head = lines.slice(0, 6).find((l) => !HEADER_BAD.test(l) && (l.match(/\p{L}/gu) || []).length >= 3 && (l.match(/\p{L}/gu) || []).length / l.length > 0.55 && l.length <= 40);
    if (head) merchant = tidyMerchant(head.toUpperCase());
  }

  // Articoli: righe "descrizione … prezzo" prima del totale
  const items = [];
  for (let i = 1; i < Math.min(firstTotalLine, lines.length); i++) {
    const l = lines[i];
    if (SKIP_ITEM.test(l) || HEADER_BAD.test(l)) continue;
    const a = amountsIn(l);
    if (!a.length) continue;
    const desc = l.replace(AMT, '$1').replace(/\b\d+([,.]\d+)?\s?%/g, '').replace(/\b(eur|euro)\b/gi, '').replace(/[€*#]/g, '').replace(/^\W*\d*\s*[xX]?\s*/, '').replace(/\s+/g, ' ').trim();
    if ((desc.match(/\p{L}/gu) || []).length < 3) continue;
    items.push(desc.charAt(0).toUpperCase() + desc.slice(1).toLowerCase());
    if (items.length >= 8) break;
  }

  const date = pickDate(lines.join('\n'));
  const cat = guessCategory(`${merchant} ${items.join(' ')} ${lines.slice(0, 8).join(' ')}`);
  const note = [merchant, items.length ? items.slice(0, 4).join(', ') + (items.length > 4 ? ` +${items.length - 4}` : '') : '']
    .filter(Boolean).join(': ').slice(0, 140);
  return { amount, date, merchant, items, cat, note, confident };
}
