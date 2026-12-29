// Adattatore ELM327 e auto simulati, per la dimostrazione e per i test. Come sul chip vero, ciò che arriva
// mentre l'ELM non è in ascolto va perso. Il tempo è virtuale: stessi istanti della versione Android.
import {Transport, Addr, daEsa, esa, numero, pausa, u8, u16} from './motore.js';

/** Capacità dell'adattatore: quello buono, il clone tipico e quello che non sa inviare messaggi lunghi. */
export const CHIP = {
  good: () => ({version: 'ELM327 v2.2', flow: true, userCan: true, silent: true, mask: true, wildcard: true, digits: true, longTx: true, mute: ''}),
  cheap: () => ({...CHIP.good(), version: 'ELM327 v2.1', flow: false, userCan: false, silent: false, wildcard: false}),
  readOnly: () => ({...CHIP.cheap(), version: 'ELM327 v1.5', longTx: false}),
};

const testo = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
const unisci = (...v) => Uint8Array.from(v.flatMap((x) => [...x]));
const hex = (s) => parseInt(s, 16);
const limita = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
const b1 = (v, k) => [limita(v * k, 255)];
const b2 = (v, k) => { const x = limita(v * k, 65535); return [x >> 8, x & 255]; };

export class Sim extends Transport {
  now = 0; ignition = true; ecus = []; old = null; carProto = '6';
  #riga = ''; #bus = [];

  constructor(nome, chip, realismo) {
    super();
    this.nome = nome;
    this.chip = chip;
    this.realismo = realismo;
    this.#reset();
  }
  label() { return this.nome; }

  // ---- chip

  #reset() {
    Object.assign(this, {echo: true, spaces: true, headers: false, caf: true, cfc: true, responses: true, variable: false, st: 200, flowMode: 0, filter: 0, mask: 0, priority: 0x18,
      sh: '', flowId: null, flowData: null, proto: '0', ready: false});
    this.#bus = [];
  }
  async write(dati) {
    for (const c of dati) {
      if (c !== 13) { this.#riga += String.fromCharCode(c); continue; }
      const cmd = this.#riga, prima = this.now;
      this.#riga = '';
      this.now += 25;
      if (cmd === this.chip.mute) continue;
      const fuori = (this.echo ? cmd + '\r' : '') + this.#run(cmd.replace(/ /g, '').toUpperCase()) + '\r\r>';
      if (this.realismo > 0) await pausa((this.now - prima) * this.realismo);
      this.received(fuori);
    }
  }
  #run(c) {
    if (!c) return '';
    if (c.startsWith('AT')) return this.#at(c.slice(2));
    return /^[0-9A-F]/.test(c) ? this.#transmit(c) : '?';
  }
  #at(c) {
    const k = this.chip, si = (nome, v) => { this[nome] = v; return 'OK'; };
    if (c === 'Z' || c === 'WS') { this.now += 400; this.#reset(); return k.version; }
    if (c === 'I') return k.version;
    if (c === '@1') return 'OBDII to RS232 Interpreter';
    if (c === 'RV') return this.ignition ? '12.6V' : '12.3V';
    if (c === 'DPN') return this.proto === '0' ? 'A0' : this.proto;
    const interruttore = {E: 'echo', S: 'spaces', H: 'headers', CAF: 'caf', CFC: 'cfc', V: 'variable'}, m = /^(E|S|H|CAF|CFC|V|R)([01])$/.exec(c);
    if (m) return m[1] === 'R' ? (k.silent ? si('responses', m[2] === '1') : '?') : si(interruttore[m[1]], m[2] === '1');
    if (c === 'AR' || c === 'CRA') { this.filter = this.mask = 0; return 'OK'; }
    if (c === 'CTM1') return k.wildcard ? 'OK' : '?';
    if (c.startsWith('CRA')) {
      const a = c.slice(3);
      if (a.includes('X') && !k.wildcard) return '?';
      this.filter = hex(a.replace(/X/g, '0'));
      return si('mask', hex(a.replace(/[^X]/g, 'F').replace(/X/g, '0')));
    }
    if (c.startsWith('CF')) return k.mask ? si('filter', hex(c.slice(2))) : '?';
    if (c.startsWith('CM')) return k.mask ? si('mask', hex(c.slice(2))) : '?';
    if (c.startsWith('CP')) return si('priority', hex(c.slice(2)));
    if (c.startsWith('FC')) return k.flow ? this.#flow(c.slice(2)) : '?';
    if (c.startsWith('SH')) return si('sh', c.slice(2));
    if (c.startsWith('ST')) return si('st', (hex(c.slice(2)) || 50) * 4);
    if (c.startsWith('SP') || c.startsWith('TP')) { this.proto = c.slice(-1); this.ready = this.proto !== '0'; return 'OK'; }
    if (c.startsWith('PB')) return k.userCan ? 'OK' : '?';
    return /^(AT|L|M|AL$)/.test(c) ? 'OK' : '?';
  }
  #flow(c) {
    if (c.startsWith('SH')) this.flowId = c.slice(2);
    else if (c.startsWith('SD')) this.flowData = c.slice(2);
    else if (c.startsWith('SM')) {
      // Come da datasheet: la modalità 1 richiede prima identificativo e dati.
      if (c[2] === '1' && (this.flowId === null || this.flowData === null)) return '?';
      this.flowMode = +c[2];
    }
    return 'OK';
  }
  #txId() {
    const ext = this.proto === '7' || this.proto === '9';
    if (!this.sh) return ext ? 0x18DB33F1 : 0x7DF;
    return ext ? this.priority * 2 ** 24 + hex(this.sh) : hex(this.sh);
  }
  #transmit(c) {
    let vuole = Infinity;
    if (c.length % 2) {
      if (!this.chip.digits) return '?';
      vuole = hex(c.slice(-1));
      c = c.slice(0, -1);
    }
    const d = daEsa(c);
    if (!d?.length || d.length > 8 || this.caf && d.length > 7) return '?';
    if (!this.ignition) { this.now += 1500; return this.proto === '0' ? 'SEARCHING...\rUNABLE TO CONNECT' : 'CAN ERROR'; }
    let fuori = '';
    if (!this.ready) { fuori = 'SEARCHING...\r'; this.now += 900; this.proto = this.carProto; this.ready = true; }
    const utente = this.proto === 'B';
    if (this.carProto === '3') return this.proto === '3' ? fuori + this.#kline(d) : 'CAN ERROR';
    if (this.proto === '8' || this.proto === '9') return 'CAN ERROR';
    if (!utente && (this.proto === '7') !== (this.carProto === '7')) { this.now += this.st; return 'NO DATA'; }
    let f = d;
    if (!utente && !this.variable) {
      f = new Uint8Array(8);
      if (this.caf) { f[0] = d.length; f.set(d, 1); } else f.set(d);
    }
    // Quello che è arrivato mentre il chip era fermo al prompt è perso.
    this.#bus = this.#bus.filter((e) => e.time >= this.now);
    if (this.chip.longTx || d.length < 8) this.#deliver(this.#txId(), f);
    return this.responses ? fuori + this.#listen(vuole, utente) : '';
  }
  #listen(vuole, utente) {
    let scade = this.now + this.st, n = 0, fuori = '';
    while (n < vuole) {
      let e = null;
      for (const x of this.#bus) if (x.time <= scade && (!e || x.time < e.time)) e = x;
      if (!e) { this.now = scade; break; }
      this.#bus.splice(this.#bus.indexOf(e), 1);
      this.now = Math.max(this.now, e.time);
      if ((e.id & this.mask) !== (this.filter & this.mask)) continue;
      n++;
      scade = this.now + this.st;
      const ext = this.proto === '7' || this.proto === '9', sp = this.spaces ? ' ' : '';
      fuori += (this.headers ? e.id.toString(16).toUpperCase().padStart(ext ? 8 : 3, '0') + sp : '') + esa(e.d, sp) + '\r';
      if (!utente && this.cfc && e.d[0] >> 4 === 1) this.#autoFlow(e);
    }
    return n ? fuori : fuori + 'NO DATA';
  }
  #autoFlow(e) {
    if (this.flowMode === 1) { const f = new Uint8Array(8); f.set(daEsa(this.flowData)); this.#deliver(hex(this.flowId), f); }
    else if (e.id >= 0x7E8 && e.id <= 0x7EF) this.#deliver(e.id - 8, Uint8Array.of(0x30, 0, 0, 0, 0, 0, 0, 0));
  }
  /** Un frame messo sul bus dall'adattatore. */
  #deliver(id, f) {
    if (this.old && (id === 0x200 || id === 0x740)) { this.old.receive(id, f); return; }
    for (const e of this.ecus) if (id === e.tx || (id === 0x7DF || id === 0x18DB33F1) && e.obd) e.receive(f, id !== e.tx);
  }
  emit(ritardo, id, d) { this.#bus.push({time: this.now + ritardo, id, d: Uint8Array.from(d)}); }
  togli(id) { this.#bus = this.#bus.filter((e) => e.id !== id); }

  #kline(d) {
    this.now += 80;
    for (const e of this.ecus) {
      const r = e.standard(d);
      if (!r) continue;
      let parti = [r];
      if (r[0] === 0x49) {
        // Il telaio viaggia in cinque righe numerate da quattro caratteri.
        const v = new Uint8Array(20);
        v.set(r.slice(3), 20 - (r.length - 3));
        parti = [0, 1, 2, 3, 4].map((i) => [0x49, 2, i + 1, ...v.slice(i * 4, i * 4 + 4)]);
      } else if ([0x43, 0x47, 0x4A].includes(r[0])) {
        const p = new Uint8Array(7);
        p[0] = r[0];
        p.set(r.slice(2, 8), 1);
        parti = [p];
      }
      return parti.map((p) => { const x = [0x48, 0x6B, 0x10, ...p]; return esa([...x, x.reduce((s, v) => s + v, 0) & 255], this.spaces ? ' ' : '') + '\r'; }).join('');
    }
    return 'NO DATA';
  }

  // ---- auto pronte

  vag(tx, ...x) { const a = Addr.vag(tx), e = new Ecu(this, a.tx, a.rx, ...x); this.ecus.push(e); return e; }

  /** Auto MQB del 2017: tutto leggibile e modificabile. */
  static golf7(chip, realismo) { const s = new Sim('Demo: Golf 7', chip, realismo); s.#mqb('WVWZZZAUZHW000000'); return s; }
  /** Auto del 2021 con protezione SFD: si legge, le scritture vengono rifiutate. */
  static golf8(chip, realismo) {
    const s = new Sim('Demo: Golf 8', chip, realismo);
    s.#mqb('WVWZZZCDZMW000000');
    for (const e of s.ecus) e.sfd = true;
    return s;
  }
  #mqb(vin) {
    const e = this.vag(0x7E0, '04L906026XX', '9977', 'R4 2.0l TDI', 'EV_ECM20TDI02104L906026XX').coding('01190032232D00080000');
    e.obd = true;
    e.did(0xF190, esa(testo(vin))).fault(0x029900, 0x2F).fault(0x040300, 0x28);
    e.confirmed.push(0x0299);
    e.pending.push(0x0403);
    this.vag(0x7E1, '0CW300041X', '4516', 'GSG DQ200-7F', 'EV_TCMDQ200').coding('0014');
    this.vag(0x713, '5Q0614517XX', '0554', 'ESC', 'EV_Brake1UDSContiMK100').coding('01FA6AA1252800FC760501EB64C1808042002908').fault(0x5106F0, 0x08);
    this.vag(0x715, '5Q0959655XX', '0660', 'AirbagVW20', 'EV_AirbaVW20SMEVW37X').coding('30303030303038303643303030303030');
    const dash = this.vag(0x714, '5G0920860X', '2032', 'KOMBI', 'EV_DashBoardVDDMQBAB').coding('032500018E2101780C00');
    dash.slow = true;
    dash.did(0x2203, '01E2A4').did(0x2260, '2A30').did(0x2261, '00D2');
    this.vag(0x70E, '5Q0937084XX', '0153', 'BCM MQBAB M', 'EV_BCMMQB').coding('031E8603309E2AC060880041058000200000800000000000000000000000')
      .did(0x0910, '01').did(0x0911, '03').did(0x0935, '0F').did(0x0960, '00C8').fault(0x910A15, 0x09);
    this.vag(0x710, '5Q0907530X', '1224', 'GW MQB High', 'EV_GatewLear').coding('030100342B086F00CC00020F00000001000100000000000000000000000000').did(0xF190, esa(testo(vin))).fault(0xC15500, 0x08);
    this.vag(0x712, '5Q0909144XX', '1061', 'EPS_MQB_ZFLS', 'EV_SteerAssisMQB').coding('0000A1');
    this.vag(0x70C, '5Q0953521XX', '0140', 'LENKS.MODUL', 'EV_SMLSVALEOMQB').coding('001B140000');
    this.vag(0x746, '5G0907044XX', '1005', 'AC Manuell', 'EV_AirCondiFrontComfoUDS').coding('0000010002000000000000402000');
    this.vag(0x70A, '5Q0919294X', '0070', 'PARKHILFE 8K', 'EV_EPHVA18AU3700000').coding('001211');
    this.vag(0x74F, '3Q0980654X', '0272', 'MQB_VW_MFK_BOSCH', 'EV_MFKBoschVW32XPA').coding('00060A03A004000620610130884087248020').login = 20103;
    this.vag(0x74A, '5Q4959393X', '0110', 'TSG FS', 'EV_DCUDriveSideMAXHCONT').coding('0010B1003041');
    this.vag(0x74B, '5Q4959392X', '0110', 'TSG BFS', 'EV_DCUPasseSideMAXHCONT').coding('0010B1003041').fault(0x900C12, 0x08);
    this.vag(0x773, '5G0035XXXX', '0751', 'MU-H-LND-EU', 'EV_MUHig6C3Gen2HBAS').coding('02730001FF00000011110001000800001F0000C600');
    this.vag(0x767, '5QE035285X', '0131', 'OCU2', 'EV_OCULowLGE').coding('000100');
    for (const x of this.ecus) x.did(0xF18C, esa(testo('DEMO-' + u16(x.tx).slice(1))));
  }
  /** Auto del 2006 con centraline TP2.0. */
  static golf5(chip, realismo) {
    const s = new Sim('Demo: Golf 5', chip, realismo), e = new Ecu(s, 0x7E0, 0x7E8, '', '', '', '');
    e.obd = true;
    e.needStamp = false;
    e.did(0xF190, esa(testo('WVWZZZ1KZ6W000000')));
    e.confirmed.push(0x0101);
    s.ecus.push(e);
    s.old = new OldBus(s, [[0x19, 0x1F, '1K0907530X', 'Gateway          H07'], [0x01, 0x01, '03G906021X', 'R4 1,9L EDC G000SG', 0x0101], [0x03, 0x03, '1K0907379X', 'ESP FRONT MK60', 0x0522],
      [0x09, 0x20, '3C0937049X', 'Bordnetz-SG      H37'], [0x15, 0x05, '1K0909605X', '15 AIRBAG VW8R    021'], [0x17, 0x07, '1K0920863X', 'KOMBIINSTRUMENT VD1', 0x0531, 0x030B],
      [0x44, 0x09, '1K1909144X', 'EPS_ZFLS Kl.6']]);
    return s;
  }
  /** Auto di un altro gruppo, con indirizzi a 29 bit (come Fiat, Alfa Romeo e Jeep). */
  static fiat(chip) {
    const s = new Sim('Fiat', chip, 0);
    s.carProto = '7';
    for (const n of [0x10, 0x28, 0x40, 0x60]) {
      const e = new Ecu(s, 0x18DA00F1 | n << 8, 0x18DAF100 | n, '5195' + n, '0100', 'NODE' + u8(n), '');
      e.obd = n === 0x10;
      if (e.obd) e.did(0xF190, esa(testo('ZFA31200003000000')));
      s.ecus.push(e);
    }
    s.ecus[1].fault(0xC00100, 0x09);
    return s;
  }
  /** Auto su linea K (ISO 9141-2): solo diagnosi standard. */
  static kline(chip) {
    const s = new Sim('Linea K', chip, 0), e = new Ecu(s, 0, 0, '', '', '', '');
    s.carProto = '3';
    e.obd = true;
    e.did(0xF190, esa(testo('VF1BB000000000000')));
    e.confirmed.push(0x0133);
    s.ecus.push(e);
    return s;
  }
}

// ---- centralina UDS

class Ecu {
  dids = new Map(); faults = []; confirmed = []; pending = [];
  obd = false; sfd = false; slow = false; needStamp = true; login = 0; blockSize = 0;
  /** Millisecondi di silenzio dopo una codifica, e quante volte rispondere "occupata" prima di ubbidire. */
  resetMs = 0; busy = 0;
  #morta = 0; #session = 1; #unlocked = false; #dated = false; #shop = false; #in = null; #have = 0; #blocco = 0; #inTime = 0;
  #out = null; #pos = 0; #seq = 1; #outTime = 0; #primo = 0; #ultimo = -100000; #letture = 0;

  constructor(sim, tx, rx, part, sw, name, dataset) {
    Object.assign(this, {sim, tx, rx});
    for (const [d, v] of [[0xF187, part], [0xF189, sw], [0xF191, part], [0xF197, name], [0xF19E, dataset]]) this.dids.set(d, testo(v));
    this.did(0xF198, '000000003039').did(0xF199, '170321').did(0xF19A, '000000003039');
  }
  coding(h) { return this.did(0x0600, h); }
  fault(raw, stato) { this.faults.push([raw, stato]); return this; }
  did(id, h) { this.dids.set(id, daEsa(h)); return this; }

  receive(f, funzionale) {
    const s = this.sim;
    if (s.now < this.#morta) return;
    switch (f[0] >> 4) {
      case 0: if (f[0] & 15) this.#answer(f.slice(1, 1 + (f[0] & 15)), funzionale); break;
      case 1:
        this.#in = new Uint8Array((f[0] & 15) << 8 | f[1]);
        this.#in.set(f.subarray(2, 8));
        this.#have = 6;
        this.#blocco = 0;
        this.#inTime = s.now;
        s.emit(4, this.rx, [0x30, this.blockSize, 0, 0, 0, 0, 0, 0]);
        break;
      case 2: {
        // Oltre un secondo tra un frame e l'altro la centralina rinuncia.
        if (!this.#in || s.now - this.#inTime > 1000) { this.#in = null; return; }
        this.#inTime = s.now;
        const n = Math.min(7, this.#in.length - this.#have);
        this.#in.set(f.subarray(1, 1 + n), this.#have);
        this.#have += n;
        if (this.#have >= this.#in.length) { const m = this.#in; this.#in = null; this.#answer(m, funzionale); }
        else if (this.blockSize > 0 && ++this.#blocco === this.blockSize) { this.#blocco = 0; s.emit(4, this.rx, [0x30, this.blockSize, 0, 0, 0, 0, 0, 0]); }
        break;
      }
      case 3: {
        if (!this.#out || s.now - this.#outTime > 1000) return;
        const bs = f[1], passo = Math.max(1, f[2] & 127);
        let t = 2;
        for (let k = 0; this.#pos < this.#out.length && (!bs || k < bs); k++, t += passo) {
          const cf = new Uint8Array(8), pezzo = this.#out.subarray(this.#pos, this.#pos + 7);
          cf[0] = 0x20 | this.#seq++ & 15;
          cf.set(pezzo, 1);
          this.#pos += pezzo.length;
          s.emit(t, this.rx, cf);
        }
        this.#outTime = s.now + t;
        if (this.#pos >= this.#out.length) this.#out = null;
        break;
      }
      default:
    }
  }
  #send(ritardo, m) {
    const f = new Uint8Array(8);
    if (m.length <= 7) { f[0] = m.length; f.set(m, 1); } else {
      f[0] = 0x10 | m.length >> 8;
      f[1] = m.length;
      f.set(m.subarray(0, 6), 2);
      this.#out = m;
      this.#pos = 6;
      this.#seq = 1;
      this.#outTime = this.sim.now + ritardo;
    }
    this.sim.emit(ritardo, this.rx, f);
  }
  #answer(q, funzionale) {
    let r = this.obd && q[0] <= 0x0A ? this.standard(q) : this.#uds(q);
    if (!r || funzionale && r[0] === 0x7F) return;
    r = Uint8Array.from(r);
    if (this.busy > 0 && q[0] === 0x22) { this.busy--; this.#send(12, Uint8Array.of(0x7F, 0x22, 0x21)); return; }
    const scrive = q[0] === 0x2E && r[0] === 0x6E && q[1] === 6;
    if (scrive && this.resetMs > 0) this.#morta = this.sim.now + this.resetMs;
    if (this.slow && scrive) { this.#send(12, Uint8Array.of(0x7F, 0x2E, 0x78)); this.#send(1700, r); } else this.#send(12, r);
  }
  #uds(q) {
    const sid = q[0], did = q.length >= 3 ? q[1] << 8 | q[2] : 0, no = (c) => [0x7F, sid, c];
    switch (sid) {
      case 0x3E: return q[1] & 0x80 ? null : [0x7E, 0];
      case 0x10:
        this.#session = q[1];
        this.#unlocked = this.#dated = this.#shop = false;
        return [0x50, q[1], 0, 0x32, 1, 0xF4];
      case 0x22: {
        const r = [0x62];
        for (let i = 1; i + 1 < q.length; i += 2) { const v = this.dids.get(q[i] << 8 | q[i + 1]); if (v) r.push(q[i], q[i + 1], ...v); }
        return r.length === 1 ? no(0x31) : r;
      }
      case 0x2E: {
        if (this.#session !== 3) return no(0x7F);
        const ora = this.dids.get(did);
        if (!ora) return no(0x31);
        if (this.sfd || this.login && !this.#unlocked) return no(0x33);
        if (did === 0xF199) this.#dated = true;
        else if (did === 0xF198) this.#shop = true;
        else if (this.needStamp && !(this.#dated && this.#shop)) return no(0x24);
        if (ora.length !== q.length - 3) return no(0x13);
        this.dids.set(did, q.slice(3));
        return [0x6E, q[1], q[2]];
      }
      case 0x27:
        if (this.#session !== 3) return no(0x7F);
        if (q[1] === 3) return [0x67, 3, 0x12, 0x34, 0xFF, 0xF0];
        this.#unlocked = this.login !== 0 && numero(q.slice(2, 6)) === 0x1234FFF0 + this.login;
        return this.#unlocked ? [0x67, 4] : no(0x35);
      case 0x19: return [0x59, 2, 0xFF, ...this.faults.filter(([, s]) => s & q[2]).flatMap(([c, s]) => [c >> 16 & 255, c >> 8 & 255, c & 255, s])];
      case 0x14:
        // Un guasto ancora presente ricompare subito, come nella realtà.
        this.faults = this.faults.filter(([, s]) => s & 1);
        return [0x54];
      case 0x31: return this.#session !== 3 ? no(0x7F) : this.sfd ? no(0x33) : [0x71, q[1], q[2], q[3], 0];
      case 0x2F: return this.#session !== 3 ? no(0x7F) : this.sfd ? no(0x33) : [0x6F, q[1], q[2], q[3]];
      default: return no(0x11);
    }
  }

  // ---- diagnosi standard

  standard(q) {
    const lista = (sid, v) => Uint8Array.from([sid, v.length, ...v.flatMap((c) => [c >> 8, c & 255])]);
    switch (q[0]) {
      case 1: {
        const r = [0x41];
        for (const id of q.slice(1)) { const v = this.#pid(id); if (v) r.push(id, ...v); }
        return r.length === 1 ? null : Uint8Array.from(r);
      }
      case 2: {
        if (!this.confirmed.length) return null;
        const c = this.confirmed[0], v = q[1] === 2 ? [c >> 8, c & 255] : this.#frozen(q[1]);
        return v ? Uint8Array.from([0x42, q[1], 0, ...v]) : null;
      }
      case 3: return lista(0x43, this.confirmed);
      case 7: return lista(0x47, this.pending);
      case 9: { const v = this.dids.get(0xF190); return q[1] !== 2 || !v ? null : unisci([0x49, 2, 1], v); }
      case 4: this.confirmed = []; this.pending = []; return Uint8Array.of(0x44);
      default: return null;
    }
  }
  /** Condizioni registrate al momento del guasto: auto in accelerazione a motore caldo. */
  #frozen(id) {
    return {0x0C: b2(2140, 4), 0x0D: b1(63, 1), 0x04: b1(71, 2.55), 0x05: b1(129, 1), 0x0F: b1(71, 1), 0x0B: b1(142, 1), 0x10: b2(38.4, 100), 0x11: b1(46, 2.55)}[id] ?? null;
  }
  /**
   * Il motore simulato parte quando i dati vengono letti di continuo e si ferma quando si smette. Due controlli
   * ravvicinati prima di una modifica non bastano ad accenderlo.
   */
  #engine(chiede) {
    const t = this.sim.realismo > 0 ? performance.now() : this.sim.now;
    if (chiede) {
      if (t - this.#ultimo > 2500) { this.#primo = t; this.#letture = 0; }
      this.#ultimo = t;
      this.#letture++;
    }
    return this.#letture > 4 && t - this.#ultimo < 2500 && t - this.#primo > 1200;
  }
  #pid(id) {
    const t = performance.now() / 1000, onda = Math.sin(t * 0.9) * 0.5 + Math.sin(t * 0.37) * 0.5, on = this.#engine(id === 0x0C), k = on ? Math.max(0, onda) : 0;
    switch (id) {
      case 0x00: return daEsa('BE3FA813');
      case 0x20: return daEsa('80020001');
      case 0x40: return daEsa('4CC00010');
      case 0x01: return [this.confirmed.length ? 0x80 | this.confirmed.length : 0, 0x07, 0xE1, 0x01];
      case 0x04: return b1(on ? 22 + k * 60 : 0, 2.55);
      case 0x05: return b1(128, 1);
      case 0x06: return b1(128 + onda * 4, 1);
      case 0x07: return b1(130, 1);
      case 0x0B: return b1(on ? 34 + k * 90 : 100, 1);
      case 0x0C: return b2(on ? 830 + k * 2600 + Math.sin(t * 7) * 12 : 0, 4);
      case 0x0D: return b1(on ? k * 78 : 0, 1);
      case 0x0E: return b1((on ? 8 + k * 18 : 0) + 64, 2);
      case 0x0F: return b1(64, 1);
      case 0x10: return b2(on ? 3.2 + k * 48 : 0, 100);
      case 0x11: return b1(on ? 14 + k * 52 : 12, 2.55);
      case 0x13: case 0x1C: return b1(6, 1);
      case 0x15: return daEsa('5AFF');
      case 0x1F: return b2(on ? 420 : 0, 1);
      case 0x21: return b2(0, 1);
      case 0x2F: return b1(63, 2.55);
      case 0x42: return b2(on ? 14.1 + onda * 0.1 : 12.5, 1000);
      case 0x45: return b1(on ? 6 + k * 50 : 3, 2.55);
      case 0x46: return b1(58, 1);
      case 0x49: case 0x4A: return b1(on ? 14 + k * 60 : 14, 2.55);
      case 0x5C: return b1(131, 1);
      default: return null;
    }
  }
}

// ---- auto TP2.0

/** Bus con centraline KWP2000 su TP2.0: canale, conferme e ritrasmissioni comprese. */
class OldBus {
  units = new Map();
  #cur = null; #dest = 0; #inSeq = 0; #outSeq = 0; #in = null; #have = 0; #coda = []; #attende = false;
  constructor(sim, unita) {
    this.sim = sim;
    for (const [code, addr, part, name, ...faults] of unita) this.units.set(addr, {code, part, name, faults});
  }
  receive(id, f) {
    const s = this.sim;
    if (id === 0x200) {
      if (f[1] !== 0xC0) return;
      this.#cur = this.units.get(f[0]) ?? null;
      if (!this.#cur) return;
      this.#dest = f[0];
      this.#inSeq = this.#outSeq = 0;
      this.#in = null;
      this.#coda = [];
      s.togli(0x300);
      s.emit(8, 0x200 | this.#dest, daEsa('00D00003400701'));
      return;
    }
    if (!this.#cur) return;
    const op = f[0];
    if (op === 0xA0 || op === 0xA3) s.emit(6, 0x300, daEsa('A10F8AFF4AFF'));
    else if (op === 0xA8) { s.emit(6, 0x300, [0xA8]); this.#cur = null; s.togli(0x300); }
    else if (op >> 4 === 0xB) { if (this.#attende) { this.#attende = false; s.togli(0x300); this.#pump(4); } }
    else if (op >> 4 <= 3) {
      if ((op & 15) !== this.#inSeq) return;
      this.#inSeq = this.#inSeq + 1 & 15;
      let o = 1;
      if (!this.#in) { this.#in = new Uint8Array(f[1] << 8 | f[2]); this.#have = 0; o = 3; }
      const n = Math.min(this.#in.length - this.#have, f.length - o);
      this.#in.set(f.subarray(o, o + n), this.#have);
      this.#have += n;
      if (op >> 4 <= 1) s.emit(3, 0x300, [0xB0 | this.#inSeq]);
      if (this.#have >= this.#in.length) { const r = this.#kwp(this.#in); this.#in = null; this.#split(r); this.#pump(20); }
    }
  }
  #split(r) {
    const m = Uint8Array.from([r.length >> 8, r.length & 255, ...r]);
    for (let o = 0, k = 0; o < m.length; o += 7) {
      const op = o + 7 >= m.length ? 1 : ++k % 15 === 0 ? 0 : 2;
      this.#coda.push(Uint8Array.from([op << 4 | this.#outSeq, ...m.subarray(o, o + 7)]));
      this.#outSeq = this.#outSeq + 1 & 15;
    }
  }
  #pump(ritardo) {
    while (this.#coda.length) {
      const p = this.#coda.shift();
      this.sim.emit(ritardo, 0x300, p);
      if (p[0] >> 4 <= 1) {
        this.#attende = true;
        // Senza conferma entro un decimo di secondo il pacchetto viene ripetuto.
        for (let i = 1; i <= 5; i++) this.sim.emit(ritardo + i * 100, 0x300, p);
        return;
      }
      ritardo += 10;
    }
  }
  #kwp(q) {
    const c = this.#cur;
    switch (q[0]) {
      case 0x10: return [0x50, q[1]];
      case 0x1A:
        if (q[1] === 0x9F && this.#dest === 0x1F) return [0x5A, 0x9F, this.units.size * 4 + 1, ...[...this.units].flatMap(([a, u]) => [u.code, a, 0, 1]), 1];
        if (q[1] === 0x9B) return [0x5A, 0x9B, ...testo(c.part.padEnd(12) + '0110'), 3, 0, 0, 0x1F, 0, 0, 0, 0, 0, 0, ...testo(c.name)];
        return [0x7F, q[0], 0x31];
      case 0x18: return [0x58, c.faults.length, ...c.faults.flatMap((v) => [v >> 8, v & 255, 0x23])];
      case 0x14: c.faults = []; return [0x54, 0xFF, 0];
      case 0x21: return q[1] === 1 ? daEsa('6101 01A014 050ABC 0F0A2D 000000') : [0x7F, q[0], 0x31];
      default: return [0x7F, q[0], 0x11];
    }
  }
}
