// La ricerca tra le app: capisce frasi ("luci di casa"), parole a metà ed errori di battitura.
// Serve sia il catalogo della home sia il pannello che si apre dalla testata in ogni pagina.
import { $, $$, fermo, dito } from './nucleo.js';
import { temi, voci, esempi } from './indice.js';

// ------------------------------------------------------------------ motore
const piatto = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const spacca = s => piatto(s).split(/[^a-z0-9]+/).filter(Boolean);
const VUOTE = new Set('a ad al allo alla alle agli ai app applicazione che chi ci come con cosa cose cerco da dal dallo dalla dalle dai dei del dello della delle degli di e ed fare gli ha ho i il in io l la le li lo ma mi mia mie miei mio ne nel nello nella nelle nei non o per piu programma qualcosa qualche se senza serve si sono su sul sulla sulle sui ti tra tu un una uno usare voglio vorrei posso'.split(' '));

/** Lettere sbagliate, mancanti o scambiate tra a e b; 9 appena si supera max. */
function errori(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j), pp = p;
  for (let i = 1; i <= a.length; i++) {
    const r = [i]; let m = i;
    for (let j = 1; j <= b.length; j++) {
      r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], pp[j - 2] + 1);
      m = Math.min(m, r[j]);
    }
    if (m > max) return 9;
    pp = p; p = r;
  }
  return p[b.length];
}

/** Senza la vocale finale: luci e luce, spesa e spese, stipendio e stipendi diventano la stessa parola. */
const radice = w => (w.length > 3 ? w.replace(/[aeiou]{1,2}$/, '') : w);

/** Quanto la parola cercata somiglia a quella dell'indice, da 0 a 1. Gli errori si perdonano solo se la parola non esiste. */
function somiglia(q, w, perdona) {
  if (w === q) return 1;
  if (w.startsWith(q)) return q.length > 1 ? .74 + .2 * q.length / w.length : .4;
  if (q.length > 3 && radice(w) === radice(q)) return .9;
  if (q.length > 3 && w.includes(q)) return .5;
  if (perdona && q.length > 3) {
    const max = q.length > 7 ? 2 : 1, d = Math.min(errori(q, w, max), w.length > q.length ? errori(q, w.slice(0, q.length), max) + .4 : 9);
    if (d < 3) return .5 - d * .1;
  }
  return 0;
}

const indice = voci.map(v => {
  const campi = [[10, spacca(v.nome), 0], [10, [piatto(v.nome).replace(/[^a-z0-9]/g, '')], 0], [3, spacca(v.frase), 0], [1.5, spacca(v.cosa), 0], [1.1, spacca(v.sistemi), 0]];
  temi.filter(t => t.app.includes(v.slug)).forEach(t => campi.push([4, spacca(t.nome), 0]));
  v.parole.split(', ').forEach(x => { const ws = spacca(x).filter(w => !VUOTE.has(w)); campi.push([ws.length > 1 ? 6 : 6.8, ws, x]); });
  return { ...v, campi, vista: spacca(v.nome + ' ' + v.frase) };
});

/** Le app che rispondono al testo, dalla più vicina. Senza testo: tutte quelle dell'argomento e del sistema scelti. */
export function cerca(testo, { tema = '', sis = '' } = {}) {
  const t = tema && temi.find(x => x.id === tema);
  let l = indice.filter(v => (!t || t.app.includes(v.slug)) && (!sis || v.sis.includes(sis)));
  if (t) l = [...l].sort((a, b) => t.app.indexOf(a.slug) - t.app.indexOf(b.slug));
  const tutte = spacca(testo), q = tutte.filter(w => !VUOTE.has(w)), parole = q.length ? q : tutte;
  if (!parole.length) return { voci: l.map(v => ({ slug: v.slug })), precisa: true };
  const esiste = parole.map(w => indice.some(v => v.campi.some(([, ws]) => ws.some(x => somiglia(w, x) > .6))));
  const punti = l.map(v => {
    let somma = 0, prese = 0, perche = '';
    parole.forEach((w, n) => {
      let max = 0, altre = 0, da = '';
      for (const [peso, ws, scritta] of v.campi) {
        if (w.length < 2 && peso < 10) continue;
        let p = 0; for (const x of ws) p = Math.max(p, peso * somiglia(w, x, !esiste[n]));
        if (p === 6.8) p = 9; // proprio quella parola: «auto» è la diagnosi dell’auto, prima di AutoBuy
        if (p > max) { altre += max; max = p; da = scritta; } else altre += p;
      }
      if (max > .5) { prese++; somma += max + altre * .06; if (da && !perche && !v.vista.some(x => somiglia(w, x) > .6)) perche = da; }
    });
    return { slug: v.slug, prese, somma, perche, dove: trova(v.nome, parole) };
  }).filter(x => x.prese);
  const intere = punti.filter(x => x.prese === parole.length);
  const buone = (intere.length ? intere : punti).sort((a, b) => b.prese - a.prese || b.somma - a.somma);
  // le corrispondenze molto più deboli della prima fanno solo confusione
  return { voci: buone.filter(x => x.somma > buone[0].somma * .24), precisa: !!intere.length };
}

/** Le lettere del nome da mettere in evidenza. */
function trova(nome, parole) {
  const n = [...nome].map(c => piatto(c)), su = new Set(); // una lettera piatta per ogni lettera scritta
  const senza = n.join(''), posti = [...senza].map((c, i) => (/[a-z0-9]/.test(c) ? i : -1)).filter(i => i >= 0), unito = posti.map(i => senza[i]).join('');
  for (const w of parole) { const i = unito.indexOf(w); if (i >= 0 && (w.length > 1 || i === 0)) for (let k = 0; k < w.length; k++) su.add(posti[i + k]); }
  return su;
}

// ------------------------------------------------------------------ comandi
const CURVA = 'cubic-bezier(.23,1,.32,1)';

/** Collega casella, argomenti, sistemi ed elenco dentro r. Restituisce i comandi per guidarlo da fuori. */
export function monta(r, { alCambio, scorri } = {}) {
  const campo = $('.cr-campo input', r), vuota = $('.cr-vuota', r), gett = $('.cr-gett', r), giro = $('.cr-giro', r), quadri = $('.cr-temi', r), tessere = $$('.cr-tema', r), sis = $$('[data-f]', r);
  const conta = $('.cr-n', r), nulla = $('.cr-nulla', r), gruppi = $$('.cr-gruppo[data-tema]', r), esiti = $('.cr-gruppo.cr-esiti', r), elenco = $('ul', esiti), carta = $('.cr-carta', esiti);
  const s = { q: '', tema: '', sis: '' };
  const righe = new Map($$('li[data-app]', r).map(li => {
    // il nome si spezza in lettere, così quelle trovate possono ingrossare una per una; ai lettori di schermo resta intero
    const b = $('b', li), nome = b.textContent, lettere = [...nome].map(c => { const i = document.createElement('i'); i.textContent = c; i.setAttribute('aria-hidden', 'true'); return i; });
    b.replaceChildren(Object.assign(document.createElement('span'), { className: 'solo-lettori', textContent: nome }), ...lettere);
    return [li.dataset.app, { li, lettere, casa: li.parentElement, per: $('.cr-per', li), sis: li.dataset.sis.split(' ') }];
  }));

  const inVista = li => { const q = li.getBoundingClientRect(); return !li.hidden && q.height && q.bottom > -80 && q.top < innerHeight + 80 ? q.top : null; };
  /** Le righe rimaste scivolano al nuovo posto, le nuove entrano: si muovono solo quelle che si vedono. */
  const muovi = cambia => {
    if (fermo) return cambia();
    const prima = new Map([...righe.values()].map(x => [x.li, inVista(x.li)])); cambia();
    let n = 0; const dopo = [...righe.values()].map(x => [x.li, inVista(x.li)]);
    dopo.sort((a, b) => a[1] - b[1]).forEach(([li, y]) => {
      if (y === null) return; const da = prima.get(li);
      if (da !== null && Math.abs(da - y) < innerHeight) { if (Math.abs(da - y) > 1) li.animate([{ transform: `translateY(${da - y}px)` }, { transform: 'none' }], { duration: 420, easing: CURVA }); }
      else li.animate([{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: Math.min(n++, 8) * 28, easing: CURVA, fill: 'backwards' });
    });
  };

  function disponi() {
    const scelto = temi.find(t => t.id === s.tema), piene = !s.q && !scelto; let n = 0;
    if (piene) {
      for (const g of gruppi) { const ul = $('ul', g); for (const x of righe.values()) if (x.casa === ul) { ul.append(x.li); x.li.hidden = !!s.sis && !x.sis.includes(s.sis); } g.hidden = ![...ul.children].some(l => !l.hidden); }
      esiti.hidden = true; n = [...righe.values()].filter(x => !x.li.hidden).length;
      for (const x of righe.values()) { x.lettere.forEach(i => i.classList.remove('m')); x.per.textContent = ''; }
    } else {
      const { voci: v, precisa } = cerca(s.q, s); n = v.length; gruppi.forEach(g => { g.hidden = true; });
      for (const x of righe.values()) x.li.hidden = true;
      v.forEach(e => { const x = righe.get(e.slug); x.li.hidden = false; elenco.append(x.li); x.lettere.forEach((i, k) => i.classList.toggle('m', !!e.dove?.has(k))); x.per.textContent = e.perche ? `Trovata per: ${e.perche}` : ''; });
      esiti.hidden = !n; esiti.style.setProperty('--t', scelto ? scelto.t : '#f1f3f2'); esiti.style.setProperty('--ti', scelto ? scelto.ti : '#101214');
      const titolo = scelto ? scelto.nome : precisa ? 'Risultati' : 'Le più vicine';
      if ($('h3', carta).textContent !== titolo) { $('h3', carta).textContent = titolo; $('svg', carta).replaceWith((scelto ? tessere.find(b => b.dataset.t === scelto.id) : esiti.lente).querySelector('svg').cloneNode(true)); }
      $('p', carta).textContent = `${n} app`;
    }
    nulla.hidden = !!n; if (!n) $('.cr-nulla b', r).textContent = s.q ? `Niente per «${s.q.trim()}»` : 'Niente con questi filtri';
    conta.textContent = `${n} app${s.sis === 'ios' && n ? '. Le altre si possono chiedere dalla loro pagina' : ''}`; r.classList.toggle('scrive', !!s.q);
    tessere.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === s.tema))); quadri.classList.toggle('scelto', !!s.tema);
    sis.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === s.sis)));
    gett.hidden = !scelto; if (scelto) { $('span', gett).textContent = scelto.nome; gett.style.setProperty('--t', scelto.t); gett.style.setProperty('--ti', scelto.ti); }
    vuota.hidden = !s.q && !s.tema; giro.hidden = !!(s.q || s.tema);
    campo.placeholder = '';
    alCambio?.(s, n);
  }
  esiti.lente = Object.assign(document.createElement('div'), { innerHTML: $('svg', carta).outerHTML });

  /** Il disegno vola dalla tessera alla carta dei risultati. */
  const vola = da => {
    const a = $('svg', carta); if (fermo || esiti.hidden) return; const q = a.getBoundingClientRect(); if (!q.width || q.top > innerHeight) return;
    a.animate([{ transform: `translate(${da.left - q.left}px,${da.top - q.top}px) scale(${da.width / q.width})` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.77,0,.175,1)' });
    carta.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease' });
  };
  const scegli = (id, b) => {
    const da = b && $('svg', b).getBoundingClientRect(); s.tema = s.tema === id ? '' : id;
    muovi(disponi); if (s.tema && da) vola(da); if (s.tema) scorri?.(esiti);
  };
  const azzera = () => { s.q = ''; s.tema = ''; s.sis = ''; campo.value = ''; muovi(disponi); };

  tessere.forEach(b => b.addEventListener('click', () => scegli(b.dataset.t, b)));
  sis.forEach(b => b.addEventListener('click', () => { s.sis = b.dataset.f; muovi(disponi); }));
  // mentre si scrive l'elenco cambia subito, senza animazioni: la mano non deve aspettare
  campo.addEventListener('input', () => { const primo = !s.q; s.q = campo.value; disponi(); if (primo && s.q) scorri?.(campo.closest('.cr-campo'), esiti); });
  vuota.addEventListener('click', () => { s.q = ''; s.tema = ''; campo.value = ''; muovi(disponi); if (!dito) campo.focus(); });
  gett.addEventListener('click', () => { s.tema = ''; muovi(disponi); if (!dito) campo.focus(); });
  $$('[data-azzera]', r).forEach(b => b.addEventListener('click', azzera));

  // tastiera: Invio apre la prima, le frecce passano da una all'altra, Canc a casella vuota toglie l'argomento
  const link = () => $$('li[data-app] a', r).filter(a => a.offsetParent);
  campo.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); if (s.q || s.tema) { const a = link()[0]; if (a) a.click(); } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); link()[0]?.focus(); }
    else if (e.key === 'Backspace' && !campo.value && s.tema) { s.tema = ''; muovi(disponi); }
    else if (e.key === 'Escape' && (campo.value || s.tema)) { e.preventDefault(); e.stopPropagation(); azzera(); }
  });
  r.addEventListener('keydown', e => {
    if (e.target === campo || !['ArrowDown', 'ArrowUp'].includes(e.key)) return; const l = link(), i = l.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); if (e.key === 'ArrowUp' && !i) campo.focus(); else l[Math.min(l.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))].focus();
  });

  // gli esempi si danno il cambio nella casella vuota
  let k = 0; const parola = $('span', giro);
  if (!fermo) setInterval(() => {
    if (giro.hidden || document.hidden || document.activeElement === campo || !giro.offsetParent) return; k = (k + 1) % esempi.length;
    parola.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0 }], { duration: 180, easing: 'ease', fill: 'forwards' }).finished.then(() => {
      parola.textContent = esempi[k]; parola.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: CURVA, fill: 'forwards' });
    }).catch(() => {});
  }, 2800);

  return { campo, stato: s, applica(v) { Object.assign(s, v); campo.value = s.q; disponi(); }, azzera };
}
