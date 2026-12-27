import { $, $$, tela, ciclo, limita, mix, Molla, fermo, appena, caso, numero } from '../js/nucleo.js';

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'], SP = [21, 46, 63, 38, 81, 55, 104, 92, 33, 58, 70, 112], ENT = 1500, sp = $('#speso'); let sel = 0;
const num = (n, d = 0) => numero(n, { min: d, max: d, punti: true }), euro = n => `${num(Math.round(n))} €`;

// ------------------------------------------------------------------ il cassettone: un disegno in prospettiva, ridipinto solo quando qualcosa si muove
const mob = $('#mobile'), L = tela($('#legno'), { max: 1.6 }), man = $('#maniglie'), r0 = caso(41);
man.innerHTML = MESI.map(m => `<button type="button" aria-pressed="false" aria-label="${m}"></button>`).join('');
const B = $$('button', man), K = MESI.map((_, i) => ({ z: new Molla(0, 105, 13), n: new Molla((100 - SP[i]) / 100, 60, 13), su: false, rosa: i ? 0 : 1, M: Array.from({ length: 16 }, () => [.12 + r0() * .76, .10 + r0() * .78, .055 + r0() * .035, Math.floor(r0() * 4)]) }));
const UMORI = { ok: ['#7c5cff', '#22c7e8', '#ff4fa3'], warn: ['#ff8a3d', '#ffd36b', '#ff5c8a'], bad: ['#e0214f', '#ff9d3d', '#a63dff'] }, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), css = (c, q = 1, a = 1) => `rgba(${c.map(v => Math.round(q < 1 ? v * q : v + (255 - v) * (q - 1))).join(',')},${a})`;
let tinta = UMORI.ok.map(rgb), meta = tinta, sveglio = 60; const desta = () => { sveglio = 60; };
const umore = s => (s > 95 ? 'bad' : s > 68 ? 'warn' : 'ok');
function resta() { const s = SP[sel], v = ENT * (1 - s / 100); $('#resta').textContent = euro(v); $('#speso-n').textContent = euro(ENT * s / 100); $('#detta').textContent = v < 0 ? `sei andato oltre, a ${MESI[sel]}` : `restano ${/^[ao]/.test(MESI[sel]) ? 'ad' : 'a'} ${MESI[sel]}`; document.body.dataset.umore = umore(s); meta = UMORI[umore(s)].map(rgb); K[sel].n.a = Math.max(0, (100 - s) / 100); desta(); }
function apri(i) { sel = i; B.forEach((b, k) => { b.setAttribute('aria-pressed', String(k === i)); K[k].z.a = k === i ? 1 : 0; }); sp.value = SP[i]; resta(); }
B.forEach((b, i) => { b.addEventListener('click', () => apri(i)); for (const [e, s] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) b.addEventListener(e, () => { K[i].su = s; desta(); }); });
sp.addEventListener('input', () => { SP[sel] = +sp.value; resta(); }); L.misura = desta; document.fonts.load('900 30px "stipetto"').then(() => { carattere = true; desta(); });
if (fermo) apri(0); else { resta(); K.forEach((k, i) => { const q = 300 + (i % 3 + Math.floor(i / 3)) * 95; setTimeout(() => { k.z.a = .8; desta(); }, q); setTimeout(() => { if (i !== sel || !K[sel].aperto) k.z.a = 0; desta(); }, q + 430); }); setTimeout(() => { K[sel].aperto = true; apri(sel); }, 1450); }

// I cassetti chiusi non cambiano: il mobile intero e quello senza frontali stanno in due tele pronte, e a ogni fotogramma si dipingono solo i cassetti che si muovono.
let mis = [0, 0], pronte = '', carattere = false; new ResizeObserver(() => { mis = [mob.clientWidth, mob.clientHeight]; desta(); }).observe(mob);
const pieno = document.createElement('canvas'), vuoto = document.createElement('canvas');
const copia = (c, W, H, fn) => { const k = L.d, x = c.getContext('2d'), l = Math.ceil(W * k), n = Math.ceil(H * k); if (c.width !== l || c.height !== n) { c.width = l; c.height = n; } x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W + 1, H + 1); fn(x); };
function disegna() {
  const { x, w, h } = L, [W, H] = mis; if (!W) return; x.clearRect(0, 0, w, h); x.save(); x.translate(Math.round(W * .14 * L.d) / L.d, Math.round(H * .04 * L.d) / L.d);
  const [c1, c2, c3] = tinta, P = W * 2.1, vx = W / 2, vy = -H * .62, D = W * .27, pr = (a, b, z) => { const s = P / (P - z); return [vx + (a - vx) * s, vy + (b - vy) * s, s]; };
  const poli = p => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
  const pad = W * .026, gap = W * .016, cw = (W - pad * 2 - gap * 2) / 3, ch = (H - pad * 2 - gap * 3) / 4, R = W * .017, cel = i => [pad + (i % 3) * (cw + gap), pad + Math.floor(i / 3) * (ch + gap)];
  const fronte = (x, i, F, fw, fh, s, base, chiaro, rosa) => {
    tondo(x, F[0], F[1], fw, fh, R * s); x.fillStyle = css(base, chiaro); x.fill(); const g = x.createLinearGradient(F[0], F[1], F[0] + fw * .8, F[1] + fh); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(.5, 'rgba(255,255,255,.03)'); g.addColorStop(1, 'rgba(10,4,34,.24)'); x.fillStyle = g; x.fill(); x.lineWidth = 1.4; x.strokeStyle = 'rgba(255,255,255,.26)'; tondo(x, F[0] + .7, F[1] + .7, fw - 1.4, fh - 1.4, R * s); x.stroke();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${ch * .235 * s}px "stipetto"`; x.fillText(MESI[i].slice(0, 3), F[0] + fw / 2, F[1] + fh * .40); const pw = fw * .23, ph = fh * .085, px = F[0] + (fw - pw) / 2, py = F[1] + fh * .68; tondo(x, px, py + ph * .5, pw, ph, ph); x.fillStyle = 'rgba(10,4,34,.45)'; x.fill(); tondo(x, px, py, pw, ph, ph); x.fillStyle = rosa ? '#fff' : css(c2); x.fill();
  };
  const firma = `${W} ${H} ${L.d} ${carattere} ${tinta.map(c => c.map(Math.round)).join()}`;
  if (pronte !== firma) {
    pronte = firma; copia(vuoto, W, H, x => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, css(c1, .62)); g.addColorStop(1, css(c1, .30)); tondo(x, 0, 0, W, H, W * .034); x.fillStyle = g; x.fill(); x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.22)'; tondo(x, 1, 1, W - 2, H - 2, W * .033); x.stroke(); for (let i = 0; i < 12; i++) { const [a, b] = cel(i); tondo(x, a - 2, b - 2, cw + 4, ch + 4, R + 2); x.fillStyle = 'rgba(6,3,15,.72)'; x.fill(); } });
    copia(pieno, W, H, x => { x.drawImage(vuoto, 0, 0, vuoto.width / L.d, vuoto.height / L.d); for (let i = 0; i < 12; i++) fronte(x, i, cel(i), cw, ch, 1, c1, 1, false); });
  }
  const mossi = K.map((_, i) => i).filter(i => { const k = K[i]; return k.z.x * D > .8 || k.rosa > .01 || (k.su && i !== sel); }); x.drawImage(pieno, 0, 0, pieno.width / L.d, pieno.height / L.d);
  for (const i of mossi) { const [a, b] = cel(i), q = L.d, m = gap / 2, sx = Math.round((a - m) * q), sy = Math.round((b - m) * q), l = Math.round((cw + gap) * q), n = Math.round((ch + gap) * q); x.drawImage(vuoto, sx, sy, l, n, sx / q, sy / q, l / q, n / q); }
  // prima i meno aperti, poi quelli che sporgono
  let g; for (const i of mossi.sort((a, b) => K[a].z.x - K[b].z.x)) {
    const k = K[i], [a, b] = cel(i), z = Math.max(0, k.z.x) * D, F = pr(a, b, z), s = F[2], fw = cw * s, fh = ch * s, base = c1.map((v, q) => mix(v, c3[q], k.rosa));
    if (z > .8) {
      const A = pr(a, b, 0), A1 = pr(a + cw, b, 0), B0 = pr(a, b + ch, 0), B1 = pr(a + cw, b + ch, 0), F1 = pr(a + cw, b, z), G0 = pr(a, b + ch, z), G1 = pr(a + cw, b + ch, z);
      g = x.createLinearGradient(0, G0[1], 0, G0[1] + z * .42); g.addColorStop(0, `rgba(4,2,12,${.50 * k.z.x})`); g.addColorStop(1, 'rgba(4,2,12,0)'); x.save(); tondo(x, 0, 0, W, H, W * .034); x.clip(); x.fillStyle = g; x.fillRect(G0[0] + 6, G0[1] - 8, fw - 12, z * .42 + 8); x.restore();
      x.fillStyle = css(base, .42); poli([A1, F1, G1, B1]); x.fill(); poli([A, F, G0, B0]); x.fill();
      // dentro si guarda dall'alto: fondo scuro e monete sdraiate, tante quanti sono i soldi rimasti
      x.save(); poli([A, A1, F1, F]); g = x.createLinearGradient(0, A[1], 0, F[1]); g.addColorStop(0, '#04020c'); g.addColorStop(1, css(base, .34)); x.fillStyle = g; x.fill(); x.clip(); const q = k.n.x * 16, pia = b + ch * .16, sch = (pia - vy) / P;
      if (SP[i] > 100) { x.fillStyle = '#fff4f6'; poli([pr(a + cw * .26, pia, D * .2), pr(a + cw * .80, pia, D * .12), pr(a + cw * .86, pia, D * .74), pr(a + cw * .32, pia, D * .84)]); x.fill(); x.fillStyle = '#e0214f'; poli([pr(a + cw * .36, pia, D * .36), pr(a + cw * .72, pia, D * .30), pr(a + cw * .73, pia, D * .42), pr(a + cw * .37, pia, D * .49)]); x.fill(); }
      k.M.forEach(([u, v, r, c], n) => { const cr = limita(q - n); if (cr <= 0) return; const p = pr(a + cw * u, pia - n * .55, D * v), m = cw * r * p[2] * 1.55 * cr, e = m * sch * p[2] * 1.12; for (const [dy, o] of [[m * .17, .55], [0, 1]]) { x.beginPath(); x.ellipse(p[0], p[1] + dy, m, e, 0, 0, 7); x.fillStyle = css([[255, 198, 92], c3, c2, [255, 214, 130]][c], o); x.fill(); } x.beginPath(); x.ellipse(p[0], p[1], m * .72, e * .72, 0, 0, 7); x.lineWidth = Math.max(.7, m * .07); x.strokeStyle = 'rgba(26,18,64,.34)'; x.stroke(); }); x.restore();
    }
    fronte(x, i, F, fw, fh, s, base, 1 + (k.su && i !== sel ? .13 : 0), k.rosa > .5);
  }
  x.restore();
}
ciclo($('#armadio'), (_, dt) => {
  let vivo = sveglio-- > 0; K.forEach((k, i) => { const m = k.z.a; if (!k.aperto && k.su && i !== sel && m < .3) k.z.a = .26; else if (!k.su && i !== sel && m === .26) k.z.a = 0; k.z.passo(dt); k.n.passo(dt); k.rosa = fermo ? +(i === sel) : mix(k.rosa, i === sel ? 1 : 0, 1 - Math.exp(-dt * 9)); if (Math.abs(k.z.x - k.z.a) > .001 || Math.abs(k.z.v) > .01 || Math.abs(k.n.v) > .01) vivo = true; });
  tinta = tinta.map((c, i) => c.map((v, q) => { const n = fermo ? meta[i][q] : mix(v, meta[i][q], 1 - Math.exp(-dt * 5)); if (Math.abs(n - meta[i][q]) > .6) vivo = true; return n; })); if (vivo) disegna();
});

const tondo = (x, a, b, m, n, r) => { x.beginPath(); x.roundRect(a, b, m, n, r); };

// ------------------------------------------------------------------ monete: una per ogni numero, grandi in proporzione, e tutte dentro il cassetto
const Q = tela($('#monete'), { max: 1.6 }), inp = $('#conti'), M = []; let firma = '', quiete = 0; const COL = ['#ffc65c', '#ff4fa3', '#22c7e8', '#7c5cff', '#5ef2b5'];
const cas = () => { const { w, h } = Q, a = w * .10, b = w * .90, su = h * .30, giu = h * .745; return { a, b, su, giu, fr: h * .715 }; };
const leggi = () => inp.value.split('+').map(s => parseFloat(s.replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'))).filter(n => n > 0 && n < 1e6);
/** Le monete crescono con la radice dell'importo, poi si riducono tutte insieme se non ci stanno. */
function misure(n) { const c = cas(), r = n.map(v => 20 + Math.sqrt(v) * 9), area = (c.b - c.a) * (c.giu - c.su) * .62, k = Math.min(1, Math.sqrt(area / r.reduce((s, q) => s + Math.PI * q * q, 1)), (c.giu - c.su) * .46 / Math.max(...r, 1)); return r.map(q => Math.max(11, q * k)); }
function conta() { const n = leggi().slice(0, 24), s = leggi().reduce((a, b) => a + b, 0); $('#tot').textContent = `${num(s, 2)} €`; const f = n.join() + Q.w; if (f === firma) return; firma = f; quiete = 0; const R = misure(n), c = cas(); M.length = Math.min(M.length, n.length); n.forEach((v, i) => { if (M[i]) { M[i].v = v; M[i].R = R[i]; } else M.push({ v, R: R[i], r: 6, x: mix(c.a, c.b, .25 + Math.random() * .5), y: -40 - i * 90, vx: (Math.random() - .5) * 90, vy: 0, a: (Math.random() - .5) * 1.6, w: 0, c: COL[i % 5] }); }); }
/** Ogni moneta si dipinge una volta sola, scritta compresa; poi si sposta e si gira la figurina. */
function figurina(m) {
  const firma = `${m.v} ${m.R.toFixed(1)} ${Q.d} ${carattere}`; if (m.f?.firma === firma) return m.f; const R = m.R * Q.d, k = 1 + 2 / R, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = Math.ceil(R * k * 2); x.translate(c.width / 2, c.width / 2);
  x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = m.c; x.fill(); x.beginPath(); x.arc(0, 0, R * .83, 0, 7); x.lineWidth = R * .055; x.strokeStyle = 'rgba(26,18,64,.34)'; x.stroke(); const s = numero(m.v, { max: 2 }); x.fillStyle = '#1a1240'; x.font = `900 ${R * Math.min(.62, 2.1 / s.length)}px "stipetto"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, R * .04); return m.f = { firma, c, k: c.width / 2 / R };
}
inp.addEventListener('input', conta); Q.misura = () => { if (firma) conta(); quiete = 0; };
ciclo($('#somma'), (_, dt) => {
  if (!firma) conta(); if (quiete > 40) return; const { x, w, h } = Q, c = cas(), L0 = c.a + 12, R0 = c.b - 12; let moto = 0;
  for (let k = 0; k < 4; k++) { const d = dt / 4;
    for (const m of M) { m.r = mix(m.r, m.R, 1 - Math.exp(-d * 10)); m.vy += 2100 * d; m.x += m.vx * d; m.y += m.vy * d; m.w += (-m.a * 46 - m.w * 7 + m.vx / m.r * 9) * d; m.a += m.w * d; if (m.y > c.giu - m.r) { m.y = c.giu - m.r; m.vy *= m.vy > 90 ? -.22 : 0; m.vx *= .97; } if (m.x < L0 + m.r) { m.x = L0 + m.r; m.vx = Math.abs(m.vx) * .3; } if (m.x > R0 - m.r) { m.x = R0 - m.r; m.vx = -Math.abs(m.vx) * .3; } }
    for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const a = M[i], b = M[j], dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy) || 1, o = a.r + b.r - D; if (o <= 0) continue; const nx = dx / D, ny = dy / D, pa = b.r / (a.r + b.r), pb = 1 - pa; a.x -= nx * o * pa; a.y -= ny * o * pa; b.x += nx * o * pb; b.y += ny * o * pb; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const e = v < -120 ? 1.18 : 1; a.vx += v * nx * pa * e; a.vy += v * ny * pa * e; b.vx -= v * nx * pb * e; b.vy -= v * ny * pb * e; } } }
  for (const m of M) { moto = Math.max(moto, Math.abs(m.vx) + Math.abs(m.vy) * .4 + Math.abs(m.r - m.R) * 9 + Math.abs(m.w) * 14); if (Math.abs(m.vx) < 5) m.vx *= .9; } quiete = moto < 26 || fermo && quiete >= 0 && moto < 60 ? quiete + 1 : 0;
  // cassetto: apertura, fondo, monete, fronte
  x.clearRect(0, 0, w, h); const t = (c.giu - c.su) * .16; x.fillStyle = '#4a2fc9'; x.beginPath(); x.moveTo(c.a + 30, c.su - t); x.lineTo(c.b - 30, c.su - t); x.lineTo(c.b, c.su); x.lineTo(c.a, c.su); x.fill(); x.fillStyle = '#1a1240'; x.beginPath(); x.moveTo(c.a + 40, c.su - t * .82); x.lineTo(c.b - 40, c.su - t * .82); x.lineTo(R0, c.su); x.lineTo(R0, c.giu + 6); x.lineTo(L0, c.giu + 6); x.lineTo(L0, c.su); x.fill();
  for (const m of M) { const f = figurina(m), r = m.r * f.k; x.save(); x.translate(m.x, m.y); x.rotate(m.a); x.drawImage(f.c, -r, -r, r * 2, r * 2); x.restore(); }
  const g = x.createLinearGradient(0, c.fr, 0, h * .97); g.addColorStop(0, '#7f61ff'); g.addColorStop(1, '#5a3df0'); x.fillStyle = g; x.beginPath(); x.roundRect(c.a - 4, c.fr, c.b - c.a + 8, h * .95 - c.fr, 18); x.fill(); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(c.a + 14, c.fr + 1, c.b - c.a - 28, 1.5); x.fillStyle = '#22c7e8'; x.beginPath(); x.roundRect(w / 2 - 46, c.fr + (h * .95 - c.fr) * .46, 92, 17, 9); x.fill();
});

const ca = $('#carta-s'), leggiS = () => { ca.classList.remove('leggi'); $$('.letto', ca).forEach(e => e.classList.remove('letto')); for (const k of ['n', 'd', 't']) $(`#r-${k}`).textContent = ''; void ca.offsetWidth; ca.classList.add('leggi'); [['n', 'Ferramenta Rossetti', 300], ['d', '14 marzo 2026', 560], ['t', '28,40 €', 1500]].forEach(([k, v, r]) => setTimeout(() => { $(`[data-c=${k}]`, ca).classList.add('letto'); $(`#r-${k}`).textContent = v; }, fermo ? 0 : r)); }; $('#rileggi').addEventListener('click', leggiS); appena(ca, leggiS, '-25%');
