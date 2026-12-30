// Il suono di Nottiluca: i brani che girano in tondo e si dissolvono uno nell'altro, la coda quando si va via, i menu che lo abbassano, i colpi
// intonati alla canzone. L'orologio, i colpi e il ronzio dei nastri vengono dal gioco (progetto di Risacca, web/nottiluca/js/sound.js), i volumi da suoni.json. I file dei colpi sono gli stessi, compressi senza perdere niente (flac).
import { audio } from '../../js/nucleo.js';
import { BRANI, scheda } from './brani.js';
const QUI = new URL('./suoni/', import.meta.url), APERTO = 20000, VOLUME = .7, COLPI = .343; // sul sito la musica parte da sola: sta tre decibel sotto a quella del gioco

const FATTI = { onda: [['onda1', 'onda2', 'onda3'], .8, 74], piena: [['piena'], .43, 74], buio: [['buio'], .89], guizzo: [['guizzo'], .83, 74], gemelle: [['gemelle'], .86, 74], presa: [['presa'], .74, 74], rilascio: [['rilascio'], .72, 74], perla: [['perla'], 1.27, 86], fioritura1: [['fioritura1.mp3'], .35, 74], fioritura2: [['fioritura2.mp3'], .33, 74], fioritura3: [['fioritura3.mp3'], .4, 74],
  spento: [['spento'], .52, 74], tocco: [['tocco'], .85], scorri: [['scorri'], 1.03], apri: [['apri'], .35], chiudi: [['chiudi'], .4], conferma: [['conferma.mp3'], .49] };

/** Le due metà di una dissolvenza a potenza costante: seno e coseno. */
const PASSI = 65, SALE = Float32Array.from({ length: PASSI }, (_, i) => Math.sin(i / (PASSI - 1) * Math.PI / 2)), SCENDE = SALE.slice().reverse(), CODA = Float32Array.from({ length: PASSI }, (_, i) => (1 - i / (PASSI - 1)) ** 1.7);
export const DISSOLVE = .45, FINE = 1.2, RESPIRO = .13;

/** Un valore che si sposta senza scatti anche se lo si interrompe a metà: il punto a cui era lo si calcola, perché non tutti i browser lo sanno dire. */
class Rampa {
  constructor(p, v, esponente) { this.p = p; this.e = esponente; this.v0 = this.v1 = v; this.t0 = this.t1 = 0; p.value = v; }
  adesso(t) { const u = this.t1 > this.t0 ? Math.min(1, Math.max(0, (t - this.t0) / (this.t1 - this.t0))) : 1; return this.e ? this.v0 * (this.v1 / this.v0) ** u : this.v0 + (this.v1 - this.v0) * u; }
  vai(v, t, dura) { const da = this.adesso(t); this.p.cancelScheduledValues(t); this.p.setValueAtTime(da, t); this.e ? this.p.exponentialRampToValueAtTime(v, t + dura) : this.p.linearRampToValueAtTime(v, t + dura); Object.assign(this, { v0: da, v1: v, t0: t, t1: t + dura }); }
}
const apri = async (a, f) => { const r = await fetch(new URL(f, QUI)); if (!r.ok) throw new Error('manca ' + f); const b = await r.arrayBuffer(); return new Promise((si, no) => { a.decodeAudioData(b, si, no)?.then?.(si, no); }); };

/** Quanto è forte un brano, come lo sente l'orecchio (meno i bassi, di più gli acuti): così stanno tutti alla stessa altezza di Plancton, che misura -12. I conti pesanti li fa il browser per conto suo. */
async function pari(b) {
  try {
    const o = new OfflineAudioContext(2, b.length, b.sampleRate), s = o.createBufferSource(), alti = o.createBiquadFilter(), bassi = o.createBiquadFilter(); s.buffer = b; alti.type = 'highshelf'; alti.frequency.value = 1680; alti.gain.value = 4; bassi.type = 'highpass'; bassi.frequency.value = 38; bassi.Q.value = -6; s.connect(alti).connect(bassi).connect(o.destination); s.start();
    const r = await o.startRendering(), x = r.getChannelData(0), y = r.numberOfChannels > 1 ? r.getChannelData(1) : x, passo = Math.round(b.sampleRate * .4), pezzi = []; for (let i = 0; i + passo <= x.length; i += passo) { let q = 0; for (let k = i; k < i + passo; k += 2) q += x[k] * x[k] + y[k] * y[k]; pezzi.push(q * 2 / passo); }
    const media = v => v.reduce((a, c) => a + c, 0) / v.length, soglia = media(pezzi.filter(v => v > 1e-7)) / 10, lufs = 10 * Math.log10(media(pezzi.filter(v => v > soglia))) - .691; return Math.min(1.6, Math.max(.5, 10 ** ((-12 - lufs) / 20)));
  } catch { return 1; }
}

export class Suono {
  #scarto = null; #file = new Map(); #colpi = new Map(); #voluto = null; #ultima = -9; #attesa = 0;
  constructor() { this.pronti = []; this.e = this.voce = null; this.zitto = false; }
  /** Prepara le vie del suono. I browser lo lasciano uscire solo dopo che qualcuno ha toccato la pagina. */
  prepara() {
    if (this.a) return this.a; if (!this.esiste) return null; const a = this.a = audio(), v = x => { const g = a.createGain(); g.gain.value = x; return g; }, basso = () => { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = APERTO; f.Q.value = .3; return f; };
    const piega = a.createWaveShaper(), n = 4097, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 2, q = Math.abs(x); c[i] = Math.sign(x) * (q < .7 ? q : .7 + .29 * Math.tanh((q - .7) / .29)); } piega.curve = c; // i picchi si piegano invece di gracchiare
    this.esce = v(1); this.musica = v(VOLUME); this.colpi = v(COLPI); this.velo = basso(); this.sotto = basso(); const meta = v(.5); this.musica.connect(this.velo).connect(this.sotto).connect(this.esce); this.colpi.connect(this.esce); this.esce.connect(meta).connect(piega).connect(a.destination);
    this.rEsce = new Rampa(this.esce.gain, this.zitto ? 0 : 1); this.rMusica = new Rampa(this.musica.gain, VOLUME); this.rVelo = new Rampa(this.velo.frequency, APERTO, true); a.addEventListener('statechange', () => this.cambia?.(a.state)); return a;
  }
  /** C'è chi non sa suonare: lo spettacolo va avanti lo stesso, zitto. */
  get esiste() { return !!(window.AudioContext || window.webkitAudioContext); }
  get sveglio() { return this.a?.state === 'running'; }
  /** Vero se il suono può uscire. Se nessuno ha ancora toccato la pagina la risposta non arriva mai: si aspetta poco. */
  async prova(ms = 250) { const a = this.prepara(); if (!a) return false; if (a.state !== 'running') await Promise.race([a.resume().catch(() => {}), new Promise(r => setTimeout(r, ms))]); return this.sveglio; }

  /** Scarica e apre un brano, una volta sola. */
  carica(i) {
    if (!this.esiste) return Promise.reject(new Error('niente suono'));
    if (!this.#file.has(i)) this.#file.set(i, Promise.all([scheda(i), apri(this.prepara(), BRANI[i].file + '.mp3')]).then(async ([s, b]) => this.pronti[i] = { b, giro: [s.da, s.a], ascolto: s.ascolto, vol: i ? await pari(b) : 1, salto: b.duration - s.a - .25 > .012 ? 1105 / 48000 : 0 }).catch(e => { this.#file.delete(i); throw e; })); // salto: c'è chi lascia in testa il silenzio aggiunto dall'mp3
    return this.#file.get(i);
  }
  caricaColpi(quali = Object.keys(FATTI)) { const a = this.prepara(); if (!a) return Promise.resolve(); return Promise.all([...quali.filter(n => !this.#colpi.has(n)).map(async n => { const [f, gain, nota] = FATTI[n], c = { gain, nota, b: [] }; this.#colpi.set(n, c); c.b = await Promise.all(f.map(x => apri(a, x.includes('.') ? x : x + '.flac'))).catch(() => { this.#colpi.delete(n); return []; }); }), quali.includes('presa') && !this.ronzio ? apri(a, 'corrente.mp3').then(b => { this.ronzio = b; }).catch(() => {}) : 0]); }

  // ---- l'orologio: di quanto il suono che esce adesso dalle casse sta avanti a quello della pagina. Si corregge poco per volta, e solo i salti veri si seguono subito
  batti() {
    const { a } = this; if (!a) return; const ora = performance.now(), s = a.getOutputTimestamp?.(), piano = a.currentTime - (a.outputLatency || a.baseLatency || .02); let sente = s?.contextTime > 0 ? s.contextTime + (ora - s.performanceTime) / 1000 : piano; if (!(Math.abs(sente - piano) < .3)) sente = piano;
    const q = sente - ora / 1000; this.#scarto = this.#scarto == null || Math.abs(q - this.#scarto) > .07 ? q : this.#scarto + (q - this.#scarto) * .06;
  }
  sente(ora = performance.now()) { return ora / 1000 + this.#scarto; }
  /** A che punto è il brano che si sente in quell'istante, in secondi e senza tornare mai indietro: i giri si contano. */
  at(ora) { return this.sente(ora) - this.voce.zero; }
  get suona() { return !!this.voce && this.sveglio; }

  // ---- i brani
  #una(i, da, t) {
    const { a, e } = this, { b, salto, vol, giro: [x, y] } = this.pronti[i], s = a.createBufferSource(), entra = a.createGain(), riserve = Array.from({ length: 5 }, () => a.createGain()); s.buffer = b; s.loop = true; s.loopStart = x + salto; s.loopEnd = y + salto;
    entra.gain.value = 0; const forza = a.createGain(); forza.gain.value = vol; [forza, entra, ...riserve, e.entra].reduce((p, q) => (p.connect(q), q), s); s.start(t, (da < y ? da : x + (da - x) % (y - x)) + salto); s.onended = () => riserve.at(-1).disconnect(); const v = { i, s, entra, riserve, usate: 0, zero: t - da }; e.voci.push(v); return v;
  }
  /** Comincia da un punto. da è un numero, oppure una funzione che per un istante della pagina dice a che punto è lo spettacolo: così il suono entra già a tempo. */
  comincia(i, da, entrata = .35) {
    this.batti(); this.taglia(.07); const { a } = this, v = x => { const g = a.createGain(); g.gain.value = x; return g; }, f = a.createBiquadFilter(), t = a.currentTime + .05; f.type = 'lowpass'; f.frequency.value = APERTO; f.Q.value = .3;
    const e = this.e = { entra: v(0), f, coda: v(1), taglio: v(1), voci: [] }; e.entra.connect(f).connect(e.coda).connect(e.taglio).connect(this.musica); e.entra.gain.setValueAtTime(0, t); e.entra.gain.linearRampToValueAtTime(1, t + entrata);
    this.voce = this.#una(i, typeof da === 'function' ? da((t - this.#scarto) * 1000) : da, t); this.voce.entra.gain.value = 1; this.#voluto = i; this.#ultima = t; clearTimeout(this.#attesa); return this.voce;
  }
  /**
   * Da un brano all'altro, a potenza costante. Chi scorre in fretta interrompe dissolvenze a metà: ogni voce ha le sue vie di riserva, e a ogni cambio
   * tutte quelle di prima scendono insieme lungo una nuova. Così la somma resta la stessa, qualunque sia il punto in cui le si interrompe.
   * Senza da si comincia poco prima dell'esplosione; con daccapo si riparte anche se è già lei a suonare.
   */
  passa(i, da, daccapo) {
    this.#voluto = i; clearTimeout(this.#attesa); if (!this.e || !this.sveglio) return Promise.resolve(false);
    return new Promise(fatto => { const via = async () => {
      if (!this.pronti[i]) { await new Promise(r => setTimeout(r, 90)); if (this.#voluto === i) await this.carica(i).catch(() => {}); } if (this.#voluto !== i || !this.pronti[i] || !this.e || !this.sveglio) return fatto(false); if (!daccapo && this.voce?.i === i && !this.voce.muore) return fatto(true); const { a, e } = this, manca = this.#ultima + RESPIRO - a.currentTime; if (manca > 0) { this.#attesa = setTimeout(via, manca * 1000 + 4); return; }
      const t = a.currentTime + .012; for (const v of e.voci) { const g = v.riserve[v.usate++]; if (!g) continue; g.gain.setValueCurveAtTime(SCENDE, t, DISSOLVE); if (!v.muore) { v.muore = t + DISSOLVE; v.s.stop(v.muore + .03); } } e.voci = e.voci.filter(v => v.muore > a.currentTime);
      this.voce = this.#una(i, da ?? this.pronti[i].ascolto, t); this.voce.entra.gain.setValueCurveAtTime(SALE, t, DISSOLVE); this.#ultima = t; fatto(true); }; via(); });
  }
  /** Si va via: la musica si dissolve in un secondo e due decimi, scendendo sott'acqua. */
  svanisci(dura = FINE) { const { a, e } = this; this.#voluto = null; clearTimeout(this.#attesa); if (!e || e.via) return; const t = a.currentTime; e.via = true; e.coda.gain.setValueCurveAtTime(CODA, t, dura); e.f.frequency.setValueAtTime(APERTO, t); e.f.frequency.exponentialRampToValueAtTime(240, t + dura); for (const v of e.voci) if (!v.muore) v.s.stop(t + dura + .03); clearTimeout(this.dopo); this.dopo = setTimeout(() => { if (this.e === e) this.e = this.voce = null; }, dura * 1000 + 60); }
  /** Basta, subito: per far posto a un altro suono, o perché la scheda non si vede più. */
  taglia(dura = .06) { const { a, e } = this; clearTimeout(this.dopo); clearTimeout(this.#attesa); this.e = this.voce = null; if (!e) return; const t = a.currentTime; e.taglio.gain.setValueAtTime(1, t); e.taglio.gain.linearRampToValueAtTime(0, t + dura); for (const v of e.voci) try { v.s.stop(t + dura + .02); } catch { /* era già finita */ } }
  /** Un menu aperto abbassa la musica di 9 decibel e le chiude sopra l'acqua. */
  menu(si) { if (!this.a || this.inMenu === si) return; this.inMenu = si; const t = this.a.currentTime, d = si ? .25 : .4; this.rMusica.vai(VOLUME * (si ? 10 ** (-9 / 20) : 1), t, d); this.rVelo.vai(si ? 850 : APERTO, t, d); }
  muto(si) { this.zitto = si; if (this.a) this.rEsce.vai(si ? 0 : 1, this.a.currentTime, .12); }

  // ---- i colpi
  /** midi lo intona (senza, resta com'è), lato va da -1 a 1. */
  colpo(nome, { midi, forza = 1, lato = 0 } = {}) {
    const c = this.#colpi.get(nome); if (!c?.b.length || !this.sveglio || this.zitto) return; const { a } = this, s = a.createBufferSource(), g = a.createGain(); s.buffer = c.b[Math.floor(Math.random() * c.b.length)]; if (midi != null && c.nota) s.playbackRate.value = 2 ** ((midi - c.nota) / 12); g.gain.value = c.gain * forza;
    const p = lato && a.createStereoPanner?.(); if (p) { p.pan.value = lato; s.connect(g).connect(p).connect(this.colpi); } else s.connect(g).connect(this.colpi); s.start();
  }
  /** La nota che si sente mentre si tiene un nastro; restituisce come spegnerla. */
  ronza(midi, lato = 0) {
    if (!this.ronzio || !this.sveglio || this.zitto) return () => {}; const { a } = this, s = a.createBufferSource(), g = a.createGain(), p = a.createStereoPanner?.() ?? a.createGain(); s.buffer = this.ronzio; s.loop = true; s.loopStart = .25; s.loopEnd = 2.25; s.playbackRate.value = 2 ** ((midi - 74) / 12);
    g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(2.08, a.currentTime + .09); if (p.pan) p.pan.value = lato; s.connect(g).connect(p).connect(this.colpi); s.start(0, .25 + Math.random()); return () => { const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .05); s.stop(t + .4); };
  }
  /** Una nota persa: per un attimo la musica va sott'acqua. */
  affonda() { if (!this.sveglio) return; const f = this.sotto.frequency, t = this.a.currentTime; f.cancelScheduledValues(t); f.setTargetAtTime(900, t, .018); f.setTargetAtTime(APERTO, t + .12, .26); }
}
/** L'altezza di un tocco: la nota scelta dal livello, portata dove i colpi suonano bene, con l'accordatura della canzone. */
export function altezza(livello, tono = 0) { let m = 60 + livello.key.root + tono; while (m < 66) m += 12; while (m > 85) m -= 12; return m + (livello.tuning ?? 0); }
