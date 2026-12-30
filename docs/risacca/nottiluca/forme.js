// Le forme solide: tasti, cornici, fili, schegge. Dal gioco (progetto di Risacca, web/nottiluca/js/solids.js), senza cambiare niente di come sono fatte.
const giro = (n, r = () => 1) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, k = r(a); return [Math.cos(a) * k, Math.sin(a) * k]; });
/** Un poligono dai lati dritti e dagli angoli morbidi: ogni lato ha una direzione e una distanza dal centro. */
const morbido = (lati, tondo) => a => lati.reduce((s, [d, l]) => s + (Math.max(0, Math.cos(a - d * Math.PI / 180)) / l) ** tondo, 0) ** (-1 / tondo);
function normali(at, index) {
  const normal = new Array(at.length).fill(0);
  for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3], u = [0, 1, 2].map(k => at[b + k] - at[a + k]), v = [0, 1, 2].map(k => at[c + k] - at[a + k]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const p of [a, b, c]) for (let k = 0; k < 3; k++) normal[p + k] += f[k]; }
  return normal;
}
const unisci = (n, anelli) => { const index = []; for (let r = 0; r + 1 < anelli; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n, c = a + n, d = b + n; index.push(a, c, b, b, c, d); } return index; };
const lunghe = normal => { for (let i = 0; i < normal.length; i += 3) { const l = Math.hypot(normal[i], normal[i + 1], normal[i + 2]) || 1; for (let k = 0; k < 3; k++) normal[i + k] /= l; } return normal; };
/** anelli: [quanto è largo, altezza], dal basso in alto. Con un ultimo zero il solido si chiude in cima. */
function alza(linea, anelli) {
  const n = linea.length, at = []; for (const [k, y] of anelli) for (const [x, z] of linea) at.push(x * k, y, z * k); const index = unisci(n, anelli.length), normal = normali(at, index);
  if (anelli.at(-1)[0] < .01) for (let i = 0; i < n; i++) normal.splice(((anelli.length - 1) * n + i) * 3, 3, 0, 1, 0); return { at, normal: lunghe(normal), index };
}
export const filo = () => alza(giro(40, morbido([[0, 1], [90, 1], [180, 1], [270, 1]], 14)), [[1, 0], [1, .7], [.985, .86], [.95, .96], [.9, 1], [.5, 1.004], [0, 1.005]]);
export const scheggia = () => alza(giro(6, a => [1, .7, .95, .62, .85, .75][Math.round(a / (2 * Math.PI) * 6) % 6]), [[.75, -.2], [1, 0], [.7, .2], [0, .24]]);
/** Un rettangolo dagli angoli tondi, ristretto di d (o allargato, se è negativo): sempre lo stesso numero di punti. */
function pannello(d, tondo = .17, a = 1, b = .62) {
  const w = Math.max(.001, a - d), h = Math.max(.001, b - d), r = Math.min(Math.max(.004, tondo - d), w, h), out = [];
  for (const [x, z, da] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 8; i++) { const q = (da + i / 8) * Math.PI / 2; out.push([x * (w - r) + Math.cos(q) * r, z * (h - r) + Math.sin(q) * r]); } return out;
}
/** Ogni anello ha il suo contorno: [quanto rientra, altezza]. */
function monta(anelli) { const linee = anelli.map(([d]) => pannello(d)), at = linee.flatMap((l, i) => l.flatMap(([x, z]) => [x, anelli[i][1], z])), index = unisci(linee[0].length, anelli.length); return { at, normal: lunghe(normali(at, index)), index }; }
/** Il tasto: fianchi dritti e alti, spigolo largo e levigato, faccia piana. */
export const tasto = () => monta([[.07, 0], [.02, .03], [0, .1], [0, .36], [.008, .43], [.03, .49], [.065, .53], [.11, .55], [.16, .556], [.3, .56], [.46, .562], [.619, .563]]);
/** La cornice sottile che segna il colpo: lo stesso rettangolo, appena più grande. */
export const cornice = () => monta([[-.092, -.03], [-.092, .05], [-.086, .064], [-.074, .07], [-.05, .07], [-.038, .064], [-.032, .05], [-.032, -.03]]);
