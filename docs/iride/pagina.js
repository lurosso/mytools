import { $, $$, tela, ciclo, corsa, dentro, limita, mix, tratto, dolce, Molla, fermo, desta, punta, decodifica } from '../js/nucleo.js';

// ------------------------------------------------------------------ il diaframma del logo: sei lame tagliate dalle rette che chiudono un esagono. Si apre davvero, e dietro c'è la stanza
const D = tela($('#diaframma'), { max: 1.6 }), LAME = ['#5e5ce6', '#0a84ff', '#32ade6', '#30d1bc', '#32ade6', '#0a84ff'], NOTTE = '#0b0e1c', T6 = Math.PI / 3, TG = Math.tan(Math.PI / 6);
const ap = new Molla(0, 52, 8.5), zoom = new Molla(1, 70, 15), luce = new Molla(0, 90, 16), mx = new Molla(0, 46, 12), my = new Molla(0, 46, 12); let nitida = true, foto = null, bassa = null, grande = null, chiesta = false, firma = ''; ap.a = .7;
decodifica(new URL('stanza.webp', import.meta.url).href).then(im => { foto = im; bassa = document.createElement('canvas'); bassa.width = 256; bassa.height = 144; bassa.getContext('2d').drawImage(foto, 0, 0, 256, 144); firma = ''; desta(); }).catch(() => {});
D.misura = () => { firma = ''; };
/** La foto grande serve solo a chi ingrandisce: si prepara quando ci si avvicina al cursore dello zoom, e fino ad allora si usa quella piccola. */
const daVicino = () => { if (chiesta) return; chiesta = true; decodifica(new URL('stanza-grande.webp', import.meta.url).href).then(im => { const c = document.createElement('canvas'); c.width = c.height = 1; c.getContext('2d').drawImage(im, 0, 0, 1, 1); grande = im; firma = ''; desta(); }).catch(() => {}); };
/** La stanza vista attraverso il foro: un quadrato della foto, più piccolo quanto più si ingrandisce, che segue il puntatore. */
function stanza(x, cx, cy, R, z, l, u, v) {
  const o = !nitida ? bassa : z > 1.6 && grande || foto, W = o.width, A = o.height, lato = A / (1.04 * z), vic = tratto(1, 4, z), sx = (W - lato) * limita(mix(.36, .309, vic) + u * mix(.09, .5, vic)), sy = (A - lato) * limita(mix(.5, .68, vic) + v * .5); // da vicino si va sul gatto
  x.drawImage(o, sx, sy, lato, lato, cx - R, cy - R, R * 2, R * 2);
  if (l < .01) return;
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, R * .9); g.addColorStop(0, `rgba(255,250,225,${.62 * l})`); g.addColorStop(1, 'rgba(255,240,200,0)');
  x.globalCompositeOperation = 'overlay'; x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.fillRect(cx - R, cy - R, R * 2, R * 2); x.globalCompositeOperation = 'source-over';
}
ciclo(D.c, (_, dt) => {
  const q = dentro(D.c), giu = fermo ? 0 : 1; const segue = q.sopra && punta.quando > 0; mx.a = segue ? q.nx * giu : 0; my.a = segue ? q.ny * giu : 0;
  const a = Math.max(0, ap.passo(dt)), z = zoom.passo(dt), l = limita(luce.passo(dt)), u = mx.passo(dt), v = my.passo(dt), nuova = [a, z, l, u, v].map(n => n.toFixed(3)).join() + nitida;
  if (nuova === firma) return; // ferma non costa niente
  firma = nuova;
  const { x, w, h } = D, cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 1, d = a * R, rot = (a - .366) * 1.7, H = Math.sqrt(Math.max(0, R * R - d * d));
  x.clearRect(0, 0, w, h); x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.fillStyle = NOTTE; x.fillRect(0, 0, w, h);
  if (bassa && a > .01) stanza(x, cx, cy, R, z, l, u, v);
  const rette = LAME.map((_, i) => { const t = i * T6 + rot, n = Math.cos(t), m = Math.sin(t), k = t + Math.atan2(H, d); return { k, v: [cx + d * n + d * TG * m, cy + d * m - d * TG * n], e: [cx + R * Math.cos(k), cy + R * Math.sin(k)] }; });
  if (a > .01) { // l'ombra delle lame cade sulla stanza
    x.beginPath(); rette.forEach((r, i) => i ? x.lineTo(...r.v) : x.moveTo(...r.v)); x.closePath(); x.lineJoin = 'round';
    for (const [g, o] of [[.11, .16], [.06, .22], [.025, .3]]) { x.lineWidth = R * g; x.strokeStyle = `rgba(6,8,18,${o})`; x.stroke(); }
  }
  rette.forEach((r, i) => { const p = rette[(i + 5) % 6]; x.beginPath(); x.moveTo(...r.v); x.lineTo(...p.e); x.arc(cx, cy, R, p.k, r.k < p.k ? r.k + 2 * Math.PI : r.k); x.closePath(); x.fillStyle = LAME[i]; x.fill(); });
  x.lineWidth = R * .034; x.strokeStyle = NOTTE; rette.forEach((r, i) => { x.beginPath(); x.moveTo(...r.v); x.lineTo(...rette[(i + 5) % 6].e); x.stroke(); }); x.restore();
});
const uso = $('#uso');
uso.addEventListener('click', () => { const s = uso.getAttribute('aria-pressed') !== 'true'; uso.setAttribute('aria-pressed', String(s)); ap.a = s ? .7 : 0; $('b', uso).textContent = s ? 'In uso' : 'Ferma'; $('span', uso).textContent = s ? 'Tocca per chiudere il diaframma' : 'Tocca per aprire il diaframma'; });
$('#torcia').addEventListener('click', e => { const b = e.currentTarget, s = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(s)); luce.a = s ? 1 : 0; });
for (const t of ['pointerenter', 'pointerdown', 'focusin']) $('label.zoom').addEventListener(t, daVicino, { once: true, passive: true });
$('#zoom').addEventListener('input', e => { zoom.a = +e.target.value; daVicino(); $('#volte').textContent = `${zoom.a.toLocaleString('it-IT', { maximumFractionDigits: 1 })}×`; });
$$('.collega div, .qual div').forEach((g, i) => $$('button', g).forEach((b, k) => b.addEventListener('click', () => { $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (i) { nitida = k === 1; firma = ''; } else ap.v -= 2.4; })));

// ------------------------------------------------------------------ si accende solo quando serve
const s = $('#serve'), fin = $('#finestra'), passi = $$('#passi li'), q = tela($('#volto'), { max: 1 }), cavo = $('.cavo i', s), tele = $('.tele', s), stile = (e, k, v) => { const n = '_' + k; if (e[n] !== v) e.style[k] = e[n] = v; };
ciclo(s, t => {
  const p = corsa(s), on = dolce(tratto(.26, .42, p)) * (1 - dolce(tratto(.72, .86, p))), f = on.toFixed(3); stile(cavo, 'opacity', f); if (tele._f !== f) tele.style.setProperty('--f', tele._f = f); stile(fin, 'opacity', f); stile(fin, 'transform', `scale(${(.9 + on * .1).toFixed(4)})`); passi.forEach((l, i) => stile(l, 'opacity', [1 - tratto(.24, .3, p), tratto(.31, .37, p) * (1 - tratto(.68, .74, p)), tratto(.76, .82, p)][i].toFixed(3)));
  if (on < .02) return; const { x, w, h } = q, m = fermo ? 0 : Math.sin(t * .9) * w * .012, y = h + (fermo ? 0 : Math.sin(t * 1.7) * 3), k = h / 320; x.fillStyle = '#31506f'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w * .72, h * .2, 0, w * .72, h * .2, w * .7); g.addColorStop(0, '#ffd9a0'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(11,15,20,.28)'; x.fillRect(w * .08, 0, w * .14, h * .62); x.fillRect(w * .82, h * .3, w * .12, h);
  x.fillStyle = '#5e5ce6'; x.beginPath(); x.moveTo(w / 2 - 170 * k + m, y); x.bezierCurveTo(w / 2 - 150 * k + m, y - 96 * k, w / 2 - 70 * k + m, y - 98 * k, w / 2 + m, y - 98 * k); x.bezierCurveTo(w / 2 + 70 * k + m, y - 98 * k, w / 2 + 150 * k + m, y - 96 * k, w / 2 + 170 * k + m, y); x.fill(); x.fillStyle = '#e8b08d'; x.fillRect(w / 2 - 24 * k + m, y - 140 * k, 48 * k, 56 * k); x.beginPath(); x.ellipse(w / 2 + m * 1.5, y - 178 * k, 54 * k, 66 * k, m * .01, 0, 7); x.fill(); x.fillStyle = '#2a1a14'; x.beginPath(); x.ellipse(w / 2 + m * 1.5, y - 214 * k, 60 * k, 42 * k, 0, Math.PI, 0); x.fill(); x.fillRect(w / 2 - 60 * k + m * 1.5, y - 216 * k, 14 * k, 52 * k); x.fillRect(w / 2 + 46 * k + m * 1.5, y - 216 * k, 14 * k, 52 * k);
  x.fillStyle = '#2a1a14'; const oc = (t % 4) < .12 && !fermo ? .15 : 1; for (const l of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + l * 21 * k + m * 2, y - 180 * k, 5 * k, 6 * k * oc, 0, 0, 7); x.fill(); } x.lineWidth = 4 * k; x.strokeStyle = '#a65a43'; x.lineCap = 'round'; x.beginPath(); x.arc(w / 2 + m * 2, y - 158 * k, 18 * k, .35, Math.PI - .35); x.stroke();
});

// ------------------------------------------------------------------ la sonda nel tubo: quello che si vede è calcolato dalla forma vera del tubo, non è un filmato
const son = $('#sonda'), via = $('#filo'), testa = $('#testa'), an = $('#anello'), spinta = $('#spinta'), detto = $('#trovato'), lente = $('#lente'), V = tela($('#vista'), { max: 1.5 });
const LUNGA = via.getTotalLength(), DA = 176, AN = 474, FINE = 436, ACQUA = [352, 576], RT = 25, pos = new Molla(0, 60, 15), ing = new Molla(1, 80, 16); let vista = '', toccata = false;
via.style.strokeDasharray = `${LUNGA} ${LUNGA}`;
// il percorso si misura una volta sola, un punto ogni quattro
const tubo = Array.from({ length: Math.ceil(LUNGA / 4) + 1 }, (_, i) => { const p = via.getPointAtLength(Math.min(LUNGA, i * 4)); return [p.x, p.y]; });
const su = s => { const k = limita(s / 4, 0, tubo.length - 1.001), i = Math.floor(k), f = k - i; return [mix(tubo[i][0], tubo[i + 1][0], f), mix(tubo[i][1], tubo[i + 1][1], f)]; };
{ const [p, q] = su(AN); an.setAttribute('transform', `translate(${p.toFixed(1)} ${(q + 12).toFixed(1)})`); }
V.misura = () => { vista = ''; };
ciclo(son, (_, dt) => {
  const p = limita(pos.passo(dt)), g = Math.max(1, ing.passo(dt)), chi = p.toFixed(4) + g.toFixed(3); if (chi === vista) return;
  vista = chi;
  const s = mix(DA, FINE, p), [x0, y0] = su(s), [x1, y1] = su(s + 5), m = Math.hypot(x1 - x0, y1 - y0) || 1, fx = (x1 - x0) / m, fy = (y1 - y0) / m;
  via.style.strokeDashoffset = (LUNGA - s).toFixed(1); testa.setAttribute('transform', `translate(${x0.toFixed(1)} ${y0.toFixed(1)})`);
  // la telecamera sta nella punta: ogni tratto del tubo si proietta secondo la distanza e la curva
  const { x, w, h } = V, F = h * .8, vede = k => { const [a, b] = su(k), dx = a - x0, dy = b - y0, z = dx * fx + dy * fy; return z > 1.5 ? [w / 2 - (dy * fx - dx * fy) / z * F, h / 2, RT / z * F, z] : null; };
  const o = vede(AN), k = 1 - 1 / g, cx = mix(w / 2, o ? o[0] : w / 2, k), cy = mix(h / 2, o ? o[1] + o[2] * .5 : h / 2, k);
  x.save(); x.fillStyle = '#9fd0c4'; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2); x.scale(g, g); x.translate(-cx, -cy);
  // dal tratto più vicino al più lontano: ognuno è più piccolo e più buio di quello prima
  for (let q = Math.ceil(s / 9) * 9, n = 0; n < 30; q += 9, n++) {
    const a = vede(q); if (!a) { if (n > 2) break; continue; }
    const [px, py, r, z] = a, chiaro = Math.pow(limita(1 - z / 165), 1.6) * ((q / 9) % 2 ? .84 : 1), tinta = q > ACQUA[0] && q < ACQUA[1] ? [58, 158, 208] : [159, 208, 196];
    x.fillStyle = `rgb(${tinta.map((c, i) => Math.round(mix([2, 21, 18][i], c, chiaro))).join()})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
  }
  if (o) {
    const [px, py, r, z] = o, k = r * .44, by = py + r * .56, vivo = limita(1.3 - z / 120);
    if (vivo > 0) { x.globalAlpha = vivo; x.lineWidth = k * .24; x.strokeStyle = '#ffc53d'; x.beginPath(); x.ellipse(px, by, k * .82, k * .46, 0, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(px, by - k * 1.14); x.lineTo(px + k * .34, by - k * .76); x.lineTo(px, by - k * .4); x.lineTo(px - k * .34, by - k * .76); x.fill(); }
  }
  x.restore();
  const t = p < .42 ? 'Per ora si vede solo il tubo.' : p < .74 ? 'Qui c’è acqua, e il tubo gira.' : p < .95 ? 'Là in fondo luccica qualcosa.' : 'Eccolo: l’anello era nel sifone.'; if (detto.textContent !== t) detto.textContent = t; son.classList.toggle('preso', p >= .95);
});
spinta.addEventListener('input', () => { toccata = true; pos.a = spinta.value / 100; });
lente.addEventListener('click', () => { ing.a = ing.a >= 8 ? 1 : ing.a * 2; $('b', lente).textContent = `${ing.a}×`; });
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!toccata) { spinta.value = 46; pos.a = .46; desta(); } } }, { threshold: .45 }).observe(son);

$('#stringi').addEventListener('click', e => { const s = $('#fin2').classList.toggle('stretta'); e.currentTarget.textContent = s ? 'Allarga la finestra' : 'Stringi la finestra'; });
