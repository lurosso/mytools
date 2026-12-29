// Home, impostazioni e passaggio da uno strumento all'altro.
import {P, G, daHome, dati, el, testo, tema, vibra, puoVibrare, sveglio, Intoppo} from './base.js';
import {icona, btn, segmenti, interruttore} from './disegno.js';
import {livella, tubo, goniometro, bussola} from './livelle.js';
import {righello, sismografo, tachimetro, fonometro, sensori} from './misure.js';
import {accordatore, toni, metronomo} from './suono.js';
import {torcia, cronometro, timer, contatore, timerScaduto, timerAttivo, alTimer, zitto} from './tempo.js';

const VERSIONE = '1.0.0';
// id, nome, descrizione, icona, colore, funzione
const SEZIONI = [
  ['Misura', [
    ['livella', 'Livella', 'Bolla per superfici e bordi', 'livella', 'green', livella],
    ['tubo', 'Livella a tubo', 'Travi, mensole, quadri, piombo', 'tubo', 'mint', tubo],
    ['goniometro', 'Goniometro', 'Angoli, pendenze, zero relativo', 'gonio', 'orange', goniometro],
    ['righello', 'Righello', 'Centimetri e pollici', 'righello', 'yellow', righello],
    ['bussola', 'Bussola', 'Direzione e gradi', 'bussola', 'red', bussola],
    ['sismografo', 'Sismografo', 'Vibrazioni e scosse', 'onda', 'pink', sismografo],
    ['tachimetro', 'Tachimetro GPS', 'Velocità, distanza, quota', 'velocita', 'accent', tachimetro],
  ]],
  ['Suono', [
    ['fonometro', 'Fonometro', 'Rumore in decibel', 'suono', 'red', fonometro],
    ['accordatore', 'Accordatore', 'Note e intonazione', 'diapason', 'purple', accordatore],
    ['toni', 'Generatore di toni', 'Da 20 Hz a 20 kHz', 'tono', 'cyan', toni],
    ['metronomo', 'Metronomo', 'Tempo e tap tempo', 'metronomo', 'brown', metronomo],
  ]],
  ['Luce', [G
    ? ['torcia', 'Torcia', 'Flash, SOS, luce dello schermo', 'torcia', 'yellow', torcia]
    : ['torcia', 'Luce schermo', 'Lo schermo fa da lampada', 'schermo', 'yellow', torcia]]],
  ['Utilità', [
    ['cronometro', 'Cronometro', 'Tempi e giri', 'cronometro', 'orange', cronometro],
    ['timer', 'Timer', 'Conto alla rovescia', 'timer', 'indigo', timer],
    ['contatore', 'Contatore', 'Conta con un tocco', 'contatore', 'green', contatore],
    ['sensori', 'Sensori', 'Valori del telefono in diretta', 'chip', 'gray', sensori],
  ]],
];
const TUTTI = SEZIONI.flatMap((s) => s[1]);

// ---------------------------------------------------------------- avviso breve in basso
let sparisce = 0;
const striscia = el('div', {class: 'striscia', role: 'status', hidden: true});
function annuncia(t, etichetta, azione) {
  clearTimeout(sparisce);
  striscia.replaceChildren(el('span', {}, t), ...(etichetta ? [btn(etichetta, azione)] : []));
  striscia.hidden = false;
  if (!etichetta) sparisce = setTimeout(() => { striscia.hidden = true; }, 2600);
}
alTimer(() => {
  if (timerScaduto() && aperta?.id !== 'timer') annuncia('Timer: tempo scaduto', 'Ferma', () => { zitto(); striscia.hidden = true; });
  else if (!timerScaduto()) striscia.hidden = true;
});

// ---------------------------------------------------------------- pagine
const casa = el('main', {class: 'casa'});
let aperta = null;

function pagina(id, titolo, crea) {
  const corpo = el('div', {class: 'corpo'}), avviso = el('div', {class: 'avviso', role: 'alert', hidden: true});
  const nodo = el('section', {class: 'pagina', 'aria-label': titolo},
    el('header', {class: 'barra'}, el('button', {type: 'button', class: 'indietro', 'aria-label': 'Torna agli strumenti', onclick: indietro}, icona('indietro'), titolo.length <= 14 ? el('span', {}, 'Strumenti') : null), el('h1', {}, titolo)),
    el('div', {class: 'spazio'}, corpo, avviso));
  const pg = {id, nodo, vivo: false};
  let fondo = '';
  const p = {
    avviso(e) {
      avviso.hidden = !e;
      corpo.inert = !!e;
      if (e) avviso.replaceChildren(el('div', {class: 'scheda'}, el('p', {}, e.message), e.bottone ? btn(e.bottone, () => (e.azione ? e.azione() : pg.mostra(true)), {classe: 'pieno'}) : null));
    },
    fondo(c, verde) { if (c === fondo) return; fondo = c; nodo.style.background = c; nodo.classList.toggle('verde', verde); },
    sopra: () => parseFloat(getComputedStyle(sonda).paddingTop) || 0,
  };
  const t = crea(p);
  corpo.append(t.nodo);
  pg.mostra = async (daTocco) => {
    pg.vivo = true;
    p.avviso(null);
    if (!t.tieniAcceso) sveglio(true);
    try { await t.mostra(daTocco); } catch (e) {
      if (!pg.vivo || !e.message) return;
      p.avviso(e instanceof Intoppo ? e : new Intoppo('Qualcosa non ha funzionato: ' + e.message, 'Riprova'));
    }
  };
  pg.nascondi = () => { if (!pg.vivo) return; pg.vivo = false; t.nascondi(); };
  pg.chiudi = () => { pg.nascondi(); t.chiudi(); };
  return pg;
}

/** `daTocco`: vero solo dentro un tocco, quando iPhone lascia chiedere i permessi. */
function vai(id, daTocco, animata) {
  if ((aperta?.id || '') === id) return;
  const vecchia = aperta, s = TUTTI.find((v) => v[0] === id);
  aperta = id === 'impostazioni' ? pagina(id, 'Impostazioni', impostazioni) : s ? pagina(id, s[1], s[5]) : null;
  if (vecchia) {
    vecchia.chiudi();
    const via = () => vecchia.nodo.remove();
    if (animata && !aperta) { vecchia.nodo.inert = true; vecchia.nodo.classList.add('fuori'); setTimeout(via, 450); } else via();
  }
  casa.classList.toggle('dietro', !!aperta);
  casa.inert = !!aperta;
  document.title = aperta ? (s ? s[1] : 'Impostazioni') + ' · Livella' : 'Livella';
  if (!aperta) { sveglio(timerAttivo()); return; }
  if (animata) aperta.nodo.classList.add('fuori');
  document.body.insertBefore(aperta.nodo, striscia);
  aperta.mostra(daTocco);
  if (animata) { aperta.nodo.getBoundingClientRect(); aperta.nodo.classList.remove('fuori'); }
}
function apri(id) { vibra(); history.pushState({dentro: true}, '', '#' + id); vai(id, true, true); }
function indietro() {
  if (history.state?.dentro) history.back();
  else { history.replaceState(null, '', location.pathname + location.search); vai('', true, true); }
}
// Se Safari ha già animato il gesto dal bordo, qui non si anima una seconda volta
window.addEventListener('popstate', (e) => vai(decodeURIComponent(location.hash.slice(1)), false, !e.hasUAVisualTransition));
document.addEventListener('visibilitychange', () => { if (document.hidden) aperta?.nascondi(); else aperta?.mostra(false); });

// ---------------------------------------------------------------- home
function home() {
  const piccolo = el('span', {class: 'piccolo'}, 'Strumenti');
  const testata = el('header', {class: 'cima'}, piccolo, el('button', {type: 'button', class: 'ruota', 'aria-label': 'Impostazioni', onclick: () => apri('impostazioni')}, icona('ingranaggio')));
  const lista = el('div', {class: 'lista'}, el('h1', {}, 'Strumenti'), el('p', {class: 'sotto'}, `${TUTTI.length} strumenti in un'app leggerissima`), invito());
  let n = 0;
  for (const [nome, voci] of SEZIONI) lista.append(el('h2', {}, nome), el('div', {class: 'griglia'}, voci.map(([id, t, d, ic, col]) =>
    el('button', {type: 'button', class: 'tessera', style: `--c:var(--${col});--k:${n++}`, onclick: () => apri(id)}, el('span', {class: 'app'}, icona(ic)), el('b', {}, t), el('span', {}, d)))));
  lista.append(el('p', {class: 'piede'}, 'Livella · v' + VERSIONE));
  casa.append(testata, lista);
  casa.addEventListener('scroll', () => testata.style.setProperty('--t', Math.min(1, Math.max(0, (casa.scrollTop - 20) / 24))), {passive: true});
}
const COME = 'In Safari tocca Condividi, poi «Aggiungi alla schermata Home»: si apre a tutto schermo e funziona anche senza rete.';
function invito() {
  if (daHome || dati.leggi('invito', false) || !/iPhone|iPad|iPod/.test(navigator.userAgent)) return null;
  const n = el('div', {class: 'scheda invito'}, el('p', {}, COME), el('button', {type: 'button', class: 'via', 'aria-label': 'Non mostrare più', onclick: () => { dati.scrivi('invito', true); n.remove(); }}, icona('chiudi')));
  return n;
}

// ---------------------------------------------------------------- impostazioni
function impostazioni() {
  const voce = (t, x) => el('div', {class: 'voce'}, el('span', {}, t), typeof x === 'string' ? el('span', {class: 'val'}, x) : x);
  const azzera = (t, fatto, ...k) => el('button', {type: 'button', class: 'voce rosso', onclick: () => { dati.togli(...k); vibra(); annuncia(fatto); }}, t);
  const si = (t, k, d) => voce(t, interruttore(t, dati.leggi(k, d), (v) => { dati.scrivi(k, v); vibra(); }));
  return {
    nodo: el('div', {class: 'scorri'},
      el('h2', {}, 'Aspetto'), el('div', {class: 'gruppo'}, el('div', {class: 'voce'}, segmenti('Tema', ['Automatico', 'Chiaro', 'Scuro'], dati.leggi('tema', 0), (i) => { dati.scrivi('tema', i); tema(); }))),
      el('p', {class: 'nota'}, 'Automatico segue il tema del telefono.'),
      el('h2', {}, 'Feedback'), el('div', {class: 'gruppo'}, puoVibrare ? si('Vibrazione al tocco', 'vibra', true) : null, si('Suono quando è in bolla', 'bip', false)),
      puoVibrare ? null : el('p', {class: 'nota'}, 'La vibrazione non c\'è: Safari su iPhone non la dà alle pagine.'),
      el('h2', {}, 'Calibrazione'), el('div', {class: 'gruppo'}, azzera('Azzera calibrazione livelle', 'Calibrazione livelle azzerata', 'cx', 'cy', 'cz'), azzera('Azzera calibrazione righello', 'Calibrazione righello azzerata', 'ppmm'), azzera('Azzera calibrazione fonometro', 'Calibrazione fonometro azzerata', 'dbcal')),
      el('h2', {}, 'Info'), el('div', {class: 'gruppo'}, voce('Versione', VERSIONE), voce('Strumenti', String(TUTTI.length)), voce('Pubblicità e tracciamento', 'Nessuno')),
      daHome ? null : el('p', {class: 'nota'}, COME),
      el('p', {class: 'nota'}, 'I dati restano sul telefono: microfono, posizione e sensori si usano solo nello strumento aperto e non vengono registrati.'),
      el('p', {class: 'nota'}, 'Barometro, luxmetro, metal detector e contapassi ci sono solo su Android: qui l\'iPhone non lascia leggere quei sensori.')),
    mostra() {}, nascondi() {}, chiudi() {}, tieniAcceso: () => false,
  };
}

// ---------------------------------------------------------------- avvio
const sonda = el('div', {class: 'sonda', 'aria-hidden': 'true'});
tema();
home();
document.body.append(casa, striscia, sonda);
if (location.hash.length > 1) vai(decodeURIComponent(location.hash.slice(1)), false, false);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
