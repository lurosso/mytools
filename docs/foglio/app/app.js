import * as A from './archivio.js';
import {vai, avviso} from './base.js';
import {home} from './schermate.js';

const scuro = matchMedia('(prefers-color-scheme: dark)'), tema = () => { document.querySelector('meta[name=theme-color]').content = scuro.matches ? '#000000' : '#f2f2f7'; };
scuro.addEventListener('change', tema); tema();

try {
  await A.carica();
  vai(home());
  // pagine rimaste a metà se l'app è stata chiusa durante l'elaborazione
  for (const d of A.documenti) for (const p of d.pagine) if (p.daFare) A.prepara(d, p);
} catch (e) {
  vai(home());
  avviso('Archivio non disponibile', 'Foglio non riesce a salvare su questo dispositivo. Se Safari è in navigazione privata, apri una scheda normale.');
}
if ('serviceWorker' in navigator && !window.guscio) navigator.serviceWorker.register('./sw.js').catch(() => {});
