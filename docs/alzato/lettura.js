// «Hai già la pianta?»: un foglio inventato, storto su un tappetino da taglio, e una lampada da far scorrere. A ogni passaggio il foglio fa il passo dopo:
// il disegno, quello che Alzato ci ha letto, la casa arredata. Lettura e casa sono uscite vere dell'app, riprese dalla stessa camera della foto che ha ricevuto.
// Il disegno è piatto e in prospettiva ci va qui, così resta nitido; i muri salgono con le altezze lette, poi lasciano il posto al render.
import { $, $$, ciclo, limita, mix, dolce, fermo, Molla, appena, poi, vetro, decodifica, desta, finestra } from '../js/nucleo.js';
import { LETTURA as D } from './lettura/dati.js';

const sez = $('#lettura'), cv = $('#banco'), campo = $('#le-c'), lampada = $('#lampada'), numeri = $$('#le-n dd'), passi = $$('#le-p button'), dice = $('#le-d');
const STRATI = [['il disegno', 'Una foto storta, con le pieghe e tutto il resto del foglio.'], ['la lettura', 'Dove ha tirato a indovinare mette un punto di domanda: tocchi e correggi.'], ['la casa', 'Una misura vera mette tutto in scala, poi un pulsante arreda le stanze.']];

// ------------------------------------------------------------------ lo shader: tavolo, carta, lettura, muri che salgono, casa finita e luce della lampada
const n4 = v => v.map(x => Number(x).toFixed(4)).join(','), [zx0, zy0, zx1, zy1] = D.zona, FRAG = `uniform sampler2D uF, uL, uC; uniform vec4 uV, uB; uniform vec2 uK; uniform vec3 uA; uniform vec2 uE; uniform float uG;
const vec3 OC=vec3(${n4(D.occhio)}), RI=vec3(${n4(D.destra)}), SU=vec3(${n4(D.su)}), AV=vec3(${n4(D.avanti)}), SEZ=vec3(.192,.247,.227), CARTA=vec3(.969,.957,.922); const vec2 FG=vec2(${n4(D.foglio)}), PG=vec2(${n4(D.pieghe)}); const vec4 ZO=vec4(${n4([zx0, zy0, zx1 - zx0, zy1 - zy0])}), CA=vec4(${n4(D.casa)}); const float AL=1.3;
vec2 terra(vec3 d,float h){ return OC.xz+d.xz*((h-OC.y)/d.y); } // dove il raggio di questo punto taglia il piano a quota h
float alto(vec2 w,float l){ vec2 z=(w-ZO.xy)/ZO.zw; return min(z.x,z.y)<.02||max(z.x,z.y)>.98?0.:textureLod(uL,vec2(z.x,z.y*.5+.5),l).r*AL; }
float bordo(vec2 w){ vec2 q=abs(w-FG*.5)-FG*.5; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float piega(float d){ return .012*tanh(d/.5)*exp(-abs(d)/3.2)-.05*exp(-d*d/.002)+.02*exp(-(d-.13)*(d-.13)/.0081); }
float righe(vec2 g,float passo,float larga,float pm){ vec2 d=abs(fract(g/passo+.5)-.5)*passo, a=clamp((larga*.5-d)*pm+.5,0.,1.)*min(1.,larga*pm); return max(a.x,a.y); }
vec3 carta(float i,float lu){ return mix(CARTA*lu,vec3(.05,.06,.065),i*.94); }
vec3 letta(vec3 L,float ink,float lu,out float st){ st=1.-smoothstep(.97,.996,min(L.r,min(L.g,L.b))); return carta(ink*mix(.5,.07,st),lu)*max(mix(vec3(1.),L,1.45),SEZ); } // stanze tinte, muri pieni; le scritte del foglio si ritirano
/* i muri letti, tagliati a quota c: si scende lungo il raggio finche' non se ne incontra uno */
vec3 alzata(vec3 d,vec3 sotto,float c,float l){ float dh=c/15., h=c; for(int i=0;i<15;i++){ vec2 g=terra(d,h); float a=alto(g,l), m=min(a,c); if(m>=h-.002&&m>.03){
  float su=0.; if(i>0){ float lo=h,hi=h+dh; for(int j=0;j<4;j++){ float k=(lo+hi)*.5; if(min(alto(terra(d,k),l),c)>=k) lo=k; else hi=k; } h=lo; g=terra(d,h); a=alto(terra(d,h-.03),l); m=min(a,c); su=step(m-.035,h); } else su=1.;
  if(su>.5) return a>1.24?SEZ:vec3(.86,.85,.82); vec2 n=vec2(alto(g-vec2(.07,0.),l)-alto(g+vec2(.07,0.),l),alto(g-vec2(0.,.07),l)-alto(g+vec2(0.,.07),l)); n/=max(length(n),.001); return vec3(.9,.885,.86)*(.86+.12*dot(n,vec2(-.35,.94)))*mix(.86,1.,h/AL); } h-=dh; } return sotto; }
void main(){ vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y), v=(p-uV.yz)/uV.x; vec3 d=RI*v.x-SU*v.y+AV; float t=-OC.y/d.y, pm=uV.x/t, lod=max(0.,log2(100./pm)-.6); vec2 w=OC.xz+d.xz*t;
 /* tavolo: un quadretto al centimetro, cioe' un metro della casa */
 vec2 g=mat2(${n4([Math.cos(D.yaw), -Math.sin(D.yaw), Math.sin(D.yaw), Math.cos(D.yaw)])})*(w-vec2(8.,9.45)); float qu=uA.z>.5?mix(.3,1.,smoothstep(uA.x,uA.y,p.x)):smoothstep(uA.x,uA.y,p.y)*(1.-smoothstep(R.y-60.*uV.w,R.y,p.y)); vec3 k=vec3(.071,.224,.184); k=mix(k,vec3(.106,.302,.247),righe(g,1.,.024,pm)*qu); k=mix(k,vec3(.157,.38,.318),righe(g,5.,.042,pm)*qu);
 float b0=bordo(w), om=.5*(1.-smoothstep(-.5,.62,bordo(w-vec2(.13,.22))))+.34*(1.-smoothstep(-.03,.13,bordo(w-vec2(.03,.045)))); k*=1.-om;
 /* carta: luce da sinistra, quattro quarti appena inclinati, le pieghe */
 float lu=1.012-.05*clamp((w.x/FG.x+w.y/FG.y)*.5,0.,1.)+piega(w.x-PG.x)+piega(w.y-PG.y), ink=1.-texture(uF,w/FG).r;
 vec2 z=(w-ZO.xy)/ZO.zw, q=(v-CA.xy)/CA.zw; vec3 L=texture(uL,vec2(z.x,clamp(z.y,.01,.985)*.5)).rgb, P=texture(uC,vec2(q.x,clamp(q.y,0.,1.)*.5)).rgb; float A=texture(uC,vec2(q.x,clamp(q.y,0.,1.)*.5+.5)).r;
 if(min(z.x,z.y)<.012||max(z.x,z.y)>.98) L=vec3(1.); if(min(q.x,q.y)<0.||max(q.x,q.y)>1.){ P=vec3(0.); A=0.; }
 bool sx=p.x<uB.x; float quale=sx?uK.x:uK.y, altro=sx?uK.y:uK.x, e=abs(p.x-uB.x)/uV.w/uE.x; vec3 c=carta(ink,lu);
 if(quale<.5) c+=vec3(1.,.56,.02)*ink*exp(-e/38.)*uG; /* la lampada ha davanti le righe che sta per leggere */
 else { float st, f=altro<.5?smoothstep(0.,46.,e):1.; vec3 nudo=c, le=mix(c,letta(L,ink,lu,st),f)+vec3(.9,.55,.05)*st*exp(-e/24.)*.22*uG;
  if(quale<1.5) c=le; else { float W=min(2.5*uV.x,sx?uB.z-uB.x:uB.x-uB.y)+.001, x=abs(p.x-uB.x)/W; vec3 fin=P+carta(ink*.5,lu)*(1.-A); if(x<1.2){ float s=min(x,1.), h=max(.05,AL*s*s*(3.-2.*s)); /* quattro raggi per punto: bordi lisci senza chiedere piu' punti alla tela */
   vec2 gr=vec2(alto(w+vec2(.05,0.),2.)-alto(w-vec2(.05,0.),2.),alto(w+vec2(0.,.05),2.)-alto(w-vec2(0.,.05),2.)); float gl=length(gr); if(gl>.02){ /* ai piedi dei muri il pavimento prende la tinta da poco piu' in la', non il nero del muro disegnato; porte e finestre, che sono colorate, restano */ vec2 y=(w-gr/gl*.08-ZO.xy)/ZO.zw; float s2, muro=1.-smoothstep(.14,.28,max(L.r,max(L.g,L.b))-min(L.r,min(L.g,L.b))); le=mix(le,mix(nudo,letta(textureLod(uL,vec2(y.x,y.y*.5),lod).rgb,0.,lu,s2),f),muro); } vec3 so=vec3(0.); for(int i=0;i<4;i++){ vec2 j=(i==0?vec2(.125,.375):i==1?vec2(-.375,.125):i==2?vec2(-.125,-.375):vec2(.375,-.125))/uV.x; so+=alzata(d+RI*j.x-SU*j.y,le,h,lod); } fin=mix(so*.25,fin,smoothstep(.72,1.18,x)); } c=fin; } }
 c=mix(k,c,clamp(.5-b0*pm,0.,1.));
 /* sugli schermi stretti la tela copre solo il foglio: verso i suoi bordi si torna al colore pieno della sezione */
 float fi=uA.z>.5?1.:smoothstep(0.,70.*uV.w,p.y)*(1.-smoothstep(R.y-46.*uV.w,R.y,p.y)), gu=uG*fi;
 /* la lampada: un piano di luce verticale che passa per l'occhio, quindi sempre una linea dritta. Mentre legge la stanza si abbassa un poco, ai capi della corsa si spegne */
 float va=smoothstep(uB.w,uB.w+60.*uV.w,p.y)*(1.-smoothstep(uE.y-60.*uV.w,uE.y,p.y))*(.3+.7*uG), l=(.55*exp(-e/16.)+.45*exp(-e/95.))*va; c*=(1.-.14*gu)*(1.+l*vec3(.42,.33,.08))+l*l*vec3(.1,.07,0.); c+=vec3(.055,.045,.012)*l; c=mix(c,vec3(1.,.98,.9),exp(-e*e*uE.x*uE.x/2.2)*min(1.,va*1.2)); c*=1.-.2*fi*dot(uv-.5,uv-.5);
 o=vec4(c+(h2(p)-.5)*.008,1.); }`;

// ------------------------------------------------------------------ misure: la casa sta dentro .le-c, il resto del foglio e il tavolo arrivano fino ai bordi della sezione
let S = 1, ox = 0, oy = 0, cx = 0, cy = 0, largo = 0, da = 0, a = 1, alto = 0, basso = 0, ty = 0, stretto = false, v = null, mie = 0, disegnato = '';
const [ix0, iy0, ix1, iy1] = D.ingombro, targhe = D.stanze.map(([nome, mq, x, y]) => { const e = document.createElement('span'); e.className = 'targa'; e.innerHTML = `<b>${nome}</b><small>${mq}</small>`; $('#targhe').append(e); return { e, x, y, su: null }; });
function misura() {
  const s = getComputedStyle(campo), [su, ds, gi, si] = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(s[`padding${k}`])), w = campo.offsetWidth - ds - si, h = campo.offsetHeight - su - gi; if (w < 40 || h < 40) return;
  cx = campo.offsetLeft; cy = campo.offsetTop; largo = campo.offsetWidth; stretto = finestra.w <= 900; S = Math.min(w / (ix1 - ix0), h / (iy1 - iy0)); ox = cx + si + w / 2 - (ix0 + ix1) / 2 * S; oy = cy + su + h / 2 - (iy0 + iy1) / 2 * S;
  da = Math.max(cx + 4, ox + (ix0 - .9) * S); a = Math.min(cx + largo - 8, ox + (ix1 + .9) * S); alto = stretto ? cy : -99; basso = stretto ? cy + campo.offsetHeight : 1e5; ty = stretto ? cy - 20 : 0; cv.style.top = stretto ? `${ty}px` : ''; cv.style.height = stretto ? `${campo.offsetHeight + 60}px` : ''; for (const t of targhe) { t.e.style.left = `${(ox + t.x * S - cx).toFixed(1)}px`; t.e.style.top = `${(oy + t.y * S - cy).toFixed(1)}px`; } campo.classList.toggle('fitta', S < 40); disegnato = ''; if (v) carica(); desta();
}
const ro = new ResizeObserver(misura); ro.observe(campo); ro.observe(sez);

// le tre immagini arrivano poco prima di arrivare qui. Sui telefoni bastano quelle piccole; se poi lo schermo si allarga arrivano le altre
let taglia = null; function carica() {
  const p = finestra.w > 760 || S * Math.min(devicePixelRatio || 1, 2) > 58 ? '' : '-p'; if (taglia === '' || taglia === p) return; taglia = p; const { g } = v, an = g.getExtension('EXT_texture_filter_anisotropic');
  for (const [n, f] of [['uF', 'foglio'], ['uL', 'letta'], ['uC', 'casa']]) decodifica(new URL(`lettura/${f}${p}.webp`, import.meta.url).href).then(im => poi(() => { if (taglia !== p) return; v.immagine(n, im, { mip: true, dritta: true }); if (an) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); im.close?.(); if (++mie > 2) v.misura = dipingi; disegnato = ''; desta(); })());
}
const accendi = poi(() => { v = vetro(cv, FRAG, { max: 2 }); if (!v) { sez.classList.add('ferma'); return; } if (S === 1) misura(); carica(); }); appena(sez, () => accendi(), '70%');

// ------------------------------------------------------------------ la lampada. A ogni capo della corsa il foglio è tutto di uno strato, e dall'altra parte si prepara quello dopo
const B = new Molla(0, 120, 21); let vuole = 0, sin = 1, des = 0, viaggio = null, mano = fermo, attesa = 1.1, meta = null, tenuta = false, chi = -1, intero = 0, vista = false; const DOPO = [1, 2, 0], TEMPO = [1.7, 3.6, 3]; if (fermo) vuole = B.x = .52;
const capo = () => B.x <= .001 ? 0 : B.x >= .999 ? 1 : -1, parti = x => { viaggio = { da: B.x, a: x, t: 0, s: Math.max(.5, TEMPO[x ? sin : des] * Math.abs(x - B.x)) }; vuole = x; if (fermo) { viaggio = null; B.x = x; } desta(); };
/** Porta tutto il foglio allo strato k, con uno o due passaggi della lampada. */
function mostra(k) { const c = capo(); if (c === 0) { if (des === k) { meta = null; return; } sin = k; parti(1); } else if (c === 1) { if (sin === k) { meta = null; return; } des = k; parti(0); } else if (sin === k) parti(1); else if (des === k) parti(0); else parti(B.x > .5 ? 1 : 0); meta = k; }
function muovi(dt) {
  if (viaggio) { viaggio.t += dt; const u = limita(viaggio.t / viaggio.s); B.x = B.a = mix(viaggio.da, viaggio.a, mix(u, dolce(u), .7)); B.v = 0; if (u >= 1) viaggio = null; } else { B.a = vuole; B.passo(dt); if (Math.abs(B.x - vuole) < .0008 && Math.abs(B.v) < .004) { B.x = vuole; B.v = 0; } B.x = limita(B.x); }
  if (!viaggio && !tenuta) { const c = capo(); if (c === 0) sin = DOPO[des]; else if (c === 1) des = DOPO[sin]; if (c >= 0 && meta != null) mostra(meta); }
  if (!mano && vista && !viaggio && mie > 2) { attesa -= dt; if (attesa <= 0) { const k = DOPO[capo() ? sin : des]; attesa = [1.3, 3, 4.6][k]; mostra(k); meta = null; } } // finché nessuno tocca niente legge da sola
}
new IntersectionObserver(q => { vista = q[0].isIntersecting; desta(); }, { threshold: .4 }).observe(sez);
const mia = () => { mano = true; viaggio = null; meta = null; dice.setAttribute('role', 'status'); }, metti = e => { const x = (e.clientX - campo.getBoundingClientRect().left + cx - da) / (a - da); vuole = x < .025 ? 0 : x > .975 ? 1 : x; desta(); }; // i capi attirano
// con il mouse la lampada arriva subito; con il dito solo se si muove di lato o se si tocca e basta, così chi scorre la pagina non la porta via
let tocco = null; const prendi = e => { mia(); tenuta = true; campo.setPointerCapture(e.pointerId); metti(e); };
campo.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType === 'mouse') prendi(e); else tocco = e.clientX; });
campo.addEventListener('pointermove', e => { if (tocco != null && !tenuta && Math.abs(e.clientX - tocco) > 6) prendi(e); if (!tenuta) return; metti(e); if (B.x > .96 && vuole > .96) des = DOPO[sin]; else if (B.x < .04 && vuole < .04) sin = DOPO[des]; }); // oltre la casa il foglio è bianco: si può cambiare strato senza aspettare il capo
campo.addEventListener('pointerup', e => { if (tocco != null && !tenuta) { mia(); metti(e); } tenuta = false; tocco = null; }); campo.addEventListener('pointercancel', () => { tenuta = false; tocco = null; });
lampada.addEventListener('keydown', e => { const k = { ArrowLeft: -.05, ArrowDown: -.05, ArrowRight: .05, ArrowUp: .05, PageDown: -.2, PageUp: .2, Home: -1, End: 1 }[e.key]; if (!k) return; e.preventDefault(); mia(); vuole = limita(vuole + k); });
passi.forEach((b, k) => b.addEventListener('click', () => { mia(); mostra(k); }));

// ------------------------------------------------------------------ scritte: contano solo quello che la lampada ha già passato
const strato = x => (ox + x * S < da + (a - da) * B.x ? sin : des), conta = l => l.reduce((n, x) => n + (strato(x) > 0), 0), scrivi = (e, t) => { if (e.textContent !== t) e.textContent = t; }, quanti = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;
function scritte() {
  const b = da + (a - da) * B.x; for (const t of targhe) { const su = strato(t.x) === 1 && Math.abs(ox + t.x * S - b) > 10; if (t.su !== su) t.e.classList.toggle('viva', t.su = su); }
  const st = conta(targhe.map(t => t.x)), po = conta(D.porte), fi = conta(D.finestre), so = strato(D.soffitto[1]) > 0; [st, po, fi].forEach((n, i) => scrivi(numeri[i], String(n))); scrivi(numeri[3], so ? `${D.soffitto[0]} m` : '–');
  // il passo in corso è quello nuovo appena se ne vede un pezzo, altrimenti resta l'ultimo foglio intero
  const c = capo(); if (c >= 0) intero = c ? sin : des; const nuovo = intero === des ? sin : des, k = c < 0 && (nuovo === sin ? B.x : 1 - B.x) > .1 ? nuovo : intero, n = Math.round(B.x * 100); if (chi !== k) { chi = k; passi.forEach((q, i) => q.setAttribute('aria-pressed', String(i === k))); dice.textContent = STRATI[k][1]; }
  const q = `${n}${sin}${des}`; if (lampada._n !== q) { lampada._n = q; lampada.setAttribute('aria-valuenow', n); lampada.setAttribute('aria-valuetext', `${c >= 0 ? `Tutto il foglio: ${STRATI[k][0]}` : `A sinistra ${STRATI[sin][0]}, a destra ${STRATI[des][0]}`}. ${quanti(st, 'stanza', 'stanze')}, ${quanti(po, 'porta', 'porte')}, ${quanti(fi, 'finestra', 'finestre')}`); }
  lampada.style.transform = `translateX(${limita(b - cx, 34, largo - 34).toFixed(1)}px)`;
}
/** Ridisegna solo se qualcosa è cambiato; dopo un cambio di misure subito, così la tela non resta mai vuota. */
function dipingi() {
  const chiave = `${B.x.toFixed(4)} ${sin}${des}${mie} ${v?.w} ${v?.h} ${v?.d}`; if (chiave === disegnato) return; scritte(); if (!v) { disegnato = chiave; return; } if (mie < 3) return;
  const q = v.d; if (v.disegna(0, { uV: [S * q, ox * q, (oy - ty) * q, q], uB: [(da + (a - da) * B.x) * q, da * q, a * q, (alto - ty) * q], uK: [sin, des], uE: [limita(S / 72, .42, 1.25), (basso - ty) * q], uG: dolce(limita(Math.min(B.x, 1 - B.x) / .07)), uA: stretto ? [10 * q, 100 * q, 0] : [(cx - 160) * q, (cx + 40) * q, 1] })) { sez.classList.add('pronta'); disegnato = chiave; }
}
ciclo(sez, (t, dt) => { accendi(); muovi(dt); dipingi(); });
