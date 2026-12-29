// Stato dell'app: un'auto, una richiesta alla volta, l'interfaccia che osserva. Come Session della versione Android.
import {archivio} from './archivio.js';
import {Ble, Tcp} from './collegamenti.js';
import {Cancelled, Car, Dtc, Errore, Uncertain, esa, uguali} from './motore.js';
import {CHIP, Sim} from './sim.js';

let tabella = null;
/** Elenco dei codici: si carica una volta sola, funziona anche senza rete. */
export const codici = () => tabella ??= fetch('dtc.txt').then((r) => { if (!r.ok) throw new Error(); return r.text(); }).catch(() => { tabella = null; return ''; });
const spiega = (e) => (e instanceof Errore ? e.message || 'Errore di comunicazione' : 'Errore imprevisto: ' + (e?.message ?? e));

export const sessione = {
  /** 'SPENTA', 'COLLEGO' o 'ACCESA'. */
  stato: 'SPENTA', auto: null, demo: false, avanzamento: 0, passo: '', scansiona: false,
  /** Chi viene avvisato quando qualcosa cambia, e chi mostra cosa è andato storto: {titolo, testo, codice, perso}. */
  cambiata: () => {}, guaio: () => {},
  ferma: false, registro: '', fila: Promise.resolve(), attesa: [], ultimo: 0,

  get accesa() { return this.stato === 'ACCESA'; },
  puoScrivere(m) { return this.accesa && archivio.scrittura && m.writable(this.auto.adapter, this.auto.sfd); },

  // ---- collegamento

  /** Avanzamento di un lavoro lungo: vale solo finché l'auto è ancora quella, poi il lavoro si ferma. */
  segui(c) {
    return {
      step: async (f, testo) => {
        if (this.auto !== c) return;
        this.avanzamento = f;
        this.passo = testo;
        if (c.pausable) await this.servi();
        // Al massimo una ventina di aggiornamenti al secondo: l'occhio non ne vede di più.
        const t = performance.now();
        if (t - this.ultimo < 50 && f < 1) return;
        this.ultimo = t;
        this.cambiata();
      },
      found: (m) => { this.descrivi(m.faults).then(() => { if (this.auto === c) this.cambiata(); }); },
      cancelled: () => this.ferma || this.auto !== c,
    };
  },
  async collega(canale, demo) {
    if (this.stato !== 'SPENTA') return;
    const c = new Car(canale);
    Object.assign(this, {stato: 'COLLEGO', demo, avanzamento: 0, passo: '', ferma: false, auto: c, fila: Promise.resolve(), attesa: []});
    this.cambiata();
    let e = null;
    try { await c.connect(this.segui(c)); } catch (x) { e = x; }
    this.registro = c.elm.journal();
    if (this.auto !== c) return;
    if (e) this.molla(c); else this.stato = 'ACCESA';
    this.cambiata();
    if (e && !(e instanceof Cancelled)) this.guaio({titolo: 'Collegamento non riuscito', testo: spiega(e), codice: e.codice});
  },
  scollega() { this.ferma = true; if (this.auto) this.molla(this.auto); this.cambiata(); },
  molla(c) {
    this.registro = c.elm.journal();
    c.close();
    this.auto = null;
    this.stato = 'SPENTA';
    this.scansiona = false;
    for (const l of this.attesa.splice(0)) l.no(new Errore('Auto non collegata'));
  },
  /** Dialogo con l'adattatore, anche dell'ultimo collegamento chiuso. */
  giornale() { return this.auto?.elm.journal() ?? this.registro; },

  // ---- lavori

  async servi() { for (let l; (l = this.attesa.shift());) await l.vai(); },
  /** Esegue `lavoro` quando tocca a lui. Durante una scansione si infila tra una centralina e l'altra. */
  async esegui(lavoro) {
    const c = this.auto;
    if (!c) throw new Errore('Auto non collegata');
    try {
      return await new Promise((ok, no) => {
        const vai = () => Promise.resolve().then(() => lavoro(c)).then(ok, no);
        if (this.scansiona) this.attesa.push({vai, no}); else this.fila = this.fila.then(vai);
      });
    } catch (e) {
      throw e instanceof Errore ? e : new Errore(spiega(e));
    } finally {
      if (!c.alive && this.auto === c) {
        this.molla(c);
        setTimeout(() => {
          this.cambiata();
          this.guaio({titolo: 'Adattatore scollegato', testo: "L'adattatore non risponde più. Controlla che sia ben inserito nella presa e che l'iPhone sia vicino.", perso: true});
        });
      }
    }
  },
  async scansiona_(profonda) {
    if (!this.accesa || this.scansiona) return;
    const auto = this.auto;
    this.ferma = false;
    this.avanzamento = 0;
    const lavoro = this.esegui(async (c) => { await c.scan(profonda, this.segui(c)); await this.descrivi(c.faults); });
    this.scansiona = true;
    this.cambiata();
    let e = null;
    try { await lavoro; } catch (x) { e = x; }
    // Nel frattempo può esserci già un'altra auto.
    if (this.auto !== auto) return;
    this.scansiona = false;
    this.fila = this.fila.then(() => this.servi());
    if (!e) await this.salvaScansione(auto); else if (!(e instanceof Cancelled)) this.guaio({titolo: 'Scansione interrotta', testo: e.message});
    this.cambiata();
  },
  /** Aggiunge le descrizioni in italiano ai codici letti. */
  async descrivi(lista) {
    const c = this.auto;
    if (lista.length) Dtc.describe(lista, await codici(), !!c && (c.vin.vag || c.family === 'VAG'));
  },
  /** Al ritorno dal sottofondo: se iOS ha chiuso il collegamento lo si scopre subito, non alla prossima richiesta. */
  risveglia() { if (this.accesa && !this.demo && !this.scansiona) this.esegui((c) => c.elm.volts()).catch(() => {}); },

  // ---- cronologia: stesso formato della versione Android

  voce(kind, c) { return {kind, time: Date.now(), vin: c.vin.vin, car: c.vin.title, demo: this.demo}; },
  salva(o) { return archivio.aggiungi(o).catch(() => {}); },
  salvaScansione(c) {
    const testi = (l) => l.map((d) => `${d.full} · ${d.text}`);
    return this.salva({...this.voce('scan', c), units: c.modules.map((m) => ({code: m.code, name: m.name, part: m.part, software: m.software, faults: testi(m.faults)})),
      standard: testi(c.faults), count: c.modules.reduce((n, m) => n + m.faults.length, 0)});
  },
  salvaCancellazione(m, prima) {
    if (this.auto) return this.salva({...this.voce('clear', this.auto), unit: m?.code ?? 'OBD', name: m?.name ?? 'Diagnosi standard', faults: prima.map((d) => `${d.full} · ${d.text}`)});
  },
  /**
   * Modifica con rete di sicurezza: salva il valore attuale, scrive, rilegge. Se il backup non riesce non
   * scrive nulla. Risponde {riletto, errore, incerto}.
   */
  async scrivi(m, did, prima, dopo) {
    if (this.scansiona) throw new Errore('Aspetta che finisca la scansione, poi riprova');
    return this.esegui(async (c) => {
      const o = {...this.voce('write', c), unit: m.code, name: m.name, part: m.part, tx: m.addr.tx, did, before: esa(prima), after: esa(dopo)};
      // Il valore letto poco fa potrebbe essere cambiato: si parte sempre da quello attuale.
      if (!uguali(await c.read(m, did), prima)) throw new Errore("Il valore sull'auto è cambiato nel frattempo: rileggilo e riprova");
      try { await archivio.aggiungi(o); } catch { throw new Errore('Non riesco a salvare il valore di partenza su questo dispositivo: non ho modificato nulla'); }
      const x = {riletto: null, errore: null, incerto: false};
      try {
        x.riletto = await c.write(m, did, dopo);
        if (!uguali(x.riletto, dopo)) x.errore = 'Il valore riletto è diverso da quello scritto: ' + esa(x.riletto, ' ');
      } catch (e) {
        x.errore = spiega(e);
        x.incerto = e instanceof Uncertain || !c.alive;
      }
      // L'esito è una seconda voce con lo stesso orario: il backup non viene mai riscritto.
      await this.salva({kind: 'result', of: o.time, result: x.errore ?? 'ok'});
      return x;
    });
  },

  // ---- adattatori

  get ultimoNome() { return archivio.testo('ultimo.nome') || null; },
  ricorda(tipo, id, nome) { archivio.metti('ultimo.tipo', tipo); archivio.metti('ultimo.id', id); archivio.metti('ultimo.nome', nome); },
  bluetooth(id, nome) { this.ricorda('ble', id, nome); return this.collega(new Ble(id, nome), false); },
  /** La prima volta iOS chiede il permesso di usare la rete locale, e intanto il tempo corre: si aspetta di più. */
  async wifi(host, porta) {
    this.ricorda('wifi', `${host}:${porta}`, 'Wi-Fi ' + host);
    await this.collega(new Tcp(host, porta, archivio.testo('wifi.riuscito') ? 8 : 25), false);
    if (this.accesa) archivio.metti('wifi.riuscito', 1);
  },
  /** Ricollega l'ultimo adattatore usato. */
  ricollega() {
    const id = archivio.testo('ultimo.id'), i = id.lastIndexOf(':');
    return archivio.testo('ultimo.tipo') === 'wifi' ? this.wifi(id.slice(0, i), +id.slice(i + 1)) : this.bluetooth(id, this.ultimoNome);
  },
  dimostra(quale) {
    const s = quale === 0 ? Sim.golf7(CHIP.good(), 0.55) : quale === 1 ? Sim.golf8(CHIP.good(), 0.55) : Sim.golf5(CHIP.readOnly(), 0.55);
    return this.collega(s, true);
  },
};
