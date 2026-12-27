import { $, $$, ciclo, limita, Molla, fermo } from '../js/nucleo.js';

const tav = $('#tavolo'), pc = $('#pc'), P = $$('.pezzo').map((el, i) => ({ el, n: el.dataset.p, dx: el.dataset.lato === 'dx', i, on: false, x: new Molla(0, 150, 15), y: new Molla(0, 150, 15), r: new Molla(0, 90, 10), pronto: false }));
let preso = null, geo = null;
// le misure si rileggono solo quando qualcosa cambia grandezza, non a ogni fotogramma
const rileggi = () => { const T = tav.getBoundingClientRect(), C = pc.getBoundingClientRect(); geo = { W: T.width, sx: C.left - T.left, dx: C.right - T.left, su: C.top - T.top, giu: C.bottom - T.top, h: C.height, pz: P.map(p => [p.el.offsetWidth, p.el.offsetHeight]), stretto: innerWidth <= 860 }; };
{ const o = new ResizeObserver(rileggi); for (const e of [tav, pc, ...P.map(p => p.el)]) o.observe(e); } rileggi();
/** Posto di ogni pezzo: incastrato nel bordo del PC oppure fuori, a riposo. */
function posti(p) {
  const g = geo, [w, h] = g.pz[p.i], k = p.i % 3;
  if (g.stretto) { const x = (g.W - w * 3 - 16) / 2 + k * (w + 8), y = p.dx ? g.giu + 1 : g.su - h - 1; return { dentro: [x, y], fuori: [x, y + (p.dx ? 1 : -1) * (54 + (k % 2) * 18)], a: (k - 1) * 5 }; }
  const y = g.su + (g.h - h * 3 - 16) / 2 + k * (h + 8), x = p.dx ? g.dx + 1 : g.sx - w - 1, fuori = p.dx ? Math.min(g.W - w, x + 92 + k % 2 * 40) : Math.max(0, x - 92 - k % 2 * 40);
  return { dentro: [x, y], fuori: [fuori, y + (k - 1) * 26], a: (p.dx ? 1 : -1) * (5 + k * 3) * (k === 1 ? -1 : 1) };
}
const aggiorna = () => { P.forEach(p => { p.el.setAttribute('aria-pressed', String(p.on)); $(`[data-c=${p.n}]`).classList.toggle('on', p.on); }); const n = P.filter(p => p.on).length; $('#conta').textContent = ['Nessun pezzo inserito.', 'Un pezzo inserito.', 'Due pezzi inseriti.', 'Tre pezzi inseriti.', 'Quattro pezzi inseriti.', 'Cinque pezzi inseriti.', 'Completo: il telefono è dentro il PC.'][n]; };
const metti = (p, v) => { if (p.on !== v) { p.on = v; if (v) { p.x.v += p.dx ? -260 : 260; navigator.userActivation?.hasBeenActive && navigator.vibrate?.(12); } } aggiorna(); };
P.forEach(p => {
  p.el.addEventListener('pointerdown', e => { if (e.button) return; preso = { p, ox: e.clientX - p.x.x, oy: e.clientY - p.y.x, x: e.clientX, y: e.clientY, m: 0 }; p.el.setPointerCapture(e.pointerId); p.el.style.zIndex = 5; });
  p.el.addEventListener('pointermove', e => { if (preso?.p !== p) return; preso.m += Math.abs(e.movementX) + Math.abs(e.movementY); p.x.a = e.clientX - preso.ox; p.y.a = e.clientY - preso.oy; });
  p.el.addEventListener('pointerup', () => { if (preso?.p !== p) return; const { m } = preso; preso = null; p.el.style.zIndex = ''; if (m > 7) { const [x, y] = posti(p).dentro; p.salta = true; metti(p, Math.hypot(p.x.a - x, p.y.a - y) < 105); } });
  p.el.addEventListener('pointercancel', () => { preso = null; });
  p.el.addEventListener('click', () => { if (p.salta) { p.salta = false; return; } metti(p, !p.on); });
});
ciclo(tav, (t, dt) => P.forEach(p => {
  const q = posti(p), libero = preso?.p !== p, [x, y] = p.on ? q.dentro : q.fuori; if (libero) { p.x.a = x; p.y.a = y + (p.on || fermo ? 0 : Math.sin(t * 1.1 + p.i * 1.3) * 7); } p.r.a = !libero ? limita(p.x.v * .012, -14, 14) : p.on ? 0 : q.a;
  if (!p.pronto) { p.x.x = x + (p.dx ? 420 : -420); p.y.x = y; p.pronto = true; } p.x.k = p.y.k = libero ? 150 : 520; p.x.c = p.y.c = libero ? 15 : 34; const v = `translate(${p.x.passo(dt).toFixed(1)}px,${p.y.passo(dt).toFixed(1)}px) rotate(${p.r.passo(dt).toFixed(2)}deg)`; if (p.v !== v) p.el.style.transform = p.v = v;
}));
aggiorna(); if (!fermo) [0, 3].forEach((i, k) => setTimeout(() => { if (!P[i].on && !preso) metti(P[i], true); }, 1700 + k * 700));

// ------------------------------------------------------------------ trackpad vero, anche se il PC è finto
const pad = $('#pad'), mini = $('#mini'), cur = $('.cur', mini), fin = $$('.fin', mini), cx = new Molla(120, 420, 34), cy = new Molla(90, 420, 34); let ul = null, mosso = 0;
pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); ul = [e.clientX, e.clientY]; mosso = 0; });
pad.addEventListener('pointermove', e => { const r = pad.getBoundingClientRect(); pad.style.setProperty('--x', `${e.clientX - r.left}px`); pad.style.setProperty('--y', `${e.clientY - r.top}px`); if (ul) { const dx = e.clientX - ul[0], dy = e.clientY - ul[1]; mosso += Math.abs(dx) + Math.abs(dy); cx.a = limita(cx.a + dx * 1.9, 0, mini.clientWidth - 12); cy.a = limita(cy.a + dy * 1.9, 0, mini.clientHeight - 16); } ul = [e.clientX, e.clientY]; });
pad.addEventListener('pointerleave', () => { ul = null; });
pad.addEventListener('click', () => { if (mosso > 14) return; const r = mini.getBoundingClientRect(), x = r.left + cx.x + 2, y = r.top + cy.x + 2, f = [...fin].reverse().find(k => { const q = k.getBoundingClientRect(); return x > q.left && x < q.right && y > q.top && y < q.bottom; }); if (f) f.classList.toggle('via'); else fin.forEach(k => k.classList.remove('via')); });
ciclo(mini, (_, dt) => { const v = `translate(${cx.passo(dt).toFixed(1)}px,${cy.passo(dt).toFixed(1)}px)`; if (cur._t !== v) cur.style.transform = cur._t = v; });
$('#blocca').addEventListener('click', e => { const c = mini.classList.toggle('chiuso'); e.currentTarget.textContent = c ? 'Sblocca il PC' : 'Blocca il PC'; });
