import { $, vetro, ciclo, corsa, punta, finestra, limita, mix, tratto, dolce, Molla, fermo, misure, poi } from '../js/nucleo.js';

// un film inventato: una strada di sera, disegnata pixel per pixel
const FILM = `uniform vec2 uM; uniform float uT2;
float colle(float x,float s){ return (fbm(vec2(x,s))-.35)*.9; }
void main(){
  float a=R.x/R.y,t=uT2; vec2 p=vec2((uv.x-.5)*a,uv.y-.5); p.x+=uM.x*.03; float H=.04+uM.y*.01; vec3 c=mix(vec3(1.,.60,.34),vec3(.10,.13,.36),smoothstep(H-.02,.52,p.y)); c=mix(c,vec3(.86,.24,.46),exp(-pow((p.y-.17)*7.,2.))*.62);
  vec2 s=vec2(-.13,.115); float d=length(p-s); c+=vec3(1.,.55,.25)*exp(-d*4.2)*.75; float sol=smoothstep(.105,.102,d); sol*=1.-smoothstep(.0,.004,sin((p.y-s.y)*170.)-.35)*step(p.y,s.y); c=mix(c,mix(vec3(1.,.40,.36),vec3(1.,.93,.66),smoothstep(-.1,.1,p.y-s.y)),sol);
  float n=fbm(vec2(p.x*1.7+t*.012,p.y*9.)); c=mix(c,vec3(1.,.62,.52),smoothstep(.50,.72,n)*smoothstep(.05,.3,p.y)*.55);
  for(int i=0;i<3;i++){ float k=float(i); float h=H+.022+colle(p.x*(1.1+k*.8)+t*.010*(1.+k)+k*9.,k)*(.17-.045*k); c=mix(c,mix(vec3(.46,.20,.42),vec3(.13,.07,.20),k/2.),smoothstep(h+.002,h-.002,p.y)); }
  if(p.y<H){ float z=.10/(H-p.y+.004); vec2 w=vec2((p.x+.0)*z,z); float v=w.y+t*5.5; float cu=sin(v*.045)*z*.045; w.x-=cu-sin(t*5.5*.045)*.0; vec3 e=mix(vec3(.12,.07,.16),vec3(.17,.10,.19),vn(w*vec2(3.,1.2)+vec2(0.,t*6.6)));
    float st=smoothstep(.565,.555,abs(w.x)); vec3 as=vec3(.105,.095,.14)*(1.+.18*vn(vec2(w.x*40.,v*9.))); as=mix(as,vec3(1.,.93,.80),smoothstep(.024,.017,abs(w.x))*step(.5,fract(v*.35))); as=mix(as,vec3(.95,.84,.72),smoothstep(.016,.010,abs(abs(w.x)-.50))); e=mix(e,as,st); e+=vec3(1.,.52,.30)*exp(-abs(p.x-s.x)*5.)*.30*exp(-(H-p.y)*6.); e+=vec3(1.,.9,.65)*smoothstep(.5,.0,length(vec2(p.x*.9,(p.y+.47)*.8)))*.30; c=mix(e,c*.9,smoothstep(.02,.0,H-p.y)*.6); }
  for(int i=0;i<7;i++){ float k=fract(float(i)/7.+t*.115),z=mix(9.,.45,pow(k,.55)); for(int l=-1;l<=1;l+=2){ float x=float(l)*.80/z+sin((z*.10+t*5.5)*.045)*.0,y0=H-.10/z*1.; float hh=.62/z; vec2 q=p-vec2(x,y0); float pal=smoothstep(.013/z+.001,.012/z,abs(q.x))*step(0.,q.y)*step(q.y,hh); vec2 b=q-vec2(-float(l)*.11/z,hh); pal=max(pal,smoothstep(.013/z+.001,.012/z,abs(b.y))*step(abs(b.x),.11/z)); c=mix(c,vec3(.045,.03,.07),pal); float lu=length(q-vec2(-float(l)*.20/z,hh-.012/z)); c+=vec3(1.,.80,.48)*exp(-lu*z*13.)*.85; } }
  c*=1.-.28*pow(length(uv-.5)*1.25,3.); c+=(h2(gl_FragCoord.xy+T)-.5)/70.; o=vec4(c,1.);
}`;
const v = vetro($('#pellicola'), FILM, { max: 1.35 }), sala = $('#sala'), rat = $('#ratio'), h1 = $('h1'), film = $('.film', sala), angoli = ['.a1', '.a2', '.a3', '.a4'].map(a => $(a, sala)), primaP = $('.prima', sala), dopoP = $('.dopo', sala), stile = (e, k, v) => { const n = '_' + k; if (e[n] !== v) e.style[k] = e[n] = v; };
ciclo(sala, t => {
  const p = dolce(tratto(.10, .72, corsa(sala))), W = finestra.w, H = finestra.h, h0 = H * .80, w0 = Math.min(h0 * 9 / 20, W * .62), h = mix(w0 * 20 / 9, H, p), w = mix(w0, W, p), V = (H - h) / 2, O = (W - w) / 2, v1 = V.toFixed(1), o1 = O.toFixed(1);
  stile(film, 'clipPath', `inset(${v1}px ${o1}px round ${mix(34, 0, p).toFixed(1)}px)`); angoli.forEach((a, i) => stile(a, 'transform', `translate(${i % 2 ? -o1 : o1}px,${i > 1 ? -v1 : v1}px)`));
  stile(h1, 'fontWeight', Math.round(mix(100, 900, p) / 8) * 8); stile(h1, 'transform', `scale(${mix(Math.min(.9, w0 * .92 / (W * .305)), W < 760 ? .82 : .86, p).toFixed(4)})`); stile(primaP, 'opacity', (1 - tratto(.05, .35, p)).toFixed(3)); stile(dopoP, 'opacity', tratto(.8, 1, p).toFixed(3));
  // si calcola solo la parte di film che si vede dentro il telefono
  if (v) v.ritaglio = p < 1 ? [O, V, w, h] : null;
  const r = p > .98 ? '16:9' : p < .02 ? '9:20' : `${Math.round(w / h * 9)}:9`; if (rat._t !== r) rat.textContent = rat._t = r; v?.disegna(t, { uT2: t, uM: [(punta.sx / W - .5) * 2, (punta.sy / H - .5) * 2] });
});

// ------------------------------------------------------------------ touchpad, cursore e comandi del video
const pad = $('#tocco'), tv = $('#tv'), cur = $('.cur', tv), mtv = misure(tv), tempo = $('#tempo'), accendi = poi(() => { v2 = vetro($('#film2'), FILM, { max: 1, scala: .8 }); }), cx = new Molla(.5, 300, 28), cy = new Molla(.5, 300, 28); let v2 = null, ul = null, va = true, ora = 20, vero = 20, mosso = 0;
pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); ul = [e.clientX, e.clientY]; mosso = 0; });
pad.addEventListener('pointermove', e => { const r = pad.getBoundingClientRect(); pad.style.setProperty('--x', `${e.clientX - r.left}px`); pad.style.setProperty('--y', `${e.clientY - r.top}px`); if (ul) { const dx = (e.clientX - ul[0]) / r.width, dy = (e.clientY - ul[1]) / r.height; mosso += Math.abs(dx) + Math.abs(dy); cx.a = limita(cx.a + dx * .9, 0, .97); cy.a = limita(cy.a + dy * .9, 0, .95); } ul = [e.clientX, e.clientY]; });
pad.addEventListener('pointerleave', () => { ul = null; });
const pausa = () => { va = !va; $('#play').textContent = va ? 'Pausa' : 'Riprendi'; }; pad.addEventListener('click', () => { if (mosso < .04) pausa(); });
$('#play').addEventListener('click', pausa); $('#meno').addEventListener('click', () => { ora = Math.max(0, ora - 10); }); $('#piu').addEventListener('click', () => { ora = Math.min(120, ora + 10); }); $('#intero').addEventListener('click', e => { const s = tv.classList.toggle('intero'); e.currentTarget.setAttribute('aria-pressed', String(s)); });
ciclo(tv, (t, dt) => { accendi(); if (va && !fermo) ora = (ora + dt) % 120; vero = mix(vero, ora, 1 - Math.exp(-dt * 8)); stile(tempo, 'transform', `scaleX(${(vero / 120).toFixed(4)})`); stile(cur, 'transform', `translate(${(cx.passo(dt) * mtv.w).toFixed(1)}px,${(cy.passo(dt) * mtv.h).toFixed(1)}px)`); v2?.disegna(t, { uT2: vero, uM: [0, 0] }); });
