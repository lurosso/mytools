import { $, $$, vetro, tela, ciclo, limita, mix, tratto, dolce, Molla, fermo, dito, caso, misure } from '../js/nucleo.js';

// ------------------------------------------------------------------ la lastra: dietro c'è un mondo giallo, davanti lo sporco
const vet = $('#vetrata'), tergi = $('#tergi'), quanto = $('#quanto');
const v = vetro($('#lastra'), `
uniform sampler2D uS, uD;
vec3 scena(vec2 u,float l){ return textureLod(uS,clamp(u,.002,.998),l).rgb; }
vec3 gocce(vec2 p,float k,float dens){ vec2 g=p*k, id=floor(g), f=fract(g)-.5; if(h2(id+k)>dens) return vec3(0.); vec2 c=(vec2(h2(id+3.1),h2(id+7.7))-.5)*.5; float q=.09+.25*pow(h2(id+1.7),1.6); vec2 d=(f-c)*vec2(1.,.84)/q; float l=length(d); return vec3(d,smoothstep(1.,.80,l)); }
vec3 posa(vec3 c,vec3 q,float asp,float k){ if(q.z<=0.) return c; vec3 r=scena(uv-vec2(q.x/asp,q.y)*k,1.4)*(1.06-.62*pow(length(q.xy),3.)); r+=vec3(.95)*smoothstep(.36,.10,length(q.xy-vec2(-.36,.40))); return mix(c,r,q.z*.94); }
void main(){
  float asp=R.x/R.y; vec2 p=vec2(uv.x*asp,uv.y); vec4 m=texture(uD,uv); 
  float n=fbm(p*7.), s=smoothstep(.64,.36,m.r+(n-.5)*.15), umido=m.g*(1.-s);
  // pulito: nitido, con un velo d'acqua che asciuga in un secondo
  vec2 w=umido>.004?vec2(vn(p*vec2(9.,70.)+T*.5)-.5,vn(p*vec2(7.,46.)-T*.4)-.5)*.013*umido:vec2(0.); vec3 c=scena(uv+w,umido*1.3)+umido*.07;
  if(s>.002){
    float n2=fbm(p*2.1+9.), vic=textureLod(uD,uv,3.6).r; vec3 b=vec3(0.); float j=h2(gl_FragCoord.xy)*6.28; for(int i=0;i<6;i++){ float a=j+float(i)*2.4, r=sqrt((float(i)+.5)/6.)*.05; b+=scena(uv+vec2(cos(a)/asp,sin(a))*r,4.); } b/=6.;
    float cola=pow(vn(vec2(p.x*30.+n2*2.4,p.y*2.+n*.9)),2.)*.62+pow(vn(vec2(p.x*92.,p.y*2.7+4.)),3.)*.5, mac=smoothstep(.30,.72,n2)*.6+n*.45;
    vec3 g=mix(vec3(.070,.078,.094),vec3(.31,.322,.345),mac*.74+cola*.42); vec3 z=mix(b*vec3(.60,.58,.56),g,.70+.20*mac); z*=.84+.30*vn(p*210.);
    float pol=smoothstep(.80,.97,vn(p*64.+2.))*smoothstep(.45,.7,n); z=mix(z,vec3(.50,.50,.49),pol*.5);
    z=posa(z,gocce(p,15.,.20),asp,.085); z=posa(z,gocce(p+3.3,34.,.26),asp,.05);
    float orlo=smoothstep(.02,.42,vic); z=posa(z,gocce(p+8.1,46.,.92*orlo),asp,.045); z=posa(z,gocce(p+1.9,23.,.62*orlo),asp,.06);
    c=mix(c,z,s);
  }
  float e=smoothstep(.02,.5,s)*smoothstep(.98,.5,s); c=mix(c,vec3(.97,.985,1.),e*.5);
  c+=(h2(gl_FragCoord.xy+fract(T)*37.)-.5)/190.; o=vec4(c,1.);
}`, { max: 1.5 });

/** Il mondo dietro il vetro, disegnato una volta per ogni misura: cielo limone, sole, nuvole, tetti e il titolo. */
function scena() {
  if (!v?.w) return; const { w, h } = v, k = Math.min(v.d, 2048 / w), S = document.createElement('canvas'); S.width = Math.round(w * k); S.height = Math.round(h * k); const x = S.getContext('2d'); x.scale(k, k);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffdf3a'); g.addColorStop(.55, '#ffec74'); g.addColorStop(1, '#fff8cf'); x.fillStyle = g; x.fillRect(0, 0, w, h); const st = w < 800, U = Math.min(w, h) / 100;
  x.fillStyle = '#fffbe0'; x.beginPath(); x.arc(w * (st ? .74 : .80), h * (st ? .60 : .36), U * (st ? 26 : 31), 0, 7); x.fill();
  const nuvola = (a, b, s) => { x.fillStyle = '#fff'; x.beginPath(); for (const [q, r, z] of [[0, 0, 9], [11, -5, 12], [25, -2, 10], [36, 2, 7]]) { x.moveTo(a + (q + z) * s, b + r * s); x.arc(a + q * s, b + r * s, z * s, 0, 7); } x.rect(a, b, 36 * s, 9 * s); x.fill(); }; nuvola(w * .60, h * (st ? .12 : .17), U * .5); nuvola(w * .87, h * (st ? .52 : .56), U * .62); nuvola(w * .04, h * .10, U * .34);
  const r = caso(17), base = h * (st ? .76 : .83); let px = -20; while (px < w + 40) { const L = U * (9 + r() * 15), A = U * (6 + r() * 17), c = ['#ff9b3d', '#ffb92e', '#0b7a75', '#ff6b3d', '#17191f'][Math.floor(r() * 5)]; x.fillStyle = c; x.fillRect(px, base - A, L, h); if (r() > .45) { x.beginPath(); x.moveTo(px - U, base - A + 1); x.lineTo(px + L / 2, base - A - U * 7); x.lineTo(px + L + U, base - A + 1); x.fill(); } else { x.fillRect(px + L * .7, base - A - U * 5, U * 1.8, U * 5 + 1); } x.fillStyle = c === '#17191f' ? '#ffe85e' : '#fff6c2'; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) if (r() > .3) x.fillRect(px + L * (.16 + i * .27), base - A + U * (2.6 + j * 4.4), L * .13, U * 2.1); px += L + U * .5; }
  x.fillStyle = '#17191f'; x.textBaseline = 'alphabetic'; const larg = st ? w * .90 : Math.min(w * .70, h * 1.36); x.font = '900 100px "mscleaner"'; const F = 100 * larg / x.measureText('Windows,').width, lato = st ? w * .05 : Math.max(18, w * .042); x.font = `900 ${F}px "mscleaner"`; const y = st ? h * .265 : h * .20 + F * .62; x.fillText('Windows,', lato, y); x.fillText('pulito.', lato, y + F * .94);
  v.immagine('uS', S, { mip: true }); quiete = 0;
}

// la maschera: rosso = quanto è pulito, verde = quanto è ancora bagnato
const D = document.createElement('canvas'), d = D.getContext('2d', { alpha: false }); D.width = innerWidth < 800 ? 420 : 800; D.height = innerWidth < 800 ? 760 : 470; d.fillStyle = '#000'; d.fillRect(0, 0, D.width, D.height);
// quanto è pulito si tiene a mente in una griglia di 48 caselle per 28: rileggerlo dalla tela fermerebbe tutto quattro volte al secondo
const GX = 48, GY = 28, lindo = new Float32Array(GX * GY);
function spunta(q) { const xs = q.map(a => a[0] / W * GX), ys = q.map(a => a[1] / H * GY), i0 = Math.max(0, Math.floor(Math.min(...xs))), i1 = Math.min(GX - 1, Math.ceil(Math.max(...xs))), j0 = Math.max(0, Math.floor(Math.min(...ys))), j1 = Math.min(GY - 1, Math.ceil(Math.max(...ys))); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (lindo[j * GX + i] === 1) continue; const x = i + .5, y = j + .5; let dentro = false; for (let a = 0, b = 3; a < 4; b = a++) if (ys[a] > y !== ys[b] > y && x < (xs[b] - xs[a]) * (y - ys[a]) / (ys[b] - ys[a]) + xs[a]) dentro = !dentro; if (dentro) lindo[j * GX + i] = 1; } }
let W = 1, H = 1, L = 240, G = 96, quiete = 0, cambiata = true, ultimo = -9e9, conto = 0, sporca = 0, vista = -1;
const B = { x: -300, y: 200, a: 0 }, mira = { x: -200, y: 200 }; let mano = false;
function lama(x, y, a) { const c = Math.cos(a) * L / 2, s = Math.sin(a) * L / 2; return [[x + c, y + s], [x - c, y - s]]; }
/** Passa la lama da dov'era a dov'è: il quadrilatero fra le due posizioni diventa pulito e bagnato. */
function passa(x, y, a) { const [p0, p1] = lama(B.x, B.y, B.a), [q0, q1] = lama(x, y, a), kx = D.width / W, ky = D.height / H; d.globalCompositeOperation = 'lighter'; d.fillStyle = d.strokeStyle = '#ff0'; d.lineWidth = 2.4; d.beginPath(); [p0, q0, q1, p1].forEach(([m, n], i) => d[i ? 'lineTo' : 'moveTo'](m * kx, n * ky)); d.closePath(); d.fill(); d.stroke(); spunta([p0, q0, q1, p1]); cambiata = true; ultimo = performance.now(); }
function verso(x, y) { const dx = x - B.x, dy = y - B.y, q = Math.hypot(dx, dy); if (q <= G) return; const passi = Math.ceil((q - G) / 14); for (let i = 1; i <= passi; i++) { const ex = x - B.x, ey = y - B.y, e = Math.hypot(ex, ey), m = (e - G) / (passi - i + 1), an = Math.atan2(ey, ex), nx = B.x + ex / e * m, ny = B.y + ey / e * m; passa(nx, ny, an - Math.PI / 2); B.x = nx; B.y = ny; B.a = an - Math.PI / 2; } }

// il giro dimostrativo: tre passate a serpentina sul titolo
const giro = u => { const r = 3, k = u * r, i = Math.min(r - 1, Math.floor(k)), f = dolce(k - i), y0 = H * (W < 800 ? .105 : .19), y = y0 + (i + tratto(.86, 1, k - i) * (i < r - 1 ? 1 : 0)) * L * .84; return [mix(-G * 1.25, W + G * 1.1, i % 2 ? 1 - f : f), y]; };
// l'ombra del tergivetro si sfoca una volta sola e poi viaggia con lui: un filtro su qualcosa che si muove si rifarebbe a ogni fotogramma
let perno = [0, 0]; const omb = document.createElement('canvas'); omb.className = 'tergi-o'; tergi.before(omb);
function ombra() {
  const s = L / 256, m = 60, k = .5, x = omb.getContext('2d'); omb.width = Math.ceil((260 * s + m * 2) * k); omb.height = Math.ceil((236 * s + m * 2) * k); omb.style.cssText = `left:${-m}px;top:${-m}px;width:${omb.width / k}px;height:${omb.height / k}px;transform-origin:${perno[0] + m}px ${perno[1] + m}px`;
  x.shadowColor = 'rgba(10,12,16,.42)'; x.shadowBlur = 28 * k; x.shadowOffsetX = 4000; x.shadowOffsetY = 16 * k; x.setTransform(s * k, 0, 0, s * k, (m + 130 * s) * k - 4000, (m + 26 * s) * k); const P = new Path2D('M-13 12h26l5 62c1 14-3 24-3 40v76a15 15 0 0 1-30 0v-76c0-16-4-26-3-40z'); P.addPath(new Path2D('M-34 10h68l-14 22h-40z')); P.roundRect(-128, -20, 256, 34, 5); x.fill(P);
}
const misura = () => { W = vet.clientWidth; H = vet.clientHeight; L = limita(H * .27, 132, 250) * (W < 800 ? .82 : 1); G = L * .74; tergi.style.setProperty('--lt', `${L * 260 / 256}px`); perno = [L * 130 / 256, L * 26 / 256]; tergi.style.transformOrigin = perno.map(a => a + 'px').join(' '); ombra(); };
misura(); const da = performance.now(); let demo = 0;
if (v) { v.misura = () => { misura(); scena(); }; document.fonts.load('900 100px "mscleaner"').then(scena); }
if (fermo) { B.x = -L; for (let i = 0; i <= 240; i++) { const [a, b] = giro(i / 240); verso(a, b); } demo = 1; ultimo = -9e9; d.globalCompositeOperation = 'multiply'; d.fillStyle = '#f0f'; d.fillRect(0, 0, D.width, D.height); }

vet.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && !mano) return; const r = vet.getBoundingClientRect(); mira.x = e.clientX - r.left; mira.y = e.clientY - r.top; demo = 1; });
vet.addEventListener('pointerdown', e => { if (e.target.closest('.targa')) return; mano = true; const r = vet.getBoundingClientRect(); mira.x = e.clientX - r.left; mira.y = e.clientY - r.top; demo = 1; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { mano = false; });
$('#sporca').addEventListener('click', () => { sporca = 1; });

const S = { x: -200, y: 200 };
ciclo(vet, (t, dt) => {
  if (demo < 1) { demo = tratto(700, 4700, performance.now() - da); const [a, b] = giro(demo); mira.x = S.x = a; mira.y = S.y = b; if (demo > 0) verso(a, b); }
  else { const k = fermo ? 1 : 1 - Math.exp(-dt * 24); S.x = mix(S.x, mira.x, k); S.y = mix(S.y, mira.y, k); verso(S.x, S.y); }
  if (sporca > 0) { sporca = Math.max(0, sporca - dt * (fermo ? 99 : 1.5)); d.globalCompositeOperation = 'multiply'; const q = Math.round(255 * Math.exp(-dt * 7)); d.fillStyle = sporca ? `rgb(${q},${q},${q})` : '#000'; d.fillRect(0, 0, D.width, D.height); cambiata = true; const z = sporca ? q / 255 : 0; for (let i = 0; i < lindo.length; i++) lindo[i] *= z; }
  if (performance.now() - ultimo < 2600) { d.globalCompositeOperation = 'multiply'; d.fillStyle = `rgb(255,${Math.round(255 * Math.exp(-dt * 2.7))},255)`; d.fillRect(0, 0, D.width, D.height); cambiata = true; }
  // a vetro fermo e asciutto non c'è niente da ridisegnare
  if (cambiata) { v?.immagine('uD', D, { mip: true }); cambiata = false; quiete = 0; }
  const sp = `translate(${(B.x - perno[0]).toFixed(1)}px,${(B.y - perno[1]).toFixed(1)}px) rotate(${B.a.toFixed(4)}rad)`; if (tergi._t !== sp) tergi.style.transform = omb.style.transform = tergi._t = sp;
  if (v && (quiete < 3 || v.c.width !== v.cw) && v.disegna(t)) { quiete++; v.cw = v.c.width; }
  if ((conto += dt) > .25) { conto = 0; let s = 0; for (const q of lindo) s += q; const n = Math.round(s / lindo.length * 100); if (n !== vista) { vista = n; quanto.innerHTML = n > 97 ? 'Ora ci si vede: <b class="cifre">100%</b>' : `Vetro pulito al <b class="cifre">${n}%</b>`; } }
});

// ------------------------------------------------------------------ adesivi
const TH = 38 * Math.PI / 180, dx = -Math.cos(TH), dy = -Math.sin(TH), M = [1 - 2 * dx * dx, -2 * dx * dy, -2 * dx * dy, 1 - 2 * dy * dy];
/** Tiene solo la parte del rettangolo da un lato della piega. */
const taglia = (w, h, s, dentro) => { const P = [[0, 0], [w, 0], [w, h], [0, h]], f = ([a, b]) => ((a - w) * dx + (b - h) * dy - s) * (dentro ? 1 : -1), o = []; P.forEach((a, i) => { const b = P[(i + 1) % 4], u = f(a), z = f(b); if (u >= 0) o.push(a); if (u * z < 0) { const k = u / (u - z); o.push([mix(a[0], b[0], k), mix(a[1], b[1], k)]); } }); return o.length > 2 ? `polygon(${o.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)'; };
const ad = $$('#foglio-a li').map((li, i) => { const b = $('button', li), n = b.textContent, q = $('p', li); q.id = `ad-${i}`; b.setAttribute('aria-describedby', q.id); b.setAttribute('aria-pressed', 'false'); b.innerHTML = '<span class="fr-a"></span><span class="re-a" aria-hidden="true"></span>'; const f = b.firstChild; f.textContent = n; return { li, b, n, f, r: b.lastChild, mi: misure(li), via: false, su: false, m: new Molla(.045, 60, 13), u: -1 }; });
const stato = $('#stato-a'), ann = $('#annulla');
const dillo = a => { const k = ad.filter(x => x.via).length; ann.disabled = !k; stato.textContent = !k ? 'Windows è tornato com’era.' : a?.via ? `${a.n}: via. ${k === 1 ? 'Una modifica' : `${k} modifiche`}, tutte annullabili.` : `${k === 1 ? 'Resta una modifica' : `Restano ${k} modifiche`}.`; };
ad.forEach(a => { a.b.addEventListener('click', () => { a.via = !a.via; a.b.setAttribute('aria-pressed', String(a.via)); dillo(a); }); for (const [e, s] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) a.b.addEventListener(e, () => { a.su = !!s && !dito; }); });
ann.addEventListener('click', () => { ad.forEach((a, i) => setTimeout(() => { a.via = false; a.b.setAttribute('aria-pressed', 'false'); if (i === ad.length - 1) dillo(); }, fermo ? 0 : i * 70)); });
if (dito) stato.textContent = 'Tocca un adesivo per staccarlo.';
ciclo($('#adesivi'), (t, dt) => ad.forEach((a, i) => {
  a.m.a = a.via ? 1 : a.su ? .2 : .045; const q = limita(a.m.passo(dt), 0, 1.02); if (Math.abs(q - a.u) < .0004 && a.w === a.mi.w) return; a.u = q; const w = a.w = a.mi.w, h = a.mi.h, S = w * -dx + h * -dy, s = S * Math.min(1, q * 1.12), vola = dolce(tratto(.62, 1, q));
  a.f.style.clipPath = taglia(w, h, s, true); a.r.style.clipPath = taglia(w, h, s, false); const e = 2 * (w * dx + h * dy + s); a.r.style.transform = `matrix(${M.join(',')},${e * dx},${e * dy})`; a.b.style.setProperty('--s', `${s}px`);
  a.b.style.transform = vola ? `translate(${-vola * w * .5}px,${-Math.sin(vola * Math.PI) * h * .3 + vola * vola * h * 1.1}px) rotate(${vola * -34}deg)` : ''; a.b.style.opacity = 1 - tratto(.55, 1, vola); a.li.style.zIndex = q > .3 && q < .99 ? 5 : '';
}));

// ------------------------------------------------------------------ il secchio
const A = tela($('#acqua')), linee = $$('.linee button').map((b, i) => ({ b, v: +b.dataset.v, on: b.getAttribute('aria-pressed') === 'true', f: new Molla(b.getAttribute('aria-pressed') === 'true' ? 1 : 0, 70, 15), x: [.5, .335, .665][i] })), N = 96, onda = new Float32Array(N), forza = new Float32Array(N), spruzzi = []; let livello = fermo ? .62 : .12, rovescia = 0; const incl = new Molla(0, 40, 9);
const somma = () => { const s = linee.reduce((a, l) => a + (l.on ? l.v : 0), 0), q = s ? Math.round(12 * 1024 / s) : 0, m = Math.floor(q / 60), r = q % 60; $('#tot').textContent = `${s} MB/s`; $('#tempo').textContent = s ? `Un gioco da 12 GB arriva in ${m === 1 ? 'un minuto' : `${m} minuti`}${r ? ` e ${r} second${r === 1 ? 'o' : 'i'}` : ''}.` : 'Rubinetti chiusi: non arriva niente.'; };
linee.forEach(l => l.b.addEventListener('click', () => { l.on = !l.on; l.b.setAttribute('aria-pressed', String(l.on)); somma(); })); somma();
ciclo($('#secchio'), (t, dt) => {
  const { x, w, h } = A, bw = Math.min(w * .74, h * .66), bh = Math.min(h * .56, bw * .92), cx = w / 2, by = h - 26, ty = by - bh, ras = .80, tot = linee.reduce((a, l) => a + l.f.x * l.v, 0); x.clearRect(0, 0, w, h);
  if (!fermo) { if (rovescia > 0) { rovescia -= dt; livello = Math.max(.05, livello - dt * .95); if (rovescia <= 0) incl.a = 0; } else { livello += tot * dt * .0021; if (livello > .93) { rovescia = 1.05; incl.a = -.62; } } } const ang = incl.passo(dt), wl = q => mix(bw * ras, bw, q) / 2, yL = by - 8 - livello * (bh - 16);
  // superficie: una fila di molle che i getti fanno rimbalzare
  for (let i = 0; i < N && !fermo; i++) { forza[i] += (-onda[i] * 34 - forza[i] * 1.9 + ((onda[Math.max(0, i - 1)] + onda[Math.min(N - 1, i + 1)]) / 2 - onda[i]) * 950) * dt; } if (!fermo) for (let i = 0; i < N; i++) onda[i] = limita(onda[i] + forza[i] * dt, -26, 26);
  // rubinetti e getti
  linee.forEach(l => { l.f.a = l.on ? 1 : 0; const f = limita(l.f.passo(dt)), a = cx + (l.x - .5) * bw, sp = Math.sqrt(l.v) * 3.7 * f, y0 = 74, tubo = Math.min(34, bw * .088), man = Math.min(30, bw * .068); x.fillStyle = '#3b404b'; x.fillRect(a - tubo / 2, 0, tubo, 46); x.fillStyle = '#5a606e'; x.fillRect(a - tubo / 2 - 7, 26, tubo + 14, 12); x.fillStyle = '#2d313b'; x.beginPath(); x.roundRect(a - tubo * .38, 44, tubo * .76, 26, 5); x.fill(); x.save(); x.translate(a, 32); x.rotate((1 - f) * Math.PI / 2); x.fillStyle = l.on ? '#ffe85e' : '#8a90a0'; x.beginPath(); x.roundRect(-man, -5, man * 2, 10, 5); x.fill(); x.restore();
    if (f > .02 && !rovescia) { const g = x.createLinearGradient(a - sp / 2, 0, a + sp / 2, 0); g.addColorStop(0, '#1fa8a3'); g.addColorStop(.35, '#a9f3ef'); g.addColorStop(1, '#22b4ae'); x.fillStyle = g; x.beginPath(); x.moveTo(a - sp / 2, y0 - 6); for (let k = 0; k <= 20; k++) { const y = mix(y0 - 6, yL + 6, k / 20); x.lineTo(a - sp / 2 * (1 - k * .008) + (fermo ? 0 : Math.sin(k * .8 - t * 17) * 1.1), y); } for (let k = 20; k >= 0; k--) { const y = mix(y0 - 6, yL + 6, k / 20); x.lineTo(a + sp / 2 * (1 - k * .008) + (fermo ? 0 : Math.sin(k * .9 - t * 15 + 2) * 1.1), y); } x.fill(); const j = Math.round((.5 + (a - cx) / (wl(livello) * 2)) * (N - 1)); if (!fermo) { for (let k = -2; k <= 2; k++) if (forza[j + k] !== undefined) forza[j + k] -= sp * dt * (52 + Math.random() * 90); if (Math.random() < dt * sp * 1.5) spruzzi.push({ x: a, y: yL, vx: (Math.random() - .5) * 170, vy: -90 - Math.random() * 150, r: 1.4 + Math.random() * 3 }); } } });
  // secchio, acqua dentro, manico
  x.save(); x.translate(cx - bw * ras / 2, by); x.rotate(ang); x.translate(-(cx - bw * ras / 2), -by); const sag = () => { x.beginPath(); x.moveTo(cx - bw / 2, ty); x.lineTo(cx + bw / 2, ty); x.lineTo(cx + bw * ras / 2, by - 8); x.quadraticCurveTo(cx + bw * ras / 2 - 2, by, cx + bw * ras / 2 - 14, by); x.lineTo(cx - bw * ras / 2 + 14, by); x.quadraticCurveTo(cx - bw * ras / 2 + 2, by, cx - bw * ras / 2, by - 8); x.closePath(); }; sag(); x.fillStyle = 'rgba(255,232,94,.13)'; x.fill(); x.save(); sag(); x.clip();
  const g = x.createLinearGradient(0, yL, 0, by); g.addColorStop(0, '#46ddd6'); g.addColorStop(1, '#0b7a75'); x.fillStyle = g; x.beginPath(); x.moveTo(cx - bw / 2 - 40, by + 60); for (let i = 0; i < N; i++) { const a = mix(cx - wl(livello) - 4, cx + wl(livello) + 4, i / (N - 1)); x.lineTo(a, yL + onda[i] - (a - cx) * Math.tan(ang) * .96); } x.lineTo(cx + bw / 2 + 40, by + 60); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.72)'; x.beginPath(); for (let i = 0; i < N; i++) { const a = mix(cx - wl(livello) - 4, cx + wl(livello) + 4, i / (N - 1)); x[i ? 'lineTo' : 'moveTo'](a, yL + onda[i] - (a - cx) * Math.tan(ang) * .96); } x.stroke(); x.restore();
  x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#ffe85e'; sag(); x.stroke(); x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - bw / 2 - 5, ty); x.lineTo(cx + bw / 2 + 5, ty); x.stroke(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,232,94,.55)'; for (const q of [.25, .5, .75]) { const y = by - 8 - q * (bh - 16), a = cx + wl(q) - 8; x.beginPath(); x.moveTo(a, y); x.lineTo(a - 26, y); x.stroke(); x.font = '700 14px Manrope'; x.fillStyle = '#ffe85e'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(`${12 * q} GB`, a - 34, y); } x.restore();
  for (let i = spruzzi.length - 1; i >= 0; i--) { const s = spruzzi[i]; s.vy += 620 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > yL + 8 && s.vy > 0) { spruzzi.splice(i, 1); continue; } x.fillStyle = '#a9f3ef'; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill(); }
});
