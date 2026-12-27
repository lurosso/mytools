import { $, $$, vetro, tela, ciclo, corsa, punta, finestra, limita, mix, tratto, dolce, Molla, fermo } from '../js/nucleo.js';

const velo = $('.velo'), cursore = $('#buio'), fase = $('#fase'), h1 = $('h1'), cielo = $('#cielo');
const v = vetro($('#luna'), `
uniform float uB; uniform vec2 uM;
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/R.y; float asp=R.x/R.y, Rm=mix(.60,.98,clamp(asp/1.55,0.,1.));
  vec2 q=(p-vec2(0.,.5+Rm*.41))/Rm; float r=length(q);
  float fi=mix(1.62,3.02,pow(uB,.82)); vec3 L=normalize(vec3(uM.x*.34,-sin(fi),cos(fi)));
  vec3 osso=vec3(.93,.885,.77), ocra=vec3(.80,.58,.25), notte=vec3(.043,.063,.133);
  vec3 c=mix(notte*1.5,notte*.62,smoothstep(-.1,1.,length(p-vec2(0.,-.1))));
  vec2 g=p*46.; vec2 id=floor(g); float s=h2(id); if(s>.955){ vec2 d=fract(g)-.5-(vec2(h2(id+3.),h2(id+7.))-.5)*.6; c+=osso*smoothstep(.09,0.,length(d))*(.35+.65*sin(T*(1.+s*3.)+s*90.)*.5+.3)*(.4+uB); }
  float orlo=dot(normalize(vec3(q/max(r,1e-3),0.)),L), arco=pow(max(orlo,0.),1.15);
  if(r<1.){
    float z=sqrt(1.-r*r); vec3 n=vec3(q,z); vec2 u=n.xy/(.55+.45*z)*2.4+vec2(T*.006,4.);
    float mari=smoothstep(.36,.66,fbm(u*.95+3.)), t=fbm(u*2.3)*.55+fbm(u*7.+9.)*.45, cr=0.;
    for(int i=0;i<4;i++){ float k=1.1+float(i*i)*1.5+float(i)*.9; vec2 w=u*k+float(i)*7.3, j=floor(w); for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){ vec2 e=j+vec2(a,b); float s=h2(e+float(i)*31.); if(s<.56) continue; float g=.12+.34*pow(h2(e+5.),2.2); float m=length(w-e-.2-.6*vec2(h2(e+1.),h2(e+2.)))/g; if(m<1.7) cr+=(smoothstep(.72,1.,m)*smoothstep(1.55,1.,m)*.34-smoothstep(1.,.45,m)*.26)*(1.-float(i)*.16); } }
    t=mix(t,t*.62,mari);
    float luce=max(dot(n,L)+(t-.5)*.16+cr*.18,0.); float al=mix(.42,1.16,t)+cr*.55;
    vec3 k=mix(ocra*.75,osso,smoothstep(.0,.5,luce))*al*pow(luce,.72)*1.22;
    c=k+vec3(.020,.028,.062)*(.6+t*.7)*(1.-uB*.6);
  }
  float d=abs(r-1.); c+=mix(ocra,osso,.45)*arco*exp(-d*(r<1.?30.:15.))*(1.15-uB*.42); c+=ocra*arco*exp(-max(r-1.,0.)*4.2)*.26*(1.-uB*.45); c+=vec3(.16,.2,.42)*arco*exp(-max(r-1.,0.)*2.2)*.22;
  c+=(h2(gl_FragCoord.xy+T)-.5)/190.; o=vec4(c,1.);
}`, { max: 1.5 });

const b = new Molla(1, 60, 13); b.a = .16; let ultimo = '';
const nomi = [[4, 'Piena luce'], [28, 'Appena meno'], [46, 'Quarto'], [70, 'Falce'], [92, 'Luna nuova'], [101, 'Buio pesto']];
const metti = x => { b.a = limita(x / 100); cursore.value = x; $$('#lune button').forEach(k => k.setAttribute('aria-pressed', String(Math.abs(+k.dataset.b - x) < 1))); };
metti(16); cursore.addEventListener('input', () => metti(+cursore.value));

let da = null;
cielo.addEventListener('pointerdown', e => { if (e.target !== cursore) da = { x: e.clientX, b: b.a }; });
addEventListener('pointermove', e => { if (da) metti(Math.round(limita(da.b + (e.clientX - da.x) / innerWidth * 1.3) * 100)); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { da = null; });

// il velo vale per tutta la pagina, testata compresa: il massimo è 80%, come nell'app
let scritto = -1;
const applica = dt => {
  const x = Math.round(limita(b.passo(dt)) * 1000) / 1000; if (x === scritto) return; scritto = x; velo.style.opacity = (x * x * .8).toFixed(3); velo.style.visibility = x < .012 ? 'hidden' : 'visible';
  const n = nomi.find(([m]) => x * 100 < m)[1]; if (n !== ultimo) fase.textContent = ultimo = n; cursore.style.setProperty('--sx', `${mix(100, 0, x).toFixed(1)}%`); h1.style.fontWeight = Math.round(mix(900, 100, x) / 8) * 8;
};
ciclo(document.body, (_, dt) => applica(dt));
ciclo(cielo, t => { if (!v) return; v.calma = Math.abs(b.v) < .004 && Math.abs(punta.vx) < 4; v.disegna(t, { uB: limita(b.x), uM: [punta.sx / finestra.w * 2 - 1, 0] }); });

// strati
const st = $('#strati'), pila = $('.pila'), art = $$('.didas article'), s1 = $('.s1', pila), s2 = $('.s2', pila);
const scrivi = (e, t, o) => { if (e._t !== t) e.style.transform = e._t = t; if (o !== undefined && e._o !== o) { e._o = o; e.style.opacity = o; } };
ciclo(st, () => {
  const p = corsa(st), a = dolce(tratto(.24, .46, p)), c = dolce(tratto(.56, .78, p)), f = dolce(tratto(.86, 1, p));
  scrivi(pila, `rotateX(${mix(54, 0, f).toFixed(2)}deg) rotateZ(${(mix(-36, 0, f) + (fermo ? 0 : (punta.sx / finestra.w - .5) * 8 * (1 - f))).toFixed(2)}deg)`);
  scrivi(s1, `translateZ(${mix(mix(420, 90, a), 1, f).toFixed(1)}px)`, a.toFixed(3)); scrivi(s2, `translateZ(${mix(mix(560, 180, c), 2, f).toFixed(1)}px)`, c.toFixed(3));
  art.forEach((x, i) => { const o = tratto(i ? .3 * i - .06 : -1, i ? .3 * i + .06 : 0, p) * (i === 2 ? 1 : 1 - tratto(.3 * i + .2, .3 * i + .27, p)); scrivi(x, `translateY(${((1 - o) * 26).toFixed(1)}px)`, o.toFixed(3)); });
});

// le quattro lune
$$('#lune button').forEach((k, i) => {
  const t = tela($('canvas', k)), q = [.5, .2, .0, 0][i];
  t.misura = () => { const { x, w } = t, R = w * .4; x.clearRect(0, 0, w, w); x.save(); x.translate(w / 2, w / 2); x.rotate(-.35);
    x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = i === 3 ? '#05070f' : '#141b35'; x.fill(); if (i < 3) { x.lineWidth = 1.5; x.strokeStyle = i === 2 ? '#c59b4f' : '#39415f'; x.stroke(); }
    if (q) { const g = x.createLinearGradient(-R, -R, 0, R); g.addColorStop(0, '#fbf5e3'); g.addColorStop(1, '#c59b4f'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, Math.PI / 2, Math.PI * 1.5); x.ellipse(0, 0, R * (1 - q * 2), R, 0, Math.PI * 1.5, Math.PI / 2, true); x.fill(); } x.restore(); };
  t.misura(); k.addEventListener('click', () => metti(+k.dataset.b));
});
