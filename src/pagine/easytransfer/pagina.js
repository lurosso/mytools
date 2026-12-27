import { $, $$, ciclo, poi, punta, finestra, limita, mix, tratto, dolce, fermo, appena, rett, misure, numero } from '../js/nucleo.js';

// ------------------------------------------------------------------ il ventaglio di buste
const volo = $('#volo'), rotta = $('#rotta'), TIMBRI = ['#1f56d8', '#e23a3a', '#0b2a5b', '#2a8f6d'];
const roba = [['Vacanze', '214 foto', 'JPG'], ['tesi_finale.pdf', '8,4 MB', 'PDF'], ['compleanno.mp4', '1,2 GB', 'MP4'], ['Musica', '96 brani', 'MP3'], ['progetto.zip', '340 MB', 'ZIP'], ['ricetta nonna.jpg', '2,1 MB', 'JPG'], ['bolletta.pdf', '180 KB', 'PDF'], ['Lavoro', '31 file', 'DOC'], ['concerto.mov', '890 MB', 'MOV']];
/** Una busta vista fuori fuoco: 30 x 20 punti ingranditi dal browser. Costa niente e resta morbida. */
const sfocata = col => { const k = document.createElement('canvas'), W = 36, H = 25; k.width = W; k.height = H; const x = k.getContext('2d'); x.beginPath(); x.roundRect(3, 3, 30, 19, 2); x.clip(); ['#e23a3a', '#fff', '#1f56d8', '#fff'].forEach((c, j) => { for (let q = -2; q < 7; q++) { x.fillStyle = c; x.beginPath(); const a = q * 12 + j * 3; x.moveTo(a, 0); x.lineTo(a + 3, 0); x.lineTo(a - 9, H); x.lineTo(a - 12, H); x.fill(); } }); x.fillStyle = '#fdfefe'; x.fillRect(5, 5, 26, 15); x.fillStyle = col; x.fillRect(25, 6, 5, 6); x.fillStyle = 'rgba(11,42,91,.55)'; x.fillRect(7, 15, 12, 2); return k; };
/** L'ombra di una busta, sfocata una volta sola: rifarla a ogni movimento in Firefox costa metà dei fotogrammi. */
const ombra = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.className = 'om'; c.width = 95; c.height = 73; x.shadowColor = 'rgba(11,42,91,.5)'; x.shadowBlur = 10; x.shadowOffsetX = 900; x.beginPath(); x.roundRect(21 - 900, 21, 52.5, 31, 1.5); x.fill(); return c; };
/** La busta dipinta una volta sola: strisce, carta, timbro, francobollo e testo diventano un'immagine che si sposta. In Firefox muoverne nove così costa la metà. */
function dipingi(b) {
  const W = b.offsetWidth, H = b.offsetHeight; if (!W) return; const c = b._p ??= document.createElement('canvas'), x = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1) * 1.1, p = $('div', b), fr = $('.fr', b), svg = $('svg', b), a = -52 * Math.PI / 180, l = Math.abs(W * Math.sin(a)) + Math.abs(H * Math.cos(a));
  c.className = 'pelle'; c.width = W * d; c.height = H * d; x.scale(d, d);
  x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 7); x.clip(); x.translate(W / 2, H / 2); x.rotate(Math.atan2(-Math.cos(a), Math.sin(a))); for (let k = 0; k * 16 < l; k++) { x.fillStyle = ['#e23a3a', '#fff', '#1f56d8', '#fff'][k % 4]; x.fillRect(k * 16 - l / 2, -W, 17, W * 2); } x.restore();
  x.translate(p.offsetLeft, p.offsetTop); x.fillStyle = '#fdfefe'; x.beginPath(); x.roundRect(0, 0, p.offsetWidth, p.offsetHeight, 2); x.fill();
  if (getComputedStyle(svg).display !== 'none') { x.save(); x.translate(p.offsetWidth - 142, 14); x.globalAlpha = .6; x.strokeStyle = '#0b2a5b'; x.lineWidth = 2.4; for (const r of [25, 19]) { x.beginPath(); x.arc(30, 30, r, 0, 7); x.stroke(); } x.stroke(new Path2D($('path', svg).getAttribute('d'))); x.restore(); }
  const scrivi = (e, al) => { const s = getComputedStyle(e); x.font = s.font; x.fillStyle = s.color; x.textAlign = al; const w = e.clientWidth, m = x.measureText('x'); let t = e.textContent; if (al === 'left' && x.measureText(t).width > w + .5) { while (t && x.measureText(t + '…').width > w) t = t.slice(0, -1); t += '…'; } x.fillText(t, e.offsetLeft + (al === 'left' ? 0 : e.offsetWidth / 2), e.offsetTop + (e.offsetHeight + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); };
  const X = fr.offsetLeft, Y = fr.offsetTop, L = fr.offsetWidth, A = fr.offsetHeight; x.fillStyle = getComputedStyle(fr).backgroundColor; x.fillRect(X, Y, L, A); x.fillStyle = '#fdfefe'; x.beginPath(); // i dentelli: tondi di 3 punti lungo il bordo, come outline: 3px dotted
  const lato = (x0, y0, x1, y1) => { const q = Math.hypot(x1 - x0, y1 - y0), n = Math.round(q / 6); for (let i = 0; i < n; i++) { const u = x0 + (x1 - x0) * i / n, v = y0 + (y1 - y0) * i / n; x.moveTo(u + 1.5, v); x.arc(u, v, 1.5, 0, 7); } }, x0 = X + .5, y0 = Y + .5, x1 = X + L - .5, y1 = Y + A - .5; lato(x0, y0, x1, y0); lato(x1, y0, x1, y1); lato(x1, y1, x0, y1); lato(x0, y1, x0, y0); x.fill();
  scrivi(fr, 'center'); scrivi($('b', b), 'left'); scrivi($('small', b), 'left'); if (!c.isConnected) b.append(c); b.classList.add('dipinta');
}
const pelli = new ResizeObserver(l => l.forEach(v => document.fonts.ready.then(() => poi(() => dipingi(v.target)))));
const crea = ([n, p, e], i) => { const b = document.createElement('div'); b.className = 'busta'; b.style.setProperty('--c', TIMBRI[i % 4]); b.innerHTML = '<div><svg viewBox="0 0 104 60" fill="none" stroke="#0b2a5b" stroke-width="2.4"><circle cx="30" cy="30" r="25"/><circle cx="30" cy="30" r="19"/><path d="M50 14q7-6 14 0t14 0 14 0M54 26q7-6 14 0t14 0 14 0M54 38q7-6 14 0t14 0 14 0"/></svg><span class="fr"></span><b></b><small></small></div>'; $('.fr', b).textContent = e; $('b', b).textContent = n; $('small', b).textContent = p; b.append(sfocata(TIMBRI[i % 4]), ombra()); rotta.append(b); pelli.observe(b); return b; };
const buste = roba.map((x, i) => ({ el: crea(x, i) })), mv = misure(volo); let mb = misure(buste[0].el), fase = 0, vel = 0, spinta = 0, sc = null;
ciclo(volo, (t, dt) => {
  const w = mv.w, h = mv.h, n = buste.length, bw = mb.w, bh = mb.h, stretto = w < 800, sy = -rett(volo).top, d = sc === null ? 0 : sy - sc; sc = sy; spinta *= Math.exp(-dt * 1.6); vel = mix(vel, (fermo ? 0 : .34) + spinta + d * .012, 1 - Math.exp(-dt * 5)); fase += vel * dt;
  buste.forEach(({ el }, i) => {
    const k = ((i + fase + n / 2) % n + n) % n - n / 2, g = Math.abs(k), a = dolce(tratto(1.5, 3.7, g)), s = (stretto ? .62 : .82) + a * 1.5, x = w * (.5 + k * .137 + (stretto ? Math.max(0, k + .15) * .1 : 0)) + Math.sign(k) * a * w * .05, y = h * (stretto ? .55 : .52) + k * h * .118 + Math.sign(k) * a * h * .04;
    el.style.transform = `translate(${(x - bw / 2 + (punta.sx / finestra.w - .5) * -22 * (1 + a)).toFixed(1)}px,${(y - bh / 2).toFixed(1)}px) rotate(${(k * -15 + 6 + Math.sin(t * .9 + i) * 1.4).toFixed(2)}deg) scale(${s.toFixed(3)})`;
    const f = tratto(.04, .5, a).toFixed(3), z = Math.round(10 + a * 10), o = limita((n / 2 - g) * 3).toFixed(3); if (el._f !== f) { el._f = f; el.classList.toggle('via', f > .98); (el._s ??= $('canvas', el)).style.opacity = f; } if (el._z !== z) el.style.zIndex = el._z = z; if (el._o !== o) el.style.opacity = el._o = o;
  });
});
const peso = b => b > 1e9 ? `${numero(b / 1073741824, { max: 1 })} GB` : b > 1e6 ? `${numero(b / 1048576, { max: 1 })} MB` : `${numero(Math.max(1, Math.round(b / 1024)))} KB`;
const spedisci = f => { f = [...f].slice(0, 6); if (!f.length) return; f.forEach((q, i) => { const n = buste.length, p = Math.round(((-1.2 - i - fase) % n + n) % n), e = crea([q.name, peso(q.size), (q.name.split('.').pop() || 'FILE').slice(0, 4).toUpperCase()], i + 1); buste[p].el.remove(); buste[p].el = e; }); mb = misure(buste[0].el); spinta = 3.2; $('#ricevuta').textContent = f.length === 1 ? `${f[0].name} è in volo. È una prova: non lascia questa pagina.` : `${f.length} file in volo. È una prova: non lasciano questa pagina.`; };
$('#mio').addEventListener('change', e => spedisci(e.target.files));
volo.addEventListener('dragover', e => { e.preventDefault(); volo.classList.add('sopra-file'); }); volo.addEventListener('dragleave', () => volo.classList.remove('sopra-file')); volo.addEventListener('drop', e => { e.preventDefault(); volo.classList.remove('sopra-file'); spedisci(e.dataTransfer.files); });

// ------------------------------------------------------------------ i codici
const A = $('[data-d=a]'), B = $('[data-d=b]'), timbro = $('#timbro'), intruso = $('#intruso'); let male = false, giro = 0;
for (const d of [A, B]) d.innerHTML = '<span>0</span>'.repeat(6);
const c1 = () => Math.floor(Math.random() * 10);
async function gira() {
  const io = ++giro, cod = Array.from({ length: 6 }, c1), altro = male ? cod.map((c, i) => (i % 2 ? (c + 1 + Math.floor(Math.random() * 8)) % 10 : c)) : cod; timbro.className = 'timbro'; timbro.textContent = '';
  $$('span', A).concat($$('span', B)).forEach(s => { s.className = 'gira'; }); const f = setInterval(() => $$('.cifre-v .gira').forEach(s => { s.textContent = c1(); }), 60);
  for (let i = 0; i < 6; i++) { await new Promise(r => setTimeout(r, fermo ? 0 : 210)); if (io !== giro) { clearInterval(f); return; } for (const [d, c] of [[A, cod], [B, altro]]) { const s = d.children[i]; s.className = ''; s.textContent = c[i]; } } clearInterval(f);
  await new Promise(r => setTimeout(r, fermo ? 0 : 260)); if (io !== giro) return; if (male) altro.forEach((c, i) => { if (c !== cod[i]) { A.children[i].className = 'no'; B.children[i].className = 'no'; } });
  timbro.textContent = male ? 'Diverso:\nannulla' : 'Uguale:\nconferma'; timbro.className = `timbro giu${male ? ' male' : ''}`; intruso.textContent = male ? 'Riprova senza intruso' : 'Prova con un intruso';
}
intruso.addEventListener('click', () => { male = !male; gira(); }); appena($('.coppia'), gira, '-25%');
