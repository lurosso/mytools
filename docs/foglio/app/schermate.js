// Schermate: archivio, documento, editor, ritaglio, firma, esportazione, stampa, impostazioni.
import * as A from './archivio.js';
import {fotocamera, aggiungiDa, importaFoto} from './fotocamera.js';
import {$, h, ic, vai, indietro, aCasa, barra, tondo, tornaBtn, foglio, avviso, conferma, chiediTesto, azioni, hud, errore, interruttore, segmenti, gruppo, riga, vibra, anima, condividi, salvaFile, guscio} from './base.js';

const pag = (n) => n === 1 ? '1 pagina' : `${n} pagine`;
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
function quando(t) {
  const d = new Date(t), o = new Date(), ore = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, g = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), n = Math.round((g(o) - g(d)) / 864e5);
  return n === 0 ? `Oggi, ${ore}` : n === 1 ? `Ieri, ${ore}` : `${d.getDate()} ${MESI[d.getMonth()]}${d.getFullYear() === o.getFullYear() ? '' : ' ' + d.getFullYear()}`;
}
/** Miniatura (t_) o pagina intera (p_), che si aggiorna da sola quando è pronta. */
function figura(p, k = 't_', cl = '') {
  const i = h('img', {alt: '', draggable: false}), e = h('div.figura' + cl, i, h('i.gira'));
  e.aggiorna = async () => {
    const att = A.occupata(p); e.classList.toggle('attesa', att);
    e.classList.toggle('guasta', !!p.errore); e.title = p.errore || '';
    const u = await A.indirizzo(k + p.id); if (u && i.src !== u) i.src = u;
  };
  e.aggiorna();
  return e;
}

// ================================================================ archivio
export function home() {
  let cerca = '', scelta = null;
  const lista = h('div.lista'), titolo = h('h1.grande', 'Documenti'), campo = h('input.cerca', {type: 'search', placeholder: 'Cerca per nome', 'aria-label': 'Cerca per nome', enterKeyHint: 'search', oninput: () => { cerca = campo.value.trim().toLowerCase(); disegna(); }});
  const sin = h('div.lato'), des = h('div.lato.fine'), giu = h('footer.piede');
  const scorri = h('div.scorri', titolo, h('div.cercaBox', {ic: 'search'}, campo), nota(), lista), el = h('div.schermo.home', h('header.barra', sin, h('h1.piccolo', 'Documenti'), des), scorri, giu);
  scorri.onscroll = () => el.classList.toggle('scorsa', scorri.scrollTop > 44);

  function visti() {
    const l = A.documenti.filter((d) => d.nome.toLowerCase().includes(cerca));
    return l.sort(A.pref.ordine === 'nome' ? (a, b) => a.nome.localeCompare(b.nome, 'it', {numeric: true}) : (a, b) => b.modificato - a.modificato);
  }
  function disegna() {
    const l = visti();
    sin.replaceChildren(...(scelta ? [h('button.link', {onclick: () => { scelta = scelta.size === l.length ? new Set() : new Set(l); disegna(); }}, scelta.size === l.length ? 'Deseleziona' : 'Seleziona tutto')] : [tondo('regola', 'Impostazioni', impostazioni)]));
    des.replaceChildren(...(scelta ? [h('button.link.forte', {onclick: () => { scelta = null; disegna(); }}, 'Fine')] : A.documenti.length ? [tondo('more', 'Altro', menu)] : []));
    titolo.textContent = scelta ? (scelta.size === 1 ? '1 selezionato' : `${scelta.size} selezionati`) : 'Documenti';
    el.classList.toggle('vuota', !A.documenti.length);
    lista.replaceChildren(...(l.length ? l.map(voce) : [h('div.vuoto', {ic: cerca ? 'search' : 'doc'}, h('b', cerca ? 'Nessun risultato' : 'Nessun documento'), h('p', cerca ? `Nessun documento si chiama «${campo.value.trim()}».` : 'Tocca Scansiona per digitalizzare il tuo primo documento.'))]));
    giu.replaceChildren(...(scelta ? [azione('share', 'Condividi', () => molti(condividiMolti)), azione('merge', 'Unisci', () => molti(unisci, 2)), azione('trash', 'Elimina', () => molti(elimina), '.rosso')]
      : [h('button.secondo', {ic: 'photo', onclick: async () => { const p = await importaFoto(); if (p.length) nuovo(p); }}, 'Foto'), h('button.primo', {ic: 'camera', onclick: () => fotocamera(nuovo)}, 'Scansiona')]));
    giu.classList.toggle('azioniPiede', !!scelta);
  }
  function voce(d) {
    const f = d.pagine[0] ? figura(d.pagine[0]) : h('div.figura');
    let t, lungo;
    const b = h('button.doc', {
      onclick: () => { if (lungo) return; if (!scelta) return documento(d); scelta.has(d) ? scelta.delete(d) : scelta.add(d); vibra(); disegna(); },
      onpointerdown: () => { lungo = false; t = setTimeout(() => { lungo = true; vibra('media'); if (!scelta) menuDoc(d); }, 480); },
      onpointerup: () => clearTimeout(t), onpointercancel: () => clearTimeout(t), onpointermove: (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 4) clearTimeout(t); }, oncontextmenu: (e) => e.preventDefault(),
    }, scelta && h('i.spunta', {ic: 'check'}), f, h('span', h('b', d.nome), h('small', `${quando(d.modificato)} · ${pag(d.pagine.length)}`)), !scelta && h('i.freccia', {ic: 'chevron'}));
    if (scelta) b.setAttribute('aria-pressed', scelta.has(d));
    return b;
  }
  const menu = () => azioni(null, [{t: 'Seleziona documenti', ic: 'check_all', f: () => { scelta = new Set(); disegna(); }}, {t: A.pref.ordine === 'nome' ? 'Ordina per data' : 'Ordina per nome', ic: 'sort', f: () => { A.salvaPref('ordine', A.pref.ordine === 'nome' ? 'data' : 'nome'); disegna(); }}]);
  const menuDoc = (d) => azioni(d.nome, [{t: 'Condividi', ic: 'share', f: () => esporta(d)}, {t: 'Rinomina', ic: 'pencil', f: () => rinomina(d)}, {t: 'Duplica', ic: 'copy', f: () => duplica(d)}, {t: 'Elimina', ic: 'trash', rosso: true, f: () => elimina([d])}]);
  function molti(f, min = 1) { const l = visti().filter((d) => scelta.has(d)); if (l.length < min) return hud(min > 1 ? 'Scegline almeno due' : 'Scegli un documento', 'info'); f(l); }
  async function condividiMolti(l) {
    const a = hud('Creo i PDF…', 'attesa', 0);
    try { const f = []; for (const d of l) f.push(...await A.esporta(d, d.pagine, opzioniBase(d), a.testo)); a.via(); if (await condividi(f)) { scelta = null; disegna(); } } catch (e) { a.via(); errore(e); }
  }
  async function unisci(l) {
    const nome = await chiediTesto('Unisci i documenti', 'I documenti di partenza restano.', 'Documento unito', 'Unisci');
    if (!nome) return;
    const a = hud('Unisco…', 'attesa', 0), d = A.nuovoDoc(nome);
    for (const x of l) { await A.pronte(x.pagine); d.pagine.push(...await A.copiaPagine(x.pagine)); }
    await A.salva(d); a.via(); scelta = null; disegna(); hud('Documenti uniti');
  }
  async function elimina(l) {
    if (!(await conferma(l.length > 1 ? `Eliminare ${l.length} documenti?` : 'Eliminare il documento?', 'Non si può annullare.', 'Elimina'))) return;
    for (const d of l) await A.eliminaDoc(d);
    scelta = null; disegna();
  }
  function nota() {
    if (guscio || navigator.standalone || matchMedia('(display-mode: standalone)').matches || localStorage.getItem('notaHome')) return null;
    const n = h('div.avvisoHome', h('b', 'Mettila nella schermata Home'), h('p', 'In Safari tocca Condividi, poi «Aggiungi alla schermata Home»: si apre a tutto schermo e funziona senza rete. Fallo prima di scansionare: i documenti salvati qui in Safari possono non comparire nell’app in Home.'), tondo('close', 'Ho capito', () => { localStorage.setItem('notaHome', 1); n.remove(); }));
    return n;
  }
  let t; A.ascolta(() => { clearTimeout(t); t = setTimeout(disegna, 60); });
  disegna();
  return {el, mostra: disegna};
}
async function nuovo(pagine) {
  const d = A.nuovoDoc(); d.pagine = pagine;
  await A.salva(d); pagine.forEach((p) => A.prepara(d, p));
  navigator.storage?.persist?.().catch(() => {});
  documento(d, true);
}
async function rinomina(d) { const n = await chiediTesto('Rinomina documento', null, d.nome); if (n) { d.nome = n; await A.salva(d); } }
async function duplica(d) {
  const a = hud('Copio…', 'attesa', 0); await A.pronte(d.pagine);
  const n = A.nuovoDoc(d.nome + ' (copia)'); n.pagine = await A.copiaPagine(d.pagine); await A.salva(n); a.via(); hud('Documento duplicato');
}
const azione = (i, t, f, cl = '') => h('button.azione' + cl, {ic: i, onclick: f}, h('span', t));

// ================================================================ documento
function documento(d, appena) {
  const griglia = h('div.griglia'), tit = h('button.titolo', {onclick: () => rinomina(d)}), banda = h('button.banda', {onclick: () => { const p = d.pagine.find((x) => x.rivedi); if (p) ritaglia(d, p); }});
  const el = h('div.schermo', barra({sinistra: tornaBtn('Documenti'), titolo: tit, destra: tondo('more', 'Altro', () => azioni(d.nome, [{t: 'Rinomina', ic: 'pencil', f: () => rinomina(d)}, {t: 'Duplica', ic: 'copy', f: () => duplica(d)}, {t: 'Elimina documento', ic: 'trash', rosso: true, f: async () => { if (await conferma('Eliminare il documento?', 'Non si può annullare.', 'Elimina')) { await A.eliminaDoc(d); indietro(); } }}]))}),
    h('div.scorri', banda, griglia, h('p.nota.centro', 'Tocca una pagina per modificarla. Tienila premuta e trascinala per cambiare l’ordine.')),
    h('footer.piede.azioniPiede', azione('plus', 'Aggiungi', () => aggiungiDa(aggiungi)), azione('share', 'Condividi', () => esporta(d)), azione('print', 'Stampa', () => stampa(d)), azione('signature', 'Firma', () => d.pagine.length === 1 ? firma(d, d.pagine[0]) : hud('Tocca la pagina da firmare', 'signature'))));
  async function aggiungi(p) { d.pagine.push(...p); await A.salva(d); p.forEach((x) => A.prepara(d, x)); }
  function disegna() {
    tit.textContent = d.nome;
    const r = d.pagine.filter((p) => p.rivedi).length;
    banda.hidden = !r; banda.textContent = r === 1 ? 'Una pagina ha i bordi incerti: tocca per controllarla' : `${r} pagine hanno i bordi incerti: tocca per controllarle`;
    griglia.replaceChildren(...d.pagine.map((p, i) => trascinabile(h('button.pagina', {onclick: () => editor(d, d.pagine.indexOf(p)), 'aria-label': `Pagina ${i + 1}`, oncontextmenu: (e) => e.preventDefault()}, figura(p), h('span', p.rivedi ? h('i.rivedi', {ic: 'crop'}) : null, String(i + 1))), p)));
  }
  function trascinabile(b, p) {
    let t, su = null, x0, y0, u = null, giro = 0;
    b.p = p;
    b.onpointerdown = (e) => { x0 = e.clientX; y0 = e.clientY; t = setTimeout(() => { if (d.pagine.length < 2) return; su = b; u = e; b.classList.add('su'); vibra('media'); b.setPointerCapture(e.pointerId); giro = requestAnimationFrame(scorre); }, 330); };
    b.onpointermove = (e) => { if (su) { u = e; muovi(); } else if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) clearTimeout(t); };
    const metti = () => { b.style.transform = `translate(${u.clientX - x0}px,${u.clientY - y0}px) scale(1.06)`; };
    function muovi() {
      metti();
      // si guarda il posto nella griglia, non ciò che sta sotto il dito: le altre pagine si stanno ancora spostando
      const g = griglia.getBoundingClientRect(), x = u.clientX - g.left, y = u.clientY - g.top;
      const altro = [...griglia.children].find((c) => c !== b && x > c.offsetLeft && x < c.offsetLeft + c.offsetWidth && y > c.offsetTop && y < c.offsetTop + c.offsetHeight);
      if (!altro) return;
      const pos = [...griglia.children].map((c) => [c, c.offsetLeft, c.offsetTop]), bx = b.offsetLeft, by = b.offsetTop;
      if (b.compareDocumentPosition(altro) & Node.DOCUMENT_POSITION_FOLLOWING) altro.after(b); else altro.before(b);
      x0 += b.offsetLeft - bx; y0 += b.offsetTop - by; metti(); vibra();
      pos.forEach(([c, l, a]) => { if (c !== b && (c.offsetLeft !== l || c.offsetTop !== a)) c.animate([{transform: `translate(${l - c.offsetLeft}px,${a - c.offsetTop}px)`}, {transform: 'none'}], {duration: 260, easing: 'cubic-bezier(.32,.72,0,1)'}); });
    }
    function scorre() { // vicino ai bordi la griglia scorre da sola
      if (!su) return;
      const s = griglia.parentNode, r = s.getBoundingClientRect(), da = s.scrollTop;
      s.scrollTop += u.clientY < r.top + 60 ? -7 : u.clientY > r.bottom - 60 ? 7 : 0;
      if (s.scrollTop !== da) { y0 -= s.scrollTop - da; muovi(); }
      giro = requestAnimationFrame(scorre);
    }
    const giu = () => {
      clearTimeout(t); if (!su) return; su = null; cancelAnimationFrame(giro);
      b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); }, {capture: true, once: true}); setTimeout(disegna, 280);
      anima(b, [{transform: b.style.transform}, {transform: 'none'}], 240); b.classList.remove('su');
      d.pagine = [...griglia.children].map((c) => c.p); A.salva(d);
    };
    b.onpointerup = b.onpointercancel = giu;
    b.addEventListener('touchmove', (e) => { if (su) e.preventDefault(); }, {passive: false});
    return b;
  }
  const via = A.ascolta((e) => { if (e.d !== d || $('.su', griglia)) return; if (e.p) griglia.querySelectorAll('.pagina').forEach((b) => b.p === e.p && $('.figura', b).aggiorna()); if (!e.p) disegna(); });
  vai({el, mostra: disegna, chiudi: via});
  if (appena && !d.pagine.some((p) => p.rivedi)) setTimeout(() => esporta(d, true), 480);
}

// ================================================================ editor
function editor(d, i) {
  let n = i;
  const p = () => d.pagine[n], tit = h('span'), pista = h('div.pista'), filtri = h('div.filtri'), dita = azione('hand', 'Dita', () => cambia('dita')), ombre = azione('shadow', 'Ombre', () => cambia('ombre'));
  const el = h('div.schermo.editor', barra({sinistra: tornaBtn('Pagine'), titolo: tit, destra: d.pagine.length > 1 ? h('button.link', {onclick: suTutte}, 'Su tutte') : null}), pista, filtri,
    h('footer.piede.azioniPiede', azione('crop', 'Ritaglia', () => ritaglia(d, p())), azione('rotate', 'Ruota', gira), ombre, dita, azione('signature', 'Firma', () => firma(d, p())), azione('trash', 'Elimina', elimina, '.rosso')));
  pista.onscroll = () => { const k = Math.round(pista.scrollLeft / pista.clientWidth); if (k !== n && d.pagine[k]) { n = k; stato(); provini(); } };
  function disegna() {
    pista.replaceChildren(...d.pagine.map((x) => { const f = figura(x, 'p_'); f.p = x; return zoom(f); }));
    requestAnimationFrame(() => { pista.scrollLeft = n * pista.clientWidth; });
    stato(); provini();
  }
  function stato() {
    tit.textContent = `Pagina ${n + 1} di ${d.pagine.length}`;
    dita.setAttribute('aria-pressed', !!p().dita); ombre.setAttribute('aria-pressed', !!p().ombre);
    filtri.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === p().filtro));
  }
  let giro = 0;
  async function provini() {
    const g = ++giro, q = p();
    filtri.replaceChildren(...A.FILTRI.map((t, k) => h('button', {'aria-pressed': k === q.filtro, onclick: () => { if (q.filtro === k) return; q.filtro = k; vibra(); stato(); A.prepara(d, q); }}, h('i'), t)));
    for (let k = 0; k < A.FILTRI.length; k++) {
      const c = await A.componi(q, 180, {filtro: k, firme: false}).catch(() => null);
      if (g !== giro) return; if (c) filtri.children[k].firstChild.replaceChildren(c);
    }
  }
  function cambia(k) {
    const q = p(); q[k] = !q[k]; vibra(); stato(); provini(); A.prepara(d, q);
    hud(k === 'dita' ? (q.dita ? 'Tolgo le dita' : 'Dita lasciate come nella foto') : q.filtro ? `Il filtro ${A.FILTRI[q.filtro]} uniforma comunque le ombre` : q.ombre ? 'Tolgo le ombre' : 'Ombre lasciate come nella foto', k === 'dita' ? 'hand' : 'shadow');
  }
  function gira() {
    const q = p(); q.rot = ((q.rot || 0) + 90) % 360; vibra();
    const k = q.w && q.h ? q.w / q.h : 1; // le firme girano con la pagina
    q.firme = q.firme.map((s) => ({...s, cx: 1 - s.cy, cy: s.cx, w: s.w * k, rot: (s.rot + 90) % 360}));
    A.prepara(d, q); provini();
  }
  async function suTutte() {
    const f = p().filtro; if (!(await conferma('Applicare a tutte le pagine?', `Filtro ${A.FILTRI[f]}, ombre e dita come in questa pagina.`, 'Applica', false))) return;
    d.pagine.forEach((q) => { if (q.filtro !== f || q.ombre !== p().ombre || q.dita !== p().dita) { q.filtro = f; q.ombre = p().ombre; q.dita = p().dita; A.prepara(d, q); } });
    hud('Applicato a tutte');
  }
  async function elimina() {
    const sola = d.pagine.length === 1;
    if (!(await conferma('Eliminare la pagina?', sola ? 'È l’unica pagina: verrà eliminato l’intero documento.' : 'Non si può annullare.', 'Elimina'))) return;
    await A.togliPagine(d, [p()]);
    if (sola) return aCasa(); n = Math.min(n, d.pagine.length - 1); disegna();
  }
  const via = A.ascolta((e) => { if (e.d === d && e.p) pista.querySelectorAll('.figura').forEach((f) => f.p === e.p && f.aggiorna()); });
  vai({el, mostra: disegna, chiudi: via});
}
/** Pizzica o tocca due volte per ingrandire. */
function zoom(f) {
  const box = h('div.zoom', f), dita = new Map(); let k = 1, x = 0, y = 0, da = null, tocco = 0;
  const metti = (ms) => { const mx = box.clientWidth * (k - 1) / 2, my = box.clientHeight * (k - 1) / 2; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); f.style.transition = ms ? `transform ${ms}ms cubic-bezier(.32,.72,0,1)` : 'none'; f.style.transform = `translate(${x}px,${y}px) scale(${k})`; box.style.touchAction = k > 1.02 ? 'none' : 'pan-x'; };
  const stato = () => { const v = [...dita.values()]; return {cx: v.reduce((s, e) => s + e.clientX, 0) / v.length, cy: v.reduce((s, e) => s + e.clientY, 0) / v.length, d: v.length > 1 ? Math.hypot(v[0].clientX - v[1].clientX, v[0].clientY - v[1].clientY) : 0, k, x, y}; };
  box.onpointerdown = (e) => {
    dita.set(e.pointerId, e); if (dita.size > 1) box.style.touchAction = 'none'; da = stato();
    if (dita.size === 1) { if (e.timeStamp - tocco < 300) { const r = box.getBoundingClientRect(); if (k > 1.02) { k = 1; x = y = 0; } else { k = 2.6; x = (r.width / 2 - (e.clientX - r.left)) * (k - 1); y = (r.height / 2 - (e.clientY - r.top)) * (k - 1); } metti(320); da = stato(); tocco = 0; } else tocco = e.timeStamp; }
  };
  box.onpointermove = (e) => { if (!dita.has(e.pointerId) || !da) return; dita.set(e.pointerId, e); if (dita.size < 2 && k <= 1.02) return; const s = stato(); if (da.d && s.d) k = Math.max(1, Math.min(6, da.k * s.d / da.d)); x = da.x + s.cx - da.cx; y = da.y + s.cy - da.cy; metti(); };
  box.onpointerup = box.onpointercancel = (e) => { dita.delete(e.pointerId); if (dita.size) da = stato(); else { if (k < 1.05) { k = 1; x = y = 0; } metti(200); } };
  return box;
}

// ================================================================ ritaglio
const INTERO = [0.02, 0.02, 0.98, 0.02, 0.98, 0.98, 0.02, 0.98];
function ritaglia(d, p) {
  const quads = p.foto.map((f) => (f.quad || INTERO).slice()), interi = p.foto.map((f) => !f.quad); let n = 0, img = null, presa = -1, chiuso = false;
  const vista = h('canvas'), lente = h('canvas.lente', {width: 330, height: 330}), box = h('div.ritaglio', vista, lente), sotto = h('p.nota.centro');
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); box.append(svg);
  svg.innerHTML = '<path class="fuori" fill-rule="evenodd"/><polygon/>' + '<circle r="11"/>'.repeat(4);
  const [fuori, poli, ...cerchi] = svg.children;
  const el = h('div.schermo.editor.scura', barra({sinistra: h('button.link', {onclick: () => indietro()}, 'Annulla'), titolo: 'Ritaglia', destra: h('button.link.forte', {onclick: ok}, 'Fine')}),
    p.foto.length > 1 ? h('div.sopra', segmenti(['Fronte', 'Retro'], 0, (i) => { n = i; carica(); })) : null, box, sotto,
    h('footer.piede.azioniPiede', azione('doc', 'Pagina intera', () => { interi[n] = true; quads[n] = [0, 0, 1, 0, 1, 1, 0, 1]; disegna(); }), azione('crop', 'Rileva', rileva)));
  const area = () => { const m = 26, W = box.clientWidth - 2 * m, H = box.clientHeight - 2 * m, k = Math.min(W / img.width, H / img.height); return {x: m + (W - img.width * k) / 2, y: m + (H - img.height * k) / 2, w: img.width * k, h: img.height * k}; };
  const convesso = (q) => { let s = 0; for (let i = 0; i < 4; i++) { const a = 2 * i, b = 2 * ((i + 1) % 4), c = 2 * ((i + 2) % 4), z = (q[b] - q[a]) * (q[c + 1] - q[b + 1]) - (q[b + 1] - q[a + 1]) * (q[c] - q[b]); if (z <= 1e-4) return false; s += z; } return s > 0; };
  function disegna() {
    if (!img) return;
    const r = area(), q = quads[n], P = [0, 1, 2, 3].map((i) => [r.x + q[2 * i] * r.w, r.y + q[2 * i + 1] * r.h]);
    Object.assign(vista.style, {left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px'});
    poli.setAttribute('points', P.map((a) => a.join(',')).join(' ')); fuori.setAttribute('d', `M${r.x},${r.y}h${r.w}v${r.h}h${-r.w}z M${P.map((a) => a.join(',')).join('L')}z`);
    cerchi.forEach((c, i) => { c.setAttribute('cx', P[i][0]); c.setAttribute('cy', P[i][1]); c.classList.toggle('presa', i === presa); });
    lente.style.opacity = presa < 0 ? 0 : 1;
    if (presa >= 0) {
      const x = lente.getContext('2d'), L = 330, px = q[2 * presa] * img.width, py = q[2 * presa + 1] * img.height, s = L / 3 * (img.width / r.w) / 1.6;
      x.fillStyle = '#111'; x.fillRect(0, 0, L, L); x.drawImage(vista, px - s / 2, py - s / 2, s, s, 0, 0, L, L);
      const f = L / s; x.strokeStyle = '#0a84ff'; x.lineWidth = 5; x.beginPath(); for (const v of [(presa + 3) % 4, (presa + 1) % 4]) { x.moveTo(L / 2, L / 2); x.lineTo(L / 2 + (q[2 * v] * img.width - px) * f, L / 2 + (q[2 * v + 1] * img.height - py) * f); } x.stroke();
      lente.style.left = P[presa][0] < box.clientWidth / 2 ? 'auto' : '14px'; lente.style.right = P[presa][0] < box.clientWidth / 2 ? '14px' : 'auto';
    }
  }
  let dx = 0, dy = 0;
  box.onpointerdown = (e) => {
    if (!img) return; const b = box.getBoundingClientRect(), r = area(), q = quads[n], x = e.clientX - b.left, y = e.clientY - b.top;
    const l = [0, 1, 2, 3].map((i) => Math.hypot(r.x + q[2 * i] * r.w - x, r.y + q[2 * i + 1] * r.h - y)), i = l.indexOf(Math.min(...l)); if (l[i] > 60) return;
    presa = i; dx = r.x + q[2 * i] * r.w - x; dy = r.y + q[2 * i + 1] * r.h - y; box.setPointerCapture(e.pointerId); vibra(); disegna();
  };
  box.onpointermove = (e) => {
    if (presa < 0) return; const b = box.getBoundingClientRect(), r = area(), q = quads[n].slice();
    q[2 * presa] = Math.max(0, Math.min(1, (e.clientX - b.left + dx - r.x) / r.w)); q[2 * presa + 1] = Math.max(0, Math.min(1, (e.clientY - b.top + dy - r.y) / r.h));
    if (convesso(q)) { quads[n] = q; interi[n] = false; } disegna();
  };
  box.onpointerup = box.onpointercancel = () => { presa = -1; disegna(); };
  async function carica() {
    try { const b = await A.leggi(p.foto[n].file), i = A.ridotto(await A.apri(b), 1600); if (chiuso) return; vista.width = i.width; vista.height = i.height; vista.getContext('2d').drawImage(i, 0, 0); A.libera(i); img = vista; sotto.textContent = p.rivedi ? 'Bordi incerti: trascina i 4 angoli sui bordi del foglio' : 'Trascina i 4 angoli sui bordi del foglio'; disegna(); } catch (e) { errore(e); }
  }
  async function rileva() {
    if (!img) return; const s = await A.leggi(p.foto[n].file).then(A.apri).then((i) => A.trova(i, p.tessera)).catch(() => null); // dalla foto originale, come allo scatto
    if (!s) return hud('Nessun foglio trovato', 'info'); vibra('successo');
    const da = quads[n], a = A.stringi(s.quad), t0 = performance.now(), k = n; interi[n] = false;
    const passo = (t) => { const f = Math.min(1, (t - t0) / 320), g = 1 - (1 - f) ** 3; if (k !== n) return; quads[k] = f < 1 ? da.map((v, i) => v + (a[i] - v) * g) : a; disegna(); if (f < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo);
    if (!s.sicuro) hud('Bordi incerti: controlla gli angoli', 'info', 2200);
  }
  async function ok() {
    p.foto.forEach((f, i) => { f.quad = interi[i] ? null : quads[i]; }); p.rivedi = false; await A.salva(d); A.prepara(d, p); indietro();
  }
  const mis = new ResizeObserver(disegna); mis.observe(box);
  vai({el, modale: true, mostra: () => { if (!img) carica(); }, chiudi: () => { chiuso = true; mis.disconnect(); A.libera(vista); }});
}

// ================================================================ firma
async function firme() { return (await A.leggi('firme')) || []; }
async function firma(d, p) {
  const l = await firme();
  if (!l.length && !p.firme.length) return disegnaFirma((s) => posiziona(d, p, s));
  if (p.firme.length && !l.length) return posiziona(d, p);
  const f = foglio('Firma', h('div.firme', l.map((s, i) => h('div.firmaSalvata', h('button', {'aria-label': `Usa la firma ${i + 1}`, onclick: () => { f.chiudi(); posiziona(d, p, s); }}, h('img', {src: s, alt: ''})), tondo('trash', 'Elimina firma', async (e) => { e.currentTarget.parentNode.remove(); await A.scrivi('firme', (await firme()).filter((x) => x !== s)); })))),
    h('button.largo', {onclick: () => { f.chiudi(); disegnaFirma((s) => posiziona(d, p, s)); }}, 'Nuova firma'), p.firme.length ? h('button.largo.chiaro', {onclick: () => { f.chiudi(); posiziona(d, p); }}, 'Sposta o togli quelle sulla pagina') : null);
}
function disegnaFirma(fine) {
  const COL = ['#111111', '#0b3fb3', '#c21f1f'], tratti = []; let col = 0, t = null;
  const c = h('canvas'), tav = h('div.tavola', c, h('span', 'Firma qui con il dito'));
  const colori = h('div.colori', COL.map((x, i) => h('button', {'aria-label': ['Nero', 'Blu', 'Rosso'][i], 'aria-pressed': i === 0, style: {background: x}, onclick: () => { col = i; [...colori.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); disegna(); }})));
  const f = foglio('Nuova firma', tav, h('div.sottoTavola', colori, h('button.link', {onclick: () => { tratti.length = 0; disegna(); }}, 'Cancella')), h('button.largo', {onclick: usa}, 'Usa questa firma'));
  const K = 3; requestAnimationFrame(() => { c.width = tav.clientWidth * K; c.height = tav.clientHeight * K; });
  function traccia(x, ox = 0, oy = 0) {
    x.strokeStyle = x.fillStyle = COL[col]; x.lineCap = x.lineJoin = 'round';
    for (const s of tratti) for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], v = Math.hypot(b[0] - a[0], b[1] - a[1]); b[2] ??= (a[2] || 2.6) * 0.7 + Math.max(1.3, 3.6 - v * 0.12) * 0.3; x.lineWidth = b[2] * K; x.beginPath(); x.moveTo(a[0] * K - ox, a[1] * K - oy); x.lineTo(b[0] * K - ox, b[1] * K - oy); x.stroke(); }
  }
  function disegna() { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); traccia(x); tav.classList.toggle('piena', !!tratti.length); }
  const pt = (e) => { const r = tav.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  tav.onpointerdown = (e) => { tav.setPointerCapture(e.pointerId); t = [pt(e)]; tratti.push(t); }; tav.onpointermove = (e) => { if (!t) return; for (const x of e.getCoalescedEvents?.() || [e]) t.push(pt(x)); disegna(); }; tav.onpointerup = tav.onpointercancel = () => { t = null; };
  async function usa() {
    const q = tratti.flat(); if (q.length < 4) return hud('Prima firma nel riquadro', 'signature');
    const m = 6, x0 = Math.min(...q.map((a) => a[0])) - m, y0 = Math.min(...q.map((a) => a[1])) - m, x1 = Math.max(...q.map((a) => a[0])) + m, y1 = Math.max(...q.map((a) => a[1])) + m, o = A.tela(Math.round((x1 - x0) * K), Math.round((y1 - y0) * K));
    traccia(o.getContext('2d'), x0 * K, y0 * K); const u = o.toDataURL('image/png'); A.libera(o); await A.scrivi('firme', [u, ...(await firme())].slice(0, 6)); f.chiudi(); fine(u);
  }
}
async function posiziona(d, p, nuova) {
  const att = hud('Preparo la pagina…', 'attesa', 0); let c;
  try { c = await A.componi(p, 1400, {firme: false}); } catch (e) { att.via(); return errore(e); } att.via();
  const l = p.firme.map((s) => ({...s})); if (nuova) l.push({img: nuova, cx: 0.68, cy: 0.8, w: 0.32, rot: 0}); let scelta = l.length - 1;
  const strato = h('div.firmePagina'), box = h('div.posa', c, strato);
  const el = h('div.schermo.editor.scura', barra({sinistra: h('button.link', {onclick: () => indietro()}, 'Annulla'), titolo: 'Firma', destra: h('button.link.forte', {onclick: async () => { p.firme = l; await A.salva(d); A.prepara(d, p); indietro(); hud(l.length ? 'Firma aggiunta' : 'Firma tolta', 'signature'); }}, 'Fine')}), box, h('p.nota.centro', 'Trascina per spostare. Usa la maniglia per ingrandire e girare.'),
    h('footer.piede.azioniPiede', azione('plus', 'Aggiungi', async () => { const f = await firme(), s = f[0]; if (s) { l.push({img: s, cx: 0.4, cy: 0.6, w: 0.32, rot: 0}); scelta = l.length - 1; disegna(); } else disegnaFirma((u) => { l.push({img: u, cx: 0.4, cy: 0.6, w: 0.32, rot: 0}); scelta = l.length - 1; disegna(); }); }), azione('trash', 'Togli', () => { if (scelta < 0) return; l.splice(scelta, 1); scelta = l.length - 1; disegna(); }, '.rosso')));
  function disegna() {
    const m = 16, k = Math.min((box.clientWidth - 2 * m) / c.width, (box.clientHeight - 2 * m) / c.height), W = c.width * k, H = c.height * k, st = {width: W + 'px', height: H + 'px', left: (box.clientWidth - W) / 2 + 'px', top: (box.clientHeight - H) / 2 + 'px'};
    Object.assign(c.style, st); Object.assign(strato.style, st);
    strato.replaceChildren(...l.map((s, i) => {
      const e = h('div.firmaPosata', {style: {left: s.cx * W + 'px', top: s.cy * H + 'px', width: s.w * W + 'px', transform: `translate(-50%,-50%) rotate(${s.rot}deg)`}}, h('img', {src: s.img, alt: 'Firma', draggable: false}), i === scelta && h('i.maniglia')); e.classList.toggle('scelta', i === scelta); let da = null;
      e.onpointerdown = (v) => { if (scelta !== i) { scelta = i; return disegna(); } const r = strato.getBoundingClientRect(), ox = r.left + s.cx * W, oy = r.top + s.cy * H; da = {x: v.clientX, y: v.clientY, ox, oy, m: v.target.classList.contains('maniglia'), ...s, dist: Math.hypot(v.clientX - ox, v.clientY - oy), ang: Math.atan2(v.clientY - oy, v.clientX - ox)}; e.setPointerCapture(v.pointerId); v.stopPropagation(); };
      e.onpointermove = (v) => {
        if (!da) return;
        if (da.m) { s.w = Math.max(0.06, Math.min(1.2, da.w * Math.hypot(v.clientX - da.ox, v.clientY - da.oy) / da.dist)); let g = da.rot + (Math.atan2(v.clientY - da.oy, v.clientX - da.ox) - da.ang) * 180 / Math.PI; const v90 = Math.round(g / 90) * 90; if (Math.abs(g - v90) < 4) g = v90; s.rot = g; } else { s.cx = Math.max(0, Math.min(1, da.cx + (v.clientX - da.x) / W)); s.cy = Math.max(0, Math.min(1, da.cy + (v.clientY - da.y) / H)); }
        Object.assign(e.style, {left: s.cx * W + 'px', top: s.cy * H + 'px', width: s.w * W + 'px', transform: `translate(-50%,-50%) rotate(${s.rot}deg)`});
      };
      e.onpointerup = e.onpointercancel = () => { da = null; }; return e;
    }));
  }
  const mis = new ResizeObserver(disegna); mis.observe(box); vai({el, modale: true, chiudi: () => { mis.disconnect(); A.libera(c); }});
}

// ================================================================ esporta
const opzioniBase = (d) => ({nome: d.nome, formato: 'pdf', foglio: A.pref.foglio, qualita: A.pref.qualita, password: '', filigrana: ''});
const peso = (n) => n > 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
function esporta(d, appena) {
  const o = opzioniBase(d); let file = null, giro = 0, t;
  const nome = h('input.campo', {value: d.nome, 'aria-label': 'Nome', enterKeyHint: 'done', autocomplete: 'off', oninput: cambia, onkeydown: (e) => { if (e.key === 'Enter') nome.blur(); }}), stato = h('p.nota.centro'), pdf = h('div'), manda = h('button.largo', {onclick: () => usa(condividi)}, 'Condividi'), tieni = h('button.largo.chiaro', {onclick: () => usa(salvaFile)}, 'Salva in File');
  const pw = h('em'), fg = h('em'), testi = () => { pw.textContent = o.password ? '••••••' : 'No'; fg.textContent = o.filigrana || 'No'; };
  pdf.append(gruppo('Opzioni PDF', [h('div.riga', h('span', 'Foglio'), segmenti(['Adatta', 'A4', 'Lettera'], o.foglio, (i) => { o.foglio = i; cambia(); })),
    h('button.riga', {onclick: async () => { const v = await chiediTesto('Proteggi con password', 'Servirà per aprire il PDF. Se la dimentichi non si recupera. Lascia vuoto per toglierla.', '', 'Imposta', {tipo: 'password', segna: 'Password'}); if (v != null) { o.password = v; testi(); cambia(); } }}, h('span', 'Password'), pw)]));
  const f = foglio(appena ? 'Salva documento' : 'Condividi', gruppo('Nome', [nome]), gruppo('Formato', [h('div.riga', segmenti(['PDF', 'Immagini JPG'], 0, (i) => { o.formato = i ? 'jpg' : 'pdf'; pdf.hidden = !!i; cambia(); })), h('div.riga', h('span', 'Qualità'), segmenti(['Alta', 'Media', 'Leggera'], o.qualita, (i) => { o.qualita = i; cambia(); })),
    h('button.riga', {onclick: async () => { const v = await chiediTesto('Filigrana', 'Testo ripetuto in diagonale su ogni pagina. Lascia vuoto per toglierla.', o.filigrana, 'Imposta', {segna: 'Copia conforme'}); if (v != null) { o.filigrana = v; testi(); cambia(); } }}, h('span', 'Filigrana'), fg)]), pdf, stato, manda, tieni, appena ? h('button.largo.chiaro', {onclick: async () => { await rinominato(); f.chiudi(); hud('Salvato in Foglio'); }}, 'Tieni solo in Foglio') : null,
    guscio ? null : h('p.nota.centro', '«Salva in File» apre il pannello di iPhone: scegli «Salva su File». Da lì puoi anche stampare o salvare in Foto.'));
  // il file si prepara subito: Safari condivide solo se il tocco è recente
  function cambia() { file = null; manda.disabled = tieni.disabled = true; stato.textContent = 'Preparo il file…'; clearTimeout(t); t = setTimeout(crea, 350); }
  async function crea() {
    const g = ++giro; o.nome = nome.value.trim() || d.nome;
    try { const r = await A.esporta(d, d.pagine, {...o}, (s) => { if (g === giro) stato.textContent = s; }); if (g !== giro) return; file = r; stato.textContent = `${r.length > 1 ? r.length + ' immagini' : r[0].name} · ${peso(r.reduce((n, x) => n + x.size, 0))}`; manda.disabled = tieni.disabled = false; } catch (e) { if (g === giro) stato.textContent = `Non riuscito: ${e.message}`; }
  }
  async function rinominato() { const n = nome.value.trim(); if (n && n !== d.nome) { d.nome = n; await A.salva(d); } }
  async function usa(come) { if (!file) return; try { const r = await come(file); await rinominato(); if (r) { f.chiudi(); if (guscio) hud('Fatto'); } } catch (e) { errore(e); } }
  testi(); cambia(); f.velo.onChiudi = () => { giro++; clearTimeout(t); };
}

// ================================================================ stampa
function stampa(d) {
  const o = {grigio: false, margine: 1}, si = new Set(d.pagine), stato = h('p.nota.centro'), b = h('button.largo', {onclick: vaiStampa}, 'Stampa'); let giro = 0, t;
  const pagine = h('div.scegliPagine', d.pagine.map((p, i) => { const x = h('button', {'aria-pressed': true, 'aria-label': `Pagina ${i + 1}`, onclick: () => { si.has(p) ? si.delete(p) : si.add(p); x.setAttribute('aria-pressed', si.has(p)); cambia(); }}, figura(p), h('i.spunta', {ic: 'check'})); return x; }));
  const f = foglio('Stampa', d.pagine.length > 1 ? gruppo('Pagine', [pagine]) : null, gruppo('Opzioni', [h('div.riga', h('span', 'Colore'), segmenti(['A colori', 'Bianco e nero'], 0, (i) => { o.grigio = !!i; cambia(); })), h('div.riga', h('span', 'Margini'), segmenti(['Nessuno', 'Normali'], 1, (i) => { o.margine = i; cambia(); }))]), stato, b, h('p.nota.centro', 'Stampante, copie e formato della carta si scelgono nella schermata di iPhone che si apre dopo.'));
  function cambia() { b.disabled = true; stato.textContent = si.size ? 'Preparo la stampa…' : 'Nessuna pagina selezionata'; clearTimeout(t); if (si.size) t = setTimeout(crea, 300); }
  async function crea() {
    const g = ++giro, l = [];
    try { for (const p of d.pagine) if (si.has(p)) { const r = await A.immagine(p, {...o, qualita: 1}), i = new Image(); i.src = URL.createObjectURL(r.blob); await i.decode(); if (g !== giro) return; l.push(h('div', {className: r.w > r.h ? 'orizzontale' : ''}, i)); } $('#stampa')?.remove(); document.body.append(h('div', {id: 'stampa'}, l)); stato.textContent = pag(l.length); b.disabled = false; } catch (e) { stato.textContent = `Non riuscito: ${e.message}`; }
  }
  function vaiStampa() { document.title = A.nomeFile(d.nome); window.print(); document.title = 'Foglio'; }
  f.velo.onChiudi = () => { giro++; clearTimeout(t); setTimeout(() => $('#stampa')?.remove(), 1500); }; cambia();
}

// ================================================================ impostazioni
function impostazioni() {
  const s = A.salvaPref, spazio = h('em', '…'); A.spazio().then((n) => { spazio.textContent = peso(n); });
  const filtro = h('em', A.FILTRI[A.pref.filtro]);
  const el = h('div.schermo', barra({sinistra: tornaBtn('Documenti'), titolo: 'Impostazioni'}), h('div.scorri',
    gruppo('Scansione', [interruttore('Scatto automatico', A.pref.auto, (v) => s('auto', v)), interruttore('Rimuovi le ombre', A.pref.ombre, (v) => s('ombre', v)), interruttore('Rimuovi le dita', A.pref.dita, (v) => s('dita', v)),
      h('button.riga', {onclick: () => azioni('Filtro per le nuove scansioni', A.FILTRI.map((t, i) => ({t, ic: i === A.pref.filtro ? 'check' : 'drop', f: () => { s('filtro', i); filtro.textContent = t; }})))}, h('span', 'Filtro predefinito'), filtro)], 'Con lo scatto automatico la pagina viene presa appena è ferma e ben inquadrata. Tutto si può cambiare pagina per pagina.'),
    gruppo('PDF', [h('div.riga', h('span', 'Foglio'), segmenti(['Adatta', 'A4', 'Lettera'], A.pref.foglio, (i) => s('foglio', i))), h('div.riga', h('span', 'Qualità'), segmenti(['Alta', 'Media', 'Leggera'], A.pref.qualita, (i) => s('qualita', i)))]),
    gruppo('Archivio', [h('div.riga', h('span', 'Documenti'), h('em', String(A.documenti.length))), h('div.riga', h('span', 'Spazio utilizzato'), spazio)], guscio ? 'Tutti i documenti restano solo su questo iPhone. Se elimini l’app si cancellano: condividi prima quelli che ti servono.' : 'Tutti i documenti restano solo su questo iPhone. Se usi Foglio dentro Safari senza aggiungerlo alla Home, Safari può cancellarli dopo 7 giorni che non lo apri.'),
    gruppo('Cosa non c’è su iPhone', [h('p.testoRiga', 'Riconoscimento del testo, nome proposto in automatico, importazione di PDF, blocco con Face ID e scanner di Google ci sono solo nell’app Android. Per copiare il testo salva la pagina in Foto e tieni premuto sulle parole.')]),
    h('p.nota.centro', 'Foglio 1.2 · Nessuna pubblicità, nessun account.', h('br'), 'Tutto il lavoro avviene sul telefono.')));
  vai({el});
}
