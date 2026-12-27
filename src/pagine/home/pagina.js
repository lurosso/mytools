import { $, $$, limita, mix, tratto, dolce, ciclo, corsa, punta, finestra, rett, fermo, dito, tela, spezza, appena, numero } from '../js/nucleo.js';
import { galleria } from '../js/galleria.js';
import { Coleottero } from '../js/coleottero.js';
import { monta } from '../js/cerca.js';

const app = JSON.parse($('#dati').textContent), base = document.documentElement.dataset.base;
const stanza = $('#stanza'), scena = $('.scena'), c = $('#galleria'), st = $$('.st'), modi = $$('.modi button'), centro = $('#centro');

// ------------------------------------------------------------------ apertura
// Lo spessore sale a gradini, gli stessi per tutte le lettere: ogni spessore diverso è un carattere nuovo da preparare, e lasciandolo scorrere
// libero il browser ne preparava uno per lettera e per fotogramma. Spostamento e dissolvenza restano continui.
const GR = 20, CURVA = 'cubic-bezier(.23,1,.32,1)', sale = Array.from({ length: GR + 1 }, (_, j) => {
  let a = 0, z = 1; const y = t => 3 * (1 - t) ** 2 * t + 3 * (1 - t) * t * t + t ** 3, x = t => 3 * (1 - t) ** 2 * t * .23 + 3 * (1 - t) * t * t * .32 + t ** 3; for (let k = 0; k < 24; k++) { const m = (a + z) / 2; y(m) < j / GR ? a = m : z = m; }
  return { fontWeight: 100 + 800 * j / GR, offset: j === GR ? 1 : j ? x(z) : 0, easing: 'steps(1, end)' };
});
spezza($('.t0 h1')).forEach((l, i) => {
  if (fermo) return; const o = { duration: 1100, delay: 250 + i * 26, fill: 'backwards' };
  l.animate(sale, o); l.animate([{ opacity: 0, transform: 'translateY(.5em)' }, { opacity: 1, transform: 'none' }], { ...o, easing: CURVA });
});

// ------------------------------------------------------------------ galleria
const TIENE = .6; // quota di ogni tappa in cui il layout sta fermo; il resto è trasformazione
const FS = 6;
let g = null, fase = 0, vel = 0, spinta = 0, tieni = null, su = -1, primaP = 0, visto = 0, ultimaSu = 0, indice = -1, tappa = -1;

function apri(i, x, y) {
  const a = app[i]; if (!a) return;
  const m = document.createElement('img'); m.src = `${base}img/manifesti/${a.slug}.webp`; m.alt = '';
  const h = Math.min(innerHeight * .5, 420), w = h * .8;
  m.style.cssText = `position:fixed;z-index:60;width:${w}px;height:${h}px;left:${limita(x - w / 2, 8, innerWidth - w - 8)}px;top:${limita(y - h / 2, 8, innerHeight - h - 8)}px;object-fit:cover;border-radius:4px;view-transition-name:manifesto`;
  document.body.append(m);
  const vai = () => { location.href = `${base}${a.slug}/`; };
  if ('PageSwapEvent' in window || fermo) requestAnimationFrame(() => requestAnimationFrame(vai));
  else m.animate([{ transform: 'scale(.7)', opacity: .4 }, { transform: `scale(${innerWidth / w * 1.3})`, opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' }).finished.then(vai);
}
addEventListener('pageshow', e => { if (e.persisted) $$('img[style*="view-transition-name"]').forEach(n => n.remove()); });

galleria(c, app.map(a => ({ src: `${base}img/manifesti/${a.slug}.webp`, colore: a.col[0] })), [.905, .918, .91]).then(x => {
  g = x; if (!g) { scena.classList.add('senza'); return; }
  visto = performance.now();
});

const modoDa = p => { const x = p * FS, s = Math.min(FS - 1, Math.floor(x)), f = x - s; return s + (s < FS - 1 ? tratto(TIENE, 1, f) : 0); };

ciclo(scena, (t, dt) => {
  const p = corsa(stanza), modo = modoDa(p), x = p * FS;
  const vs = (p - primaP) / dt; primaP = p;
  st.forEach(e => {
    const s = +e.dataset.st, d = x - s, o = s === 0 ? 1 - tratto(.46, .66, d) : tratto(-.12, .1, d) * (s === FS - 1 ? 1 : 1 - tratto(.5, .68, d));
    const v = dolce(o).toFixed(3); if (e._o !== v) { e._o = v; e.style.opacity = v; e.classList.toggle('viva', o > .02); }
  });
  const vicino = Math.min(5, Math.round(modo)); if (vicino !== tappa) { tappa = vicino; modi.forEach((b, i) => b.setAttribute('aria-current', String(i === vicino))); }

  if (!tieni) { spinta *= Math.exp(-dt * 2.2); fase += (spinta + (fermo ? 0 : .24)) * dt; }
  vel = mix(vel, limita(Math.abs(vs) * 9 + Math.abs(spinta) * .35, 0, 1.6) * Math.sign(spinta || vs || 1), 1 - Math.exp(-dt * 6));
  // nell'imbuto la card centrale si ferma e poi gira
  const imb = limita(1 - Math.abs(modo - 4) * 1.6), fr = fase - Math.floor(fase), scatto = Math.floor(fase) + dolce(tratto(.5, 1, fr));
  const f = mix(fase, scatto, tieni ? 0 : imb);
  const k = ((Math.round(f) % app.length) + app.length) % app.length;
  if (k !== indice) { indice = k; const a = app[k]; centro.href = `${base}${a.slug}/`; $('b', centro).textContent = a.nome; $('b', centro).style.setProperty('--cf', `"${a.slug}"`); $('span', centro).textContent = a.frase; }

  if (!g) return;
  const avvio = visto ? frenaDolce((performance.now() - visto) / 1500) : 0;
  const m = [punta.sx / finestra.w * 2 - 1, punta.sy / finestra.h * 2 - 1];
  if (!dito && !tieni && t - ultimaSu > .07 && punta.quando > performance.now() / 1000 - 1.2) { ultimaSu = t; const segna = i => { if (i !== su) { su = i; scena.classList.toggle('su', su >= 0); } }; punta.el === c ? g.chiedi(punta.x, punta.y, segna) : segna(-1); }
  g.disegna({ uModo: Math.min(modo, 4.9999), uFase: f - (1 - avvio) * 5, uSp: vel + (1 - avvio) * 1.4, uT: t, uM: dito ? [0, 0] : m, uSu: su >= 0 && imb < .5 ? su : -1 });
});
const frenaDolce = t => 1 - Math.pow(1 - limita(t), 3);

// trascinamento con inerzia; un tocco fermo apre il manifesto
c.addEventListener('pointerdown', e => { if (e.button) return; tieni = { x: e.clientX, y: e.clientY, u: e.clientX, t: performance.now(), v: 0, mosso: 0 }; scena.classList.add('presa'); });
addEventListener('pointermove', e => {
  if (!tieni) return; const d = e.clientX - tieni.u, o = performance.now(); tieni.mosso += Math.abs(d);
  if (tieni.mosso > 8 && !tieni.cat) { tieni.cat = true; try { c.setPointerCapture(e.pointerId); } catch { /* già rilasciato */ } }
  const k = d / innerWidth * -9; fase += k; tieni.v = mix(tieni.v, k / Math.max(.004, (o - tieni.t) / 1000), .35); tieni.u = e.clientX; tieni.t = o;
});
const lascia = e => { if (!tieni) return; const h = tieni; tieni = null; scena.classList.remove('presa'); spinta = performance.now() - h.t < 90 ? limita(h.v, -14, 14) : 0; if (e.type === 'pointerup' && h.mosso < 8 && g) { const i = g.sotto(e.clientX, e.clientY); if (i >= 0) apri(i, e.clientX, e.clientY); } };
addEventListener('pointerup', lascia); addEventListener('pointercancel', lascia);
modi.forEach((b, i) => b.addEventListener('click', () => { const r = stanza.getBoundingClientRect(), h = r.height - innerHeight; scrollTo({ top: scrollY + r.top + h * (i / FS + (i ? .045 : 0)), behavior: fermo ? 'auto' : 'smooth' }); }));

// ------------------------------------------------------------------ catalogo
const righe = $('#righe'), vol = $('#volante'), qd = $('div', vol); let vx = 0, vy = 0, vr = 0;
righe.addEventListener('pointerover', e => { const r = e.target.closest('.riga'); if (!r || dito) return; const q = r.getBoundingClientRect(); r.style.setProperty('--da', e.clientY < q.top + q.height / 2 ? '0%' : '100%'); qd.style.backgroundImage = `url(${base}img/manifesti/${r.dataset.app}.webp)`; vol.classList.add('on'); });
righe.addEventListener('pointerleave', () => vol.classList.remove('on'));
if (!dito) ciclo(righe, (_, dt) => { const k = 1 - Math.exp(-dt * 10); vx += (punta.x + 34 - vx) * k; vy += (punta.y - 150 - vy) * k; vr = mix(vr, limita(punta.vx * .012, -16, 16), k); const v = `translate(${vx.toFixed(1)}px,${vy.toFixed(1)}px) rotate(${vr.toFixed(2)}deg)`; if (vol._t !== v) vol.style.transform = vol._t = v; });
// la ricerca scrive il suo stato nell'indirizzo: tornando indietro da un'app si ritrova l'elenco com'era
const catalogo = $('#catalogo'), dove = new URL(location.href).searchParams;
const trova = monta(catalogo, {
  alCambio(s) { const u = new URL(location.href); for (const [k, v] of [['cerca', s.q.trim()], ['argomento', s.tema], ['sistema', s.sis]]) v ? u.searchParams.set(k, v) : u.searchParams.delete(k); if (u.href !== location.href) history.replaceState(history.state, '', u); },
  // porta in vista quello che serve: la carta dell'argomento sul telefono, la casella quando i risultati sarebbero troppo in basso
  scorri(e, esiti) { if (esiti ? esiti.getBoundingClientRect().top > innerHeight * .52 : innerWidth <= 1040) e.scrollIntoView({ block: 'start', behavior: fermo ? 'auto' : 'smooth' }); },
});
if (dove.get('cerca') || dove.get('argomento') || dove.get('sistema')) { trova.applica({ q: dove.get('cerca') || '', tema: dove.get('argomento') || '', sis: dove.get('sistema') || '' }); if (!location.hash && scrollY < 10) catalogo.scrollIntoView(); }

// ------------------------------------------------------------------ dischetto
/** Un'ombra sfocata pronta: quando l'oggetto si muove si sposta l'immagine, e in Firefox non si rifà la sfocatura a ogni fotogramma. */
function ombra(classe, w, h, x, y, l, a, r, sfoca, colore) { const c = document.createElement('canvas'), k = .2, g = c.getContext('2d'); c.className = classe; c.width = w * k; c.height = h * k; g.shadowColor = colore; g.shadowBlur = sfoca * k; g.shadowOffsetX = 2000; g.beginPath(); g.roundRect(x * k - 2000, y * k, l * k, a * k, r * k); g.fill(); return c; }
/** Il corpo del dischetto (sfumatura e spigoli) dipinto una volta, uguale allo stile di .floppy: quando gira si muove un'immagine, e in Firefox costa la metà. */
function corpo(el) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), a = 160 * Math.PI / 180, sx = Math.sin(a), sy = -Math.cos(a); c.className = 'corpo-d'; el.prepend(c);
  new ResizeObserver(([{ contentRect: { width: w, height: h } }]) => {
    if (!w) return; c.width = w * 2; c.height = h * 2; g.scale(2, 2); const forma = y => g.roundRect(0, y, w, h, [12, 34, 12, 12]), l = (w * sx + h * sy) / 2, s = g.createLinearGradient(w / 2 - sx * l, h / 2 - sy * l, w / 2 + sx * l, h / 2 + sy * l); s.addColorStop(0, '#3355ec'); s.addColorStop(.55, '#1c3fd6'); s.addColorStop(1, '#1531ab');
    g.beginPath(); forma(0); g.clip(); g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (const [y, col] of [[-3, 'rgba(0,0,0,.25)'], [2, 'rgba(255,255,255,.28)']]) { g.beginPath(); g.rect(-9, -9, w + 18, h + 18); forma(y); g.fillStyle = col; g.fill('evenodd'); }
    el.classList.add('dipinto');
  }).observe(el);
}
const PIENO = 1440 * 1024, flo = $('#floppy'), gira = flo.parentElement; corpo(flo); gira.prepend(ombra('om-d', 630, 640, 110, 110, 410, 431, 12, 60, 'rgba(60,40,0,.75)')); vol.prepend(ombra('om-v', 330, 382, 78, 88, 174, 226, 5, 50, 'rgba(0,0,0,.7)')); const dentroDisco = new Map(); let mostrato = 0, tot = 0;
const segna = () => {
  tot = [...dentroDisco.values()].reduce((a, b) => a + b, 0); $('#pieno').style.transform = `scaleX(${tot / PIENO})`;
  const n = dentroDisco.size; $('#esito').textContent = n ? `· ${n === 1 ? 'un file' : n + ' file'}` : '';
};
$$('#scelte button').forEach(b => b.addEventListener('click', () => {
  const n = b.dataset.nome, p = +b.dataset.peso; b.classList.remove('no');
  if (dentroDisco.has(n)) { dentroDisco.delete(n); $(`#contenuto-disco [data-n="${n}"]`)?.remove(); b.setAttribute('aria-pressed', 'false'); }
  else if (tot + p > PIENO) { void b.offsetWidth; b.classList.add('no'); $('#esito').textContent = `· ${n} non ci sta più`; return; }
  else { dentroDisco.set(n, p); const l = document.createElement('li'); l.dataset.n = n; l.append(n); $('#contenuto-disco').append(l); b.setAttribute('aria-pressed', 'true'); flo.classList.add('apre'); clearTimeout(flo._t); flo._t = setTimeout(() => flo.classList.remove('apre'), 700); }
  segna();
}));
const quanto = $('#occupato'); let scritto = -1;
ciclo($('#dischetto'), (_, dt) => { mostrato = mix(mostrato, tot / 1024, 1 - Math.exp(-dt * 7)); const n = Math.round(mostrato); if (n !== scritto) { scritto = n; quanto.textContent = numero(n); } if (!dito) { const r = rett(flo), v = `perspective(1100px) rotateX(${limita(-(punta.sy - r.top - r.height / 2) / 60, -8, 8).toFixed(2)}deg) rotateY(${limita((punta.sx - r.left - r.width / 2) / 60, -9, 9).toFixed(2)}deg)`; if (flo._t !== v) gira.style.transform = flo._t = v; } });
appena(flo, () => $$('#scelte button').slice(0, 5).forEach((b, i) => setTimeout(() => { if (b.getAttribute('aria-pressed') !== 'true') b.click(); }, fermo ? 0 : 350 + i * 420)), '-30%');

// ------------------------------------------------------------------ insetti
const pq = $('#passeggio'), q = tela(pq), tinte = [['#0f7a55', '#6fe0b0'], ['#7a3b0f', '#e8a45c'], ['#1f3f8f', '#7fb0ff'], ['#5b1f6e', '#d08be8'], ['#0f7a55', '#6fe0b0']];
const insetti = tinte.map(([a, b], i) => new Coleottero({ x: q.w * (.1 + i * .2), y: q.h * (i % 2 ? .2 : .8), s: .8 + (i % 3) * .28, tinta: a, chiaro: b }));
ciclo(pq, (_, dt) => { const r = rett(pq); q.x.clearRect(0, 0, q.w, q.h); for (const b of insetti) { b.passo(fermo ? 0 : dt, q.w, q.h, { x: punta.x - r.left, y: punta.y - r.top }); b.disegna(q.x); } });
