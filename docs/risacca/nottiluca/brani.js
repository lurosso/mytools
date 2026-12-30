// I cinque brani e le loro schede. La scheda di un brano sta nel file dei suoi livelli: da dove a dove gira, dove esplode, e le tre
// difficoltà, come le scrive il gioco. Per cambiare un brano basta copiare due file, suoni/<nome>.mp3 e livelli/<nome>.json: qui dentro ci sono solo i nomi.
export const BRANI = [
  { file: 'drop', titolo: 'Plancton', dice: 'sale piano, poi esplode' }, { file: 'anteprima1', titolo: 'Passo di Granchio', dice: 'un funk di notte' }, { file: 'anteprima2', titolo: 'Quasi Marea', dice: 'una ballata lenta' },
  { file: 'anteprima3', titolo: 'Quaranta Metri', dice: 'techno sott’acqua' }, { file: 'anteprima4', titolo: 'Tuffo di Rincorsa', dice: 'un pop di corsa' }];

/** Quanto prima della fine del giro si smette di chiedere qualcosa a chi suona, in millisecondi. */
const BORDO = 40;
/** Alla fine del giro il tempo torna indietro: le note che ci cadono sopra non si possono suonare, e un nastro deve finire un attimo prima. */
export const giuste = (note, da, a) => note.filter(n => n.t >= da * 1000 - BORDO / 2 && n.t < a * 1000 - BORDO).map(n => {
  const fine = Math.round(a * 1000 - BORDO); if (n.kind !== 'hold' || n.end <= fine) return n; const { end, path, ...resto } = n; return fine - n.t >= 200 ? { ...resto, end: fine, path: path.filter(([t]) => t < fine) } : { ...resto, kind: 'tap' }; });

const schede = new Map(), pronte = [];
/**
 * { da, a: il giro, in secondi; botto: dove esplode; parte: da dove si comincia a suonarlo; ascolto: da dove, mentre si sceglie; battito, fase, battuta; livelli }.
 * Si comincia tre battute prima dell'esplosione, e chi sta scegliendo ne sente due: in tutti e due i casi è questione di pochi secondi. Con un brano lento ne basta una di meno.
 */
export const scheda = i => { if (!schede.has(i)) schede.set(i, (async () => {
  const r = await fetch(new URL(`./livelli/${BRANI[i].file}.json`, import.meta.url)); if (!r.ok) throw new Error('manca il livello ' + BRANI[i].file); const { loop, drop, levels } = await r.json(), { from: da, to: a } = loop, g = levels[0].grid[0], battito = g.beat / 1000, battuta = battito * (levels[0].meter ?? 4), botto = drop / 1000, lento = battuta > 2.6 ? 1 : 0;
  return pronte[i] = { da, a, botto, parte: Math.max(da, botto - (3 - lento) * battuta), ascolto: Math.max(da, botto - (2 - lento) * battuta), battito, fase: g.phase / 1000, battuta, livelli: levels.map(l => ({ ...l, notes: giuste(l.notes, da, a) })) }; })().catch(e => { schede.delete(i); throw e; })); return schede.get(i); };
/** La scheda, se è già arrivata. */
export const pronta = i => pronte[i];
