// Torcia e luce dello schermo, cronometro, timer, contatore.
import {P, G, dati, el, num, testo, vibra, audio, bip, sveglio, Intoppo} from './base.js';
import {Tela, arco, scrivi, btn, riga, segmenti, cursore, icona} from './disegno.js';

// ---------------------------------------------------------------- Luce dello schermo
const COLORI = [['#FFFFFF', 'Bianca'], ['#FFE2B8', 'Calda'], ['#FF3B30', 'Rossa, per la notte']];
export function luceSchermo() {
  let i = 0;
  const nome = el('span', {}, 'Tocca per cambiare colore');
  const n = el('div', {class: 'luce', role: 'dialog', 'aria-label': 'Luce dello schermo'},
    el('button', {type: 'button', class: 'tutto', 'aria-label': 'Cambia colore', onclick: () => { i = (i + 1) % COLORI.length; n.style.background = COLORI[i][0]; testo(nome, COLORI[i][1]); vibra(); }}, nome),
    el('button', {type: 'button', class: 'via', 'aria-label': 'Spegni', onclick: () => chiudi()}, icona('chiudi')));
  function chiudi() { n.remove(); if (G) G.luminosita(null).catch(() => {}); }
  n.style.background = COLORI[0][0];
  document.body.append(n);
  if (G) G.luminosita(1).catch(() => {});
  return chiudi;
}

// ---------------------------------------------------------------- Torcia
// Safari non può accendere il flash: lì resta la luce dello schermo, e lo si dice.
const SOS = [200, 200, 200, 200, 200, 600, 600, 200, 600, 200, 600, 600, 200, 200, 200, 200, 200, 1400];
export function torcia(p) {
  let chiudiLuce = null;
  const apri = () => { chiudiLuce?.(); chiudiLuce = luceSchermo(); };
  if (!G) {
    return {
      nodo: el('div', {class: 'strumento centrato'}, el('button', {type: 'button', class: 'potenza', 'aria-label': 'Accendi la luce dello schermo', onclick: apri}, icona('schermo')),
        el('p', {class: 'frase'}, 'Tocca per accendere lo schermo'),
        el('p', {class: 'nota'}, 'Safari non può accendere il flash dell\'iPhone. Per fare più luce alza la luminosità dal Centro di Controllo.')),
      mostra() {}, nascondi() { chiudiLuce?.(); chiudiLuce = null; }, chiudi() {},
    };
  }
  let accesa = false, modo = 0, forza = 1, hz = 4, giro = 0;
  const potenza = el('button', {type: 'button', class: 'potenza', 'aria-pressed': 'false', 'aria-label': 'Torcia', onclick: () => { accesa = !accesa; vibra('media'); applica(); }}, icona('torcia'));
  const stato = el('p', {class: 'frase', role: 'status'});
  const aspetta = (ms) => new Promise((r) => setTimeout(r, ms));
  async function applica() {
    const mio = ++giro;                                         // un nuovo comando ferma il lampeggio precedente
    potenza.setAttribute('aria-pressed', String(accesa));
    testo(stato, !accesa ? 'Tocca per accendere' : ['Accesa', 'Luce intermittente', 'SOS in corso'][modo]);
    riqHz.hidden = modo !== 1; riqForza.hidden = modo !== 0;
    try {
      if (!accesa) await G.torcia(0);
      else if (modo === 0) await G.torcia(forza);
      else for (let k = 0; mio === giro; k++) { await G.torcia(k % 2 ? 0 : 1); await aspetta(modo === 1 ? 500 / hz : SOS[k % SOS.length]); }
    } catch (e) {
      if (mio !== giro) return;
      accesa = false; giro++; potenza.setAttribute('aria-pressed', 'false'); testo(stato, 'Tocca per accendere');
      p.avviso(new Intoppo(e.message, 'Usa lo schermo', () => { p.avviso(null); apri(); }));
    }
    if (mio !== giro && !accesa) G.torcia(0).catch(() => {});
  }
  const etHz = el('span', {}, hz + ' Hz');
  const riqHz = el('div', {hidden: true}, el('div', {class: 'conNome'}, etHz, cursore('Lampi al secondo', (hz - 1) / 9, (v) => { hz = Math.round(1 + v * 9); testo(etHz, hz + ' Hz'); })),
    el('p', {class: 'nota'}, 'Le luci intermittenti possono dare disturbo a chi soffre di epilessia.'));
  const riqForza = el('div', {class: 'conNome'}, el('span', {}, 'Intensità'), cursore('Intensità', forza, (v) => { forza = Math.max(.05, v); if (accesa && !modo) G.torcia(forza).catch(() => {}); }));
  testo(stato, 'Tocca per accendere');
  return {
    nodo: el('div', {class: 'strumento'}, el('div', {class: 'meta centrato'}, potenza, stato), el('div', {class: 'pannello'},
      segmenti('Tipo di luce', ['Fissa', 'Intermittente', 'SOS'], modo, (i) => { modo = i; applica(); }), riqHz, riqForza, riga(btn('Luce dallo schermo', apri, {colore: 'orange'})))),
    mostra() {}, nascondi() { chiudiLuce?.(); chiudiLuce = null; if (accesa) { accesa = false; applica(); } }, chiudi() {},
  };
}

// ---------------------------------------------------------------- Cronometro
// Lo stato sta nei dati salvati: se l'iPhone chiude l'app, il tempo continua lo stesso.
const due = (n) => String(n).padStart(2, '0');
function centesimi(ms) {
  const c = Math.floor(ms / 10), s = Math.floor(c / 100), m = Math.floor(s / 60), h = Math.floor(m / 60);
  return (h ? h + ':' + due(m % 60) : due(m)) + ':' + due(s % 60) + ',' + due(c % 100);
}
export function cronometro() {
  let s = dati.leggi('cronometro', {da: 0, prima: 0, giro: 0, giri: []}), id = 0;
  const ora = () => s.prima + (s.da ? Math.max(0, Date.now() - s.da) : 0), salva = () => dati.scrivi('cronometro', s);
  const grande = el('b', {class: 'numerone tempo', role: 'timer'}), sotto = el('p', {class: 'nota'}), lista = el('div', {class: 'scorri giri'});
  const sx = btn('Giro', () => {
    vibra();
    if (s.da) { const t = ora(); s.giri.unshift(t - s.giro); s.giro = t; } else s = {da: 0, prima: 0, giro: 0, giri: []};
    salva(); tutto();
  }, {colore: 'gray', classe: 'cerchio'});
  const dx = btn('Avvia', () => {
    vibra('media');
    if (s.da) { s.prima = ora(); s.da = 0; } else s.da = Date.now();
    salva(); tutto(); gira();
  }, {colore: 'green', classe: 'cerchio'});
  function scriviTempo() { const t = ora(); testo(grande, centesimi(t)); testo(sotto, t ? `Giro ${s.giri.length + 1}   ${centesimi(t - s.giro)}` : '\u00a0'); }
  function gira() { cancelAnimationFrame(id); if (s.da) id = requestAnimationFrame(() => { scriviTempo(); gira(); }); }
  function tutto() {
    testo(sx, s.da || !s.prima ? 'Giro' : 'Azzera'); sx.disabled = !s.da && !s.prima;
    testo(dx, s.da ? 'Stop' : 'Avvia'); dx.tinta(s.da ? 'red' : 'green');
    sveglio(!!s.da); scriviTempo();
    const min = Math.min(...s.giri), max = Math.max(...s.giri), piu = s.giri.length > 1;
    lista.replaceChildren(...s.giri.map((g, i) => el('div', {class: 'voce' + (piu && g === min ? ' verde' : piu && g === max ? ' rosso' : '')}, el('span', {}, `Giro ${s.giri.length - i}`), el('span', {class: 'val'}, centesimi(g)))));
  }
  tutto();
  return {nodo: el('div', {class: 'strumento crono'}, el('div', {class: 'testata'}, grande, sotto), el('div', {class: 'coppia'}, sx, dx), lista), mostra() { tutto(); gira(); }, nascondi() { cancelAnimationFrame(id); }, chiudi() {}, tieniAcceso: () => !!s.da};
}

// ---------------------------------------------------------------- Timer
const orario = (ms) => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h}:${due(m % 60)}:${due(s % 60)}` : `${due(m)}:${due(s % 60)}`; };
const T = {durata: dati.leggi('timer', 300000), resta: null, fine: 0, suona: 0, avvisa: null, cambia: () => {}};
const residuo = () => (T.fine ? Math.max(0, T.fine - Date.now()) : T.resta ?? T.durata);
async function prenota(si) {                                    // nell'.ipa avvisa anche a schermo spento, con una notifica di iOS
  if (!G) return;
  const vecchia = T.notifica; T.notifica = null;
  if (vecchia != null) G.annullaNotifica(vecchia).catch(() => {});
  if (!si) return;
  const fine = T.fine;
  try {
    const id = await G.notifica({titolo: 'Timer', testo: 'Tempo scaduto', tra: Math.max(1, Math.round((fine - Date.now()) / 1000))});
    if (T.fine === fine) T.notifica = id; else G.annullaNotifica(id).catch(() => {});
    T.senza = false;
  } catch { T.senza = true; }
  T.cambia();
}
let battito = 0;
function controlla() {
  if (!T.fine || Date.now() < T.fine) return;
  const tardi = Date.now() - T.fine > 5000;                     // l'app era ferma in sottofondo: si dice, ma non si suona in ritardo
  T.fine = 0; T.resta = null; clearInterval(battito); T.notifica = null;
  T.scaduto = true;
  if (!tardi) { let n = 0; const suona = () => { if (++n > 30) { zitto(); return; } bip(880, .16, .5); setTimeout(() => T.suona && bip(1175, .22, .5), 190); vibra('forte'); }; T.suona = setInterval(suona, 1000); suona(); }
  T.avvisa?.(); T.cambia();
}
export function zitto() { clearInterval(T.suona); T.suona = 0; T.scaduto = false; T.cambia(); T.avvisa?.(); }
export const timerScaduto = () => !!T.scaduto, timerAttivo = () => !!T.fine;
export const alTimer = (f) => { T.avvisa = f; };
document.addEventListener('visibilitychange', () => { if (!document.hidden) controlla(); });

export function timer() {
  let mostrato = 1;
  const tela = new Tela((x, w, h) => {
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * .42, q = T.scaduto ? 0 : residuo() / T.durata, col = T.scaduto ? P.red : P.indigo;
    x.lineWidth = 10; x.strokeStyle = P.fill; arco(x, cx, cy, r, 0, 360);
    mostrato += (q - mostrato) * .25;
    x.strokeStyle = col; if (mostrato > .001) arco(x, cx, cy, r, -90, 359.99 * mostrato);
    const dim = r * .46;
    scrivi(x, T.scaduto ? '00:00' : orario(residuo()), cx, cy + dim * .33, dim, 200, T.scaduto ? P.red : P.label);
    const f = new Date(T.fine);
    scrivi(x, T.scaduto ? 'Tempo scaduto!' : T.fine ? `Fine alle ${due(f.getHours())}:${due(f.getMinutes())}` : T.resta != null ? 'In pausa' : 'Scegli la durata', cx, cy + dim * .33 + 30, 15, 500, T.scaduto ? P.red : P.label2);
    return Math.abs(q - mostrato) > .001;
  }, 'Tempo rimasto');
  const fermo = () => !T.fine && T.resta == null && !T.scaduto;
  const durata = (ms) => { if (!fermo()) return; T.durata = Math.max(10000, Math.min(ms, 86400000)); dati.scrivi('timer', T.durata); T.cambia(); };
  const scelte = el('div', {class: 'scelte'}, riga([1, 3, 5, 10, 15, 30].map((m) => btn(m + '′', () => durata(m * 60000), {colore: 'indigo'}))),
    riga([['−1 min', -60000], ['−10 s', -10000], ['+10 s', 10000], ['+1 min', 60000]].map(([t, d]) => btn(t, () => durata(T.durata + d), {colore: 'gray', classe: 'piccolo'}))));
  const sx = btn('Annulla', () => { if (T.scaduto) zitto(); T.fine = 0; T.resta = null; clearInterval(battito); prenota(false); T.cambia(); }, {colore: 'gray', classe: 'cerchio'});
  const dx = btn('Avvia', () => {
    vibra('media');
    if (T.scaduto) { zitto(); return; }
    if (T.fine) { T.resta = residuo(); T.fine = 0; clearInterval(battito); prenota(false); } else {
      audio(); T.fine = Date.now() + residuo(); T.resta = null; clearInterval(battito); battito = setInterval(controlla, 100); prenota(true);
    }
    T.cambia();
  }, {colore: 'green', classe: 'cerchio'});
  const nota = el('p', {class: 'nota'});
  let id = 0;
  return {
    nodo: el('div', {class: 'strumento'}, tela.nodo, el('div', {class: 'pannello'}, scelte, nota, el('div', {class: 'coppia'}, sx, dx))),
    mostra() {
      T.cambia = () => {
        testo(dx, T.scaduto ? 'Stop' : T.fine ? 'Pausa' : T.resta != null ? 'Riprendi' : 'Avvia'); dx.tinta(T.scaduto ? 'red' : T.fine ? 'orange' : 'green');
        sx.disabled = fermo(); for (const b of scelte.querySelectorAll('button')) b.disabled = !fermo();
        testo(nota, G && !T.senza ? 'Avvisa anche a schermo spento, con una notifica.' : G ? 'Senza il permesso per le notifiche suona solo con l\'app aperta.' : 'Tieni l\'app aperta: in Safari il timer non può suonare a schermo spento.');
        sveglio(!!T.fine); tela.ridisegna();
      };
      T.cambia(); id = setInterval(() => { if (T.fine) tela.ridisegna(); }, 100);
    },
    nascondi() { clearInterval(id); T.cambia = () => {}; }, chiudi() { tela.ferma(); }, tieniAcceso: () => !!T.fine,
  };
}

// ---------------------------------------------------------------- Contatore
export function contatore() {
  let n = dati.leggi('conto', 0), passo = dati.leggi('passo', 1);
  const cifra = el('b', {class: 'conto', role: 'status'});
  const metti = (v) => { n = v; dati.scrivi('conto', n); testo(cifra, num(n)); cifra.style.setProperty('--l', Math.max(3, cifra.textContent.length)); };
  metti(n);
  const salta = (d) => { metti(n + d); vibra(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) cifra.animate?.([{transform: 'scale(1.12)'}, {transform: 'scale(.98)', offset: .6}, {transform: 'none'}], {duration: 300, easing: 'ease-out'}); };
  const meno = btn('−' + passo, () => salta(-passo));
  const bp = btn('Passo ' + passo, () => { passo = passo === 1 ? 5 : passo === 5 ? 10 : 1; dati.scrivi('passo', passo); testo(bp, 'Passo ' + passo); testo(meno, '−' + passo); });
  return {
    nodo: el('div', {class: 'strumento'}, el('button', {type: 'button', class: 'piazza', 'aria-label': 'Conta', onclick: () => salta(passo)}, cifra, el('span', {class: 'nota'}, 'Tocca per contare')), el('div', {class: 'pannello'}, riga(meno, bp, btn('Azzera', () => metti(0), {colore: 'red'})))),
    mostra() {}, nascondi() {}, chiudi() {},
  };
}
