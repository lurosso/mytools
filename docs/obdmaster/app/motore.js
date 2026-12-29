// Motore di OBD Master: stesse classi e stessi passi della versione Android (app/.../core), in forma asincrona.
import {VAG, RISKS, MAKERS, MODELS, SFD, PIDS, NRC, TYPES, BITS, DIDS} from './dati.js';

export const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---- esadecimale

export const u8 = (v) => (v & 255).toString(16).toUpperCase().padStart(2, '0');
export const u16 = (v) => u8(v >> 8) + u8(v);
export const esa = (b, spazio = '') => Array.from(b, u8).join(spazio);
export const cifra = (v) => (v & 15).toString(16).toUpperCase();
/** Accetta spazi e separatori comuni; null se il testo non è esadecimale valido. */
export function daEsa(s) {
  const t = s.replace(/[\s:-]/g, '');
  return t.length % 2 || /[^0-9a-f]/i.test(t) ? null : Uint8Array.from(t.match(/../g) ?? [], (x) => parseInt(x, 16));
}
/** Testo leggibile, o null se i byte non sono caratteri stampabili. */
export function ascii(b) {
  if (b.some((c) => c && (c < 32 || c > 126))) return null;
  return String.fromCharCode(...b.filter((c) => c)).trim() || null;
}
export const numero = (b) => b.reduce((v, x) => v * 256 + x, 0);
export const uguali = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const byte = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
export const it = (v, dec) => v.toLocaleString('it-IT', {minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: false});

// ---- errori

export class Errore extends Error {}
/** L'adattatore non ha risposto entro il tempo previsto. */
export class Silent extends Errore { constructor(cmd) { super(`L'adattatore non risponde al comando ${cmd}`); } }
/** La centralina non ha risposto. */
export class NoReply extends Errore {}
/** Il bus ha segnalato un errore (quadro spento, protocollo sbagliato, cavi). */
export class BusError extends Errore {}
/** Un messaggio lungo non è mai arrivato alla centralina: di sicuro non ha cambiato nulla. */
export class Undelivered extends Errore {}
/** Risposta arrivata a pezzi: vale la pena riprovare una volta. */
class Broken extends Errore {}
/** La richiesta è partita ma non si sa se la centralina l'ha applicata. */
export class Uncertain extends Errore {}
export class Cancelled extends Errore { constructor() { super('Annullato'); } }
/** Rifiuto esplicito di una centralina (7F servizio codice). */
export class Nrc extends Errore {
  constructor(service, code) {
    super(NRC[code] ?? `Rifiuto della centralina (codice ${u8(code)})`);
    this.service = service;
    this.code = code;
  }
  get locked() { return this.code === 0x33 || this.code === 0x34; }
  get unsupported() { return [0x11, 0x12, 0x31, 0x7E, 0x7F].includes(this.code); }
}
const uno = (e, ...tipi) => tipi.some((t) => e instanceof t);

// ---- canale e comandi

/** Canale di caratteri verso l'adattatore: chi riceve deposita, Elm legge con scadenza. */
export class Transport {
  #text = ''; #failure = null; #wake = null;
  async open() {}
  async write() {}
  shutdown() {}
  label() { return ''; }
  get alive() { return !this.#failure; }
  received(dati) {
    this.#text += typeof dati === 'string' ? dati : String.fromCharCode(...new Uint8Array(dati));
    this.#wake?.();
  }
  fail(e) { this.#failure ??= e; this.#wake?.(); }
  close() { this.fail(new Errore('Connessione chiusa')); this.shutdown(); }
  drain() { this.#text = ''; }
  /** Testo fino al prompt '>', null alla scadenza. */
  async prompt(ms) {
    const fine = performance.now() + ms;
    for (;;) {
      const i = this.#text.indexOf('>');
      if (i >= 0) {
        const r = this.#text.slice(0, i);
        this.#text = this.#text.slice(i + 1);
        return r;
      }
      if (this.#failure) throw this.#failure;
      const resta = fine - performance.now();
      if (resta <= 0) return null;
      await new Promise((ok) => {
        const t = setTimeout(ok, resta);
        this.#wake = () => { clearTimeout(t); ok(); };
      });
      this.#wake = null;
    }
  }
}

/** Dialogo a comandi con un chip ELM327: scrive una riga, legge fino al prompt. */
export class Elm {
  #sent = new Map(); #log = [];
  constructor(io) { this.io = io; }
  async send(cmd, ms) {
    this.io.drain();
    this.note('> ' + cmd);
    await this.io.write(byte(cmd + '\r'));
    let r = await this.io.prompt(ms);
    if (r === null) {
      // Un carattere qualsiasi interrompe il chip e riporta al prompt.
      await this.io.write(byte('\r'));
      await this.io.prompt(800);
      this.note('< (nessuna risposta)');
      throw new Silent(cmd);
    }
    r = r.replace(/\n/g, '\r').replace(/[^\x01-\x7f]/g, '');
    if (r.startsWith(cmd)) r = r.slice(cmd.length);
    r = r.trim();
    this.note('< ' + r.replace(/\r/g, '|'));
    return r;
  }
  static lines(r) { return r.split('\r').map((s) => s.trim()).filter(Boolean); }
  async at(cmd) {
    try { return (await this.send('AT' + cmd, 1500)).includes('OK'); } catch (e) { if (uno(e, Silent)) return false; throw e; }
  }
  /** Imposta un parametro solo se è cambiato rispetto all'ultima volta. */
  async set(chiave, valore) {
    if (this.#sent.get(chiave) === valore) return true;
    const ok = await this.at(chiave + valore);
    if (ok) this.#sent.set(chiave, valore); else this.#sent.delete(chiave);
    return ok;
  }
  forget() { this.#sent.clear(); }
  drop(chiave) { this.#sent.delete(chiave); }
  async volts() {
    try { return parseFloat((await this.send('ATRV', 1500)).replace(/[^0-9.]/g, '')); } catch (e) { if (uno(e, Silent)) return NaN; throw e; }
  }
  note(riga) { if (this.#log.push(riga) > 600) this.#log.shift(); }
  journal() { return this.#log.join('\n'); }
}

/** Cosa sa fare davvero l'adattatore: non ci si fida del nome, si prova ogni comando che serve. */
export class Adapter {
  version = ''; device = ''; stn = ''; realVersion = '';
  headers = false; rawCan = false; filter = false; mask = false; flowAuto = false; flowManual = false; silentTx = false; userCan = false; hasVolts = false;
  /** Invio di messaggi su più frame: null finché non lo si prova con l'auto collegata. */
  longTx = null;

  static async probe(elm) {
    const a = new Adapter();
    // Certi cloni non dicono "?" ma tacciono: vale come risposta vuota.
    const ask = async (c, ms) => { try { return await elm.send(c, ms); } catch (e) { if (uno(e, Silent)) return ''; throw e; } };
    const last = (s) => Elm.lines(s).filter((l) => l !== '?').pop() ?? '';
    const clean = (s) => { const r = last(s); return r === 'OK' || r.includes('ERROR') ? '' : r; };
    elm.forget();
    let id = await ask('ATZ', 5000);
    if (!id) id = await ask('ATWS', 3000);
    if (!id) id = await ask('ATI', 3000);
    if (!id) throw new Errore("L'adattatore è collegato ma non risponde. Staccalo dalla presa, aspetta qualche secondo e riprova.");
    await elm.at('E0'); await elm.at('L0'); await elm.at('M0');
    if (!id.includes('ELM') && !id.includes('v')) id = await ask('ATI', 1500);
    a.version = last(id);
    a.device = clean(await ask('AT@1', 1500));
    a.stn = clean(await ask('STI', 1500));
    a.hasVolts = !Number.isNaN(await elm.volts());
    await elm.set('S', '0');
    a.headers = await elm.set('H', '1');
    a.rawCan = await elm.set('CAF', '0');
    await elm.set('CAF', '1');
    a.filter = await elm.at('CRA7E8');
    a.mask = await elm.at('CF700') && await elm.at('CM700');
    a.flowAuto = await elm.at('FCSH7E0') && await elm.at('FCSD300000') && await elm.at('FCSM1');
    if (a.flowAuto) await elm.at('FCSM0');
    a.flowManual = await elm.at('CFC0');
    await elm.at('CFC1');
    a.silentTx = await elm.at('R0');
    await elm.at('R1');
    a.userCan = await elm.at('PBC001');
    await elm.at('AL');
    if (!await elm.at('AR')) await elm.at('CRA');
    a.realVersion = await elm.at('CTM1') ? '2.1' : await elm.at('CRA7EX') ? '2.0' : a.userCan ? '1.4' : a.filter ? '1.3' : a.flowAuto ? '1.1' : '1.0';
    if (!await elm.at('AR')) await elm.at('CRA');
    elm.forget();
    await elm.set('S', '0');
    await elm.set('H', '1');
    return a;
  }
  /** 0 = solo diagnosi standard, 1 = legge le centraline, 2 = può anche scrivere. */
  get level() {
    if (!(this.headers && this.rawCan && (this.filter || this.mask) && (this.flowAuto || this.flowManual))) return 0;
    return this.longTx === true ? 2 : 1;
  }
  get mayWrite() { return this.level > 0 && this.longTx !== false; }
  /** Elm Electronics non ha mai prodotto la 1.5; le altre si riconoscono dai comandi mancanti. */
  get isClone() {
    if (this.stn) return false;
    if (this.version.includes('v1.5')) return true;
    const dichiarata = parseFloat(this.version.slice(this.version.indexOf('v') + 1)) || 0;
    return dichiarata >= 1.3 && parseFloat(this.realVersion) + 0.05 < Math.min(dichiarata, 2.1);
  }
}

// ---- ISO-TP su CAN

/** Coppia di identificativi richiesta/risposta. */
export class Addr {
  constructor(tx, rx, ext) { this.tx = tx; this.rx = rx; this.ext = ext; }
  /** Gruppo VW a 11 bit: la risposta è sempre a +0x6A, tranne 7E0-7E7. */
  static vag(tx) { return new Addr(tx, tx >= 0x7E0 ? tx + 8 : tx + 0x6A, false); }
  id(v) { return v.toString(16).toUpperCase().padStart(this.ext ? 8 : 3, '0'); }
  equals(o) { return o.tx === this.tx && o.rx === this.rx; }
  toString() { return this.id(this.tx); }
}

/** Ricompone i messaggi in arrivo da una sola centralina. */
class Rx {
  done = []; buf = null; have = 0; next = 0; frames = 0; flow = null; error = null; unknown = false;
  constructor(id) { this.id = id; }
  add({id, d}) {
    if (id !== this.id || !d.length) return;
    const b0 = d[0];
    switch (b0 >> 4) {
      case 0: {
        const n = b0 & 15;
        if (!n || n > d.length - 1) return;
        this.frames++;
        this.done.push(d.slice(1, 1 + n));
        break;
      }
      case 1:
        if (d.length < 8) return;
        this.frames++;
        this.buf = new Uint8Array((b0 & 15) << 8 | d[1]);
        this.have = Math.min(6, this.buf.length);
        this.buf.set(d.subarray(2, 2 + this.have));
        this.next = 1;
        break;
      case 2: {
        if (!this.buf || (b0 & 15) !== this.next) return;
        this.frames++;
        const n = Math.min(this.buf.length - this.have, d.length - 1);
        this.buf.set(d.subarray(1, 1 + n), this.have);
        this.have += n;
        this.next = this.next + 1 & 15;
        if (this.have >= this.buf.length) { this.done.push(this.buf); this.buf = null; }
        break;
      }
      case 3: this.flow = d; break;
      default:
    }
  }
}

/** Via libera con 5 ms tra i frame: più veloce manderebbe in "BUFFER FULL" i chip a 38400 baud. */
const FLOW = '300005';

/**
 * Richieste ISO-TP attraverso un ELM327 in modalità grezza. L'ELM non sa spezzare i messaggi più
 * lunghi di 7 byte: lo fa questa classe; in ricezione usa il Flow Control dell'ELM o lo invia a mano.
 * Passo: SCAN = ricerca, READ = lettura, SLOW = scritture e cancellazioni.
 */
export class Can {
  #known = new Map(); #digits = true; #manual;
  constructor(elm, ad) { this.elm = elm; this.ad = ad; this.#manual = !ad.flowAuto; this.proto = ''; }

  /** 6 = 11 bit 500k, 7 = 29 bit 500k, 8 = 11 bit 250k, 9 = 29 bit 250k. */
  async protocol(p) {
    if (p === this.proto) return;
    await this.elm.at('SP' + p);
    this.proto = p;
    await this.elm.set('S', '0'); await this.elm.set('H', '1'); await this.elm.set('CAF', '0'); await this.elm.set('AL', '');
    await this.elm.set('CFC', this.#manual ? '0' : '1');
  }
  /** Da richiamare dopo che un altro protocollo ha usato l'adattatore. */
  invalidate() { this.proto = ''; this.elm.forget(); }
  get #fast() { return this.proto === '6' || this.proto === '7' || this.proto === ''; }

  async #address(a) {
    await this.protocol(a.ext ? (this.#fast ? '7' : '9') : (this.#fast ? '6' : '8'));
    await this.#header(a);
    if (this.ad.filter) {
      await this.elm.set('CRA', a.id(a.rx));
      this.elm.drop('CF'); this.elm.drop('CM');
    } else {
      await this.elm.set('CF', a.id(a.rx));
      await this.elm.set('CM', a.ext ? '1FFFFFFF' : '7FF');
    }
    if (!this.#manual) {
      await this.elm.set('FCSH', a.id(a.tx)); await this.elm.set('FCSD', FLOW); await this.elm.set('FCSM', '1');
    }
  }
  async #header(a) {
    if (a.ext) {
      await this.elm.set('CP', u8(a.tx >> 24));
      await this.elm.set('SH', a.id(a.tx).slice(2));
    } else await this.elm.set('SH', a.id(a.tx));
  }
  async #pace(p) {
    await this.elm.set('AT', p === 'READ' ? '1' : '0');
    await this.elm.set('ST', p === 'SCAN' ? '19' : p === 'READ' ? '32' : 'FF');
  }

  /** Invia una richiesta e ricompone la risposta completa, gestendo l'attesa (7F xx 78). */
  async request(a, req, pace) {
    let ultimo;
    for (let prova = 0; prova < 2; prova++) {
      try { return await this.#once(a, req, pace); } catch (e) {
        // In lettura un frame perso capita; in ricerca il silenzio è la risposta, in scrittura non si ripete.
        if (!uno(e, Broken) && !(uno(e, NoReply) && pace === 'READ' && req.length <= 7)) throw e;
        ultimo = e;
      }
    }
    throw ultimo;
  }

  async #once(a, req, pace) {
    await this.#address(a);
    let rx = new Rx(a.rx), chiave = null;
    if (req.length <= 7) {
      await this.#pace(pace);
      const cmd = u8(req.length) + esa(req);
      chiave = a.tx + cmd;
      // Dichiarando i frame attesi l'ELM risponde subito. Nelle scritture no: smetterebbe di ascoltare
      // dopo "in corso" (7F xx 78), perdendo l'esito.
      const n = this.#manual ? 1 : this.#known.get(chiave);
      const conta = this.#digits && n !== undefined && pace !== 'SLOW';
      await this.#exchange(conta ? cmd + cifra(n) : cmd, rx);
      if (conta && rx.unknown) {
        this.#digits = false;
        rx = new Rx(a.rx);
        await this.#exchange(cmd, rx);
      }
    } else await this.#sendLong(req, rx, pace);

    let attese = 0;
    for (;;) {
      const r = rx.done.shift();
      if (r) {
        if (r.length >= 3 && r[0] === 0x7F && r[2] === 0x78) { attese = Math.max(attese, 1); continue; }
        if (chiave && !this.#manual && !attese && rx.frames < 16) this.#known.set(chiave, rx.frames);
        return r;
      }
      if (rx.buf) {
        if (chiave) this.#known.delete(chiave);
        await this.#receiveRest(a, rx);
        continue;
      }
      if (attese) {
        if (attese++ > 12) throw new NoReply('La centralina è occupata da troppo tempo');
        // Un TesterPresent senza risposta tiene aperta la sessione e riattiva l'ascolto.
        await this.#pace('SLOW');
        await this.#exchange('023E80', rx);
        continue;
      }
      if (chiave) this.#known.delete(chiave);
      if (rx.error) throw new BusError(rx.error);
      throw new NoReply('Nessuna risposta da ' + a);
    }
  }

  /** Il First Frame è arrivato ma il resto no: manda noi il Flow Control, a blocchi di 15. */
  async #receiveRest(a, rx) {
    if (!this.#manual && rx.have <= 6) {
      this.#manual = true;
      await this.elm.set('CFC', '0');
    } else if (!this.#manual) throw new Broken('Risposta incompleta da ' + a);
    let prima;
    do {
      prima = rx.have;
      const resta = Math.min(15, Math.floor((rx.buf.length - rx.have + 6) / 7));
      await this.#exchange('30' + u8(resta) + '05' + (this.#digits ? cifra(resta) : ''), rx);
    } while (rx.buf && rx.have > prima);
    if (rx.buf) throw new Broken('Risposta incompleta da ' + a);
  }

  async #sendLong(req, rx, pace) {
    // La centralina concede circa un secondo tra un frame e l'altro: qui servono attese brevi.
    await this.#pace('SCAN');
    await this.#exchange(esa([0x10 | req.length >> 8, req.length & 255, ...req.subarray(0, 6)]), rx);
    if (!rx.flow) {
      if (rx.error) throw new BusError(rx.error);
      throw new Undelivered("L'adattatore non è riuscito a consegnare un messaggio lungo");
    }
    const blocco = () => {
      if ((rx.flow[0] & 15) === 2) throw new BusError('La centralina rifiuta un messaggio così lungo');
      return rx.flow[1] || Infinity;
    };
    let pos = 6, seq = 1, resta = blocco(), muto = false;
    const stMin = rx.flow[2] ?? 0;
    try {
      while (pos < req.length) {
        const n = Math.min(7, req.length - pos), ultimo = pos + n >= req.length, sosta = !ultimo && --resta === 0;
        const vuoleMuto = !ultimo && !sosta && this.ad.silentTx && req.length - pos > 14;
        if (vuoleMuto !== muto) {
          await this.elm.at(vuoleMuto ? 'R0' : 'R1');
          muto = vuoleMuto;
        }
        if (ultimo && pace !== 'SCAN') await this.#pace(pace);
        if (stMin > 0 && stMin < 0x80) await pausa(stMin);
        rx.flow = null;
        await this.#exchange('2' + cifra(seq) + esa(req.subarray(pos, pos + n)), rx);
        if (sosta) {
          if (!rx.flow) throw new Broken('La centralina ha interrotto la ricezione');
          resta = blocco();
        }
        pos += n;
        seq++;
      }
    } finally {
      if (muto) await this.elm.at('R1');
    }
  }

  /**
   * Verifica se l'adattatore sa inviare messaggi lunghi senza scrivere nulla: chiede quattro dati di
   * identificazione in un colpo solo. Qualunque risposta, anche un rifiuto, prova che è arrivato intero.
   */
  async probeLong(a) {
    const req = daEsa('22 F190 F187 F189 F191');
    for (let i = 0; i < 2 && this.ad.longTx !== true; i++) {
      try { await this.request(a, req, 'READ'); this.ad.longTx = true; } catch (e) {
        if (!uno(e, Undelivered, NoReply, Broken)) throw e;
        this.ad.longTx = false;
      }
    }
    return this.ad.longTx;
  }

  async #exchange(cmd, rx) {
    for (const l of Elm.lines(await this.elm.send(cmd, 6000))) {
      const f = frame(l, this.proto === '7' || this.proto === '9');
      if (f) rx.add(f); else if (l === '?') rx.unknown = true; else rx.error ??= busError(l);
    }
  }

  /** Invia un frame e raccoglie le risposte di tutte le centraline il cui identificativo rientra nel filtro. */
  async broadcast(a, req, filtro, maschera, pace) {
    const vuole = a.ext ? '7' : '6', lento = a.ext ? '9' : '8';
    await this.protocol(this.proto === lento ? lento : vuole);
    await this.#header(a);
    // CRA e CF/CM scrivono gli stessi registri: cambiandone uno va dimenticato l'altro.
    await this.elm.set('CF', a.id(filtro)); await this.elm.set('CM', a.id(maschera));
    this.elm.drop('CRA');
    await this.#pace(pace);
    const fuori = [];
    let err = null;
    for (const l of Elm.lines(await this.elm.send(u8(req.length) + esa(req), 6000))) {
      const f = frame(l, a.ext);
      if (f) fuori.push(f); else err ??= busError(l);
    }
    if (!fuori.length && err) throw new BusError(err);
    return fuori;
  }
}

export function frame(riga, ext) {
  const s = riga.replace(/ /g, ''), h = ext ? 8 : 3;
  if (/[^0-9a-f]/i.test(s) || s.length < h + 2 || (s.length - h) % 2) return null;
  return {id: parseInt(s.slice(0, h), 16), d: daEsa(s.slice(h))};
}

/** Traduce i messaggi d'errore dell'ELM; null se la riga non è un errore del bus. */
function busError(l) {
  if (l.includes('NO DATA') || l.startsWith('SEARCHING') || l === 'OK') return null;
  if (l.includes('UNABLE')) return "L'auto non risponde: controlla che il quadro sia acceso";
  if (l.includes('CAN ERROR')) return 'Errore sul bus CAN: quadro acceso?';
  if (l.includes('BUFFER FULL')) return "L'adattatore non riesce a stare al passo con i dati";
  if (l.includes('LV RESET')) return "Tensione troppo bassa: l'adattatore si è riavviato";
  return l.includes('ERR') ? `Errore di comunicazione (${l})` : null;
}

// ---- codici di guasto

export class Dtc {
  origin = ''; text = null;
  constructor(code, type, status, raw) { this.code = code; this.type = type; this.status = status; this.raw = raw; }
  /** Formato SAE a due byte: due bit per la lettera, poi quattro cifre. */
  static sae(a, b) { return 'PCBU'[a >> 6 & 3] + (a >> 4 & 3) + cifra(a) + u8(b); }
  get full() { return this.type < 0 ? this.code : `${this.code} ${u8(this.type)}`; }
  get active() { return this.status >= 0 && (this.status & 1) !== 0; }
  get confirmed() { return this.status < 0 || (this.status & 8) !== 0; }
  get state() { return this.origin || (this.active ? 'Presente' : this.confirmed ? 'Memorizzato, non presente ora' : 'In attesa di conferma'); }
  static typeText(t) { return TYPES[t] ?? null; }
  /** Cerca le descrizioni nell'elenco "CODICE|testo"; le righe "VW:" valgono solo per il gruppo VW. */
  static describe(lista, tabella, vag) {
    const mancano = new Map();
    for (const d of lista) if (d.text === null) mancano.set(d.code, [...mancano.get(d.code) ?? [], d]);
    if (!mancano.size) return;
    for (let l of tabella.split('\n')) {
      if (l.startsWith('VW:')) { if (!vag) break; l = l.slice(3); }
      if (l[5] !== '|') continue;
      for (const d of mancano.get(l.slice(0, 5)) ?? []) d.text ??= l.slice(6);
    }
    for (const d of lista) d.text ??= Dtc.family(d.code);
  }
  static family(c) {
    if (!/^[PCBU].{4}$/.test(c)) return 'Codice del costruttore';
    return {C: 'Telaio', B: 'Carrozzeria', U: 'Rete e comunicazione', P: 'Motore e trasmissione'}[c[0]] + ', codice del costruttore';
  }
}

// ---- UDS

export const CODING = 0x0600;

/** Servizi UDS (ISO 14229) verso una centralina. */
export class Uds {
  constructor(can, addr) { this.can = can; this.addr = addr; }
  async call(req, pace) {
    req = Uint8Array.from(req);
    let r = await this.can.request(this.addr, req, pace);
    // "Occupata, riprova": lo chiede la centralina stessa.
    for (let i = 0; i < 4 && r.length >= 3 && r[0] === 0x7F && r[2] === 0x21; i++) {
      await pausa(150);
      r = await this.can.request(this.addr, req, pace);
    }
    if (r.length >= 3 && r[0] === 0x7F) throw new Nrc(r[1], r[2]);
    if (r[0] !== req[0] + 0x40) throw new Errore('Risposta inattesa: ' + esa(r, ' '));
    return r;
  }
  session(tipo) { return this.call([0x10, tipo], 'READ'); }
  async read(did, pace = 'READ') {
    const r = await this.call([0x22, did >> 8, did & 255], pace);
    if (r.length < 3 || (r[1] << 8 | r[2]) !== did) throw new Errore('Risposta a un dato diverso da quello richiesto');
    return r.slice(3);
  }
  /** Testo di identificazione, stringa vuota se la centralina non lo fornisce. */
  async text(did) {
    try { return ascii(await this.read(did)) ?? ''; } catch (e) { if (uno(e, Nrc)) return ''; throw e; }
  }
  write(did, v) { return this.call([0x2E, did >> 8, did & 255, ...v], 'SLOW'); }
  /** Accesso con codice di officina VAG: chiave = seme + codice. */
  async login(codice) {
    const r = await this.call([0x27, 3], 'READ');
    if (r.length !== 6) throw new Errore('Questa centralina usa un accesso diverso dal codice a 5 cifre');
    const seme = numero(r.slice(2));
    if (!seme) return;
    const k = (seme + codice) % 2 ** 32;
    await this.call([0x27, 4, Math.floor(k / 2 ** 24), k / 2 ** 16 & 255, k / 256 & 255, k & 255], 'SLOW');
  }
  /**
   * Prima di accettare una codifica le centraline VAG vogliono data e codice officina, altrimenti
   * rifiutano con "sequenza non valida". Il codice officina già presente viene riscritto uguale.
   */
  async stamp(oggi) {
    const bcd = (v) => Math.floor(v / 10) << 4 | v % 10;
    await this.#optional(0xF199, [bcd(oggi.getFullYear() % 100), bcd(oggi.getMonth() + 1), bcd(oggi.getDate())]);
    let officina = null;
    for (const did of [0xF19A, 0xF198]) {
      try { officina = await this.read(did); break; } catch (e) { if (!uno(e, Nrc)) throw e; }
    }
    if (officina?.length) await this.#optional(0xF198, officina);
  }
  async #optional(did, v) {
    // Non tutte le centraline hanno questi campi; un blocco vero va invece segnalato subito.
    try { await this.write(did, v); } catch (e) { if (!uno(e, Nrc) || e.locked) throw e; }
  }
  async faults() {
    // 0x0D = presenti, in attesa o confermati: esclude i codici mai verificati.
    const r = await this.call([0x19, 2, 0x0D], 'READ'), fuori = [];
    for (let i = 3; i + 3 < r.length; i += 4) {
      const [a, b, c, st] = r.subarray(i, i + 4);
      if (a | b | c) fuori.push(new Dtc(Dtc.sae(a, b), c, st, a << 16 | b << 8 | c));
    }
    return fuori;
  }
  clearFaults() { return this.call([0x14, 0xFF, 0xFF, 0xFF], 'SLOW'); }
  /** Routine: 1 = avvia, 2 = ferma, 3 = esito. */
  async routine(op, id, par) {
    if (id >= 0xFF00) throw new Errore('Routine riservata alla programmazione: non consentita');
    return this.call([0x31, op, id >> 8, id & 255, ...par], 'SLOW');
  }
  /** Test attuatori: 3 = comanda, 0 = restituisci il controllo alla centralina. */
  actuator(did, op, par) { return this.call([0x2F, did >> 8, did & 255, op, ...par], 'SLOW'); }
}

// ---- diagnosi standard

const TUTTI = PIDS.map((r) => {
  const [id, len, dec, min, max, unit, name] = r.split(';');
  return {id: parseInt(id, 16), len: +len, dec: +dec, min: +min, max: +max, unit, name, format: (v) => (Number.isNaN(v) ? '–' : +dec ? it(v, +dec) : String(Math.round(v)))};
});
export const Pids = {
  all: TUTTI,
  get: (id) => TUTTI.find((p) => p.id === id),
  /** Converte i byte di dati (senza 41 e senza id) nel valore fisico: formule SAE J1979. */
  value(id, d, o = 0) {
    const a = d[o], w = a * 256 + (d[o + 1] ?? 0);
    switch (id) {
      case 0x04: case 0x11: case 0x2C: case 0x2E: case 0x2F: case 0x45: case 0x49: case 0x4A: case 0x4C: case 0x52: case 0x5A: case 0x5B: return a * 100 / 255;
      case 0x05: case 0x0F: case 0x46: case 0x5C: return a - 40;
      case 0x06: case 0x07: case 0x08: case 0x09: case 0x2D: return (a - 128) * 100 / 128;
      case 0x0A: return a * 3;
      case 0x0C: return w / 4;
      case 0x0E: return a / 2 - 64;
      case 0x10: return w / 100;
      case 0x14: case 0x15: return a / 200;
      case 0x22: return w * 0.079;
      case 0x23: case 0x59: return w * 10;
      case 0x24: case 0x34: case 0x44: return w * 2 / 65536;
      case 0x3C: case 0x3E: return w / 10 - 40;
      case 0x42: return w / 1000;
      case 0x43: return w * 100 / 255;
      case 0x5D: return w / 128 - 210;
      case 0x5E: return w / 20;
      case 0x61: case 0x62: return a - 125;
      case 0x1F: case 0x21: case 0x31: case 0x4D: case 0x4E: case 0x63: return w;
      case 0xA6: return (w * 65536 + d[o + 2] * 256 + d[o + 3]) / 10;
      default: return a;
    }
  },
};

/** Diagnosi standard OBD-II, valida per qualunque auto e per tutti i protocolli dell'ELM327. */
export class Obd {
  protocol = ''; ecus = []; #multi = true;
  constructor(elm, can) { this.elm = elm; this.can = can; }
  get isCan() { return this.protocol >= '6' && this.protocol <= '9'; }
  get protocolName() {
    return {1: 'J1850 PWM', 2: 'J1850 VPW', 3: 'ISO 9141-2', 4: 'KWP2000 (linea K)', 5: 'KWP2000 (linea K)', 6: 'CAN 11 bit, 500 kbit/s', 7: 'CAN 29 bit, 500 kbit/s',
      8: 'CAN 11 bit, 250 kbit/s', 9: 'CAN 29 bit, 250 kbit/s'}[this.protocol] ?? 'Non rilevato';
  }
  /** Cerca il protocollo: prima il CAN moderno, poi la ricerca automatica dell'adattatore. */
  async detect() {
    await this.elm.set('CAF', '1'); await this.elm.set('AT', '1'); await this.elm.set('ST', '64');
    for (const p of ['6', '7', '0']) {
      await this.elm.at('SP' + p);
      const r = await this.elm.send('0100', p === '0' ? 30000 : 6000);
      if (!r.includes('41 00') && !r.includes('4100')) continue;
      const c = (await this.elm.send('ATDPN', 1500)).slice(-1) || '6';
      this.protocol = c >= '1' && c <= '9' ? c : '6';
      if (this.isCan) this.#addEcus(r);
      this.can.invalidate();
      if (this.isCan) await this.can.protocol(this.protocol);
      return true;
    }
    this.can.invalidate();
    return false;
  }
  #addEcus(r) {
    const ext = this.protocol === '7' || this.protocol === '9';
    for (const l of Elm.lines(r)) {
      const f = frame(l, ext);
      if (!f || f.d.length < 3 || f.d[1] !== 0x41) continue;
      if (ext ? f.id >> 8 !== 0x18DAF1 : f.id < 0x7E8 || f.id > 0x7EF) continue;
      const a = ext ? new Addr(0x18DA00F1 | (f.id & 255) << 8, f.id, true) : new Addr(f.id - 8, f.id, false);
      if (this.ecus.some((e) => e.equals(a))) continue;
      if (a.tx === 0x7E0 || a.tx === 0x18DA10F1) this.ecus.unshift(a); else this.ecus.push(a);
    }
  }
  /** Risposta della centralina motore, già senza intestazioni. */
  async ask(...req) {
    const r = this.isCan ? await this.#one(this.ecus[0], req) : (await this.#legacy(req))[0];
    if (!r) throw new NoReply('Nessuna risposta dal motore');
    return r;
  }
  async #one(a, req) {
    const r = await this.can.request(a, Uint8Array.from(req), req[0] === 4 ? 'SLOW' : 'READ');
    if (r.length >= 3 && r[0] === 0x7F) throw new Nrc(r[1], r[2]);
    return r;
  }
  /** Protocolli senza CAN: ogni riga ha 3 byte di intestazione e uno di controllo in coda. */
  async #legacy(req) {
    await this.elm.set('H', '1');
    const fuori = [];
    let err = null;
    for (const l of Elm.lines(await this.elm.send(esa(req), 8000))) {
      const b = daEsa(l);
      if (b && b.length > 5 && b[3] === req[0] + 0x40) fuori.push(b.slice(3, -1)); else if (!b) err ??= busError(l);
    }
    if (!fuori.length && err) throw new BusError(err);
    return fuori;
  }
  async readVin() {
    const parti = this.isCan ? [await this.ask(9, 2)] : await this.#legacy([9, 2]);
    return parti.flatMap((r) => [...r.slice(3)]).filter((c) => c > 32).map((c) => String.fromCharCode(c)).join('').slice(-17);
  }
  /** Guasti in memoria: 3 = confermati, 7 = in attesa, 10 = permanenti. */
  async #faults(modo, origine, fuori) {
    let tutte = [];
    if (this.isCan) {
      for (const a of this.ecus) {
        // Il servizio 0A manca su molte auto europee: non è un errore.
        try { tutte.push(await this.#one(a, [modo])); } catch (e) { if (!uno(e, Nrc, NoReply)) throw e; }
      }
    } else tutte = await this.#legacy([modo]);
    for (const r of tutte) {
      for (let i = this.isCan ? 2 : 1; i + 1 < r.length; i += 2) {
        if (!(r[i] | r[i + 1])) continue;
        const code = Dtc.sae(r[i], r[i + 1]);
        if (fuori.some((d) => d.code === code)) continue;
        const d = new Dtc(code, -1, -1, r[i] << 8 | r[i + 1]);
        d.origin = origine;
        fuori.push(d);
      }
    }
  }
  async faults() {
    const fuori = [];
    await this.#faults(3, 'Confermato', fuori);
    await this.#faults(7, 'In attesa di conferma', fuori);
    await this.#faults(10, 'Permanente: sparisce solo dopo la riparazione', fuori);
    return fuori;
  }
  async clear() {
    if (!this.isCan) { await this.#legacy([4]); return; }
    for (const a of this.ecus) await this.#one(a, [4]);
  }
  /** Parametri che questa auto fornisce, nell'ordine della nostra tabella. */
  async supported() {
    const si = new Set();
    for (let base = 0; base < 0xE0; base += 0x20) {
      let r;
      try { r = await this.ask(1, base); } catch (e) { if (uno(e, Nrc, NoReply)) break; throw e; }
      if (r.length < 6) break;
      for (let i = 0; i < 32; i++) if (r[2 + (i >> 3)] >> (7 - i % 8) & 1) si.add(base + 1 + i);
      if (!si.has(base + 0x20)) break;
    }
    return TUTTI.filter((p) => si.has(p.id));
  }
  /** Legge più parametri: sul CAN fino a sei per richiesta. I valori mancanti restano NaN. */
  async live(vuole) {
    const fuori = vuole.map(() => NaN);
    for (let i = 0; i < vuole.length;) {
      const n = this.isCan && this.#multi ? Math.min(6, vuole.length - i) : 1, qui = vuole.slice(i, i + n);
      try {
        const r = await this.ask(1, ...qui.map((p) => p.id));
        let presi = 0;
        for (let o = 1; o < r.length;) {
          const p = Pids.get(r[o]);
          if (!p || o + p.len >= r.length) break;
          const k = qui.indexOf(p);
          if (k >= 0) { fuori[i + k] = Pids.value(p.id, r, o + 1); presi++; }
          o += 1 + p.len;
        }
        if (n > 1 && presi <= 1) { this.#multi = false; continue; }
      } catch (e) {
        if (!uno(e, Nrc, NoReply)) throw e;
        if (n > 1) { this.#multi = false; continue; }
      }
      i += n;
    }
    return fuori;
  }
  /** Esito dei controlli sulle emissioni: {lamp, count, diesel, tests: [{name, done}]}. */
  async readiness() {
    const r = await this.ask(1, 1);
    if (r.length < 6) throw new Errore('Risposta incompleta');
    const [a, b, c, d] = r.subarray(2), diesel = (b & 8) !== 0, tests = [];
    const add = (name, si, manca) => { if (si) tests.push({name, done: !manca}); };
    add('Mancate accensioni', b & 1, b & 16); add('Sistema carburante', b & 2, b & 32); add('Componenti', b & 4, b & 64);
    (diesel ? ['Catalizzatore ossidante', 'Riduzione NOx', null, 'Pressione turbo', null, 'Sensore gas di scarico', 'Filtro antiparticolato', 'EGR e fasatura']
      : ['Catalizzatore', 'Riscaldamento catalizzatore', 'Vapori carburante', 'Aria secondaria', 'Filtro antiparticolato benzina', 'Sonda lambda', 'Riscaldamento sonda lambda', 'EGR e fasatura'])
      .forEach((n, i) => n && add(n, c >> i & 1, d >> i & 1));
    return {lamp: (a & 0x80) !== 0, count: a & 0x7F, diesel, tests};
  }
  /** Condizioni registrate quando è comparso il guasto: coppie [nome, valore]. */
  async freezeFrame() {
    const r = await this.ask(2, 2, 0);
    if (r.length < 5 || !(r[3] | r[4])) return [];
    const fuori = [['Guasto', Dtc.sae(r[3], r[4])]];
    for (const id of [0x0C, 0x0D, 0x04, 0x05, 0x0F, 0x0B, 0x10, 0x11, 0x06, 0x07]) {
      try {
        const v = await this.ask(2, id, 0), p = Pids.get(id);
        if (v.length >= 3 + p.len) fuori.push([p.name, `${p.format(Pids.value(id, v, 3))} ${p.unit}`]);
      } catch (e) { if (!uno(e, Nrc, NoReply)) throw e; }
    }
    return fuori;
  }
}

// ---- telaio, centraline, etichette

/** Informazioni ricavabili dal numero di telaio. */
export class Vin {
  maker = ''; model = ''; year = 0;
  constructor(vin) {
    this.vin = (vin ?? '').trim().toUpperCase();
    if (this.vin.length !== 17) return;
    const wmi = this.vin.slice(0, 3);
    for (const m of MAKERS) { const [k, v] = m.split(':'); if (k.includes(wmi)) this.maker = v; }
    if (!this.vag) return;
    const t = this.vin.slice(6, 8) + ':';
    for (const m of MODELS) if (m.startsWith(t)) this.model = m.slice(3);
    // Decima cifra: lettere dal 2010, numeri 2001-2009 (I, O, Q, U, Z non si usano).
    const c = this.vin[9], i = 'ABCDEFGHJKLMNPRSTVWXY'.indexOf(c);
    this.year = c >= '1' && c <= '9' ? 2000 + +c : i < 0 ? 0 : 2010 + i;
  }
  get vag() { return ['Volkswagen', 'Audi', 'SEAT', 'Škoda', 'Bentley', 'Lamborghini'].includes(this.maker); }
  /** Vero se modello e anno indicano la protezione SFD del costruttore. */
  get sfd() { return this.vag && this.year > 0 && (this.year >= 2024 || this.year >= 2020 && SFD.includes(` ${this.vin.slice(6, 8)} `)); }
  get title() { return this.model ? `${this.maker} ${this.model}` : this.maker || 'La tua auto'; }
  static valid(v) { return /^[A-HJ-NPR-Z0-9]{17}$/.test(v ?? ''); }
}

export const ACCESS = {
  WRITE: ['Lettura e scrittura', 'Codifiche e adattamenti si possono modificare.'],
  MAYBE: ['Forse protetta', 'Auto con protezione SFD: molte centraline rifiutano le modifiche. In quel caso non cambia nulla e resta la lettura.'],
  SAFETY: ['Solo lettura', "Sistema di sicurezza: l'app non lo modifica mai, un errore qui sarebbe pericoloso."],
  MAKER: ['Solo lettura', 'Protetta dal costruttore (SFD). Per modificarla serve lo sblocco ufficiale online.'],
  LOGIN: ['Serve un codice', 'La centralina chiede un codice di accesso prima di accettare modifiche.'],
  UNKNOWN: ['Solo lettura', 'Non so riconoscere con certezza questa centralina: potrebbe essere un sistema di sicurezza, quindi non la modifico.'],
  ADAPTER: ['Solo lettura', 'Questo adattatore non riesce a inviare i messaggi lunghi necessari per scrivere.'],
  PROTOCOL: ['Solo lettura', 'Questa centralina usa un protocollo più vecchio, che qui è supportato in lettura.'],
};

/** Una centralina trovata sull'auto. */
export class Module {
  kind = 'UDS'; tp20 = 0; critical = false; generic = false; risk = null; x = 50; y = 0;
  part = ''; software = ''; hardware = ''; system = ''; serial = ''; dataset = '';
  faults = []; scanned = false; problem = null; login = null; refused = false;
  constructor(code, name, addr) { this.code = code; this.name = name; this.addr = addr; }
  at(a) { return Object.assign(new Module(this.code, this.name, a), {critical: this.critical, risk: this.risk, x: this.x, y: this.y}); }
  access(ad, sfd) {
    if (this.kind !== 'UDS') return 'PROTOCOL';
    if (this.critical) return 'SAFETY';
    if (this.generic) return 'UNKNOWN';
    if (ad && !ad.mayWrite) return 'ADAPTER';
    if (this.refused) return sfd ? 'MAKER' : 'LOGIN';
    return sfd ? 'MAYBE' : 'WRITE';
  }
  writable(ad, sfd) { return ['WRITE', 'MAYBE', 'LOGIN'].includes(this.access(ad, sfd)); }
  get activeFaults() { return this.faults.filter((d) => d.active).length; }
  /** Chiave stabile per salvare etichette e parametri di questa centralina. */
  get key() { return this.part.replace(/ /g, '') || String(this.addr); }
}

export const Catalog = {
  parse(riga) {
    const [code, tx, nome, xy] = riga.split(';'), critical = nome.startsWith('!'), [x, y] = xy.split(',').map(Number);
    return Object.assign(new Module(code, critical ? nome.slice(1) : nome, Addr.vag(parseInt(tx, 16))), {critical, risk: RISKS[tx] ?? null, x, y});
  },
  vag() {
    const visti = new Set();
    return VAG.map(Catalog.parse).filter((m) => !visti.has(m.addr.tx) && visti.add(m.addr.tx));
  },
  byCode(code) { const r = VAG.find((v) => v.startsWith(code + ';')); return r ? Catalog.parse(r) : null; },
  /** Centralina trovata per tentativi su un'auto qualsiasi. */
  unknown(a) {
    const medio = a.tx >> 8 & 255;
    let nome, x = 50, y = 0;
    if (a.ext ? medio === 0x10 : a.tx === 0x7E0) [nome, x] = ['Motore', 14];
    else if (a.ext ? medio === 0x18 : a.tx === 0x7E1) [nome, x] = ['Cambio', 23];
    else {
      nome = 'Centralina ' + (a.ext ? u8(a.tx >> 16 === 0x17FC ? a.tx : medio) : a.id(a.tx));
      // Posizione sconosciuta: una griglia ordinata nell'abitacolo.
      const n = a.ext ? medio : a.tx & 255;
      x = 36 + n % 8 * 5;
      y = -10 + (n >> 3) % 5 * 5;
    }
    return Object.assign(new Module('', nome, a), {x, y, generic: true});
  },
};

export const Labels = {
  bit(vin, code, i, bit) {
    const k = `${code};${i};${bit};`, r = vin.model.startsWith('Golf 7') ? BITS.find((x) => x.startsWith(k)) : null;
    return r ? r.slice(k.length) : null;
  },
  did: (did) => DIDS[did] ?? null,
  suggested: (m) => (m.code === '17' ? [0x2260, 0x2261, 0xF199] : [0xF199]),
  /** Valore leggibile per i dati di cui si conosce il formato, altrimenti null. */
  value(did, v) {
    if (did === 0x2260 && v.length === 2) return numero(v) + ' km';
    if (did === 0x2261 && v.length === 2) return numero(v) + ' giorni';
    if (did === 0xF199 && v.length === 3) return `${u8(v[2])}/${u8(v[1])}/20${u8(v[0])}`;
    return did >= 0xF180 && did <= 0xF19E && did !== 0xF198 ? ascii(v) : null;
  },
};

// ---- TP2.0

/** KWP2000 su VW Transport Protocol 2.0: auto del gruppo VW dal 2004 al 2012 circa. Solo lettura. */
export class Tp20 {
  #tx = 0; #send = 0; #recv = 0; #block = 15; #open = false; #msg = null; #have = 0; #need = false; #acked = false; #asked = false; #done = [];
  constructor(elm, ad) { this.elm = elm; this.ad = ad; }
  /** CAN 11 bit a 500 kbit/s con lunghezza variabile e nessuna formattazione. */
  async begin() {
    this.elm.forget();
    for (const c of this.ad.userCan ? ['PBC001', 'SPB'] : ['SP6', 'V1', 'CFC0']) await this.elm.at(c);
    for (const [k, v] of [['S', '0'], ['H', '1'], ['CAF', '0'], ['AT', '0'], ['ST', '12']]) await this.elm.set(k, v);
  }
  async end() {
    await this.close();
    if (!this.ad.userCan) await this.elm.at('V0');
    this.elm.forget();
  }
  async open(dest) {
    await this.close();
    await this.elm.set('SH', '200');
    await this.elm.set('CRA', '2' + u8(dest));
    this.#tx = 0;
    for (const d of await this.#swap(u8(dest) + 'C00010000301')) if (d.length >= 7 && d[1] === 0xD0) this.#tx = (d[5] & 15) << 8 | d[4];
    if (!this.#tx) return false;
    await this.elm.set('SH', this.#tx.toString(16).toUpperCase().padStart(3, '0'));
    await this.elm.set('CRA', '300');
    this.#block = 15;
    for (const d of await this.#swap('A00F8AFF32FF')) if (d.length >= 2 && d[0] === 0xA1) { this.#block = Math.max(1, d[1] & 15); this.#open = true; }
    this.#send = this.#recv = 0;
    this.#msg = null;
    this.#done = [];
    return this.#open;
  }
  async close() {
    if (!this.#open) return;
    this.#open = false;
    await this.#swap('A8');
  }
  async #swap(hex) { return Elm.lines(await this.elm.send(hex, 3000)).map((l) => frame(l, false)?.d).filter(Boolean); }
  /** Interpreta i pacchetti arrivati; vero se è arrivato qualcosa di nuovo. */
  #feed(frames) {
    let nuovo = false;
    for (const d of frames) {
      const op = d[0] >> 4, seq = d[0] & 15;
      if (op === 0xB || op === 0x9) this.#acked = true;
      else if (d[0] === 0xA8) { this.#open = false; throw new NoReply('La centralina ha chiuso il collegamento'); }
      else if (d[0] === 0xA3) this.#asked = true;
      else if (op <= 3) {
        // I pacchetti che chiedono conferma vanno confermati anche se sono ripetizioni.
        this.#need ||= op <= 1;
        if (seq !== this.#recv) continue;
        this.#recv = this.#recv + 1 & 15;
        nuovo = true;
        let o = 1;
        if (!this.#msg) {
          if (d.length < 3) continue;
          this.#msg = new Uint8Array(d[1] << 8 | d[2]);
          this.#have = 0;
          o = 3;
        }
        const n = Math.min(this.#msg.length - this.#have, d.length - o);
        this.#msg.set(d.subarray(o, o + n), this.#have);
        this.#have += n;
        if (op === 1 || op === 3 || this.#have >= this.#msg.length) {
          if (this.#have === this.#msg.length) this.#done.push(this.#msg);
          this.#msg = null;
        }
      }
    }
    return nuovo;
  }
  async request(...kwp) {
    if (!this.#open) throw new NoReply('Canale chiuso');
    const m = Uint8Array.from([kwp.length >> 8, kwp.length, ...kwp]);
    this.#done = [];
    this.#msg = null;
    this.#need = false;
    for (let o = 0, n = 1; o < m.length; o += 7, n++) {
      const ultimo = o + 7 >= m.length, ferma = ultimo || n % this.#block === 0;
      this.#acked = false;
      this.#feed(await this.#swap(cifra(ultimo ? 1 : ferma ? 0 : 2) + cifra(this.#send) + esa(m.subarray(o, o + 7))));
      this.#send = this.#send + 1 & 15;
      if (ferma && !this.#acked && !ultimo) throw new NoReply('Pacchetto non confermato');
    }
    for (let vuoti = 0; vuoti < 25;) {
      if (this.#need) { this.#need = false; this.#feed(await this.#swap('B' + cifra(this.#recv))); }
      if (this.#asked) { this.#asked = false; this.#feed(await this.#swap('A10F8AFF32FF')); }
      if (this.#done.length && !this.#need) {
        const r = this.#done.shift();
        if (r.length >= 3 && r[0] === 0x7F) {
          if (r[2] === 0x78) continue;
          throw new Nrc(r[1], r[2]);
        }
        return r;
      }
      if (this.#need) continue;
      // La prova di canale (A3) riapre l'ascolto senza chiedere nulla di nuovo.
      if (!this.#feed(await this.#swap('A3'))) vuoti++;
    }
    throw new NoReply('La centralina non ha completato la risposta');
  }
  session() { return this.request(0x10, 0x89); }
  /** Elenco del gateway: coppie [indirizzo a due cifre, indirizzo TP2.0] delle centraline presenti. */
  async gatewayList() {
    const r = await this.request(0x1A, 0x9F), fuori = [], fine = Math.min(r.length, 3 + r[2]);
    for (let i = 3; i + 3 < fine; i += 4) if (r[i + 3] & 1 && r[i + 1] !== 0x13 && r[i]) fuori.push([r[i], r[i + 1]]);
    return fuori;
  }
  async identify(m) {
    const r = await this.request(0x1A, 0x9B);
    if (r.length < 18) return;
    m.part = ascii(r.slice(2, 14)) ?? '';
    m.software = ascii(r.slice(14, 18)) ?? '';
    if (r.length > 28) m.system = ascii(r.slice(28)) ?? '';
  }
  async faults(trazione) {
    const r = await this.request(0x18, 0x02, 0xFF, 0x00), fuori = [];
    for (let i = 2; i + 2 < r.length; i += 3) {
      const v = r[i] << 8 | r[i + 1];
      if (!v) continue;
      const d = new Dtc(trazione ? Dtc.sae(r[i], r[i + 1]) : String(v).padStart(5, '0'), -1, -1, v);
      d.origin = 'Memorizzato';
      fuori.push(d);
    }
    return fuori;
  }
  clearFaults() { return this.request(0x14, 0xFF, 0x00); }
  /** Blocco di misura: fino a quattro valori già convertiti. */
  async group(n) {
    const r = await this.request(0x21, n), fuori = [];
    for (let i = 2; i + 2 < r.length; i += 3) fuori.push(Tp20.measure(r[i], r[i + 1], r[i + 2]));
    return fuori;
  }
  /** Formule dei blocchi di misura VAG; quelle non note restano in forma grezza. */
  static measure(tipo, a, b) {
    const f = {1: [a * b * 0.2, 0, 'giri/min'], 2: [a * b * 0.002, 1, '%'], 3: [a * b * 0.002, 1, '°'], 5: [a * (b - 100) * 0.1, 1, '°C'], 6: [a * b * 0.001, 2, 'V'], 7: [a * b * 0.01, 0, 'km/h'],
      8: [a * b * 0.1, 1, ''], 12: [a * b * 0.001, 2, 'Ω'], 14: [a * b * 0.005, 2, 'bar'], 15: [a * b * 0.01, 2, 'ms'], 18: [a * b * 0.04, 0, 'mbar'], 19: [a * b * 0.01, 1, 'l'], 21: [a * b * 0.001, 2, 'V'],
      22: [a * b * 0.001, 2, 'ms'], 23: [b / 256 * a, 1, '%'], 24: [a * b * 0.001, 2, 'A'], 26: [b - a, 0, '°C'], 35: [a * b * 0.01, 1, 'l/h'], 36: [a * 2560 + b * 10, 0, 'km']}[tipo];
    if (tipo === 0) return '–';
    return f ? `${it(f[0], f[1])} ${f[2]}`.trim() : `tipo ${tipo}: ${u8(a)} ${u8(b)}`;
  }
}

// ---- auto

export const FAMILY = {VAG: 'Gruppo VW, centraline UDS', VAG_OLD: 'Gruppo VW, centraline TP2.0', UDS: 'Centraline UDS', OBD: 'Solo diagnosi standard'};
const PRESENT = Uint8Array.of(0x3E, 0);
const trazione = (m) => ['01', '02', '11'].includes(m.code);

/**
 * L'auto collegata: cosa è, quali centraline ha e cosa ci si può fare.
 * `p` segue i lavori lunghi: {step(frazione, testo), found(centralina), cancelled()}.
 */
export class Car {
  adapter = null; can = null; obd = null; vin = new Vin(''); family = 'OBD'; volts = NaN; modules = []; faults = []; scanned = false;
  /** Vero quando, tra una centralina e l'altra, la scansione può lasciare spazio ad altre richieste. */
  pausable = false;
  #tp = null;
  constructor(io) { this.io = io; this.elm = new Elm(io); }
  get alive() { return this.io.alive; }
  close() { this.io.close(); }
  get sfd() { return this.vin.sfd; }

  async connect(p) {
    await p.step(0.05, 'Apro il collegamento');
    await this.io.open();
    await p.step(0.25, "Interrogo l'adattatore");
    this.adapter = await Adapter.probe(this.elm);
    this.volts = await this.elm.volts();
    this.can = new Can(this.elm, this.adapter);
    this.obd = new Obd(this.elm, this.can);
    ferma(p);
    await p.step(0.5, "Cerco l'auto");
    const trovata = await this.obd.detect();
    const niente = () => new BusError("L'auto non risponde. Accendi il quadro e controlla che l'adattatore sia ben inserito.");
    if (this.adapter.level === 0) {
      if (!trovata) throw niente();
      this.vin = new Vin(await this.#vinFromEngine());
      return;
    }
    if (!trovata && !await this.#wakeUds()) throw niente();
    ferma(p);
    await p.step(0.75, 'Leggo il telaio');
    this.vin = new Vin(await this.#vinFromEngine());
    await p.step(0.85, 'Verifico cosa si può fare');
    await this.#classify();
    await p.step(1, 'Collegata');
  }
  /** Alcune auto elettriche non rispondono alla diagnosi standard ma le centraline ci sono. */
  async #wakeUds() {
    for (const a of [Addr.vag(0x710), Addr.vag(0x7E0), new Addr(0x18DA10F1, 0x18DAF110, true), new Addr(0x17FC0010, 0x17FE0010, true)]) {
      if (await this.#present(a)) { this.obd.protocol = a.ext ? '7' : '6'; return true; }
    }
    return false;
  }
  async #vinFromEngine() {
    if (this.obd.ecus.length || !this.obd.isCan && this.obd.protocol) {
      try { const v = await this.obd.readVin(); if (Vin.valid(v)) return v; } catch (e) { if (!uno(e, Nrc, NoReply, BusError)) throw e; }
    }
    if (!this.obd.isCan) return '';
    for (const tx of [0x710, 0x7E0, 0x714]) {
      try { const v = await new Uds(this.can, Addr.vag(tx)).text(0xF190); if (Vin.valid(v)) return v; } catch (e) { if (!this.alive) throw e; }
    }
    return '';
  }
  async #classify() {
    if (!this.obd.isCan) { this.family = 'OBD'; return; }
    let uds = null, gateway = false;
    if (this.obd.protocol === '6') {
      for (const tx of [0x710, 0x714, 0x70E]) if (await this.#present(Addr.vag(tx))) { uds = Addr.vag(tx); gateway = true; break; }
    }
    if (!uds) for (const a of this.obd.ecus) if (await this.#present(a)) { uds = a; break; }
    this.family = this.vin.vag && !gateway ? 'VAG_OLD' : this.vin.vag || gateway && !this.vin.maker ? 'VAG' : uds ? 'UDS' : 'OBD';
    if (uds) await this.can.probeLong(uds);
  }
  /** Chiede solo "ci sei?": non cambia nulla nella centralina. */
  async #present(a) {
    try { await this.can.request(a, PRESENT, 'SCAN'); return true; } catch (e) { if (uno(e, NoReply, BusError)) return false; throw e; }
  }

  /** Cerca le centraline e legge i guasti di ognuna. */
  async scan(deep, p) {
    this.modules = [];
    this.faults = [];
    this.scanned = false;
    this.volts = await this.elm.volts();
    if (this.obd.protocol && (this.obd.ecus.length || !this.obd.isCan)) {
      await p.step(0, 'Diagnosi standard');
      this.faults = await this.obd.faults();
    }
    if (this.family === 'VAG_OLD') await this.#scanTp20(p);
    this.pausable = true;
    try {
      if (this.family === 'VAG' || this.family === 'VAG_OLD') await this.#scanVag(p);
      if (this.family === 'UDS' || deep && this.family === 'VAG') await this.#sweep(deep, p);
    } finally { this.pausable = false; }
    this.scanned = true;
    await p.step(1, 'Scansione completata');
  }
  async #scanVag(p) {
    const lista = Catalog.vag();
    for (let i = 0; i < lista.length; i++) {
      ferma(p);
      let m = lista[i];
      await p.step(i / lista.length, m.name);
      const vero = await this.#locate(m.addr, false);
      if (!vero) continue;
      if (!vero.equals(m.addr)) m = m.at(vero);
      await this.#add(m, p);
    }
  }
  async #add(m, p) {
    const o = m.code && this.modules.find((x) => x.code === m.code);
    if (o) {
      // Il gateway la elencava come TP2.0 ma non rispondeva: è una centralina UDS.
      if (o.scanned || o.problem === null) return;
      this.modules.splice(this.modules.indexOf(o), 1);
    }
    try { await this.identify(m); } catch (e) { if (!uno(e, NoReply, BusError)) throw e; m.problem = e.message; }
    await this.readFaults(m);
    this.modules.push(m);
    p.found(m);
  }
  /** Prova tutti gli indirizzi diagnostici possibili: funziona su qualsiasi marca con UDS. */
  async #sweep(deep, p) {
    const lista = [], ext = this.obd.protocol === '7' || this.obd.protocol === '9', vag = this.family === 'VAG';
    if (!ext || deep) for (let tx = 0x700; tx < 0x7F0; tx++) if (tx !== 0x7DF) lista.push(new Addr(tx, tx + 8, false));
    if (vag) for (let i = 0; i < 256; i++) lista.push(new Addr(0x17FC0000 | i, 0x17FE0000 | i, true));
    else if (ext || deep) for (let i = 0; i < 256; i++) lista.push(new Addr(0x18DA00F1 | i << 8, 0x18DAF100 | i, true));
    for (let i = 0; i < lista.length; i++) {
      ferma(p);
      const a = lista[i];
      await p.step(i / lista.length, 'Indirizzo ' + a);
      if (this.modules.some((m) => m.addr.tx === a.tx || m.addr.rx === a.tx)) continue;
      const vero = await this.#locate(a, vag);
      if (vero) await this.#add(Catalog.unknown(vero), p);
    }
  }
  /** Sull'11 bit ogni marca usa uno scarto diverso tra richiesta e risposta: lo si legge dal bus. */
  async #locate(a, vag) {
    if (!this.adapter.mask) return await this.#present(a) ? a : null;
    try {
      const f = a.ext ? vag ? 0x17FE0000 : 0x18DAF100 : 0x700, m = a.ext ? 0x1FFFFF00 : 0x700;
      for (const x of await this.can.broadcast(a, PRESENT, f, m, 'SCAN')) {
        if (x.d.length >= 3 && (x.d[1] === 0x7E || x.d[1] === 0x7F && x.d[2] === 0x3E)) return new Addr(a.tx, x.id, a.ext);
      }
    } catch (e) { if (!uno(e, BusError)) throw e; }
    return null;
  }
  async #scanTp20(p) {
    const tp = this.#tp = new Tp20(this.elm, this.adapter);
    await tp.begin();
    try {
      let lista = [];
      await p.step(0, 'Elenco del gateway');
      try { if (await tp.open(0x1F)) { await tp.session(); lista = await tp.gatewayList(); } } catch (e) { if (!uno(e, NoReply, Nrc)) throw e; }
      const elencate = lista.length > 0;
      if (!elencate) lista = Array.from({length: 0x3F}, (_, i) => [0, i + 1]);
      for (let i = 0; i < lista.length; i++) {
        ferma(p);
        const [num, dest] = lista[i], code = num ? u8(num) : '', a = new Addr(0x200 | dest, 0x300, false);
        let m = code ? Catalog.byCode(code) : null;
        if (!m) { m = Catalog.unknown(a); m.name = code ? 'Centralina' : 'Centralina ' + u8(dest); }
        const t = Object.assign(new Module(code, m.name, a), {x: m.x, y: m.y, critical: m.critical, kind: 'TP20', tp20: dest});
        await p.step(i / lista.length, t.name);
        try {
          if (!await tp.open(dest)) {
            if (!elencate) continue;
            t.problem = 'Non risponde';
          } else {
            await tp.session();
            await tp.identify(t);
            t.faults = await tp.faults(trazione(t));
            t.scanned = true;
          }
        } catch (e) { if (!uno(e, NoReply, Nrc)) throw e; t.problem = e.message; }
        this.modules.push(t);
        p.found(t);
      }
    } finally {
      await tp.end();
      this.can.invalidate();
    }
  }

  uds(m) { return new Uds(this.can, m.addr); }
  async #kwp(m, lavoro) {
    const tp = this.#tp ??= new Tp20(this.elm, this.adapter);
    await tp.begin();
    try {
      if (!await tp.open(m.tp20)) throw new NoReply('La centralina non apre il collegamento');
      await tp.session();
      return await lavoro(tp);
    } finally {
      await tp.end();
      this.can.invalidate();
    }
  }
  async identify(m) {
    if (m.kind === 'TP20') { await this.#kwp(m, (t) => t.identify(m)); return; }
    const u = this.uds(m);
    m.part = await u.text(0xF187);
    m.software = await u.text(0xF189);
    m.system = await u.text(0xF197);
    m.dataset = await u.text(0xF19E);
    if (m.generic) {
      if (!m.software) m.software = await u.text(0xF195);
      if (m.system) m.name = m.system;
    }
  }
  /** Dati che servono solo nella scheda della centralina. */
  async details(m) {
    if (m.kind !== 'UDS') return;
    const u = this.uds(m);
    m.hardware = await u.text(0xF191);
    m.serial = await u.text(0xF18C);
  }
  async readFaults(m) {
    try {
      m.faults = m.kind === 'TP20' ? await this.#kwp(m, (t) => t.faults(trazione(m))) : await this.uds(m).faults();
      m.scanned = true;
      m.problem = null;
    } catch (e) {
      if (!uno(e, Nrc, NoReply, BusError)) throw e;
      m.scanned = false;
      m.problem = e.message;
    }
  }
  async clearFaults(m) {
    if (m.kind === 'TP20') await this.#kwp(m, (t) => t.clearFaults());
    else {
      const u = this.uds(m);
      try { await u.clearFaults(); } catch (e) {
        // Alcune centraline cancellano solo in sessione estesa.
        if (!uno(e, Nrc) || !e.unsupported && e.code !== 0x22) throw e;
        await u.session(3);
        await u.clearFaults();
      }
    }
    await this.readFaults(m);
  }
  group(m, n) { return this.#kwp(m, (t) => t.group(n)); }
  /** Legge un dato; se in sessione normale è rifiutato, riprova in quella estesa. */
  async read(m, did) {
    const u = this.uds(m);
    try { return await u.read(did); } catch (e) {
      if (!uno(e, Nrc) || ![0x22, 0x7F, 0x7E, 0x33].includes(e.code)) throw e;
      await u.session(3);
      return u.read(did);
    }
  }

  /** Condizioni prima di qualunque modifica: {text, level} con 0 = a posto, 1 = attenzione, 2 = impedisce. */
  async precheck() {
    const fuori = [], v = this.volts = await this.elm.volts();
    if (Number.isNaN(v)) fuori.push({text: "Batteria: l'adattatore non la misura", level: 1});
    else {
      const t = `Batteria ${it(v, 1)} V`;
      fuori.push(v < 11.8 ? {text: t + ', troppo scarica', level: 2} : v < 12.2 ? {text: t + ", un po' bassa", level: 1} : {text: t, level: 0});
    }
    let giri = NaN, vel = NaN;
    if (this.obd.ecus.length) try { [giri, vel] = await this.obd.live([Pids.get(0x0C), Pids.get(0x0D)]); } catch (e) { if (!uno(e, BusError)) throw e; }
    fuori.push(Number.isNaN(giri) ? {text: 'Motore: verifica tu che sia spento', level: 1} : giri > 0 ? {text: 'Motore acceso: spegnilo e lascia il quadro acceso', level: 2} : {text: 'Motore spento', level: 0});
    fuori.push(Number.isNaN(vel) ? {text: "Verifica tu che l'auto sia ferma", level: 1} : vel > 0 ? {text: "L'auto è in movimento", level: 2} : {text: 'Auto ferma', level: 0});
    return fuori;
  }
  /**
   * Scrive un dato e lo rilegge. Con Uncertain l'esito non è noto; con qualunque altro errore il
   * valore precedente è rimasto intatto.
   */
  async write(m, did, valore) {
    if (m.critical || m.generic || m.kind !== 'UDS') throw new Errore(ACCESS[m.access(this.adapter, this.sfd)][1]);
    if (did === 0xF190) throw new Errore('Il numero di telaio non si modifica');
    if (did === 0x2203) throw new Errore('Il contachilometri non si modifica');
    const u = this.uds(m);
    let partita = false;
    try {
      await u.session(3);
      if (m.login !== null) await u.login(m.login);
      if (this.family === 'VAG' || this.family === 'VAG_OLD') await u.stamp(new Date());
      partita = true;
      await u.write(did, valore);
      m.refused = false;
      if (valore.length > 4) this.adapter.longTx = true;
    } catch (e) {
      if (uno(e, Nrc)) { if (e.locked) m.refused = true; throw e; }
      if (uno(e, Undelivered)) { this.adapter.longTx = false; throw e; }
      // Senza conferma decide la rilettura qui sotto.
      if (!partita) throw e;
    }
    const riletto = await this.#readBack(u, did);
    // La sessione estesa scade comunque da sola dopo cinque secondi.
    try { await u.session(1); } catch (e) { if (!uno(e, Nrc, NoReply)) throw e; }
    return riletto;
  }
  /** Dopo una codifica alcune centraline si riavviano e tacciono per qualche secondo. */
  async #readBack(u, did) {
    for (let i = 0; i < 8; i++) {
      try { return await u.read(did); } catch (e) { if (!uno(e, NoReply, Nrc, BusError)) break; await pausa(400); }
    }
    throw new Uncertain('La centralina non risponde alla rilettura. Spegni e riaccendi il quadro, poi controlla il valore.');
  }
}

function ferma(p) { if (p.cancelled()) throw new Cancelled(); }
