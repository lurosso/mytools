import { $, $$, vetro, tela, ciclo, limita, mix, tratto, Molla, fermo, dito, audio, numero } from '../js/nucleo.js';
import { campo } from './campo.js';

// ------------------------------------------------------------------ i colori: prima i bianchi, poi la ruota
const lineare = v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
const hsv = (h, s, v) => [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); });
const colore = t => { if (t < .2) return [.81, 1, 1].map((_, i) => mix([.80, .90, 1][i], [1, .81, .55][i], t / .2)); const u = (t - .2) / .8; return hsv((35 - 320 * u + 720) % 360, mix(.45, .9, tratto(0, .1, u)), 1); };
const css = c => `rgb(${c.map(k => Math.round(k * 255)).join(' ')})`;

// ------------------------------------------------------------------ quattro lettere, quattro lampade
const muro = $('#muro'), PESO = 560, T = 'Lume', luci = [[.24, .92], [.272, .86], [.735, .86], [.372, .8]].map(([t, b]) => ({ t, b, on: true, v: 0, da: 0 }));
const v = vetro($('#neon'), `
uniform sampler2D uM, uL; uniform vec2 uG; uniform vec4 uV; uniform vec3 uC0, uC1, uC2, uC3, uX;
vec4 liscio(vec2 p){ vec2 x=p*uG-.5, i=floor(x), f=x-i, e=1.-f; vec2 a=e*e*e/6., b=2./3.-f*f*(1.-f*.5), c=2./3.-e*e*(.5+f*.5), d=f*f*f/6.; vec2 g=a+b, h=c+d, q=(i+b/g-.5)/uG, r=(i+d/h+1.5)/uG;
  return g.y*(g.x*texture(uL,q)+h.x*texture(uL,vec2(r.x,q.y)))+h.y*(g.x*texture(uL,vec2(q.x,r.y))+h.x*texture(uL,r)); }
vec3 nd(vec2 x){ vec2 i=floor(x), f=x-i, u=f*f*(3.-2.*f), w=6.*f*(1.-f); float a=h2(i), b=h2(i+vec2(1,0)), c=h2(i+vec2(0,1)), d=h2(i+vec2(1,1)), k=a-b-c+d; return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y, w*(vec2(b-a,c-a)+k*u.yx)); }
void main(){
  vec2 p=gl_FragCoord.xy/R.y; float asp=R.x/R.y;
  // intonaco dato a frattazzo: larghe spatolate, graffi e grana. Il rilievo sposta il punto da cui si legge la luce
  mat2 A=mat2(4.2,0.,0.,13.)*rot(.46), B=mat2(9.,0.,0.,31.)*rot(-.62); vec3 a=nd(A*p+3.), b=nd(B*p+11.), k=nd(p*88.), s=nd(p*230.);
  vec2 g=a.yz*A*.0021+b.yz*B*.00062+k.yz*88.*.000115+s.yz*230.*.00003;
  vec4 E=liscio(uv+vec2(g.x/asp,g.y)); E*=E; E*=E; E*=uV;
  vec3 L=uC0*E.x+uC1*E.y+uC2*E.z+uC3*E.w;
  vec3 c=vec3(.60,.70,.69)*(.86+.2*a.x+.1*(k.x-.5))*(L*8.2+vec3(.010,.0235,.028)*(.75+.5*uv.y));
  // il tubo: vetro opalino quando è spento, bianco al centro quando è acceso
  vec3 m=texture(uM,uv).rgb; vec4 q=vec4(step(uv.x,uX.x),step(uX.x,uv.x)*step(uv.x,uX.y),step(uX.y,uv.x)*step(uv.x,uX.z),step(uX.z,uv.x));
  vec3 col=uC0*q.x+uC1*q.y+uC2*q.z+uC3*q.w; float lev=dot(q,uV), w=smoothstep(.34,.96,m.g);
  vec2 e=vec2(.0024/asp,.0024); float lato=texture(uM,uv+vec2(-e.x,e.y)).g-m.g;
  vec3 spento=vec3(.036,.052,.056)+L*1.7*(.5+.5*w)+vec3(.30,.34,.33)*smoothstep(.02,.16,-lato)*.24, acceso=mix(col*1.5,vec3(1.),w*.86)*(.22+2.9*lev);
  c=mix(c,mix(spento,acceso,smoothstep(0.,.10,lev)),m.r); c+=col*lev*m.b*.62*(1.-m.r);
  c=1.-exp(-c*1.45); c=pow(c,vec3(1./2.2)); c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)/150.; o=vec4(c,1.);
}`, { max: 1.5 });
if (!v) { const h = $('h1'); h.className = 'piano'; }

/** Calcola una volta sola quanta luce ogni lettera manda su ogni punto del muro (somma delle sorgenti lungo il tubo). */
let geo = null, turno = 0, operaio = null;
/** Il conto della luce va in un filo a parte; dove non si può, si fa qui. */
const luce = dati => new Promise(si => {
  const n = ++turno, qui = () => si(campo(dati)); try { operaio ??= new Worker(new URL('campo.js', import.meta.url), { type: 'module' }); } catch { qui(); return; }
  const m = e => { if (e.data.n === n) { operaio.removeEventListener('message', m); si(e.data.o); } }; operaio.addEventListener('message', m); operaio.onerror = () => { operaio = null; qui(); }; operaio.postMessage({ ...dati, n });
});
async function prepara() {
  if (!v || !v.w) return; const { w, h } = v, stretto = w < 860, mis = document.createElement('canvas').getContext('2d'); mis.font = `${PESO} 100px "lume"`; const larg = stretto ? w * .84 : Math.min(w * .76, h * 1.28), S = 100 * larg / mis.measureText(T).width; mis.font = `${PESO} ${S}px "lume"`;
  const x0 = (w - larg) / 2, y0 = stretto ? h * .345 : h * .565, xs = [...T].map((_, i) => x0 + mis.measureText(T.slice(0, i)).width), bordi = [1, 2, 3].map(i => xs[i] / w);
  const k = Math.min(v.d, 2048 / w), M = document.createElement('canvas'); M.width = Math.round(w * k); M.height = Math.round(h * k); const x = M.getContext('2d', { alpha: false, willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, M.width, M.height); x.globalCompositeOperation = 'lighter'; x.font = `${PESO} ${S * k}px "lume"`; x.textBaseline = 'alphabetic';
  x.fillStyle = '#f00'; x.fillText(T, x0 * k, y0 * k); const alone = (c, b, z) => { const t = document.createElement('canvas'), y = t.getContext('2d'), q = k * z; t.width = Math.round(M.width * z); t.height = Math.round(M.height * z); y.font = `${PESO} ${S * q}px "lume"`; y.textBaseline = 'alphabetic'; y.shadowColor = c; y.shadowBlur = b * q; y.shadowOffsetX = 9999; y.fillText(T, x0 * q - 9999, y0 * q); x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, M.width, M.height); }; alone('#0f0', S * .05, .5); alone('#00f', S * .17, .2);
  const GW = stretto ? 76 : 150, GH = Math.round(GW * h / w), P = document.createElement('canvas'); P.width = GW; P.height = GH; const p = P.getContext('2d', { willReadFrequently: true }), f = GW / w; p.font = `${PESO} ${S * f}px "lume"`; p.fillStyle = '#fff';
  const sorgenti = [], vicino = .058 * S / h, lontano = .44 * S / h;
  for (let l = 0; l < 4; l++) {
    p.clearRect(0, 0, GW, GH); p.fillText(T[l], xs[l] * f, y0 * f); const d = p.getImageData(0, 0, GW, GH).data, em = []; for (let i = 0; i < GW * GH; i++) { const a = d[i * 4 + 3]; if (a > 40) em.push((i % GW) / GH, Math.floor(i / GW) / GH, a / 255); } sorgenti.push(em);
  }
  const o = await luce({ GW, GH, sorgenti, vicino, lontano }); if (!o) return; v.immagine('uM', M); v.immagine('uL', new ImageData(o, GW, GH)); scritto = '';
  geo = { xs: [...xs, x0 + larg], y: y0, S, G: [GW, GH], X: bordi };
}
let scritto = '';
if (v) { let attesa, carattere = false; v.misura = () => { if (!carattere) return; clearTimeout(attesa); attesa = setTimeout(prepara, geo ? 140 : 0); }; document.fonts.load(`${PESO} 100px "lume"`).then(async () => { carattere = true; await prepara(); const o = performance.now() / 1000; luci.forEach((l, i) => { l.da = o + .3 + i * .26; }); }); }

// come parte un tubo al neon: due colpi a vuoto, poi tiene
let conta = 0; const avvia = e => (e < 0 ? 0 : e < .05 ? .6 : e < .16 ? .02 : e < .22 ? .85 : e < .36 ? .06 : e < .44 ? .9 : e < .56 ? .34 : 1);
ciclo(muro, (t, dt) => {
  if (!geo) return; const ora = performance.now() / 1000, C = {};
  luci.forEach((l, i) => { const a = l.on ? l.b ** 1.7 * (fermo ? 1 : avvia(ora - l.da)) : 0; l.v = fermo ? a : mix(l.v, a, 1 - Math.exp(-dt * (l.on ? 42 : 15))); C[`uC${i}`] = colore(l.t).map(lineare); });
  // a luci ferme il muro non cambia: si ridisegna solo se una lampada si muove, cambia misura o arriva la prima volta
  const firma = `${luci.map(l => `${l.v.toFixed(3)} ${l.t}`)} ${v.c.width} ${v.c.height}`; if (firma === scritto && conta > 2) return;
  if (v.disegna(t, { uV: luci.map(l => l.v), ...C, uG: geo.G, uX: geo.X })) { conta = firma === scritto ? conta + 1 : 0; scritto = firma; }
});

// ------------------------------------------------------------------ comandi
let scelta = 0; const stanze = $$('.stanze button'), tasto = $('#tasto'), tinta = $('#tinta'), forza = $('#forza'), tutte = $('#tutte'), pan = $('#quadretto'), nomi = stanze.map(b => b.textContent);
function aggiorna() {
  const l = luci[scelta]; stanze.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === scelta)); b.style.setProperty('--l', luci[i].on ? css(colore(luci[i].t)) : '#9fb0b4'); });
  tasto.setAttribute('aria-checked', String(l.on)); tasto.setAttribute('aria-label', `${nomi[scelta]}, ${l.on ? 'accesa' : 'spenta'}`); tinta.value = l.t * 100; forza.value = l.b * 100; pan.style.setProperty('--l', css(colore(l.t))); tutte.textContent = luci.some(k => k.on) ? 'Spegni tutto' : 'Accendi tutto';
}
/** Lo scatto secco di un interruttore, solo dopo un gesto. */
function clic(giu = 1) { const a = audio(), n = a.createBuffer(1, a.sampleRate * .03, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 9); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = n; f.type = 'bandpass'; f.frequency.value = giu ? 2100 : 1400; f.Q.value = 1.3; g.gain.value = .32; s.connect(f).connect(g).connect(a.destination); s.start(); }
const accendi = (i, on) => { const l = luci[i]; if (l.on === on) return; l.on = on; l.da = performance.now() / 1000; };
stanze.forEach((b, i) => b.addEventListener('click', () => { scelta = i; aggiorna(); }));
tasto.addEventListener('click', () => { accendi(scelta, !luci[scelta].on); clic(luci[scelta].on); aggiorna(); });
tinta.addEventListener('input', () => { luci[scelta].t = tinta.value / 100; accendi(scelta, true); aggiorna(); }); forza.addEventListener('input', () => { luci[scelta].b = forza.value / 100; accendi(scelta, true); aggiorna(); });
tutte.addEventListener('click', () => { const on = !luci.some(k => k.on); luci.forEach((l, i) => { accendi(i, on); if (on) l.da += i * .14; }); clic(on); aggiorna(); });

// le lettere si comandano anche direttamente
const sotto = e => { if (!geo) return -1; const r = muro.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < geo.y - geo.S * .86 || y > geo.y + geo.S * .16) return -1; for (let i = 0; i < 4; i++) if (x >= geo.xs[i] && x < geo.xs[i + 1]) return i; return -1; };
const c = $('#neon'); let tira = null; if (dito) $('#dritta').textContent = 'Tocca una lettera per spegnerla, trascinala di lato per cambiarle colore.';
c.addEventListener('pointerdown', e => { const i = sotto(e); if (i < 0 || e.button) return; scelta = i; tira = { x: e.clientX, y: e.clientY, t: luci[i].t, b: luci[i].b, m: 0 }; c.setPointerCapture(e.pointerId); aggiorna(); });
c.addEventListener('pointermove', e => { if (!tira) { muro.classList.toggle('su', sotto(e) >= 0); return; } const dx = e.clientX - tira.x, dy = e.clientY - tira.y; tira.m = Math.max(tira.m, Math.hypot(dx, dy)); if (tira.m < 7) return; muro.classList.add('presa'); const l = luci[scelta]; accendi(scelta, true); l.t = limita(tira.t + dx / muro.clientWidth * 1.1); l.b = limita(tira.b - dy / muro.clientHeight * 1.5, .04); aggiorna(); });
c.addEventListener('pointerup', () => { if (tira && tira.m < 7) { accendi(scelta, !luci[scelta].on); clic(luci[scelta].on); aggiorna(); } tira = null; muro.classList.remove('presa'); }); c.addEventListener('pointercancel', () => { tira = null; muro.classList.remove('presa'); });
aggiorna();

// ------------------------------------------------------------------ il contatore a disco
const D = tela($('#disco')), euro = n => `${numero(n, { min: 2, max: 2 })} €`; let watt = 90, prezzo = .25, kwh = 1847.3, giro = 0; const vel = new Molla(90, 26, 9);
const conti = () => { const g = watt / 1000 * 24 * prezzo; $('#giorno').textContent = euro(g); $('#mese').textContent = euro(g * 30); $('#pz').textContent = `${numero(prezzo, { min: 2 })} €/kWh`; };
const carichi = $$('.carichi button'); carichi.forEach(b => b.addEventListener('click', () => { watt = +b.dataset.w; carichi.forEach(k => k.setAttribute('aria-pressed', String(k === b))); conti(); })); $('#prezzo').addEventListener('input', e => { prezzo = e.target.value / 100; conti(); }); conti();
const tondo = (x, a, b, w, h, r, f) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill(); }, su = (x, a, b, stop) => { const g = x.createLinearGradient(0, a, 0, b); stop.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
let pronte = null, scrittaW = ['', -1]; const lastra = fn => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = D.c.width; c.height = D.c.height; x.scale(D.d, D.d); fn(x); return c; };
D.misura = () => { pronte = null; }; Promise.all(['600 20px "lume"', '700 20px Manrope'].map(c => document.fonts.load(c))).then(() => { pronte = null; });
/** Le parti ferme si dipingono una volta sola: dietro cassa, mostrina, rulli e disco, davanti il riflesso del vetro. */
const prepara2 = () => { const { w, h } = D, u = w / 100, H = h, cif = 6, cw = 8.3 * u, ch = 12.6 * u, rx = 20.5 * u, ry = 31 * u, fy = 58 * u, fh = 13 * u, cx = w / 2, cy = fy + fh / 2, Rx = 29 * u, Ry = 2.7 * u, sp = 2.1 * u; pronte = { dietro: lastra(x => {
  // cassa in bachelite, mostrina e vetro
  x.save(); x.shadowColor = 'rgba(13,34,39,.40)'; x.shadowBlur = 6 * u; x.shadowOffsetY = 3 * u; tondo(x, 8 * u, 4 * u, 84 * u, H - 14 * u, 13 * u, su(x, 0, H, [[0, '#26393e'], [.5, '#14252a'], [1, '#0a1518']])); x.restore();
  x.lineWidth = .5 * u; x.strokeStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.roundRect(9 * u, 5 * u, 82 * u, H - 16 * u, 12.2 * u); x.stroke(); tondo(x, 15 * u, 11 * u, 70 * u, H - 28 * u, 8 * u, su(x, 11 * u, H, [[0, '#fbf8ef'], [1, '#dfdccf']]));
  x.fillStyle = '#0d2227'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `600 ${7.4 * u}px "lume"`; x.fillText('Lume', w / 2, 24 * u);
  // rulli: ogni cifra trascina quella dopo quando scatta
  tondo(x, rx - 1.6 * u, ry - 1.6 * u, cif * cw + 3.2 * u, ch + 3.2 * u, 2 * u, '#0d2227'); x.textAlign = 'left'; x.font = `700 ${3.7 * u}px Manrope`; x.fillStyle = '#0d2227'; x.fillText('kWh', rx + cif * cw + 2.8 * u, ry + ch - 1.2 * u);
  for (let i = 0; i < cif; i++) { const a = rx + i * cw; x.fillStyle = su(x, ry, ry + ch, i === cif - 1 ? [[0, '#7e2414'], [.5, '#e2502f'], [1, '#6e1d0f']] : [[0, '#0c1315'], [.5, '#39464a'], [1, '#080d0f']]); x.fillRect(a + .5 * u, ry, cw - u, ch); }
  // il disco d'alluminio, visto quasi di taglio dentro la sua feritoia
  tondo(x, 18 * u, fy, 64 * u, fh, 2.4 * u, su(x, fy, fy + fh, [[0, '#05090a'], [.6, '#1b2a2e'], [1, '#33464b']])); x.save(); x.beginPath(); x.roundRect(18 * u, fy, 64 * u, fh, 2.4 * u); x.clip();
  const met = x.createLinearGradient(cx - Rx, 0, cx + Rx, 0); [[0, '#5c696d'], [.2, '#c4ced1'], [.42, '#ffffff'], [.6, '#b4bfc2'], [.8, '#e6ecee'], [1, '#56646a']].forEach(([o, k]) => met.addColorStop(o, k)); x.fillStyle = met; x.beginPath(); x.ellipse(cx, cy - sp / 2, Rx, Ry, 0, Math.PI, 0); x.lineTo(cx + Rx, cy + sp / 2); x.ellipse(cx, cy + sp / 2, Rx, Ry, 0, 0, Math.PI); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(cx, cy - sp / 2, Rx, Ry, 0, 0, 7); x.fill(); x.restore(); }), davanti: lastra(x => {
  x.save(); x.beginPath(); x.roundRect(15 * u, 11 * u, 70 * u, H - 28 * u, 8 * u); x.clip(); x.fillStyle = 'rgba(255,255,255,.20)'; x.beginPath(); x.moveTo(20 * u, 0); x.lineTo(43 * u, 0); x.lineTo(10 * u, H); x.lineTo(-13 * u, H); x.fill(); x.beginPath(); x.moveTo(49 * u, 0); x.lineTo(54 * u, 0); x.lineTo(21 * u, H); x.lineTo(16 * u, H); x.fill(); x.restore(); }) }; };
ciclo($('#conto'), (_, dt) => {
  vel.a = watt; const W = Math.max(0, vel.passo(dt)); if (!fermo) { kwh += W / 1000 * dt; giro += (.12 + (W / 2000) ** .6 * 9) * dt; } if (!pronte) prepara2();
  const { x, w, h } = D, u = w / 100, H = h, cif = 6, cw = 8.3 * u, ch = 12.6 * u, rx = 20.5 * u, ry = 31 * u, fy = 58 * u, fh = 13 * u, cx = w / 2, cy = fy + fh / 2, Rx = 29 * u, Ry = 2.7 * u, sp = 2.1 * u; x.clearRect(0, 0, w, h); x.drawImage(pronte.dietro, 0, 0, w, h);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.font = `700 ${9.2 * u}px Manrope`; x.save(); x.beginPath(); x.rect(rx, ry, cif * cw, ch); x.clip();
  for (let i = 0; i < cif; i++) { const p = 10 ** (cif - 2 - i), q = kwh / p, base = Math.floor(q), f = i === cif - 1 ? q - base : tratto(1 - Math.min(.1 * (p > .1 ? .1 / p * 10 : 1), 1), 1, q - base), a = rx + i * cw + cw / 2; x.fillText(base % 10, a, ry + ch * .77 - f * ch); if (f > 0) x.fillText((base + 1) % 10, a, ry + ch * .77 + (1 - f) * ch); } x.restore();
  for (let k = 0; k < 90; k++) { const a = giro + k / 90 * Math.PI * 2, s = Math.sin(a); if (s <= 0) continue; const px = cx - Math.cos(a) * Rx, py = cy + s * Ry; x.fillStyle = k < 5 ? '#d5321b' : 'rgba(13,34,39,.55)'; x.fillRect(px, py - sp / 2, Math.max(.5, (k < 5 ? 2.05 : .62) * u * s), sp); } x.fillStyle = '#8b999d'; x.fillRect(cx - .9 * u, fy, 1.8 * u, fh);
  const n = Math.round(W); if (n !== scrittaW[1]) scrittaW = [`${numero(n)} W`, n]; x.fillStyle = '#0d2227'; x.font = `700 ${11.5 * u}px "lume"`; x.fillText(scrittaW[0], cx, H - 24 * u);
  x.drawImage(pronte.davanti, 0, 0, w, h);
});

// ------------------------------------------------------------------ il quadro
const COME = {
  ble: 'in Bluetooth, direttamente dal telefono. Basta essere vicini.', wifi: 'dal Wi-Fi di casa, direttamente. Nessun account da inserire.',
  tasto: 'dal Wi-Fi di casa. La prima volta premi il tasto sul dispositivo per dare il permesso.',
  tuya: 'dal Wi-Fi di casa, ma serve la sua chiave: si prende una volta sola con un account gratuito, e l’app ti guida.',
  tapo: 'dal Wi-Fi di casa, ma riconosce solo chi sa l’account TP-Link. Lume non salva la password: ne tiene un’impronta, sul telefono.',
  token: 'dal Wi-Fi di casa, ma serve il suo token, un codice di 32 caratteri.',
};
const mt = $$('.mt'), come = $('#come'); const passo = () => { const a = mt[0].offsetTop, b = mt[6].offsetTop; $('#barra').style.setProperty('--passo', `${b - a}px`); }; passo(); addEventListener('resize', passo);
mt.forEach(b => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); clic(on); const accesi = mt.filter(k => k.getAttribute('aria-pressed') === 'true'); come.textContent = on ? `${$('b', b).textContent}: ${COME[b.dataset.k]}` : accesi.length ? `${$('b', b).textContent} spento. Ne restano accesi ${accesi.length}.` : 'Tutto spento.'; }); });
