// Gli attrezzi per disegnare con la scheda video. Vengono dal gioco (progetto di Risacca, web/nottiluca/js/gl.js), ridotti a quello che serve qui e con
// una differenza: gli shader si compilano senza fermare la pagina, con "programma" del motore del sito.
import { programma } from '../../js/nucleo.js';

export function contesto(tela) {
  const g = tela.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!g) return null;
  g.fondo = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float'); // la luce va oltre il bianco: servono superfici che la contengano
  g.getExtension('OES_texture_float_linear'); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.disable(g.DEPTH_TEST); return g;
}

const TESTA = '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n';
/** Un triangolo solo che copre tutto: uv va da 0 a 1. */
const PIENO = 'out vec2 uv; void main() { uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0., 1.); }';

/** Un programma con i suoi valori: p.set({ nome: numero | elenco | superficie }). Prima di usarlo, p.prova() deve dire di sì. */
export function programmi(g, frammento, vertice = PIENO, attributi = []) {
  const P = programma(g, TESTA + vertice, TESTA + frammento, attributi); let unita = null;
  const io = {
    prova: () => P.prova(),
    usa() { g.useProgram(P.pr); if (!unita) { unita = {}; let n = 0; for (const k in P.u) if (P.u[k].t === g.SAMPLER_2D) unita[k] = n++; } return io; },
    set(v) {
      for (const k in v) { const u = P.u[k], x = v[k]; if (!u) continue;
        if (u.t === g.SAMPLER_2D) { g.activeTexture(g.TEXTURE0 + unita[k]); g.bindTexture(g.TEXTURE_2D, x?.trama ?? x); g.uniform1i(u.l, unita[k]); }
        else if (u.t === g.FLOAT) u.n > 1 ? g.uniform1fv(u.l, x) : g.uniform1f(u.l, x); else if (u.t === g.FLOAT_VEC2) g.uniform2fv(u.l, x); else if (u.t === g.FLOAT_VEC3) g.uniform3fv(u.l, x); else if (u.t === g.FLOAT_VEC4) g.uniform4fv(u.l, x); else g.uniform1i(u.l, x); }
      return io;
    },
    pieno() { g.drawArrays(g.TRIANGLES, 0, 3); return io; },
  };
  return io;
}

/** Una superficie su cui disegnare, da rileggere poi come immagine. */
export function bersaglio(g, w, h, { mezza = true, ripeti = false, livelli = false } = {}) {
  const fine = mezza && g.fondo, trama = g.createTexture(), quadro = g.createFramebuffer(), t = { trama, quadro, w: 0, h: 0 };
  t.misura = (a, b) => {
    a = Math.max(1, Math.round(a)); b = Math.max(1, Math.round(b)); if (a === t.w && b === t.h) return t; [t.w, t.h] = [a, b]; g.bindTexture(g.TEXTURE_2D, trama);
    g.texImage2D(g.TEXTURE_2D, 0, fine ? g.RGBA16F : g.RGBA8, a, b, 0, g.RGBA, fine ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null); const w = ripeti ? g.REPEAT : g.CLAMP_TO_EDGE;
    for (const [k, v] of [[g.TEXTURE_WRAP_S, w], [g.TEXTURE_WRAP_T, w], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, livelli ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, quadro); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, trama, 0); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return t;
  };
  t.su = () => { g.bindFramebuffer(g.FRAMEBUFFER, quadro); g.viewport(0, 0, t.w, t.h); return t; };
  t.livelli = () => { g.bindTexture(g.TEXTURE_2D, trama); g.generateMipmap(g.TEXTURE_2D); return t; };
  return t.misura(w, h);
}

/** Una tela disegnata, pronta per la scheda video. */
export function immagine(g, da) {
  const trama = g.createTexture(); g.bindTexture(g.TEXTURE_2D, trama); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, da); g.generateMipmap(g.TEXTURE_2D);
  for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return trama;
}

/** Un elenco di forme uguali: misure dice quanti numeri per ogni attributo, uno per forma se "ognuna", altrimenti uno per vertice. */
export function elenco(g, misure, quante, { ognuna = true, tipo = g.TRIANGLE_STRIP } = {}) {
  const passo = misure.reduce((a, b) => a + b, 0), dati = new Float32Array(passo * quante), buffer = g.createBuffer(), vao = g.createVertexArray(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buffer); g.bufferData(g.ARRAY_BUFFER, dati.byteLength, g.DYNAMIC_DRAW);
  let da = 0, n = 0; misure.forEach((k, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, k, g.FLOAT, false, passo * 4, da * 4); if (ognuna) g.vertexAttribDivisor(i, 1); da += k; }); g.bindVertexArray(null);
  return { vuota() { n = 0; }, metti(...v) { if (n < quante) dati.set(v, passo * n++); }, disegna() { if (!n) return; g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buffer); g.bufferSubData(g.ARRAY_BUFFER, 0, dati, 0, passo * n); ognuna ? g.drawArraysInstanced(tipo, 0, 4, n) : g.drawArrays(tipo, 0, n); g.bindVertexArray(null); } };
}

/** La superficie principale: ha la profondità, e i bordi dei solidi escono lisci. Si legge poi da .esce */
export function palco(g) {
  const esce = bersaglio(g, 4, 4), quadro = g.createFramebuffer(), colore = g.createRenderbuffer(), fondo = g.createRenderbuffer(), punti = g.fondo ? Math.min(4, g.getParameter(g.MAX_SAMPLES)) : 0;
  const io = { esce,
    misura(w, h) { esce.misura(w, h); g.bindFramebuffer(g.FRAMEBUFFER, quadro); for (const [b, tipo, dove] of [[colore, g.fondo ? g.RGBA16F : g.RGBA8, g.COLOR_ATTACHMENT0], [fondo, g.DEPTH_COMPONENT24, g.DEPTH_ATTACHMENT]]) { g.bindRenderbuffer(g.RENDERBUFFER, b); g.renderbufferStorageMultisample(g.RENDERBUFFER, punti, tipo, esce.w, esce.h); g.framebufferRenderbuffer(g.FRAMEBUFFER, dove, g.RENDERBUFFER, b); } return io; },
    su() { g.bindFramebuffer(g.FRAMEBUFFER, quadro); g.viewport(0, 0, esce.w, esce.h); g.clear(g.DEPTH_BUFFER_BIT); return io; },
    fatto() { g.bindFramebuffer(g.READ_FRAMEBUFFER, quadro); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, esce.quadro); g.blitFramebuffer(0, 0, esce.w, esce.h, 0, 0, esce.w, esce.h, g.COLOR_BUFFER_BIT, g.NEAREST); g.invalidateFramebuffer(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]); } }; // sui telefoni risparmia memoria da spostare
  return io;
}

/** Un solido disegnato in molte copie: ha punti, direzioni e triangoli; misure dice i numeri di ogni copia. */
export function solido(g, { at, normal, index }, misure, quante) {
  const passo = misure.reduce((a, b) => a + b, 0), dati = new Float32Array(passo * quante), vao = g.createVertexArray(), copie = g.createBuffer(); g.bindVertexArray(vao);
  [at, normal].forEach((v, i) => { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 0, 0); });
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, copie); g.bufferData(g.ARRAY_BUFFER, dati.byteLength, g.DYNAMIC_DRAW);
  let da = 0, n = 0, fresco = false; misure.forEach((k, i) => { g.enableVertexAttribArray(i + 2); g.vertexAttribPointer(i + 2, k, g.FLOAT, false, passo * 4, da * 4); g.vertexAttribDivisor(i + 2, 1); da += k; }); g.bindVertexArray(null);
  return { vuota() { n = 0; }, metti(...v) { if (n < quante) { dati.set(v, passo * n++); fresco = true; } }, disegna() { if (!n) return; g.bindVertexArray(vao); if (fresco) { g.bindBuffer(g.ARRAY_BUFFER, copie); g.bufferSubData(g.ARRAY_BUFFER, 0, dati, 0, passo * n); fresco = false; } g.drawElementsInstanced(g.TRIANGLES, index.length, g.UNSIGNED_SHORT, 0, n); g.bindVertexArray(null); } };
}
