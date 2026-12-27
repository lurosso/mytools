import { $, $$, vetro, tela, ciclo, punta, limita, mix, Molla, fermo, dentro } from '../js/nucleo.js';

// ------------------------------------------------------------------ sopra la scena vera, sotto il suo riflesso nell'acqua
const lago = $('#lago'), c = $('#acqua'), S = document.createElement('canvas'), x = S.getContext('2d', { alpha: false, willReadFrequently: true }), gocce = Array.from({ length: 10 }, () => [0, 0, -99, 0]); let gi = 0, ultima = [0, 0, 0];
const v = vetro(c, `
uniform highp sampler2DArray uS; uniform float uK, uF, uV; uniform vec4 uG[10]; uniform float uO;
// il titolo sta in uS, uno spessore per strato: quello del momento cade fra lo strato uK e il successivo
vec3 scena(vec2 u){ float m=mix(texture(uS,vec3(u,uK)).r,texture(uS,vec3(u,uK+1.)).r,uF)*uV; return mix(mix(vec3(.0431,.0471,.0549),vec3(.0824,.0941,.1098),u.y),vec3(.9333,.9451,.9569),m); }
float onda(vec2 p){ float s=0.; for(int i=0;i<10;i++){ float e=T-uG[i].z; if(e<0.||e>5.) continue; float d=length(p-uG[i].xy),f=e*.62; s+=sin((d-f)*46.)*exp(-pow((d-f)*5.5,2.))*exp(-e*1.05)*uG[i].w; } return s; }
void main(){
  float a=R.x/R.y; if(uv.y>.5){ o=vec4(scena(vec2(uv.x,(uv.y-.5)*2.)),1.); return; }
  float z=(.5-uv.y)*2.; float pr=1./(.16+z); vec2 w=vec2((uv.x-.5)*a*pr*.62,pr); vec2 q=vec2((uv.x-.5)*a,uv.y);
  float n=(vn(vec2(w.x*7.,w.y*13.+T*.55))-.5)+(vn(vec2(w.x*17.-T*.4,w.y*31.+T*.9))-.5)*.5; vec2 e=vec2(.004,0.); float h=onda(q*vec2(1.,1.9)),hx=onda((q+e.xy)*vec2(1.,1.9))-h,hy=onda((q+e.yx)*vec2(1.,1.9))-h;
  vec2 d=vec2(n*.030*z+hx*.34,n*.055*z+hy*.52+h*.018); float yy=clamp(z*1.02+d.y,0.,1.); vec3 c; c.r=scena(vec2(uv.x+d.x*1.10,yy)).r; c.g=scena(vec2(uv.x+d.x,yy)).g; c.b=scena(vec2(uv.x+d.x*.90,yy)).b;
  float lum=dot(c,vec3(.33)); vec3 ac=mix(vec3(.87,.91,.94),vec3(.50,.60,.70),z); c=mix(ac,vec3(.045,.05,.06),smoothstep(.12,.72,lum)*mix(.98,.80,z)); c+=vec3(1.)*pow(clamp(.5+hx*9.+hy*6.+n*.35,0.,1.),7.)*.42*(.4+z); c-=smoothstep(.012,.0,z)*.35; o=vec4(c,1.);
}`, { max: 1.5 });
const spr = new Molla(0, 40, 8); let pronto = false; document.fonts.load('100 100px specchio').then(() => { pronto = true; });
// Il titolo cambia spessore di continuo: trentatré spessori si dipingono una volta ciascuno, quando servono, e restano sulla scheda grafica.
const SP = 33, fatti = new Uint8Array(SP); let strati = null;
function tendi(w, h) {
  const g = v.g; if (strati) g.deleteTexture(strati); S.width = w; S.height = h; fatti.fill(0); strati = g.createTexture(); g.activeTexture(g.TEXTURE6); g.bindTexture(g.TEXTURE_2D_ARRAY, strati); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.R8, w, h, SP);
  for (const [k, q] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, q);
}
function spessore(i) {
  if (fatti[i]) return; fatti[i] = 1; const g = v.g, w = S.width, h = S.height; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.font = `${100 + i * 25} 200px specchio`;
  const s = w * .90 / x.measureText('Specchio').width, alt = Math.min(2.1, h * .60 / (200 * s * .72)); x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.translate(w * .05, h + 1); x.scale(s, s * alt); x.fillText('Specchio', 0, 0);
  g.activeTexture(g.TEXTURE6); g.bindTexture(g.TEXTURE_2D_ARRAY, strati); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, g.RED, g.UNSIGNED_BYTE, S); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
}
const goccia = (a, b, f) => { gocce[gi] = [a, b, fermo ? 8 - .6 : performance.now() / 1000, f]; gi = (gi + 1) % 10; };
ciclo(lago, t => {
  if (!v) return; const w = Math.min(1400, Math.round(v.c.width)), h = Math.round(w * v.h * .5 / v.w); if (!strati || S.width !== w || S.height !== h) tendi(w, h); const q = limita(.5 + Math.sin(t * .6) * .5) * (SP - 1), k = Math.min(SP - 2, Math.floor(q)); if (pronto) { spessore(k); spessore(k + 1); }
  const d = dentro(lago), a = v.w / v.h; if (d.sopra && d.y > .5) { const px = (d.x - .5) * a, py = 1 - d.y, k = Math.hypot(px - ultima[0], py - ultima[1]); if (k > .055 && t - ultima[2] > .11) { goccia(px, py * 1.9, limita(k * 4, .25, 1)); ultima = [px, py, t]; } }
  if (!fermo && t - ultima[2] > 2.6) { goccia((Math.random() - .5) * a * .8, (.1 + Math.random() * .3) * 1.9, .8); ultima[2] = t; } v.disegna(t, { uG: gocce.flat(), uS: 6, uK: k, uF: q - k, uV: +pronto });
});
lago.addEventListener('pointerdown', e => { const r = lago.getBoundingClientRect(), y = 1 - (e.clientY - r.top) / r.height; if (y < .5) goccia(((e.clientX - r.left) / r.width - .5) * r.width / r.height, y * 1.9, 1.7); });

// ------------------------------------------------------------------ una lavagna, molti schermi
const L = tela($('#lavagna'), { max: 1.5 }), R = $$('.ricevi').map(b => ({ b, t: tela($('canvas', b), { max: 1 }) })), chi = $('#chi'), tratti = []; let giu = false, tinta = 0, sporca = true; const TI = ['#ffffff', '#7fb0ff', '#ffb27a', '#8fe3b4', '#ff9ad0'];
const pos = e => { const r = L.c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
L.c.addEventListener('pointerdown', e => { giu = true; L.c.setPointerCapture(e.pointerId); tratti.push({ c: TI[tinta++ % 5], p: [pos(e)] }); if (tratti.length > 40) tratti.shift(); sporca = true; }); L.c.addEventListener('pointermove', e => { cur = pos(e); if (giu) { tratti.at(-1).p.push(cur); sporca = true; } }); for (const n of ['pointerup', 'pointercancel']) L.c.addEventListener(n, () => { giu = false; });
let cur = [.7, .4]; const saluto = [[.12, .3, .12, .7], [.12, .5, .24, .5], [.24, .3, .24, .7]]; tratti.push({ c: '#fff', p: Array.from({ length: 60 }, (_, i) => [.1 + i / 59 * .5, .52 + Math.sin(i * .42) * .16 * (1 - i / 80)]) });
const stato = () => { const n = R.filter(r => r.b.getAttribute('aria-pressed') === 'true').length; chi.textContent = n ? `${n === 1 ? 'Guarda uno schermo' : `Guardano ${['', '', 'due', 'tre', 'quattro'][n]} schermi`}. Specchio codifica l’immagine una volta sola, con la scheda video, per tutti. Tocca uno schermo per accenderlo o spegnerlo.` : 'Non guarda nessuno: Specchio si ferma e non consuma niente.'; }; stato();
R.forEach(({ b }) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); stato(); }));
// La lavagna e le sue copie si ridipingono solo quando qualcuno disegna. Il puntatore è un elemento a parte sopra ogni schermo: spostarlo non costa niente.
const frecce = [{ t: L }, ...R].map(({ t }) => { const v = document.createElement('span'), s = document.createElement('i'); v.className = 'sopra-l'; v.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="-1 -1 15 22"><path d="M0 0V17L4 13.5L7 20L10 18.6L7 12.4L12.4 12Z"/></svg>'; v.append(s); t.c.after(v); t.misura = () => { sporca = true; }; return { t, v, s, p: '' }; });
function dipingi() {
  const { x: y, w, h } = L, g = y.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#22384e'); g.addColorStop(1, '#0f1720'); y.fillStyle = g; y.fillRect(0, 0, w, h); y.fillStyle = 'rgba(255,255,255,.07)'; y.fillRect(0, h * .94, w, h * .06); for (let i = 0; i < 5; i++) { y.fillStyle = TI[i]; y.beginPath(); y.arc(w / 2 + (i - 2) * h * .062, h * .97, h * .015, 0, 7); y.fill(); }
  y.lineCap = y.lineJoin = 'round'; y.lineWidth = Math.max(3, h * .017); for (const s of tratti) { y.beginPath(); s.p.forEach(([a, b], i) => i ? y.lineTo(a * w, b * h) : y.moveTo(a * w, b * h)); y.strokeStyle = s.c; y.stroke(); }
  for (const f of frecce) { const r = f.t, sc = f.t === L ? 1 : Math.min(r.w / w, r.h / h), k = h / 300 * sc; f.W = w * sc; f.H = h * sc; f.x = (r.w - f.W) / 2 - k; f.y = (r.h - f.H) / 2 - k; f.v.style.height = `${r.h}px`; f.s.style.width = `${15 * k}px`; f.s.style.height = `${22 * k}px`; if (f.t !== L) { r.x.fillStyle = '#000'; r.x.fillRect(0, 0, r.w, r.h); r.x.drawImage(L.c, (r.w - f.W) / 2, (r.h - f.H) / 2, f.W, f.H); } }
}
ciclo($('#regia'), t => {
  if (sporca) { sporca = false; dipingi(); } if (!fermo && performance.now() / 1000 - punta.quando > 3) cur = [.5 + Math.sin(t * .7) * .3, .45 + Math.sin(t * 1.1) * .25];
  for (const f of frecce) { const p = `translate(${(f.x + cur[0] * f.W).toFixed(1)}px,${(f.y + cur[1] * f.H).toFixed(1)}px)`; if (p !== f.p) f.s.style.transform = f.p = p; }
});
