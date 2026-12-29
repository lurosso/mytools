// Motore condiviso: un solo ciclo di animazione per pagina, puntatore con inerzia, tele 2D e WebGL.
// Le animazioni sono le stesse per tutti, anche per chi le ha spente nel sistema: in Windows lo si fa spesso solo per avere un PC più scattante,
// e il sito sembrava rotto. Chi le vuole ferme davvero ha un pulsante in fondo a ogni pagina (html.quieto, scritto in testa alla pagina da
// costruisci.mjs): allora il tempo si ferma, le scene restano disegnate e reagiscono solo ai gesti.
// Per restare fluidi anche sui dispositivi lenti: le misure si leggono tutte insieme all'inizio del fotogramma (rett, finestra) e poi si
// scrive soltanto, perché leggere dopo aver scritto obbliga il browser a rifare i conti della pagina; gli shader si compilano senza
// fermare niente; i lavori pesanti aspettano un momento libero (poi); se i fotogrammi arrivano tardi le scene si disegnano con meno punti.

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const limita = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const tratto = (a, b, x) => limita((x - a) / (b - a));
export const dolce = t => t * t * (3 - 2 * t);
export const frena = t => 1 - Math.pow(1 - t, 4);
export const fermo = document.documentElement.classList.contains('quieto');
export const dito = matchMedia('(hover: none)').matches;
/** iPhone o iPad. L'iPad si presenta come un Mac: lo tradiscono le dita. */
export const mela = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
export const caso = seme => () => (seme = (seme * 16807) % 2147483647) / 2147483647;
export const EASE = 'cubic-bezier(.23,1,.32,1)';

// ------------------------------------------------------------------ numeri e ore, scritti all'italiana
const due = n => String(n).padStart(2, '0');
/** 1234, 12.345, 8,5: come toLocaleString('it-IT'), che però la prima volta ferma la pagina per decine di millisecondi. Con punti anche 1.234. */
export function numero(n, { min = 0, max = Math.max(min, 3), punti = false } = {}) {
  const k = 10 ** max, v = Math.round(Math.abs(n) * k) / k; let [i, d = ''] = v.toFixed(max).split('.'); while (d.length > min && d.endsWith('0')) d = d.slice(0, -1);
  if (i.length > (punti ? 3 : 4)) i = i.replace(/\B(?=(\d{3})+$)/g, '.'); return (n < 0 && v ? '-' : '') + i + (d && ',' + d);
}
export const orario = (d, secondi) => `${due(d.getHours())}:${due(d.getMinutes())}${secondi ? `:${due(d.getSeconds())}` : ''}`, data = d => `${due(d.getDate())}/${due(d.getMonth() + 1)}/${d.getFullYear()}`;

// ------------------------------------------------------------------ misure
/** Larghezza e altezza della finestra. Dentro un fotogramma si usano queste: chiedere innerWidth dopo aver scritto uno stile rifà i conti della pagina. */
export const finestra = { w: innerWidth, h: innerHeight };
addEventListener('resize', () => { finestra.w = innerWidth; finestra.h = innerHeight; }, { passive: true });

const posti = new Map(); let fotogramma = 0, inGiro = false;
/** Come getBoundingClientRect, ma dentro un fotogramma la risposta è una sola, letta prima che le scene scrivano. */
export function rett(el) {
  if (!inGiro) return el.getBoundingClientRect();
  let p = posti.get(el); if (!p) posti.set(el, p = { r: null, n: 0, u: 0 });
  p.u = fotogramma; if (p.n !== fotogramma) { p.r = el.getBoundingClientRect(); p.n = fotogramma; } return p.r;
}

/** Larghezza e altezza di un elemento, sempre aggiornate senza chiederle a ogni fotogramma (con il bordo, come offsetWidth). */
export function misure(el) { const o = { w: 0, h: 0 }, m = () => { o.w = el.offsetWidth; o.h = el.offsetHeight; }; new ResizeObserver(m).observe(el); m(); return o; }

// ------------------------------------------------------------------ puntatore
export const punta = { x: finestra.w / 2, y: finestra.h * .45, sx: finestra.w / 2, sy: finestra.h * .45, vx: 0, vy: 0, giu: false, quando: -9, el: null };
const muovi = e => { punta.x = e.clientX; punta.y = e.clientY; punta.el = e.target; punta.quando = performance.now() / 1000; desta(); };
addEventListener('pointermove', muovi, { passive: true });
addEventListener('pointerdown', e => { punta.giu = true; muovi(e); }, { passive: true });
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { punta.giu = false; }, { passive: true });

/** Posizione del puntatore (smorzata) dentro un elemento, da 0 a 1; nx e ny vanno da -1 a 1. */
export function dentro(el) {
  const r = rett(el);
  const x = (punta.sx - r.left) / (r.width || 1), y = (punta.sy - r.top) / (r.height || 1);
  return { x, y, nx: limita(x * 2 - 1, -1, 1), ny: limita(y * 2 - 1, -1, 1), sopra: x >= 0 && x <= 1 && y >= 0 && y <= 1 };
}

// ------------------------------------------------------------------ ciclo unico
const lavori = new Map();
let raf = 0, prima = 0, sveglioFino = 0, salta = false, durata = .016;

/**
 * Resa delle scene: quanti punti si disegnano rispetto a quelli dello schermo. Di norma 1, cioè tutti.
 * Sale a 1,5 sugli schermi normali quando la scheda grafica ha margine: i bordi disegnati dagli shader non sono più a scalini.
 * Scende solo se è proprio la scheda grafica a restare indietro, e lo dice lei (vedi sonda): con il PC occupato da altri programmi togliere
 * punti non serve a niente e sgrana tutto. Mai sotto un punto disegnato per ogni punto della pagina; un gradino più giù (.6) è l'ultima
 * risorsa, per le schede che anche così vanno a scatti. Quello che si impara vale anche per le pagine successive della stessa visita.
 * "ogni" vale più di 1 solo dove manca del tutto la scheda grafica: gli shader si ridisegnano un fotogramma ogni tanti e la pagina scorre.
 */
const CHIAVE = 'mytools-nitidezza', LUSSO = 1.5, FONDO = .6, avvio = performance.now(), campioni = []; let bocciate = 0; // le risalite che non hanno retto: dopo due non si riprova
const ricorda = () => { try { sessionStorage.setItem(CHIAVE, `${resa.q} ${resa.ogni} ${bocciate}`); } catch { /* memoria vietata: si rimisura a ogni pagina */ } };
export const resa = (() => {
  let v = null; try { v = sessionStorage.getItem(CHIAVE)?.split(' ').map(Number); } catch { /* come sopra */ }
  if (v?.[0] >= FONDO && v[0] <= LUSSO) { bocciate = v[2] || 0; return { q: v[0], ogni: v[1] > 1 ? v[1] : 1 }; }
  return { q: 1, ogni: 1 };
})();
/** Punti disegnati per ogni punto della pagina, per una scena che ne regge al massimo "max". */
export const nitidezza = max => { const p = devicePixelRatio || 1, b = Math.min(p, max); return resa.q > 1 ? Math.max(b, Math.min(p * resa.q, max)) : resa.q <= FONDO ? b * FONDO : Math.max(Math.min(b, 1), b * resa.q); };

// È la scheda grafica a restare indietro? Appena una scena ha mandato i suoi comandi si mette un segnalino in coda e si guarda dopo quanto ci è
// passata sopra: se ci vuole buona parte del fotogramma il freno è lei, altrimenti è il processore, di questa pagina o di altri programmi.
// Senza scheda grafica disegna il processore, e il browser lo dice nel nome.
const inAttesa = new WeakSet(); let attesa = 0, misurate = 0, ultimaSonda = 0, finta = null;
const disegnaIlProcessore = g => { const q = /swiftshader|llvmpipe|softpipe|basic render|software/i; if (q.test(g.getParameter(g.RENDERER))) return true; const e = /webkit/i.test(g.getParameter(g.RENDERER)) && g.getExtension('WEBGL_debug_renderer_info'); return !!e && q.test(g.getParameter(e.UNMASKED_RENDERER_WEBGL)); };
function sonda(g) {
  if (inAttesa.has(g) || fotogramma - ultimaSonda < 5) return; ultimaSonda = fotogramma; inAttesa.add(g);
  queueMicrotask(() => {
    finta ??= disegnaIlProcessore(g); const s = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0), da = performance.now(); let certa = 0; if (!s) { inAttesa.delete(g); return; } g.flush();
    // si conta fino all'ultima volta che non era ancora passata: se è il processore a essere occupato, si guarda tardi ma lei ha già finito
    const guarda = () => { const ms = performance.now() - da; if (g.getSyncParameter(s, g.SYNC_STATUS) === g.SIGNALED || ms > 250) { attesa += certa; misurate++; g.deleteSync(s); inAttesa.delete(g); } else { certa = ms; setTimeout(guarda, 2); } }; setTimeout(guarda, 0);
  });
}
let periodo = 17, cadenza = 1, veloce = true, somma = 0, lente = 0, buone = 0, salita = 0, prova = null, falliti = 0, tregua = 0;
/** Sui dispositivi che faticano gli stili tolgono i fondi animati a tutto schermo (html.lento). */
const segnala = () => document.documentElement.classList.toggle('lento', resa.q <= FONDO); segnala();
const riduci = (q, ogni = resa.ogni) => { resa.q = q; resa.ogni = ogni; ricorda(); segnala(); dispatchEvent(new Event('resa')); };
function misuraResa(ms) {
  if (fermo || ms > 900 || performance.now() - avvio < 900) return; campioni.push(ms); somma += ms; const n = campioni.length;
  if (n < (salita ? 8 : 18) && (n < 6 || somma < 650)) return; // diciotto fotogrammi; meno se arrivano col contagocce o se c'è da capire in fretta se una risalita regge
  campioni.sort((a, b) => a - b); const buoni = campioni.slice(0, Math.ceil(n * .89)), media = buoni.reduce((a, b) => a + b, 0) / buoni.length, terzo = campioni[Math.floor(n * .67)];
  const peso = misurate ? attesa / misurate / media : -1, indietro = finta || peso > .6, margine = peso >= 0 && peso < .45; attesa = misurate = 0;
  // i fotogrammi brevi dicono il passo dello schermo solo se anche la media è breve: quando il PC fatica, a 60 Hz i tempi ballano (8, 25, 17…) ma in media non scendono mai sotto i 16,7
  if (somma / n / cadenza < 15) periodo = Math.min(periodo, Math.max(4, campioni[Math.floor(n * .12)] / cadenza)); campioni.length = somma = 0;
  if (cadenza === 2 && media > 28) { cadenza = 1; veloce = false; return; } // non è uno schermo veloce, o la finestra è passata su un altro: si torna al ritmo pieno e non si riprova
  // schermi a 90 o 120 Hz: se il passo pieno non si tiene, meglio 60 regolari che un ritmo zoppo
  if (cadenza === 1 && veloce && periodo < 12.5 && terzo > periodo * 1.4) { cadenza = 2; return; }
  if (tregua > 0) { tregua--; return; }
  const giusto = Math.max(16.7, periodo * cadenza), p = devicePixelRatio || 1;
  if (prova) { const v = prova; prova = null; if (media > v.media * .93) { falliti++; tregua = 4 << falliti; riduci(v.q); return; } }
  if (terzo < giusto * 1.4 && !(indietro && resa.q > 1)) {
    lente = salita = 0; if (resa.ogni > 1 || bocciate > 1) return;
    if (resa.q < 1 ? ++buone > 14 << bocciate : resa.q === 1 && p < LUSSO && margine && ++buone > 5 << bocciate * 2) { buone = 0; salita = resa.q; riduci(resa.q < 1 ? (resa.q <= FONDO ? Math.min(1, 1 / Math.min(p, 1.5)) : 1) : LUSSO); } return;
  }
  buone = 0; if (salita) { bocciate++; riduci(salita); salita = 0; return; }
  if (resa.q > 1) { bocciate++; riduci(1); return; } // il di più è il primo a saltare
  if (!indietro || (++lente < 2 && media < 55) || falliti > 1) return; // il freno è altrove, oppure due tentativi a vuoto bastano
  const minima = Math.min(1, 1 / p); // un punto disegnato per ogni punto della pagina
  if (resa.q > minima + .01) { prova = { q: resa.q, media }; riduci(Math.max(minima, resa.q * limita(Math.sqrt(giusto / media), .6, .85))); }
  else if (media > 30 && resa.q > FONDO) { prova = { q: resa.q, media }; riduci(FONDO); } else if (media > 45 && resa.ogni === 1) riduci(resa.q, 3);
}
const osserva = new IntersectionObserver(voci => {
  for (const v of voci) for (const l of lavori.get(v.target) || []) { l.vis = v.isIntersecting; l.quando?.(l.vis); }
  desta();
}, { rootMargin: '-1px 0px' }); // le sezioni confinanti, appena fuori dallo schermo, non lavorano

function giro(ora) {
  raf = 0;
  if (cadenza > 1 && (salta = !salta)) { raf = requestAnimationFrame(giro); return; }
  let vivi = 0; inGiro = true;
  try {
    const ms = ora - prima, dt = Math.min(.05, Math.max(.001, ms / 1000)), k = 1 - Math.exp(-dt * 9), ox = punta.sx, oy = punta.sy; prima = ora; misuraResa(ms);
    durata = dt; punta.sx += (punta.x - punta.sx) * k; punta.sy += (punta.y - punta.sy) * k;
    punta.vx = (punta.sx - ox) / dt; punta.vy = (punta.sy - oy) / dt;
    fotogramma++; for (const [el, p] of posti) if (fotogramma - p.u > 2) posti.delete(el); else { p.r = el.getBoundingClientRect(); p.n = fotogramma; }
    for (const s of lavori.values()) for (const l of s) if (l.vis) { vivi++; l.fatto = true; l.fn(fermo ? 8 : ora / 1000, dt); }
  } finally { // anche se una scena inciampa le altre vanno avanti; il fotogramma dopo si prenota qui, una volta sola
    inGiro = false; if (vivi && (!fermo || ora < sveglioFino)) raf = requestAnimationFrame(giro);
  }
}
/** Fa ripartire il ciclo per un attimo: serve con le animazioni ferme, quando una scena cambia senza che nessuno abbia toccato niente. */
export function desta() {
  sveglioFino = performance.now() + 900;
  if (!raf && !inGiro) { prima = performance.now() - 16; raf = requestAnimationFrame(giro); } // dentro un fotogramma ci pensa già giro: due prenotazioni raddoppierebbero il ciclo ogni volta
}
if (fermo) for (const t of ['scroll', 'resize', 'keydown', 'click', 'input']) addEventListener(t, desta, { passive: true });

/** Esegue fn(tempo, dt) a ogni fotogramma finché el è visibile. Restituisce la funzione per smettere. */
export function ciclo(el, fn, quando) {
  const l = { fn, vis: false, fatto: false, quando };
  if (!lavori.has(el)) { lavori.set(el, new Set()); osserva.observe(el); }
  lavori.get(el).add(l);
  // il primo fotogramma è sempre il più caro (caratteri, figurine, shader): se la sezione non si è ancora vista, si prova a vuoto in un momento libero
  if (!fermo) poi(() => { if (!l.fatto && !l.vis) { l.fatto = true; fn(performance.now() / 1000, .016); } });
  return () => { lavori.get(el)?.delete(l); };
}

/**
 * Dove il browser scorre a scatti (in Windows succede proprio spegnendo gli effetti di animazione) ogni tacca della rotella sposta la pagina di
 * cento punti in un solo fotogramma. Le scene legate allo scorrimento diluiscono il salto in due decimi di secondo, come fa il browser per tutti
 * gli altri. Se la pagina si muove già in modo graduale non cambia niente e non si aggiunge ritardo.
 */
const scie = new WeakMap();
function scia(el, y) {
  if (!inGiro || fermo) return y;
  const s = scie.get(el); if (!s || fotogramma - s.n > 3) { scie.set(el, { n: fotogramma, y, x: y, mosso: 0, salto: false }); return y; }
  if (s.n !== fotogramma) {
    const m = Math.abs(y - s.y); if (m > 55 && s.mosso < 3) s.salto = true; s.mosso = m; s.y = y; s.n = fotogramma;
    s.x = s.salto ? s.x + (y - s.x) * (1 - Math.exp(-durata * 15)) : y; if (Math.abs(y - s.x) < .6) { s.x = y; s.salto = false; }
  }
  return s.x;
}
/** Avanzamento 0-1 dello scorrimento dentro una sezione più alta dello schermo (con figlio sticky). */
export const corsa = el => { const r = rett(el); return limita(scia(el, -r.top) / Math.max(1, r.height - finestra.h)); };
/** Avanzamento 0-1 dell'attraversamento dello schermo: 0 quando entra dal basso, 1 quando esce in alto. */
export const passaggio = el => { const r = rett(el); return limita((finestra.h - r.top) / (finestra.h + r.height)); };

export class Molla {
  constructor(x = 0, forza = 120, smorza = 14) { this.x = this.a = x; this.v = 0; this.k = forza; this.c = smorza; }
  passo(dt) {
    if (fermo) { this.v = 0; return (this.x = this.a); }
    for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += (this.k * (this.a - this.x) - this.c * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
}

// ------------------------------------------------------------------ lavori pesanti, uno alla volta nei momenti liberi
const fila = []; let inFila = false, scorso = 0;
addEventListener('scroll', () => { scorso = performance.now(); }, { passive: true });
const prenota = () => { if (inFila || !fila.length) return; inFila = true; const via = performance.now() - scorso < 160 ? 180 : 0; window.requestIdleCallback && !via ? requestIdleCallback(svuota, { timeout: 1200 }) : setTimeout(svuota, via || 60); };
function svuota() { // uno per fotogramma: quello che cambia una pagina si paga quando la si ridisegna, e i conti non devono sommarsi
  inFila = false; if (performance.now() - scorso < 160) { prenota(); return; } try { fila.shift()?.subito(); } finally { requestAnimationFrame(() => prenota()); }
}
/** Mette in coda un lavoro: si fa da solo quando il browser è libero e nessuno sta scorrendo, oppure subito chiamando la funzione restituita. */
export function poi(fn) {
  const v = { fatto: false, esito: undefined, subito() { if (!v.fatto) { v.fatto = true; const i = fila.indexOf(v); if (i >= 0) fila.splice(i, 1); v.esito = fn(); } return v.esito; } };
  fila.push(v); if (document.readyState === 'complete') prenota(); else addEventListener('load', () => setTimeout(prenota, 1300), { once: true }); return v.subito;
}

// ------------------------------------------------------------------ tele
/** "misura" si chiama a ogni cambio di misure. Tiene il conto da sola: il primo avviso del browser non rifà il lavoro appena fatto dalla pagina. */
function conMisura(o, calcola) {
  let f = null, fatta = false;
  Object.defineProperty(o, 'misura', { get: () => f && (() => { fatta = true; f(o); }), set: v => { f = v; fatta = false; } });
  const mis = () => { if (!calcola() && (fatta || !f)) return; o.misura?.(); desta(); };
  new ResizeObserver(mis).observe(o.c); mis(); return mis;
}
const densita = max => Math.min(devicePixelRatio || 1, max);
/** Canvas 2D che segue le misure CSS. Restituisce {x: contesto, w, h, d}. */
export function tela(c, { max = 1.75 } = {}) {
  const x = c.getContext('2d'), o = { c, x, w: 0, h: 0, d: 0 };
  const mis = conMisura(o, () => {
    const w = c.clientWidth, h = c.clientHeight, d = Math.max(densita(1), densita(max) * Math.min(1, resa.q)); if (w === o.w && h === o.h && d === o.d) return false;
    o.w = w; o.h = h; o.d = d; c.width = Math.max(1, Math.round(w * d)); c.height = Math.max(1, Math.round(h * d)); x.setTransform(d, 0, 0, d, 0, 0); return true;
  });
  addEventListener('resa', () => { const r = c.getBoundingClientRect(); r.bottom > 0 && r.top < finestra.h ? mis() : poi(mis); });
  return o;
}

const VERT = `#version 300 es
layout(location=0) in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
export const RUMORE = `
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}`;

/**
 * Compila uno shader senza fermare la pagina: il lavoro va avanti per conto suo e prova() dice quando si può disegnare. Gli attributi si
 * legano alle posizioni 0, 1, 2… nell'ordine dato: chiederle al browser lo obbligherebbe ad aspettare la fine.
 */
export function programma(g, vs, fs, attributi = []) {
  const par = g.getExtension('KHR_parallel_shader_compile'), pr = g.createProgram(), u = {};
  const pezzi = [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].map(([tipo, src]) => { const s = g.createShader(tipo); g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s); return [s, src]; });
  attributi.forEach((n, i) => g.bindAttribLocation(pr, i, n)); g.linkProgram(pr);
  // Firefox non sa dire se ha finito: si mette un segnalino in coda ai comandi e si chiede l'esito solo quando la scheda grafica ci è passata sopra
  let segno = par ? null : g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); if (segno) g.flush();
  const P = { pr, u, pronto: false, prova() {
    if (P.pronto) { sonda(g); return true; } if (par ? !g.getProgramParameter(pr, par.COMPLETION_STATUS_KHR) : segno && g.getSyncParameter(segno, g.SYNC_STATUS) !== g.SIGNALED) { desta(); return false; }
    if (segno) { g.deleteSync(segno); segno = null; }
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) { for (const [s, src] of pezzi) if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s), src.split('\n').map((r, i) => `${i + 1} ${r}`).join('\n')); console.error(g.getProgramInfoLog(pr)); }
    for (let i = 0, n = g.getProgramParameter(pr, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(pr, i); u[a.name.replace('[0]', '')] = { l: g.getUniformLocation(pr, a.name), t: a.type, n: a.size }; }
    return P.pronto = true;
  } };
  return P;
}
/** Un'immagine già decodificata, preparata fuori dal filo principale; dove non si può, l'immagine normale. */
export async function decodifica(src) {
  try { return await createImageBitmap(await (await fetch(src)).blob()); } catch { const im = new Image(); im.src = src; await im.decode(); return im; }
}
/** Tiene nascosta una tela finché la scena non è pronta (altrimenti sarebbe un riquadro nero) e poi la fa comparire. */
export function attendi(c) {
  const da = performance.now(); let fatto = false; c.style.visibility = 'hidden';
  return () => { if (fatto) return; fatto = true; c.style.visibility = ''; if (!fermo && performance.now() - da > 90) c.animate([{ opacity: 0 }, { opacity: getComputedStyle(c).opacity }], { duration: 450, easing: 'ease-out' }); };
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
/** Carica un'immagine sulla scheda grafica. Con dritta la prima riga resta in alto (le ImageBitmap arrivano sempre così). */
export function trama(g, src, { ripeti = false, liscia = true, mip = false, dritta = false } = {}) {
  const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, !dritta);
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
 * Restituisce {disegna(t, valori), immagine(nome, sorgente), w, h} oppure null senza WebGL2. disegna dice true se ha disegnato davvero.
 */
export function vetro(c, frag, { max = 1.5, scala = 1, alfa = false } = {}) {
  const g = c.getContext('webgl2', { alpha: alfa, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!g) { c.classList.add('senza-gl'); return null; }
  const P = programma(g, VERT, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec2 R; uniform float T;
${RUMORE}
${frag}`), svela = attendi(c);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.bindVertexArray(g.createVertexArray()); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  // "ritaglio" [x, y, larghezza, altezza]: fuori da lì la pagina nasconde la tela, quindi non si calcola niente.
  // "calma" vale quando la scena si muove appena: si disegna un fotogramma sì e uno no, l'occhio non lo vede e la scheda grafica respira
  const trame = new Map(), o = { g, c, w: 0, h: 0, d: 0, calma: false, ritaglio: null }, base = { R: [0, 0], T: 0 }; let conta = 0;
  const mis = conMisura(o, () => {
    const w = c.clientWidth, h = c.clientHeight, d = nitidezza(max) * scala; if (w === o.w && h === o.h && d === o.d) return false;
    o.w = w; o.h = h; o.d = d; c.width = base.R[0] = Math.max(1, Math.round(w * d)); c.height = base.R[1] = Math.max(1, Math.round(h * d)); conta = 0; return true;
  });
  addEventListener('resa', mis);
  o.immagine = (nome, src, op) => {
    const m = `${src.width}x${src.height}`, t = trame.get(nome);
    if (t?.misura === m) { g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, src); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); if (op?.mip) g.generateMipmap(g.TEXTURE_2D); return; }
    if (t) g.deleteTexture(t); const n = trama(g, src, op); n.misura = m; trame.set(nome, n);
  };
  o.disegna = (t, valori) => {
    const ogni = resa.ogni * (o.calma ? 2 : 1); if (!P.prova() || (ogni > 1 && conta++ % ogni)) return;
    g.viewport(0, 0, base.R[0], base.R[1]); g.useProgram(P.pr); base.T = t; imposta(g, P.u, base);
    let i = 0; for (const [n, tr] of trame) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tr); if (P.u[n]) g.uniform1i(P.u[n].l, i); i++; }
    if (valori) imposta(g, P.u, valori);
    const q = o.ritaglio; if (q) { g.enable(g.SCISSOR_TEST); g.scissor(Math.floor(q[0] * o.d) - 1, Math.floor((o.h - q[1] - q[3]) * o.d) - 1, Math.ceil(q[2] * o.d) + 2, Math.ceil(q[3] * o.d) + 2); }
    if (alfa) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); }
    g.drawArrays(g.TRIANGLES, 0, 3); if (q) g.disable(g.SCISSOR_TEST); svela(); return true;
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
/** Entrata con WAAPI: con le animazioni ferme resta solo la dissolvenza. */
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
