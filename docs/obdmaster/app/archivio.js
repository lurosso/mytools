// Preferenze, nomi e cronologia. Tutto resta su questo dispositivo.
import {u16} from './motore.js';

const PREFISSO = 'obdmaster.', TIENI = 300;
const leggi = (k) => { try { return localStorage.getItem(PREFISSO + k); } catch { return null; } };
const scrivi = (k, v) => { try { if (v === null) localStorage.removeItem(PREFISSO + k); else localStorage.setItem(PREFISSO + k, v); } catch { /* memoria piena o negata: si va avanti senza */ } };

let base = null;
const apri = () => base ??= new Promise((ok, no) => {
  const r = indexedDB.open('obdmaster', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('cronologia', {autoIncrement: true});
  r.onsuccess = () => { r.result.onclose = r.result.onversionchange = () => { r.result.close(); base = null; }; ok(r.result); };
  r.onerror = r.onblocked = () => no(r.error ?? new Error('Archivio non disponibile'));
});
/** Al ritorno dal sottofondo iOS a volte chiude l'archivio: in quel caso si riapre e si riprova una volta. */
async function fai(modo, lavoro) {
  for (let prova = 0; ; prova++) {
    try {
      const db = await apri();
      return await new Promise((ok, no) => {
        const t = db.transaction('cronologia', modo, {durability: 'strict'}), r = lavoro(t.objectStore('cronologia'));
        t.oncomplete = () => ok(r?.result);
        t.onabort = t.onerror = () => no(t.error ?? new Error('Archivio non disponibile'));
      });
    } catch (e) {
      base = null;
      if (prova) throw e;
    }
  }
}

export const archivio = {
  testo: (k, senza = '') => leggi(k) ?? senza,
  metti: (k, v) => scrivi(k, String(v)),
  /** La scrittura parte disattivata: l'utente la accende sapendo cosa comporta. */
  get scrittura() { return leggi('scrittura') === '1'; },
  set scrittura(si) { scrivi('scrittura', si ? '1' : null); },

  // ---- nomi dati dall'utente
  nome: (modulo, cosa) => leggi(`${modulo}/${cosa}`),
  chiama: (modulo, cosa, testo) => scrivi(`${modulo}/${cosa}`, testo.trim() || null),
  /** Dati (DID) che l'utente ha aggiunto a una centralina. */
  dati: (modulo) => (leggi(modulo + '/dati') ?? '').split(',').filter(Boolean).map((x) => parseInt(x, 16)),
  mettiDati: (modulo, lista) => scrivi(modulo + '/dati', [...new Set(lista)].sort((a, b) => a - b).map(u16).join(',') || null),

  // ---- cronologia
  /** Per le modifiche va attesa prima di scrivere sull'auto: il valore originale deve essere già al sicuro. */
  aggiungi: (o) => fai('readwrite', (s) => s.add(o)),
  svuota: () => fai('readwrite', (s) => s.clear()),
  /** Voci dalla più recente, con gli esiti già abbinati alle modifiche. */
  async tutte() {
    const esiti = new Map(), fuori = [];
    for (const o of (await fai('readonly', (s) => s.getAll())).reverse()) {
      if (o.kind === 'result') esiti.set(o.of, o.result); else fuori.push(esiti.has(o.time) ? {...o, result: esiti.get(o.time)} : o);
    }
    return fuori;
  },
  /** Sfoltisce le scansioni più vecchie; i backup delle modifiche non si cancellano mai da soli. */
  async sfoltisci() {
    const chiavi = await fai('readonly', (s) => s.getAllKeys());
    if (chiavi.length <= TIENI) return;
    const voci = await fai('readonly', (s) => s.getAll()), via = chiavi.slice(0, -TIENI).filter((_, i) => voci[i].kind !== 'write' && voci[i].kind !== 'result');
    if (via.length) await fai('readwrite', (s) => { for (const k of via) s.delete(k); });
  },
};
