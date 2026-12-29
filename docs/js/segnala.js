// Segnalazioni: il modulo prepara un testo ordinato e apre una issue già compilata su GitHub.
// Lo stesso modulo, più corto, chiede un'app per iPhone o un aggiornamento dove c'è già: su GitHub quelle richieste hanno l'etichetta «iphone».
// Chi non ha un account copia o condivide lo stesso testo. Niente viene inviato da solo.
import { $, $$, tela, ciclo, limita, fermo, mela } from './nucleo.js';
import { Coleottero } from './coleottero.js';

const ISSUE = 'https://github.com/lurosso/mytools/issues/new';

async function ambiente() {
  const ua = navigator.userAgent, d = navigator.userAgentData; let so = '', modello = '';
  try {
    const h = await d?.getHighEntropyValues?.(['platformVersion', 'model']);
    if (h?.platform === 'Windows') so = 'Windows ' + (parseInt(h.platformVersion) >= 13 ? '11' : '10');
    else if (h?.platform) { so = `${h.platform} ${(h.platformVersion || '').split('.')[0]}`.trim(); modello = h.model || ''; }
  } catch { /* si usa lo user agent */ }
  so ||= /Windows NT/.test(ua) ? 'Windows' : mela && !/iPhone/.test(ua) ? 'iPad' : (ua.match(/Android [\d.]+/) || ua.match(/iPhone|iPad|Mac OS X|Linux/) || [''])[0];
  const b = ua.match(/(Edg|OPR|Firefox|SamsungBrowser|CriOS|Chrome|Version)\/(\d+)/), nomi = { Edg: 'Edge', OPR: 'Opera', CriOS: 'Chrome', Version: 'Safari' };
  const nav = d?.brands?.find(x => /Edge|Opera|Brave/.test(x.brand)) || null;
  return [so, modello, nav ? `${nav.brand.replace('Microsoft ', '')} ${nav.version}` : b ? `${nomi[b[1]] || b[1]} ${b[2]}` : '', `schermo ${screen.width}×${screen.height}`].filter(Boolean).join(' · ');
}

export function attiva(f) {
  const app = $('[name=app]', f), cosa = $('[name=cosa]', f), amb = $('[name=ambiente]', f), avviso = $('.avviso', f), cart = $('.cartellino', f);
  const tipi = $$('[name=tipo]', f), tipo = () => tipi.find(t => t.checked)?.value || '', nome = () => app.selectedOptions[0]?.textContent || '', dati = () => app.selectedOptions[0]?.dataset || {};
  const iph = () => tipo() === 'iPhone', gia = () => 'ios' in dati(), chiesta = () => gia() ? 'Un aggiornamento della versione per iPhone' : 'La versione per iPhone, che non c’è ancora';
  const testo = () => (iph()
    ? [`App: ${nome()}`, `Richiesta: ${chiesta()}`, amb.value.trim() && `Telefono: ${amb.value.trim()}`, cosa.value.trim() && `\n${cosa.value.trim()}`]
    : [`App: ${nome()}`, `Tipo: ${tipo()}`, `Versione: ${$('[name=versione]', f).value || 'non indicata'}`, `Dispositivo: ${amb.value}`, cosa.value.trim(), $('[name=passi]', f).value.trim() && `\nCome succede:\n${$('[name=passi]', f).value.trim()}`]).filter(Boolean).join('\n');

  // chiedere per iPhone cambia le domande, e il dispositivo di chi scrive dal computer non c'entra più
  const titolo = $('#sg-t', f), lCosa = $('.l-cosa span', f), lAmb = $('.l-amb span', f), sito = $('option[value=sito]', app), solito = [titolo.textContent, lCosa.textContent, cosa.placeholder, lAmb.textContent];
  let era = false, mio = '';
  const veste = () => {
    const si = iph(), c = gia(), n = nome();
    if (si !== era) {
      era = si; f.classList.toggle('per-mela', si); cosa.required = !si; for (const e of [cosa, app]) e.removeAttribute('aria-invalid'); avviso.textContent = '';
      if (si && app.value === 'sito') app.selectedIndex = -1; else if (!si && app.selectedIndex < 0) app.value = 'sito'; sito.hidden = sito.disabled = si;
      if (si && !mela) { mio = amb.value || mio; amb.value = ''; } else if (!si && !amb.value) amb.value = mio;
    }
    const t = si ? [!nome() ? 'Chiedi un’app per iPhone' : c ? `Chiedi di aggiornare ${nome()} per iPhone` : `Chiedi ${n} per iPhone`, c ? 'Cosa manca o cosa non va? (facoltativo)' : 'A cosa ti serve? (facoltativo)', c ? 'Per esempio: manca una funzione che nelle altre versioni c’è.' : 'Per esempio: la userei soprattutto in viaggio, senza rete.', 'Il tuo iPhone o iPad (facoltativo)'] : solito;
    if (titolo.textContent !== t[0]) titolo.textContent = t[0]; [lCosa.textContent, cosa.placeholder, lAmb.textContent] = t.slice(1); amb.placeholder = si ? 'iPhone 15, iOS 27' : '';
  };
  const aggiorna = () => {
    veste(); if (!cart) return; const si = iph();
    $('.c-nome', cart).textContent = nome() || 'App'; $('.c-tipo', cart).textContent = si ? (gia() ? 'versione per iPhone, da aggiornare' : 'per iPhone, manca alla collezione') : tipo().toLowerCase();
    $('.c-testo', cart).textContent = cosa.value.trim().slice(0, 90) || (si ? 'se vuoi, scrivi a cosa ti serve' : 'descrivi cosa è successo');
    $('.c-dove', cart).textContent = amb.value.split(' · ').slice(0, 2).join(', ') || (si ? 'iPhone' : '');
  };
  app.addEventListener('change', () => { const d = dati(); $('[name=versione]', f).value = (/Android/.test(navigator.userAgent) && d.va) || d.v || ''; });
  f.addEventListener('input', aggiorna); f.addEventListener('change', aggiorna);
  ambiente().then(a => { mio ||= a; if (!amb.value && (mela || !iph())) amb.value = a; aggiorna(); });

  const valido = () => {
    const si = iph(), ok = si ? !!nome() : cosa.value.trim().length >= 10, campo = si ? app : cosa; campo.setAttribute('aria-invalid', String(!ok));
    avviso.textContent = ok ? '' : si ? 'Scegli quale app vorresti su iPhone.' : 'Racconta cosa è successo in almeno una frase, così si può rifare la prova.'; if (!ok) campo.focus(); return ok;
  };
  let partita = false;
  $('.manda', f).addEventListener('click', () => {
    if (!valido()) return;
    const q = new URLSearchParams(iph()
      ? { template: 'iphone.yml', title: `[${nome()}] ${gia() ? 'Aggiornamento' : 'Versione'} per iPhone`, app: nome(), richiesta: chiesta(), note: cosa.value.trim().slice(0, 3500), dispositivo: amb.value.trim() }
      : { template: 'segnalazione.yml', title: `[${nome()}] ${cosa.value.trim().split('\n')[0].slice(0, 80)}`, app: nome(), tipo: tipo(), versione: $('[name=versione]', f).value, dispositivo: amb.value, cosa: cosa.value.trim().slice(0, 3500), passi: $('[name=passi]', f).value.trim().slice(0, 1500) });
    partita = true; open(`${ISSUE}?${q}`, '_blank', 'noopener'); avviso.textContent = 'Si è aperta GitHub in un’altra scheda: controlla il testo e premi Create. Finché non lo fai, non parte niente.';
  });
  const cop = $('.copia', f); if (navigator.share && matchMedia('(hover: none)').matches) cop.textContent = 'Condividi il testo';
  cop.addEventListener('click', async () => {
    if (!valido()) return;
    try {
      if (cop.textContent.startsWith('Condividi')) await navigator.share({ title: iph() ? `${nome()} per iPhone` : `Segnalazione ${nome()}`, text: testo() });
      else { await navigator.clipboard.writeText(testo()); avviso.textContent = 'Testo copiato: incollalo in un messaggio a chi ti ha passato l’app.'; }
      partita = true;
    } catch (e) { if (e.name !== 'AbortError') avviso.textContent = 'Il browser non permette di copiare da solo: seleziona il testo qui sopra e copialo a mano.'; }
  });

  // l'esemplare nella teca: un coleottero per i problemi; per iPhone la sagoma di un telefono che si riempie mentre si scrive
  const c = $('canvas', f);
  if (c) {
    const t = tela(c), x = t.x, b = new Coleottero({ s: 1.7, a: -Math.PI / 2 }), let_ = { di: '', pronta: false }; b.preso = true; let pieno = 0, ora = 0;
    const spillo = (px, py) => { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(px + 3, py + 3, 26, 2); x.strokeStyle = '#8b949b'; x.lineWidth = 2; x.beginPath(); x.moveTo(px + 2, py - 2); x.lineTo(px + 19, py - 34); x.stroke(); x.fillStyle = '#e23a3a'; x.beginPath(); x.arc(px + 20, py - 37, 5.5, 0, 7); x.fill(); };
    const tondo = (px, py, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(px, py, w, h, r); else x.rect(px, py, w, h); };
    const telefono = dt => {
      const h = t.h * .74, w = h * .49, d = dati(), s = app.value, chiaro = '#f2f5ee';
      if (let_.di !== s) { let_.di = s; let_.pronta = false; if (s) document.fonts.load(`800 40px "${s}"`).then(() => { if (let_.di === s) let_.pronta = true; }).catch(() => {}); }
      const meta = gia() || partita ? 1 : limita(cosa.value.length / 140) * .85; pieno += (meta - pieno) * (fermo ? 1 : Math.min(1, dt * 4)); if (!fermo) ora += dt;
      const segni = tinta => { x.fillStyle = tinta; tondo(-w * .15, -h * .452, w * .3, h * .034, h * .017); x.fill(); tondo(-w * .2, h * .455, w * .4, 2.6, 1.3); x.fill(); if (let_.pronta) { x.font = `800 ${w * .78}px "${s}"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nome()[0], 0, h * .015); } };
      x.save(); x.translate(t.w / 2, t.h * .54); x.rotate(fermo ? 0 : Math.sin(ora * .8) * .03);
      tondo(-w / 2, -h / 2, w, h, w * .21); x.fillStyle = 'rgba(0,0,0,.2)'; x.fill(); segni('rgba(242,245,238,.72)');
      if (pieno > .004) {   // il colore dell'app sale dal basso, con un'onda finché si muove
        const y = h / 2 - h * pieno, onda = pieno > .985 ? 0 : 2.6; x.save(); tondo(-w / 2, -h / 2, w, h, w * .21); x.clip(); x.beginPath(); x.moveTo(-w / 2, h / 2);
        for (let i = 0; i <= 12; i++) x.lineTo(-w / 2 + w * i / 12, y + Math.sin(i * .9 + ora * 3) * onda); x.lineTo(w / 2, h / 2); x.closePath(); x.clip(); x.fillStyle = d.c || chiaro; x.fillRect(-w / 2, -h / 2, w, h); segni(d.f || '#16231a'); x.restore();
      }
      x.strokeStyle = chiaro; x.lineWidth = 2.6; x.setLineDash(pieno > .985 ? [] : [7, 6]); x.lineDashOffset = -ora * 9; tondo(-w / 2, -h / 2, w, h, w * .21); x.stroke(); x.setLineDash([]); x.restore();
      spillo(t.w / 2, t.h * .54 - h * .3);
    };
    ciclo(c, (_, dt) => { x.clearRect(0, 0, t.w, t.h); if (iph()) return telefono(dt); pieno = 0; b.x = t.w / 2; b.y = t.h * .5; b.ali = limita(cosa.value.length / 220) * .55; b.passo(fermo ? 0 : dt); b.disegna(x); spillo(b.x, b.y); });
  }
  /** Prepara il modulo: app, versione e, con perMela, la richiesta per iPhone. Chi arriva dal posto per iPhone ha già scelto cosa chiedere: la domanda sul tipo non serve. */
  const scegli = (s, v, perMela, diretta = perMela) => {
    f.classList.toggle('sg-diretta', !!diretta);
    const io = tipi.find(t => t.value === 'iPhone'); partita = false; if (perMela) io.checked = true; else if (io.checked) tipi[1].checked = true; veste();
    if (s && $(`option[value="${CSS.escape(s)}"]`, app)) app.value = s; app.dispatchEvent(new Event('change')); if (v) $('[name=versione]', f).value = v; aggiorna();
  };
  return { scegli };
}

const d = $('#segnala');
if (d) {
  let m = null;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-segnala]'); if (!b || (b.href && (e.ctrlKey || e.metaKey || e.shiftKey))) return;
    e.preventDefault(); m ??= attiva($('form', d)); m.scegli(b.dataset.segnala || document.documentElement.dataset.app, '', 'iphone' in b.dataset); d.showModal(); d.scrollTop = 0;
  });
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  $('.chiudi', d).addEventListener('click', () => d.close());
}
