// Come vive l'acqua con ogni canzone. Tutte costeggiano il nastro finché la musica è raccolta, trattengono il fiato e poi si aprono; ma ognuna ha le sue tinte,
// prese dalla copertina, il suo modo di muoversi e il suo modo di aprirsi.
import { dolce, limita, mix } from '../../js/nucleo.js';
const tinte = (creste, fondi) => new Float32Array([...creste, ...fondi].flatMap(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)));
/** Gli strati dal più vicino al nastro al più lontano: colore in cresta, poi in fondo. L'ultimo fondo è sempre quello della pagina, che continua sopra e sotto. */
export const TINTE = [
  tinte(['#5fb3b3', '#2c7f86', '#145561', '#0a3844'], ['#2c7f86', '#1f6871', '#0e4450', '#06222b']), // Plancton: il mare della pagina
  tinte(['#ffb08c', '#e06d5f', '#8c4350', '#33293b'], ['#e98a6e', '#b9504f', '#54303f', '#06222b']), // Passo di Granchio: l'ultima luce sulla riva
  tinte(['#b9c8ec', '#5b7cc9', '#34508a', '#16304e'], ['#8ea6de', '#46639f', '#22406e', '#06222b']), // Quasi Marea: la luna
  tinte(['#3fa598', '#1d6f72', '#0c4650', '#06303a'], ['#2a7f7a', '#12535a', '#07333c', '#06222b']), // Quaranta Metri: più scura, più giù
  tinte(['#fff3e2', '#8fd3c9', '#3fa598', '#145561'], ['#cfe9e5', '#5fb3b3', '#1f6871', '#06222b'])]; // Tuffo di Rincorsa: schiuma

/**
 * Come si apre. stretta: in quante battute si chiude, prima. svelto: quanto in fretta scappa. corre: a che velocità la pista cambia tinta. gocce: quante, e quanto lontano. colpo: la gobba che percorre il
 * nastro, alta e veloce. zoom: quanto ci si avvicina. torna: in quanti secondi l'acqua rientra, a fine giro. scuro: da quale strato in poi una scritta deve essere chiara. inversa: la pista è scura prima e chiara dopo.
 */
export const APRE = [
  { stretta: 3, svelto: 6.2, corre: 24, gocce: [160, 1], colpo: [.3, 11], zoom: .075, torna: 2.1, scuro: 1 },
  { stretta: 2, svelto: 6.6, corre: 24, gocce: [120, .9], colpo: [.24, 11], zoom: .06, torna: 2, scuro: 2 },
  { stretta: 1.5, svelto: 2.3, corre: 8, gocce: [54, .42], colpo: [.13, 5], zoom: .025, torna: 3.6, scuro: 1 }, // una ballata non esplode: si apre come una tenda
  { stretta: 1, svelto: 7, corre: 30, gocce: [170, 1.05], colpo: [.3, 13], zoom: .09, torna: 3.6, scuro: 1, inversa: true }, // si risale dal fondo, e fuori c'è la luce
  { stretta: 1, svelto: 6.8, corre: 24, gocce: [170, 1.3], colpo: [.38, 11], zoom: .085, torna: 2, scuro: 3 }];

const FERMA = { margine: 1, onde: 1, lungo: 1, corre: 1, lato: 0, spinta: 0, lampo: 1 }, onda = x => .5 - .5 * Math.cos(2 * Math.PI * x), LATI = [0, 1, 2, 1, 0, -1, -2, -1];
/**
 * Come si muove intanto. Ogni voce riceve x (a che punto è, da 0 a 1, la parte raccolta), B e u (quanti battiti, e a che punto è questo) e m (schermo stretto). Dice: margine, quanto l'acqua sta lontana; onde, lungo e
 * corre, com'è l'onda; lato, di quanti punti va di lato; spinta, quanto si fa sotto a tempo; lampo, quanto il plancton segue il battito.
 */
const MOTI = [
  ({ u, m }) => ({ spinta: Math.exp(-u * 5) * (m ? 6 : 9) }),
  // un passo di lato a ogni battito, due in qua e due in là, come il granchio
  ({ B, u, m }) => { const n = ((B % 8) + 8) % 8; return { onde: .85, lungo: .8, corre: 1.1, lato: mix(LATI[(n + 7) % 8], LATI[n], dolce(limita(u / .3))) * (m ? 9 : 17), spinta: Math.exp(-u * 6) * 4 }; },
  // la marea: si ritira, poi si alza fin quasi a coprire tutto
  ({ x }) => ({ margine: .4 + 1.05 * onda(.12 + x * .88), onde: 1.35, lungo: 1.7, corre: .45, lampo: .5 }),
  // dal fondo si sale piano: l'acqua preme, batte con la cassa, e si allarga verso la superficie
  ({ x, u, m }) => ({ margine: .25 + .95 * dolce(x), onde: .55, lungo: .55, corre: 1.9, spinta: Math.exp(-u * 4.5) * (m ? 7 : 14), lampo: 2.2 }),
  // la rincorsa: l'acqua si tira indietro, sempre più in fretta
  ({ x, u, m }) => ({ margine: mix(.55, 1.35, x), onde: 1.15, corre: mix(1, 1.8, x), spinta: Math.exp(-u * 5) * (m ? 4 : 7) })];

/**
 * Dove deve stare l'acqua in questo istante. i: quale carattere; p: la scheda del brano; pos: a che punto è il giro; meta: mezza larghezza del nastro dove si colpisce; cima: dove finisce, in alto, la lingua di
 * sabbia; quieta: si sta solo scegliendo, e l'acqua non fa niente.
 */
export function scena({ i, p, pos, B, u, w, h, m, meta, cima, quieta }) {
  const sc = APRE[i], da = quieta ? -1e9 : pos - p.botto, dopo = da >= 0, c = { ...FERMA, ...(quieta ? null : MOTI[i]({ x: limita((pos - p.da) / (p.botto - p.da)), B, u, m })) };
  const stretta = sc.stretta * p.battuta, sale = limita(1 + da / stretta), fiato = dopo ? 0 : dolce(limita((da + p.battito * 1.28) / (p.battito * .83))), torna = dopo ? limita((pos - (p.a - sc.torna)) / sc.torna) : 0;
  const vicino = mix(meta * (m ? .3 : .62) * c.margine, meta * .035, dolce(sale)), strati = [0, 1, 2, 3].map(j => vicino + j * mix(m ? 11 : 24, m ? 7 : 13, sale)), fuga = [0, 0, 0, 0]; let onde = mix((m ? 7 : 13) * c.onde, 1.5, fiato), gobba = 0, resta = 1 - fiato;
  if (dopo) { const s = 1 - Math.exp(-da * sc.svelto), lontano = Math.max(w * .6, 340); for (let j = 0; j < 4; j++) fuga[j] = (1 + .2 * j) * lontano * (torna > 0 ? 1 - dolce(torna) : s); cima = mix(mix(cima, -h * .6, 1 - Math.exp(-da * sc.svelto * 1.45)), cima, dolce(limita(torna * 1.5 - .5))); onde = 13 + 46 * Math.exp(-da * sc.svelto * .65) * Math.min(1, da * 30) * Math.min(1, sc.svelto / 5); gobba = w * .13 * Math.exp(-da * sc.svelto * .8) * Math.min(1, da * 30); resta = 0; }
  return { strati, fuga, cima, onde, gobba, da, dopo, torna, lato: c.lato * resta * (1 - dolce(sale) * .85), spinta: c.spinta * resta * mix(1, .45, sale), lungo: c.lungo, corre: c.corre, lampo: c.lampo, apre: sc };
}
