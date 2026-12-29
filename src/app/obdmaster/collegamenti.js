// Adattatori veri. Ci si parla solo dall'app installata, attraverso window.guscio: Safari non ha Bluetooth né socket.
import {Errore, Transport} from './motore.js';

/** I nomi tipici degli adattatori OBD: servono solo a metterli in cima all'elenco. */
const NOMI = ['obd', 'elm327', 'vlink', 'v-link', 'vgate', 'icar', 'nexas', 'nexlink', 'autophix', 'veepeak', 'konnwei', 'carista', 'unicarscan', 'car scanner', 'lelink'];
export const sembraObd = (nome) => NOMI.some((n) => nome.toLowerCase().includes(n));

/** Non esiste un profilo seriale standard: prima i servizi dei produttori più comuni, poi il primo che sa ricevere e trasmettere. */
const NOTI = ['FFF0', 'FFE0', '18F0', 'E7810A71', '49535343', '6E400001'];
const corto = (u) => u.toUpperCase().replace(/^0000([0-9A-F]{4})-0000-1000-8000-00805F9B34FB$/, '$1');

const errore = (e) => Object.assign(new Errore(e?.message || 'Errore di comunicazione'), {codice: e?.codice});

/** Un solo adattatore alla volta: il prossimo collegamento aspetta che il precedente sia davvero chiuso, ma non all'infinito. */
let libero = Promise.resolve();

export class Ble extends Transport {
  #b = null; #canale = null; #passo = 20; #apro = false; #libera = () => {};
  constructor(id, nome) { super(); this.id = id; this.nome = nome; }
  label() { return this.nome; }
  async open() {
    this.#apro = true;
    const prima = libero;
    libero = new Promise((ok) => { this.#libera = ok; });
    try {
      let t;
      await Promise.race([prima, new Promise((ok) => { t = setTimeout(ok, 16000); })]);
      clearTimeout(t);
      this.#vivo();
      const b = this.#b = await window.guscio.ble.connetti(this.id, {scadenza: 15});
      b.alChiudere = () => { this.fail(new Errore("Collegamento perso con l'adattatore")); this.#libera(); };
      this.#vivo();
      this.#passo = Math.max(20, b.massimo || 20);
      this.#canale = scegli(await b.servizi());
      if (!this.#canale) throw new Errore(`${this.nome} non è un adattatore OBD che so usare.`);
      await b.ascolta(this.#canale.servizio, this.#canale.riceve, (d) => this.received(d));
      this.#vivo();
      this.#apro = false;
    } catch (e) {
      this.#apro = false;
      this.shutdown();
      throw e instanceof Errore ? e : e?.codice === 'scaduto' ? new Errore(`Non riesco a collegarmi a ${this.nome}. Avvicinati e controlla che sia inserito nella presa.`) : errore(e);
    }
  }
  /** L'utente può annullare mentre l'iPhone sta ancora aprendo il collegamento. */
  #vivo() { if (!this.alive) throw new Errore('Connessione chiusa'); }
  async write(dati) {
    const {servizio, trasmette, risposta} = this.#canale;
    for (let i = 0; i < dati.length; i += this.#passo) {
      if (!this.alive) throw new Errore("Collegamento perso con l'adattatore");
      try { await this.#b.scrivi(servizio, trasmette, dati.slice(i, i + this.#passo), {risposta}); } catch (e) { this.fail(errore(e)); throw errore(e); }
    }
  }
  shutdown() {
    if (this.#apro) return;
    const b = this.#b;
    this.#b = null;
    Promise.resolve(b?.chiudi()).catch(() => {}).then(this.#libera);
  }
}

/** {servizio, riceve, trasmette, risposta} oppure null. */
export function scegli(servizi) {
  const coppia = (s) => {
    const rx = s.caratteristiche.find((c) => c.notifica), tx = s.caratteristiche.find((c) => c.scrivi || c.scriviSenza);
    return rx && tx ? {servizio: s.uuid, riceve: rx.uuid, trasmette: tx.uuid, risposta: !tx.scriviSenza} : null;
  };
  // 1800 e 1801 sono i servizi generici presenti su ogni dispositivo.
  const ordine = [...NOTI.flatMap((n) => servizi.filter((s) => corto(s.uuid).startsWith(n))), ...servizi.filter((s) => !['1800', '1801'].includes(corto(s.uuid)))];
  for (const s of ordine) { const c = coppia(s); if (c) return c; }
  return null;
}

export class Tcp extends Transport {
  #c = null;
  constructor(host, porta, secondi = 8) { super(); this.host = host; this.porta = porta; this.secondi = secondi; }
  label() { return 'Wi-Fi ' + this.host; }
  async open() {
    try { this.#c = await window.guscio.tcp.connetti({host: this.host, porta: this.porta, scadenza: this.secondi}); } catch (e) {
      throw ['negato', 'non-dichiarato', 'non-disponibile'].includes(e?.codice) ? errore(e)
        : new Errore(`Nessuna risposta da ${this.host}, porta ${this.porta}. Controlla che l'iPhone sia collegato alla rete Wi-Fi dell'adattatore e che, in Impostazioni, a OBD Master sia permessa la rete locale.`);
    }
    // L'utente può aver annullato nel frattempo.
    if (!this.alive) { this.shutdown(); throw new Errore('Connessione chiusa'); }
    this.#leggi();
  }
  async #leggi() {
    try { for (let d; (d = await this.#c.ricevi());) this.received(d); } catch { /* il motivo non cambia cosa può fare chi legge */ }
    this.fail(new Errore("Collegamento perso con l'adattatore"));
  }
  async write(dati) {
    if (!this.alive) throw new Errore("Collegamento perso con l'adattatore");
    try { await this.#c.invia(dati); } catch (e) { this.fail(errore(e)); throw errore(e); }
  }
  shutdown() { this.#c?.chiudi().catch(() => {}); }
}

export async function cercaBle(secondi) {
  try { return await window.guscio.ble.cerca({secondi}); } catch (e) { throw errore(e); }
}
