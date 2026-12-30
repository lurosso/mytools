// Nottiluca dentro la pagina: chi arriva sente la musica cominciare tre battute prima dell'esplosione, e la pista suona da sola finché qualcuno non ci
// mette le mani. Qui stanno insieme il tempo, la messa in scena, i menu e i gesti; disegno, regole, suono e video sono nei file accanto.
import { $, $$, attendi, ciclo, desta, dolce, fermo, finestra, limita, misure, mix, Molla, numero, poi, punta, rett, spezza } from '../../js/nucleo.js';
import { Pista, PISTE, VETRI } from './pista.js';
import { altezza, BRANI, Suono } from './suono.js';
import { BUIO, fatta, lasciata, Partita, PIENA, pronta, quando, Scia, segui, TASTI, tenuta, VIVA } from './regole.js';
import { Cifre, PAROLE } from './lettere.js';
import { copertina } from './copertine.js';
import { Film } from './film.js';

/** I due pezzi che hanno un livello, in secondi: da dove a dove girano, dove comincia la salita, dove esplodono. */
const PLANCTON = { da: .25, a: 31.21774, salita: 9.92742, botto: 15.73387, file: 'drop' }, SUMMER = { da: 58.3975, a: 80.8975, salita: 58.3975, botto: 62.1475, file: 'summer', video: 'ebXbLfLACGM', battuta: 1.875 };
const VIAGGIO = 2.26, PRESTO = .016, TIPO = { tap: 0, hold: 1, flick: 2 }, MARI = ['Calma', 'Mossa', 'Burrasca'], ONDE = [[1, 2.2], [2, 3.4], [3, 4.6]], VOTO = 'mytools-nottiluca-muto', FERMA = 4.47; // ferma: quanto dopo l'esplosione è l'istante che si vede con le animazioni ferme. viaggio: quanto ci mette un tasto ad arrivare. presto: ciò che si disegna adesso si vede tra un attimo

export function avvia(sez, mare) {
  const q = s => $(s, sez), palco = q('.nl-palco'), M = misure(palco), testo = q('.nl-testo'), tocco = q('.nl-tocco'), invito = q('.nl-invito'), bBrano = q('.nl-brano'), bMare = q('.nl-mare'), bSuono = q('.nl-suono'), pCanzoni = q('.nl-canzoni'), pMari = q('.nl-mari'), bSummer = q('.nl-summer'), elFilm = q('.nl-film'), bTorna = q('.nl-torna'), elStato = q('.nl-stato');
  const stretto = matchMedia('(max-width: 860px), (max-aspect-ratio: 1/1)'), dita = matchMedia('(pointer: coarse)'), suono = new Suono(), livelli = {}, punti = new Cifre(q('.nl-score')), serie = new Cifre(q('.nl-serie')), stelle = $$('.nl-stelle i', sez), lettere = spezza(q('h2'));
  let pista = null, svela = null, attivo = false, arrivo = 0, daArrivo = 0, daVia = 0, visto = 0, traccia = 'livello', pezzo = PLANCTON, menu = '', brano = 0, mareScelto = 1, film = null, gioca = false, muto = false, base = null, resto = 0, restoDa = 0, giroFilm = 0, primaPos = 0, partite = new Map(), perse = 0, meglio = 0, mostrati = 0, attende = '';
  let lampo = 0, buia = false, buiaDa = 0, vedi = 1, dischiVisti = 0, foschia = 0, riva = -.56, corsa = 0, battito = -1, corsieDi = '', chiara = false, esploso = null; const giu = [0, 0, 0, 0], tinte = [0, 0, 0, 0].map(() => VETRI[0]), ronzii = new Map(), W = { strati: [0, 0, 0, 0], cima: 9999, onde: 12 }, posto = { sotto: 0, dock: 0, h2: 0, p: 0, px: 0, pw: 0, lettere: [] }, disco = new Molla(0, 150, 20);
  try { muto = sessionStorage.getItem(VOTO) === '1'; } catch { /* memoria vietata: vale per questa pagina */ }
  const classe = (c, si) => sez.classList.toggle(c, si), stato = t => { if (elStato.textContent !== t) elStato.textContent = t; }, suonaDaSola = () => dita.matches ? 'Suona da sola. Tocca una corsia e continui tu.' : 'Suona da sola. Con D F J K, o con il mouse, continui tu.';

  // ------------------------------------------------------------------ il tempo: lo dice il suono, il video, o un orologio muto quando non si può ancora sentire niente
  const tempo = ora => film ? film.at(ora) + giroFilm * (pezzo.a - pezzo.da) : suono.suona ? suono.at(ora) + resto * Math.exp((restoDa - ora) / 160) : base ? base.da + (ora - base.t0) / 1000 : PLANCTON.salita;
  const lungo = () => pezzo.a - pezzo.da, giroDi = T => Math.max(0, Math.floor((T - pezzo.da) / lungo())), livello = () => livelli[pezzo.file]?.[mareScelto];
  /** La partita di un giro. La prima volta le note già passate si danno per fatte. */
  const partita = k => { let p = partite.get(k); if (!p && livello()) { const T = fermo ? pezzo.botto + FERMA : tempo(performance.now()); partite.set(k, p = new Partita(livello(), { da: k === giroDi(T) ? (T - k * lungo()) * 1000 - 30 : 0, sola: !gioca, fila: partite.get(k - 1)?.fila ?? 0 })); partite.delete(k - 2); } return p; };
  const daccapo = () => { partite = new Map(); zittiRonzii(); esploso = null; }, carica = async p => { livelli[p.file] ??= (await (await fetch(new URL(`./livelli/${p.file}.json`, import.meta.url))).json()).levels; desta(); };
  const zittiRonzii = () => { for (const via of ronzii.values()) via(); ronzii.clear(); };

  // ------------------------------------------------------------------ il suono: entra quando può, sempre a tempo con quello che si vede
  /** Il brano comincia dal punto in cui si trova lo spettacolo. L'orologio passa al suono, e la differenza di pochi millesimi si assorbe senza scatti. */
  function entra(da = ora => tempo(ora), entrata = .18) { if (!attivo || film || !suono.sveglio || !suono.pronti[brano]) return; const ora = performance.now(), T = typeof da === 'function' ? tempo(ora) : null; suono.comincia(brano, da, entrata); if (T != null) { resto = T - suono.at(ora); restoDa = ora; if (Math.abs(resto) > .3) resto = 0; } else resto = 0; base = null; invito.hidden = true; poi(() => suono.caricaColpi()); }
  const orologioMuto = da => { base = { da, t0: performance.now() }; resto = 0; };
  /** Al primo tocco, ovunque sia, il suono si sblocca. */
  async function sblocca(e) {
    if (ceduto) { if (!palco.contains(e?.target)) return; ceduto = false; } if (suono.a && suono.sveglio && (suono.voce || film || !attivo || muto)) return; if (!(await suono.prova(1200)) || !attivo || film || suono.voce || muto || fermo || !pista) return;
    await suono.carica(brano).catch(() => {}); if (attivo && base && !suono.voce && !film && !muto) { mare.tace(true); entra(); }
  }
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, sblocca, { passive: true, capture: true });
  suono.cambia = s => { if (s !== 'running' && suono.voce) { orologioMuto(suono.at(performance.now())); suono.taglia(); if (attivo && !muto) invito.hidden = false; } }; // una telefonata, o il sistema che si riprende il suono

  async function arriva() {
    if (attivo) return; attivo = true; ceduto = false; daArrivo = Infinity; const n = ++arrivo; clearTimeout(fineVia); if (film) { daArrivo = performance.now(); mare.tace(true); daccapo(); attende = 'video'; stato('Aspetto il video.'); film.riprendi(); classe('nl-attiva', true); return; }
    const aspetta = mare.tace(true); traccia = 'livello'; pezzo = PLANCTON; brano = 0; disegnaBrano(); if (fermo || !pista) { attivo = true; classe('nl-attiva', true); stato(''); invito.hidden = muto && !fermo || !suono.esiste; daccapo(); desta(); return; }
    let si = !muto && await suono.prova(200); if (n !== arrivo) return; await Promise.all([carica(PLANCTON).catch(() => {}), si ? Promise.race([suono.carica(0).catch(() => {}), new Promise(r => setTimeout(r, 4000))]) : 0, new Promise(r => setTimeout(r, aspetta)), disegnabile()]); if (n !== arrivo) return;
    daArrivo = performance.now(); esploso = null; classe('nl-attiva', true); si &&= suono.sveglio; if (si && suono.pronti[0]) entra(PLANCTON.salita, .35); else { orologioMuto(PLANCTON.salita); invito.hidden = muto || si || !suono.esiste; if (si) suono.carica(0).then(() => { if (n === arrivo && base && !muto) entra(); }).catch(() => {}); else if (!muto) suono.carica(0).catch(() => {}); } daccapo(); stato(suonaDaSola());
  }
  /** La prima volta la scheda grafica deve ancora preparare la pista: la musica la aspetta, ma non più di tre secondi. */
  const disegnabile = () => new Promise(r => { const da = performance.now(), v = () => pista.pronto || performance.now() - da > 3000 ? r() : setTimeout(v, 30); v(); });
  let fineVia = 0, ceduto = false; // ceduto: qualcuno ha riacceso il mare, e Nottiluca aspetta di essere toccata
  /** subito: la scheda non si vede più, e il suono finisce adesso. */
  function vattene(subito) {
    if (!attivo) return; attivo = false; arrivo++; daVia = performance.now(); basta(); chiudi(true); invito.hidden = true; classe('nl-attiva', false); film?.pausa(); if (suono.voce) subito ? suono.taglia(.05) : suono.svanisci(); clearTimeout(fineVia); fineVia = setTimeout(() => { mare.tace(false); if (!attivo && !film) { base = null; stato(''); } }, subito ? 80 : 1280);
  }
  const guarda = new IntersectionObserver(v => { const e = v.at(-1), f = e.intersectionRect.height / (e.rootBounds?.height || innerHeight); visto = f; clearTimeout(sosta); if (f >= .62 && !document.hidden) sosta = setTimeout(arriva, 160); else if (f < .42) vattene(); }, { threshold: Array.from({ length: 26 }, (_, i) => i / 25) }); let sosta = 0; guarda.observe(palco);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(sosta); vattene(true); } else if (visto >= .62) arriva(); }); addEventListener('pagehide', () => vattene(true)); addEventListener('pageshow', e => { if (e.persisted && visto >= .62) arriva(); });
  function zittisci(si) { muto = si; try { si ? sessionStorage.setItem(VOTO, '1') : sessionStorage.removeItem(VOTO); } catch { /* vale per questa pagina */ } suono.muto(si); film?.muto(si); segnaSuono(); if (si) { invito.hidden = !fermo; return; } if (fermo || !pista) { richiesta(); return; } if (!suono.voce && !film && attivo) sblocca(); }
  const segnaSuono = () => { bSuono.setAttribute('aria-pressed', String(muto)); bSuono.setAttribute('aria-label', muto ? 'Rimetti il suono' : 'Togli il suono'); bSuono.title = muto ? 'Rimetti il suono (M)' : 'Togli il suono (M)'; };
  /** Con le animazioni ferme, o senza scheda grafica, la musica parte solo se qualcuno la chiede. */
  async function richiesta() { if (muto) { muto = false; segnaSuono(); suono.muto(false); try { sessionStorage.removeItem(VOTO); } catch { /* pazienza */ } } if (!fermo && pista) { sblocca(); return; } if (!(await suono.prova(1500))) return; await suono.carica(brano).catch(() => {}); if (!attivo || suono.voce || !suono.pronti[brano]) return; mare.tace(true); entra(brano ? BRANI[brano].giro[0] : PLANCTON.salita, .35); }
  invito.addEventListener('click', richiesta); bSuono.addEventListener('click', () => zittisci(!muto)); segnaSuono(); if (muto) suono.muto(true); if (fermo) q('.nl-invito span').textContent = 'Fai partire la musica';

  // ------------------------------------------------------------------ chi suona: la pista da sola, o chi la tocca
  function tocca(id, u, ora, tasto) {
    if (!attivo || menu || traccia === 'ascolta' || attende || fermo || !pista) return; const T = tempo(ora), k = giroDi(T), p = partita(k); if (!p) return; const ms = (T - k * lungo()) * 1000;
    if (!gioca) { gioca = true; meglio = 0; for (const x of partite.values()) { x.sola = false; x.fila = x.grezzo = x.lunga = 0; } mostrati = -1; classe('nl-gioca', true); stato(''); suono.caricaColpi(); } perse = 0;
    const n = p.premi(id, u, ms, tasto), corsie = corsieA(T), c = limita(Math.floor(((u - .5) * pista.larga(4) / pista.larga(corsie) + .5) * corsie), 0, corsie - 1); if (!n) { giu[c] = Math.max(giu[c], .45); tinte[c] = PISTE[buia ? 'scura' : 'chiara'].thread; } reagisci(p, ms);
  }
  const sposta = (id, u, strada, ora) => { if (!gioca) return; const T = tempo(ora), p = partita(giroDi(T)), ms = (T - giroDi(T) * lungo()) * 1000; if (p) { p.muovi(id, u, strada, ms); reagisci(p, ms); } }, alza = (id, ora) => { if (!gioca) return; const T = tempo(ora), p = partita(giroDi(T)), ms = (T - giroDi(T) * lungo()) * 1000; if (p) { p.lascia(id, ms); reagisci(p, ms); } };
  /** Nessuna schermata di sconfitta: chi smette restituisce la pista, che riprende da sola. */
  function basta(detto) { if (!gioca) return; gioca = false; const T = tempo(performance.now()); for (const [k, p] of partite) { p.riposa((T - k * lungo()) * 1000); reagisci(p, (T - k * lungo()) * 1000); p.sola = true; } zittiRonzii(); classe('nl-gioca', false); if (detto) stato('Riprende da sola. Tocca quando vuoi.'); }
  function reagisci(p, ms) {
    const L = livello(), forte = gioca;
    for (const x of p.prendi()) {
      const { nota: n, esito } = x, X = pista.a(x.che === 'fine' ? segui(n, Math.min(ms, n.end)) : n.lane, n.of), lato = limita(X * .7, -.35, .35), c = VETRI[TIPO[n.kind]], midi = altezza(L, n.tone), mia = forte && n.dito !== 'sola';
      if (x.che === 'colpo') {
        giu[n.lane] = 1; tinte[n.lane] = c; if (vedi > .5) { pista.rompi(X, c, esito === PIENA ? 7 : 4); pista.cerchio(X, c); pista.scrivi(PAROLE[esito], X); } const f = (.6 + .4 * n.power) * (esito === PIENA ? 1 : esito === VIVA ? .85 : .6);
        if (mia) { if (n.kind === 'hold') { suono.colpo('presa', { midi, lato, forza: f }); ronzii.set(n, suono.ronza(midi, lato)); } else suono.colpo(n.kind === 'flick' ? 'guizzo' : n.twin ? 'gemelle' : 'onda', { midi, lato, forza: n.twin ? f * .75 : f }); if (esito === PIENA) suono.colpo('piena', { midi, lato, forza: f }); }
      } else if (x.che === 'fine') { ronzii.get(n)?.(); ronzii.delete(n); if (esito === BUIO) { suono.colpo('buio', { forza: .6 }); suono.affonda(); } else { giu[Math.round(segui(n, n.end))] = .8; if (vedi > .5) { pista.rompi(X, c, 5); pista.cerchio(X, c); } if (mia) suono.colpo('rilascio', { midi, lato, forza: .8 }); } }
      else if (x.che === 'lasciata') { ronzii.get(n)?.(); ronzii.delete(n); } else if (x.che === 'ripresa') ronzii.set(n, suono.ronza(midi, lato));
      else if (x.che === 'persa' && gioca) { if (vedi > .5) pista.scrivi(PAROLE[BUIO], X); suono.colpo('buio', { forza: .6 }); suono.affonda(); perse++; }
      if (x.su && forte) { lampo = 1; suono.colpo(`fioritura${p.volte - 1}`, { midi: altezza(L) }); } if (esito === BUIO && x.era >= 10 && forte) suono.colpo('spento', { midi: altezza(L) });
      if (forte) segnaFila(p.fila, p.volte, esito);
    }
    if (perse >= 3) { perse = 0; basta(true); }
  }
  const elFila = q('.nl-fila'), voltePer = q('.nl-fila small'); function segnaFila(n, v, esito) { elFila.classList.toggle('su', n > 1); if (n < 2) return; serie.scrivi(n); voltePer.textContent = v > 1 ? `di fila, ×${v}` : 'di fila'; serie.el.animate([{ transform: `scale(${esito === PIENA ? 1.16 : 1.08})` }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,.9,.3,1)' }); }
  const corsieA = T => { const L = livello(); if (!L) return 3; const ms = (T - giroDi(T) * lungo()) * 1000; return (L.layout.findLast(x => x.at <= ms) ?? L.layout[0]).lanes; };
  /** Le correnti: quante adesso, quante in fondo, dove cambiano. Il cambio arriva insieme ai tasti, e a fine giro si torna a quelle di prima. */
  function strada(T, V) {
    if (menu === 'mari' || traccia === 'ascolta') return { lanes: [3, 3, 0], rings: [3, 3, 1] }; const L = livello(); if (!L) return { lanes: [3, 3, 0], rings: [3, 3, 1] }; const k = giroDi(T), tutte = []; for (const g of k ? [k - 1, k, k + 1] : [0, 1]) L.layout.forEach((x, i) => tutte.push({ at: g * lungo() + (i ? x.at / 1000 : pezzo.da), lanes: x.lanes })); const cambi = tutte.filter((x, i) => !i || x.lanes !== tutte[i - 1].lanes);
    const i = Math.max(0, cambi.findLastIndex(x => x.at <= T)), qui = cambi[i], prossimo = cambi[i + 1], fa = i ? (T - qui.at) * V : 9; if (fa < 1.2) return { lanes: [cambi[i - 1].lanes, qui.lanes, fa], rings: [cambi[i - 1].lanes, qui.lanes, limita(fa / .35)] }; return { lanes: prossimo ? [qui.lanes, prossimo.lanes, -(prossimo.at - T) * V] : [qui.lanes, qui.lanes, 0], rings: [qui.lanes, qui.lanes, 1] };
  }
  /** Le note di questo giro e di quello dopo, che si vedono già arrivare. */
  function inPista(T, V) {
    const notes = [], tubes = [], k = giroDi(T), via = pista.fondo / V; if (vedi < .01 || !livello()) return { notes, tubes };
    for (const g of [k, k + 1]) { if (g > k && (g * lungo() + pezzo.da) - T > via) break; const p = partita(g), ms = (T - g * lungo()) * 1000; if (!p) break;
      for (let i = Math.max(0, p.prima - 6); i < p.note.length; i++) {
        const n = p.note[i]; if (n.t - ms > via * 1000) break; const z = -(n.t - ms) / 1000 * V;
        if (tenuta(n)) { const c = Math.round(segui(n, ms)); giu[c] = Math.max(giu[c], .8); tinte[c] = VETRI[1]; }
        if (n.kind === 'hold' && n.end > ms && !(fatta(n) && n.esito !== BUIO && n.coda !== BUIO)) { const da = tenuta(n) || lasciata(n) ? ms : Math.max(n.t, ms - .6 / V * 1000), a = Math.min(n.end, ms + via * 1000), w = pista.larga(n.of) / n.of * .42; tubes.push({ points: Array.from({ length: 33 }, (_, j) => { const t = da + (a - da) * j / 32; return [pista.a(segui(n, t), n.of), -(t - ms) / 1000 * V]; }), w: w * vedi, held: tenuta(n) ? 1 : 0, lost: n.esito === BUIO || n.coda === BUIO ? 1 : lasciata(n) ? .5 : 0 }); }
        if ((fatta(n) && n.esito !== BUIO) || tenuta(n) || lasciata(n)) continue; const persa = n.esito === BUIO ? limita((ms - n.quando) / 260) : 0; if (z > .75 || persa >= 1) continue; const o = n.twin && p.note[i + 1], filo = o && o.t === n.t && !fatta(o) && [pista.a(n.lane, n.of), pista.a(o.lane, o.of)];
        notes.push({ x: pista.a(n.lane, n.of), z: pronta(n) ? 0 : z, w: pista.larga(n.of) / n.of, kind: TIPO[n.kind], seed: n.i * .37 % 1, alpha: (1 - persa) * vedi, lost: persa, flash: pronta(n) ? .6 : 0, link: filo ? { x: (filo[0] + filo[1]) / 2, w: Math.abs(filo[1] - filo[0]) } : null });
      } }
    return { notes: notes.sort((a, b) => a.z - b.z), tubes };
  }

  // ------------------------------------------------------------------ la messa in scena
  const misuraPosti = () => {
    const p = palco.getBoundingClientRect(), t = testo.getBoundingClientRect(), a = q('h2').getBoundingClientRect(), b = q('.nl-testo p').getBoundingClientRect(), f = !elFilm.hidden && elFilm.getBoundingClientRect(), d = stretto.matches ? Math.min(p.bottom, ...[bSummer, q('.nl-comandi'), bTorna].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().top)) - 38 : p.bottom;
    Object.assign(posto, { sotto: (f ? f.bottom : t.bottom) - p.top, dock: d - p.top, h2: a.top + a.height / 2 - p.top, p: b.top + b.height / 2 - p.top, px: b.left - p.left, pw: b.width, lettere: lettere.map(l => l.offsetLeft + l.offsetWidth / 2 + a.left - p.left - (l.offsetParent === testo ? a.left - t.left : 0)) }); tocco.style.bottom = stretto.matches ? `${Math.round(p.bottom - d + 4)}px` : ''; corsieDi = ''; desta();
  };
  new ResizeObserver(misuraPosti).observe(palco); new ResizeObserver(misuraPosti).observe(testo); new ResizeObserver(misuraPosti).observe(elFilm); document.fonts?.ready.then(misuraPosti);
  /** L'esplosione: tutto insieme, nel fotogramma del battito. */
  function botto(n) { lampo = 1; classe('nl-botto', true); if (fermo) return; pista.spruzza(); for (let i = 0; i < n; i++) { const X = pista.a(i, n); pista.rompi(X, VETRI[i % 3], 9, 1.9); pista.cerchio(X, PISTE.scura.edge); } const c = stretto.matches ? 0 : 1; lettere.forEach((l, i) => l.animate([{ transform: 'none' }, { transform: `translate(${c * (i - 9) * 1.6}px,${-14 - i % 3 * 5}px) rotate(${(i % 2 ? 1 : -1) * 5}deg)`, offset: .22 }, { transform: 'translateY(4px)', offset: .6 }, { transform: 'none' }], { duration: 620, delay: (c ? lettere.length - i : i) * 11, easing: 'ease-out' })); }
  ciclo(palco, (_, dt) => {
    if (!pista?.prepara()) { desta(); return; } const ora = performance.now(), { w, h } = M; if (!w || !h) return; suono.batti(); film?.batti(); const r = rett(palco), m = stretto.matches;
    // dove siamo nella musica
    let T = fermo ? pezzo.botto + FERMA : tempo(ora); const acceso = attivo || fermo; if (film && !fermo) { const p = film.at(ora); if (p < primaPos - 5) { giroFilm++; T += lungo(); } primaPos = p; } const ascolta = traccia === 'ascolta', k = ascolta ? 0 : giroDi(T), pos = T - k * lungo(), vista_ = T + (fermo ? 0 : PRESTO), posV = pos + (fermo ? 0 : PRESTO), bpm = film ? 128 : BRANI[brano].bpm, zero = film ? .2725 : .25, B = (T - zero) * bpm / 60, u = B - Math.floor(B), da = posV - pezzo.botto, vivo = acceso || ora - daVia < 1150;
    if (Math.floor(B) !== battito) { battito = Math.floor(B); if (!invito.hidden && !fermo) q('.nl-invito i').animate([{ transform: 'scale(1)', opacity: .7 }, { transform: 'scale(1.75)', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.2,.7,.3,1)' }); }
    if (!ascolta && !attende && livello()) { const p = partita(k), ms = pos * 1000; if (p && vivo && !fermo) { p.avanza(ms); reagisci(p, ms); } if (gioca && p && k !== giroGioco) { const prima = partite.get(k - 1); if (prima) p.fila = prima.fila; if (prima && prima.punti > meglio) { meglio = prima.punti; q('.nl-meglio').textContent = `giro migliore ${numero(meglio, { punti: true })}`; } giroGioco = k; } if (gioca && p) segnaPunti(p, dt); }
    // l'acqua: ai lati del nastro finché si sale, più stretta a ogni battuta; ferma un attimo prima; poi via
    const dopo = !ascolta && da >= 0, sale = ascolta ? 0 : limita((posV - pezzo.salita) / (pezzo.botto - pezzo.salita)), meta = pista.punti / 2 || 200, largo = meta * (m ? .3 : .62), fiato = !ascolta && !dopo ? dolce(limita((da + .62) / .4)) : 0, torna = ascolta || !dopo ? 0 : limita((posV - (pezzo.a - 2.1)) / 2.1), stringe = mix(largo, meta * .035, dolce(sale)), S = [0, 1, 2, 3].map(j => stringe + j * mix(m ? 11 : 24, m ? 7 : 13, sale)), fuga = [0, 0, 0, 0]; let cima = m && !(gioca && !film) ? posto.sotto + 20 : -h * .3, onde = mix(m ? 7 : 13, 1.5, fiato), gobba = 0;
    if (dopo) { const s = 1 - Math.exp(-da * 6.2), lontano = Math.max(w * .6, 340); for (let j = 0; j < 4; j++) fuga[j] = (1 + .2 * j) * lontano * (torna > 0 ? 1 - dolce(torna) : s); cima = mix(mix(cima, -h * .6, 1 - Math.exp(-da * 9)), cima, dolce(limita(torna * 1.5 - .5))); onde = 13 + 46 * Math.exp(-da * 4) * Math.min(1, da * 30); gobba = w * .13 * Math.exp(-da * 5) * Math.min(1, da * 30); }
    if (!acceso) { const v = limita((ora - daVia) / 1050), c = daVia ? dolce(v) : 1; cima = mix(Math.max(cima, -h * .3), h * 1.2, c); for (let j = 0; j < 4; j++) fuga[j] = Math.min(fuga[j], w * .6) * (1 - c); } else if (!fermo) { const a = limita((ora - daArrivo) / 1900); if (a < 1) cima = mix(h * 1.16, cima, 1 - (1 - a) ** 2.3); }
    const colpo = dopo && da < 1.4 && acceso, seguo = fermo ? 1 : 1 - Math.exp(-dt * 6); for (let j = 0; j < 4; j++) W.strati[j] += (S[j] - W.strati[j]) * seguo; W.cima += (cima - W.cima) * (colpo || !acceso || ora - daArrivo < 1950 || fermo ? 1 : seguo); W.onde += (onde - W.onde) * (colpo ? 1 : seguo); if (Math.abs(W.cima) > 9000) W.cima = cima;
    const spinta = !dopo && !ascolta && attivo && !fermo ? Math.exp(-u * 5) * mix(9, 4, sale) * (1 - fiato) : 0, strati = W.strati.map((s, j) => s - spinta * (1 + j * .3)), fuori = dopo && da > 1 && torna <= 0 && acceso;
    // la pista cambia tinta nell'istante dell'esplosione, dal punto in cui si colpisce in su; alla fine del giro la luce torna allo stesso modo
    const vuoleBuia = dopo && posV < pezzo.a - 1.15; if (vuoleBuia !== buia) { buia = vuoleBuia; buiaDa = ora - (buia ? Math.min(da, .1) * 1000 : 0); } const s = (ora - buiaDa) / 1000, fronte = fermo && buia ? [9, -9] : buia ? [.4 + s * 24, -9] : buiaDa && s < 1.4 ? [9, -1 + s * 6.4] : [-9, -9]; const via = strada(vista_, pista.fondo / VIAGGIO);
    if (dopo && attivo && !ascolta) { if (esploso !== k) { esploso = k; if (da < .25) botto(via.rings[1]); } } else if (!dopo && esploso !== null) { esploso = null; classe('nl-botto', false); }
    // i menu e le lastre delle canzoni
    const conDischi = menu === 'canzoni' || ascolta; vedi += ((menu || ascolta ? 0 : 1) - vedi) * (fermo ? 1 : 1 - Math.exp(-dt * 11)); dischiVisti += ((conDischi ? 1 : 0) - dischiVisti) * (fermo ? 1 : 1 - Math.exp(-dt * 9)); if (!trascina) { disco.a = brano; disco.passo(dt); } const lato = pista.larga(4) * (m ? .8 : .78), passo = lato * 1.22, dischi = []; if (dischiVisti > .02) BRANI.forEach((_, i) => { const d = i - disco.x, o = menu === 'canzoni' ? 1 : Math.max(0, 1 - Math.abs(d) * 1.4); if (o < .02 || d < -1.1) return; dischi.push({ i, z: -(d * passo) - lato * .5 - (1 - dischiVisti) * 2.4, lato, alto: .05 + .045 * Math.exp(-u * 5) * Math.max(0, 1 - Math.abs(d)), alfa: o * dischiVisti * limita(d + 1.1, 0, 1) }); }); dischi.sort((a, b) => a.z - b.z);
    for (let i = 0; i < 4; i++) giu[i] *= Math.exp(-dt * 8); lampo *= Math.exp(-dt * 1.6);
    const bersaglio = m ? limita(1 - 2 * (posto.dock - 58) / h, -.62, -.08) : -.56; riva += (bersaglio - riva) * (fermo ? 1 : 1 - Math.exp(-dt * 5)); pista.riva = riva; pista.misura(w, h);
    let neb = 0; if (m && (!gioca || film)) { let d = 5.6; if (pista.batte != null) while (d > 1.4 && pista.schermo(0, 0, -d)[1] < posto.sotto + 26) d -= .1; neb = limita(.93 - d / 6, 0, .62); } foschia += (neb - foschia) * (fermo ? 1 : 1 - Math.exp(-dt * 5)); corsa = vista_ * pista.fondo / VIAGGIO;
    const { notes, tubes } = inPista(vista_, pista.fondo / VIAGGIO), forza = ascolta ? .5 : dopo ? 1 : .55;
    pista.disegna({ dt, pulse: attende || fermo ? 0 : Math.exp(-u * 4) * forza, ...via, cornici: 1 - (conDischi || menu === 'mari' ? dischiVisti : 0), run: corsa, press: giu, tints: tinte, notes, tubes, dischi, bloom: gioca ? ((partite.get(k)?.volte ?? 1) - 1) / 3 : 0, flash: lampo, mist: foschia, fronte, acqua: { strati, fuga, cima: W.cima, onde: fuori ? 0 : W.onde, gobba },
      dito: [punta.sx - r.left, punta.sy - r.top, performance.now() / 1000 - punta.quando < 2.5 ? 1 : .25], bordi: [Math.max(0, r.top) * .6 && Math.min(90, r.top * .6), Math.min(90, Math.max(0, finestra.h - r.bottom) * .6)], zoom: dopo && !fermo ? 1 + .075 * Math.exp(-da * 7) : 1, colpo: dopo && da < .8 && !fermo ? { d: da * 11, h: .3 * Math.exp(-da * 1.6) } : null });
    // le scritte cambiano colore quando l'acqua le scopre o le ricopre
    svela(); tingi(w, h, strati, fuga, gobba); const chiave = `${via.rings[1]}${Math.round(w)}${Math.round(h)}${Math.round(riva * 60)}`; if (chiave !== corsieDi) { corsieDi = chiave; segnaCorsie(via.rings[1]); }
  }, si => { if (!si) { clearTimeout(sosta); vattene(); } });
  let giroGioco = -1, passa = false;
  /** Mentre l'acqua attraversa le scritte, ogni lettera ha il colore giusto per quello che ha sotto: scura sulla nebbia, chiara sull'acqua. */
  function tingi(w, h, strati, fuga, gobba) {
    const orlo = y => { const v = limita(1 - y / h) * 16, i = Math.min(15, Math.floor(v)), hw = mix(pista.orlo[i], pista.orlo[i + 1], v - i), l = hw / pista.orlo[Math.round((riva * .5 + .5) * 16)]; return W.cima > y - 8 ? 0 : (hw + strati[1] * l + fuga[1] + gobba * 1.2 * Math.exp(-(((y - (.5 - riva * .5) * h) / (h * .36)) ** 2))) * Math.sqrt(limita((y - W.cima) / (h * .16))); };
    if (stretto.matches && (gioca || film)) { const luce = orlo((film ? posto.sotto : 64) + 26) > w / 2 - 60; if (passa) { passa = false; classe('nl-passa', false); lettere.forEach(l => { l.style.color = ''; }); } if (luce !== chiara) { chiara = luce; classe('nl-chiara', luce); } return; } // qui si vedono i punti, ai due lati
    const a = orlo(posto.h2), b = orlo(posto.p), via = posto.lettere.map(x => Math.abs(x - w / 2) < a), L = w / 2 - b - posto.px, R = w / 2 + b - posto.px, tutto = via.every(Boolean) && L <= 0 && R >= posto.pw, niente = !via.some(Boolean) && (b === 0 || L >= posto.pw - 4);
    if (tutto || niente) { if (passa) { passa = false; classe('nl-passa', false); lettere.forEach(l => { l.style.color = ''; }); } if (chiara !== tutto) { chiara = tutto; classe('nl-chiara', tutto); } return; }
    if (!passa) { passa = true; classe('nl-passa', true); } lettere.forEach((l, i) => { const c = via[i] ? '#27343b' : '#fff3e2'; if (l.dataset.c !== c || !l.style.color) l.style.color = l.dataset.c = c; }); testo.style.setProperty('--l', `${L.toFixed(1)}px`); testo.style.setProperty('--r', `${R.toFixed(1)}px`); const met = via.filter(Boolean).length > 4; if (met !== chiara) { chiara = met; classe('nl-chiara', met); }
  }
  function segnaPunti(p, dt) { const v = p.punti; if (mostrati === v) return; mostrati = mostrati < 0 || Math.abs(v - mostrati) < 12 || v < mostrati ? v : mostrati + (v - mostrati) * Math.min(1, dt * 11); punti.scrivi(numero(Math.round(mostrati), { punti: true })); const n = p.stelle; stelle.forEach((s, i) => s.classList.toggle('su', i < n)); }
  /** Le lettere dei tasti sotto le cornici, e i tre mari sopra: seguono la pista. */
  function segnaCorsie(n) { const y = pista.schermo(0, 0, .29)[1], x = i => pista.schermo(pista.a(i, n), 0, .29)[0]; $$('.nl-lettere b', sez).forEach((b, i) => { const c = n === 4 ? x(i) : i === 0 ? x(0) : i === 3 ? x(2) : x(1) + (i === 1 ? -13 : 13); b.style.transform = `translate(${c.toFixed(1)}px,${y.toFixed(1)}px)`; }); const c = pista.schermo(0, 0, 0)[1], l = pista.schermo(pista.a(0, 3), 0, 0)[0]; pMari.style.setProperty('--y', `${c.toFixed(1)}px`); pMari.style.setProperty('--l', `${(2 * (M.w / 2 - l)).toFixed(1)}px`); }

  // ------------------------------------------------------------------ i menu: la musica scende sott'acqua finché sono aperti
  function apri(quale) { if (menu === quale) return chiudi(); if (menu) chiudi(true); basta(); menu = quale; suono.menu(true); film?.menu(true); suono.caricaColpi(['apri', 'chiudi', 'scorri', 'tocco', 'conferma']).then(() => { if (menu === quale) suono.colpo('apri'); }); classe('nl-menu', true); classe('nl-scegli-mare', quale === 'mari'); pCanzoni.hidden = quale !== 'canzoni'; pMari.hidden = quale !== 'mari'; bBrano.setAttribute('aria-expanded', String(quale === 'canzoni')); bMare.setAttribute('aria-expanded', String(quale === 'mari')); if (quale === 'canzoni') { stato(pista ? 'Trascina il nastro, o usa le frecce.' : 'Usa le frecce per cambiare canzone.'); for (let i = 1; i < BRANI.length; i++) suono.carica(i).catch(() => {}); q('.nl-succ').focus({ preventScroll: true }); } else { stato('Quanto è mosso il mare?'); $$('button', pMari)[mareScelto].focus({ preventScroll: true }); } tocco.style.touchAction = 'none'; desta(); }
  function chiudi(zitto) { if (!menu) return; const era = menu; menu = ''; suono.menu(false); film?.menu(false); if (!zitto) suono.colpo('chiudi'); classe('nl-menu', false); classe('nl-scegli-mare', false); const dentro = pCanzoni.contains(document.activeElement) || pMari.contains(document.activeElement); pCanzoni.hidden = pMari.hidden = true; bBrano.setAttribute('aria-expanded', 'false'); bMare.setAttribute('aria-expanded', 'false'); tocco.style.touchAction = ''; if (dentro && !zitto) (era === 'canzoni' ? bBrano : bMare).focus({ preventScroll: true }); if (attivo) stato(traccia === 'ascolta' ? 'Solo da ascoltare: il livello ce l’ha Plancton.' : film ? '' : suonaDaSola()); desta(); }
  const disegnaBrano = () => { const b = BRANI[brano]; q('.nl-brano b').textContent = b.titolo; copertina(brano, q('.nl-brano canvas')); q('.nl-canzoni b').textContent = b.titolo; q('.nl-canzoni small').textContent = brano ? 'solo ascolto' : 'questa si suona'; q('.nl-prec').disabled = !brano; q('.nl-succ').disabled = brano === BRANI.length - 1; bMare.disabled = !!brano; classe('nl-ascolta', !!brano); };
  /** Un'altra canzone: la musica passa dall'una all'altra senza un vuoto. */
  function scegli(i) {
    i = limita(i, 0, BRANI.length - 1); if (i === brano || film) return; brano = i; traccia = i ? 'ascolta' : 'livello'; suono.colpo('scorri'); disegnaBrano(); daccapo(); const da = i ? BRANI[i].giro[0] : PLANCTON.salita; if (suono.voce) suono.passa(i, da).then(si => { if (si && brano === i) { resto = 0; daccapo(); } }); else orologioMuto(da); desta();
  }
  bBrano.addEventListener('click', () => apri('canzoni')); bMare.addEventListener('click', () => apri('mari')); q('.nl-via').addEventListener('click', () => chiudi()); q('.nl-prec').addEventListener('click', () => scegli(brano - 1)); q('.nl-succ').addEventListener('click', () => scegli(brano + 1));
  const segnaMare = () => { q('.nl-mare b').textContent = MARI[mareScelto]; $$('button', pMari).forEach((b, i) => b.setAttribute('aria-pressed', String(i === mareScelto))); q('.nl-mare path').setAttribute('d', disegnaOnde(mareScelto)); }, disegnaOnde = l => { const [n, a] = ONDE[l]; let d = ''; for (let k = 0; k < n; k++) d += `M4 ${12 + (k - (n - 1) / 2) * 7}q4 ${-a * 2} 8 0t8 0t8 0t8 0`; return d; };
  $$('button', pMari).forEach((b, i) => { b.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 40 24" aria-hidden="true"><path d="${disegnaOnde(i)}"/></svg>`); b.addEventListener('click', () => { mareScelto = i; segnaMare(); suono.colpo('conferma'); daccapo(); chiudi(true); desta(); }); }); segnaMare(); disegnaBrano();

  // ------------------------------------------------------------------ le mani: dita, mouse e tastiera
  let trascina = null; const strade = new Map(), provvisori = new Map(), dentro = () => attivo && !$('dialog[open]');
  const qualeDisco = (x, y) => { const lato = pista.larga(4) * (stretto.matches ? .8 : .78), passo = lato * 1.22; for (let i = BRANI.length - 1; i >= 0; i--) { const d = i - disco.x; if (d < -.9) continue; const z = -(d * passo) - lato * .5, a = pista.schermo(lato / 2, 0, z + lato / 2), b = pista.schermo(lato / 2, 0, z - lato / 2); if (y < a[1] && y > b[1] && Math.abs(x - M.w / 2) < Math.max(a[0], b[0]) - M.w / 2 + 6) return i; } return -1; };
  tocco.addEventListener('pointerdown', e => {
    if (!pista || (e.pointerType === 'mouse' && e.button)) return; const r = palco.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (menu === 'canzoni') { const px = Math.abs(pista.schermo(0, 0, -.3)[1] - pista.schermo(0, 0, -.3 - pista.larga(4) * .95)[1]) || 120; trascina = { id: e.pointerId, y, x0: disco.x, px, mosso: 0 }; tocco.setPointerCapture?.(e.pointerId); return; } if (menu) { chiudi(); return; } if (traccia === 'ascolta') { apri('canzoni'); return; }
    if (e.pointerType === 'mouse') e.preventDefault(); const u = pista.dove(x), ora = quando(e); if (e.pointerType !== 'mouse' && !gioca) { provvisori.set(e.pointerId, { u, ora, x, y }); return; } // un dito che forse sta solo scorrendo la pagina: si aspetta di vedere se è un tocco
    strade.set(e.pointerId, new Scia(e.clientX / pista.punti, e.clientY / pista.punti, e.timeStamp)); tocca(e.pointerId, u, ora);
  });
  addEventListener('pointermove', e => {
    if (trascina?.id === e.pointerId) { const d = e.clientY - palco.getBoundingClientRect().top - trascina.y; trascina.mosso = Math.max(trascina.mosso, Math.abs(d)); disco.x = limita(trascina.x0 + d / trascina.px, -.35, BRANI.length - .65); disco.v = 0; const i = limita(Math.round(disco.x), 0, BRANI.length - 1); if (i !== brano) scegli(i); desta(); return; }
    const s = strade.get(e.pointerId); if (s) sposta(e.pointerId, pista.dove(e.clientX - palco.getBoundingClientRect().left), s.a(e.clientX / pista.punti, e.clientY / pista.punti, e.timeStamp), quando(e));
  }, { passive: true });
  const su = e => {
    if (trascina?.id === e.pointerId) { const t = trascina; trascina = null; if (t.mosso < 8 && e.type === 'pointerup') { const r = palco.getBoundingClientRect(), i = qualeDisco(e.clientX - r.left, e.clientY - r.top); if (i === brano) { suono.colpo('conferma'); chiudi(true); } else if (i >= 0) scegli(i); } desta(); return; }
    const p = provvisori.get(e.pointerId); if (p) { provvisori.delete(e.pointerId); const r = palco.getBoundingClientRect(); if (e.type === 'pointerup' && Math.hypot(e.clientX - r.left - p.x, e.clientY - r.top - p.y) < 14 && performance.now() - p.ora < 450) { tocca(e.pointerId, p.u, p.ora); for (const x of partite.values()) x.affida(e.pointerId, performance.now()); } } if (strade.delete(e.pointerId)) alza(e.pointerId, quando(e));
  }; addEventListener('pointerup', su); addEventListener('pointercancel', su); tocco.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || !dentro() || e.target.closest?.('input,textarea,select,[contenteditable]')) return; if (e.key === 'Escape' && menu) { chiudi(); return; } if (e.code === 'KeyM' && !e.repeat) { zittisci(!muto); return; }
    if (menu === 'canzoni' && /^Arrow/.test(e.key)) { e.preventDefault(); scegli(brano + (/Right|Up/.test(e.key) ? 1 : -1)); return; } if (menu === 'mari' && /^Arrow/.test(e.key)) { e.preventDefault(); const b = $$('button', pMari), i = b.indexOf(document.activeElement); b[limita(i + (/Right|Up/.test(e.key) ? 1 : -1), 0, 2)].focus({ preventScroll: true }); return; }
    if (!(e.code in TASTI) || menu) return; if (traccia === 'ascolta' || fermo) return; e.preventDefault(); if (!e.repeat) tocca(e.code, TASTI[e.code], quando(e), true);
  }); addEventListener('keyup', e => { if (e.code in TASTI) alza(e.code, quando(e)); }); addEventListener('blur', () => { for (const id of [...strade.keys(), ...Object.keys(TASTI)]) alza(id, performance.now()); strade.clear(); });

  // ------------------------------------------------------------------ «Summer», dal lettore ufficiale di YouTube
  function estate() {
    if (film) return; chiudi(true); basta(); suono.colpo('conferma'); mare.tace(true); if (suono.voce) suono.svanisci(.6); base = null; brano = 0; disegnaBrano(); traccia = 'livello'; pezzo = SUMMER; giroFilm = 0; primaPos = 0; attende = 'video'; daccapo(); invito.hidden = true; carica(SUMMER).catch(() => {}); elFilm.hidden = bTorna.hidden = false; bSummer.hidden = true; classe('nl-in-film', true); stato('Aspetto che parta il video.'); misuraPosti(); bTorna.focus({ preventScroll: true });
    film = new Film(elFilm, SUMMER, { parte() { clearTimeout(dillo); if (attende) { attende = ''; if (document.activeElement?.tagName === 'IFRAME') bTorna.focus({ preventScroll: true }); stato(gioca ? '' : suonaDaSola()); } desta(); }, aspetta(perche) { attende = perche; clearTimeout(dillo); dillo = setTimeout(() => stato(perche === 'tocca' ? 'Tocca il video.' : perche === 'pausa' ? 'Il video è in pausa.' : 'Aspetto il video.'), perche === 'video' ? 1100 : 60); }, guasto() { torna('YouTube non lascia sentire «Summer» da qui: si torna a Plancton.'); } }); film.zitto = muto; film.apri(fermo || !pista); if (!attivo) film.pausa();
  }
  let dillo = 0; // a ogni giro il lettore ci mette un attimo a tornare indietro: non serve dirlo
  function torna(detto) { if (!film) return; const f = film; film = null; f.chiudi(); clearTimeout(dillo); attende = ''; basta(); pezzo = PLANCTON; traccia = 'livello'; brano = 0; daccapo(); elFilm.hidden = bTorna.hidden = true; bSummer.hidden = false; classe('nl-in-film', false); misuraPosti(); if (attivo) { daArrivo = performance.now() - 2000; if (suono.sveglio && !muto && suono.pronti[0] && !fermo) entra(PLANCTON.salita, .35); else { orologioMuto(PLANCTON.salita); if (!muto && !fermo) sblocca(); } } stato(detto || suonaDaSola()); }
  bSummer.addEventListener('click', estate); bTorna.addEventListener('click', () => { torna(); bSummer.focus({ preventScroll: true }); });

  // ------------------------------------------------------------------ i preparativi, a pezzi e quando la pagina è libera
  try { pista = new Pista(q('.nl-tela')); svela = attendi(q('.nl-tela')); classe('nl-viva', true); } catch { classe('nl-senza', true); invito.hidden = false; q('.nl-invito span').textContent = 'Fai partire la musica'; }
  if (fermo) { buia = true; attivo = false; } carica(PLANCTON).catch(() => {}); misuraPosti(); if (pista && !fermo) { const scalda = () => { if (attivo || !pista) return; if (!pista.prepara()) { setTimeout(scalda, 40); return; } }; poi(scalda); }
  return { /** La pagina è vicina: si va a prendere la musica. */ vicina: () => { suono.carica(0).catch(() => {}); }, /** Qualcuno ha acceso il mare: Nottiluca gli lascia il posto. */ cedi() { ceduto = true; if (suono.voce) { orologioMuto(tempo(performance.now())); suono.taglia(.12); } } };
}
