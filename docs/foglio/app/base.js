// Mattoni dell'interfaccia: elementi, icone, navigazione, fogli dal basso, avvisi.
export const guscio = window.guscio || null;
export const $ = (s, e = document) => e.querySelector(s);

const ICONE = {
  back: ['M15,4.5 L7.5,12 L15,19.5', '', 1],
  chevron: ['M9.5,5.5 L16,12 L9.5,18.5', '', 0],
  plus: ['M12,4.5 V19.5 M4.5,12 H19.5', '', 1],
  close: ['M6,6 L18,18 M18,6 L6,18', '', 1],
  check: ['M5,12.5 L10,17.5 L19,6.5', '', 1],
  camera: ['M4.5,7.5 H7.6 L9.2,5 H14.8 L16.4,7.5 H19.5 a2,2 0 0 1 2,2 V17.5 a2,2 0 0 1 -2,2 H4.5 a2,2 0 0 1 -2,-2 V9.5 a2,2 0 0 1 2,-2 Z M12,9.6 a3.6,3.6 0 1 0 0.01,0 Z', '', 0],
  photo: ['M5.5,4.5 H18.5 a2.5,2.5 0 0 1 2.5,2.5 V17 a2.5,2.5 0 0 1 -2.5,2.5 H5.5 a2.5,2.5 0 0 1 -2.5,-2.5 V7 a2.5,2.5 0 0 1 2.5,-2.5 Z M3.3,16.5 L8.6,11.4 L13.4,16 L15.9,13.6 L20.8,18.2', 'M15.8,7.3 a1.7,1.7 0 1 0 0.01,0 Z', 0],
  share: ['M8.5,9.5 H7.2 a2.2,2.2 0 0 0 -2.2,2.2 V18.8 a2.2,2.2 0 0 0 2.2,2.2 H16.8 a2.2,2.2 0 0 0 2.2,-2.2 V11.7 a2.2,2.2 0 0 0 -2.2,-2.2 H15.5 M12,14.5 V2.8 M8.6,6.1 L12,2.8 L15.4,6.1', '', 0],
  download: ['M8.5,9.5 H7.2 a2.2,2.2 0 0 0 -2.2,2.2 V18.8 a2.2,2.2 0 0 0 2.2,2.2 H16.8 a2.2,2.2 0 0 0 2.2,-2.2 V11.7 a2.2,2.2 0 0 0 -2.2,-2.2 H15.5 M12,2.8 V14.2 M8.6,10.9 L12,14.2 L15.4,10.9', '', 0],
  trash: ['M3.8,6.5 H20.2 M9.3,6.5 V4.8 a1.3,1.3 0 0 1 1.3,-1.3 h2.8 a1.3,1.3 0 0 1 1.3,1.3 V6.5 M5.9,6.5 L6.9,19.1 a1.9,1.9 0 0 0 1.9,1.7 h6.4 a1.9,1.9 0 0 0 1.9,-1.7 L18.1,6.5 M10,10.3 V17 M14,10.3 V17', '', 0],
  signature: ['M3.5,15.5 C5.2,10.5 7,7 8.4,8.3 C9.8,9.6 6.2,16.6 8.3,16.8 C9.9,17 11,12.7 12.6,13.3 C14,13.8 12.9,16.4 14.4,16.4 C15.6,16.4 16.4,14.6 17.6,14.6 C18.4,14.6 18.7,15.6 20.5,15.6 M3,20.3 H21', '', 0],
  crop: ['M6,2.5 V15.5 a2,2 0 0 0 2,2 H21.5 M2.5,6 H16 a2,2 0 0 1 2,2 V21.5', '', 0],
  rotate: ['M6.5,10.5 H13.5 a2,2 0 0 1 2,2 V19 a2,2 0 0 1 -2,2 H6.5 a2,2 0 0 1 -2,-2 V12.5 a2,2 0 0 1 2,-2 Z M10.5,5 H14 a6,6 0 0 1 6,6 V12.5 M12.8,2.4 L10.2,5 L12.8,7.6', '', 0],
  more: ['M12,3 a9,9 0 1 0 0.01,0 Z', 'M7,12 a1.25,1.25 0 1 0 2.5,0 a1.25,1.25 0 1 0 -2.5,0 Z M10.75,12 a1.25,1.25 0 1 0 2.5,0 a1.25,1.25 0 1 0 -2.5,0 Z M14.5,12 a1.25,1.25 0 1 0 2.5,0 a1.25,1.25 0 1 0 -2.5,0 Z', 0],
  flash: ['M13.2,2.5 L5.6,13.4 H11.5 L10.6,21.5 L18.4,10.3 H12.5 Z', '', 0],
  flash_off: ['M13.2,2.5 L5.6,13.4 H11.5 L10.6,21.5 L18.4,10.3 H12.5 Z M4,4 L20,20', '', 0],
  regola: ['M4,7.5 H12.5 M18,7.5 H20 M4,16.5 H6 M11.5,16.5 H20 M15.2,5 a2.5,2.5 0 1 0 0.01,0 Z M8.7,14 a2.5,2.5 0 1 0 0.01,0 Z', '', 0],
  search: ['M10.5,4 a6.5,6.5 0 1 0 0.01,0 Z M15.3,15.3 L20.5,20.5', '', 1],
  doc: ['M14,2.8 H7 a2,2 0 0 0 -2,2 V19.2 a2,2 0 0 0 2,2 H17 a2,2 0 0 0 2,-2 V7.8 Z M14,2.8 V6.8 a1,1 0 0 0 1,1 H19', '', 0],
  pencil: ['M4,20 L5,15.6 L15.4,5.2 a2.1,2.1 0 0 1 3,0 L18.8,5.6 a2.1,2.1 0 0 1 0,3 L8.4,19 Z M13.5,7.1 L16.9,10.5', '', 0],
  copy: ['M10.5,8.5 H18 a2,2 0 0 1 2,2 V18 a2,2 0 0 1 -2,2 H10.5 a2,2 0 0 1 -2,-2 V10.5 a2,2 0 0 1 2,-2 Z M15.5,8.5 V6 a2,2 0 0 0 -2,-2 H6 a2,2 0 0 0 -2,2 V13.5 a2,2 0 0 0 2,2 H8.5', '', 0],
  sort: ['M7.5,4 V20 M4,7.5 L7.5,4 L11,7.5 M16.5,20 V4 M13,16.5 L16.5,20 L20,16.5', '', 0],
  drop: ['M12,3 C12,3 5.5,10.2 5.5,14.5 a6.5,6.5 0 0 0 13,0 C18.5,10.2 12,3 12,3 Z', '', 0],
  idcard: ['M5,5 H19 a2.5,2.5 0 0 1 2.5,2.5 V16.5 a2.5,2.5 0 0 1 -2.5,2.5 H5 a2.5,2.5 0 0 1 -2.5,-2.5 V7.5 a2.5,2.5 0 0 1 2.5,-2.5 Z M8.6,8.8 a2,2 0 1 0 0.01,0 Z M5.6,16 a3,3 0 0 1 6,0 M14,10 H18.5 M14,13.5 H18.5', '', 0],
  merge: ['M5.5,3 V7.5 C5.5,10.5 12,11.5 12,15 V21 M18.5,3 V7.5 C18.5,10.5 12,11.5 12,15 M8.8,17.8 L12,21 L15.2,17.8', '', 0],
  hand: ['M8,13 V5.5 a1.5,1.5 0 0 1 3,0 V11 M11,10 V4 a1.5,1.5 0 0 1 3,0 V11 M14,10.5 V5.5 a1.5,1.5 0 0 1 3,0 V12 M17,9.5 a1.5,1.5 0 0 1 3,0 V15 a6.5,6.5 0 0 1 -6.5,6.5 H12.6 a6,6 0 0 1 -4.6,-2.2 L4.3,14.6 a1.5,1.5 0 0 1 2.3,-2 L8,14', '', 0],
  check_all: ['M3,9 a2.5,2.5 0 0 1 2.5,-2.5 h13 a2.5,2.5 0 0 1 2.5,2.5 v9.5 a2.5,2.5 0 0 1 -2.5,2.5 h-13 a2.5,2.5 0 0 1 -2.5,-2.5 z M8,13.5 l2.6,2.6 l5.4,-6 M6,3.5 h12', '', 0],
  print: ['M7,9 V4.5 a1.5,1.5 0 0 1 1.5,-1.5 h7 a1.5,1.5 0 0 1 1.5,1.5 V9 M7,17 H5 a2,2 0 0 1 -2,-2 V11 a2,2 0 0 1 2,-2 H19 a2,2 0 0 1 2,2 V15 a2,2 0 0 1 -2,2 H17 M7,14 H17 V19.5 a1.5,1.5 0 0 1 -1.5,1.5 h-7 a1.5,1.5 0 0 1 -1.5,-1.5 Z', 'M17.5,11 a0.9,0.9 0 1 0 0.01,0 Z', 0],
  shadow: ['M5,3.5 H14.5 a1.5,1.5 0 0 1 1.5,1.5 V14.5 a1.5,1.5 0 0 1 -1.5,1.5 H5 a1.5,1.5 0 0 1 -1.5,-1.5 V5 a1.5,1.5 0 0 1 1.5,-1.5 Z M19.5,8 V18.5 a2,2 0 0 1 -2,2 H8', 'M16,7 H18.5 a1.5,1.5 0 0 1 1.5,1.5 V18 a2.5,2.5 0 0 1 -2.5,2.5 H8.5 a1.5,1.5 0 0 1 -1.5,-1.5 V17 H14.5 a1.5,1.5 0 0 0 1.5,-1.5 Z', 0],
  info: ['M12,3 a9,9 0 1 0 0.01,0 Z M12,11 V16.5', 'M10.9,7.8 a1.1,1.1 0 1 0 2.2,0 a1.1,1.1 0 1 0 -2.2,0 Z', 0],
};
export function ic(nome) {
  const [d, pieno, forte] = ICONE[nome];
  return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" stroke-width="${forte ? 2.3 : 1.7}"/>${pieno ? `<path d="${pieno}" class="pieno"/>` : ''}</svg>`;
}

/** h('button.classe', {onclick, ...}, figli…). Le stringhe diventano testo, mai HTML. */
export function h(tag, att, ...figli) {
  const [t, ...cl] = tag.split('.'), e = document.createElement(t || 'div');
  if (cl.length) e.className = cl.join(' ');
  if (att && (att.nodeType || typeof att !== 'object' || Array.isArray(att))) { figli.unshift(att); att = null; }
  for (const [k, v] of Object.entries(att || {})) {
    if (v == null || v === false) continue;
    if (k === 'ic') e.insertAdjacentHTML('afterbegin', ic(v));
    else if (k === 'style') Object.assign(e.style, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list' && k !== 'form') e[k] = v;
    else e.setAttribute(k, v);
  }
  if (t === 'button' && !e.hasAttribute('type')) e.type = 'button';
  for (const f of figli.flat(3)) if (f != null && f !== false) e.append(f);
  return e;
}
export const vibra = (t = 'leggera') => { if (guscio) guscio.vibra(t).catch(() => {}); };
export const MOLLA = 'cubic-bezier(.32,.72,0,1)';
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
/** Finisce comunque poco dopo ms, anche se il telefono sospende le animazioni. */
export const anima = (e, k, ms = 420, o = {}) => Promise.race([e.animate(k, {duration: calmo.matches ? 1 : ms, easing: MOLLA, fill: 'both', ...o}).finished.catch(() => {}), new Promise((ok) => setTimeout(ok, ms + 120))]);

// ---------------------------------------------------------------- navigazione
const pila = [];
export const cima = () => pila[pila.length - 1];
/** schermo: {el, modale, mostra(), nascondi(), chiudi()} */
export async function vai(s) {
  const sotto = cima();
  pila.push(s);
  if (pila.length > 1) history.pushState({n: pila.length - 1}, '');
  $('#app').append(s.el);
  s.mostra?.();
  if (!sotto) return;
  sotto.nascondi?.(); sotto.el.inert = true;
  if (!s.modale) anima(sotto.el, [{transform: 'none', filter: 'none'}, {transform: 'translateX(-28%)', filter: 'brightness(.86)'}]);
  await anima(s.el, [{transform: s.modale ? 'translateY(100%)' : 'translateX(100%)'}, {transform: 'none'}], s.modale ? 480 : 420);
  if (cima() !== sotto && pila.includes(sotto)) sotto.el.style.visibility = 'hidden';
  s.el.getAnimations().forEach((a) => a.cancel());
}
export const indietro = (n = 1) => history.go(-n);
/** Chiude tutto fino alla schermata iniziale. */
export const aCasa = () => { if (pila.length > 1) history.go(1 - pila.length); };
addEventListener('popstate', (e) => {
  chiudiStrati();
  const n = e.state?.n || 0, tolti = pila.splice(n + 1), s = cima(), su = tolti.pop();
  if (!su) return;
  tolti.forEach((x) => { x.chiudi?.(); x.el.remove(); });
  s.el.inert = false; s.el.style.visibility = '';
  s.el.getAnimations().forEach((a) => a.cancel());
  su.chiudi?.(); su.el.inert = true;
  if (e.hasUAVisualTransition) su.el.remove();
  else {
    if (!su.modale) anima(s.el, [{transform: 'translateX(-28%)', filter: 'brightness(.86)'}, {transform: 'none', filter: 'none'}]).then(() => s.el.getAnimations().forEach((a) => a.cancel()));
    anima(su.el, [{transform: 'none'}, {transform: su.modale ? 'translateY(100%)' : 'translateX(100%)'}], 380).then(() => su.el.remove());
  }
  s.mostra?.();
});
history.replaceState({n: 0}, '');

/** Barra in alto con titolo e pulsanti. */
export const barra = ({sinistra, titolo, destra}) => h('header.barra', h('div.lato', sinistra), h('h1', titolo), h('div.lato.fine', destra));
export const tondo = (icona, nome, onclick, cl = '') => h('button.tondo' + cl, {ic: icona, onclick, 'aria-label': nome, title: nome});
export const tornaBtn = (t = 'Indietro') => h('button.link.torna', {ic: 'back', onclick: () => indietro()}, t);

// ---------------------------------------------------------------- strati
const strati = new Set();
export const chiudiStrati = () => { for (const c of [...strati]) c(); };
function strato(el, entra, esci, alVelo) {
  const velo = h('div.velo', {onclick: (e) => { if (e.target === velo && alVelo) chiudi(); }}, el);
  let fatto = false;
  const chiudi = () => {
    if (fatto) return; fatto = true; strati.delete(chiudi);
    velo.style.pointerEvents = 'none'; velo.onChiudi?.();
    anima(velo, [{backgroundColor: 'rgba(0,0,0,.4)'}, {backgroundColor: 'rgba(0,0,0,0)'}], 280);
    anima(el, esci, 280).then(() => velo.remove());
  };
  strati.add(chiudi);
  document.body.append(velo);
  anima(velo, [{backgroundColor: 'rgba(0,0,0,0)'}, {backgroundColor: 'rgba(0,0,0,.4)'}], 300);
  anima(el, entra, 420);
  return {chiudi, velo};
}
/** Foglio dal basso; si chiude anche trascinandolo giù dalla maniglia. */
export function foglio(titolo, ...figli) {
  let r;
  const testa = h('div.testa', h('i'), h('h2', titolo), h('button.link', {onclick: () => r.chiudi()}, 'Chiudi')), el = h('section.foglio', {role: 'dialog', 'aria-label': titolo}, testa, h('div.corpo', figli));
  r = strato(el, [{transform: 'translateY(100%)'}, {transform: 'none'}], [{transform: 'translateY(100%)'}], true);
  let y0 = null, dy = 0;
  testa.onpointerdown = (e) => { if (e.target.closest('button')) return; y0 = e.clientY; dy = 0; testa.setPointerCapture(e.pointerId); el.getAnimations().forEach((a) => a.cancel()); };
  testa.onpointermove = (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); el.style.transform = `translateY(${dy}px)`; };
  testa.onpointerup = testa.onpointercancel = () => { if (y0 == null) return; y0 = null; if (dy > 110) r.chiudi(); else { anima(el, [{transform: `translateY(${dy}px)`}, {transform: 'none'}], 300); el.style.transform = ''; } };
  return {...r, el, corpo: $('.corpo', el)};
}
/** Avviso al centro. Restituisce il valore del pulsante premuto (o il testo scritto), null se annullato. */
export function avviso(titolo, testo, pulsanti = [{t: 'OK', v: true}], campo) {
  return new Promise((ok) => {
    let val = null;
    const inp = campo && h('input.campo', {type: campo.tipo || 'text', value: campo.valore || '', placeholder: campo.segna || '', autocomplete: campo.tipo === 'password' ? 'new-password' : 'off', enterKeyHint: 'done', onkeydown: (e) => { if (e.key === 'Enter') si(pulsanti[pulsanti.length - 1]); }});
    const si = (p) => { val = p.v === undefined ? null : inp && p.v ? inp.value.trim() : p.v; s.chiudi(); };
    const el = h('section.avviso', {role: 'alertdialog', 'aria-label': titolo}, h('h2', titolo), testo && h('p', testo), inp, h('div.pul' + (pulsanti.length > 2 ? '.colonna' : ''), pulsanti.map((p) => h('button' + (p.rosso ? '.rosso' : '') + (p.v ? '.forte' : ''), {onclick: () => si(p)}, p.t))));
    const s = strato(el, [{opacity: 0, transform: 'scale(1.12)'}, {opacity: 1, transform: 'none'}], [{opacity: 0, transform: 'scale(.96)'}]);
    s.velo.classList.add('centro'); s.velo.onChiudi = () => ok(val);
    if (inp) { inp.focus(); inp.select(); }
  });
}
export const conferma = (titolo, testo, si, rosso = true) => avviso(titolo, testo, [{t: 'Annulla'}, {t: si, v: true, rosso}]);
export const chiediTesto = (titolo, testo, valore, si = 'Salva', o = {}) => avviso(titolo, testo, [{t: 'Annulla'}, {t: si, v: true}], {valore, ...o});
/** Elenco di azioni dal basso: [{t, ic, rosso, f}] */
export function azioni(titolo, voci) {
  let s;
  const el = h('section.azioni', h('div.gruppo', titolo && h('p', titolo), voci.filter(Boolean).map((v) => h('button' + (v.rosso ? '.rosso' : ''), {ic: v.ic, onclick: () => { s.chiudi(); v.f(); }}, h('span', v.t)))), h('button.annulla', {onclick: () => s.chiudi()}, 'Annulla'));
  s = strato(el, [{transform: 'translateY(100%)'}, {transform: 'none'}], [{transform: 'translateY(110%)'}], true);
}
let hudT;
export function hud(testo, icona = 'check', ms = 1700) {
  clearTimeout(hudT); $('#hud')?.remove();
  const e = h('div.hud', {id: 'hud', role: 'status'}, icona === 'attesa' ? h('i.gira') : h('span', {ic: icona}), h('b', testo));
  document.body.append(e);
  anima(e, [{opacity: 0, transform: 'translate(-50%,-50%) scale(.85)'}, {opacity: 1, transform: 'translate(-50%,-50%)'}], 300);
  const via = () => anima(e, [{opacity: 1}, {opacity: 0}], 220).then(() => e.remove());
  if (ms) hudT = setTimeout(via, ms);
  return {via, testo: (t) => { $('b', e).textContent = t; }};
}
export const errore = (e) => avviso('Non riuscito', String(e?.message || e));

// ---------------------------------------------------------------- controlli
export function interruttore(nome, val, f, nota) {
  const i = h('input', {type: 'checkbox', checked: val, role: 'switch', onchange: () => { vibra(); f(i.checked); }});
  return h('label.riga', h('span', nome, nota && h('small', nota)), i);
}
export function segmenti(voci, val, f) {
  const b = voci.map((v, i) => h('button', {onclick: () => { metti(i); vibra(); f(i); }}, v)), p = h('i'), el = h('div.segmenti', {role: 'group'}, p, b);
  const metti = (i) => { el.style.setProperty('--n', voci.length); el.style.setProperty('--i', i); b.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); };
  metti(val); el.metti = metti;
  return el;
}
export const gruppo = (titolo, righe, nota) => h('div.sezione', titolo && h('h3', titolo), h('div.gruppo', righe), nota && h('p.nota', nota));
export const riga = (nome, valore, f, cl = '') => h((f ? 'button' : 'div') + '.riga' + cl, {onclick: f}, h('span', nome), valore != null && h('em', valore));

/** File scelti dalla libreria foto o scattati con la fotocamera di iPhone. */
export function scegliFoto({molte = true, scatta = false} = {}) {
  return new Promise((ok) => {
    const i = h('input', {type: 'file', accept: 'image/*', multiple: molte, style: {display: 'none'}});
    if (scatta) i.setAttribute('capture', 'environment');
    i.onchange = () => { ok([...i.files]); i.remove(); };
    i.oncancel = () => { ok([]); i.remove(); };
    document.body.append(i); i.click();
  });
}

// ---------------------------------------------------------------- uscita dei file
export async function condividi(file) {
  if (guscio) return guscio.condividi({file: file.map((f) => ({nome: f.name, dati: f}))});
  if (navigator.canShare?.({files: file})) {
    try { await navigator.share({files: file}); return true; } catch (e) {
      if (e.name === 'AbortError') return false;
      if (e.name !== 'NotAllowedError') throw e;
      // Safari vuole un tocco recente: il file è pronto, se ne chiede un altro
      return new Promise((ok, no) => avviso(file.length > 1 ? 'File pronti' : 'File pronto', file[0].name, [{t: 'Annulla'}, {t: 'Condividi', v: true}]).then((v) => v ? navigator.share({files: file}).then(() => ok(true), (x) => x.name === 'AbortError' ? ok(false) : no(x)) : ok(false)));
    }
  }
  scarica(file); return true;
}
export function scarica(file) {
  for (const f of file) { const a = h('a', {href: URL.createObjectURL(f), download: f.name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
}
/** In File: nell'ipa c'è il selettore di iPhone, in Safari si passa dal pannello Condividi. */
export async function salvaFile(file) {
  if (!guscio) return condividi(file);
  let n = 0;
  for (const f of file) if (await guscio.salva({nome: f.name, dati: f})) n++;
  return n > 0;
}
