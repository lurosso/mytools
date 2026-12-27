// Il fascio delle due trombe: un centinaio di nastri larghi che ondeggiano. Li disegna la scheda grafica in un colpo solo: su una tela normale,
// in Firefox, costavano quaranta millesimi di secondo a fotogramma.
import { programma, imposta, attendi, resa, desta } from '../js/nucleo.js';

const PASSI = 72, VS = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec2 a; layout(location=1) in vec4 s; // a: lungo il nastro 0-1, lato -1/1. s: tromba, quale nastro -1..1, tinta, tipo (0 pieno, 1 filo rosso, 2 filo blu)
uniform vec2 R, F[2], A[2]; uniform vec4 G; uniform float Q, D; uniform vec3 C[2]; // R: misure. F: frequenza e fase. A: ampiezza e sfasamento. G: centro, lunghezza, bocca, mezza larghezza. Q: girato di un quarto
out vec3 vC; out float vA, vV, vM;
vec2 punto(float u, int l, float k) {
  float q = clamp((u - .03) / .87, 0., 1.), y = mix(k * R.y * .72, k * G.z, q * q * (3. - 2. * q)), z = sin((l == 1 ? 1. - u : u) * F[l].x + F[l].y + k * A[l].y) * A[l].x * (1.35 - abs(k)) * sin(u * 3.0159289 + .06);
  return vec2(l == 1 ? R.x - u * G.y : u * G.y, G.x + y + z);
}
void main() {
  int l = int(s.x + .5), n = int(s.w + .5); float u = a.x, k = s.y, m = n == 0 ? G.w : 1.75, largo = m + 1. / D;
  vec2 p = punto(u, l, k), t = punto(min(u + .008, 1.), l, k) - punto(max(u - .008, 0.), l, k); p += normalize(vec2(-t.y, t.x)) * a.y * largo; vV = a.y * largo * D; vM = m * D;
  vec3 c = C[l], c0 = c * mix(.42, 1., s.z), c1 = mix(c, vec3(1.), .34 * s.z); vC = n == 1 ? vec3(1., .157, .235) : n == 2 ? vec3(.235, .353, 1.) : u < .7 ? mix(c0, c1, u / .7) : mix(c1, c, (u - .7) / .3); vA = n == 0 ? 1. : .6;
  vec2 e = Q > .5 ? vec2(1. - p.y / R.y, p.x / R.x) : p / R; gl_Position = vec4(e.x * 2. - 1., 1. - e.y * 2., 0., 1.);
}`, FS = `#version 300 es
precision highp float; in vec3 vC; in float vA, vV, vM; out vec4 o; void main() { float a = clamp(vM + .5 - abs(vV), 0., 1.) * vA; o = vec4(vC * a, a); }`;

export function creaImbuto(c) {
  const g = c.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }), o = { w: 1, h: 1, d: 1, disegna() {} };
  const mis = () => { o.w = c.clientWidth || 1; o.h = c.clientHeight || 1; o.d = Math.min(devicePixelRatio || 1, 1.75) * resa.q; const w = Math.round(o.w * o.d), h = Math.round(o.h * o.d); if (c.width !== w) c.width = w; if (c.height !== h) c.height = h; desta(); }; new ResizeObserver(mis).observe(c); addEventListener('resa', mis); mis();
  if (!g) { c.classList.add('senza-gl'); return o; }
  const P = programma(g, VS, FS), svela = attendi(c), nastri = g.createBuffer(); let N = 0, quanti = 0; g.bindVertexArray(g.createVertexArray());
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, Float32Array.from({ length: (PASSI + 1) * 4 }, (_, i) => (i % 2 ? (i % 4 === 1 ? -1 : 1) : Math.floor(i / 4) / PASSI)), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.bindBuffer(g.ARRAY_BUFFER, nastri); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, 0, 0); g.vertexAttribDivisor(1, 1);
  /** v: { W, H, girato, cy, col, bocca, N, F, A, C } */
  o.disegna = v => {
    if (!P.prova()) return; if (v.N !== N) { N = v.N; const l = []; for (const t of [0, 1]) for (let i = 0; i < N; i++) for (const n of i && i < N - 1 ? [0] : [0, 1, 2]) l.push(t, (i + .5) / N * 2 - 1, .5 + .5 * Math.sin(i * 2.4), n); quanti = l.length / 4; g.bindBuffer(g.ARRAY_BUFFER, nastri); g.bufferData(g.ARRAY_BUFFER, new Float32Array(l), g.STATIC_DRAW); }
    g.viewport(0, 0, c.width, c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(P.pr);
    imposta(g, P.u, { R: [v.W, v.H], G: [v.cy, v.col, v.bocca, v.H * .72 / N * 1.16], Q: +v.girato, D: o.d }); g.uniform2fv(P.u.F.l, v.F); g.uniform2fv(P.u.A.l, v.A); g.uniform3fv(P.u.C.l, v.C); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, (PASSI + 1) * 2, quanti); svela();
  };
  return o;
}
