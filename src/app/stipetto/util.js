// Piccole utility condivise: formattazione, date, parsing importi.

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sum = (arr, f = (x) => x.amount) => round2(arr.reduce((s, x) => s + (Number(f(x)) || 0), 0));

const nfEur = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
const nf2 = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt = (n) => nfEur.format(round2(n));
export const fmtPlain = (n) => nf2.format(round2(n));

/**
 * Interpreta un importo scritto a mano. Accetta virgola o punto come decimale
 * e piccole espressioni come in Excel: "12,5+8", "=19.90+4.5", "3*4,5".
 * Restituisce NaN se non valido. Nessun eval.
 */
export function parseAmount(src) {
  if (src == null) return NaN;
  const s = String(src).trim().replace(/^=/, '').replace(/[\s€]/g, '').replace(/,/g, '.').replace(/x/gi, '*');
  if (!s) return NaN;
  let i = 0;
  const peek = () => s[i];
  const expr = () => {
    let v = term();
    while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? v + r : v - r; }
    return v;
  };
  const term = () => {
    let v = factor();
    while (peek() === '*' || peek() === '/') { const op = s[i++]; const r = factor(); v = op === '/' ? v / r : v * r; }
    return v;
  };
  const factor = () => {
    if (peek() === '-') { i++; return -factor(); }
    if (peek() === '+') { i++; return factor(); }
    if (peek() === '(') { i++; const v = expr(); if (peek() !== ')') throw 0; i++; return v; }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (!m) throw 0;
    i += m[0].length;
    return parseFloat(m[0]);
  };
  try {
    const v = expr();
    return i === s.length && Number.isFinite(v) ? round2(v) : NaN;
  } catch { return NaN; }
}
export const hasOperator = (s) => /\d\s*[-+*/x]\s*[\d(]/i.test(String(s || ''));

// ---- Date (sempre stringhe locali YYYY-MM-DD, niente fusi orari) ----
const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const todayISO = () => toISO(new Date());
export const addDaysISO = (s, n) => { const d = fromISO(s); d.setDate(d.getDate() + n); return toISO(d); };
export const addMonthsISO = (s, n) => {
  const d = fromISO(s); const day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return toISO(d);
};
export const daysBetween = (a, b) => Math.round((fromISO(b) - fromISO(a)) / 86400000);
export const isISODate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

export const shortDate = (s) => fromISO(s).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
export const monthName = (s) => fromISO(s).toLocaleDateString('it-IT', { month: 'long' });
export const monthYear = (s) => { const t = fromISO(s).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); };
export function dayHeading(s, today) {
  if (s === today) return 'Oggi';
  if (s === addDaysISO(today, -1)) return 'Ieri';
  const sameYear = s.slice(0, 4) === today.slice(0, 4);
  return fromISO(s).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) });
}

// ---- Edizione per iPhone (cartella ios/web: Safari, oppure l'app .ipa se c'è window.guscio) ----
export const IPHONE = typeof document !== 'undefined' && document.documentElement.dataset.edizione === 'iphone';
/** Su iPhone: aperta dall'icona nella Home (o dall'ipa) e non dentro Safari */
export const inHome = () => !!window.guscio || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/**
 * Salva un file su iPhone. Nell'ipa: selettore di File (foto: foglio di condivisione, con «Salva immagine»).
 * In Safari: foglio di condivisione, con «Salva su File» e «Salva immagine»; se non si può, download.
 * Restituisce 'salvato', 'scaricato' o 'annullato'.
 */
export async function saveFile(name, blob, { foto = false } = {}) {
  if (window.guscio) {
    const ok = foto
      ? await window.guscio.condividi({ file: [{ nome: name, dati: blob }] })
      : await window.guscio.salva({ nome: name, dati: blob });
    return ok ? 'salvato' : 'annullato';
  }
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'salvato'; }
    catch (e) { if (e.name === 'AbortError') return 'annullato'; /* altrimenti provo a scaricarlo */ }
  }
  downloadBlob(name, blob);
  return 'scaricato';
}
function downloadBlob(name, blob) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---- Varie ----
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
export function haptic(pattern = 8) {
  try {
    if (window.StipettoNative?.haptic) window.StipettoNative.haptic(); // vibrazione di sistema nell'APK
    else if (window.guscio) window.guscio.vibra('leggera').catch(() => {}); // app .ipa per iPhone
    else navigator.vibrate?.(pattern);
  } catch { /* non supportato */ }
}
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
/** true quando l'app gira dentro l'APK Android */
export const isNativeApp = () => typeof window !== 'undefined' && !!window.StipettoNative;

export function download(name, text, type) {
  // Nell'APK il salvataggio lo fa Android (scegli tu dove mettere il file)
  if (isNativeApp()) { window.StipettoNative.saveFile(name, type, text); return; }
  if (IPHONE) return saveFile(name, new Blob([text], { type }));
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
