import { $, $$, tela, ciclo, punta, limita, mix, dolce, fermo, caso, rett, misure } from '../js/nucleo.js';

// ------------------------------------------------------------------ la rete e il server biscotto
const rete = $('#rete'), q = tela($('#maglia')), r = caso(31), nomi = ['Marta', 'Leo', 'Nina', 'Ugo', 'Ada', 'Teo', 'Iris'];
const nodi = nomi.map((n, i) => ({ n, a: i / 7 * 6.283 + .35, x: 0, y: 0, vx: 0, vy: 0, parla: 0 })), posta = []; let morsi = 0, rotto = 0, briciole = [], pronto = false, dipinto = ''; const biscotto = document.createElement('canvas'); // si ridipinge solo quando cambia una spia o un morso
const btn = $('#morso');
const morso = [[.78, -.62, .34], [-.82, -.40, .36], [.62, .74, .40], [-.55, .78, .42], [0, -.2, .75]];
const sotto = misure($('.rete .sotto')), fascia = () => (q.w < 820 ? [q.h * .22, q.h - sotto.h - 110] : [q.h * .24, q.h * .84]);
const centro = () => { const [a, b] = fascia(); return [q.w / 2, (a + b) / 2]; };
const raggio = () => Math.min(q.w * .15, q.h * .19, 150);
btn.addEventListener('click', () => {
  const R = raggio(), [cx, cy] = centro();
  if (morsi >= 5) { morsi = 0; btn.textContent = 'Mordi il server'; return; }
  const [mx, my, mr] = morso[morsi++];
  for (let i = 0; i < 34; i++) briciole.push({ x: cx + mx * R + (r() - .5) * mr * R * 2, y: cy + my * R + (r() - .5) * mr * R * 2, vx: (r() - .5) * 420 + mx * 200, vy: -r() * 380 - 40, s: 3 + r() * 13, a: r() * 6, va: (r() - .5) * 12, c: r() > .82 ? '#4a2415' : r() > .5 ? '#f6dfb4' : '#e3c08a', g: 4 + Math.floor(r() * 3) });
  btn.textContent = ['', 'Ancora', 'Ancora un morso', 'Quasi finito', 'L’ultimo', 'Rimetti il server'][morsi];
});
ciclo(rete, (t, dt) => {
  const { x, w, h } = q, [cx, cy] = centro(), R = raggio(), via = morsi >= 5; rotto = mix(rotto, via ? 1 : 0, 1 - Math.exp(-dt * 3.4)); x.clearRect(0, 0, w, h);
  const RX = Math.min(w * .40, 620), RY = (fascia()[1] - fascia()[0]) / 2 - 14, px = punta.sx, py = punta.sy - rett(rete).top;
  for (const n of nodi) {
    const tx = cx + Math.cos(n.a + t * .05) * RX, ty = cy + Math.sin(n.a + t * .05) * RY, dx = n.x - px, dy = n.y - py, d = Math.hypot(dx, dy) || 1, f = d < 130 ? (130 - d) * 14 : 0;
    if (!pronto) { n.x = tx; n.y = ty; } n.vx += ((tx - n.x) * 26 + dx / d * f - n.vx * 6) * dt; n.vy += ((ty - n.y) * 26 + dy / d * f - n.vy * 6) * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.parla = Math.max(0, n.parla - dt);
  } pronto = true;
  x.lineCap = 'round';
  // con il server ogni filo passa dal centro; senza, i dispositivi si parlano direttamente
  if (rotto < .99) for (const n of nodi) { x.beginPath(); x.moveTo(n.x, n.y); x.lineTo(mix(cx, n.x, rotto), mix(cy, n.y, rotto)); x.lineWidth = 3; x.strokeStyle = `rgba(255,255,255,${.75 * (1 - rotto)})`; x.stroke(); }
  if (rotto > .01) nodi.forEach((a, i) => nodi.forEach((b, j) => { if (j <= i) return; const k = dolce(limita(rotto * 1.6 - ((i * 5 + j * 3) % 7) * .09)); if (!k) return; const mx = (a.x + b.x) / 2 + (b.y - a.y) * .08, my = (a.y + b.y) / 2 - (b.x - a.x) * .08; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo(mix(a.x, mx, k), mix(a.y, my, k), mix(a.x, b.x, k), mix(a.y, b.y, k)); x.lineWidth = 2.4; x.strokeStyle = `rgba(246,223,180,${.62 * k})`; x.stroke(); }));
  if (!fermo && posta.length < 9 && r() < dt * 3.2) { const a = Math.floor(r() * 7); let b = Math.floor(r() * 7); if (b === a) b = (b + 1) % 7; posta.push({ a, b, k: 0, v: via ? .95 : .5 }); nodi[a].parla = .7; }
  for (let i = posta.length - 1; i >= 0; i--) {
    const m = posta[i]; m.k += m.v * dt; if (m.k >= 1) { nodi[m.b].parla = .7; posta.splice(i, 1); continue; } const a = nodi[m.a], b = nodi[m.b], k = dolce(m.k); let mx, my;
    if (rotto < .5) { const s = k * 2; [mx, my] = s < 1 ? [mix(a.x, cx, s), mix(a.y, cy, s)] : [mix(cx, b.x, s - 1), mix(cy, b.y, s - 1)]; } else { const ax = (a.x + b.x) / 2 + (b.y - a.y) * .08, ay = (a.y + b.y) / 2 - (b.x - a.x) * .08, u = 1 - k; mx = u * u * a.x + 2 * u * k * ax + k * k * b.x; my = u * u * a.y + 2 * u * k * ay + k * k * b.y; }
    x.save(); x.translate(mx, my); x.beginPath(); x.roundRect(-19, -13, 38, 26, 11); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.moveTo(-9, 11); x.lineTo(-14, 21); x.lineTo(0, 12); x.fill(); x.fillStyle = '#2b3fe0'; for (const o of [-8, 0, 8]) { x.beginPath(); x.arc(o, 0, 2.7, 0, 7); x.fill(); } x.restore();
  }
  if (!via) { // il server è un biscotto: i morsi lo consumano
    const L = Math.ceil(R * 2.6), s = biscotto, y = s.getContext('2d'); let spie = 0; for (let i = 0; i < 9; i++) if (Math.sin(t * (5 + i % 3) + Math.floor(i / 3) * 2) > 0) spie |= 1 << i;
    const firma = `${L} ${morsi} ${spie}`; if (firma !== dipinto) { dipinto = firma; if (s.width !== L) s.width = s.height = L; y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, L, L); y.translate(L / 2, L / 2);
    y.beginPath(); y.roundRect(-R, -R * .92, R * 2, R * 1.84, R * .24); y.fillStyle = '#f6dfb4'; y.fill(); y.lineWidth = R * .07; y.strokeStyle = '#dcb67c'; y.stroke();
    for (let i = 0; i < 3; i++) { y.beginPath(); y.roundRect(-R * .8, -R * .72 + i * R * .5, R * 1.6, R * .38, R * .1); y.fillStyle = '#ecce98'; y.fill(); for (let k = 0; k < 3; k++) { y.beginPath(); y.arc(-R * .62 + k * R * .2, -R * .53 + i * R * .5, R * .055, 0, 7); y.fillStyle = spie >> (i * 3 + k) & 1 ? '#4a2415' : '#a86a3a'; y.fill(); } y.fillStyle = '#4a2415'; for (let k = 0; k < 4; k++) { y.beginPath(); y.arc(R * (.06 + k * .19), -R * .53 + i * R * .5 + (k % 2 ? 4 : -4), R * .052, 0, 7); y.fill(); } }
    y.globalCompositeOperation = 'destination-out'; for (const [mx, my, mr] of morso.slice(0, morsi)) for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; y.beginPath(); y.arc(mx * R + Math.cos(a) * mr * R * .62, my * R + Math.sin(a) * mr * R * .62, mr * R * .52, 0, 7); y.fill(); } }
    x.save(); x.translate(cx, cy); x.rotate(Math.sin(t * .8) * .025); x.drawImage(s, -L / 2, -L / 2); x.restore();
  }
  briciole = briciole.filter(b => { b.vy += 1150 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); for (let k = 0; k < b.g; k++) x.lineTo(Math.cos(k / b.g * 6.283) * b.s, Math.sin(k / b.g * 6.283) * b.s * .8); x.fillStyle = b.c; x.fill(); x.restore(); return b.y < h + 30; });
  const S = limita(w / 1300, .62, 1); for (const n of nodi) { const R2 = 37 * S; if (n.parla) { x.beginPath(); x.arc(n.x, n.y, R2 + 7 + n.parla * 6, 0, 7); x.lineWidth = 4; x.strokeStyle = `rgba(255,255,255,${n.parla})`; x.stroke(); } x.beginPath(); x.arc(n.x, n.y, R2, 0, 7); x.fillStyle = '#f6dfb4'; x.fill(); x.fillStyle = '#3a1c10'; x.font = `900 ${31 * S}px biscord`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n.n[0], n.x, n.y + 2); x.font = `700 ${15.5 * S}px Manrope`; x.fillStyle = '#fff'; x.fillText(n.n, n.x, n.y + R2 + 17); }
});

// ------------------------------------------------------------------ cifratura vera, nel browser
const chiaro = $('#chiaro'), leg = $('#leggibile'), ill = $('#illeggibile'), conf = $('#confronto'), taglio = $('#taglio'); let chiave;
const cifra = async () => {
  leg.textContent = chiaro.value || '…';
  if (!crypto.subtle) { ill.textContent = [...chiaro.value].map(() => String.fromCharCode(33 + Math.random() * 90)).join(''); return; }
  chiave ??= await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']); const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chiave, new TextEncoder().encode(chiaro.value))); ill.textContent = btoa(String.fromCharCode(...iv, ...d));
};
chiaro.addEventListener('input', cifra); cifra(); const metti = () => conf.style.setProperty('--t', `${taglio.value}%`); taglio.addEventListener('input', metti); metti();

// ------------------------------------------------------------------ nastri: seguono lo scorrimento
const nastri = $$('#nastri p').map(p => { const t = p.textContent; p.textContent = t + t + t; p.setAttribute('aria-label', t); return { p, v: +p.dataset.v, x: 0, m: misure(p) }; }); let sc = null, resto = 0; const fascione = $('#nastri');
ciclo(fascione, (_, dt) => { const y = -rett(fascione).top, d = (resto += sc === null ? 0 : y - sc) * (1 - Math.exp(-dt * 15)); resto -= d; sc = y; for (const n of nastri) { const L = n.m.w / 3; n.x -= n.v * ((fermo ? 0 : 46 * dt) + d * .55); n.p.style.transform = `translateX(${(-(((-n.x % L) + L) % L)).toFixed(1)}px)`; } }, () => { sc = null; resto = 0; });
