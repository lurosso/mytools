// Componenti dell'interfaccia: stesse forme e stessi tempi della versione Android, fatti con elementi normali della pagina.
import {CAR, ICONS} from './dati.js';
import {it, u8} from './motore.js';

const SVG = 'http://www.w3.org/2000/svg';
const riempi = (e, opz, dentro) => {
  for (const [k, v] of Object.entries(opz ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'testo') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...dentro.flat().filter((x) => x != null && x !== false));
  return e;
};
export const el = (tag, opz, ...dentro) => riempi(document.createElement(tag), opz, dentro);
const svg = (tag, opz, ...dentro) => riempi(document.createElementNS(SVG, tag), opz, dentro);
const icona = (nome, tinta) => svg('svg', {viewBox: '0 0 24 24', class: 'ic' + (tinta ? ' c-' + tinta : ''), 'aria-hidden': 'true'}, svg('path', {d: ICONS[nome]}));
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const limita = (v, a, b) => Math.max(a, Math.min(b, v));

/** Vibrazione breve: c'è solo nell'app installata, Safari non la permette. */
export const vibra = (tipo = 'leggera') => { window.guscio?.vibra(tipo).catch(() => {}); };
export const conta = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;

// ---- righe

/** Riga di elenco: icona o sigla, titolo, valore, sottotitolo, freccia o interruttore. */
export class Riga {
  #valore; #sotto; #testa; #testi;
  constructor({icona: ic, sigla, tinta = 'accent', titolo = '', colore, forte, valore, vTinta, sotto, sTinta, freccia, tocca, leva}) {
    this.t = el('span', {class: 'titolo', testo: titolo});
    this.#testa = el('span', {class: 'testa'}, this.t);
    this.#testi = el('span', {class: 'testi'}, this.#testa);
    const attivo = tocca || leva;
    this.e = el(attivo ? 'button' : 'div', {class: `riga${ic || sigla ? ' con' : ''}${forte ? ' forte' : ''}`, type: attivo && 'button', role: leva && 'switch', 'aria-checked': leva && String(leva.su)},
      sigla ? el('span', {class: `sigla c-${tinta}${sigla.length > 2 ? ' lunga' : ''}`, testo: sigla}) : ic && icona(ic, tinta), this.#testi,
      leva ? el('span', {class: 'leva'}) : freccia && svg('svg', {viewBox: '0 0 7 12', class: 'freccia', 'aria-hidden': 'true'}, svg('path', {d: 'M1 1.4L5.6 6L1 10.6'})));
    if (leva) this.e.addEventListener('click', () => { vibra(); this.leva(!this.su); leva.cambia(this.su); });
    else if (tocca) this.e.addEventListener('click', tocca);
    this.colore(colore).valore(valore, vTinta).sotto(sotto, sTinta);
  }
  get su() { return this.e.getAttribute('aria-checked') === 'true'; }
  leva(su) { this.e.setAttribute('aria-checked', String(su)); return this; }
  titolo(t) { if (this.t.textContent !== t) this.t.textContent = t; return this; }
  colore(c) { this.t.className = 'titolo' + (c ? ' c-' + c : ''); return this; }
  valore(t, tinta) { this.#valore = this.#testo(this.#valore, t, 'valore', tinta, this.#testa); return this; }
  sotto(t, tinta) { this.#sotto = this.#testo(this.#sotto, t, 'sotto-t', tinta, this.#testi); return this; }
  #testo(e, t, classe, tinta, dove) {
    if (!t) { e?.remove(); return null; }
    if (!e) dove.append(e = el('span'));
    if (e.textContent !== t) e.textContent = t;
    const c = classe + (tinta ? ' c-' + tinta : '');
    if (e.className !== c) e.className = c;
    return e;
  }
}

/** Blocco arrotondato di righe. */
export class Gruppo {
  constructor() { this.e = el('div', {class: 'gruppo'}); }
  riga(opz) { const r = new Riga(opz); this.e.append(r.e); return r; }
  svuota() { this.e.replaceChildren(); return this; }
  mostra(si) { this.e.hidden = !si; return this; }
}

// ---- comandi

/** Serve anche a togliere a Safari il gesto indietro quando si parte dal bordo. */
const soloMio = (e) => e.addEventListener('touchstart', (t) => t.preventDefault(), {passive: false});

/**
 * I gesti lunghi (tenere premuto, scorrere) non si possono fare con VoiceOver o con la tastiera: per loro sopra al
 * comando c'è un pulsante invisibile, che il dito e il mouse non possono toccare, da attivare due volte. Il comando
 * visibile ignora qualunque clic, così nessun tocco veloce può passare per una conferma.
 */
function conVoce(comando, testo, conferma) {
  const nome = testo.replace(/^.* per /, 'Conferma per '), b = el('button', {type: 'button', class: 'voce', 'aria-label': nome});
  let armato = 0;
  const disarma = () => { clearTimeout(armato); armato = 0; b.setAttribute('aria-label', nome); comando.classList.remove('armato'); };
  comando.setAttribute('aria-hidden', 'true');
  b.addEventListener('click', () => {
    if (armato) { disarma(); conferma(); return; }
    armato = setTimeout(disarma, 6000);
    b.setAttribute('aria-label', 'Attiva ancora per confermare');
    comando.classList.add('armato');
    annuncia('Attiva ancora per confermare');
  });
  b.addEventListener('focus', () => comando.classList.add('fuoco'));
  b.addEventListener('blur', () => comando.classList.remove('fuoco'));
  return {voce: b, e: el('div', {class: 'doppio'}, comando, b)};
}

export class Bottone {
  #tipo = ''; #occupato = false; #attivo = true; #voce = null;
  constructor(testo, tipo = 'primario', tocca) {
    this.s = document.createTextNode(testo);
    this.b = this.e = el('button', {type: 'button', class: 'btn', onclick: tocca}, this.s);
    this.tipo(tipo);
  }
  testo(t) { if (this.s.data !== t) this.s.data = t; return this; }
  tipo(t) { this.b.classList.remove(this.#tipo || 'x'); this.b.classList.add(this.#tipo = t); return this; }
  mostra(si) { this.e.hidden = !si; return this; }
  attivo(si) {
    this.#attivo = si;
    this.b.disabled = !si || this.#occupato;
    if (this.#voce) this.#voce.disabled = this.b.disabled;
    return this;
  }
  /** Tre punti che respirano: bastano a dire "sto lavorando". */
  occupato(si) {
    if (si === this.#occupato) return this;
    this.#occupato = si;
    this.b.classList.toggle('occupato', si);
    if (si) this.b.append(el('span', {class: 'punti'}, el('i'), el('i'), el('i'))); else this.b.querySelector('.punti')?.remove();
    this.b.setAttribute('aria-busy', String(si));
    return this.attivo(this.#attivo);
  }
  /** Da tenere premuto per poco più di un secondo: si usa solo per scrivere sull'auto. */
  tieni(fatto) {
    const b = this.b;
    let dentro = false, t = 0;
    b.classList.add('tieni');
    b.tabIndex = -1;
    b.append(el('span', {testo: this.s.data}));
    ({voce: this.#voce, e: this.e} = conVoce(b, this.s.data, fatto));
    const lascia = () => { dentro = false; clearTimeout(t); b.classList.remove('giu'); };
    soloMio(b);
    b.addEventListener('pointerdown', (e) => {
      if (b.disabled || dentro) return;
      dentro = true;
      b.setPointerCapture(e.pointerId);
      b.classList.add('giu');
      // Il secondo passaggio lascia arrivare un eventuale dito già alzato mentre la pagina era occupata.
      t = setTimeout(() => { t = setTimeout(() => { if (!dentro) return; lascia(); vibra('forte'); fatto(); }, 40); }, 1100);
    });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      if (dentro && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top - r.height || e.clientY > r.bottom + r.height)) lascia();
    });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, lascia);
    return this;
  }
}

/**
 * Cursore da trascinare fino in fondo: conferma ciò che è rischioso. Un tocco non fa nulla, e finché
 * non si alza il dito in fondo si può ancora tornare indietro.
 */
export class Slitta {
  #voce;
  constructor(testo, fatto) {
    const scritta = el('span', {testo}), scia = el('i'), pomo = el('b', null, svg('svg', {viewBox: '0 0 24 24'}, svg('path', {d: 'M5 6L11 12L5 18M14 6L20 12L14 18'}))), e = this.s = el('div', {class: 'slitta'}, scritta, scia, pomo);
    let pos = 0, da = null, pronto = false;
    const misura = () => { const r = e.getBoundingClientRect(), k = (r.height - 10) * 1.25; return {r, k, corsa: r.width - 10 - k}; };
    const disegna = (torna) => {
      const {k, corsa} = misura();
      e.classList.toggle('torna', !!torna);
      pomo.style.width = k + 'px';
      pomo.style.transform = `translateX(${corsa * pos}px)`;
      scia.style.width = k + corsa * pos + 'px';
      scia.style.opacity = pos ? 1 : 0;
      scritta.style.left = k + 14 + 'px';
      scritta.style.opacity = Math.max(0, 1 - pos * 1.8);
    };
    const conferma = () => { if (!this.libera) return; pos = 1; this.attiva(false); disegna(); vibra('forte'); fatto(); };
    ({voce: this.#voce, e: this.e} = conVoce(e, testo, conferma));
    new ResizeObserver(() => { if (!da) disegna(); }).observe(e);
    soloMio(e);
    e.addEventListener('pointerdown', (p) => {
      if (!this.libera || da) return;
      const {r, k, corsa} = misura(), qui = p.clientX - r.left - 5 - corsa * pos;
      if (qui < -14 || qui > k + 14) {
        // Chi tocca invece di trascinare vede il cursore muoversi: capisce cosa fare.
        if (!calmo()) { pos = 0.09; disegna(true); setTimeout(() => { if (!da && this.libera) { pos = 0; disegna(true); } }, 170); }
        return;
      }
      // Conta solo quanto si sposta il dito: se la pagina sta ancora scivolando in posizione, il cursore non avanza da solo.
      da = {x: p.clientX, pos, corsa};
      e.setPointerCapture(p.pointerId);
    });
    e.addEventListener('pointermove', (p) => {
      if (!da) return;
      pos = limita(da.pos + (p.clientX - da.x) / da.corsa, 0, 1);
      if (pos >= 0.96 !== pronto) { pronto = !pronto; vibra(); }
      disegna();
    });
    const lascia = (vale) => {
      if (!da) return;
      const si = vale && pronto;
      da = null;
      pronto = false;
      if (si) conferma(); else { pos = 0; disegna(true); }
    };
    e.addEventListener('pointerup', () => lascia(true));
    e.addEventListener('pointercancel', () => lascia(false));
  }
  libera = true;
  attiva(si) { this.libera = si; this.#voce.disabled = !si; this.s.classList.toggle('spenta', !si); return this; }
}

/** Selettore a segmenti: la pastiglia scorre sotto la voce scelta. */
export class Segmenti {
  constructor(nomi, scelto, cambia) {
    this.b = nomi.map((n, i) => el('button', {type: 'button', role: 'radio', testo: n, onclick: () => { if (i !== this.i) { vibra(); this.scegli(i); cambia(i); } }}));
    this.e = el('div', {class: 'seg', role: 'radiogroup', style: `--n:${nomi.length}`}, this.b);
    this.scegli(scelto);
  }
  scegli(i) { this.i = i; this.e.style.setProperty('--i', i); this.b.forEach((b, k) => b.setAttribute('aria-checked', String(k === i))); }
  nome(i, t) { if (this.b[i].textContent !== t) this.b[i].textContent = t; }
  mostra(si) { this.e.hidden = !si; }
}

let campi = 0;
/** Campo di testo con la sua etichetta. */
export function campo({nome, valore = '', esempio, esa, numero, righe}) {
  const id = 'c' + ++campi;
  const e = el(righe ? 'textarea' : 'input', {id, class: 'campo', type: !righe && 'text', rows: righe, placeholder: esempio, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done',
    autocapitalize: esa ? 'characters' : numero ? 'off' : 'sentences', inputmode: numero});
  e.value = valore;
  if (!righe) e.addEventListener('keydown', (k) => { if (k.key === 'Enter') e.blur(); });
  // Il tastierino italiano ha la virgola al posto del punto.
  if (numero === 'decimal') e.addEventListener('input', () => { if (e.value.includes(',')) e.value = e.value.replace(/,/g, '.'); });
  return [el('label', {class: 'etichetta', for: id, testo: nome}), e];
}

// ---- pagine

/** Pagina con titolo grande che, scorrendo, si riduce nella barra in alto. */
export class Pagina {
  constructor(titolo, principale) {
    this.titolo = el('h1', {testo: titolo, tabindex: '-1'});
    this.corpo = el('div', {class: 'corpo'}, this.titolo);
    this.piccolo = el('span', {class: 'piccolo', testo: titolo, 'aria-hidden': 'true'});
    this.azioni = el('div', {class: 'azioni'});
    this.scorri = el('div', {class: 'scorri'}, this.corpo);
    this.fondo = el('div', {class: 'fondo', hidden: true});
    const barra = el('header', {class: 'barra'}, !principale && el('button', {type: 'button', 'aria-label': 'Indietro', onclick: () => nav.indietro()}, icona('BACK')), this.piccolo, this.azioni);
    this.e = el('section', {class: 'pagina' + (principale ? ' principale' : '')}, barra, this.scorri, this.fondo);
    this.scorri.addEventListener('scroll', () => {
      const y = this.scorri.scrollTop, bordo = this.titolo.offsetHeight + 8;
      this.piccolo.style.opacity = limita((y - bordo * 0.55) / (bordo * 0.4), 0, 1);
      barra.style.setProperty('--v', limita(y / 12, 0, 1));
    }, {passive: true});
  }
  nome(t) { if (this.titolo.textContent !== t) this.titolo.textContent = this.piccolo.textContent = t; }
  azione(ic, nome, fn) { this.azioni.append(el('button', {type: 'button', 'aria-label': nome, title: nome, onclick: fn}, icona(ic))); }
  /** Toglie tutto tranne il titolo. */
  svuota() { this.corpo.replaceChildren(this.titolo); }
  aggiungi(...e) { this.corpo.append(...e.map((x) => x.e ?? x)); return e[0]; }
  gruppo() { return this.aggiungi(new Gruppo()); }
  bottone(t, tipo, fn) { return this.aggiungi(new Bottone(t, tipo, fn)); }
  testa(t) { return this.aggiungi(el('h2', {testo: t})); }
  capo(t) { return this.aggiungi(el('p', {class: 'capo', testo: t})); }
  nota(t) { return this.aggiungi(el('p', {class: 'nota', testo: t})); }
  /** Area fissa in basso per l'azione principale. */
  basso(...e) { this.fondo.replaceChildren(...e.map((x) => x.e)); this.fondo.hidden = !e.length; this.e.classList.toggle('con-fondo', !!e.length); }
  inCima() { this.scorri.scrollTo({top: 0, behavior: calmo() ? 'auto' : 'smooth'}); }
}

/** Una schermata nella pila. */
export class Schermata {
  constructor(titolo, principale) { this.p = new Pagina(titolo, principale); }
  /** In primo piano. */
  mostra() {}
  /** Coperta o tolta. */
  nascondi() {}
  /** Falso per impedire di uscire, per esempio durante una scrittura. */
  puoUscire() { return true; }
  /** È cambiato lo stato della sessione. */
  cambia() {}
}

/** Pannello dal basso per scelte brevi e inserimenti. Si chiude trascinandolo giù. */
export class Foglio {
  #chiuso = null; #primo = null; #via = false;
  constructor(titolo) {
    const id = 'f' + ++campi;
    this.telo = el('div', {class: 'telo', onclick: () => this.chiudi()});
    this.dentro = el('div', {class: 'dentro'}, el('h2', {id, testo: titolo, tabindex: '-1'}));
    this.e = el('div', {class: 'foglio', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id}, el('div', {class: 'presa'}), this.dentro);
    this.#trascina();
  }
  testo(t) { if (t) this.dentro.append(el('p', {testo: t})); return this; }
  suggerimento(t) { this.dentro.append(el('p', {class: 'suggerimento', testo: t})); return this; }
  campo(opz) { const [l, c] = campo(opz); this.dentro.append(l, c); this.#primo ??= c; return c; }
  gruppo() { const g = new Gruppo(); this.dentro.append(g.e); return g; }
  /** Pulsante che chiude il pannello e poi agisce. */
  bottone(t, tipo, fn) { this.dentro.append(new Bottone(t, tipo, () => { this.chiudi(); fn?.(); }).e); return this; }
  slitta(t, fn) { this.dentro.append(new Slitta(t, () => { this.chiudi(); fn(); }).e); return this; }
  alChiudere(fn) { this.#chiuso = fn; return this; }
  mostra() {
    this.da = document.activeElement;
    nav.app.append(this.telo, this.e);
    nav.fogli.push(this);
    this.e.getBoundingClientRect();
    this.e.classList.add('su');
    this.telo.classList.add('su');
    (this.#primo ?? this.dentro.firstChild).focus({preventScroll: true});
    return this;
  }
  chiudi() {
    if (this.#via) return;
    this.#via = true;
    if (this.e.contains(document.activeElement)) document.activeElement.blur();
    nav.fogli.splice(nav.fogli.indexOf(this), 1);
    this.e.style.transform = '';
    this.telo.style.opacity = '';
    this.e.classList.add('chiude');
    this.e.classList.remove('su');
    this.telo.classList.remove('su');
    setTimeout(() => { this.e.remove(); this.telo.remove(); }, 260);
    if (this.da?.isConnected) this.da.focus({preventScroll: true});
    this.#chiuso?.();
  }
  /** Il pannello segue il dito verso il basso; un colpo rapido basta a chiuderlo. */
  #trascina() {
    const p = this.e;
    let y0 = 0, x0 = 0, giu = false, ultimo = null, v = 0;
    p.addEventListener('touchstart', (e) => { const t = e.touches[0]; y0 = t.clientY; x0 = t.clientX; giu = false; ultimo = null; v = 0; }, {passive: true});
    p.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      let dy = t.clientY - y0;
      if (!giu) {
        if (dy < 8 || dy < Math.abs(t.clientX - x0) || this.dentro.scrollTop > 0 || e.target.closest('.slitta, .tieni')) return;
        giu = true;
        y0 = t.clientY;
        dy = 0;
        p.classList.add('fermo');
        this.telo.classList.add('fermo');
      }
      if (e.cancelable) e.preventDefault();
      if (ultimo) v = (t.clientY - ultimo.y) / Math.max(1, e.timeStamp - ultimo.t);
      ultimo = {y: t.clientY, t: e.timeStamp};
      dy = Math.max(0, dy);
      p.style.transform = `translateY(${dy}px)`;
      this.telo.style.opacity = `calc(var(--veil) * ${1 - Math.min(1, dy / p.offsetHeight)})`;
    }, {passive: false});
    const fine = (vale) => {
      if (!giu) return;
      giu = false;
      const dy = ultimo ? ultimo.y - y0 : 0;
      p.classList.remove('fermo');
      this.telo.classList.remove('fermo');
      if (vale && (v > 0.7 || dy > p.offsetHeight * 0.4)) this.chiudi(); else { p.style.transform = ''; this.telo.style.opacity = ''; }
    };
    p.addEventListener('touchend', () => fine(true));
    p.addEventListener('touchcancel', () => fine(false));
  }
}

// ---- navigazione

/** Safari ha il suo gesto indietro, legato alla cronologia; nell'app installata lo facciamo noi. */
const STORIA = !window.guscio;

export const nav = {
  app: null, radici: [], pila: [], fogli: [], scheda: 0,
  coda: Promise.resolve(), attesa: null,

  avvia(app, schede) {
    this.app = app;
    this.voce = el('p', {role: 'status', style: 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'});
    this.pagine = el('div', {class: 'pagine'});
    this.barra = el('nav', {class: 'schede', 'aria-label': 'Sezioni'}, schede.map(({nome, icona: ic}, i) => el('button', {type: 'button', onclick: () => { vibra(); this.scegli(i); }}, icona(ic), nome)));
    this.fondo = el('div', {class: 'strato radice'}, this.pagine, this.barra);
    app.append(this.fondo, this.voce);
    this.crea = schede.map((s) => s.crea);
    if (STORIA) {
      history.replaceState({n: 0}, '');
      addEventListener('popstate', () => this.dalSistema());
    } else this.bordo();
    this.segna();
    this.cima().mostra();
  },
  radice(i) {
    if (!this.radici[i]) { this.radici[i] = this.crea[i](); this.pagine.append(this.radici[i].p.e); }
    return this.radici[i];
  },
  cima() { return this.pila[this.pila.length - 1] ?? this.radice(this.scheda); },
  segna() {
    this.radice(this.scheda);
    this.radici.forEach((r, i) => r?.p.e.classList.toggle('via', i !== this.scheda));
    [...this.barra.children].forEach((b, i) => (i === this.scheda ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  },
  /** Le chiamate alla cronologia del browser vanno in fila: tornare indietro non è immediato. */
  avanza(n) { if (STORIA) this.coda = this.coda.then(() => history.pushState({n}, '')); },
  torna(n) {
    if (STORIA && n) this.coda = this.coda.then(() => new Promise((ok) => {
      this.attesa = ok;
      history.go(-n);
      setTimeout(() => { if (this.attesa === ok) this.attesa = null; ok(); }, 700);
    }));
  },
  dalSistema() {
    if (this.attesa) { const f = this.attesa; this.attesa = null; f(); return; }
    if (this.fogli.length || this.pila.length && !this.cima().puoUscire()) {
      this.fogli[this.fogli.length - 1]?.chiudi();
      history.pushState({n: this.pila.length}, '');
      return;
    }
    // La pagina l'ha già spostata il gesto di Safari: qui niente animazione.
    if (this.pila.length > (history.state?.n ?? 0)) this.togli(false);
  },

  strato(k) { return k < 0 ? this.fondo : this.pila[k].strato; },
  vai(s) { this.apri(s); this.avanza(this.pila.length); },
  apri(s) {
    const prima = this.cima(), sotto = this.strato(this.pila.length - 1);
    s.da = document.activeElement;
    s.strato = el('div', {class: 'strato fuori'}, s.p.e);
    this.app.insertBefore(s.strato, this.voce);
    this.pila.push(s);
    prima.nascondi();
    s.strato.getBoundingClientRect();
    s.strato.classList.remove('fuori');
    sotto.classList.add('sotto');
    setTimeout(() => { if (sotto.classList.contains('sotto')) sotto.classList.add('via'); }, 340);
    s.p.titolo.focus({preventScroll: true});
    s.mostra();
  },
  indietro() {
    if (this.fogli.length) { this.fogli[this.fogli.length - 1].chiudi(); return; }
    if (!this.pila.length || !this.cima().puoUscire()) return;
    this.togli(true);
    this.torna(1);
  },
  togli(anima) {
    const s = this.pila.pop(), sotto = this.strato(this.pila.length - 1), via = s.strato;
    s.nascondi();
    sotto.classList.remove('via');
    if (anima) {
      via.style.transform = sotto.style.transform = sotto.style.opacity = '';
      via.classList.remove('fermo');
      sotto.classList.remove('fermo');
      via.classList.add('esce');
      sotto.classList.add('esce');
      via.getBoundingClientRect();
      via.classList.add('fuori');
      sotto.classList.remove('sotto');
      setTimeout(() => { via.remove(); sotto.classList.remove('esce'); }, 280);
    } else {
      sotto.classList.add('fermo');
      sotto.classList.remove('sotto');
      via.remove();
      sotto.getBoundingClientRect();
      sotto.classList.remove('fermo');
    }
    if (s.da?.isConnected) s.da.focus({preventScroll: true});
    this.cima().mostra();
  },
  /** Cambia la schermata in cima senza aggiungere un passo indietro. */
  sostituisci(s) {
    const via = this.pila.pop();
    via.nascondi();
    const prima = this.strato(this.pila.length - 1);
    this.apri(s);
    prima.classList.add('sotto', 'via');
    setTimeout(() => via.strato.remove(), 340);
  },
  scegli(i) {
    if (i === this.scheda && !this.pila.length) { this.cima().p.inCima(); return; }
    for (const f of [...this.fogli]) f.chiudi();
    const n = this.pila.length;
    this.cima().nascondi();
    for (const s of this.pila.splice(0)) s.strato.remove();
    this.fondo.classList.add('fermo');
    this.fondo.classList.remove('sotto', 'via', 'esce');
    this.scheda = i;
    this.segna();
    this.fondo.getBoundingClientRect();
    this.fondo.classList.remove('fermo');
    this.torna(n);
    this.cima().mostra();
  },
  /** Gesto indietro dal bordo sinistro: la pagina segue il dito e quella sotto si intravede. */
  bordo() {
    let x0 = 0, y0 = 0, stato = 0, ultimo = null, v = 0;
    const app = this.app;
    app.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      stato = e.touches.length === 1 && t.clientX < 24 && this.pila.length && !this.fogli.length && !e.target.closest('.slitta, .tieni') && this.cima().puoUscire() ? 1 : 0;
      x0 = t.clientX; y0 = t.clientY; ultimo = null; v = 0;
    }, {passive: true});
    app.addEventListener('touchmove', (e) => {
      if (!stato) return;
      const t = e.touches[0], dx = t.clientX - x0, su = this.strato(this.pila.length - 1), sotto = this.strato(this.pila.length - 2), w = app.clientWidth;
      if (stato === 1) {
        if (Math.abs(t.clientY - y0) > 12 && dx < 12) { stato = 0; return; }
        if (dx < 10) return;
        stato = 2;
        sotto.classList.remove('via');
        su.classList.add('fermo');
        sotto.classList.add('fermo');
      }
      if (e.cancelable) e.preventDefault();
      if (ultimo) v = (t.clientX - ultimo.x) / Math.max(1, e.timeStamp - ultimo.t);
      ultimo = {x: t.clientX, t: e.timeStamp};
      const f = limita(dx / w, 0, 1);
      su.style.transform = `translateX(${f * 100}%)`;
      sotto.style.transform = `translateX(${-28 * (1 - f)}%)`;
      sotto.style.opacity = 0.5 + f / 2;
    }, {passive: false});
    const fine = (vale) => {
      if (stato !== 2) { stato = 0; return; }
      stato = 0;
      const f = ultimo ? (ultimo.x - x0) / app.clientWidth : 0, su = this.strato(this.pila.length - 1), sotto = this.strato(this.pila.length - 2);
      if (vale && (f > 0.45 || v > 0.4)) { vibra(); this.togli(true); return; }
      for (const s of [su, sotto]) { s.classList.remove('fermo'); s.style.transform = ''; s.style.opacity = ''; }
      setTimeout(() => { if (this.pila.length && sotto.classList.contains('sotto')) sotto.classList.add('via'); }, 340);
    };
    app.addEventListener('touchend', () => fine(true));
    app.addEventListener('touchcancel', () => fine(false));
  },
  cambia() { for (const s of [...this.radici, ...this.pila]) s?.cambia(); },
};

/** Letto da VoiceOver senza comparire a schermo. */
export function annuncia(t) { nav.voce.textContent = ''; setTimeout(() => { nav.voce.textContent = t; }, 50); }

let ultimoAvviso = null;
export function avviso(t) {
  if (!t) return;
  ultimoAvviso?.remove();
  const e = ultimoAvviso = el('div', {class: 'avviso', testo: t});
  nav.app.append(e);
  e.getBoundingClientRect();
  e.classList.add('su');
  annuncia(t);
  setTimeout(() => { e.classList.remove('su'); setTimeout(() => e.remove(), 220); }, 2600 + t.length * 30);
}

export async function copia(t) {
  try { await navigator.clipboard.writeText(t); avviso('Copiato'); } catch { avviso('Non riesco a copiare: Safari non lo permette in questo momento'); }
}

export async function condividi(titolo, testo) {
  try {
    if (window.guscio) await window.guscio.condividi({testo});
    else if (navigator.share) await navigator.share({title: titolo, text: testo});
    else await copia(testo);
  } catch (e) {
    if (e.name !== 'AbortError' && e.codice !== 'annullato') avviso(e.codice ? e.message : 'Condivisione non riuscita');
  }
}

// ---- disegni

let piante = 0;
/**
 * L'auto vista dall'alto con le sue centraline al loro posto. Durante la scansione un raggio la
 * attraversa seguendo l'avanzamento reale; dopo, mostra dove sono i guasti.
 */
export class Pianta {
  #punti = new Map(); #corre = false;
  constructor() {
    const n = ++piante;
    this.raggio = svg('g', {class: 'raggio'}, svg('rect', {x: -17, y: -27, width: 17, height: 54, fill: `url(#r${n})`}), svg('rect', {x: -0.3, y: -27, width: 0.6, height: 54, fill: 'var(--accent)'}));
    this.fascio = svg('g', {'clip-path': `url(#t${n})`}, this.raggio);
    this.sani = svg('g');
    this.guasti = svg('g');
    this.e = svg('svg', {class: 'pianta', viewBox: '-2.2 -27 104 54', role: 'img'},
      svg('defs', null, svg('clipPath', {id: 't' + n}, svg('path', {d: CAR.body})), svg('linearGradient', {id: 'r' + n}, svg('stop', {offset: 0, style: 'stop-color:var(--accent);stop-opacity:0'}), svg('stop', {offset: 1, style: 'stop-color:var(--accent);stop-opacity:.28'}))),
      svg('path', {class: 'p-corpo', d: CAR.body}), svg('path', {class: 'p-vetri', d: CAR.glass}), svg('path', {class: 'p-linee', d: CAR.lines}), svg('path', {class: 'p-bordo', d: CAR.body}), svg('path', {class: 'p-luci', d: CAR.lights}),
      this.fascio, this.sani, this.guasti);
    this.imposta(null, false, 0);
  }
  imposta(centraline, scansione, f) {
    const lista = centraline ?? [];
    this.fascio.style.display = scansione ? '' : 'none';
    // Ogni corsa riparte dal muso di netto; durante la corsa il raggio insegue l'avanzamento senza scatti.
    if (scansione && !this.#corre) { this.raggio.style.transition = 'none'; this.raggio.style.transform = 'translateX(0px)'; this.raggio.getBoundingClientRect(); this.raggio.style.transition = ''; }
    this.#corre = scansione;
    if (scansione) this.raggio.style.transform = `translateX(${f * 99.6}px)`;
    for (const [m, g] of this.#punti) if (!lista.includes(m)) { g.remove(); this.#punti.delete(m); }
    for (const m of lista) {
      const male = m.faults.length > 0, tinta = !male ? '' : m.activeFaults ? 'red' : 'amber';
      let g = this.#punti.get(m);
      if (g && g.tinta === tinta) continue;
      g?.remove();
      g = svg('g', {class: 'punto' + (tinta ? ' c-' + tinta : '')}, male && svg('circle', {class: 'alone', cx: m.x, cy: m.y, r: 2.75}), svg('circle', {cx: m.x, cy: m.y, r: male ? 1.4 : 0.82}));
      g.tinta = tinta;
      this.#punti.set(m, g);
      (male ? this.guasti : this.sani).append(g);
    }
    const n = lista.filter((m) => m.faults.length).length;
    this.e.setAttribute('aria-label', lista.length ? `Pianta dell'auto: ${lista.length} centraline, ${n} con errori` : "Pianta dell'auto");
  }
}

/** Andamento dell'ultimo minuto di un parametro. */
export class Grafico {
  #v = []; #pid = null; #lo = NaN; #hi = NaN;
  constructor() {
    this.e = el('canvas', {role: 'img'});
    new ResizeObserver(() => this.disegna()).observe(this.e);
  }
  pid(p) {
    if (p === this.#pid) return;
    this.#pid = p;
    this.#v = [];
    this.#lo = this.#hi = NaN;
    this.e.setAttribute('aria-label', 'Grafico di ' + p.name);
    this.disegna();
  }
  aggiungi(v) {
    if (Number.isNaN(v)) return;
    this.#v.push({t: performance.now(), v});
    while (this.#v.length > 600) this.#v.shift();
    this.disegna();
  }
  disegna() {
    const c = this.e, p = this.#pid, w = c.clientWidth, h = c.clientHeight, k = devicePixelRatio || 1;
    if (!p || !w) return;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    const g = c.getContext('2d'), stile = getComputedStyle(document.documentElement), tinta = (n) => stile.getPropertyValue(n).trim();
    const fuso = parseFloat(stile.fontSize) * 0.7, basso = h - fuso - 8, alto = fuso + 8, ora = performance.now(), qui = this.#v.filter((x) => ora - x.t <= 60000);
    let a = Math.min(...qui.map((x) => x.v)), b = Math.max(...qui.map((x) => x.v));
    if (!qui.length) { a = p.min; b = p.max; }
    // Scala minima: un valore quasi fermo non deve sembrare agitato.
    const passo = Grafico.tondo(Math.max((b - a) / 3, Math.min(p.max - p.min, 100000) / 40)), da = Math.floor(a / passo) * passo, fino = Math.max(Math.ceil(b / passo) * passo, da + 2 * passo);
    if (Number.isNaN(this.#lo)) { this.#lo = da; this.#hi = fino; }
    const lo = this.#lo += (da - this.#lo) * 0.2, hi = this.#hi += (fino - this.#hi) * 0.2, y = (v) => basso - (v - lo) / (hi - lo) * (basso - alto);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);
    g.font = `${fuso}px ${stile.fontFamily}`;
    g.fillStyle = tinta('--text2');
    g.strokeStyle = tinta('--line');
    g.lineWidth = 0.7;
    for (let v = da; v <= fino + passo / 2; v += passo) {
      const q = y(v);
      if (q < alto - 2 || q > basso + 2) continue;
      g.beginPath(); g.moveTo(0, q); g.lineTo(w, q); g.stroke();
      g.fillText(p.dec && passo < 1 ? it(v, 1) : String(Math.round(v)), 0, q - 4);
    }
    g.fillText('60 s fa', 0, h - 3);
    g.textAlign = 'right';
    g.fillText('adesso', w, h - 3);
    g.textAlign = 'left';
    if (!qui.length) return;
    g.strokeStyle = g.fillStyle = tinta('--accent');
    g.lineWidth = 2.2;
    g.lineJoin = g.lineCap = 'round';
    g.beginPath();
    let x = 0, q = 0;
    qui.forEach((s, i) => { x = w - 5 - (ora - s.t) / 60000 * (w - 5); q = y(s.v); if (i) g.lineTo(x, q); else g.moveTo(x, q); });
    g.stroke();
    g.beginPath(); g.arc(x, q, 4, 0, 7); g.fill();
  }
  /** Passo "tondo" (1, 2, 5) per avere etichette leggibili. */
  static tondo(s) { const e = 10 ** Math.floor(Math.log10(s)), f = s / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; }
}

/** La codifica come griglia di byte: ne tocchi uno per vederne i bit. */
export class Griglia {
  constructor(quanti, scegli) {
    this.b = Array.from({length: quanti}, (_, i) => el('button', {type: 'button', onclick: () => { vibra(); scegli(i); }}, el('small', {testo: i}), document.createTextNode('')));
    this.e = el('div', {class: 'byte'}, this.b);
  }
  imposta(base, ora, scelto) {
    this.b.forEach((b, i) => {
      const v = u8(ora[i]), nuovo = base[i] !== ora[i];
      b.lastChild.data = v;
      b.className = nuovo ? 'cambiato' : '';
      b.setAttribute('aria-pressed', String(i === scelto));
      b.setAttribute('aria-label', `Byte ${i}, valore ${v}${nuovo ? ', modificato' : ''}`);
    });
  }
}
