import { $, $$, tela, ciclo, punta, limita, mix, Molla, fermo, dito, rett, misure, numero } from '../js/nucleo.js';

const pista = $('#pista'), Q = tela($('#traccia')), stato = $('#stato'), clic = $('#click'), B = { f8: $('#f8'), f9: $('#f9'), f10: $('#f10') };
// un percorso di prova, finché non ce n'è uno vero
let nastro = []; for (let i = 0; i <= 320; i++) { const t = i / 320, a = t * 6.283 * 2; nastro.push({ t: t * 7, x: .60 + Math.sin(a * 1.5 + .4) * .27, y: .45 + Math.sin(a * 2.5) * .27 * (1 - t * .3), c: i % 64 === 40 }); }
let modo = 'gioca', t0 = 0, rec = [], cerchi = [], quanti = 0, prossimo = 0, vero = false;
const ora = () => performance.now() / 1000, box = () => pista.getBoundingClientRect(), dillo = s => { stato.textContent = s; };
if (dito) dillo('Tocca Registra e disegna con il dito: ti registro davvero.');
const luci = () => { pista.classList.toggle('rec', modo === 'rec'); B.f8.classList.toggle('on', modo === 'rec'); B.f9.classList.toggle('on', modo === 'gioca' && vero); B.f10.classList.toggle('on', modo === 'auto'); $('b + span', B.f8).textContent = modo === 'rec' ? 'Ferma' : 'Registra'; };
function ferma() { if (modo === 'rec') { if (rec.length > 12) { const z = rec[0].t; nastro = rec.map(p => ({ ...p, t: p.t - z })); vero = true; dillo(`Registrati ${numero(nastro.at(-1).t, { max: 1 })} secondi e ${nastro.filter(p => p.c).length} clic. Ecco il fantasma che li rifà.`); modo = 'gioca'; } else { modo = 'gioca'; dillo('Troppo poco: premi F8 e muovi di più il puntatore.'); } } else { modo = 'fermo'; dillo('Fermo. Uno qualsiasi dei tre tasti ferma tutto, anche nell’app.'); } t0 = ora(); luci(); }
const f8 = () => { if (modo === 'rec' || modo === 'auto') return ferma(); modo = 'rec'; rec = []; t0 = ora(); dillo(dito ? 'Registro. Disegna qui dentro, poi tocca Ferma.' : 'Registro. Muovi, clicca, poi premi di nuovo F8.'); luci(); };
const f9 = () => { if (modo !== 'fermo' && !(modo === 'gioca' && !vero)) return ferma(); modo = 'gioca'; vero = true; t0 = ora(); dillo('Ripeto da capo, identico.'); luci(); };
const f10 = () => { if (modo === 'rec' || modo === 'auto') return ferma(); modo = 'auto'; prossimo = 0; t0 = ora(); dillo('Dodici clic al secondo, dove punti. Sui miei pulsanti non clicco mai, così puoi sempre fermarmi.'); luci(); };
B.f8.addEventListener('click', f8); B.f9.addEventListener('click', f9); B.f10.addEventListener('click', f10);
const T = { F8: ['f8', f8], F9: ['f9', f9], F10: ['f10', f10] };
addEventListener('keydown', e => { const k = T[e.key]; if (!k || box().bottom < 80 || document.querySelector('dialog[open]')) return; e.preventDefault(); if (e.repeat) return; B[k[0]].classList.add('giu-t'); k[1](); }); addEventListener('keyup', e => { const k = T[e.key]; if (k) B[k[0]].classList.remove('giu-t'); });
const batti = (x, y, c = '#e5484d') => { cerchi.push({ x, y, t: 0, c }); quanti++; clic.textContent = quanti; };
pista.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = box(); if (modo === 'rec') rec.push({ t: ora(), x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, c: true }); batti(e.clientX - r.left, e.clientY - r.top); });
const cursore = (x, a, b, s, c, op = 1) => { x.save(); x.globalAlpha = op; x.translate(a, b); x.scale(s, s); x.beginPath(); x.moveTo(0, 0); for (const [i, j] of [[0, 34], [8.5, 26.500], [15, 41], [22, 38], [15.500, 24.500], [27, 23.500]]) x.lineTo(i, j); x.closePath(); x.fillStyle = c; x.fill(); x.restore(); };
const dove = (n, t) => { let a = 0, b = n.length - 1; while (b - a > 1) { const m = (a + b) >> 1; n[m].t < t ? a = m : b = m; } const p = n[a], q = n[b], k = limita((t - p.t) / (q.t - p.t || 1)); return [mix(p.x, q.x, k), mix(p.y, q.y, k), a]; };
// la griglia di puntini si dipinge una volta sola
let ultimo = -1, griglia = null; Q.misura = () => { const { w, h, d } = Q, x = (griglia = document.createElement('canvas')).getContext('2d'); griglia.width = Q.c.width; griglia.height = Q.c.height; x.scale(d, d); x.fillStyle = '#23262e'; for (let i = 26; i < w; i += 52) for (let j = 26; j < h; j += 52) x.fillRect(i, j, 2.5, 2.5); }; Q.misura();
ciclo(pista, (_, dt) => {
  const { x, w, h } = Q, o = ora(), r = rett(pista), px = punta.x - r.left, py = punta.y - r.top; x.clearRect(0, 0, w, h); x.drawImage(griglia, 0, 0, w, h);
  x.lineCap = x.lineJoin = 'round';
  if (modo === 'rec') { const l = rec.at(-1); if (!l || Math.hypot(l.x - px / w, l.y - py / h) > .0015 || o - l.t > .1) rec.push({ t: o, x: limita(px / w), y: limita(py / h) }); if (o - t0 > 25) ferma(); }
  const n = modo === 'rec' ? rec : nastro, dur = nastro.at(-1).t, tt = modo === 'gioca' ? (fermo ? dur * .8 : (o - t0) % (dur + .9)) : 1e9;
  if (modo !== 'auto' && n.length > 1) for (const [lw, c, sp] of modo === 'rec' ? [[14, 'rgba(229,72,77,.16)', 0], [4.5, '#e5484d', 0]] : [[2, 'rgba(236,238,242,.16)', 0], [15, 'rgba(62,123,250,.15)', 1], [4.5, '#eceef2', 1]]) { x.beginPath(); let v = 0; for (const p of n) { if (sp && p.t > tt) break; v++ ? x.lineTo(p.x * w, p.y * h) : x.moveTo(p.x * w, p.y * h); } x.lineWidth = lw; x.strokeStyle = c; x.stroke(); }
  if (modo === 'gioca') { const [a, b, i] = dove(nastro, Math.min(tt, dur)); if (i < ultimo) ultimo = -1; for (let k = ultimo + 1; k <= i; k++) if (nastro[k].c) { cerchi.push({ x: nastro[k].x * w, y: nastro[k].y * h, t: 0, c: '#3e7bfa' }); if (vero) { quanti++; clic.textContent = quanti; } } ultimo = i; for (let k = 6; k > 0; k--) { const [c, d] = dove(nastro, Math.max(0, Math.min(tt, dur) - k * .045)); cursore(x, c * w, d * h, 1, '#3e7bfa', .16); } cursore(x, a * w, b * h, 1.05, '#fff'); }
  if (modo === 'auto') { if ((prossimo -= dt) < 0) { prossimo = 1 / 12; if (!punta.el?.closest?.('button, a')) batti(px + (Math.random() - .5) * 5, py + (Math.random() - .5) * 5, '#ffb02e'); } if (o - t0 > 12) ferma(); }
  cerchi = cerchi.filter(c => { c.t += dt * 1.7; const k = limita(c.t); x.beginPath(); x.arc(c.x, c.y, 8 + k * 58, 0, 7); x.lineWidth = 5 * (1 - k); x.strokeStyle = c.c; x.globalAlpha = 1 - k; x.stroke(); x.globalAlpha = 1; return c.t < 1; });
  if (modo === 'rec') { x.fillStyle = '#e5484d'; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); }
}); luci();

// ------------------------------------------------------------------ sciame
const S = tela($('#stormo')), rip = $('#rip'), vel = $('#vel'), vo = $('#volte'); let te = 0; rip.addEventListener('input', () => { vo.textContent = rip.value; $('.reg h2').lastChild.textContent = rip.value === '1' ? ' volta' : ' volte'; });
ciclo($('#sciame'), (_, dt) => {
  const { x, w, h } = S, N = +rip.value, d = nastro.at(-1).t; te += (fermo ? 0 : dt) * vel.value; x.fillStyle = `rgba(29,32,39,${fermo ? 1 : .16})`; x.fillRect(0, 0, w, h);
  for (let i = N - 1; i >= 0; i--) { const t = ((te - i * d / Math.max(N, 9)) % d + d) % d, [a, b] = dove(nastro, t), k = i / Math.max(1, N - 1), s = mix(.95, .5, k), ox = Math.sin(i * 2.4) * k * w * .05, oy = Math.cos(i * 3.1) * k * h * .06; cursore(x, mix(w * .16, w * .98, a) + ox, b * h * .92 + oy, s, i ? ['#3e7bfa', '#eceef2', '#e5484d', '#8fb2ff'][i % 4] : '#fff', i ? .9 : 1); }
}, v => { if (v) { S.x.fillStyle = '#1d2027'; S.x.fillRect(0, 0, S.w, S.h); } });

// ------------------------------------------------------------------ barretta trascinabile
const bar = $('#barretta'), mezzo = $('.mezzo'), mx = new Molla(0, 170, 17), my = new Molla(0, 170, 17), detto = $('#detto'), mm = misure(mezzo), mb = misure(bar); let tr = null, pronta = false;
bar.addEventListener('pointerdown', e => { tr = { x: e.clientX - mx.x, y: e.clientY - my.x, m: 0 }; }); addEventListener('pointermove', e => { if (!tr) return; tr.m += Math.abs(e.movementX) + Math.abs(e.movementY); mx.a = limita(e.clientX - tr.x, 0, mm.w - mb.w); my.a = limita(e.clientY - tr.y, 0, mm.h - mb.h); }); addEventListener('pointerup', () => { tr = null; });
$$('button', bar).forEach(b => b.addEventListener('click', () => { detto.textContent = b.dataset.t; }));
ciclo(mezzo, (_, dt) => { if (!pronta) { mx.x = mx.a = (mm.w - mb.w) / 2; my.x = -40; my.a = (mm.h - mb.h) / 2; pronta = true; } mx.a = limita(mx.a, 0, mm.w - mb.w); const v = `translate(${mx.passo(dt).toFixed(1)}px,${my.passo(dt).toFixed(1)}px) rotate(${limita(mx.v * .01, -9, 9).toFixed(2)}deg)`; if (bar._t !== v) bar.style.transform = bar._t = v; });
