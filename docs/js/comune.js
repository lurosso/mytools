// Parti presenti in ogni pagina: elenco delle app, primo avvio dopo lo scaricamento, passaggio alla pagina successiva.
import { $, $$, tela, ciclo, fermo, dito, mela, appena, poi } from './nucleo.js';
import { Coleottero } from './coleottero.js';

// il catalogo e il fondo della pagina si impaginano uno alla volta, quando il browser è libero
const accendi = e => poi(() => { e.style.contentVisibility = 'visible'; });
for (const g of $$('.catalogo .cr-gruppo')) { accendi(g); $$('li', g).forEach(accendi); }
$$('.scarica, .scarica > *, .prossima, .piede').forEach(accendi);

// ricerca: si apre dalla testata o con il tasto /; il motore si carica la prima volta che serve
const el = $('#elenco'); let ricerca = null;
const apriRicerca = () => { if (el.open) return; el.showModal(); el.scrollTop = 0; if (!dito) $('input', el).focus(); ricerca ??= import('./cerca.js').then(m => m.monta(el)); };
document.addEventListener('click', e => {
  if (e.target.closest('[data-elenco]')) apriRicerca();
  if (e.target.closest('[data-chiudi]')) el.close();
});
document.addEventListener('keydown', e => { if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]') || $('dialog[open]')) return; e.preventDefault(); apriRicerca(); });

// le animazioni ci sono per tutti; chi le vuole ferme lo sceglie nel piede, e vale per tutto il sito
const quieto = $('[data-quieto]');
if (quieto) {
  if (fermo) quieto.textContent = 'Riaccendi le animazioni';
  quieto.addEventListener('click', () => { try { fermo ? localStorage.removeItem('mytools-quieto') : localStorage.setItem('mytools-quieto', '1'); } catch { /* memoria vietata: resta tutto com'è */ } location.reload(); });
}

// sistema del visitatore: apre subito le istruzioni giuste
const ua = navigator.userAgent, mio = /Android/.test(ua) ? 'android' : /Windows/.test(ua) ? 'win' : mela ? 'ios' : '';
const mostra = s => { if (!$(`[data-primo="${s}"]`)) return null; $$('[data-primo]').forEach(p => { p.hidden = p.dataset.primo !== s; }); $$('[data-per]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.per === s))); return $(`[data-primo="${s}"]`); };
if (mio) mostra(mio) || (mio === 'ios' && mostra('web'));
// chi arriva da un telefono trova per primo quello che può usare lì: il file, la pagina o il posto per chiederla
if (mio === 'ios' || mio === 'android') $('.file')?.prepend(...$$(`.file > [data-di="${mio}"]`));
$$('[data-per]').forEach(b => b.addEventListener('click', () => mostra(b.dataset.per)));
$$('[data-file]').forEach(a => a.addEventListener('click', () => {
  a.classList.add('presa'); setTimeout(() => a.classList.remove('presa'), 2600);
  const p = mostra(a.dataset.sis); if (!p) return;
  p.classList.remove('acceso'); void p.offsetWidth; p.classList.add('acceso');
  const r = p.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) p.scrollIntoView({ block: 'center', behavior: fermo ? 'auto' : 'smooth' });
}));

// il manifesto cliccato diventa l'apertura della pagina successiva
document.addEventListener('click', e => { const m = e.target.closest('a[data-app]')?.querySelector('[data-manifesto]'); if (m && !e.ctrlKey && !e.metaKey && !e.shiftKey) { const h = $('.apertura'); if (h) h.style.viewTransitionName = 'none'; m.style.viewTransitionName = 'manifesto'; } });
addEventListener('pageshow', e => { if (e.persisted) $$('[data-manifesto]').forEach(m => { m.style.viewTransitionName = ''; }); });

// la vetrina con le schermate si prepara poco prima di arrivarci; fuori dalla vista le sue luci si fermano
const ve = $('#vetrina');
if (ve) { poi(() => import('./vetrina.js')); appena(ve, () => import('./vetrina.js').then(m => m.vetrina(ve)), '140%'); new IntersectionObserver(v => ve.classList.toggle('gira', v[0].isIntersecting)).observe(ve); }

// un coleottero passeggia sul bordo del riquadro "Qualcosa non funziona?"
const c = $('.aiuto .insetto');
if (c) {
  const q = c.parentElement, t = tela(c), b = new Coleottero({ s: .82, a: 0 }); let x = 30, v = 1, sosta = 1, w = 300; new ResizeObserver(() => { w = q.clientWidth - 60; }).observe(q);
  ciclo(q, (_, dt) => {
    if (!fermo) { if (sosta > 0) sosta -= dt; else { x += v * 46 * dt; if (x > w || x < 0) { v *= -1; sosta = .8; } else if (Math.random() < dt * .25) sosta = .6 + Math.random() * 1.6; } }
    b.a += (((v > 0 ? 0 : Math.PI) - b.a + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 6);
    c.style.transform = `translateX(${x}px)`; t.x.clearRect(0, 0, t.w, t.h); t.x.save(); t.x.translate(30 - x, 0); b.x = x; b.y = 31; b.vel = sosta > 0 ? 0 : 46; b.t += dt; b.muoviZampe(fermo ? 0 : dt, false); b.disegna(t.x); t.x.restore();
  });
}
