// La pista: una lastra di pietra opaca che scende dalla nebbia come uno scivolo, con i tasti che ci scorrono sopra. È la scena del gioco (progetto di Risacca,
// web/nottiluca/js/scene.js). Qui la tela è larga quanto la sezione: la pista si disegna in una finestra al centro, e attorno ci stanno la nebbia,
// l'acqua della pagina e le gocce. In più rispetto al gioco: il fronte che le cambia tinta, il colpo che la percorre, le lastre delle canzoni.
import { nitidezza, resa, limita, mix } from '../../js/nucleo.js';
import { contesto, programmi, bersaglio, immagine, elenco, palco, solido } from './gl.js';
import { parole } from './lettere.js';
import { atlante, posto } from './copertine.js';
import * as M from './satin.js';
import * as F from './forme.js';

/** L'inquadratura: inclinazione, focale, altezza dell'occhio, dove si incontrano le linee e dove si colpisce (da -1, in basso, a 1). Poi il nastro. */
export const FORMA = { tilt: 41, lens: 1.46, eye: 1.62, horizon: 1.2, reach: 6, from: 2.4, along: 5, rise: 100, flare: .08 };
const SPESSA = .09, NODI = 128, FOSCHIA = .52, ORLO = [.085, .18, .12], TASTO = .43;
const liscio = u => { u = limita(u); return u * u * u * (u * (u * 6 - 15) + 10); };
/** Da un colore scritto come sullo schermo ai numeri che servono alla luce, e quelli dell'acqua, che non cambiano. */
const tinta = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2 / .8), piatta = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
/** Verde acqua per l'onda, blu per la corrente, albicocca per il guizzo. Sono sempre questi, così si imparano. */
export const VETRI = ['#3fa598', '#5b7cc9', '#e2a062'].map(tinta);
export const PISTE = { scura: { stone: tinta('#59636b'), thread: tinta('#a4adb2'), edge: tinta('#eef0f0') }, chiara: { stone: tinta('#d6d9d9'), thread: tinta('#a3aaad'), edge: tinta('#4c575f') } };
const CIELO = { high: tinta('#e9ebeb'), low: tinta('#dcdfe0') };
const ACQUA_C = new Float32Array(['#5fb3b3', '#2c7f86', '#145561', '#0a3844'].flatMap(piatta)), ACQUA_E = new Float32Array(['#2c7f86', '#1f6871', '#0e4450', '#06222b'].flatMap(piatta));

export class Pista {
  constructor(tela) {
    this.c = tela; this.g = contesto(tela); if (!this.g) throw new Error('serve WebGL 2');
    /** Da quanto lontano arrivano i tasti: spuntano dalla nebbia. */
    this.fondo = FORMA.reach * .92; this.area = [-.8, -FORMA.reach, 1.6, FORMA.reach + .8]; this.tempo = this.fiore = 0; this.schegge = []; this.segni = []; this.orlo = new Float32Array(17); this.riva = -.56; this.W = this.H = this.salta = 0;
    this.passi = this.#passi(); addEventListener('resa', () => { this.d = 0; });
    tela.addEventListener('webglcontextlost', e => e.preventDefault()); tela.addEventListener('webglcontextrestored', () => { this.d = 0; this.pronto = this.fatti = false; this.passi = this.#passi(); });
  }
  /** I preparativi, a pezzi: prima si mandano a compilare gli shader, poi le forme e le scritte. Vero quando si può disegnare. */
  prepara() { if (!this.fatti) { this.fatti = this.passi.next().done; return false; } return this.pronto ||= Object.values(this.p).map(p => p.prova()).every(Boolean); }
  *#passi() {
    const g = this.g, cosa = ['at', 'normal', 'place', 'tone', 'more', 'stretch'], nastro = ['at', 'normal', 'more', 'tone'], quattro = [4, 4, 4, 4];
    this.p = { grana: programmi(g, M.GRANA), fondo: programmi(g, M.FONDO), lastra: programmi(g, M.LASTRA_F, M.LASTRA_V, ['at']), cosa: programmi(g, M.COSA_F, M.COSA_V, cosa), ombra: programmi(g, M.OMBRA_F, M.OMBRA_V, cosa), nastro: programmi(g, M.NASTRO_F, M.NASTRO_V, nastro), ombraNastro: programmi(g, M.OMBRA_F, M.OMBRA_NASTRO_V, nastro),
      sfoca: programmi(g, M.SFOCA), segno: programmi(g, M.SEGNO_F, M.SEGNO_V, ['place', 'size', 'tint', 'more']), disco: programmi(g, M.DISCO_F, M.DISCO_V, ['at']), ultimo: programmi(g, M.ULTIMO), gocce: programmi(g, M.GOCCE_F, M.GOCCE_V, ['da', 'come']) }; yield;
    this.grana = null; this.palco = palco(g); this.ombre = [0, 1].map(() => bersaglio(g, 320, 1024, { mezza: false })); this.tocchi = [0, 1].map(() => bersaglio(g, 160, 512, { mezza: false })); yield;
    this.cose = { tasto: solido(g, F.tasto(), quattro, 90), cornice: solido(g, F.cornice(), quattro, 8), filo: solido(g, F.filo(), quattro, 24), scheggia: solido(g, F.scheggia(), quattro, 90) }; yield;
    this.nastri = elenco(g, [3, 3, 4, 3], 9000, { ognuna: false, tipo: g.TRIANGLES }); this.note = elenco(g, quattro, 60); this.gocce = elenco(g, [4, 4], 170); this.#lastra(); this.#disco(); yield;
    const { tela, dove } = parole(); this.lettere = immagine(g, tela); this.scritte = dove; this.via = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.via);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); this.nodi = new Float32Array(NODI * 12);
  }

  /** La forma del nastro in questo momento. Vicino è dritto e fermo; più in là sale senza spigoli, respira, e a ogni battito lo percorre un'onda leggera. */
  #nastro(pulse, colpo) {
    const { g, nodi } = this, { reach, from, along, flare } = FORMA, t = this.tempo, n = NODI, passo = reach / (n - 1), sale = (FORMA.rise + 4 * Math.sin(t * .45)) * Math.PI / 180; this.batte = (this.batte ?? 0) * .86 + pulse * .14; let y = 0, z = 0, prima = 0;
    for (let i = 0; i < n; i++) {
      const d = i * passo, k = liscio((d - from) / along), a = sale * k + .05 * k * this.batte * Math.sin(d * 3.6 + t * 5), m = (a + prima) / 2; if (i) { y += Math.sin(m) * passo; z -= Math.cos(m) * passo; } prima = a; let Y = y, Z = z, A = a;
      if (colpo) { const u = (d - colpo.d) / .62, b = colpo.h * Math.exp(-u * u) * Math.min(1, d); Y += Math.cos(a) * b; Z += Math.sin(a) * b; A = a + Math.atan(-2 * u / .62 * b); } // il colpo: una gobba che corre su per la pista, come in un tappeto scosso
      nodi.set([0, Y, Z, A], i * 4); nodi.set([1 + flare * k, 0, 0, 0], (n + i) * 4); nodi.set([0, Math.cos(A), Math.sin(A), 0], (2 * n + i) * 4);
    }
    g.bindTexture(g.TEXTURE_2D, this.via); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, n, 3, 0, g.RGBA, g.FLOAT, nodi); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
  }
  #griglia(punti, quanti) { const g = this.g, v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(punti), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, quanti, g.FLOAT, false, 0, 0); g.bindVertexArray(null); return () => { g.bindVertexArray(v); g.drawArrays(g.TRIANGLES, 0, punti.length / quanti); g.bindVertexArray(null); }; }
  /** La griglia della lastra: fitta, perché si piega. */
  #lastra() {
    const L = 130, p = [], z = Array.from({ length: L + 1 }, (_, i) => .9 - i / L * (FORMA.reach + .9)), quad = (a, b, c, d) => p.push(...a, ...b, ...c, ...c, ...b, ...d);
    for (let i = 0; i < L; i++) { quad([-1, z[i], 0], [1, z[i], 0], [-1, z[i + 1], 0], [1, z[i + 1], 0]); for (const x of [-1, 1]) quad([x, z[i], .002], [x, z[i], 1], [x, z[i + 1], .002], [x, z[i + 1], 1]); } this.lastra = this.#griglia(p, 3);
  }
  #disco() { const p = [], n = 20; for (let i = 0; i < n; i++) { const a = -1 + i / n * 2, b = -1 + (i + 1) / n * 2; p.push(-1, a, 1, a, -1, b, -1, b, 1, a, 1, b); } this.disco = this.#griglia(p, 2); }

  misura(W, H) {
    const d = nitidezza(devicePixelRatio > 1 ? 2 : 1); if (W !== this.W || H !== this.H || d !== this.d) {
      this.W = W; this.H = H; this.d = d; this.fw = Math.min(W, H * .82); this.x0 = (W - this.fw) / 2; this.c.width = Math.max(1, Math.round(W * d)); this.c.height = Math.max(1, Math.round(H * d)); this.w = Math.max(2, Math.round(this.fw * d)); this.h = Math.max(2, Math.round(H * d)); this.palco.misura(this.w, this.h);
    }
    const { lens: f, eye } = FORMA, i = FORMA.tilt * Math.PI / 180, sin = Math.sin(i), cos = Math.cos(i), aspect = this.fw / H, shift = FORMA.horizon - f * sin / cos, y = this.riva - shift, far = eye * (f * cos + y * sin) / (f * sin - y * cos);
    this.vista = { f, sin, cos, eye, aspect, shift, far }; this.meta = (eye * sin + far * cos) * aspect / f; this.piu = Math.min(this.meta * 2 * .88, 1.2);
  }
  /** Quanto è larga la strada con n correnti, e dove sta il centro di una. */
  larga(n) { return Math.min(this.piu, n * .3); }
  a(corsia, n) { return ((corsia + .5) / n - .5) * this.larga(n); }
  /** Il posto sulla pista di un punto dello schermo: 0 l'orlo sinistro, 1 il destro. E quanti punti è larga. */
  dove(px) { return ((px - this.x0) / this.fw * 2 - 1) * this.meta / this.larga(4) + .5; }
  get punti() { return this.larga(4) / (2 * this.meta) * this.fw; }
  /** Da un punto della pista distesa (x, altezza, z) ai punti dello schermo. */
  schermo(x, y, z) {
    let X = x, Y = y, Z = z; if (z < 0) { const u = Math.min(-z / FORMA.reach, 1) * (NODI - 1), i = Math.min(Math.floor(u), NODI - 2), f = u - i, K = this.nodi, r = (q, c) => mix(K[(q * NODI + i) * 4 + c], K[(q * NODI + i + 1) * 4 + c], f); X = r(1, 0) * x; Y = r(0, 1) + r(2, 1) * y; Z = r(0, 2) + r(2, 2) * y; }
    const { f, sin, cos, eye, aspect, shift, far } = this.vista, a = Y - eye, b = Z - far, w = -sin * a - cos * b; return [this.x0 + (f * X / aspect / w * .5 + .5) * this.fw, (.5 - (f * (cos * a - sin * b) / w + shift) * .5) * this.H];
  }
  /** Mezza larghezza del nastro a ogni altezza dello schermo: l'acqua lo costeggia. */
  #sponde([n, m, dove]) {
    const giro = []; for (const z of [.9, .6, .3, 0]) giro.push(z); for (let i = 1; i <= 30; i++) giro.push(-FORMA.reach * i / 30); let k = 0; const p = [];
    for (const z of giro) { const s = liscio((dove - z + .4) / .8), h = mix(this.larga(n), this.larga(m), s) / 2 + .012, [x, y] = this.schermo(h, 0, z); if (p.length && y >= p.at(-1)[1]) continue; p.push([x - this.x0 - this.fw / 2, y]); }
    for (let r = 0; r < 17; r++) { const y = this.H * (1 - r / 16); while (k < p.length - 2 && p[k + 1][1] > y) k++; const a = p[k], b = p[k + 1]; this.orlo[r] = mix(a[0], b[0], limita((a[1] - y) / (a[1] - b[1] || 1))); }
  }

  // ---- il colpo: poche schegge opache, una cornice che si allarga, una parola ----
  rompi(x, colore, n = 6, forza = 1) {
    for (let i = 0; i < n && this.schegge.length < 80; i++) { const a = i / n * Math.PI * 2 + Math.random(), v = (.3 + Math.random() * .4) * forza; this.schegge.push({ x: x + Math.cos(a) * .07, y: .03, z: Math.sin(a) * .04, vx: Math.cos(a) * v * .7, vy: (.55 + Math.random() * .6) * forza, vz: Math.sin(a) * v * .5, l: .008 + Math.random() * .008, gira: Math.random() * 7, vg: (Math.random() - .5) * 12, eta: 0, vita: (.32 + Math.random() * .2) * forza, colore, seme: Math.random() }); }
  }
  cerchio(x, colore) { this.segni.push({ x, colore, vita: .3, eta: 0 }); }
  scrivi(parola, x) { const alta = .05, w = alta * this.scritte[parola].lungo / 2, b = Math.max(0, this.meta * .97 - w); this.segni = this.segni.filter(s => !s.parola || Math.abs(s.x - x) > .1); this.segni.push({ parola, x: limita(x, -b, b), alta, vita: .42, eta: 0 }); }
  /** Le gocce partono dalle due sponde, in fuori. */
  spruzza() {
    this.gocce.vuota(); this.schizzo = 0; const { orlo, H, W } = this; for (let i = 0; i < 160; i++) { const s = i % 2 ? 1 : -1, r = Math.random() ** .8 * 13, k = Math.floor(r), y = H * (1 - r / 16), x = W / 2 + s * (mix(orlo[k], orlo[k + 1], r - k) + Math.random() * 30), v = (.5 + Math.random() ** 2 * 2.4) * Math.min(1300, W * .9 + 260); this.gocce.metti(x, y, s * v, -(Math.random() * .9 + .1) * v * .62, 1.6 + Math.random() ** 3 * 9, Math.floor(Math.random() * 6), .7 + Math.random() * .9, 0); }
  }
  #muovi(dt, edge) {
    this.schegge = this.schegge.filter(b => { b.eta += dt; if (b.eta >= b.vita) return false; b.vy -= 3.4 * dt; b.x += b.vx * dt; b.y = Math.max(.004, b.y + b.vy * dt); b.z += b.vz * dt; b.gira += b.vg * dt; this.cose.scheggia.metti(b.x, b.y, b.z, b.l * (1 - (b.eta / b.vita) ** 3), ...b.colore, 4, 0, 0, 1, b.seme, 1, 1, 1, b.gira); return true; });
    const w0 = this.larga(4) / 4; this.segni = this.segni.filter(s => { s.eta += dt; const u = s.eta / s.vita; if (u >= 1) return false;
      if (!s.parola) this.note.metti(s.x, 0, 0, 3, w0 * 1.5, w0 * .95, 0, 0, ...s.colore, .8 * (1 - u) ** 1.5, .66 + .3 * (1 - (1 - u) ** 3), .035, 0, 0);
      else { const d = this.scritte[s.parola]; this.note.metti(s.x, .2 + .035 * (1 - (1 - u) ** 3), 0, 9, s.alta * d.lungo, s.alta, 0, 0, ...edge, .9 * Math.min(1, u * 12) * Math.min(1, (1 - u) * 3), d.u0, d.v0, d.u1, d.v1); } return true; });
  }

  /**
   * v: { dt, pulse, lanes: [vicino, lontano, z del cambio], rings: [cornici di prima, di adesso, a che punto è il passaggio], cornici: quanto si vedono, run, press, tints, notes, tubes, bloom, flash, mist,
   *      Senza scheda grafica (resa.ogni) si disegna un fotogramma ogni tanti. fronte: [fin dove è buia, fin dove è tornata chiara], acqua: { strati, fuga, cima, onde, gobba }, dito: [x, y, quanto], bordi, zoom, colpo, dischi: [{ i, z, lato, alto, alfa }] }
   */
  disegna(v) {
    const { g, p, cose } = this, dt = Math.min(.05, v.dt); this.tempo += dt; if (resa.ogni > 1 && this.batte != null && this.salta++ % resa.ogni) return; this.fiore += ((v.bloom ?? 0) - this.fiore) * Math.min(1, dt * 3); this.#nastro(v.pulse ?? 0, v.colpo); this.#sponde(v.lanes);
    if (!this.grana) { this.grana = bersaglio(g, 512, 512, { mezza: false, ripeti: true, livelli: true }).su(); g.disable(g.BLEND); g.disable(g.DEPTH_TEST); p.grana.usa().pieno(); this.grana.livelli(); }
    const { f, sin, cos, eye, aspect, shift, far } = this.vista, frame = [aspect, shift, FOSCHIA, this.tempo], buia = v.fronte[0] > 0 && v.fronte[1] < 0, edge = buia ? PISTE.scura.edge : PISTE.chiara.edge;
    const mondo = { lens: [f, sin, cos, far], eye, frame, path: this.via, reach: FORMA.reach, dot_: [1 / this.w, 1 / this.w], mist: v.mist ?? 0, ...CIELO, noise: this.grana, run: v.run, thick: SPESSA, road: [...v.lanes, this.piu] };
    for (const k in cose) cose[k].vuota(); this.nastri.vuota(); this.note.vuota(); this.#posa(v, edge); this.#muovi(dt, edge); g.disable(g.BLEND); g.disable(g.DEPTH_TEST); this.#ombre();
    this.palco.su(); p.fondo.usa().set(mondo).pieno(); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); const tints = new Float32Array(12); for (let i = 0; i < 4; i++) tints.set(v.tints?.[i] ?? VETRI[0], i * 3);
    p.lastra.usa().set({ ...mondo, shade: this.ombre[0], contact: this.tocchi[0], area: this.area, press: v.press, tint: tints, glow: VETRI[0], bloom: [this.fiore, v.flash ?? 0], fronte: v.fronte, stoneA: PISTE.chiara.stone, threadA: PISTE.chiara.thread, stoneB: PISTE.scura.stone, threadB: PISTE.scura.thread }); this.lastra();
    if (v.dischi?.length) this.#dischi(v.dischi, mondo); p.nastro.usa().set(mondo); this.nastri.disegna(); p.cosa.usa().set(mondo); for (const k in cose) cose[k].disegna(); g.disable(g.DEPTH_TEST); p.segno.usa().set({ ...mondo, glyphs: this.lettere }); this.note.disegna(); g.disable(g.BLEND); this.palco.fatto();
    const { W, H } = this, A = v.acqua; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.c.width, this.c.height); p.ultimo.prova(); // qui il motore guarda anche se la scheda grafica sta al passo
    p.ultimo.usa().set({ scena: this.palco.esce, noise: this.grana, frame, brim: [...ORLO, aspect], ...CIELO, R: [W, H], finestra: [this.x0 / W, this.fw / W, v.zoom ?? 1, this.riva * .5 + .5], orlo: this.orlo, strati: A.strati, fuga: A.fuga, acqua: [A.cima, A.onde, A.gobba, W / 2], dito: [...v.dito, v.pulse ?? 0], C: ACQUA_C, E: ACQUA_E, bordi: v.bordi }).pieno();
    if (this.schizzo != null) { this.schizzo += dt; if (this.schizzo > 1.7) this.schizzo = null; else { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); p.gocce.usa().set({ R: [W, H], t: this.schizzo }); this.gocce.disegna(); g.disable(g.BLEND); } }
  }
  /** Le ombre: prima la sagoma di ogni cosa sulla pietra, poi la si sfoca. */
  #ombre() {
    const { g, p, cose, area } = this; for (const [paio, down] of [[this.ombre, 0], [this.tocchi, 1]]) {
      paio[0].su(); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendEquation(g.MAX); p.ombra.usa().set({ area, down }); for (const k in cose) cose[k].disegna(); p.ombraNastro.usa().set({ area, down }); this.nastri.disegna(); g.blendEquation(g.FUNC_ADD); g.disable(g.BLEND); p.sfoca.usa(); const { w, h } = paio[0], alto = area[2] / area[3] * h / w;
      for (let i = 0; i < 2; i++) for (const [a, b, s] of [[0, 1, [(1 + i) / w, 0]], [1, 0, [0, (1 + i) / h * alto]]]) { paio[b].su(); p.sfoca.set({ from: paio[a], step_: s }).pieno(); }
    }
  }
  #dischi(dischi, mondo) {
    const { g, p } = this; this.figure ??= immagine(g, atlante()); p.disco.usa().set({ ...mondo, figure: this.figure });
    for (const o of dischi) { const m = o.lato / 2, q = p.disco; g.disable(g.DEPTH_TEST); q.set({ posto: [.03, o.z + .05, m * 1.16, m * 1.16], alto: .002, alfa: o.alfa, tinta: [0, 0, 0, 2] }); this.disco(); g.enable(g.DEPTH_TEST); for (const h of [.25, .5, .75]) { q.set({ posto: [0, o.z, m, m], alto: Math.max(.006, o.alto * h), tinta: [...VETRI[0].map(c => c * .62), 1] }); this.disco(); } q.set({ posto: [0, o.z, m, m], alto: Math.max(.012, o.alto), pezzo: posto(o.i), tinta: [0, 0, 0, 0] }); this.disco(); }
  }
  /** Cornici, tasti e nastri, al loro posto. */
  #posa(v, edge) {
    const { cose } = this, [era, n, k] = v.rings, m = (a, b) => a + (b - a) * k * k * (3 - 2 * k), viste = v.cornici ?? 1;
    for (let i = 0; i < Math.max(era, n); i++) { // premendo, la cornice si abbassa e prende il colore del tasto; se le correnti cambiano, scivola al suo nuovo posto
      const giu = v.press[i] ?? 0, t = v.tints[i] ?? VETRI[0], q = Math.min(1, giu * 1.1), r = m(this.larga(era) / era, this.larga(n) / n) * TASTO, si = (i >= era ? k : i >= n ? 1 - k : 1) * viste;
      if (si > .01) cose.cornice.metti(m(this.a(Math.min(i, era - 1), era), this.a(Math.min(i, n - 1), n)), r * (.3 - .2 * giu), 0, r, ...edge.map((c, j) => c + (t[j] - c) * q), 3, 0, 0, si, 0, 1, 1, 1, 0);
    }
    for (const t of v.tubes) this.#lunga(t);
    for (const o of v.notes) { if (o.alpha <= 0) continue; const l = o.w * TASTO; cose.tasto.metti(o.x, -.02 * o.lost, o.z, l * (1 - .08 * o.lost), ...VETRI[o.kind], o.kind, o.flash ?? 0, o.lost, o.alpha, o.seed, 1, .62, 1, 0); if (o.link) cose.filo.metti(o.link.x, .014, o.z, 1, ...VETRI[0], 3, 0, 0, o.alpha, 0, Math.max(.004, o.link.w / 2 - l * .99), .012, .007, 0); }
  }
  /** Un nastro basso e opaco lungo una fila di punti, dal più vicino al più lontano. */
  #lunga(t) {
    const lati = 8, r = t.w * .5, n = t.points.length, c = VETRI[1]; let prima = null, corsa = 0;
    for (let i = 0; i < n; i++) {
      const [x, z] = t.points[i], a = t.points[Math.max(0, i - 1)], b = t.points[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, fine = Math.min(1, (n - 1 - i) / 2 + .4); if (i) corsa += Math.hypot(x - t.points[i - 1][0], z - t.points[i - 1][1]); const qui = [];
      for (let k = 0; k <= lati; k++) { const q = Math.PI * k / lati, tr = -Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** .45, su = Math.sin(q) ** .45, nx = -dz / l * tr, nz = dx / l * tr; qui.push([x + nx * r * fine, su * .03, z + nz * r * fine, nx * .5, su, nz * .5, corsa, tr, t.held, t.lost, ...c]); }
      if (prima) for (let k = 0; k < lati; k++) for (const q of [prima[k], prima[k + 1], qui[k], qui[k], prima[k + 1], qui[k + 1]]) this.nastri.metti(...q); prima = qui;
    }
  }
}
