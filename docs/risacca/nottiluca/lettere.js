// L'alfabeto disegnato per Risacca (progetto di Risacca, web/js/lettering.js e web/nottiluca/js/glyphs.js): qui solo le lettere delle parole del colpo e le cifre.
/** Ogni segno: [larghezza, tracciato, ...onde]. Un'onda è [x0, y, x1]: le stanghette orizzontali del marchio. */
const SEGNI = {
  A: [84, 'M8,92V48A34,40 0 0 1 76,48V92', [8, 64, 76]], B: [70, 'M8,8V92H40A21,21 0 0 0 40,50H36A21,21 0 0 0 36,8H8', [8, 50, 38]], E: [68, 'M60,8H29A21,21 0 0 0 8,29V71A21,21 0 0 0 29,92H60', [8, 50, 56]],
  I: [16, 'M8,8V92'], N: [78, 'M8,8V92M8,42A31,34 0 0 1 70,42V92'], O: [92, 'M84,50A38,42 0 1 1 8,50A38,42 0 1 1 84,50Z'], P: [70, 'M8,92V8H39A23,23 0 0 1 39,54', [8, 54, 40]], T: [76, 'M38,10V92', [6, 10, 70]],
  U: [78, 'M8,8V58A31,34 0 0 0 70,58V8'], V: [78, 'M8,8L39,92L70,8'],
  0: [76, 'M68,50A30,42 0 1 1 8,50A30,42 0 1 1 68,50Z'], 1: [40, 'M8,26L30,8V92'], 2: [70, 'M9,32A26,24 0 0 1 61,32C61,56 9,68 9,92H62'], 3: [70, 'M11,18A25,21 0 1 1 34,50A27,21 0 1 1 9,80'], 4: [76, 'M54,92V8L8,66', [8, 66, 70]],
  5: [70, 'M58,8H18L14,46A27,25 0 1 1 9,80'], 6: [72, 'M54,9C28,18 8,40 8,64A28,28 0 1 0 64,64A28,28 0 0 0 9,58'], 7: [68, 'M8,8H60L24,92'], 8: [72, 'M36,50A23,21 0 1 1 36,8A23,21 0 1 1 36,50A28,21 0 1 1 36,92A28,21 0 1 1 36,50'], 9: [72, 'M18,91C44,82 64,60 64,36A28,28 0 1 0 8,36A28,28 0 0 0 63,42'],
  '.': [16, 'M8,91L8,92'],
};
const STACCO = 15, onda = ([x0, y, x1]) => { let d = ''; for (let k = 0; k <= 16; k++) { const u = k / 16; d += `${k ? 'L' : 'M'}${(x0 + (x1 - x0) * u).toFixed(1)} ${(y - Math.sin(u * Math.PI * 2) * 7.5 * Math.min(1, Math.min(u, 1 - u) * 5)).toFixed(1)}`; } return d; };
const vie = c => { const [, d, ...o] = SEGNI[c]; return [d, ...o.map(onda)]; };

export const PAROLE = ['BUIO', 'TENUE', 'VIVA', 'PIENA'];
/** Le parole del colpo su una tela sola, e dove sta ognuna. */
export function parole() {
  const ALTO = 150, BORDO = 46, c = document.createElement('canvas'), dove = {}, posti = []; let x = 0, y = 0;
  for (const s of PAROLE) { const w = [...s].reduce((a, l) => a + SEGNI[l][0] + STACCO, -STACCO) + BORDO * 2; if (x + w > 1024) { x = 0; y += ALTO + BORDO; } posti.push([s, x, y, w]); x += w; }
  c.width = 1024; c.height = y + ALTO + BORDO; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#f00'; g.lineWidth = 14; g.lineCap = g.lineJoin = 'round';
  for (const [s, sx, sy, w] of posti) { g.save(); g.translate(sx + BORDO, sy + BORDO + 2); for (const l of s) { for (const d of vie(l)) g.stroke(new Path2D(d)); g.translate(SEGNI[l][0] + STACCO, 0); } g.restore(); const h = ALTO + BORDO; dove[s] = { u0: sx / 1024, u1: (sx + w) / 1024, v0: 1 - (sy + h) / c.height, v1: 1 - sy / c.height, lungo: w / h }; }
  return { tela: c, dove };
}
/** Numeri che cambiano di continuo: si ridisegnano solo le cifre diverse. L'altezza la decide il foglio di stile. */
export class Cifre {
  #mostra = ''; #note = new Map();
  constructor(el) { this.el = el; el.setAttribute('aria-hidden', 'true'); }
  scrivi(t) {
    t = String(t); if (t === this.#mostra) return; const { el } = this; while (el.children.length > t.length) el.lastChild.remove();
    [...t].forEach((c, i) => { if (this.#mostra.length === t.length && this.#mostra[i] === c) return; const g = this.#segno(c); el.children[i] ? el.children[i].replaceWith(g) : el.append(g); }); this.#mostra = t;
  }
  #segno(c) {
    if (!this.#note.has(c)) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 -2 ${SEGNI[c][0]} 104`); s.style.aspectRatio = `${SEGNI[c][0]} / 104`; for (const d of vie(c)) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); } this.#note.set(c, s); }
    return this.#note.get(c).cloneNode(true);
  }
}
