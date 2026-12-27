// Le vetrine: le schermate vere di ogni app messe in scena in cinque modi (scalinata, arco, sospeso, incastro, esploso).
// Ogni scena è una funzione della posizione: 0 è la prima schermata, 1.5 è a metà fra la seconda e la terza. Si muovono solo
// trasformazioni e opacità, e quando tutto è fermo non si ridisegna niente.
import { $, $$, limita, mix, tratto, dolce, ciclo, dentro, fermo, dito, Molla, poi } from './nucleo.js';

const giro = (x, n) => ((x + n / 2) % n + n) % n - n / 2, resto = (x, n) => ((x % n) + n) % n, CURVA = 'cubic-bezier(.23,1,.32,1)';
/** Valore a metà strada in una scaletta di numeri: scala([a,b,c], 1.5) sta fra b e c. */
const scala = (v, k) => { const i = Math.min(v.length - 2, Math.floor(k)); return mix(v[i], v[i + 1], limita(k - i)); };
const svg = (n, a = {}) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); return e; };

/** Sposta un elemento solo se è davvero cambiato qualcosa: così una scena ferma non costa niente. */
const scrivi = (e, t, o) => { if (e._t !== t) { e._t = t; e.style.transform = t; } if (o !== undefined && e._op !== o) { e._op = o; e.style.opacity = o; } };
/** Mette un quadro: x e y sono il centro, s la scala. */
function posa(li, x, y, s, r = 0, o = 1, z = 0) {
  const vis = o > .01 && !li.spenta; if (li._v !== vis) { li._v = vis; li.style.visibility = vis ? 'visible' : 'hidden'; } if (!vis) return;
  scrivi(li, `translate3d(${(x - li.w / 2).toFixed(2)}px,${(y - li.h / 2).toFixed(2)}px,0) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`);
  if (li._o !== o) { li._o = o; li.style.opacity = o.toFixed(3); } if (li._z !== z) { li._z = z; li.style.zIndex = z; }
}
const luce = (li, o) => { o = Math.round(o * 100) / 100; if (li._l !== o) { li._l = o; li.img.style.opacity = o; } };

/** Ombra morbida in una tela piccola ingrandita: in Firefox una box-shadow sfocata che si muove costa metà dei fotogrammi, un'immagine niente. */
function ombra(e, w, h, { sfoca = 46, giu = 26, alfa = .5 } = {}) {
  const c = e.om ??= (() => { const c = document.createElement('canvas'); c.className = 've-ombra'; e.prepend(c); return c; })(), k = .25, b = sfoca * 1.6, x = c.getContext('2d');
  c.width = Math.ceil((w + b * 2) * k); c.height = Math.ceil((h + b * 2) * k); c.style.cssText = `left:${-b}px;top:${giu - b}px;width:${w + b * 2}px;height:${h + b * 2}px`;
  // la sagoma si disegna fuori dalla tela: qui dentro arriva solo la sua ombra
  x.shadowColor = `rgba(0,0,0,${alfa})`; x.shadowBlur = sfoca * k; x.shadowOffsetX = 9000; x.fillStyle = '#000'; x.beginPath(); x.roundRect(b * k - 9000, b * k, w * k, h * k, 16 * k); x.fill();
}
/** Aspetta il fotogramma dopo: i preparativi si fanno a passi, uno per fotogramma, mentre la sezione è ancora lontana. */
const respiro = () => new Promise(r => requestAnimationFrame(() => r())), aPassi = async lista => { for (const f of lista) { f(); await respiro(); } };
/** Un pezzo di schermata: la stessa immagine, vista attraverso una finestra. */
function pezzo(li, classe, [x, y, w, h]) {
  const e = document.createElement('div'), f = document.createElement('div'), im = new Image(); e.className = classe; e.setAttribute('aria-hidden', 'true'); im.src = li.img.currentSrc || li.img.src; im.alt = ''; im.decoding = 'async';
  im.style.cssText = `width:${100 / w}%;left:${-x / w * 100}%;top:${-y / h * 100}%`; f.append(im); e.append(f); return e;
}

// ------------------------------------------------------------------ 1. Scalinata: colonne che scendono verso il centro, la valle segue la scelta
const scalinata = {
  cloni: 9,
  misura({ q, W, H, m }) { this.b = m ? Math.min(W * .58, H * .32) : Math.min(W * .235, H * .42); q.forEach(li => { misuraLi(li, this.b); li.hi = li.h; li.fig.style.height = li.h + 'px'; li.h += H * (m ? 1.4 : 1.7); li.style.height = li.h + 'px'; }); this.F = m ? [1, .6, .5, .44, .4, .4] : [1, .7, .62, .56, .52, .5]; this.Y = m ? [.42, .3, .18, .08, 0, -.1] : [.43, .29, .15, .02, -.11, -.24]; this.X = [0]; for (let i = 0; i < 5; i++) this.X.push(this.X[i] + (this.F[i] + this.F[i + 1]) / 2); },
  passo() { return this.b * .85; },
  prepara({ s }) { const c = getComputedStyle(s), v = n => c.getPropertyValue(n).trim(); this.c = [v('--v1'), v('--v2'), v('--v3')]; this.filo = v('--vi'); this.lampi = [{ u: .1, v: 210, l: 330, c: 0 }, { u: .48, v: 150, l: 240, c: 1 }, { u: .8, v: 260, l: 280, c: 2 }]; },
  /** Il profilo della scalinata, da sinistra a destra, con gli angoli tondi dei telefoni: una lista di punti e le distanze percorse. */
  profilo(col) {
    const P = [], L = [0], m = (x, y) => { const u = P.at(-1); if (u) L.push(L.at(-1) + Math.hypot(x - u[0], y - u[1])); P.push([x, y]); };
    for (const { x0, x1, y, r } of col.sort((a, b) => a.x0 - b.x0)) { for (let i = 0; i <= 5; i++) { const a = Math.PI + i * Math.PI / 10; m(x0 + r + Math.cos(a) * r, y + r + Math.sin(a) * r); } for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI / 10; m(x1 - r + Math.cos(a) * r, y + r + Math.sin(a) * r); } }
    return { P, L };
  },
  luci({ c, W, H, p, dt }, col) {
    const x = c.x, d = c.d; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); if (!col.length) return; x.lineJoin = 'round'; x.lineCap = 'butt';
    if (this.per !== p || this.perW !== W || this.perH !== H) { this.per = p; this.perW = W; this.perH = H; this.pro = this.profilo(col); this.pro.via = new Path2D(); this.pro.P.forEach(([a, b], i) => (i ? this.pro.via.lineTo(a, b) : this.pro.via.moveTo(a, b))); }
    const { P, L, via } = this.pro, tot = L.at(-1); x.strokeStyle = this.filo; x.globalAlpha = .26; x.lineWidth = 1.2; x.stroke(via); x.globalCompositeOperation = 'lighter';
    for (const g of this.lampi) {
      if (!fermo) g.u = (g.u + g.v * dt / tot) % 1; const da = g.u * (tot + g.l) - g.l, n = 30; let k = Math.max(0, L.findIndex(v => v > da) - 1);
      const punto = u => { u = limita(u, 0, tot); while (k < L.length - 2 && L[k + 1] < u) k++; const f = (u - L[k]) / (L[k + 1] - L[k] || 1); return [mix(P[k][0], P[k + 1][0], f), mix(P[k][1], P[k + 1][1], f)]; };
      // tratti della stessa intensità insieme: nove passate al posto di settanta
      const gradi = Array.from({ length: 10 }, () => null); let prima = punto(da);
      for (let i = 1; i <= n; i++) { const q = da + g.l * i / n, p = punto(q); if (q >= 0) { const v = Math.round(Math.sin(i / n * Math.PI) * 9); if (v) { const s = gradi[v] ??= new Path2D(); s.moveTo(prima[0], prima[1]); s.lineTo(p[0], p[1]); } } prima = p; }
      gradi.forEach((s, v) => { if (!s) return; const f = v / 9; x.strokeStyle = this.c[g.c]; x.globalAlpha = f * .34; x.lineWidth = 9; x.stroke(s); x.globalAlpha = f; x.lineWidth = 2.6; x.stroke(s); if (f > .8) { x.strokeStyle = '#fff'; x.globalAlpha = (f - .8) * 4; x.lineWidth = 1.6; x.stroke(s); } });
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  },
  disponi(o) {
    const { q, W, H, p, N, t } = o, col = [];
    for (const li of q) {
      const k = giro(li.j - p, N), a = Math.abs(k); if (a > 4.6) { posa(li, 0, 0, 1, 0, 0); continue; }
      const s = scala(this.F, a), x = W / 2 + Math.sign(k) * scala(this.X, a) * this.b, y = scala(this.Y, a) * H;
      posa(li, x, y + li.h * s / 2, s, 0, 1, 9 - Math.round(a)); luce(li, mix(1, .36, dolce(limita(a))));
      // la colonna scelta scorre piano da sola, così si vede anche il fondo della schermata
      const resta = Math.max(0, li.hi - (H * .9 - y) / s), su = a < .5 ? tratto(1.2, 5.4, t - li.da) : 0; li.pan = mix(li.pan || 0, -resta * dolce(su) * (1 - tratto(.2, .5, a)), .12);
      const v = `translateY(${li.pan.toFixed(1)}px)`; if (li._p !== v) { li._p = v; li.img.style.transform = v; }
      col.push({ x0: x - li.w * s / 2, x1: x + li.w * s / 2, y, r: li.w * .085 * s });
    }
    this.luci(o, col);
  },
  viva: true, piena: 1.25,
};

// ------------------------------------------------------------------ 2. Arco: le schermate dondolano lungo una U di luce, un impulso segue il cambio
const arco = {
  cloni: 5, lento: .34, viva: true,
  prepara({ palco, s }) {
    const g = svg('svg', { class: 've-filo', 'aria-hidden': 'true' }), d = svg('defs'), l = svg('linearGradient', { id: 've-sf', x1: 0, x2: 1 }), c = getComputedStyle(s); this.c = ['--v1', '--v2', '--v3'].map(v => c.getPropertyValue(v).trim());
    this.c.forEach((x, i) => l.append(svg('stop', { offset: i / 2, 'stop-color': x }))); d.append(l); this.via = svg('path', { fill: 'none', stroke: 'url(#ve-sf)', 'stroke-width': 3, 'stroke-linecap': 'round' }); g.append(d, this.via); palco.insertBefore(g, palco.children[1]);
    this.imp = [0, 1, 2].map(() => { const e = document.createElement('i'); e.className = 've-impulso'; g.after(e); return { e, da: -9, vis: 0 }; }); this.ult = 0;
  },
  misura({ q, W, H, m, c }) {
    this.m = m; this.cx = W * (m ? .5 : .56); q.forEach(li => misuraLi(li, li.r > 1 ? Math.min(W * (m ? .86 : .5), H * (m ? .9 : .86)) : H * (m ? .52 : .74) * li.r));
    this.A = W * (m ? .62 : .345); this.B = H * (m ? .34 : .52); this.y0 = H * (m ? .435 : .515); this.A2 = W * (m ? .56 : .43); this.B2 = H * (m ? .62 : .86); this.y2 = H * (m ? .735 : .93);
    let via = ''; for (let i = 0; i <= 60; i++) { const [x, y] = this.punto(-1.62 + i * .054); via += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } this.via.setAttribute('d', via); this.alone(c, W, H);
  },
  punto(th) { return [this.cx + this.A2 * Math.sin(th), this.y2 - this.B2 * (1 - Math.cos(th))]; },
  passo({ W }) { return W * (this.m ? .5 : .2); },
  cambia({ verso, t }) { if (t) this.parti(t, verso); },
  disponi({ q, W, H, p, N, t, c }) {
    for (const li of q) {
      const k = giro(li.j - p, N), a = Math.abs(k), th = k * (this.m ? .82 : .62), S = this.m ? [1, .46, .34, .3] : [1, .55, .4, .3];
      posa(li, this.cx + this.A * Math.sin(limita(th, -1.6, 1.6)), this.y0 - this.B * (1 - Math.cos(th)), scala(S, a), -th * 27, 1 - (k < 0 && !this.m ? tratto(1.05, 1.6, a) : tratto(2.1, 2.7, a)), 9 - Math.round(a)); luce(li, mix(1, .5, dolce(limita(a))));
    }
    // la luce respira e gli impulsi corrono lungo il filo: solo opacità e spostamenti, la tela non si ridisegna
    c.c.style.opacity = (.86 + .14 * Math.sin(t * .9)).toFixed(3); if (!fermo && t - this.ult > 5) { this.ult = t; this.parti(t, 1, true); }
    for (const i of this.imp) {
      const T = i.piano ? 3.2 : 1.1, f = (t - i.da) / T; if (f >= 1 || i.da < 0) { if (i.vis !== 0) { i.vis = 0; i.e.style.opacity = 0; } continue; }
      const [px, py] = this.punto(mix(-1.62, 1.62, i.v > 0 ? dolce(f) : 1 - dolce(f))); i.vis = 1; i.e.style.opacity = (Math.sin(f * Math.PI) * (i.piano ? .55 : 1)).toFixed(3); i.e.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scale(${i.piano ? .5 : 1})`;
    }
  },
  parti(t, v, piano) { const i = this.imp[this.giroImp = ((this.giroImp || 0) + 1) % this.imp.length]; i.da = t; i.v = v; i.piano = !!piano; },
  /** L'alone, calcolato una volta sola e a pezzetti, senza mai tenere occupato il browser: per ogni punto la distanza dal filo decide quanta luce arriva. Un filo di grana toglie le strisce. */
  async alone(c, W, H) {
    const turno = this.turno = (this.turno || 0) + 1; let via = performance.now(); const { w, h, x } = c, im = x.createImageData(w, h), d = im.data, yc = this.y2 - this.B2, A = this.A2, B = this.B2, col = this.c.map(e => { x.fillStyle = e; const n = parseInt(x.fillStyle.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; });
    for (let j = 0, k = 0; j < h; j++) { if (performance.now() - via > 6) { await new Promise(r => setTimeout(r, 10)); if (turno !== this.turno) return; via = performance.now(); } for (let i = 0; i < w; i++, k += 4) {
      const px = (i + .5) / w * W - this.cx, py = (j + .5) / h * H - yc, u = px / A, v = py / B, f = Math.hypot(u, v) || 1e-4, q = py < 0 ? Math.hypot(Math.abs(px) - A, py) : Math.abs(f - 1) * f / Math.hypot(u / A, v / B);
      const l = .75 * Math.exp(-q / (H * .012)) + .42 * Math.exp(-q / (H * .05)) + .26 * Math.exp(-q / (H * .17)), g = limita(u * .5 + .5) * 2, e = g < 1 ? 0 : 1, z = g - e, a1 = col[e], a2 = col[Math.min(2, e + 1)];
      d[k] = mix(a1[0], a2[0], z); d[k + 1] = mix(a1[1], a2[1], z); d[k + 2] = mix(a1[2], a2[2], z); d[k + 3] = limita(l) * 255 + Math.random() * 1.6 - .8;
    } }
    x.putImageData(im, 0, 0);
  },
};

// ------------------------------------------------------------------ 3. Sospeso: la schermata galleggia, i suoi pezzi le girano intorno; cambiando passa accanto a chi guarda
const sospeso = {
  cloni: 5, viva: true,
  prepara({ ul, veri, s }) {
    this.pet = JSON.parse(s.dataset.petali || '[]').map(([f, x, y, w, h, px, py, sc, z, r], i) => {
      const li = veri[f], e = pezzo(li, `ve-petalo${z < 0 ? ' dietro' : ''}`, [x, y, w, h]); ul.append(e);
      return { e, f, w, h, px, py, sc, z, r, a: w * li.nw / (h * li.nh), fa: i * 1.7 };
    });
  },
  misura({ q, W, H, m }) {
    this.m = m; q.forEach(li => misuraLi(li, li.r > 1 ? Math.min(W * (m ? .9 : .56), H * 1.02) : H * (m ? .53 : .8) * li.r)); this.x0 = W * (m ? .5 : .615); this.y0 = H * (m ? .45 : .5);
    this.pet.forEach(p => { p.L = (m ? W * .47 : Math.min(W * .235, 380)) * p.sc; p.e.style.width = p.L + 'px'; p.e.style.height = p.L / p.a + 'px'; });
    aPassi([...q.map(li => () => ombra(li, li.w, li.h, { sfoca: 60, giu: 38, alfa: .5 })), ...this.pet.map(p => () => ombra(p.e, p.L, p.L / p.a, { sfoca: 34, giu: 18, alfa: .42 }))]);
  },
  passo({ W }) { return W * (this.m ? .6 : .3); },
  disponi({ q, W, H, p, N, t, n, v }) {
    const m = this.m, X = m ? [0, .46, .6, .7] : [0, .25, .345, .4], Y = m ? [0, -.24, -.36, -.4] : [0, -.13, -.33, -.42], S = [1, .46, .3, .2], O = [1, .9, .6, 0], R = [-5, 11, 24, 30];
    for (const li of q) {
      const k = giro(li.j - p, N); if (k > 2.9 || k < -.99) { posa(li, 0, 0, 1, 0, 0); continue; }
      const gal = Math.sin(t * .8 + li.j) * 6 * (1 - limita(Math.abs(k)));
      if (k > -.015) posa(li, this.x0 + scala(X, Math.max(0, k)) * W, this.y0 + scala(Y, Math.max(0, k)) * H + gal, scala(S, Math.max(0, k)), scala(R, Math.max(0, k)), scala(O, Math.max(0, k)), 8 - Math.round(k * 2)); else { const u = -k; posa(li, this.x0 - W * .4 * u, this.y0 + H * .34 * u, 1 + u * .8, -5 - 12 * u, 1 - tratto(.2, .85, u), 12); }
    }
    const i = resto(p, n);
    for (const g of this.pet) {
      // ogni pezzo compare quando la sua schermata è quella davanti
      const d = Math.abs(giro(i - g.f, n)), o = dolce(1 - tratto(.35, .8, d)), vis = o > .01; if (g._v !== vis) { g._v = vis; g.e.style.visibility = vis ? 'visible' : 'hidden'; } if (!vis) continue;
      const f = Math.abs(g.z), x = this.x0 + g.px * W * (m ? 1.2 : 1) - this.nx * f * 30 - v * f * 60 + (1 - o) * Math.sign(g.px) * W * .1, y = this.y0 + g.py * H * (m ? .62 : 1) - this.ny * f * 20 + Math.sin(t * .7 + g.fa) * 9 * f;
      scrivi(g.e, `translate3d(${(x - g.L / 2).toFixed(1)}px,${(y - g.L / g.a / 2).toFixed(1)}px,0) rotate(${(g.r + Math.sin(t * .5 + g.fa) * 1.4).toFixed(2)}deg) scale(${mix(.8, 1, o).toFixed(3)})`, o.toFixed(3));
    }
  },
};

// ------------------------------------------------------------------ 4. Incastro: pannelli obliqui che si allargano e si stringono, le immagini scorrono sotto le maschere
const incastro = {
  misura(o) {
    const { q, W, H, m, c, n } = o; this.m = m; c.c.style.width = W + 'px'; const d = Math.min(devicePixelRatio || 1, 1.5); c.c.width = W * d; c.c.height = H * d; this.d = d; q.forEach(li => { li.w = li.h = 1; li.style.visibility = 'hidden'; });
    this.S = m ? [0, H * .19, W, H * .70] : [0, H * .325, W, H * .965]; this.f = n > 4 ? .56 : m ? .64 : .6; this.L = m ? this.S[3] - this.S[1] : W; this.immagini(o);
  },
  /** Le schermate si decodificano e si riducono alla misura giusta fuori dal filo principale, una volta sola: poi disegnarle non costa quasi niente. */
  async immagini({ veri, W, sporca }) {
    const turno = this.turno = (this.turno || 0) + 1, w = this.m ? W : W * (this.f + .1), h = this.m ? this.L * (this.f + .12) : this.S[3] - this.S[1];
    for (const li of veri) {
      const k = Math.min(1, (li.r > 1 ? Math.max(w * 1.06, h * li.r) : this.m ? w * .6 : Math.min(w * .82, h * .56)) * this.d / li.nw), L = Math.ceil(li.nw * k); let b = null;
      try { b = await createImageBitmap(await (await fetch(li.img.currentSrc || li.img.src)).blob(), { resizeWidth: L, resizeHeight: Math.ceil(L / li.r), resizeQuality: 'high' }); } catch { /* resta l'immagine della pagina */ }
      if (turno !== this.turno) { b?.close(); return; } li.bmp?.close(); li.bmp = b; if (li.r < 1) li.om = ombraPronta(li.r, L / this.d, 30 / this.d); sporca();
    }
  },
  passo({ W, H }) { return (this.m ? H : W) * .32; },
  verticale() { return this.m; },
  /** I tagli: posizioni degli n+1 bordi, con la schermata scelta larga e le altre strette. */
  tagli(p, n) { const l = []; let somma = 0; for (let i = 0; i < n; i++) { const g = Math.exp(-Math.pow(i - p, 2) * 2.1); l.push(g); somma += g; } const min = (1 - this.f) / (n - 1), t = [0]; for (let i = 0; i < n; i++) t.push(t[i] + min + (1 - min * n) * l[i] / somma); return t; },
  forma(i, t, n) {
    const m = this.m, [x0, y0, x1, y1] = this.S, L = this.L, g = m ? 5 : 7, o = m ? (n > 4 ? 7 : 13) : (this.S[3] - this.S[1]) * (n > 4 ? .04 : .06), sg = j => (j === 0 || j === n ? 0 : (j % 2 ? 1 : -1) * o), a = t[i] * L, b = t[i + 1] * L;
    return m ? [[x0 + 12, y0 + a + sg(i) + g], [x1 - 12, y0 + a - sg(i) + g], [x1 - 12, y0 + b - sg(i + 1) - g], [x0 + 12, y0 + b + sg(i + 1) - g]] : [[a + sg(i) + (i ? g : 14), y0], [b + sg(i + 1) - (i < n - 1 ? g : 14), y0], [b - sg(i + 1) - (i < n - 1 ? g : 14), y1], [a - sg(i) + (i ? g : 14), y1]];
  },
  disponi({ veri, p, n, c, W, H, tinte }) {
    const x = c.x, d = this.d; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); p = limita(p, -.4, n - .6); const t = this.tagli(p, n); this.q = [];
    for (let i = 0; i < n; i++) {
      const Q = this.forma(i, t, n), xs = Q.map(a => a[0]), ys = Q.map(a => a[1]), a = Math.min(...xs), b = Math.max(...xs), su = Math.min(...ys), giu = Math.max(...ys), w = b - a, h = giu - su, li = veri[i], im = li.bmp || li.img, vic = Math.exp(-Math.pow(i - p, 2) * 2.1); this.q.push(Q);
      x.save(); x.beginPath(); smussa(x, Q, this.m ? 18 : 26); x.clip(); x.fillStyle = tinte[i % tinte.length]; x.fillRect(a, su, w, h);
      if (li.bmp || (li.img.complete && li.img.naturalWidth && li.bmp === null)) {
        const r = li.r, mx = this.nx * vic;
        if (r < 1) { const lw = this.m ? w * .6 : Math.min(w * .82, h * .56), lh = lw / r, px = a + (w - lw) * .5 + this.nx * 20 * vic, py = su + h * .09 - Math.max(0, lh - h * .82) * limita(this.ny) * vic; ritaglio(x, px, py, lw, lh, lw * .085, im, li.om); }
        else { const lw = Math.max(w * 1.05, h * r), lh = lw / r; x.drawImage(im, a + (w - lw) * (.5 + mx * .5), su + (h - lh) * (.5 + this.ny * .5 * vic), lw, lh); }
      }
      if (vic < .98) { x.globalAlpha = (1 - vic) * .34; x.fillStyle = '#000'; x.fillRect(a, su, w, h); } x.restore();
    }
  },
  sotto(px, py) { return (this.q || []).findIndex(Q => dentroPoligono(px, py, Q)); },
};
/** L'ombra di una schermata, preparata una volta e poi solo stirata: una sfocatura rifatta a ogni fotogramma è la cosa più cara che ci sia su una tela. */
function ombraPronta(r, w, sfoca) {
  const h = w / r, b = sfoca * 1.6, k = Math.min(1, 160 / w), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.ceil((w + b * 2) * k); c.height = Math.ceil((h + b * 2) * k);
  x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = sfoca * k; x.shadowOffsetX = 9000; x.fillStyle = '#000'; x.beginPath(); x.roundRect(b * k - 9000, b * k, w * k, h * k, w * .085 * k); x.fill(); return { c, b: b / w };
}
function ritaglio(x, px, py, w, h, r, im, om) { if (om) { const b = om.b * w; x.drawImage(om.c, px - b, py - b + 12, w + b * 2, h + b * 2); } x.save(); x.beginPath(); x.roundRect(px, py, w, h, r); x.clip(); x.drawImage(im, px, py, w, h); x.restore(); }
function smussa(x, Q, r) { const n = Q.length; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) x.moveTo(m[0], m[1]); const c = Q[(i + 2) % n], l = Math.min(r, Math.hypot(b[0] - m[0], b[1] - m[1]) * .98, Math.hypot(c[0] - b[0], c[1] - b[1]) * .49); x.arcTo(b[0], b[1], c[0], c[1], l); } x.closePath(); }
const dentroPoligono = (px, py, Q) => { let d = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > py) !== (Q[j][1] > py) && px < (Q[j][0] - Q[i][0]) * (py - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) d = !d; return d; };

// ------------------------------------------------------------------ 5. Esploso: la schermata si smonta in strati, con le etichette; toccandola si ricompone
const RX = 52 * Math.PI / 180, RZ = -36 * Math.PI / 180, DIST = 2400;
const esploso = {
  viva: true,
  prepara({ palco, veri, ul }) {
    this.a = new Molla(0, 60, 13); this.vuole = 1;
    this.et = document.createElement('ol'); this.et.className = 've-etichette'; palco.append(this.et); this.linee = svg('svg', { class: 've-linee', 'aria-hidden': 'true' }); palco.insertBefore(this.linee, ul);
    veri.forEach(li => { li.strati = JSON.parse(li.dataset.strati || '[]').map(([x, y, w, h, testo]) => { const e = pezzo(li, 've-strato', [x, y, w, h]); ul.append(e); return { e, x, y, w, h, testo, su: 0, z: 0 }; }); });
  },
  misura({ veri, W, H, m, c, s }) { const passi = []; this.m = m; veri.forEach(li => { const L = li.r > 1 ? Math.min(W * (m ? .82 : .5), H * .86) : H * (m ? .5 : .82) * li.r; misuraLi(li, L); passi.push(() => ombra(li, li.w, li.h, { sfoca: 56, giu: 40, alfa: .5 })); li.strati.forEach(t => { const w = t.w * L, h = t.h * li.h; t.e.style.width = w + 'px'; t.e.style.height = h + 'px'; passi.push(() => ombra(t.e, w, h, { sfoca: 26, giu: 20, alfa: .55 })); }); }); aPassi(passi); this.x0 = W * (m ? .5 : .47); this.y0 = H * (m ? .44 : .52); this.linee.setAttribute('viewBox', `0 0 ${W} ${H}`); this.pavimento({ c, W, H, s }); },
  /** Il pavimento a griglia, disegnato una volta sola con la stessa prospettiva degli strati. */
  pavimento({ c, W, H, s }) {
    const x = c.x, d = c.d, cz = Math.cos(RZ), sz = Math.sin(RZ), cx = Math.cos(RX), sx = Math.sin(RX), pr = (a, b) => { const u = a * cz - b * sz, v = a * sz + b * cz, f = DIST / (DIST - v * sx + 120); return [this.x0 + u * f, this.y0 + H * .06 + v * cx * f]; }, R = Math.max(W, H) * .92, P = 62;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.strokeStyle = getComputedStyle(s).getPropertyValue('--vi').trim(); x.lineWidth = 1;
    for (let a = -Math.floor(R / P) * P; a <= R; a += P) for (let b = -R; b < R; b += P) for (const [p, q] of [[[a, b], [a, b + P]], [[b, a], [b + P, a]]]) { const l = 1 - tratto(.18, .94, Math.hypot((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) / R); if (l < .02) continue; x.globalAlpha = l * .16; x.beginPath(); x.moveTo(...pr(...p)); x.lineTo(...pr(...q)); x.stroke(); }
    x.globalAlpha = 1;
  },
  piena: 1.5,
  passo({ W }) { return W * .4; },
  cambia({ i, veri }) {
    const l = veri[i].strati; this.et.replaceChildren(...l.map((t, k) => { const li = document.createElement('li'); li.textContent = t.testo; li.style.setProperty('--n', k); li.addEventListener('pointerenter', () => { this.scelto = k; this.viva = true; }); li.addEventListener('pointerleave', () => { this.scelto = -1; this.viva = true; }); return li; }));
    this.linee.replaceChildren(...l.flatMap(() => [svg('path'), svg('circle', { r: 3.5 })])); this.scelto = -1; this.misuraEt = this.viva = true;
  },
  tocco() { this.vuole = this.vuole ? 0 : 1; this.viva = true; return true; },
  disponi({ veri, p, W, H, i, palco, dt }) {
    this.a.a = this.vuole; const ap = this.a.passo(dt), m = this.m; let moto = Math.abs(this.a.v) > .002 || Math.abs(ap - this.a.a) > .0005; const cz = Math.cos(RZ), sz = Math.sin(RZ), cx = Math.cos(RX), sx = Math.sin(RX);
    veri.forEach((li, j) => {
      const k = j - p, a = Math.abs(k), o = 1 - tratto(.25, .75, a), e = Math.max(0, ap) * (1 - tratto(0, .55, a)), X = this.x0 + k * W * .34 + this.nx * 10, Y = this.y0 + this.ny * 8, rx = RX * e, rz = RZ * e, sc = mix(1, m ? .86 : .84, e);
      const base = (ox, oy, z, s) => `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) perspective(${DIST}px) rotateX(${rx.toFixed(4)}rad) rotateZ(${rz.toFixed(4)}rad) translate3d(${ox.toFixed(1)}px,${oy.toFixed(1)}px,${z.toFixed(1)}px) scale(${s.toFixed(3)}) translate(-50%,-50%)`;
      const vis = o > .01 && !li.spenta; if (li._v !== vis) { li._v = vis; li.style.visibility = vis ? 'visible' : 'hidden'; li.strati.forEach(t => { t.e.style.visibility = vis ? 'visible' : 'hidden'; }); } if (!vis) return;
      scrivi(li, base(0, 0, 0, sc), o.toFixed(3)); luce(li, mix(1, .3, dolce(limita(e))));
      li.strati.forEach((t, q) => {
        t.su = mix(t.su, j === i && this.scelto === q ? 1 : 0, 1 - Math.exp(-dt * 10)); const z = e * ((q + 1) * (m ? 40 : 58) + t.su * 46); scrivi(t.e, base((t.x + t.w / 2 - .5) * li.w * sc, (t.y + t.h / 2 - .5) * li.h * sc, z, sc), (o * limita(e * 8)).toFixed(3)); if (Math.abs(t.su - (j === i && this.scelto === q ? 1 : 0)) > .002) moto = true;
        if (j === i && !m) { // dove finisce sullo schermo il bordo destro dello strato: da lì parte la linea dell'etichetta
          const ox = (t.x + t.w - .5) * li.w * sc, oy = (t.y + t.h * .5 - .5) * li.h * sc, u = ox * cz - oy * sz, v = ox * sz + oy * cz, w = v * sx + z * cx, f = DIST / (DIST - w); t.px = X + u * f; t.py = Y + (v * cx - z * sx) * f;
        }
      });
    });
    if (this.misuraEt || this.W !== W) { this.misuraEt = false; this.W = W; const r = palco.getBoundingClientRect(); this.pos = [...this.et.children].map(e => { const q = e.getBoundingClientRect(); return [q.left - r.left - 12, q.top - r.top + 15]; }); }
    this.viva = moto; const vis = veri[i].spenta ? 0 : limita((ap - .55) * 3) * (1 - tratto(.06, .3, Math.abs(p - i))); // finché la schermata non è arrivata non c'è un bordo da cui far partire le linee
    this.et.style.opacity = vis.toFixed(2); this.linee.style.opacity = vis.toFixed(2);
    if (!m && vis > .01) veri[i].strati.forEach((t, k) => { const [ex, ey] = this.pos[k] || [0, 0], g = this.linee.children; g[k * 2]?.setAttribute('d', `M${t.px.toFixed(1)} ${t.py.toFixed(1)}L${(ex - 46).toFixed(1)} ${ey.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`); g[k * 2 + 1]?.setAttribute('cx', t.px.toFixed(1)); g[k * 2 + 1]?.setAttribute('cy', t.py.toFixed(1)); });
  },
};

const STILI = { scalinata, arco, sospeso, incastro, esploso };
function misuraLi(li, w) { li.w = w; li.h = w / li.r; li.style.width = w.toFixed(1) + 'px'; li.style.height = li.h.toFixed(1) + 'px'; li.style.borderRadius = (li.r > 1 ? 14 : w * .085).toFixed(1) + 'px'; }

// ------------------------------------------------------------------ ingrandimento
function lente() {
  let d = $('#ve-lente'); if (d) return d;
  d = document.createElement('dialog'); d.id = 've-lente'; d.className = 've-lente'; d.innerHTML = '<button type="button" class="ve-x" aria-label="Chiudi"></button><button type="button" class="ve-va" data-v="-1" aria-label="Schermata precedente"></button><figure><img alt=""><figcaption><b></b><span></span></figcaption></figure><button type="button" class="ve-va" data-v="1" aria-label="Schermata successiva"></button>';
  document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('.ve-x')) d.close(); const v = e.target.closest('.ve-va'); if (v) d.vai(+v.dataset.v); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); d.vai(e.key === 'ArrowRight' ? 1 : -1); } });
  return d;
}

// ------------------------------------------------------------------ la vetrina
export async function vetrina(s) {
  const palco = $('.ve-palco', s), ul = $('.ve-q', s), veri = $$('li', ul), n = veri.length, st = STILI[s.dataset.stile], tacche = $$('.ve-tacche button', s), nota = $('.ve-nota', s), tl = $('.ve-tela', s);
  const testi = veri.map(li => { const c = $('figcaption', li); return [$('b', c).textContent, $('span', c).textContent]; });
  veri.forEach((li, j) => { li.j = j; li.img = $('img', li); li.fig = $('figure', li); li.nw = +li.img.getAttribute('width'); li.nh = +li.img.getAttribute('height'); li.r = li.nw / li.nh; li.spenta = true; });
  // servono abbastanza colonne da riempire la scena: le ripetizioni non esistono per chi usa un lettore di schermo
  const q = [...veri]; if (st.cloni) while (q.length < st.cloni) for (const li of veri) { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.img = $('img', c); c.img.alt = ''; c.fig = $('figure', c); c.nw = li.nw; c.nh = li.nh; c.r = li.r; c.j = q.length; c.spenta = true; q.push(c); ul.append(c); }
  const N = q.length; s.classList.add('viva');
  const c = tl && { c: tl, x: tl.getContext('2d'), w: 0, h: 0 }, o = { s, palco, ul, veri, q, n, N, c, W: 0, H: 0, m: false, p: 0, t: 0, dt: 0, v: 0, i: 0, tinte: (s.dataset.tinte || '#111').split(','), sporca: () => { sporco = true; } };
  let sporco = true; st.nx = st.ny = 0; await respiro(); st.prepara?.(o); await respiro();
  const misura = () => { const W = palco.clientWidth, H = palco.clientHeight; if (W === o.W && H === o.H) return; o.W = W; o.H = H; o.m = W < 760; if (c && st.piena) { c.d = Math.min(devicePixelRatio || 1, st.piena); c.c.width = Math.round(o.W * c.d); c.c.height = Math.round(o.H * c.d); } if (c && st.lento) { c.w = c.c.width = Math.round(o.W * st.lento); c.h = c.c.height = Math.round(o.H * st.lento); } st.misura(o); if (o.m !== undefined && st.cambia && 'misuraEt' in st) st.misuraEt = true; sporco = true; };
  new ResizeObserver(misura).observe(palco); misura();
  // le schermate si accendono una alla volta, la più centrale per prima, e solo quando sono già decodificate: tutte insieme fermerebbero lo scorrimento
  if (st !== STILI.incastro) (async () => { for (const li of [...q].sort((a, b) => Math.abs(giro(a.j, N)) - Math.abs(giro(b.j, N)))) { li.img.loading = 'eager'; try { await li.img.decode(); } catch { /* si vedrà appena arriva */ } li.spenta = false; sporco = true; await new Promise(r => setTimeout(r, 45)); } })();

  await respiro(); const pos = new Molla(0, 70, 15.5), T = 5.6; let meta = 0, i = -1, preso = null, tocca = 0, conta = 0, passata = 0, sopra = false, guarda = false;
  const giraTutto = !!st.cloni, lim = x => (giraTutto ? x : limita(x, 0, n - 1));
  const vai = (x, mano = true) => { const prima = meta; meta = lim(x); if (!giraTutto && x > n - 1 && !mano) meta = 0; if (mano) tocca = 1; if (meta !== prima) st.cambiato = true; };
  /** La schermata numero j, per la strada più corta. */
  const scegli = j => vai(giraTutto ? meta + giro(j - resto(meta, n), n) : j);
  const mostra = (k, verso) => {
    i = o.i = k; tacche.forEach((b, j) => { b.setAttribute('aria-current', String(j === k)); b.firstElementChild.style.transform = ''; }); $('h3', nota).textContent = testi[k][0]; $('p', nota).textContent = testi[k][1]; q.forEach(li => { if (li.j % n === k) li.da = o.t; }); st.cambia?.({ ...o, verso });
    if (!fermo) [...nota.children].forEach((e, j) => e.animate([{ opacity: 0, transform: `translateY(${verso < 0 ? -12 : 12}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, delay: j * 45, easing: CURVA, fill: 'backwards' }));
  };

  ciclo(palco, (t, dt) => {
    o.t = t; o.dt = dt; const d = dentro(palco), k = 1 - Math.exp(-dt * 5); if (!dito) { st.nx = mix(st.nx, sopra ? d.nx : 0, k); st.ny = mix(st.ny, sopra ? d.ny : 0, k); }
    if (preso?.mosso) { pos.x = pos.a = preso.p; pos.v = 0; } else { pos.a = meta; pos.passo(dt); }
    const y = pos.x; o.v = mix(o.v, limita((y - o.p) / dt, -6, 6), .2); o.p = y;
    const j = resto(Math.round(y), n); if (j !== i) mostra(j, i < 0 ? 1 : Math.sign(o.v) || 1);
    // avanza da sola finché nessuno la tocca; si ferma mentre la si guarda da vicino
    if (!fermo && !tocca && guarda && !preso && !(sopra && !dito) && !s.contains(document.activeElement)) { conta += dt; if (conta > T) { conta = 0; vai(giraTutto ? meta + 1 : meta + 1 > n - 1 ? 0 : meta + 1, false); } }
    if (!tocca && conta !== passata) { passata = conta; tacche[i].firstElementChild.style.transform = `scaleX(${(conta / T).toFixed(3)})`; }
    const quieta = Math.abs(o.v) < .001 && Math.abs(y - pos.a) < .001 && Math.abs(st.nx) + Math.abs(st.ny) < .002;
    if (quieta && !sporco && !st.viva) return; sporco = false; st.disponi(o);
  });
  new IntersectionObserver(v => { guarda = v[0].intersectionRatio > .55; }, { threshold: [0, .55, 1] }).observe(palco);

  // mano
  const apri = () => {
    const d = lente(), f = $('figure', d), im = $('img', f), li = q.reduce((a, b) => (Math.abs(giro(b.j - o.p, N)) < Math.abs(giro(a.j - o.p, N)) ? b : a)), da = li.fig.getBoundingClientRect();
    d.style.setProperty('--vf', getComputedStyle(s).getPropertyValue('--vf')); d.style.setProperty('--vi', getComputedStyle(s).getPropertyValue('--vi'));
    const metti = () => { im.src = veri[i].img.currentSrc || veri[i].img.src; im.width = veri[i].nw; im.height = veri[i].nh; im.alt = veri[i].img.alt; f.classList.toggle('largo', veri[i].r > 1); $('b', f).textContent = testi[i][0]; $('span', f).textContent = testi[i][1]; };
    d.vai = v => { const k = resto(i + v, n); scegli(k); if (k !== i) mostra(k, v); metti(); if (!fermo) im.animate([{ opacity: .2, transform: `translateX(${v * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: CURVA }); };
    metti(); d.showModal(); if (fermo || !da.width) return; const a = im.getBoundingClientRect(); im.animate([{ transform: `translate(${da.left + da.width / 2 - a.left - a.width / 2}px,${da.top + da.height / 2 - a.top - a.height / 2}px) scale(${da.width / a.width})`, borderRadius: '30px' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.32,.72,0,1)' });
  };
  const asse = e => (st.verticale?.() ? e.clientY : e.clientX);
  palco.addEventListener('pointerenter', () => { sopra = true; }); palco.addEventListener('pointerleave', () => { sopra = false; });
  palco.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,a,ol')) return; preso = { id: e.pointerId, x: asse(e), p: o.p, p0: o.p, u: asse(e), t: performance.now(), v: 0, mosso: false, su: e.target.closest('li') }; });
  palco.addEventListener('pointermove', e => {
    if (!preso || e.pointerId !== preso.id) return; const x = asse(e), dx = x - preso.x; if (!preso.mosso) { if (Math.abs(dx) < 7) return; preso.mosso = true; tocca = 1; palco.setPointerCapture(e.pointerId); s.classList.add('presa'); }
    const f = performance.now(), passo = st.passo(o); let np = preso.p0 - dx / passo; if (!giraTutto) np = np < 0 ? np * .3 : np > n - 1 ? n - 1 + (np - n + 1) * .3 : np; preso.v = mix(preso.v, (np - preso.p) / Math.max(.004, (f - preso.t) / 1000), .4); preso.p = np; preso.t = f; sporco = true;
  });
  const lascia = e => {
    if (!preso || e.pointerId !== preso.id) return; const h = preso; preso = null; s.classList.remove('presa');
    if (h.mosso) { const v = performance.now() - h.t < 80 ? h.v : 0; vai(Math.round(limita(h.p + v * .22, h.p0 - 2.4, h.p0 + 2.4))); pos.x = h.p; pos.v = v; return; }
    if (e.type !== 'pointerup') return; const r = palco.getBoundingClientRect(), k = st.sotto ? st.sotto(e.clientX - r.left, e.clientY - r.top) : h.su ? h.su.j % n : -1;
    if (k < 0) return; tocca = 1; if (k !== i) { if (h.su && giraTutto) vai(meta + Math.round(giro(h.su.j - meta, N))); else scegli(k); } else if (!st.tocco?.()) apri();
  };
  palco.addEventListener('pointerup', lascia); palco.addEventListener('pointercancel', lascia);
  tacche.forEach((b, j) => b.addEventListener('click', () => scegli(j)));
  $('.ve-prec', s).addEventListener('click', () => vai(!giraTutto && meta < 1 ? n - 1 : meta - 1)); $('.ve-succ', s).addEventListener('click', () => vai(!giraTutto && meta > n - 2 ? 0 : meta + 1)); $('.ve-zoom', s).addEventListener('click', () => { tocca = 1; apri(); });
  $('.ve-guida', s).addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); $(e.key === 'ArrowRight' ? '.ve-succ' : '.ve-prec', s).click(); } });
}
