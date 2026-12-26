'use strict';
// MailMaker: indirizzi usa e getta, salvati sul dispositivo e riutilizzabili.
// Nessuna libreria e nessun server nostro: il browser parla direttamente con i servizi qui sotto.

const $ = id => document.getElementById(id);
const shell = window.Android; // il guscio dell'app Android (android/Ponte.java); altrove non esiste

/* ───────── Servizi di posta ───────── */

async function api(url, options) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000), ...options });
  if (!r.ok) throw Error('HTTP ' + r.status);
  return r.json();
}

const guerrilla = {
  name: 'Guerrilla Mail',
  keeps: '1 ora',
  domains: ['sharklasers.com', 'grr.la', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'guerrillamail.biz',
    'guerrillamail.de', 'guerrillamail.info', 'guerrillamailblock.com', 'pokemail.net', 'spam4.me'],
  sessions: new Map(),
  ask: params => api('https://api.guerrillamail.com/ajax.php?' + new URLSearchParams(params)),

  // Una sessione vale per un solo nome e scade: se non è più la nostra, la riapriamo sullo stesso indirizzo.
  async call(user, params) {
    for (let i = 0; i < 2; i++) {
      let s = this.sessions.get(user);
      if (!s || Date.now() - s.t > 50 * 60e3) {
        const r = await this.ask({ f: 'set_email_user', email_user: user, lang: 'en' });
        s = { id: r.sid_token, t: Date.now() };
        this.sessions.set(user, s);
      }
      const r = await this.ask({ ...params, sid_token: s.id });
      if (r && !r.error && (!r.email || r.email.split('@')[0].toLowerCase() === user)) return r;
      this.sessions.delete(user);
    }
    throw Error('sessione rifiutata');
  },
  async list(user) {
    // Chiede sempre tutta la posta presente (al più un'ora), così non dipende dalla loro numerazione.
    // La mail numero 1 è il benvenuto automatico: la saltiamo.
    const r = await this.call(user, { f: 'check_email', seq: 1 });
    return (r.list || []).filter(m => +m.mail_id > 1).sort((a, b) => a.mail_id - b.mail_id).map(m => ({
      id: String(m.mail_id), from: entities(m.mail_from), subj: entities(m.mail_subject), date: m.mail_timestamp * 1000, att: +m.att || 0
    }));
  },
  async body(user, id) {
    const r = await this.call(user, { f: 'fetch_email', email_id: id });
    // Le immagini passano da un loro segnaposto: rimettiamo l'indirizzo vero (restano comunque bloccate finché non le chiedi).
    return (r.mail_body || '').replace(/(?:https?:)?(?:\/\/[\w.-]*guerrillamail\.com)?\/res\.php\?r=1&(?:amp;)?n=\w+&(?:amp;)?q=([^"'&)\s]+)/g, (all, q) => {
      try { return decodeURIComponent(q).replace(/"/g, '%22'); } catch { return all; }
    });
  },
  remove(user, id) { return this.call(user, { f: 'del_email', 'email_ids[]': id }); }
};

const maildrop = {
  name: 'Maildrop',
  keeps: '24 ore',
  domains: ['maildrop.cc'],
  async ask(query, variables) {
    const r = await api('https://api.maildrop.cc/graphql', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query, variables })
    });
    if (!r.data) throw Error('risposta non valida');
    return r.data;
  },
  async list(user) {
    const { inbox } = await this.ask('query($m:String!){inbox(mailbox:$m){id headerfrom subject date}}', { m: user });
    return (inbox || []).map(m => ({ id: m.id, from: words(m.headerfrom), subj: words(m.subject), date: Date.parse(m.date), att: 0 }))
      .sort((a, b) => a.date - b.date);
  },
  async body(user, id) {
    const { message } = await this.ask('query($m:String!,$i:String!){message(mailbox:$m,id:$i){html}}', { m: user, i: id });
    if (!message) throw Error('mail non più disponibile');
    return message.html || '';
  },
  remove(user, id) { return this.ask('mutation($m:String!,$i:String!){delete(mailbox:$m,id:$i)}', { m: user, i: id }); }
};

// Non togliere domini da qui: gli indirizzi già salvati smetterebbero di aprirsi.
const SERVICES = [guerrilla, maildrop];
const service = address => SERVICES.find(s => s.domains.includes(address.split('@')[1]));

/* ───────── Testo delle mail ───────── */

// Traduce &amp; e simili in testo semplice (una textarea non interpreta i tag).
function entities(s) {
  const t = document.createElement('textarea');
  t.innerHTML = s ?? '';
  return t.value;
}

// Decodifica gli oggetti con accenti in formato grezzo: =?utf-8?Q?Verifica_l=27identit=C3=A0?=
function words(s) {
  return (s ?? '').replace(/(\?=)\s+(?==\?)/g, '$1').replace(/=\?([\w-]+)\?([bq])\?([^?]*)\?=/gi, (all, charset, kind, data) => {
    try {
      const raw = kind.toLowerCase() === 'b' ? atob(data) : data.replace(/_/g, ' ').replace(/=([\da-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
      return new TextDecoder(charset).decode(Uint8Array.from(raw, c => c.charCodeAt()));
    } catch { return all; }
  });
}

const isHtml = s => /<(!doctype|html|body|div|p|table|br|a|span|pre|h\d|ul|img|font|b|strong)[\s/>]/i.test(s);

// DOMParser non esegue script e non scarica nulla.
function textOf(body) {
  if (!isHtml(body)) return body.replace(/\s+/g, ' ').trim();
  const d = new DOMParser().parseFromString(body.replace(/</g, ' <'), 'text/html');
  d.querySelectorAll('style,script,title').forEach(n => n.remove());
  return d.documentElement.textContent.replace(/[\s\u200b-\u200f\u00ad\u034f\ufeff]+/g, ' ').trim();
}

const person = from => (from.match(/^\s*"?([^"<]*?)"?\s*</)?.[1] || from.replace(/[<>]/g, '')).trim() || 'Mittente sconosciuto';

// Cerca un codice di verifica: 4-8 cifre (anche "123 456") o un codice misto, vicino a una parola che lo annuncia.
function findCode(text) {
  const keys = [...text.matchAll(/\b(?:cod(?:ice|e|igo)|código|otp|pin|passcode|token|verif\w*|conferm\w*|confirm\w*)/gi)].map(k => [k.index, k.index + k[0].length]);
  let best = null, score = 90;
  for (const m of text.matchAll(/(?<![\w@./#=&?%€$£+]|\d[-,]|\d\d |[€$£] )(?:\d{3}[ -]\d{3}|\d(?: \d){3,7}|\d{4,8}|(?=[A-Z]*\d)[A-Z\d]{5,8}|(?=[A-Z]*-?[A-Z]*\d)[A-Z\d]{3,4}-[A-Z\d]{3,4})(?![\w@/%€$£]|[-.,:]\d| \d{3}| ?(?:€|eur|usd))/g)) {
    const code = m[0].replace(/ /g, ''), end = m.index + m[0].length;
    for (const [from, to] of keys) {
      const gap = m.index >= to ? m.index - to : from >= end ? (from - end) * 2 : 0;
      const year = /^(19|20)\d\d$/.test(code) && gap > 12 ? 99 : 0;
      if (gap + year < score) { score = gap + year; best = /^\d{3}-\d{3}$/.test(code) ? code.replace('-', '') : code; }
    }
  }
  return best;
}

/* ───────── Memoria sul dispositivo ───────── */

// Sul sito questa memoria è in comune con le altre pagine dello stesso dominio: il prefisso evita di pestarsi i piedi.
// Da file (PC e Android) resta il nome originale, così chi la usa già ritrova tutto.
const KEY = location.protocol === 'file:' ? '' : 'mailmaker.';

// Indirizzi in localStorage: [{ a: indirizzo, n: nota, t: creato il }], dal più recente.
const load = () => JSON.parse(localStorage.getItem(KEY + 'addresses') || '[]');
let boxes = load();
const save = () => localStorage.setItem(KEY + 'addresses', JSON.stringify(boxes));

// Mail in IndexedDB. In RAM teniamo solo le intestazioni; i testi restano su disco finché non li apri.
const db = new Promise((ok, no) => {
  const r = indexedDB.open('mailmaker', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('head', { keyPath: 'k' }); r.result.createObjectStore('body'); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
async function disk(mode, work) {
  const t = (await db).transaction(['head', 'body'], mode);
  const r = work(t.objectStore('head'), t.objectStore('body'));
  return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
}
let heads = [];

/* ───────── Indirizzi ───────── */

function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(), 16777619);
  return h >>> 0;
}
const pick = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;

// Nomi pronunciabili ma impossibili da indovinare: 45^5 × 900 combinazioni.
function randomName() {
  let s = '';
  for (let i = 0; i < 5; i++) s += 'bdlmnrstv'[pick(9)] + 'aeiou'[pick(5)];
  return s + (100 + pick(900));
}

const lastDomain = () => localStorage.getItem(KEY + 'domain') || guerrilla.domains[0];

function create(domain) {
  let a;
  do a = randomName() + '@' + domain; while (boxes[0] && inkOf(a) === inkOf(boxes[0].a)); // colore diverso dal precedente
  add(a);
  copy(a, 'Indirizzo creato e copiato');
}

function add(a, note = '') {
  if (boxes.some(b => b.a === a)) return false;
  boxes.unshift({ a, n: note, t: Date.now() });
  save();
  if (shell) { shell.expect(); shell.watch(alerts()); } // probabile posta in arrivo: per un po' conviene controllare spesso
  if (boxes.length === 1) navigator.storage?.persist?.(); // una volta sola: chiede al browser di non cancellare i dati da solo
  return true;
}

// Una riga per indirizzo, con eventuale nota dopo lo spazio: è anche il formato di "Copia l'elenco".
function readLine(line, domain) {
  const [, first, note] = line.trim().match(/^(\S+)\s*(.*)$/) || [];
  if (!first) return null;
  const a = (first.includes('@') ? first : first + '@' + domain).toLowerCase();
  if (!service(a)) return { error: `Posso riaprire solo indirizzi di questi servizi: ${SERVICES.map(s => s.name).join(' e ')}.` };
  if (!/^(?!.*\.\.)[a-z\d]([\w.-]{0,38}[a-z\d])?@/.test(a)) return { error: 'Nel nome usa solo lettere, numeri, punto e trattino.' };
  return { a, note };
}

/* ───────── Controllo della posta ───────── */

// Lavora solo quando l'app è in vista. In secondo piano si ferma, a meno che tu non abbia chiesto gli avvisi.
const asleep = location.hash === '#sfondo'; // pagina invisibile, aperta dal guscio Android solo per un controllo
let timer, busy = false, again = false, turn = 0, fails = 0, touched = Date.now();

async function check(box) {
  const s = service(box.a), user = box.a.split('@')[0];
  const known = heads.filter(m => m.a === box.a);
  for (const m of await s.list(user)) {
    const k = box.a + '/' + m.id;
    if (known.some(x => x.k === k)) continue;
    const body = await s.body(user, m.id), text = textOf(body);
    const head = { ...m, k, a: box.a, code: findCode(m.subj + ' \n ' + text), peek: text.slice(0, 160), seen: 0 };
    if (!boxes.some(b => b.a === box.a)) return; // rimosso nel frattempo
    await disk('readwrite', (h, b) => { b.put(body, k); h.put(head); });
    heads.push(head);
    draw(k);
    if (alerts() && (asleep || document.hidden || !document.hasFocus())) await ring(head).catch(console.warn);
    if (!document.hidden && (box !== current() || view.m)) toast(`Nuova mail da ${person(m.from)}`, 'Apri', () => { go(box.a); openMail(head); });
  }
}

async function tick() {
  clearTimeout(timer);
  if (!boxes.length || asleep || (document.hidden && (shell || !alerts()))) return;
  if (busy) { again = true; return; }
  busy = true;
  const open = current(), others = boxes.filter(b => b !== open);
  // All'apertura fa un giro di tutti gli indirizzi; poi quello aperto e, a turno, uno degli altri.
  const batch = turn > 0 && turn < others.length ? [] : [open];
  if (others.length) batch.push(others[turn++ % others.length]);
  const slow = Date.now() - touched > 5 * 60e3;
  let wait = turn < others.length ? 1e3 : slow ? 60e3 : 10e3;
  for (const box of batch) {
    try {
      await check(box);
      if (box === open) fails = 0;
      say(box, slow ? 'Controllo ogni minuto' : 'Controllo ogni 10 secondi');
    } catch (e) {
      console.warn(box.a, e);
      if (box !== open) continue;
      // Un singolo inciampo di rete si riprova subito, senza allarmare.
      if (++fails < 2 && navigator.onLine) { wait = 3e3; continue; }
      wait = 30e3;
      say(box, navigator.onLine ? `${service(box.a).name} non risponde. Riprovo tra 30 secondi.` : 'Sei offline. Riprendo appena torna la rete.', true);
    }
  }
  $('sync-now').classList.remove('on');
  busy = false;
  if (again) { again = false; return tick(); }
  timer = setTimeout(tick, wait);
}

// Giro in sottofondo chiesto dal guscio Android: tutti gli indirizzi, oppure solo quelli creati o copiati da poco.
async function background(all) {
  await ready;
  if (!boxes.length) shell.watch(false); // niente da controllare: si riparte al prossimo indirizzo
  while (busy) await new Promise(r => setTimeout(r, 300));
  busy = true;
  for (const b of boxes) if (all || Date.now() - Math.max(b.t, b.u || 0) < 10 * 60e3) await check(b).catch(e => console.warn(b.a, e));
  busy = false;
  shell.done();
  if (again) { again = false; tick(); }
}

function say(box, text, bad = false) {
  if (box !== current()) return;
  $('status').textContent = text;
  $('status').classList.toggle('bad', bad);
}

/* ───────── Avvisi ───────── */

// Android: ci pensa il guscio, anche ad app chiusa. PC e sito: funzionano finché MailMaker resta aperta.
// iPhone ferma le pagine in secondo piano, quindi lì il pulsante non compare.
const canAlert = !!shell || navigator.standalone === undefined;
const granted = () => shell ? shell.allowed() : window.Notification?.permission === 'granted';
const alerts = () => canAlert && localStorage.getItem(KEY + 'alerts') === '1' && (!shell || granted());

let onAllowed; // la chiama il guscio quando hai risposto alla richiesta di permesso
async function setAlerts(on) {
  localStorage.setItem(KEY + 'alerts', on ? '1' : '0');
  if (shell) {
    if (on && !granted()) await new Promise(r => { onAllowed = r; shell.ask(); });
    shell.watch(alerts());
    if (on && !granted()) toast('Le notifiche di MailMaker sono bloccate', 'Impostazioni', () => shell.settings());
    else toast(on ? 'Ti avviso io, anche ad app chiusa' : 'Avvisi spenti');
  } else {
    // Chrome ed Edge non danno le notifiche alle pagine aperte da file: inutile chiedere, si passa al suono.
    if (on && window.Notification?.permission === 'default' && location.protocol !== 'file:') await Notification.requestPermission();
    toast(!on ? 'Avvisi spenti' : granted() ? 'Ti avviso io, finché MailMaker resta aperta' : 'Qui le notifiche non sono permesse: ti avviso con un suono');
    if (on && !granted()) ding();
  }
  draw();
}

async function ring(m) {
  if (!granted()) return ding();
  const title = person(m.from), text = (m.code ? `Codice ${spaced(m.code)} · ` : '') + (m.subj || 'Senza oggetto'), image = await picture(m.a);
  if (shell) return shell.show(m.k, title, text, m.code || '', inkOf(m.a), image);
  const options = { body: text, icon: image, tag: m.k, data: m.k };
  const sw = location.protocol !== 'file:' && await navigator.serviceWorker?.getRegistration();
  if (sw) return sw.showNotification(title, options);
  new Notification(title, options).onclick = () => { focus(); openKey(m.k); };
}

// Due note brevi, senza file audio.
function ding() {
  const a = new AudioContext(), v = a.createGain();
  v.connect(a.destination);
  v.gain.setValueAtTime(.15, 0);
  v.gain.exponentialRampToValueAtTime(.001, .6);
  [880, 1175].forEach((f, i) => { const o = a.createOscillator(); o.frequency.value = f; o.connect(v); o.start(i * .14); o.stop(.6); });
  setTimeout(() => a.close(), 900);
}

// Il francobollo dell'indirizzo come immagine: nella notifica si riconosce subito a chi è arrivata la mail.
async function picture(a) {
  const s = stamp(a), i = new Image();
  s.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  s.setAttribute('width', 160);
  s.setAttribute('height', 192);
  await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(s.outerHTML); });
  const c = el('canvas', { width: 192, height: 192 });
  c.getContext('2d').drawImage(i, 16, 0, 160, 192);
  return c.toDataURL();
}

// Apre una mail partendo da una notifica.
async function openKey(k) {
  await ready;
  const m = heads.find(x => x.k === k && !x.del);
  if (m) { go(m.a); openMail(m); }
}

/* ───────── Francobolli ───────── */

const INKS = ['#c93a20', '#2553d4', '#1b7a4b', '#96610a', '#8a2c7a', '#0b7480', '#c2255c', '#2f4a6d'];
const SHAPES = [
  'M0 0h10A10 10 0 0 1 0 10z',                        // quarto di cerchio
  'M0 0A10 10 0 0 1 10 10A10 10 0 0 1 0 0z',          // foglia
  'M0 0h10L0 10z',                                    // triangolo
  'M5 1.4a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 0 1 0-7.2z'  // punto
];

// Sequenza casuale ma ripetibile: lo stesso indirizzo dà sempre lo stesso francobollo.
const random = s => () => {
  s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const inkOf = a => INKS[random(hash(a))() * INKS.length | 0];

// Contorno dentellato: w e h multipli del passo p, r = raggio dei fori.
function perf(w, h, p, r) {
  const arc = (x, y) => `a${r} ${r} 0 0 0 ${x} ${y}`, f = p - 2 * r;
  const side = (n, line, hole) => (line + hole).repeat(n - 1) + line;
  return `M${r} 0` + side(w / p, 'h' + f, arc(2 * r, 0)) + arc(r, r) + side(h / p, 'v' + f, arc(0, 2 * r)) + arc(-r, r)
    + side(w / p, 'h' + -f, arc(-2 * r, 0)) + arc(-r, -r) + side(h / p, 'v' + -f, arc(0, -2 * r)) + arc(r, -r) + 'z';
}
const OUTLINE = perf(50, 60, 5, 1.6);

// Solo numeri calcolati qui finiscono nell'HTML: mai testo arrivato da fuori.
function svg(inner, box, cls) {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 ${box}" class="${cls}" aria-hidden="true">${inner}</svg>`;
  return t.content.firstChild;
}
function stamp(a) {
  const next = random(hash(a)), ink = INKS[next() * INKS.length | 0], kind = next() * 3 | 0;
  let art = '';
  for (let y = 5; y < 55; y += 10) for (let x = 5; x < 25; x += 10) {
    const shape = SHAPES[next() < .14 ? 3 : kind], turns = (next() * 4 | 0) * 90, tone = next() < .36 ? .42 : 1;
    const p = `<path d="${shape}" transform="rotate(${turns} 5 5)" opacity="${tone}"/>`;
    art += `<g transform="translate(${x} ${y})">${p}</g><g transform="matrix(-1 0 0 1 ${50 - x} ${y})">${p}</g>`;
  }
  return svg(`<path d="${OUTLINE}" fill="${ink}"/><g fill="#fff">${art}</g>`, '50 60', 'stamp');
}
// Timbro postale con la data di creazione.
function postmark(time) {
  const d = new Date(time), wave = y => `M56 ${y}q7.5-6 15 0t15 0 15 0 15 0`;
  return svg(`<g fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="28" cy="32" r="25"/><circle cx="28" cy="32" r="19.5" stroke-width="1"/><path d="${[17, 27, 37, 47].map(wave).join('')}"/></g>
    <g fill="currentColor" text-anchor="middle" font-weight="700"><text x="28" y="33" font-size="12">${d.getDate()}.${d.getMonth() + 1}</text><text x="28" y="42" font-size="8.5">${d.getFullYear()}</text></g>`, '120 64', 'postmark');
}

/* ───────── Interfaccia ───────── */

const el = (tag, props, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(k => k != null));
  return n;
};
const clock = t => new Date(t).toLocaleTimeString('it', { hour: '2-digit', minute: '2-digit' });
const when = t => new Date(t).toDateString() === new Date().toDateString() ? clock(t) : new Date(t).toLocaleDateString('it', { day: 'numeric', month: 'short' });

// view = cosa si sta guardando: { a: indirizzo, m: mail }. Sta nella cronologia, così "indietro" funziona.
let view = history.state || {};
const current = () => boxes.find(b => b.a === view.a) || boxes[0];
const unread = a => heads.filter(m => !m.del && !m.seen && (!a || m.a === a)).length;

function go(a, m, replace) {
  if (a === view.a && m === view.m) replace = true;
  view = { a, m, d: (view.d || 0) + (replace ? 0 : 1) }; // d = passi fatti dentro l'app
  history[replace ? 'replaceState' : 'pushState'](view, '');
  draw();
}
const up = () => view.d ? history.back() : go(view.m ? view.a : undefined, undefined, true);
// Tasto Indietro di Android: true se c'era qualcosa da chiudere, altrimenti si esce dall'app.
const back = () => view.d || view.m ? (up(), true) : false;

// Ridisegna un elenco senza far perdere il punto a chi usa la tastiera.
function fill(ul, items) {
  const k = ul.contains(document.activeElement) && document.activeElement.dataset.k;
  ul.replaceChildren(...items);
  if (k) ul.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus();
}

let drawnBox, drawnMail;

function draw(freshKey) {
  const box = current(), mail = view.m && heads.find(m => m.k === view.m && !m.del);
  document.body.dataset.v = !boxes.length ? 'start' : mail ? 'mail' : view.a ? 'inbox' : 'list';
  document.documentElement.style.setProperty('--ink', box ? inkOf(box.a) : '');
  const n = unread(), on = alerts();
  $('bell').hidden = !canAlert;
  $('bell').setAttribute('aria-pressed', on);
  document.title = (n ? `(${n}) ` : '') + 'MailMaker';
  navigator.setAppBadge?.(n).catch(() => {});

  fill($('list'), boxes.map(b => {
    const [user, domain] = b.a.split('@'), count = unread(b.a);
    const row = el('button', { className: 'row inked', onclick: () => { go(b.a); tick(); } }, stamp(b.a),
      el('span', { className: 'names' }, el('b', { textContent: b.n || user }), el('small', { textContent: b.n ? b.a : '@' + domain })),
      count ? el('span', { className: 'count', textContent: count, ariaLabel: count + ' da leggere' }) : null);
    row.style.setProperty('--ink', inkOf(b.a));
    row.dataset.k = b.a;
    if (b === box) row.setAttribute('aria-current', 'true');
    return el('li', {}, row);
  }));
  $('export').hidden = !boxes.length;
  if (!box) { drawnBox = drawnMail = null; return drawStart(); }

  // Testata: si ridisegna solo cambiando indirizzo, per non disturbare chi scrive la nota.
  if (drawnBox !== box.a) {
    drawnBox = box.a;
    const [user, domain] = box.a.split('@');
    $('addr').replaceChildren(el('b', { textContent: user }), el('wbr'), '@' + domain);
    $('post').replaceChildren(stamp(box.a), postmark(box.t));
    $('note').value = box.n;
    $('keep').textContent = `${service(box.a).name} conserva la posta per ${service(box.a).keeps}. Quella già arrivata qui resta sul tuo dispositivo.`;
    say(box, 'Controllo la posta…');
  }

  const mails = heads.filter(m => m.a === box.a && !m.del).sort((x, y) => y.date - x.date);
  fill($('mails'), mails.map(m => {
    const letter = el('button', { className: 'letter', onclick: () => openMail(m) },
      el('span', { className: 'from', textContent: person(m.from) }), el('time', { textContent: when(m.date) }),
      el('span', { className: 'subj', textContent: m.subj || 'Senza oggetto' }), el('span', { className: 'peek', textContent: m.peek }));
    letter.dataset.k = m.k;
    return el('li', { className: (m.seen ? '' : 'new') + (m.k === freshKey ? ' fresh' : '') }, letter, m.code ? codeStamp(m.code) : null);
  }));
  if (!mails.length) $('mails').append(el('li', { className: 'none' }, el('b', { textContent: 'Ancora nessuna mail' }),
    'Usa l’indirizzo dove ti serve: quello che arriva compare qui da solo. Può volerci qualche minuto.'
      + (on ? shell ? ' Appena arriva ti avviso, anche ad app chiusa.' : ' Appena arriva ti avviso, se lasci aperta MailMaker.' : ''),
    canAlert && !on ? el('button', { className: 'btn soft', onclick: () => setAlerts(true) }, svg('<use href="#bell-icon"/>', '24 24', ''), 'Avvisami quando arriva') : null));

  if (mail && drawnMail !== mail.k) drawMail(mail);
  if (!mail && drawnMail) {
    $('paper').replaceChildren(); // libera la memoria della mail chiusa
    $('mails').querySelector(`[data-k="${CSS.escape(drawnMail)}"]`)?.focus(); // e torna dov'eri
    drawnMail = null;
  }
}

function drawStart() {
  if (!$('fan').firstChild) $('fan').append(...['sasso', 'onda', 'seme'].map(stamp));
}

// Il codice di verifica come francobollo da "staccare": un tocco e lo copi.
const spaced = code => /^\d{6}$/.test(code) ? code.slice(0, 3) + ' ' + code.slice(3) : code;
function codeStamp(code) {
  const text = spaced(code);
  const face = el('span', { textContent: text }), w = Math.max(88, Math.ceil((text.length * 11 + 26) / 8) * 8);
  face.style.cssText = `width:${w}px;clip-path:path("${perf(w, 40, 8, 2.4)}")`;
  return el('button', { className: 'code', title: 'Copia il codice', ariaLabel: 'Copia il codice ' + code, onclick: async () => {
    if (!await copy(code, 'Codice copiato')) return;
    face.textContent = 'Copiato';
    setTimeout(() => face.textContent = text, 1400);
  } }, face);
}

function openMail(m) {
  if (!m.seen) { m.seen = 1; disk('readwrite', h => h.put(m)); shell?.seen(m.k); }
  go(m.a, m.k);
}

async function drawMail(m) {
  drawnMail = m.k;
  $('subject').textContent = m.subj || 'Senza oggetto';
  $('subject').focus();
  const name = person(m.from), mail = m.from.match(/<([^>]+)>/)?.[1] || m.from; // l'indirizzo vero si vede sempre: il nome può mentire
  $('meta').textContent = [name, mail !== name && mail, `${new Date(m.date).toLocaleDateString('it', { day: 'numeric', month: 'long' })}, ${clock(m.date)}`].filter(Boolean).join(' · ');
  $('big-code').replaceChildren(...(m.code ? [codeStamp(m.code)] : []));
  $('notice').replaceChildren();
  $('paper').replaceChildren();
  const body = await disk('readonly', (h, b) => b.get(m.k)) ?? '';
  if (drawnMail !== m.k) return; // nel frattempo ne è stata aperta un'altra
  show(body, false);
  if (m.att) $('notice').append(`Questa mail ha ${m.att === 1 ? 'un allegato' : m.att + ' allegati'}: per scaricarli apri la casella su guerrillamail.com. `);
  if (/(?:src|background)\s*=\s*["']?\s*https?:|url\(\s*["']?https?:/i.test(body)) $('notice').append(
    'Immagini bloccate: direbbero al mittente che hai aperto la mail. ',
    el('button', { className: 'link', textContent: 'Mostrale', onclick: () => { show(body, true); $('notice').replaceChildren(); } }));
}

// La mail è isolata: niente script, moduli o richieste di rete. I link si aprono fuori dall'app.
function show(body, images) {
  const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
  const html = isHtml(body) ? body : `<pre>${esc(body).replace(/https?:\/\/[^\s<>]+/g, u => `<a href="${u}">${u}</a>`)}</pre>`;
  const bottom = getComputedStyle(document.documentElement).getPropertyValue('--bottom'); // spazio per la barra del telefono
  const frame = el('iframe', { title: 'Testo della mail', referrerPolicy: 'no-referrer' });
  frame.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; form-action 'none'; style-src 'unsafe-inline'; img-src data:${images ? ' https: http:' : ''}"><meta name="referrer" content="no-referrer"><base target="_blank"><style>:root{color-scheme:light}body{margin:0;padding:20px 20px calc(20px + ${bottom});font:15px/1.6 system-ui,sans-serif;color:#17181b;background:#fff;overflow-wrap:anywhere}img{max-width:100%;height:auto}pre{margin:0;font:inherit;white-space:pre-wrap}</style>${html}`;
  $('paper').replaceChildren(frame);
}

async function copy(text, message) {
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch {
    // Ripiego dove il metodo moderno è vietato. In sola lettura, così il telefono non apre la tastiera.
    const t = el('textarea', { value: text, readOnly: true, style: 'position:fixed;opacity:0' });
    document.body.append(t);
    t.select();
    ok = document.execCommand('copy');
    t.remove();
  }
  toast(ok ? message : 'Il browser non mi lascia copiare: seleziona il testo a mano.');
  return ok;
}

let toastTimer;
function toast(text, label, action) {
  clearTimeout(toastTimer);
  $('toast').replaceChildren(text, ...(label ? [el('button', { className: 'link', textContent: label, onclick: () => { $('toast').classList.remove('on'); action(); } })] : []));
  $('toast').classList.add('on');
  toastTimer = setTimeout(() => $('toast').classList.remove('on'), label ? 7000 : 2200);
}

/* ───────── Comandi ───────── */

const hit = () => { const p = $('post').lastChild; p?.classList.remove('hit'); p?.getBoundingClientRect(); p?.classList.add('hit'); }; // colpo di timbro

$('new').onclick = () => { create(lastDomain()); go(boxes[0].a); hit(); tick(); };
$('copy-addr').onclick = async () => {
  const b = current();
  b.u = Date.now(); // usato adesso
  save();
  shell?.expect();
  if (await copy(b.a, 'Indirizzo copiato')) hit();
};
$('bell').onclick = () => setAlerts(!alerts());
$('sync-now').onclick = () => { $('sync-now').classList.add('on'); tick(); };
$('note').onchange = () => { current().n = $('note').value.trim(); save(); draw(); };
$('note').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
document.querySelectorAll('[data-back]').forEach(b => b.onclick = up);

$('remove').onclick = () => {
  const i = boxes.indexOf(current()), [box] = boxes.splice(i, 1);
  save();
  up();
  // Le sue mail restano su disco fino al prossimo avvio: l'annullamento le ritrova.
  toast('Indirizzo rimosso', 'Annulla', () => { boxes.splice(i, 0, box); save(); go(box.a); });
};

$('del').onclick = () => {
  const m = heads.find(x => x.k === view.m), { k, a, id } = m;
  heads[heads.indexOf(m)] = { k, a, id, del: 1 }; // resta un segnaposto, così non viene riscaricata
  disk('readwrite', (h, b) => { b.delete(k); h.put({ k, a, id, del: 1 }); });
  service(a).remove(a.split('@')[0], id).catch(() => {}); // al più scade da sola
  up();
  toast('Mail eliminata');
};

$('export').onclick = () => copy(boxes.map(b => (b.a + ' ' + b.n).trim()).join('\n'), 'Elenco copiato: incollalo in MailMaker su un altro dispositivo');

// Crea, recupera o incolla un elenco intero.
function submit(text) {
  const domain = $('domain').value, lines = text.split('\n').map(l => readLine(l, domain)).filter(Boolean);
  localStorage.setItem(KEY + 'domain', domain);
  let target;
  if (!lines.length) create(domain);
  else {
    const bad = lines.find(l => l.error);
    if (bad && lines.length === 1) return hint(bad.error, true);
    const good = lines.filter(l => l.a), added = good.filter(l => add(l.a, l.note)).length;
    if (!good.length) return hint(bad.error, true);
    toast(good.length === 1 ? (added ? 'Indirizzo aggiunto' : 'Ce l’hai già: eccolo') : `${added} indirizzi aggiunti`);
    if (good.length === 1) target = good[0].a;
  }
  $('name').value = '';
  $('custom').open = false;
  go(target || boxes[0].a);
  hit();
  options();
  turn = 0;
  tick();
}
$('form').onsubmit = e => { e.preventDefault(); submit($('name').value); };
$('name').onpaste = e => { const t = e.clipboardData.getData('text'); if (/\S\s*\n\s*\S/.test(t)) { e.preventDefault(); submit(t); } };
$('name').oninput = $('domain').onchange = () => options();

function hint(text, bad) { $('hint').textContent = text; $('hint').classList.toggle('bad', !!bad); }
function options() {
  const name = $('name').value.trim(), s = service('@' + $('domain').value);
  $('with').textContent = '@' + lastDomain();
  $('domain').disabled = name.includes('@');
  hint(name && !name.includes('@') && name.length < 12
    ? 'Nome facile da indovinare: chiunque lo scriva può leggerne la posta.'
    : `${s.name} conserva la posta per ${s.keeps}. Se un sito rifiuta l’indirizzo, prova un altro dominio.`);
}
for (const s of SERVICES) $('domain').append(el('optgroup', { label: s.name }, ...s.domains.map(d => el('option', { value: d, textContent: d }))));
$('domain').value = lastDomain();
options();

/* ───────── Avvio ───────── */

onpopstate = e => { view = e.state || {}; draw(); tick(); };
onkeydown = e => { if (e.key === 'Escape' && view.m) up(); };
onpointerdown = () => touched = Date.now();
ononline = tick;
document.onvisibilitychange = () => {
  if (!document.hidden) { touched = Date.now(); turn = 0; shell?.watch(alerts()); draw(); } // il permesso può essere cambiato nelle impostazioni
  tick();
};
onstorage = e => { if (e.key === KEY + 'addresses') { boxes = load(); draw(); } }; // due finestre aperte restano allineate

let installer;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; $('install').hidden = false; });
$('install').onclick = async () => { installer.prompt(); await installer.userChoice; $('install').hidden = true; };
if (location.protocol.startsWith('http') && navigator.serviceWorker) {
  navigator.serviceWorker.register('sw.js');
  navigator.serviceWorker.onmessage = e => openKey(e.data);
}

draw();
const ready = disk('readonly', h => h.getAll()).then(all => {
  heads = all.filter(m => boxes.some(b => b.a === m.a));
  const orphans = all.filter(m => !heads.includes(m)); // mail di indirizzi rimossi
  if (orphans.length) disk('readwrite', (h, b) => orphans.forEach(m => { h.delete(m.k); b.delete(m.k); }));
  draw();
  tick();
}).catch(e => { console.error(e); toast('Questo browser blocca il salvataggio: disattiva la navigazione privata.'); });
if (location.hash.length > 1 && !asleep) { // aperta da una notifica
  openKey(decodeURIComponent(location.hash.slice(1)));
  history.replaceState(history.state, '', '#');
}
