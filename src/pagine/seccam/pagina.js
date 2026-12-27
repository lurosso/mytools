import { $, $$, vetro, tela, ciclo, corsa, dentro, limita, mix, tratto, dolce, Molla, fermo } from '../js/nucleo.js';

const c = $('#obiettivo'), iride = new Molla(0, 70, 11), zoom = new Molla(0, 60, 12), torcia = new Molla(0, 90, 16), nitido = new Molla(1, 60, 14); iride.a = .82; zoom.a = .2;
const v = vetro(c, `
uniform float uI,uZ,uL,uN; uniform vec2 uM;
float poli(vec2 p,float n,float r){ float a=atan(p.x,p.y),k=6.28318/n; return cos(floor(.5+a/k)*k-a)*length(p)-r; }
float dado(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 p=uv*2.-1.; float px=2./R.y; vec2 m=uM; float r=length(p),a=atan(p.y,p.x); if(r>1.){o=vec4(0.);return;}
  vec3 c=vec3(0.); float l1=pow(abs(cos(a-.9+m.x*.7)),10.),l2=pow(abs(cos(a+.75+m.x*.7)),22.); float met=.055+l1*.42+l2*.24;
  // corpo zigrinato, che gira con lo zoom
  float zr=a+uZ*2.4; c=vec3(met)*vec3(.92,.96,1.05); float zig=smoothstep(-.35,.35,sin(zr*150.)); if(r>.905) c*=mix(.42,1.,zig)*(.7+.3*smoothstep(1.,.95,r)); 
  if(r<.905){ c=vec3(.030,.036,.046)+met*.20; float t=fract(zr/6.28318*60.),g=step(.5,fract(zr/6.28318*12.)); float tk=smoothstep(.06,.03,abs(t-.5))*smoothstep(.79,.80,r)*smoothstep(.865,.86,r); c=mix(c,vec3(.72,.78,.86),tk); float sg=smoothstep(.022,.016,length(p-.835*vec2(sin(-uZ*2.4+.6),cos(-uZ*2.4+.6)))); c=mix(c,vec3(.04,.36,1.),sg); }
  c*=1.-.65*smoothstep(.012,0.,abs(r-.905)); c+=vec3(.7,.8,.9)*met*smoothstep(.006,.0,abs(r-.895));
  if(r<.775){ float gr=.5+.5*sin(r*420.); c=vec3(.016,.019,.026)*(1.+gr*.8)+met*.05*gr; c*=.55+.45*smoothstep(.60,.77,r); }
  float R0=.655; if(r<R0){
    float k=r/R0; vec2 q=p/R0, d=m*.16; vec2 fondo=q+d*(1.-k*k)*1.25;
    c=vec3(.006,.010,.022); float ri=length(fondo);
    for(int i=0;i<4;i++){ float f=float(i); vec2 z=q+d*(.35+f*.32); float rr=.93-f*.115; c+=vec3(.10,.17,.32)*smoothstep(.014,.0,abs(length(z)-rr))*(.45-.06*f); }
    float ap=mix(.03,.60,uI); vec2 b=rot(uI*1.15+.2)*fondo; float pl=poli(b,8.,ap*.93); float lama=floor((atan(b.x,b.y)+3.14159)/6.28318*8.); 
    vec3 lam=vec3(.040,.046,.056)*(1.+.9*sin(lama*2.399+2.)*.5+.4)+vec3(.09,.10,.12)*pow(max(0.,cos(atan(b.y,b.x)*1.-lama*.785)),6.)*.5; lam+=vec3(.20,.23,.27)*smoothstep(.014,.0,abs(pl))*.8;
    vec3 sens=mix(vec3(.02,.16,.62),vec3(.004,.016,.07),smoothstep(0.,ap+.02,ri)); vec2 g=abs(fract(fondo*mix(9.,17.,uN))-.5); sens+=vec3(.05,.28,.9)*smoothstep(.46,.5,max(g.x,g.y))*.35; sens+=vec3(.3,.6,1.)*exp(-ri*7.)*.55;
    vec3 dentro=mix(sens,lam,smoothstep(-px*2.,px*2.,pl)); c=mix(dentro,c,smoothstep(.70,.725,ri)); 
    // riflessi dei trattamenti antiriflesso
    vec2 e1=q-vec2(-.30,.36)-m*.22; vec2 er=rot(.62)*e1; float w=dado(er,vec2(.27,.125),.07); float barra=smoothstep(.010,.004,abs(er.x)); c+=vec3(.86,.93,1.)*smoothstep(.02,-.10,w)*(1.-barra)*.66;
    c+=vec3(.36,.16,.95)*exp(-pow(length(q-vec2(.34,-.30)+m*.55)*3.6,2.))*.50; c+=vec3(.05,.85,.62)*exp(-pow(length(q-vec2(.16,-.52)+m*.8)*6.,2.))*.40; c+=vec3(1.,.36,.18)*exp(-pow(length(q-vec2(-.42,-.36)+m*.42)*6.5,2.))*.34;
    float arco=smoothstep(.05,.0,abs(k-.955))*pow(max(0.,cos(a-2.2-m.x)),3.); c+=vec3(.6,.75,1.)*arco*.6; c+=vec3(.25,.45,1.)*pow(k,9.)*.20; c+=vec3(1.,.96,.85)*uL*exp(-length(q-vec2(.1,.1)+m*.3)*3.4)*1.2;
  }
  c+=vec3(1.,.95,.85)*uL*.05; c=c/(1.+c*.18); c+=(h2(gl_FragCoord.xy+T)-.5)/180.; float al=smoothstep(1.,1.-px*2.5,r); o=vec4(c*al,al);
}`, { alfa: true, max: 1.6 });
ciclo(c, (t, dt) => { const d = dentro(c), m = fermo ? [.1, .1] : [limita((d.x - .5) * 1.5, -1, 1) + Math.sin(t * .5) * .06, limita(-(d.y - .5) * 1.5, -1, 1) + Math.cos(t * .4) * .06]; v?.disegna(t, { uI: limita(iride.passo(dt), 0, 1), uZ: zoom.passo(dt), uL: Math.max(0, torcia.passo(dt)), uN: nitido.passo(dt), uM: m }); const z = (1 + zoom.x * .16).toFixed(4); if (c._z !== z) c.style.scale = c._z = z; });
const uso = $('#uso'); uso.addEventListener('click', () => { const s = uso.getAttribute('aria-pressed') !== 'true'; uso.setAttribute('aria-pressed', String(s)); iride.a = s ? .82 : 0; $('b', uso).textContent = s ? 'In uso' : 'Ferma'; $('span', uso).textContent = s ? 'Tocca per chiudere l’obiettivo' : 'Tocca per aprire l’obiettivo'; });
$('#torcia').addEventListener('click', e => { const b = e.currentTarget, s = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(s)); torcia.a = s ? 1 : 0; });
$('#zoom').addEventListener('input', e => { zoom.a = e.target.value / 100; });
$$('.collega div, .qual div').forEach((g, i) => $$('button', g).forEach((b, k) => b.addEventListener('click', () => { $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (i) nitido.a = k; else iride.v -= 3; })));

const s = $('#serve'), fin = $('#finestra'), passi = $$('#passi li'), q = tela($('#volto'), { max: 1 }), cavo = $('.cavo i', s), tele = $('.tele', s), stile = (e, k, v) => { const n = '_' + k; if (e[n] !== v) e.style[k] = e[n] = v; };
ciclo(s, t => {
  const p = corsa(s), on = dolce(tratto(.26, .42, p)) * (1 - dolce(tratto(.72, .86, p))), f = on.toFixed(3); stile(cavo, 'opacity', f); if (tele._f !== f) tele.style.setProperty('--f', tele._f = f); stile(fin, 'opacity', f); stile(fin, 'transform', `scale(${(.9 + on * .1).toFixed(4)})`); passi.forEach((l, i) => stile(l, 'opacity', [1 - tratto(.24, .3, p), tratto(.31, .37, p) * (1 - tratto(.68, .74, p)), tratto(.76, .82, p)][i].toFixed(3)));
  if (on < .02) return; const { x, w, h } = q, m = fermo ? 0 : Math.sin(t * .9) * w * .012, y = h + (fermo ? 0 : Math.sin(t * 1.7) * 3), k = h / 320; x.fillStyle = '#31506f'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w * .72, h * .2, 0, w * .72, h * .2, w * .7); g.addColorStop(0, '#ffd9a0'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(11,15,20,.28)'; x.fillRect(w * .08, 0, w * .14, h * .62); x.fillRect(w * .82, h * .3, w * .12, h);
  x.fillStyle = '#0a5cff'; x.beginPath(); x.moveTo(w / 2 - 170 * k + m, y); x.bezierCurveTo(w / 2 - 150 * k + m, y - 96 * k, w / 2 - 70 * k + m, y - 98 * k, w / 2 + m, y - 98 * k); x.bezierCurveTo(w / 2 + 70 * k + m, y - 98 * k, w / 2 + 150 * k + m, y - 96 * k, w / 2 + 170 * k + m, y); x.fill(); x.fillStyle = '#e8b08d'; x.fillRect(w / 2 - 24 * k + m, y - 140 * k, 48 * k, 56 * k); x.beginPath(); x.ellipse(w / 2 + m * 1.5, y - 178 * k, 54 * k, 66 * k, m * .01, 0, 7); x.fill(); x.fillStyle = '#2a1a14'; x.beginPath(); x.ellipse(w / 2 + m * 1.5, y - 214 * k, 60 * k, 42 * k, 0, Math.PI, 0); x.fill(); x.fillRect(w / 2 - 60 * k + m * 1.5, y - 216 * k, 14 * k, 52 * k); x.fillRect(w / 2 + 46 * k + m * 1.5, y - 216 * k, 14 * k, 52 * k);
  x.fillStyle = '#2a1a14'; const oc = (t % 4) < .12 && !fermo ? .15 : 1; for (const l of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + l * 21 * k + m * 2, y - 180 * k, 5 * k, 6 * k * oc, 0, 0, 7); x.fill(); } x.lineWidth = 4 * k; x.strokeStyle = '#a65a43'; x.lineCap = 'round'; x.beginPath(); x.arc(w / 2 + m * 2, y - 158 * k, 18 * k, .35, Math.PI - .35); x.stroke();
});
