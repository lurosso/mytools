// Segnalazioni: il modulo prepara un testo ordinato e apre una issue già compilata su GitHub.
// Chi non ha un account copia o condivide lo stesso testo. Niente viene inviato da solo.
import { $, $$, tela, ciclo, limita, fermo } from './nucleo.js';
import { Coleottero } from './coleottero.js';

const ISSUE = 'https://github.com/lurosso/mytools/issues/new';

async function ambiente() {
  const ua = navigator.userAgent, d = navigator.userAgentData; let so = '', modello = '';
  try {
    const h = await d?.getHighEntropyValues?.(['platformVersion', 'model']);
    if (h?.platform === 'Windows') so = 'Windows ' + (parseInt(h.platformVersion) >= 13 ? '11' : '10');
    else if (h?.platform) { so = `${h.platform} ${(h.platformVersion || '').split('.')[0]}`.trim(); modello = h.model || ''; }
  } catch { /* si usa lo user agent */ }
  so ||= /Windows NT/.test(ua) ? 'Windows' : (ua.match(/Android [\d.]+/) || ua.match(/iPhone|iPad|Mac OS X|Linux/) || [''])[0];
  const b = ua.match(/(Edg|OPR|Firefox|SamsungBrowser|CriOS|Chrome|Version)\/(\d+)/), nomi = { Edg: 'Edge', OPR: 'Opera', CriOS: 'Chrome', Version: 'Safari' };
  const nav = d?.brands?.find(x => /Edge|Opera|Brave/.test(x.brand)) || null;
  return [so, modello, nav ? `${nav.brand.replace('Microsoft ', '')} ${nav.version}` : b ? `${nomi[b[1]] || b[1]} ${b[2]}` : '', `schermo ${screen.width}×${screen.height}`].filter(Boolean).join(' · ');
}

export function attiva(f) {
  const app = $('[name=app]', f), cosa = $('[name=cosa]', f), amb = $('[name=ambiente]', f), avviso = $('.avviso', f), cart = $('.cartellino', f);
  const tipo = () => $('[name=tipo]:checked', f)?.value || '', nome = () => app.selectedOptions[0]?.textContent || '';
  const testo = () => [`App: ${nome()}`, `Tipo: ${tipo()}`, `Versione: ${$('[name=versione]', f).value || 'non indicata'}`, `Dispositivo: ${amb.value}`, '', cosa.value.trim(), $('[name=passi]', f).value.trim() && `\nCome succede:\n${$('[name=passi]', f).value.trim()}`].filter(v => v !== '' || true).filter(Boolean).join('\n');
  const aggiorna = () => {
    if (!cart) return;
    $('.c-nome', cart).textContent = nome() || 'App'; $('.c-tipo', cart).textContent = tipo().toLowerCase();
    $('.c-testo', cart).textContent = cosa.value.trim().slice(0, 90) || 'descrivi cosa è successo';
    $('.c-dove', cart).textContent = amb.value.split(' · ').slice(0, 2).join(', ');
  };
  app.addEventListener('change', () => { const d = app.selectedOptions[0]?.dataset || {}; $('[name=versione]', f).value = (/Android/.test(navigator.userAgent) && d.va) || d.v || ''; });
  f.addEventListener('input', aggiorna); f.addEventListener('change', aggiorna);
  ambiente().then(a => { if (!amb.value) amb.value = a; aggiorna(); });

  const valido = () => {
    const ok = cosa.value.trim().length >= 10; cosa.setAttribute('aria-invalid', String(!ok));
    avviso.textContent = ok ? '' : 'Racconta cosa è successo in almeno una frase, così si può rifare la prova.'; if (!ok) cosa.focus(); return ok;
  };
  $('.manda', f).addEventListener('click', () => {
    if (!valido()) return;
    const q = new URLSearchParams({ template: 'segnalazione.yml', title: `[${nome()}] ${cosa.value.trim().split('\n')[0].slice(0, 80)}`, app: nome(), tipo: tipo(), versione: $('[name=versione]', f).value, dispositivo: amb.value, cosa: cosa.value.trim().slice(0, 3500), passi: $('[name=passi]', f).value.trim().slice(0, 1500) });
    open(`${ISSUE}?${q}`, '_blank', 'noopener'); avviso.textContent = 'Si è aperta GitHub in un’altra scheda: controlla il testo e premi Create. Finché non lo fai, non parte niente.';
  });
  const cop = $('.copia', f); if (navigator.share && matchMedia('(hover: none)').matches) cop.textContent = 'Condividi il testo';
  cop.addEventListener('click', async () => {
    if (!valido()) return;
    try {
      if (cop.textContent.startsWith('Condividi')) await navigator.share({ title: `Segnalazione ${nome()}`, text: testo() });
      else { await navigator.clipboard.writeText(testo()); avviso.textContent = 'Testo copiato: incollalo in un messaggio a chi ti ha passato l’app.'; }
    } catch (e) { if (e.name !== 'AbortError') avviso.textContent = 'Il browser non permette di copiare da solo: seleziona il testo qui sopra e copialo a mano.'; }
  });

  // l'esemplare nella teca
  const c = $('canvas', f);
  if (c) {
    const t = tela(c), b = new Coleottero({ s: 1.7, a: -Math.PI / 2 }); b.preso = true;
    ciclo(c, (_, dt) => { t.x.clearRect(0, 0, t.w, t.h); b.x = t.w / 2; b.y = t.h * .5; b.ali = limita(cosa.value.length / 220) * .55; b.passo(fermo ? 0 : dt); b.disegna(t.x);
      t.x.fillStyle = 'rgba(0,0,0,.2)'; t.x.fillRect(b.x + 3, b.y + 3, 26, 2); t.x.strokeStyle = '#8b949b'; t.x.lineWidth = 2; t.x.beginPath(); t.x.moveTo(b.x + 2, b.y - 2); t.x.lineTo(b.x + 19, b.y - 34); t.x.stroke(); t.x.fillStyle = '#e23a3a'; t.x.beginPath(); t.x.arc(b.x + 20, b.y - 37, 5.5, 0, 7); t.x.fill(); });
  }
  const scegli = (s, v) => { if (s && $(`option[value="${CSS.escape(s)}"]`, app)) app.value = s; app.dispatchEvent(new Event('change')); if (v) $('[name=versione]', f).value = v; aggiorna(); };
  return { scegli };
}

const d = $('#segnala');
if (d) {
  let m = null;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-segnala]'); if (!b) return;
    e.preventDefault(); m ??= attiva($('form', d)); m.scegli(b.dataset.segnala || document.documentElement.dataset.app); d.showModal();
  });
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  $('.chiudi', d).addEventListener('click', () => d.close());
}
