import { $, vetro, tela, ciclo, punta, finestra, limita, mix, Molla, fermo, caso, poi } from '../js/nucleo.js';

const presa = $('#presa'), D = tela($('#dietro')), A = tela($('#davanti')), r = caso(9);
const v = vetro($('#freccia'), `
uniform float uY,uR,uK; uniform vec2 uM,uC; uniform float uZ;
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float mappa(vec3 p){
  vec3 a=p-vec3(0.,uY,0.); a.y/=uK; a.xz*=mix(1.,uK,.6); a.xz=rot(uR)*a.xz;
  float d=box(a-vec3(0.,.48,0.),vec3(.20,.86,.20),.09); vec3 q=vec3(abs(a.x),a.yz)-vec3(.30,-.30,0.); q.xy=rot(.785)*q.xy; d=smin(d,box(q,vec3(.60,.20,.20),.09),.07);
  return min(d*.9,box(p-vec3(0.,-1.34,0.),vec3(1.02,.16,.32),.09));
}
vec3 nor(vec3 p){vec2 e=vec2(.0016,-.0016);return normalize(e.xyy*mappa(p+e.xyy)+e.yyx*mappa(p+e.yyx)+e.yxy*mappa(p+e.yxy)+e.xxx*mappa(p+e.xxx));}
void main(){
  vec2 p=((gl_FragCoord.xy-.5*R)/min(R.x*1.25,R.y)-uC)*uZ; vec3 ro=vec3(0.,.1,6.),rd=normalize(vec3(p,-2.6));
  mat2 ry=rot(uM.x*.55),rx=rot(uM.y*.32-.08); ro.yz=rx*ro.yz; rd.yz=rx*rd.yz; ro.xz=ry*ro.xz; rd.xz=ry*rd.xz;
  // fuori dalla scatola che contiene la freccia non c'è niente: quei punti, che sono quasi tutti, si saltano subito
  vec3 ir=1./rd, a=(vec3(-1.2,-1.6,-1.2)-ro)*ir, b=(vec3(1.2,1.7+max(uY,0.),1.2)-ro)*ir, lo=min(a,b), hi=max(a,b); float t0=max(max(lo.x,lo.y),lo.z), t1=min(min(hi.x,hi.y),min(hi.z,9.)); if(t0>t1){ o=vec4(0.); return; }
  float t=max(t0,3.6); bool ok=false; for(int i=0;i<62;i++){ float d=mappa(ro+rd*t); if(d<.0012*t){ok=true;break;} t+=d; if(t>t1)break; }
  if(!ok){ o=vec4(0.); return; }
  vec3 q=ro+rd*t,n=nor(q),l=normalize(vec3(-.45,.8,.6)),f=reflect(rd,n); float df=max(dot(n,l),0.),fr=pow(1.-max(dot(n,-rd),0.),4.),ao=clamp(mappa(q+n*.22)/.22,0.,1.);
  vec3 c=vec3(.016,.133,.102)*(.55+df*1.5)*mix(.45,1.,ao); vec3 cielo=mix(vec3(.10,.62,.42),vec3(.92,1.,.97),smoothstep(-.35,.75,f.y)); c+=cielo*(fr*.75+.07); c+=vec3(1.)*pow(max(dot(f,l),0.),46.)*.85; c+=vec3(.6,1.,.85)*smoothstep(.93,.99,f.x*.4+f.y*.92)*.35;
  o=vec4(pow(c,vec3(.92)),1.);
}`, { alfa: true, max: 1.6, scala: innerWidth < 700 ? .9 : 1 });

// petali: pezzi di video, foto e musica che girano intorno alla freccia
const COL = ['#ffffff', '#04221a', '#ff5a5a', '#ffd15c', '#0f9f6a', '#d7fff0'], P = Array.from({ length: innerWidth < 700 ? 20 : 34 }, (_, i) => ({ g: r() * 6.283, d: .34 + r() * .8, y: (r() - .5) * 1.25, z: r() * 2 - 1, s: .5 + r() * .85, a: r() * 6, b: r() * 6, va: (r() - .5) * 1.6, vb: (r() - .5) * 1.9, v: .10 + r() * .16, tipo: i % 5, c: COL[i % 6], k: 0 }));
/** Ogni petalo si dipinge una volta; poi vola la sua figurina. */
function petalo(x, p, px, py, s, op) {
  const ca = Math.cos(p.a), cb = Math.cos(p.b); p.f ??= figurina(p); x.save(); x.globalAlpha = op; x.translate(px, py); x.rotate(p.a * .5); x.transform(cb, Math.sin(p.b) * .28, 0, .35 + .65 * Math.abs(ca), 0, 0); x.scale(s, s); x.drawImage(p.f, -FL, -FL, FL * 2, FL * 2); x.restore();
}
const FL = 50;
function figurina(p) {
  const c = document.createElement('canvas'), k = Math.min(2, (devicePixelRatio || 1) * 1.3); c.width = c.height = Math.ceil(FL * 2 * k); const x = c.getContext('2d'); x.scale(k, k); x.translate(FL, FL); x.fillStyle = p.c; const inv = p.c === '#04221a' || p.c === '#0f9f6a' ? '#fff' : '#04221a'; x.beginPath();
  if (p.tipo === 0) { x.roundRect(-46, -27, 92, 54, 9); x.fill(); x.fillStyle = inv; x.beginPath(); x.moveTo(-8, -12); x.lineTo(13, 0); x.lineTo(-8, 12); x.fill(); }
  else if (p.tipo === 1) { x.roundRect(-22, -39, 44, 78, 9); x.fill(); x.fillStyle = inv; x.beginPath(); x.arc(0, 8, 9, 0, 7); x.fill(); x.fillRect(-13, -29, 18, 4); }
  else if (p.tipo === 2) { for (let i = -4; i <= 4; i++) { const h = 9 + 27 * Math.abs(Math.sin(i * 1.7 + p.d * 9)); x.roundRect(i * 10 - 3, -h, 6, h * 2, 3); } x.fill(); }
  else if (p.tipo === 3) { x.ellipse(-9, 20, 13, 10, -.4, 0, 7); x.fill(); x.fillRect(1, -30, 5, 50); x.beginPath(); x.moveTo(1, -30); x.quadraticCurveTo(24, -22, 23, 0); x.quadraticCurveTo(15, -13, 1, -13); x.fill(); }
  else { x.roundRect(-31, -31, 62, 62, 8); x.fill(); x.fillStyle = inv; x.beginPath(); x.moveTo(-24, 22); x.lineTo(-5, -5); x.lineTo(6, 9); x.lineTo(13, 1); x.lineTo(24, 22); x.fill(); x.beginPath(); x.arc(13, -15, 6, 0, 7); x.fill(); } return c;
}
let risucchio = 0, tira = false, fatto = 0; const giu = new Molla(2.4, 90, 11); giu.a = 0; const giro = new Molla(-2.2, 24, 6); giro.a = 0;
ciclo(presa, (t, dt) => {
  const { w, h } = D, stretto = w < 900, S = Math.min(w * .8, h), cx = w / 2, cy = h * (stretto ? .47 : .44); D.x.clearRect(0, 0, w, h); A.x.clearRect(0, 0, w, h);
  risucchio = limita(risucchio + (tira ? dt * 1.15 : -dt * .9)); if (tira && risucchio >= 1) { tira = false; giu.v = -7.5; fatto = 1; const m = $('#risposta'); if (m.dataset.ok) m.textContent = m.dataset.ok; } fatto *= Math.exp(-dt * 2);
  const e = risucchio * risucchio;
  for (const p of P) {
    if (!fermo) { p.g += p.v * dt * (1 + e * 26); p.a += p.va * dt * (1 + e * 5); p.b += p.vb * dt * (1 + e * 5); p.y -= dt * .035 * p.s; if (p.y < -.72) p.y = .72; }
    const R = p.d * Math.max(w * .5, S * .62) * (1 - e), px = cx + Math.cos(p.g) * R + (punta.sx / w - .5) * -46 * p.z, py = mix(cy + p.y * h * .8 + Math.sin(p.g * 1.4) * 34, cy + S * .10, e), z = Math.sin(p.g), s = p.s * (1.05 + z * .45) * (1 - e * .96) * (S / 820);
    petalo(z > 0 ? A.x : D.x, p, px, py, s, limita((1 - risucchio) * 6) * (z > 0 ? 1 : .8));
  }
  const y = giu.passo(dt); giro.passo(dt); v?.disegna(t, { uY: Math.max(-.34, y + (fermo ? 0 : Math.sin(t * 1.4) * .05) + e * .42), uR: giro.x + (fermo ? 0 : Math.sin(t * .5) * .12), uK: 1 + limita(giu.v * .03, -.16, .16), uM: [(punta.sx / w - .5) * 2, (punta.sy / h - .5) * 2], uC: [0, .5 - cy / h - .02], uZ: stretto ? 2.0 : 1.62 });
});

const SITI = [[/(youtube\.com|youtu\.be)/, 'YouTube', 'Video fino a 8K, se esiste, oppure solo l’audio.'], [/tiktok\.com/, 'TikTok', 'Serve il tuo accesso, poi arriva il file originale senza filigrana.'], [/instagram\.com/, 'Instagram', 'Reel e post pubblici, senza accesso.'], [/(facebook\.com|fb\.watch)/, 'Facebook', 'Video pubblici, senza accesso.'], [/(twitter\.com|\/\/x\.com|^x\.com|www\.x\.com)/, 'X', 'Video dei post pubblici.'], [/soundcloud\.com/, 'SoundCloud', 'Solo audio, come l’originale.'], [/reddit\.com|redd\.it/, 'Reddit', 'Serve il tuo accesso: Reddit ha chiuso quello anonimo.'], [/vimeo\.com/, 'Vimeo', 'Serve il tuo accesso.']];
$('#incolla').addEventListener('submit', e => {
  e.preventDefault(); const l = $('#link').value.trim(), m = $('#risposta'); if (!/\.[a-z]{2,}/i.test(l)) { m.dataset.ok = ''; m.textContent = l ? 'Questo non sembra un link: deve avere un indirizzo, per esempio youtu.be/…' : 'Incolla prima un link.'; $('#link').focus(); return; }
  const s = SITI.find(([x]) => x.test(l.toLowerCase())); m.dataset.ok = `${s ? `${s[1]}, riconosciuto. ${s[2]}` : 'Sito non tra i più noti: il motore ne conosce oltre mille, di solito va.'} Per scaricare davvero serve l’app.`; m.textContent = 'Guardo da dove arriva…'; tira = true;
});

// ------------------------------------------------------------------ la stessa scena a risoluzioni diverse
const RIS = [144, 240, 360, 480, 720, 1080, 2160, 4320], sc = $('#scena'), ql = $('#ql'), qo = $('#qo');
let s2 = null; const accendi = poi(() => { s2 = vetro(sc, `uniform float uH; uniform vec2 uM;
float prato(float x,float k){return fbm(vec2(x*k,k*3.1))*.5+fbm(vec2(x*k*3.,k))*.2;}
void main(){ float a=R.x/R.y; vec2 g=vec2(floor(uH*a),uH); vec2 u=(floor(uv*g)+.5)/g; vec2 p=vec2((u.x-.5)*a,u.y); vec2 s=vec2(.22+uM.x*.03,.60);
  vec3 c=mix(vec3(1.,.72,.42),vec3(.13,.36,.56),smoothstep(.42,1.,p.y)); c=mix(c,vec3(1.,.42,.40),smoothstep(.70,.46,p.y)*.55); float d=length(p-s); c+=vec3(1.,.8,.5)*exp(-d*7.)*.7; c=mix(c,vec3(1.,.95,.80),smoothstep(.082,.079,d));
  float n=fbm(vec2(p.x*2.+T*.02,p.y*7.)); c=mix(c,vec3(1.,.86,.76),smoothstep(.52,.75,n)*smoothstep(.5,.9,p.y)*.7);
  for(int i=0;i<5;i++){ float k=float(i),h=.50-k*.072+prato(p.x+k*4.+uM.x*.02*(k+1.),1.1+k*.55)*(.20-k*.018); float al=smoothstep(h+.002,h-.002,p.y); vec3 m=mix(vec3(.42,.42,.55),vec3(.02,.13,.10),k/4.); m*=.85+.3*fbm(p*vec2(30.,60.)*(1.+k*.4)); if(k>2.5){ float t=abs(fract(p.x*(26.-k*3.))-.5); float q=h+.055*(1.-t*2.2)*(.6+h1(floor(p.x*(26.-k*3.)))); al=max(al,smoothstep(q+.003,q-.003,p.y)); } c=mix(c,m,al); }
  for(int i=0;i<6;i++){ float k=float(i); vec2 b=p-vec2(-.42+k*.07+.02*sin(k*3.)+T*.006,.80+.03*sin(k*2.3)); float w=abs(b.x)*.55-.010-abs(sin(T*4.+k))*.006; c=mix(c,vec3(.05,.10,.14),smoothstep(.0035,.0015,abs(b.y-w))*step(abs(b.x),.019)); }
  o=vec4(c,1.); }`, { max: 1.5 }); });
let ris = 240; ciclo($('#scatti'), (t, dt) => { accendi(); const m = RIS[+ql.value]; ris = mix(ris, m, 1 - Math.exp(-dt * 9)); if (!s2) return; s2.calma = Math.abs(ris - m) < 1 && Math.abs(punta.vx) < 4; s2.disegna(t, { uH: Math.min(ris * .42, sc.height), uM: [(punta.sx / finestra.w - .5) * 2, 0] }); });
ql.addEventListener('input', () => { const n = RIS[+ql.value]; qo.textContent = n === 2160 ? '4K' : n === 4320 ? '8K' : `${n}p`; });
