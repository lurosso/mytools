// Icone, tele e controlli. Le icone sono le stesse della versione Android, su griglia 24×24.
import {P, tele, el, stringi, alfa, testo} from './base.js';

const L = (...n) => { let s = ''; for (let i = 0; i < n.length; i += 4) s += `M${n[i]} ${n[i + 1]}L${n[i + 2]} ${n[i + 3]}`; return `<path d="${s}"/>`; };
const C = (x, y, r, pieno) => `<circle cx="${x}" cy="${y}" r="${r}"${pieno ? ' class="p"' : ''}/>`;
const R = (x, y, w, h, r, pieno) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${pieno ? ' class="p"' : ''}/>`;
const D = (d, extra = '') => `<path d="${d}" ${extra}/>`;
const PIENO = 'class="p"';
const raggi = (n, da, r0, r1) => Array.from({length: n}, (_, i) => {
  const a = (da + i * 360 / n) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), f = (v) => +(12 + v).toFixed(2);
  return `M${f(r0 * c)} ${f(r0 * s)}L${f(r1 * c)} ${f(r1 * s)}`;
}).join('');

const ICONE = {
  livella: R(2, 7.5, 20, 9, 4.5) + C(12, 12, 2.4, 1) + L(8, 10, 8, 14, 16, 10, 16, 14),
  tubo: R(1.5, 8.5, 21, 7, 2) + R(8, 10.6, 8, 2.8, 1.4, 1) + C(4.8, 12, 1.1, 1) + C(19.2, 12, 1.1, 1),
  gonio: D('M3 18a9 9 0 0 1 18 0') + L(2.5, 18, 21.5, 18, 12, 18, 17.2, 10.4) + C(12, 18, 1.6, 1),
  righello: R(2, 7.5, 20, 9, 1.6) + L(6, 7.5, 6, 12, 10, 7.5, 10, 10.5, 14, 7.5, 14, 12, 18, 7.5, 18, 10.5),
  bussola: C(12, 12, 9.5) + D('M12 5.5L14.3 12H9.7Z', PIENO) + D('M14.3 12L12 18.5L9.7 12'),
  onda: D('M1.5 12H5.5L8 5.5L11 18.5L14 3.5L16.5 15L18.5 12H22.5'),
  velocita: D('M3.8 17.8a9.5 9.5 0 1 1 16.4 0') + L(12, 13, 16.5, 8.2) + C(12, 13, 1.8, 1),
  suono: D('M3 9.3H6.8L11 5.2V18.8L6.8 14.7H3Z', PIENO) + D('M14.4 8.5a5 5 0 0 1 0 7M17 5.5a9.5 9.5 0 0 1 0 13'),
  diapason: D('M8.5 2.5V10.5a3.5 3.5 0 0 0 7 0V2.5') + L(12, 14, 12, 21.5),
  tono: D('M2 12Q4.5 2 7 12T12 12T17 12T22 12'),
  metronomo: D('M7.5 21H16.5L14 3.5H10Z') + L(12, 17, 18, 6.5) + C(15.6, 10.7, 1.6, 1),
  torcia: D('M6 3H18L16 9H8Z') + R(8, 9, 8, 12.5, 1.6) + L(12, 12.5, 12, 15.5),
  schermo: R(6.5, 2, 11, 20, 2.8) + L(10.5, 18.6, 13.5, 18.6),
  cronometro: C(12, 13.5, 8) + L(9.5, 2.5, 14.5, 2.5, 12, 2.5, 12, 5.5, 12, 13.5, 12, 9, 18.5, 6, 19.8, 4.7),
  timer: L(6, 2.5, 18, 2.5, 6, 21.5, 18, 21.5) + D('M7.5 2.5C7.5 9 12 9.5 12 12C12 14.5 7.5 15 7.5 21.5M16.5 2.5C16.5 9 12 9.5 12 12C12 14.5 16.5 15 16.5 21.5') + D('M9.5 20H14.5L12 16.5Z', PIENO),
  contatore: L(6, 4.5, 6, 19.5, 10, 4.5, 10, 19.5, 14, 4.5, 14, 19.5, 18, 4.5, 18, 19.5, 2.5, 17, 21.5, 7),
  chip: R(6, 6, 12, 12, 2.2) + R(9.5, 9.5, 5, 5, 1, 1) + [9, 12, 15].map((v) => L(v, 2.5, v, 6, v, 18, v, 21.5, 2.5, v, 6, v, 18, v, 21.5, v)).join(''),
  ingranaggio: C(12, 12, 3) + C(12, 12, 7) + D(raggi(8, 22.5, 7, 10), 'style="stroke-width:3.4;stroke-linecap:butt"'),
  indietro: D('M15 3.5L6.5 12L15 20.5', 'style="stroke-width:2.6"'),
  avvia: D('M7 3.5L20.5 12L7 20.5Z', 'class="p" style="stroke:currentColor"'),
  pausa: R(5.5, 4, 4.5, 16, 1.5, 1) + R(14, 4, 4.5, 16, 1.5, 1),
  chiudi: D('M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5', 'style="stroke-width:2.4"'),
};

export function icona(nome) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', 'ico');
  s.innerHTML = ICONE[nome];
  return s;
}

// ---------------------------------------------------------------- tele
export const FONT = '-apple-system, system-ui, "Segoe UI", Roboto, sans-serif';

/** Tela che si ridisegna solo quando serve: `disegna(x, w, h, dt)` restituisce vero se l'animazione continua. */
export class Tela {
  constructor(disegna, nome) {
    this.disegna = disegna;
    this.c = el('canvas', {role: 'img', 'aria-label': nome});
    this.nodo = el('div', {class: 'tela'}, this.c);
    this.x = this.c.getContext('2d');
    this.w = this.h = this.id = this.prima = 0;
    this.oss = new ResizeObserver(() => this.misura());
    this.oss.observe(this.nodo);
    tele.add(this);
  }
  misura() {
    const w = this.nodo.clientWidth, h = this.nodo.clientHeight, d = Math.min(3, window.devicePixelRatio || 1);
    if (!w || !h) return;
    this.w = w; this.h = h;
    this.c.width = Math.round(w * d); this.c.height = Math.round(h * d);
    this.x.setTransform(d, 0, 0, d, 0, 0);
    if (this.id) { cancelAnimationFrame(this.id); this.id = 0; }
    this.quadro(performance.now());                           // subito, altrimenti ruotando lampeggia
  }
  ridisegna() { if (!this.id && this.w) this.id = requestAnimationFrame((t) => this.quadro(t)); }
  quadro(t) {
    this.id = 0;
    const dt = this.prima ? stringi((t - this.prima) / 1000, 0, .034) : .016, x = this.x;
    x.clearRect(0, 0, this.w, this.h);
    x.lineCap = x.lineJoin = 'round';
    x.globalAlpha = 1;
    if (this.disegna(x, this.w, this.h, dt)) { this.prima = t; this.ridisegna(); } else this.prima = 0;
  }
  ferma() { this.oss.disconnect(); cancelAnimationFrame(this.id); this.id = 0; this.w = 0; tele.delete(this); }
}

export function linea(x, a, b, c, d) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
export function cerchio(x, a, b, r, pieno) { x.beginPath(); x.arc(a, b, Math.max(0, r), 0, Math.PI * 2); if (pieno) x.fill(); else x.stroke(); }
/** Arco in gradi: `da` 0 = destra, senso orario; `per` può essere negativo. */
export function arco(x, a, b, r, da, per) { const k = Math.PI / 180; x.beginPath(); x.arc(a, b, r, da * k, (da + per) * k, per < 0); x.stroke(); }
export function riquadro(x, a, b, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  x.beginPath(); x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r);
  x.closePath();
}
export function scrivi(x, t, a, b, dim, peso, colore, dove = 'center') {
  x.font = `${peso} ${dim}px ${FONT}`;
  x.textAlign = dove;
  x.fillStyle = colore;
  x.fillText(t, a, b);
}
export function ruota(x, gradi, a, b) { x.translate(a, b); x.rotate(gradi * Math.PI / 180); x.translate(-a, -b); }

// ---------------------------------------------------------------- controlli
export function btn(etichetta, fai, {colore = 'accent', premuto, classe = ''} = {}) {
  const b = el('button', {type: 'button', class: 'b ' + classe, style: `--c:var(--${colore})`, onclick: fai, 'aria-pressed': premuto == null ? null : String(premuto)}, etichetta);
  b.tinta = (c) => b.style.setProperty('--c', `var(--${c})`);
  b.premi = (si, t) => { b.setAttribute('aria-pressed', String(si)); if (t) testo(b, t); };
  return b;
}
export const riga = (...figli) => el('div', {class: 'riga'}, ...figli);

export function segmenti(nome, voci, scelto, cambia) {
  const pezzi = voci.map((v, i) => el('button', {type: 'button', role: 'radio', 'aria-checked': String(i === scelto), onclick: () => { if (i !== scelto) { scegli(i); cambia(i); } }}, v));
  const n = el('div', {class: 'seg', role: 'radiogroup', 'aria-label': nome, style: `--n:${voci.length}`}, el('i'), pezzi);
  function scegli(i) { scelto = i; n.style.setProperty('--i', i); pezzi.forEach((p, k) => p.setAttribute('aria-checked', String(k === i))); }
  scegli(scelto);
  return n;
}

export function cursore(nome, v, cambia, colore = 'accent') {
  const n = el('input', {type: 'range', min: 0, max: 1, step: .001, 'aria-label': nome, style: `--c:var(--${colore})`, oninput: () => { segna(); cambia(+n.value); }});
  const segna = () => n.style.setProperty('--v', n.value);
  n.metti = (x) => { n.value = stringi(x, 0, 1); segna(); };
  n.metti(v);
  return n;
}

export function interruttore(nome, si, cambia) {
  const n = el('button', {type: 'button', class: 'toggle', role: 'switch', 'aria-checked': String(si), 'aria-label': nome, onclick: () => { si = !si; n.setAttribute('aria-checked', String(si)); cambia(si); }}, el('i'));
  return n;
}

// ---------------------------------------------------------------- strumento a quadrante: arco, statistiche, grafico
/** o: {nome, min, max, log, unita(), fmt(v), colore, scala:[colori], descrivi(v), voci:[3], stat(i, s), minimo, massimo, extra:[pulsanti]} */
export function quadrante(o) {
  let ultimo = null, mostrato = -1, fermo = false, quando = 0, s = vuote();
  const N = 160, storia = [];
  function vuote() { return {min: Infinity, max: -Infinity, somma: 0, n: 0}; }
  const frazione = (v) => stringi(o.log ? Math.log10(Math.max(v, 0) + 1) / Math.log10(o.max + 1) : (v - o.min) / (o.max - o.min), 0, 1);

  const ago = new Tela((x, w, h, dt) => {
    const r = Math.min(w, h * 1.08) * .42, cx = w / 2, cy = h / 2 + r * .08, sp = r * .13, meta = ultimo == null ? 0 : frazione(ultimo);
    x.lineWidth = sp; x.strokeStyle = P.fill;
    arco(x, cx, cy, r, 135, 270);
    mostrato = mostrato < 0 ? meta : mostrato + (meta - mostrato) * Math.min(1, dt * 10);
    if (mostrato > .002) {
      const g = x.createLinearGradient(cx - r, 0, cx + r, 0);
      o.scala.forEach((c, i) => g.addColorStop(i / (o.scala.length - 1), P[c]));
      x.strokeStyle = g;
      arco(x, cx, cy, r, 135, 270 * mostrato);
    }
    const a = (135 + 270 * mostrato) * Math.PI / 180;
    x.fillStyle = '#FFFFFF'; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 5;
    cerchio(x, cx + r * Math.cos(a), cy + r * Math.sin(a), sp * .36, true);
    x.shadowBlur = 0; x.shadowColor = 'transparent';
    x.lineWidth = 1.2; x.strokeStyle = P.label3;
    for (let i = 0; i <= 30; i++) {
      const t = (135 + 9 * i) * Math.PI / 180, r0 = r - sp * (i % 5 ? 1.15 : 1.55), r1 = r - sp * .85;
      linea(x, cx + r0 * Math.cos(t), cy + r0 * Math.sin(t), cx + r1 * Math.cos(t), cy + r1 * Math.sin(t));
    }
    scrivi(x, ultimo == null ? '–' : o.fmt(ultimo), cx, cy + r * .12, r * .42, 300, P.label);
    scrivi(x, o.unita(), cx, cy + r * .36, Math.max(13, r * .13), 500, P.label2);
    scrivi(x, o.minimo(), cx - r * .72, cy + r * .92, Math.max(12, r * .1), 400, P.label2);
    scrivi(x, o.massimo(), cx + r * .72, cy + r * .92, Math.max(12, r * .1), 400, P.label2);
    return Math.abs(meta - mostrato) > .0005;
  }, o.nome);

  const grafico = new Tela((x, w, h) => {
    x.lineWidth = .5; x.strokeStyle = P.sep;
    for (let i = 1; i < 4; i++) linea(x, 0, h * i / 4, w, h * i / 4);
    if (storia.length < 2) return false;
    let lo = Math.min(...storia), hi = Math.max(...storia);
    const largo = Math.max(hi - lo, 1e-3); lo -= largo * .15; hi += largo * .15;
    const dx = w / (N - 1), X = (i) => w - (storia.length - 1 - i) * dx, Y = (i) => 4 + (h - 8) * (1 - (storia[i] - lo) / (hi - lo));
    x.beginPath(); x.moveTo(X(0), Y(0));
    for (let i = 1; i < storia.length; i++) x.quadraticCurveTo(X(i - 1), Y(i - 1), (X(i - 1) + X(i)) / 2, (Y(i - 1) + Y(i)) / 2);
    x.lineTo(w, Y(storia.length - 1));
    x.lineWidth = 2; x.strokeStyle = P[o.colore]; x.stroke();
    x.lineTo(w, h); x.lineTo(X(0), h); x.closePath();
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, alfa(P[o.colore], .35)); g.addColorStop(1, alfa(P[o.colore], 0));
    x.fillStyle = g; x.fill();
    return false;
  }, 'Andamento recente');

  const frase = el('p', {class: 'frase', style: `color:var(--${o.colore})`}, '\u00a0');
  const valori = [0, 1, 2].map(() => el('b', {}, '–'));
  const statistica = (i) => (o.stat ? o.stat(i, s) : s.n ? o.fmt(i === 0 ? s.min : i === 1 ? s.somma / s.n : s.max) : '–');
  const scriviStat = () => valori.forEach((v, i) => testo(v, statistica(i)));
  const blocca = btn('Blocca', () => { fermo = !fermo; blocca.premi(fermo, fermo ? 'Bloccato' : 'Blocca'); }, {premuto: false});
  const nodo = el('div', {class: 'strumento'}, ago.nodo, el('div', {class: 'pannello'}, frase,
    el('div', {class: 'stat'}, (o.voci || ['Min', 'Media', 'Max']).map((v, i) => el('div', {}, el('span', {}, v), valori[i]))),
    el('div', {class: 'grafico'}, grafico.nodo),
    riga(btn('Azzera', () => { s = vuote(); storia.length = 0; o.azzera?.(); scriviStat(); grafico.ridisegna(); }), blocca, o.extra)));

  return {
    nodo, frase: (t) => testo(frase, t || '\u00a0'), aggiorna() { ago.ridisegna(); scriviStat(); }, ferma() { ago.ferma(); grafico.ferma(); },
    valore(v) {
      if (fermo) return;
      ultimo = v;
      s.min = Math.min(s.min, v); s.max = Math.max(s.max, v); s.somma += v; s.n++;
      storia.push(v); if (storia.length > N) storia.shift();
      testo(frase, o.descrivi(v) || '\u00a0');
      ago.ridisegna(); grafico.ridisegna();
      const t = performance.now();
      if (t - quando > 150) { quando = t; scriviStat(); }
    },
  };
}
