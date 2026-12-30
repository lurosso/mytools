// Le regole della partita, prese dal gioco (progetto di Risacca, web/nottiluca/js/game.js e hands.js): che cosa si è suonato, quanto bene, quanti punti. Qui non
// si disegna e non si suona niente. Di diverso c'è che la musica gira in tondo: una partita dura un giro, e tra la pista che suona da sola e chi ci
// mette le mani si passa quando si vuole.

/** Quanto è venuto bene un colpo: BUIO, TENUE, VIVA, PIENA. */
export const BUIO = 0, TENUE = 1, VIVA = 2, PIENA = 3;
const ENTRO = [Infinity, 120, 70, 35], VALE = [0, .45, .8, 1], TARDI = ENTRO[TENUE];
/** La fioritura: da quanti colpi di fila, e per quanto si moltiplica. Le stelle, in parti del punteggio pieno. */
const FIORI = [[10, 2], [25, 3], [50, 4]], STELLE = [.3, .5, .68, .82, .93], TUTTO = 1_000_000;
/** Quanto può stare lontano un tocco dal centro del tasto, in correnti; e il dito dal nastro che tiene. */
const VICINO = .8, GUINZAGLIO = 1.35, GRAZIA = 180, CODA = 120, STRADA = .055, SVELTO = 260, SCIVOLA = 200;
const ATTESA = 0, PRONTA = 1, TENUTA = 2, LASCIATA = 3, FATTA = 4;
const volte = fila => FIORI.findLast(([da]) => fila >= da)?.[1] ?? 1, giudica = s => Math.abs(s) <= ENTRO[PIENA] ? PIENA : Math.abs(s) <= ENTRO[VIVA] ? VIVA : TENUE;

/** Dove passa il nastro di una nota lunga: la corrente, con i decimali. Ci si sposta appena prima che la melodia cambi nota, con una curva morbida. */
export function segui(nota, ms) { let { lane } = nota; for (const [t, a] of nota.path ?? []) { const u = (ms - t) / SCIVOLA + 1; if (u <= 0) break; if (u < 1) return lane + (a - lane) * u * u * (3 - 2 * u); lane = a; } return lane; }

export class Partita {
  /** da: le note di prima si danno per fatte. sola: il livello si suona da solo, sempre in tempo. conto: i colpi di fila, che passano da un giro all'altro. */
  constructor(livello, { da = 0, sola = true, conto = { fila: 0 } } = {}) {
    this.sola = sola; this.conto = conto; this.note = livello.notes.filter(n => n.t >= da).map((n, i) => ({ ...n, i, u: (n.lane + .5) / n.of, stato: ATTESA, esito: null, dito: null })); this.prima = 0; this.grezzo = 0; this.dita = new Map(); this.novita = [];
    let tutto = 0, parti = livello.notes.reduce((n, x) => n + (x.kind === 'hold' ? 2 : 1), 0); for (let k = 1; k <= parti; k++) tutto += volte(k); this.unita = TUTTO / Math.max(1, tutto); // un nastro conta due volte: quando lo si prende e quando lo si finisce
  }
  get punti() { return Math.min(TUTTO, Math.round(this.grezzo * this.unita)); }
  get stelle() { return STELLE.filter(s => this.punti >= s * TUTTO).length; }
  get fila() { return this.conto.fila; }
  get volte() { return volte(this.fila); }
  get finita() { return this.prima >= this.note.length; }
  /** Quanti millesimi mancano alla nota che si prenderebbe toccando lì adesso: a cavallo tra due giri dice a quale dei due si voleva suonare. */
  distanza(u, ms) { const n = this.#scegli(u, ms, x => x.stato === ATTESA); return n ? Math.abs(ms - n.t) : Infinity; }
  prendi() { const n = this.novita; this.novita = []; return n; }

  /** Un dito, un tasto o il mouse si appoggia, in un posto della pista da 0 a 1. Un tasto della tastiera non può scorrere né seguire un nastro. */
  premi(id, u, ms, tasto = false) {
    const d = { u, da: u, tasto, nota: null }; this.dita.set(id, d);
    for (const n of this.#vicine(ms)) if (n.stato === LASCIATA && this.#sopra(n, d, ms)) { n.stato = TENUTA; n.dito = id; d.nota = n; this.novita.push({ che: 'ripresa', nota: n }); return n; }
    const n = this.#scegli(u, ms, x => x.stato === ATTESA); if (!n) return null; d.nota = n; n.dito = id; n.scarto = ms - n.t;
    if (n.kind === 'flick' && !tasto) { n.stato = PRONTA; n.da = ms; return n; } this.#colpita(n, giudica(n.scarto), ms); return n;
  }
  /** Il dito si sposta: strada è quanta ne ha fatta nell'ultimo decimo di secondo, in larghezze di pista. */
  muovi(id, u, strada, ms) {
    const d = this.dita.get(id); if (!d) return; d.u = u; const n = d.nota; if (n?.stato === PRONTA) { if (strada >= STRADA) this.#colpita(n, giudica(n.scarto), ms); return; }
    if (strada < STRADA * 1.6 || n?.stato === TENUTA) return; const g = this.#scegli(u, ms, x => x.stato === ATTESA && x.kind === 'flick'); if (!g || ms < g.t - ENTRO[VIVA]) return; g.scarto = ms - g.t; this.#colpita(g, giudica(g.scarto), ms);
  }
  lascia(id, ms) { const n = this.dita.get(id)?.nota; this.dita.delete(id); if (!n || n.dito !== id) return; if (n.stato === PRONTA) this.#colpita(n, TENUE, ms); else if (n.stato === TENUTA) this.#molla(n, ms); }

  /** Il primo tocco di chi prende il comando dura un attimo: se era una nota lunga, a tenerla resta la pista. */
  affida(id, ms) { const n = this.dita.get(id)?.nota; if (n?.stato === TENUTA) { n.dito = 'sola'; this.dita.delete(id); } else this.lascia(id, ms); }

  /** Il tempo passa: ciò che nessuno ha suonato si spegne, i nastri arrivano in fondo. */
  avanza(ms) {
    if (this.sola) for (const n of this.#vicine(ms)) if (n.stato === ATTESA && ms >= n.t) { n.scarto = 0; n.dito = 'sola'; this.#colpita(n, PIENA, ms); }
    for (const n of this.#vicine(ms)) {
      if (n.stato === ATTESA && ms - n.t > TARDI) { n.stato = FATTA; n.esito = BUIO; n.quando = ms; this.novita.push({ che: 'persa', nota: n, esito: BUIO, ...this.#conta(BUIO) }); }
      else if (n.stato === PRONTA && ms - n.da > SVELTO) this.#colpita(n, TENUE, ms);
      else if (n.stato === TENUTA) { const d = this.dita.get(n.dito); if (ms >= n.end) this.#finita(n, PIENA); else if (n.dito !== 'sola' && !(d && this.#sopra(n, d, ms))) this.#molla(n, ms); }
      else if (n.stato === LASCIATA && ms - n.da > GRAZIA) this.#finita(n, BUIO);
    }
    while (this.prima < this.note.length && this.note[this.prima].stato === FATTA) this.prima++;
  }
  /** Chi suonava ha smesso: ciò che teneva vale come finito, e la pista riprende da sola. */
  riposa(ms) { for (const n of this.#vicine(ms)) { if (n.stato === PRONTA) this.#colpita(n, giudica(n.scarto), ms); else if (n.stato === LASCIATA || (n.stato === TENUTA && n.dito !== 'sola')) this.#finita(n, VIVA); } this.dita.clear(); }

  *#vicine(ms) { for (let i = this.prima; i < this.note.length; i++) { const n = this.note[i]; if (n.t - ms > TARDI) return; if (n.stato !== FATTA) yield n; } }
  /** La nota che si voleva suonare: la più vicina nel tempo e nello spazio; tra due nella stessa corrente, quella che viene prima. */
  #scegli(u, ms, va) { let m = null, poco = Infinity; for (const n of this.#vicine(ms)) { const l = Math.abs(u - n.u) * n.of; if (!va(n) || Math.abs(ms - n.t) > TARDI || l > VICINO) continue; const c = Math.abs(ms - n.t) + 45 * l + (m && m.lane === n.lane ? 35 : 0); if (c < poco) [m, poco] = [n, c]; } return m; }
  #sopra(n, d, ms) { return d.tasto ? Math.abs(d.da - n.u) * n.of <= VICINO : Math.abs(d.u * n.of - .5 - segui(n, ms)) <= GUINZAGLIO; }
  #conta(esito) { if (esito === BUIO) { const era = this.fila; this.conto.fila = 0; return { era, su: false }; } const v = this.volte; this.conto.fila++; this.grezzo += VALE[esito] * this.volte; return { era: this.fila, su: this.volte > v }; }
  #colpita(n, esito, ms) { n.esito = esito; n.stato = n.kind === 'hold' ? TENUTA : FATTA; n.quando = ms; this.novita.push({ che: 'colpo', nota: n, esito, ...this.#conta(esito) }); }
  #molla(n, ms) { if (ms >= n.end - CODA) return this.#finita(n, ms >= n.end - ENTRO[VIVA] ? PIENA : VIVA); n.stato = LASCIATA; n.da = ms; this.novita.push({ che: 'lasciata', nota: n }); }
  #finita(n, esito) { n.stato = FATTA; n.coda = esito; this.novita.push({ che: 'fine', nota: n, esito, ...this.#conta(esito) }); }
}
export const tenuta = n => n.stato === TENUTA, fatta = n => n.stato === FATTA, lasciata = n => n.stato === LASCIATA, pronta = n => n.stato === PRONTA;

/** Dove stanno i tasti sulla pista. Con tre correnti quella di mezzo la prendono sia F sia J. */
export const TASTI = { KeyD: .125, KeyF: .375, KeyJ: .625, KeyK: .875 };
/** Il dito che scorre: quanta strada fa davvero nell'ultimo decimo di secondo, senza contare il tremolio di chi sta fermo. */
export class Scia { constructor(x, y, t) { this.v = [[x, y, t]]; } a(x, y, t) { const v = this.v; v.push([x, y, t]); while (v.length > 2 && t - v[0][2] > 100) v.shift(); return Math.hypot(x - v[0][0], y - v[0][1]); } }
/** L'istante di un gesto è quello in cui il dito ha toccato, non quello in cui la pagina se ne accorge. */
export const quando = e => { const o = performance.now(); return e.timeStamp > 0 && e.timeStamp <= o && o - e.timeStamp < 200 ? e.timeStamp : o; };
