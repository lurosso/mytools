// L'aspetto del livello: tinte piene e satinate, linee sottili, nessun riflesso. Gli shader della pista vengono dal gioco (progetto di Risacca,
// web/nottiluca/js/satin.js). Di nuovo qui ci sono: il fronte che cambia tinta alla pista, le lastre delle canzoni, e l'ultimo passaggio, dove
// l'acqua della pagina copre la nebbia e lascia scoperto solo il nastro.

const MONDO = `
uniform vec4 lens;    // fuoco, seno e coseno dell'inclinazione, distanza dalla linea del colpo
uniform float eye;    // quanto è alto l'occhio
uniform vec4 frame;   // proporzione, spostamento, orizzonte, tempo
uniform sampler2D path; // la forma del nastro in questo momento
uniform float reach;  // quanto è lungo
uniform vec3 high, low;   // la nebbia: in alto, all'orizzonte
`;
const VIA = `
/** Il nastro: per ogni distanza, dove passa il centro (e quanto è in piedi), da che parte va di lato, da che parte guarda. */
vec4 knot(float d, int row) { float u = clamp(d / reach, 0., 1.) * 127., i = min(floor(u), 126.); return mix(texelFetch(path, ivec2(int(i), row), 0), texelFetch(path, ivec2(int(i) + 1, row), 0), u - i); }
/** Da un punto sulla pista distesa (x, altezza, z) al mondo. */
vec3 bend(vec3 p) { float d = -p.z; return d <= 0. ? p : knot(d, 0).xyz + knot(d, 1).xyz * p.x + knot(d, 2).xyz * p.y; }
vec4 project(vec3 q) { vec3 at = bend(q); float y = at.y - eye, z = at.z - lens.w, w = -lens.y * y - lens.z * z; return vec4(lens.x * at.x / frame.x, lens.x * (lens.z * y - lens.y * z) + frame.y * w, w * .9 - .1, w); }`;
const NEBBIA = `
uniform sampler2D noise; uniform vec2 dot_; uniform float mist;   // dot_: quanto è grande un punto dello schermo; mist: nebbia in più
/** In fondo tutto si scioglie nella nebbia: prima perde colore, poi svanisce a veli. I veli stanno sullo schermo, quindi pista e tasti spariscono insieme. */
vec4 emerge(vec3 c, float z) {
  vec2 s = gl_FragCoord.xy * dot_; float t = frame.w;
  float veil = textureLod(noise, vec2(s.x * .22 + t * .006, s.y * .5 - t * .004), 3.).a * .7 + textureLod(noise, vec2(s.x * .5 - t * .009, s.y * 1.1), 2.).a * .3 - .5;
  float d = -z / reach + mist + veil * .1, k = 1. - smoothstep(.82, .95, d), pale = smoothstep(.76, .92, d);
  return vec4(mix(c, mix(low, high, .4), pale * .6) * k * k * (3. - 2. * k), k * k * (3. - 2. * k));
}
/** Dove il nastro si piega e si inclina prende una luce diversa: è ciò che ne fa vedere la forma. */
float slope(float z) { return z >= 0. ? 1. : .74 + .286 * (.5 + .5 * dot(normalize(knot(-z, 2).xyz), vec3(-.36, .82, .44))); }
`;
const CORSIE = `
uniform vec4 road;     // quante da vicino, quante da lontano, dove cambia, larghezza più grande
float wide(float n) { return min(road.w, n * .3); }
float mezza(float z) { return mix(wide(road.x), wide(road.y), smoothstep(-.4, .4, road.z - z)) * .5 + .012; }
vec4 lane(vec2 p) { float s = smoothstep(-.4, .4, road.z - p.y), n = mix(road.x, road.y, s), w = mix(wide(road.x), wide(road.y), s) / n, u = p.x / w + n * .5; return vec4(abs(fract(u) - .5) * 2., floor(u), n, w); }
`;

export const LASTRA_V = `
in vec3 at; uniform float thick; out vec3 p; out float side, half_;
${MONDO}${VIA}${CORSIE}
void main() { side = at.z; half_ = mezza(at.y); p = vec3(clamp(at.x, -1., 1.) * half_, -thick * at.z, at.y); gl_Position = project(p); }`;
export const LASTRA_F = `
in vec3 p; in float side, half_; out vec4 o;
uniform sampler2D shade, contact; uniform vec4 area, press; uniform float run; uniform vec3 tint[4], stoneA, threadA, stoneB, threadB, glow; uniform vec2 bloom, fronte;
${MONDO}${VIA}${NEBBIA}${CORSIE}
void main() {
  vec2 q = p.xz;
  // il fronte: il buio parte da dove si colpisce e corre su per il nastro; più tardi, allo stesso modo, torna la luce
  float buia = smoothstep(fronte.x + .3, fronte.x - .3, -q.y) * smoothstep(fronte.y - .5, fronte.y + .5, -q.y); vec3 stone = mix(stoneA, stoneB, buia), thread = mix(threadA, threadB, buia);
  if (side > .001) { o = emerge(stone * (.74 - .2 * side), p.z); return; }
  vec4 l = lane(q); float inside = step(abs(q.x), l.w * l.z * .5), px = fwidth(q.x);
  float grain = texture(noise, vec2(q.x, q.y - run) * vec2(13., 8.)).b - .5, cloud = texture(noise, vec2(q.x, q.y - run) * vec2(.45, .2)).a - .5;
  vec3 c = stone * (1. + .05 * grain + .05 * cloud) * slope(q.y);
  c *= 1. - .07 * smoothstep(.62, 1., l.x) * inside;                 // la corsia è appena scavata
  vec2 m = (q - area.xy) / area.zw; float dark = texture(shade, m).a, touch = texture(contact, m).a;
  c *= (1. - .26 * dark) * (1. - .3 * touch);
  float k = l.y < .5 ? press.x : l.y < 1.5 ? press.y : l.y < 2.5 ? press.z : press.w;
  c = mix(c, tint[int(clamp(l.y, 0., 3.))], inside * k * .2 * smoothstep(-2.4, .1, q.y));   // la corsia toccata prende il colore del tasto
  float dl = (1. - l.x) * l.w * .5, line = max(inside * smoothstep(.0013 + px, .0013, dl) * step(abs(q.x), l.w * l.z * .5 - .01), smoothstep(px, 0., abs(abs(q.x) - half_ + .0022) - .0022));
  float far = (1. - bloom.y) * 7., wave = bloom.y * smoothstep(1.1, 0., abs(-q.y - far)); // corre via sulla pista
  c = mix(c, glow, wave * .3);
  c = mix(c, mix(thread, glow, bloom.x * .75), line * (.62 + .2 * bloom.x));
  c = mix(c, low, smoothstep(.16, .7, q.y) * .55);
  o = emerge(c, q.y);
}`;

export const COSA_V = `
in vec3 at; in vec3 normal; in vec4 place, tone, more, stretch;
${MONDO}${VIA}
out vec3 n, local; out vec4 c, m; out float far;
void main() {
  float s = sin(stretch.w), k = cos(stretch.w); vec3 q = at * stretch.xyz * place.w, nn = normal / stretch.xyz;
  if (tone.w > 3.5 && tone.w < 4.5) { q.yz = mat2(k, s, -s, k) * q.yz; nn.yz = mat2(k, s, -s, k) * nn.yz; }
  q.xz = mat2(k, s, -s, k) * q.xz; nn.xz = mat2(k, s, -s, k) * nn.xz;
  n = normalize(nn); local = at; c = tone; m = more; far = place.z;
  if (far < 0.) q.z *= knot(-far, 1).x;                              // dove la pista si allarga, i tasti crescono con lei
  gl_Position = project(q + place.xyz);
}`;
export const COSA_F = `
in vec3 n, local; in vec4 c, m; in float far; out vec4 o;
${MONDO}${VIA}${NEBBIA}
float rim(vec2 q) { vec2 a = abs(q) / vec2(1., .62); return pow(pow(a.x, 9.) + pow(a.y, 9.), 1. / 9.); }
/** I segni sulla faccia: due onde, un anello, due punte verso l'alto. */
float mark(vec2 q, int kind, float aa) {
  if (kind == 0) { float w = .085 * sin(q.x * 9.2 + 1.57), d = min(abs(q.y - .13 - w), abs(q.y + .13 - w)) - .036; return smoothstep(aa, -aa, d) * smoothstep(.56, .52, abs(q.x)); }
  if (kind == 1) return smoothstep(aa, -aa, abs(length(q) - .24) - .036);
  float d = min(abs(q.y + .2 - abs(q.x) * .7), abs(q.y - .04 - abs(q.x) * .7)) - .038; return smoothstep(aa, -aa, d) * smoothstep(.36, .32, abs(q.x));
}
void main() {
  vec3 nn = normalize(n); int kind = int(c.w + .5); float soft = .5 + .5 * dot(nn, vec3(-.36, .82, .44)), grain = texture(noise, local.xz * 3.1 + m.w).b - .5;
  if (kind == 3) { o = emerge(mix(c.rgb, c.rgb * 1.12, m.x) * (.84 + .18 * soft), far) * m.z; return; }  // cornici e fili: una tinta opaca
  float up = smoothstep(.5, .95, nn.y), edge = rim(local.xz), aa = max(fwidth(local.x) * 1.2, .008);   // vetro smerigliato: la luce lo attraversa piano, senza specchiare nulla
  vec3 col = c.rgb * (.70 + .32 * soft) * (1. + .035 * grain); col *= mix(.93, 1.05, smoothstep(-.62, .62, local.z));
  col = mix(col, mix(c.rgb, vec3(1), .42), smoothstep(.80, .9, edge) * up * .34);        // il bordo smussato è un filo più chiaro
  if (kind < 3) col = mix(col, mix(c.rgb, vec3(1.18), .86), mark(local.xz, kind, aa) * up);
  col = mix(col, vec3(1.15), m.x * .5); col = mix(col, vec3(dot(col, vec3(.3, .55, .15))) * .8 + low * .18, m.y);
  o = emerge(col * mix(1., slope(far), .6), far) * m.z;
}`;

export const NASTRO_V = `
in vec3 at; in vec3 normal; in vec4 more; in vec3 tone; out vec3 n, c; out vec4 m; out float far;
${MONDO}${VIA}
void main() { n = normal; c = tone; m = more; far = at.z; gl_Position = project(at); }`;
export const NASTRO_F = `
in vec3 n, c; in vec4 m; in float far; out vec4 o;
${MONDO}${VIA}${NEBBIA}
void main() {
  float up = max(normalize(n).y, 0.); vec3 col = mix(c, vec3(1), .1 + .2 * m.z) * (.84 + .2 * up);
  col = mix(col, vec3(1.12), smoothstep(.1, .03, abs(m.y)) * (.22 + .5 * m.z));          // un filo chiaro al centro, che si accende quando lo tieni
  col = mix(col, vec3(dot(col, vec3(.33))) * .85, m.w); o = emerge(col, far);
}`;

/** Le lastre delle canzoni: la copertina stesa sul nastro, che si piega con lui e in fondo sta in piedi. */
export const DISCO_V = `
in vec2 at; uniform vec4 posto; uniform float alto; out vec2 q; out float far;
${MONDO}${VIA}
void main() { q = at; vec3 p = vec3(posto.x + at.x * posto.z, alto, posto.y + at.y * posto.w); far = p.z; gl_Position = project(p); }`;
export const DISCO_F = `
in vec2 q; in float far; out vec4 o; uniform sampler2D figure; uniform vec4 pezzo, tinta; uniform float alfa;   // pezzo: dove sta la copertina; tinta.w: 0 la figura, 1 il fianco, 2 l'ombra
${MONDO}${VIA}${NEBBIA}
void main() {
  float tondo = .13; vec2 b = abs(q) - (1. - tondo); float d = length(max(b, 0.)) + min(max(b.x, b.y), 0.) - tondo;
  if (tinta.w > 1.5) { o = vec4(0, 0, 0, smoothstep(.0, -.34, d) * .34 * alfa) * emerge(vec3(1), far).a; return; }
  float a = clamp(-d / max(fwidth(d), .0005) + .5, 0., 1.) * alfa; vec3 c = tinta.rgb;
  if (tinta.w < .5) { c = pow(texture(figure, pezzo.xy + (q * vec2(.5, -.5) + .5) * pezzo.zw).rgb, vec3(2.2)) / .8; c = mix(c, vec3(1.2), smoothstep(-.035, -.012, d) * .16); }
  o = emerge(c * slope(far), far) * a;
}`;

/** Lo sfondo: nebbia chiara e calma, che si muove appena. La stessa formula serve anche fuori dalla finestra della pista. */
const CIELO = `
vec3 cielo(vec2 uv) {
  vec2 p = uv * 2. - 1.; float t = frame.w, h = (p.y - frame.z) / (1. - frame.z), side = frame.x * .5;
  float drift = textureLod(noise, vec2(p.x * side * .5 + t * .004, p.y * .2), 0.).a * .6 + textureLod(noise, vec2(p.x * side * 1.1 - t * .006, p.y * .45 + .3), 0.).a * .4;
  return mix(low, high, smoothstep(-.9, 1., h)) * (.965 + .07 * drift);
}`;
export const FONDO = `
in vec2 uv; out vec4 o; uniform vec4 frame; uniform vec3 high, low; uniform sampler2D noise;
${CIELO}
void main() { o = vec4(cielo(uv), 1.); }`;

/**
 * L'ultimo passaggio, su tutta la sezione. In cima l'immagine si piega appena, come sotto una lastra di vetro: è l'aspetto del gioco. Sopra ci passa
 * l'acqua di Risacca, a quattro strati come nell'apertura: costeggia il nastro, trattiene il fiato, e quando la musica esplode scappa ai lati.
 */
export const ULTIMO = `
in vec2 uv; out vec4 o; uniform sampler2D scena, noise; uniform vec4 frame, brim; uniform vec3 high, low; uniform vec2 R;
uniform vec4 finestra;   // dove comincia e quanto è larga la pista (da 0 a 1), quanto è ingrandita, a che altezza si colpisce
uniform float orlo[17];  // mezza larghezza del nastro dal basso in alto, in punti
uniform vec4 strati, fuga, acqua, dito; uniform vec3 C[4], E[4], moto; uniform vec2 bordi;   // moto: tutta di lato, quanto sono lunghe le onde, il loro tempo.   // quanto ogni strato sta lontano dal nastro, e quanto in più quando scappa. acqua: cima della lingua di sabbia, onde, gobba, centro. dito: dove, quanto, battito
${CIELO}
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
/** I granelli di plancton: cerchi piatti, come sulla copertina del gioco. Si accendono dove passa il dito. */
vec4 plancton(vec2 p, float cella, float seme) {
  vec2 g = p / cella + vec2(sin(frame.w * .07 + seme) * .6, frame.w * .035), id = floor(g), f = fract(g) - .5; float h = hash(id + seme), r = mix(1., 4.6, h * h * h) , v = .5 + .5 * sin(frame.w * (.5 + h) + h * 40.);
  vec2 s = (vec2(hash(id + 3.1 + seme), hash(id + 7.7 + seme)) - .5) * .8; vec2 q = (f - s) * cella; float vicino = exp(-dot(p - dito.xy, p - dito.xy) / 16000.) * dito.z;
  r *= 1. + .9 * vicino + .22 * dito.w; float a = clamp(r - length(q) + .5, 0., 1.) * step(.5, hash(id + 1.3 + seme)) * (.16 + .5 * v * h + .9 * vicino + .18 * dito.w);
  float k = hash(id + 9.2 + seme); vec3 c = k < .3 ? vec3(.561, .827, .788) : k < .56 ? vec3(.247, .647, .596) : k < .78 ? vec3(.812, .914, .898) : k < .93 ? vec3(.616, .702, .902) : vec3(1., .69, .55); return vec4(c, min(a, 1.));
}
void main() {
  vec2 q = (uv - vec2(.5, finestra.w)) / finestra.z + vec2(.5, finestra.w), w = vec2((q.x - finestra.x) / finestra.y, q.y); vec3 c;
  if (w.x >= 0. && w.x <= 1.) {
    float u = max(0., (w.y - 1. + brim.x) / brim.x), k = u * u * exp(-pow(abs(w.x - .5) * brim.w / .2, 4.)), lato = max(0., 1. - min(uv.x, 1. - uv.x) * R.x / R.y / .018);
    vec2 at = vec2(w.x - (w.x - .5) * brim.y * k + sign(.5 - uv.x) * lato * lato * .005 / brim.w, w.y - brim.x * brim.z * k * 2.);
    c = textureLod(scena, at, 0.).rgb; c = mix(c, vec3(1.2), .16 * k * u);
  } else c = cielo(w);
  c = min(c * .8, 1.); c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
  vec2 p = vec2(uv.x, 1. - uv.y) * R; float t = frame.w, mare = 0.;
  if (acqua.y > 0.) {
    float u = uv.y * 16.; int i = int(min(u, 15.)); float hw = mix(orlo[i], orlo[i + 1], u - float(i)), largo = hw / orlo[int(finestra.w * 16. + .5)], dx = abs(p.x - acqua.w - moto.x * min(largo, 1.)), lato = p.x < acqua.w ? 0. : 3.7, tt = moto.z;
    float gobba = acqua.z * exp(-pow((p.y - (1. - finestra.w) * R.y) / (R.y * .36), 2.));
    for (int j = 0; j < 4; j++) {
      float n = float(j), k = 6.2832 / ((210. + n * 52.) * moto.y), s = j % 2 == 0 ? 1. : -1.;
      float onda = sin(p.y * k + tt * (.8 + .15 * n) * s + lato + n * 1.7) * .62 + sin(p.y * k * 2.3 - tt * 1.2 * s + n + lato) * .24 + sin(p.y * k * .47 + tt * .5 + lato * 2. + n * 2.) * .5;
      float chiude = sqrt(clamp((p.y - acqua.x + n * 15. + (onda * .6 + sin(p.x * k * .8 + tt * .7 + n) * .5) * acqua.y * .7) / (R.y * .16), 0., 1.));
      float d = dx - (hw + strati[j] * largo + fuga[j] + gobba * (1. + .22 * n) + onda * acqua.y * (1. + .22 * n) * mix(.55, 1., min(largo, 1.))) * chiude + 46. * (1. - chiude), a = clamp(d / max(fwidth(d), .001) + .5, 0., 1.);
      c = mix(c, mix(C[j], E[j], clamp(d / 170. + (1. - chiude) * 1.3, 0., 1.)), a); if (j == 0) c = mix(c, vec3(1., .953, .886), clamp(1.7 - abs(d - 9. - sin(p.y * .021 + tt) * 3.), 0., 1.) * .7 * a); if (j == 3) mare = a;
    }
    if (mare > .01) { vec4 g = plancton(p, 74., 0.); c = mix(c, g.rgb, g.a * mare); g = plancton(p * 1.0 + 31., 41., 5.); c = mix(c, g.rgb, g.a * mare * .62); }
  }
  // in cima e in fondo, quando la sezione entra o esce, la riva della pagina accanto
  float y = min(p.y - bordi.x, R.y - bordi.y - p.y) - (sin(p.x * .011 + t * .8) * .6 + sin(p.x * .027 - t * 1.1) * .3) * min(14., (bordi.x + bordi.y) * .3); c = mix(c, E[3], clamp(.5 - y, 0., 1.) * step(.5, bordi.x + bordi.y));
  o = vec4(c + (hash(uv * 913.7 + fract(t)) - .5) / 200., 1.);
}`;

/** Le gocce: quando la pista si apre schizzano via, e ricadono. */
export const GOCCE_V = `
in vec4 da, come; uniform vec2 R; uniform float t; out vec2 q; out vec4 c;   // da: posto e velocità. come: raggio, tinta, durata
void main() {
  q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; float f = 3.2, u = t / come.z; vec2 p = da.xy + da.zw * (1. - exp(-f * t)) / f + vec2(0., 240. * t * t); float r = come.x * (1. - pow(min(u, 1.), 3.)) + 1.;
  c = vec4(come.y < .5 ? vec3(.247, .647, .596) : come.y < 1.5 ? vec3(.561, .827, .788) : come.y < 2.5 ? vec3(.357, .486, .788) : come.y < 3.5 ? vec3(.886, .627, .384) : come.y < 4.5 ? vec3(1., .541, .42) : vec3(.08, .333, .38), u < 1. ? come.x : 0.);
  p += q * r; gl_Position = vec4(p.x / R.x * 2. - 1., 1. - p.y / R.y * 2., 0., u < 1. ? 1. : 0.);
}`;
export const GOCCE_F = 'in vec2 q; in vec4 c; out vec4 o; void main() { float d = length(q), a = clamp((1. - d) / max(fwidth(d), .001), 0., 1.); o = vec4(c.rgb * a, a); }';

/** Segni leggeri sopra a tutto: un cerchio che si allarga, le parole del colpo. */
export const SEGNO_V = `
in vec4 place, size, tint, more; out vec2 q; out vec4 c, m; flat out int kind;
${MONDO}${VIA}
void main() {
  kind = int(place.w + .5); c = tint; m = more; q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  if (kind == 3) { gl_Position = project(vec3(place.x + q.x * size.x * .5, .012, place.z + q.y * size.y * .5)); return; }
  vec4 at = project(place.xyz); gl_Position = at + vec4(q.x * size.x * .5 * lens.x / frame.x, q.y * size.y * .5 * lens.x, 0., 0.);
}`;
export const SEGNO_F = `
in vec2 q; in vec4 c, m; flat in int kind; out vec4 o; uniform sampler2D glyphs;
void main() {
  if (kind == 3) { vec2 a = abs(q); float r = pow(pow(a.x, 7.) + pow(a.y, 7.), 1. / 7.), k = smoothstep(m.y, 0., abs(r - m.x)) * c.a; o = vec4(c.rgb * k, k); return; }
  float k = texture(glyphs, mix(m.xy, m.zw, q * .5 + .5)).r * c.a; o = vec4(c.rgb * k, k);
}`;

/** L'ombra: ogni cosa schiacciata sulla pista lungo la luce, o dritta in giù dove tocca. */
export const OMBRA_V = `
in vec3 at; in vec3 normal; in vec4 place; in vec4 tone; in vec4 more; in vec4 stretch; uniform vec4 area; uniform float down; out vec4 c;
void main() {
  float s = sin(stretch.w), k = cos(stretch.w); vec3 q = at * stretch.xyz * place.w;
  if (tone.w > 3.5 && tone.w < 4.5) q.yz = mat2(k, s, -s, k) * q.yz;
  q.xz = mat2(k, s, -s, k) * q.xz; q += place.xyz; vec2 g = q.xz - vec2(-.4634, -.5005) / .7311 * (q.y + .025) * (1. - down);
  if (down > .5) g = place.xz + (q.xz - place.xz) * 1.03;
  float glass = step(tone.w, 2.5); c = vec4(tone.rgb * .34 * glass * (1. - more.y), 1.) * more.z * (down > .5 ? smoothstep(.25, .0, place.y) : 1.);
  gl_Position = vec4((g - area.xy) / area.zw * 2. - 1., 0., 1.);
}`;
export const OMBRA_F = 'in vec4 c; out vec4 o; void main() { o = c; }';
export const OMBRA_NASTRO_V = `
in vec3 at; in vec3 normal; in vec4 more; in vec3 tone; uniform vec4 area; uniform float down; out vec4 c;
void main() { vec2 g = at.xz - vec2(-.4634, -.5005) / .7311 * (at.y + .025) * (1. - down); c = vec4(tone * .3 * (1. - more.w), 1.); gl_Position = vec4((g - area.xy) / area.zw * 2. - 1., 0., 1.); }`;
export const SFOCA = `
in vec2 uv; out vec4 o; uniform sampler2D from; uniform vec2 step_;
void main() { vec4 c = texture(from, uv) * .227; c += (texture(from, uv + step_ * 1.385) + texture(from, uv - step_ * 1.385)) * .3162 + (texture(from, uv + step_ * 3.231) + texture(from, uv - step_ * 3.231)) * .0703; o = c; }`;

/** Una trama che si ripete senza bordi: granelli (b), nuvole (a). */
export const GRANA = `
in vec2 uv; out vec4 o;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 lean(vec2 i, float n) { i = mod(i, n); float a = hash(i * .731 + n) * 6.28318; return vec2(cos(a), sin(a)); }
float bump(vec2 p, float n) { vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(dot(lean(i, n), f), dot(lean(i + vec2(1, 0), n), f - vec2(1, 0)), u.x), mix(dot(lean(i + vec2(0, 1), n), f - vec2(0, 1)), dot(lean(i + vec2(1, 1), n), f - vec2(1, 1)), u.x), u.y); }
float many(vec2 p, float n, int turns) { float s = 0., k = .5; for (int i = 0; i < turns; i++) { s += k * bump(p * n, n); n *= 2.; k *= .5; } return s; }
void main() { o = vec4(0., 0., (bump(uv * 128., 128.) * .5 + bump(uv * 64. + 7.3, 64.) * .5) * .5 + .5, many(uv + .11, 4., 6) * .9 + .5); }`;
