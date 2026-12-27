import { $, $$, ciclo, dito, finestra, limita, misure, mix, Molla, fermo } from '../js/nucleo.js';

// ------------------------------------------------------------------ il telefono scivola sul PC: dove si sovrappongono si vede l'app, poi l'app resta lì e il telefono diventa nero
const due = $('#due'), piano = $('#piano'), comp = $('.computer', piano), tel = $('#telefono'), app = $('#app'), stato = $('#stato'), chiudi = $('#chiudi'), mp = misure(piano);
// posizioni in unità, le stesse del disegno dell'icona: PC 262x190, telefono 150x214. "a" è l'icona, "b" l'app aperta sul PC
const LARGO = { u: [440, 276], a: [65, 0, 225, 56], b: [0, 10, 290, 40] }, STRETTO = { u: [310, 330], a: [0, 0, 160, 56], b: [24, 0, 80, 204] }, FIN = [77, 11, .715];
const S = [0, 0, 0, 0].map(() => new Molla(0, 95, 17)), m = new Molla(0, 95, 18), scritto = []; let fase = 'a', presa = null, toccato = false, trascinato = false, pronto = false;
const frasi = { a: [dito ? 'Tocca il telefono.' : 'Trascina il telefono sul PC, oppure toccalo.', 'Apri l’app sul PC'], b: ['Sul PC c’è solo l’app. Prova a toccare il telefono nero.', 'Tocca il telefono nero'], c: [`Il telefono è di nuovo tuo, e la finestra aspetta. ${dito ? 'Toccala' : 'Cliccala'} per riprendere dal PC.`, 'Riprendi dal PC'] };
const vai = f => { fase = f; due.classList.toggle('aperta', f !== 'a'); due.classList.toggle('inmano', f === 'c'); stato.textContent = frasi[f][0]; $('#t-nome').textContent = frasi[f][1]; chiudi.tabIndex = f === 'a' ? -1 : 0; m.a = f === 'a' ? 0 : 1; };
const scala = () => { const l = finestra.w <= 860 ? STRETTO : LARGO; return [l, Math.min(mp.w / l.u[0], mp.h / l.u[1])]; };
tel.addEventListener('pointerdown', e => { if (e.button) return; toccato = true; trascinato = false; if (fase !== 'a') return; presa = { x: e.clientX, y: e.clientY, ox: S[2].x, oy: S[3].x, l: 0 }; tel.setPointerCapture(e.pointerId); });
tel.addEventListener('pointermove', e => { if (!presa) return; const [, u] = scala(); presa.l += Math.abs(e.movementX) + Math.abs(e.movementY); S[2].a = presa.ox + (e.clientX - presa.x) / u; S[3].a = presa.oy + (e.clientY - presa.y) / u; });
tel.addEventListener('pointerup', () => { if (!presa) return; const { l } = presa, x = S[2].a + 75 - S[0].x, y = S[3].a + 107 - S[1].x; presa = null; trascinato = l > 7; if (trascinato && x > 0 && x < 250 && y > 0 && y < 200) vai('b'); });
tel.addEventListener('pointercancel', () => { presa = null; });
tel.addEventListener('click', () => { if (trascinato) { trascinato = false; return; } toccato = true; vai({ a: 'b', b: 'c', c: 'b' }[fase]); });
app.addEventListener('click', () => { if (fase === 'c') { toccato = true; vai('b'); } });
chiudi.addEventListener('click', e => { e.stopPropagation(); toccato = true; vai('a'); tel.focus({ preventScroll: true }); });
tel.append($('.chat', app).cloneNode(true)); // quello che si vede sul telefono quando lo riprendi in mano
const scrivi = (i, el, v) => { if (scritto[i] !== v) el.style.transform = scritto[i] = v; };
ciclo(piano, (_, dt) => {
  const [l, u] = scala(), q = fase === 'a' ? l.a : l.b; if (!u) return;
  S.forEach((s, i) => { const mano = presa && i > 1; if (!mano) s.a = q[i]; s.k = mano ? 420 : 95; s.c = mano ? 34 : 17; if (!pronto) s.x = s.a + (i === 2 ? 190 : 0); s.passo(dt); }); pronto = true;
  const [px, py, tx, ty] = S.map(s => s.x), k = m.passo(dt), z = mix(1, FIN[2], k);
  scrivi(0, comp, `translate(${(px * u).toFixed(1)}px,${(py * u).toFixed(1)}px)`); scrivi(1, tel, `translate(${(tx * u).toFixed(1)}px,${(ty * u).toFixed(1)}px)`);
  scrivi(2, app, `translate(${(mix(tx - px, FIN[0], k) * u).toFixed(1)}px,${(mix(ty - py, FIN[1], k) * u).toFixed(1)}px) scale(${z.toFixed(4)})`);
});
vai(fermo ? 'b' : 'a'); if (!fermo) setTimeout(() => { if (!toccato) vai('b'); }, 2300);

// ------------------------------------------------------------------ i pezzi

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
