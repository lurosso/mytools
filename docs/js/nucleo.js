// Motore condiviso: un solo ciclo di animazione per pagina, puntatore con inerzia, tele 2D e WebGL.
// Con "riduci movimento" attivo il tempo si ferma: le scene restano disegnate e reagiscono solo ai gesti.

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const limita = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const tratto = (a, b, x) => limita((x - a) / (b - a));
export const dolce = t => t * t * (3 - 2 * t);
export const frena = t => 1 - Math.pow(1 - t, 4);
export const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const dito = matchMedia('(hover: none)').matches;
export const caso = seme => () => (seme = (seme * 16807) % 2147483647) / 2147483647;
export const EASE = 'cubic-bezier(.23,1,.32,1)';

// ------------------------------------------------------------------ puntatore
export const punta = { x: innerWidth / 2, y: innerHeight * .45, sx: innerWidth / 2, sy: innerHeight * .45, vx: 0, vy: 0, giu: false, quando: -9 };
const muovi = e => { punta.x = e.clientX; punta.y = e.clientY; punta.quando = performance.now() / 1000; desta(); };
addEventListener('pointermove', muovi, { passive: true });
addEventListener('pointerdown', e => { punta.giu = true; muovi(e); }, { passive: true });
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { punta.giu = false; }, { passive: true });

/** Posizione del puntatore (smorzata) dentro un elemento, da 0 a 1; nx e ny vanno da -1 a 1. */
export function dentro(el) {
  const r = el.getBoundingClientRect();
  const x = (punta.sx - r.left) / (r.width || 1), y = (punta.sy - r.top) / (r.height || 1);
  return { x, y, nx: limita(x * 2 - 1, -1, 1), ny: limita(y * 2 - 1, -1, 1), sopra: x >= 0 && x <= 1 && y >= 0 && y <= 1 };
}

// ------------------------------------------------------------------ ciclo unico
const lavori = new Map();
let raf = 0, prima = 0, sveglioFino = 0, lenti = 0, contati = 0;
/** Resa delle scene, da 1 a 0.45: scende da sola se il dispositivo non regge 40 fotogrammi al secondo. */
export const resa = { q: 1 };
function misuraResa(ms) {
  if (ms > 120 || fermo) return;
  contati++; if (ms > 25) lenti++;
  if (contati < 45) return;
  if (lenti > 28 && resa.q > .46) { resa.q = Math.max(.45, resa.q * .78); dispatchEvent(new Event('resa')); }
  contati = lenti = 0;
}
const osserva = new IntersectionObserver(voci => {
  for (const v of voci) for (const l of lavori.get(v.target) || []) { l.vis = v.isIntersecting; l.quando?.(l.vis); }
  desta();
}, { rootMargin: '40px' });

function giro(ora) {
  raf = 0;
  misuraResa(ora - prima);
  const dt = Math.min(.05, Math.max(.001, (ora - prima) / 1000));
  prima = ora;
  const k = 1 - Math.exp(-dt * 9), ox = punta.sx, oy = punta.sy;
  punta.sx += (punta.x - punta.sx) * k; punta.sy += (punta.y - punta.sy) * k;
  punta.vx = (punta.sx - ox) / dt; punta.vy = (punta.sy - oy) / dt;
  let vivi = 0;
  for (const s of lavori.values()) for (const l of s) if (l.vis) { vivi++; l.fn(fermo ? 8 : ora / 1000, dt); }
  if (vivi && (!fermo || ora < sveglioFino)) raf = requestAnimationFrame(giro);
}
function desta() {
  sveglioFino = performance.now() + 900;
  if (!raf) { prima = performance.now() - 16; raf = requestAnimationFrame(giro); }
}
if (fermo) for (const t of ['scroll', 'resize', 'keydown', 'click', 'input']) addEventListener(t, desta, { passive: true });

/** Esegue fn(tempo, dt) a ogni fotogramma finché el è visibile. Restituisce la funzione per smettere. */
export function ciclo(el, fn, quando) {
  const l = { fn, vis: false, quando };
  if (!lavori.has(el)) { lavori.set(el, new Set()); osserva.observe(el); }
  lavori.get(el).add(l);
  return () => { lavori.get(el)?.delete(l); };
}

/** Avanzamento 0-1 dello scorrimento dentro una sezione più alta dello schermo (con figlio sticky). */
export const corsa = el => { const r = el.getBoundingClientRect(); return limita(-r.top / Math.max(1, r.height - innerHeight)); };
/** Avanzamento 0-1 dell'attraversamento dello schermo: 0 quando entra dal basso, 1 quando esce in alto. */
export const passaggio = el => { const r = el.getBoundingClientRect(); return limita((innerHeight - r.top) / (innerHeight + r.height)); };

export class Molla {
  constructor(x = 0, forza = 120, smorza = 14) { this.x = this.a = x; this.v = 0; this.k = forza; this.c = smorza; }
  passo(dt) {
    if (fermo) { this.v = 0; return (this.x = this.a); }
    for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += (this.k * (this.a - this.x) - this.c * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
}

// ------------------------------------------------------------------ tele
/** Canvas 2D che segue le misure CSS. Restituisce {x: contesto, w, h, d}. */
export function tela(c, { max = 1.75 } = {}) {
  const x = c.getContext('2d'), o = { c, x, w: 0, h: 0, d: 1, misura: null };
  const mis = () => {
    o.d = Math.min(devicePixelRatio || 1, max); o.w = c.clientWidth; o.h = c.clientHeight;
    c.width = Math.max(1, Math.round(o.w * o.d)); c.height = Math.max(1, Math.round(o.h * o.d));
    x.setTransform(o.d, 0, 0, o.d, 0, 0); o.misura?.(o); desta();
  };
  new ResizeObserver(mis).observe(c); mis();
  return o;
}

const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
export const RUMORE = `
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}`;

export function programma(g, vs, fs) {
  const pr = g.createProgram();
  for (const [tipo, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) {
    const s = g.createShader(tipo); g.shaderSource(s, src); g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s), src.split('\n').map((r, i) => `${i + 1} ${r}`).join('\n'));
    g.attachShader(pr, s);
  }
  g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) console.error(g.getProgramInfoLog(pr));
  const u = {};
  for (let i = 0; i < g.getProgramParameter(pr, g.ACTIVE_UNIFORMS); i++) {
    const n = g.getActiveUniform(pr, i); u[n.name.replace('[0]', '')] = { l: g.getUniformLocation(pr, n.name), t: n.type, n: n.size };
  }
  return { pr, u };
}
export function imposta(g, u, valori) {
  for (const k in valori) {
    const i = u[k], v = valori[k]; if (!i) continue;
    if (i.t === g.FLOAT) i.n > 1 ? g.uniform1fv(i.l, v) : g.uniform1f(i.l, v);
    else if (i.t === g.FLOAT_VEC2) g.uniform2fv(i.l, v);
    else if (i.t === g.FLOAT_VEC3) g.uniform3fv(i.l, v);
    else if (i.t === g.FLOAT_VEC4) g.uniform4fv(i.l, v);
    else if (i.t === g.FLOAT_MAT4) g.uniformMatrix4fv(i.l, false, v);
    else g.uniform1i(i.l, v);
  }
}
export function trama(g, src, { ripeti = false, liscia = true, mip = false } = {}) {
  const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
  const w = ripeti ? g.REPEAT : g.CLAMP_TO_EDGE;
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w);
  if (mip) g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : liscia ? g.LINEAR : g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, liscia ? g.LINEAR : g.NEAREST);
  return t;
}

/**
 * Shader a tutto quadro. frag contiene main() e scrive in "o"; ha già uv (0-1), R (pixel), T (tempo).
 * Restituisce {disegna(t, valori), immagine(nome, sorgente), w, h} oppure null senza WebGL2.
 */
export function vetro(c, frag, { max = 1.5, scala = 1, alfa = false } = {}) {
  const g = c.getContext('webgl2', { alpha: alfa, antialias: false, powerPreference: 'high-performance' });
  if (!g) { c.classList.add('senza-gl'); return null; }
  const { pr, u } = programma(g, VERT, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec2 R; uniform float T;
${RUMORE}
${frag}`);
  const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const vao = g.createVertexArray(); g.bindVertexArray(vao);
  const a = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const trame = {}, o = { g, c, w: 0, h: 0, d: 1, misura: null };
  const mis = () => {
    o.d = Math.min(devicePixelRatio || 1, max) * scala * resa.q; o.w = c.clientWidth; o.h = c.clientHeight;
    c.width = Math.max(1, Math.round(o.w * o.d)); c.height = Math.max(1, Math.round(o.h * o.d)); o.misura?.(o); desta();
  };
  new ResizeObserver(mis).observe(c); addEventListener('resa', mis); mis();
  o.immagine = (nome, src, op) => {
    const m = `${src.width}x${src.height}`, t = trame[nome];
    if (t?.misura === m) { g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, src); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); if (op?.mip) g.generateMipmap(g.TEXTURE_2D); return; }
    if (t) g.deleteTexture(t); trame[nome] = trama(g, src, op); trame[nome].misura = m;
  };
  o.disegna = (t, valori = {}) => {
    g.viewport(0, 0, c.width, c.height); g.useProgram(pr); g.bindVertexArray(vao);
    let i = 0; const s = {};
    for (const n in trame) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, trame[n]); s[n] = i++; }
    imposta(g, u, { R: [c.width, c.height], T: t, ...s, ...valori });
    if (alfa) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); }
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  return o;
}

// ------------------------------------------------------------------ testo
/** Divide il testo in lettere animabili senza rompere la lettura per chi usa uno screen reader. */
export function spezza(el) {
  const t = el.textContent.trim(); el.setAttribute('aria-label', t); el.textContent = '';
  const lettere = [];
  for (const [i, p] of t.split(' ').entries()) {
    if (i) el.append(' ');
    const w = document.createElement('span'); w.className = 'parola'; w.setAttribute('aria-hidden', 'true');
    for (const ch of p) { const s = document.createElement('span'); s.className = 'lettera'; s.textContent = ch; w.append(s); lettere.push(s); }
    el.append(w);
  }
  return lettere;
}
/** Entrata con WAAPI: rispetta "riduci movimento" lasciando solo la dissolvenza. */
export function entra(el, da, { durata = 900, ritardo = 0, curva = EASE } = {}) {
  const f = fermo ? [{ opacity: 0 }, { opacity: 1 }] : [da, { opacity: 1, transform: 'none', filter: 'none', clipPath: da.clipPath ? 'inset(0 0 0 0)' : undefined }];
  if (!fermo && f[1].clipPath === undefined) delete f[1].clipPath;
  return el.animate(f, { duration: fermo ? 200 : durata, delay: fermo ? 0 : ritardo, easing: curva, fill: 'backwards' });
}
/** Chiama fn(el) la prima volta che l'elemento entra nello schermo. */
export function appena(els, fn, margine = '-12%') {
  const io = new IntersectionObserver(v => { for (const e of v) if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }, { rootMargin: `0px 0px ${margine} 0px` });
  for (const e of [].concat(els)) if (e) io.observe(e);
}

// ------------------------------------------------------------------ suono, solo dopo un gesto
let ac;
export function audio() { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; }
