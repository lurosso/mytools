// Avvio: tema, dimensione del testo, tastiera, sessione, sezioni.
import {archivio} from './archivio.js';
import {codici, sessione} from './sessione.js';
import {Casa, Centraline, Cronologia, Live, veglia} from './schermate.js';
import {Foglio, el, nav} from './vista.js';

const app = document.getElementById('app'), radice = document.documentElement;

// ---- aspetto

const scuro = matchMedia('(prefers-color-scheme: dark)');
const tema = () => { document.querySelector('meta[name="theme-color"]').content = scuro.matches ? '#000000' : '#f2f2f7'; };
scuro.addEventListener('change', tema);
tema();

/** Segue la dimensione del testo scelta in Impostazioni; oltre una certa misura le righe non starebbero più insieme. */
function carattere() {
  if (navigator.maxTouchPoints < 2 || !CSS.supports('font', '-apple-system-body')) return;
  const e = el('span', {style: 'font:-apple-system-body;position:absolute;visibility:hidden', testo: 'A'});
  document.body.append(e);
  radice.style.fontSize = Math.min(26, Math.max(15, parseFloat(getComputedStyle(e).fontSize))) + 'px';
  e.remove();
}
carattere();

// In Safari la tastiera copre la pagina: l'app si stringe nella parte che resta visibile.
const vista = window.visualViewport;
if (vista) {
  const adatta = () => {
    const coperta = Math.abs(vista.scale - 1) < 0.01 && innerHeight - vista.height > 80;
    app.style.height = coperta ? vista.height + 'px' : '';
    app.style.bottom = coperta ? 'auto' : '';
    app.style.transform = coperta ? `translateY(${vista.offsetTop}px)` : '';
  };
  vista.addEventListener('resize', adatta);
  vista.addEventListener('scroll', adatta);
}
// Senza un ascoltatore Safari non mostra lo stato "premuto" dei comandi.
document.addEventListener('touchstart', () => {}, {passive: true});

// ---- sessione

sessione.cambiata = () => { veglia('sessione', sessione.scansiona || sessione.stato === 'COLLEGO'); nav.cambia(); };
sessione.guaio = ({titolo, testo, codice, perso}) => {
  const h = new Foglio(titolo).testo(testo);
  if (codice === 'negato') h.bottone('Apri le Impostazioni', 'primario', () => window.guscio?.impostazioni().catch(() => {}));
  else if (!sessione.demo && sessione.ultimoNome && !sessione.accesa) h.bottone(perso ? 'Ricollega' : 'Riprova', 'primario', () => { nav.scegli(0); sessione.ricollega(); });
  h.bottone('Chiudi', 'piano').mostra();
};

// Come quando si esce dall'app su Android: la schermata in primo piano si ferma e poi riprende.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) nav.cima().nascondi(); else { carattere(); sessione.risveglia(); nav.cima().mostra(); }
});

nav.avvia(app, [
  {nome: 'Auto', icona: 'CAR', crea: () => new Casa()},
  {nome: 'Centraline', icona: 'CHIP', crea: () => new Centraline()},
  {nome: 'Dati live', icona: 'GAUGE', crea: () => new Live()},
  {nome: 'Cronologia', icona: 'CLOCK', crea: () => new Cronologia()},
]);
codici();
archivio.sfoltisci().catch(() => {});
// Nell'app installata i file ci sono già; in Safari così funziona anche senza rete.
if (!window.guscio && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
