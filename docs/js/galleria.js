// La galleria della home. Una griglia di card in WebGL2 e sei modi di disporla nello spazio:
// 0 tunnel, 1 anello, 2 elica, 3 lente, 4 imbuto, 5 ventaglio. "modo" può stare a metà fra due layout.
import { programma, imposta, resa } from './nucleo.js';

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 q;            // vertice della card, 0-1
uniform float uModo, uN, uFase, uAsp, uSp, uT;
uniform vec2 uM;
out vec2 vT; out float vA; out float vL; out float vB; flat out int vI;
const float PI=3.14159265;
struct P{ vec3 p; float a; float l; float b; };   // posizione, aberrazione, luce, sfocatura
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float giro(float x,float n){ return mod(x+n*.5,n)-n*.5; }

P disponi(int m,float i,vec2 c){           // c: -0.5..0.5 dentro la card (x destra, y alto)
  P o; o.a=0.; o.l=1.; o.b=0.; float n=uN;
  float st=clamp(uAsp/1.6,.36,1.15);          // su schermi stretti le curve si chiudono
  if(m==0){                                // corridoio curvo: minuscolo in fondo, enorme ai lati
    float l=(giro(i-uFase,n)+c.x*.94)*.96, al=abs(l), r=1.05, th=1.326, x, z;
    if(al<r*th){ x=r*sin(al/r); z=r*(1.-cos(al/r)); } else { float d=al-r*th; x=r*sin(th)+cos(th)*d; z=r*(1.-cos(th))+sin(th)*d; }
    o.p=vec3(sign(l)*x*st,c.y*1.16,-6.3+z);
    o.a=smoothstep(3.4,4.9,al)*.9; o.b=smoothstep(3.6,5.,al)*.55; o.l=mix(.86,1.,smoothstep(0.,2.4,al)); if(al>6.4) o.p.z=5.;
  } else if(m==1){                         // cerchio nel piano: la scala cresce verso destra
    float a=-(i-uFase)/n*2.*PI; float g=.5+.5*cos(a); float s=mix(.1,uAsp>1.?.92:.50,pow(g,1.35));
    float R=uAsp>1.?1.32:1.02*max(.62,uAsp*1.25);
    o.p=vec3(cos(a)*R*(uAsp>1.?1.:1.04)+c.x*.8*s,sin(a)*R*(uAsp>1.?.84:1.62)+.07+c.y*s,-3.5+g*.5);
  } else if(m==2){                         // elica: card curvate su un cilindro che gira
    float k=giro(i-uFase,n); float a=k*.92+c.x*.80; float R=1.3*max(.6,min(1.,uAsp));
    o.p=vec3(sin(a)*R,-k*.31+c.y*1.27*min(1.,R),cos(a)*R-4.2); o.l=mix(.5,1.,smoothstep(-.9,.6,cos(a)));
  } else if(m==3){                         // lente: piatta al centro, i bordi si aprono
    float k=giro(i-uFase,n); float x=(k+c.x*.965)*1.36; float e=uAsp*1.38;
    float u=clamp(abs(x)/e,0.,1.35); float h=1.+pow(smoothstep(.34,1.12,u),1.6)*1.5;
    o.p=vec3(x+sign(x)*pow(max(0.,u-.38),2.)*.55,c.y*1.7*h,-3.3); o.a=smoothstep(.55,1.1,u)*.35;
  } else if(m==4){                         // imbuto: al centro la card gira, ai lati si allarga e si scioglie
    float k=giro(i-uFase,n), ak=abs(k), sg=sign(k), e=uAsp*1.5, t=c.x+.5, q0=min(1.,uAsp*1.05);
    if(ak<.5){ float a=k*PI; vec3 p=vec3(c.x*1.12*q0,c.y*1.4*q0,0.); p.xz=r2(-a)*p.xz; o.p=p+vec3(k*1.24*q0,0.,-3.); o.l=mix(.5,1.,abs(cos(a))); }
    else { float w=clamp((ak-.5)*2.,0.,1.); w=w*w*(3.-2.*w); float lato=sg>0.?t:1.-t; float x=mix(.8*q0,e,lato); float via=clamp((ak-1.)*1.5,0.,1.); x=mix(x,e*1.12,via*via);
      float f=smoothstep(.08,.96,lato); float h=mix(.98*q0,3.5,f*f*(3.-2.*f)); o.p=vec3(sg*mix(.62*q0,x,w),c.y*mix(1.4*q0,h,w),-3.02); o.a=f*w; o.b=f*w; if(ak>1.75) o.p.z=5.; }
  } else {                                 // ventaglio: una diagonale che esplode agli angoli
    float k=giro(i-uFase,n); float s=k*.5; float g=abs(k); float d=smoothstep(1.4,3.4,g);
    float z=.62+d*1.15+g*.02; vec2 p=r2(k*.30)*(c*vec2(.8,1.)*z);
    o.p=vec3(s*uAsp*.86+sign(s)*d*.30+p.x,-s*.86-sign(s)*d*.18+p.y,-3.+abs(sin(k*.5))*.01-g*.012*0.); o.a=d; o.b=d*.8; if(g>4.6) o.p.z=5.;
  }
  return o;
}
void main(){
  float i=float(gl_InstanceID); vI=gl_InstanceID; vec2 c=q-.5;
  int a=int(floor(uModo)); int b=min(a+1,5); float f=fract(uModo);
  float rit=fract(i*.618)*.35; f=smoothstep(rit,rit+.65,f); f=f*f*(3.-2.*f);
  P u=disponi(a,i,c); vec3 p=u.p; float ab=u.a,l=u.l,bl=u.b;
  if(f>0.){ P w=disponi(b,i,c); p=mix(u.p,w.p,f); p.z+=sin(f*PI)*-.7; p.xy*=1.+sin(f*PI)*.06; ab=mix(u.a,w.a,f)+sin(f*PI)*.5; l=mix(u.l,w.l,f); bl=mix(u.b,w.b,f)+sin(f*PI)*.35; }
  p.x+=uM.x*.10*(1.+p.z*.12); p.y+=uM.y*-.06; p.x-=uSp*.06*c.y*c.y;
  float F=2.05, w=-p.z;
  gl_Position=vec4(p.x*F/uAsp,p.y*F,(w*14.1-2.8)/13.9,w);
  vT=q; vA=ab+abs(uSp)*.25; vL=l; vB=bl+abs(uSp)*.2;
}`;

const FS = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 vT; in float vA; in float vL; in float vB; flat in int vI;
uniform sampler2DArray uTex; uniform float uSu, uPronte; uniform vec3 uFondo; out vec4 o;
vec3 leggi(vec2 t){ return texture(uTex,vec3(clamp(t,0.002,.998),float(vI))).rgb; }
void main(){
  vec2 t=vec2(gl_FrontFacing?vT.x:1.-vT.x,1.-vT.y);
  float s=vA*.028; vec3 c;
  if(vA>.02||vB>.02){ c=vec3(0.); float w=0., n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); for(int i=0;i<13;i++){ float k=(float(i)+n-6.5)/6.5; vec2 d=vec2(k*(vB*.075+s*.2),0.); float g=1.-abs(k)*.55;
      c+=g*vec3(leggi(t+d+vec2(s,0.)).r,leggi(t+d).g,leggi(t+d-vec2(s,0.)).b); w+=g; } c/=w; }
  else c=leggi(t);
  c*=vL; if(!gl_FrontFacing) c=mix(c,uFondo,.25);
  if(uSu>=0.&&int(uSu+.5)!=vI) c=mix(c,uFondo,.42);
  vec2 b=min(vT,1.-vT)/fwidth(vT); float m=clamp(min(b.x,b.y)+.35,0.,1.);
  o=vec4(c*m,m);
}`;

// Passata di selezione: ogni card scrive il suo indice, così il clic funziona su qualunque deformazione.
const FP = `#version 300 es
precision highp float; flat in int vI; in vec2 vT; in float vA; in float vL; in float vB; out vec4 o; void main(){ o=vec4(float(vI+1)/255.,0.,0.,1.); }`;

export async function galleria(c, immagini, fondo) {
  const g = c.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!g) return null;
  const N = immagini.length, disegno = programma(g, VS, FS); let scelta = null;
  const nx = 28, ny = 14, v = [], ind = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx, j / ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ind.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const vao = g.createVertexArray(); g.bindVertexArray(vao);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), g.STATIC_DRAW);

  const piccolo = Math.min(innerWidth, innerHeight) < 600, TW = piccolo ? 384 : 512, TH = piccolo ? 480 : 640;
  const tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, tx);
  g.texStorage3D(g.TEXTURE_2D_ARRAY, Math.floor(Math.log2(TH)) + 1, g.RGBA8, TW, TH, N);
  g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  const an = g.getExtension('EXT_texture_filter_anisotropic'); if (an) g.texParameterf(g.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  // i manifesti si decodificano e si riducono fuori dal filo principale; alla scheda grafica ne passano due per fotogramma, così niente si ferma
  let coda = Promise.resolve(), giro = 0; const metti = (i, src) => { g.bindTexture(g.TEXTURE_2D_ARRAY, tx); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, TW, TH, 1, g.RGBA, g.UNSIGNED_BYTE, src); };
  const aMano = async (src, colore) => { // per i browser che non sanno ridurre le immagini da soli
    const a = document.createElement('canvas'), x = a.getContext('2d'); a.width = TW; a.height = TH; x.fillStyle = colore; x.fillRect(0, 0, TW, TH);
    try { const im = new Image(); im.src = src; await im.decode(); x.drawImage(im, 0, 0, TW, TH); } catch { /* resta il colore dell'app */ } return a;
  };
  await Promise.all(immagini.map(async ({ src, colore }, i) => {
    let b = null; try { b = await createImageBitmap(await (await fetch(src)).blob(), { resizeWidth: TW, resizeHeight: TH, resizeQuality: 'high' }); if (b.width !== TW || b.height !== TH) b = null; } catch { /* a mano */ }
    b ??= await aMano(src, colore); await (coda = coda.then(() => { metti(i, b); b.close?.(); if (++giro % 2 === 0) return new Promise(r => requestAnimationFrame(r)); }));
  }));
  g.generateMipmap(g.TEXTURE_2D_ARRAY); while (!disegno.prova()) await new Promise(r => requestAnimationFrame(r));

  const fb = g.createFramebuffer(), ft = g.createTexture(), fz = g.createRenderbuffer(); let fw = 0, fh = 0;
  const mis = () => {
    const d = Math.min(devicePixelRatio || 1, piccolo ? 1.6 : 1.75) * resa.q; c.width = Math.round(c.clientWidth * d); c.height = Math.round(c.clientHeight * d);
    fw = Math.max(1, c.width >> 2); fh = Math.max(1, c.height >> 2);
    g.bindTexture(g.TEXTURE_2D, ft); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, fw, fh, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
    g.bindRenderbuffer(g.RENDERBUFFER, fz); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, fw, fh);
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, ft, 0);
    g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, fz); g.bindFramebuffer(g.FRAMEBUFFER, null);
  };
  new ResizeObserver(mis).observe(c); addEventListener('resa', mis); mis();
  let ultimi = {};
  const stendi = (pr, valori) => {
    g.useProgram(pr.pr); g.bindVertexArray(vao); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D_ARRAY, tx);
    imposta(g, pr.u, { uTex: 0, uN: N, uAsp: c.width / c.height, uFondo: fondo, ...valori });
    g.enable(g.DEPTH_TEST); g.drawElementsInstanced(g.TRIANGLES, ind.length, g.UNSIGNED_SHORT, 0, N);
  };
  const pbo = g.createBuffer(); let attesa = null;
  /** Disegna in piccolo, e solo nel punto che serve, una card per colore: il colore letto lì dice quale card c'è. */
  const segna = (px, py) => {
    scelta ??= programma(g, VS, FP); if (!scelta.prova() || !fw) return null;
    const r = c.getBoundingClientRect(), x = Math.floor((px - r.left) / r.width * fw), y = Math.floor((1 - (py - r.top) / r.height) * fh); if (x < 0 || y < 0 || x >= fw || y >= fh) return null;
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.viewport(0, 0, fw, fh); g.enable(g.SCISSOR_TEST); g.scissor(x, y, 1, 1); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); stendi(scelta, ultimi); return [x, y];
  };
  const finito = () => { g.disable(g.SCISSOR_TEST); g.bindFramebuffer(g.FRAMEBUFFER, null); };
  const risposta = () => {
    if (!attesa) return; const k = g.clientWaitSync(attesa.s, 0, 0); if (k === g.TIMEOUT_EXPIRED) return; const a = attesa, p = new Uint8Array(4); attesa = null; g.deleteSync(a.s);
    if (k !== g.WAIT_FAILED) { g.bindBuffer(g.PIXEL_PACK_BUFFER, pbo); g.getBufferSubData(g.PIXEL_PACK_BUFFER, 0, p); g.bindBuffer(g.PIXEL_PACK_BUFFER, null); a.fatto(p[0] - 1); }
  };
  scelta = programma(g, VS, FP);
  return {
    N,
    disegna(valori) {
      risposta(); ultimi = valori; g.viewport(0, 0, c.width, c.height); g.clearColor(0, 0, 0, 0); g.clearDepth(1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); stendi(disegno, valori);
    },
    /** Indice della card sotto il punto (coordinate della finestra), oppure -1. Aspetta la risposta della scheda grafica: solo per i tocchi. */
    sotto(px, py) { const q = segna(px, py); if (!q) return -1; const p = new Uint8Array(4); g.readPixels(q[0], q[1], 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); finito(); return p[0] - 1; },
    /** Lo stesso, senza aspettare: la risposta arriva a "fatto" qualche fotogramma dopo. Serve mentre il puntatore si muove. */
    chiedi(px, py, fatto) {
      if (attesa) return; const q = segna(px, py); if (!q) { fatto(-1); return; }
      g.bindBuffer(g.PIXEL_PACK_BUFFER, pbo); g.bufferData(g.PIXEL_PACK_BUFFER, 4, g.STREAM_READ); g.readPixels(q[0], q[1], 1, 1, g.RGBA, g.UNSIGNED_BYTE, 0); g.bindBuffer(g.PIXEL_PACK_BUFFER, null); finito();
      attesa = { fatto, s: g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0) }; g.flush();
    },
  };
}
