import { $, $$, vetro, tela, ciclo, corsa, punta, finestra, limita, mix, Molla, fermo, dito, appena, numero } from '../js/nucleo.js';

// ------------------------------------------------------------------ la pagina storta
const banco = $('#banco'), piano = $('#piano'), gradi = $('#gradi'), stato = $('#stato'), h1 = $('h1');
const ang = new Molla(-9, 46, 9), bolla = new Molla(1, 30, 5.2); ang.a = -4.2; let sens = null, mosso = false, inPiano = false;
addEventListener('pointermove', () => { mosso = true; }, { once: true, passive: true });
const senti = () => addEventListener('deviceorientation', e => { if (e.gamma === null) return; const o = screen.orientation?.angle || 0; sens = limita(o === 90 ? e.beta : o === 270 ? -e.beta : e.gamma, -30, 30) * .4; }, { passive: true });
if (dito) {
  stato.textContent = 'Questa pagina è storta. Inclina il telefono per metterla in piano.';
  if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { const b = $('#permesso'); b.hidden = false; b.addEventListener('click', async () => { if (await DeviceOrientationEvent.requestPermission() === 'granted') senti(); b.hidden = true; }); } else senti();
}
const v = vetro($('#fiala'), `
uniform float uX, uV, uF;
float cap(vec2 p,float l,float r){ return length(vec2(max(abs(p.x)-l,0.),p.y))-r; }
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/R.y; float asp=R.x/R.y, l=asp*.5-.5, d=cap(p,l,.485); float al=smoothstep(2./R.y,-2./R.y,d);
  float ny=p.y/.485, giro=sqrt(max(0.,1.-ny*ny));
  vec2 bp=p-vec2(uX*(l-.35),.075-.05*abs(uX)); bp.x-=bp.y*uV*.22; float w=.012*sin(T*3.+p.x*14.)+.02*uV*sin(p.x*9.);
  float b=length(bp/vec2(1.62+abs(uV)*.5,.86))-.335+w; float bb=smoothstep(.012,-.012,b);
  vec2 rf=p+normalize(bp+1e-4)*smoothstep(0.,-.12,b)*-.07;
  vec3 c=mix(vec3(.20,.62,.24),vec3(.78,.94,.29),smoothstep(-.95,.35,ny)); c=mix(c,vec3(.93,1.,.62),smoothstep(.35,.95,ny)*.75);
  c*=.80+.32*fbm(vec2(rf.x*2.4-T*.05,rf.y*5.)); c+=vec3(.9,1.,.5)*pow(max(0.,1.-abs(ny+.62)*4.),2.)*.24;
  float tc=smoothstep(.022,.014,abs(abs(rf.x)-.66)); c=mix(c,vec3(.07,.09,.05),tc*.92);
  float tc2=smoothstep(.007,.004,abs(abs(rf.x)-1.06)); c=mix(c,vec3(.07,.09,.05),tc2*.7);
  vec3 a=mix(vec3(.93,1.,.80),vec3(.72,.90,.42),smoothstep(.5,-.6,bp.y/.3)); a+=vec3(1.)*smoothstep(.10,.0,abs(length((bp-vec2(-.12,.11))/vec2(1.5,.55))-.16))*.35;
  a=mix(a,vec3(.16,.36,.12),smoothstep(-.05,.0,b)*.75); a=mix(a,vec3(.07,.09,.05),tc*.55); c=mix(c,a,bb);
  c+=vec3(1.)*smoothstep(.05,.0,abs(ny-.72))*.55*smoothstep(l+.2,l-.3,abs(p.x)); c*=.62+.38*pow(giro,.5);
  c+=vec3(.78,.94,.29)*uF*.35; c=mix(c,vec3(.95),smoothstep(-.024,-.006,d)*.55); o=vec4(c*al,al);
}`, { alfa: true, max: 1.5 });
let f = 0, decimi = -1, grosso = 0;
ciclo(banco, (t, dt) => {
  ang.a = sens ?? (mosso && !dito ? limita((punta.x / finestra.w - .5) * 2, -1, 1) * 7 : -4.2 + Math.sin(t * .7) * (fermo ? 0 : 1.3));
  const a = ang.passo(dt); bolla.a = limita(-a / 7.5, -1, 1); const pv = bolla.v; bolla.passo(dt);
  piano.style.transform = `rotate(${a.toFixed(3)}deg)`; const si = Math.abs(a) < .34;
  const n = Math.round(Math.abs(a) * 10); if (n !== decimi) { decimi = n; gradi.textContent = `${(n / 10).toFixed(1).replace('.', ',')}°`; }
  // il titolo si reimpagina solo quando lo spessore è cambiato abbastanza da vedersi
  const s = Math.round(mix(900, 100, limita(Math.abs(a) / 5)) / 8) * 8; if (s !== grosso) h1.style.fontWeight = grosso = s;
  if (si !== inPiano) { inPiano = si; banco.classList.toggle('bolla', si); stato.textContent = si ? 'In bolla. Adesso è dritta.' : dito ? 'Inclina il telefono per metterla in piano.' : 'Porta il puntatore al centro per metterla in piano.'; if (si) { f = 1; if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(14); } }
  f *= Math.exp(-dt * 2.4); v?.disegna(t, { uX: bolla.x, uV: limita(pv * .35, -1, 1), uF: f });
});

// ------------------------------------------------------------------ venti strumenti
const cas = $('#cassetta'), ul = $('#tamburo ul'), voci = $$('li', ul), q = tela($('#quadrante')); voci.forEach((l, i) => l.style.setProperty('--i', i));
const G = '#c8f04a', W = '#f4f6ee', D = '#54575d'; let cor = -1, da = 0;
const arco = (x, r, a, b, w, c) => { x.beginPath(); x.arc(0, 0, r, a, b); x.lineWidth = w; x.strokeStyle = c; x.lineCap = 'round'; x.stroke(); };
const riga = (x, a, b, c, d, w, k) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.lineWidth = w; x.strokeStyle = k; x.lineCap = 'round'; x.stroke(); };
const testo = (x, t, y, s, c = W) => { x.font = `700 ${s}px livella`; x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 0, y); };
const lancetta = (min, max, unita, val) => (x, R, t, k) => {
  const a0 = Math.PI * .78, a1 = Math.PI * 2.22, z = val(t), n = (z - min) / (max - min); for (let i = 0; i <= 40; i++) { const a = mix(a0, a1, i / 40), g = i % 5 ? .84 : .78; riga(x, Math.cos(a) * R * g, Math.sin(a) * R * g, Math.cos(a) * R * .9, Math.sin(a) * R * .9, i % 5 ? 2 : 4, i / 40 < n * k ? G : D); }
  const a = mix(a0, a1, n * k); riga(x, -Math.cos(a) * R * .1, -Math.sin(a) * R * .1, Math.cos(a) * R * .7, Math.sin(a) * R * .7, R * .025, W); x.beginPath(); x.arc(0, 0, R * .05, 0, 7); x.fillStyle = G; x.fill(); testo(x, numero(z, { max: z < 100 ? 1 : 0 }), R * .42, R * .2); testo(x, unita, R * .6, R * .095, G);
};
const onda = (f1, f2) => (x, R, t, k) => { x.beginPath(); for (let i = -60; i <= 60; i++) { const u = i / 60, y = (Math.sin(u * f1 + t * 5) + Math.sin(u * f2 - t * 7.3) * .5) * R * .28 * k * (1 - u * u); x.lineTo(u * R * .86, y); } x.lineWidth = R * .022; x.strokeStyle = G; x.lineJoin = 'round'; x.stroke(); };
const anello = (secondi, testoF) => (x, R, t, k) => { arco(x, R * .78, 0, 6.283, R * .03, D); arco(x, R * .78, -1.571, -1.571 + (t % secondi) / secondi * 6.283 * k, R * .05, G); testo(x, testoF(t), 0, R * .27); };
const due = n => String(Math.floor(n)).padStart(2, '0');
const S = [
  (x, R, t, k) => { arco(x, R * .8, 0, 6.283, 3, D); arco(x, R * .36, 0, 6.283, 3, W); const m = [Math.sin(t * .9) * R * .3 * (1.2 - k), Math.cos(t * .7) * R * .24 * (1.2 - k)]; riga(x, -R * .8, 0, R * .8, 0, 1.5, D); riga(x, 0, -R * .8, 0, R * .8, 1.5, D); x.beginPath(); x.arc(...m, R * .3, 0, 7); x.fillStyle = G; x.fill(); },
  (x, R, t, k) => { x.beginPath(); x.roundRect(-R * .8, -R * .2, R * 1.6, R * .4, R * .2); x.fillStyle = G; x.fill(); x.beginPath(); x.ellipse(Math.sin(t) * R * .4 * k, -R * .03, R * .25, R * .14, 0, 0, 7); x.fillStyle = '#f7ffe0'; x.fill(); for (const a of [-.32, .32]) riga(x, a * R, -R * .19, a * R, R * .19, 5, '#17181a'); },
  (x, R, t, k) => { const a = -(.9 + Math.sin(t * .6) * .7) * k; for (let i = 0; i <= 36; i++) { const b = -i / 36 * Math.PI; riga(x, Math.cos(b) * R * (i % 6 ? .8 : .74), Math.sin(b) * R * (i % 6 ? .8 : .74), Math.cos(b) * R * .86, Math.sin(b) * R * .86, 3, i / 36 * Math.PI < -a ? G : D); } riga(x, 0, 0, R * .86, 0, 4, W); riga(x, 0, 0, Math.cos(a) * R * .8, Math.sin(a) * R * .8, 6, G); testo(x, `${Math.round(-a * 57.3)}°`, R * .34, R * .3); },
  (x, R, t, k) => { const s = R * .052; for (let i = -16; i <= 16; i++) { const l = i % 10 ? i % 5 ? .16 : .26 : .38; riga(x, i * s, -R * .1, i * s, -R * .1 + R * l * k, 2.5, i % 10 ? W : G); } riga(x, -R * .85, -R * .1, R * .85, -R * .1, 3, W); testo(x, 'mm', R * .5, R * .16, G); },
  (x, R, t, k) => { x.save(); x.rotate(Math.sin(t * .5) * .8 * k); for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283; riga(x, Math.cos(a) * R * .8, Math.sin(a) * R * .8, Math.cos(a) * R * .87, Math.sin(a) * R * .87, i % 18 ? 1.8 : 5, i % 18 ? D : W); } 'NESO'.split('').forEach((c, i) => { x.save(); x.rotate(i * Math.PI / 2); testo(x, c, -R * .66, R * .15, i ? W : G); x.restore(); }); x.restore(); x.beginPath(); x.moveTo(0, -R * .48); x.lineTo(R * .1, 0); x.lineTo(-R * .1, 0); x.fillStyle = '#ff453a'; x.fill(); x.beginPath(); x.moveTo(0, R * .48); x.lineTo(R * .1, 0); x.lineTo(-R * .1, 0); x.fillStyle = W; x.fill(); },
  lancetta(0, 200, 'µT', t => 48 + Math.max(0, Math.sin(t * 1.3)) ** 3 * 110), onda(26, 61), lancetta(960, 1050, 'hPa', t => 1013 + Math.sin(t * .4) * 5), lancetta(0, 160, 'km/h', t => 62 + Math.sin(t * .8) * 34), lancetta(20, 110, 'dB', t => 52 + Math.abs(Math.sin(t * 5) * Math.sin(t * 1.7)) * 34), lancetta(-50, 50, 'cent dal LA', t => Math.sin(t * 1.2) * 26 * Math.exp(-((t * .25) % 1) * 3)), onda(14, 14),
  (x, R, t, k) => { const a = Math.sin(t * Math.PI * 1.6) * .55 * k; x.beginPath(); x.moveTo(-R * .42, R * .72); x.lineTo(-R * .2, -R * .7); x.lineTo(R * .2, -R * .7); x.lineTo(R * .42, R * .72); x.closePath(); x.lineWidth = 4; x.strokeStyle = D; x.stroke(); x.save(); x.translate(0, R * .52); x.rotate(a); riga(x, 0, 0, 0, -R * 1.18, 6, W); x.beginPath(); x.roundRect(-R * .1, -R * .86, R * .2, R * .17, 8); x.fillStyle = G; x.fill(); x.restore(); testo(x, '96', R * .64, R * .12, W); },
  (x, R, t, k) => { const g = x.createRadialGradient(0, R * .3, 0, 0, R * .3, R * 1.1); g.addColorStop(0, `rgba(244,255,200,${(.75 + Math.sin(t * 9) * .05) * k})`); g.addColorStop(1, 'rgba(200,240,74,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-R * .12, R * .42); x.lineTo(-R * .72, -R * .7); x.lineTo(R * .72, -R * .7); x.lineTo(R * .12, R * .42); x.fill(); x.beginPath(); x.roundRect(-R * .15, R * .4, R * .3, R * .42, 12); x.fillStyle = W; x.fill(); },
  lancetta(0, 1200, 'lux', t => 420 + Math.sin(t * .9) * 260), anello(60, t => `${due(t / 60 % 60)}:${due(t % 60)}`), anello(20, t => `0:${due(20 - t % 20)}`),
  (x, R, t) => { testo(x, String(128 + Math.floor(t)), 0, R * .62, W); testo(x, 'tocca ovunque', R * .52, R * .1, G); }, (x, R, t) => { testo(x, numero(6240 + Math.floor(t * 1.9)), 0, R * .38, W); testo(x, 'passi', R * .36, R * .12, G); for (let i = 0; i < 2; i++) { const s = Math.sin(t * 6 + i * Math.PI); x.beginPath(); x.ellipse((i - .5) * R * .26, -R * .5 - Math.max(0, s) * R * .1, R * .07, R * .13, 0, 0, 7); x.fillStyle = s > 0 ? G : D; x.fill(); } },
  (x, R, t, k) => { for (let i = 0; i < 9; i++) { const h = (.3 + .6 * Math.abs(Math.sin(t * (.5 + i * .13) + i * 2))) * k; x.beginPath(); x.roundRect((i - 4.36) * R * .16, R * .5 - h * R, R * .11, h * R, 6); x.fillStyle = i === 8 ? G : W; x.fill(); } },
];
ciclo(cas, t => {
  const p = corsa(cas) * 19, i = Math.round(p), g = `translateZ(-460px) rotateX(${(p * 18).toFixed(2)}deg)`; if (ul._t !== g) ul.style.transform = ul._t = g; if (i !== cor) { voci[cor]?.classList.remove('si'); voci[i].classList.add('si'); cor = i; da = t; }
  const { x, w, h } = q, R = Math.min(w, h) / 2, k = fermo ? 1 : 1 - Math.pow(1 - limita((t - da) / .5), 3); x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.scale(.86 + .14 * k, .86 + .14 * k); x.globalAlpha = k; S[i](x, R * .96, fermo ? 2 : t, k); x.restore();
});

// ------------------------------------------------------------------ il peso della pagina, misurato davvero
appena($('#peso'), () => {
  const n = performance.getEntriesByType('navigation')[0], tot = performance.getEntriesByType('resource').reduce((s, e) => s + (e.encodedBodySize || 0), n?.encodedBodySize || 0) / 1024;
  if (tot > 90) { $('#pagina-kb').textContent = `${numero(Math.round(tot))} KB`; $('#b-app').style.setProperty('--s', 81 / tot); $('#b-pag').style.setProperty('--s', 1); } else $('.barre').hidden = true;
}, '-25%');
