'use strict';
// MailMaker: indirizzi usa e getta, salvati sul dispositivo e riutilizzabili.
// Nessuna libreria e nessun server nostro: il browser parla direttamente con i servizi qui sotto.

const $ = id => document.getElementById(id);
const shell = window.Android; // il guscio dell'app Android (android/Ponte.java); altrove non esiste
const iphone = !!window.guscio || navigator.standalone !== undefined; // Safari, app sulla schermata Home, oppure .ipa (window.guscio)

/* ───────── Servizi di posta ───────── */

async function request(url, options) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000), ...options });
  if (!r.ok) throw Error('HTTP ' + r.status);
  return r;
}
const api = async (url, options) => (await request(url, options)).json();
const nameOf = address => address.split('@')[0];

// Ogni servizio sa fare tre cose: list (dalla mail più vecchia), body e remove. Nessuno chiede di registrarsi.

const guerrilla = {
  name: 'Guerrilla Mail',
  keeps: '1 ora',
  site: 'guerrillamail.com',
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
      if (r && !r.error && (!r.email || nameOf(r.email).toLowerCase() === user)) return r;
      this.sessions.delete(user);
    }
    throw Error('sessione rifiutata');
  },
  async list(address) {
    // Chiede sempre tutta la posta presente (al più un'ora), così non dipende dalla loro numerazione.
    // La mail numero 1 è il benvenuto automatico: la saltiamo.
    const r = await this.call(nameOf(address), { f: 'check_email', seq: 1 });
    return (r.list || []).filter(m => +m.mail_id > 1).sort((a, b) => a.mail_id - b.mail_id).map(m => ({
      id: String(m.mail_id), from: entities(m.mail_from), subj: entities(m.mail_subject), date: m.mail_timestamp * 1000, att: +m.att || 0
    }));
  },
  async body(address, id) {
    const r = await this.call(nameOf(address), { f: 'fetch_email', email_id: id });
    // Le immagini passano da un loro segnaposto: rimettiamo l'indirizzo vero (restano comunque bloccate finché non le chiedi).
    return (r.mail_body || '').replace(/(?:https?:)?(?:\/\/[\w.-]*guerrillamail\.com)?\/res\.php\?r=1&(?:amp;)?n=\w+&(?:amp;)?q=([^"'&)\s]+)/g, (all, q) => {
      try { return decodeURIComponent(q).replace(/"/g, '%22'); } catch { return all; }
    });
  },
  remove(address, id) { return this.call(nameOf(address), { f: 'del_email', 'email_ids[]': id }); }
};

const maildrop = {
  name: 'Maildrop',
  keeps: '24 ore',
  site: 'maildrop.cc',
  domains: ['maildrop.cc'],
  async ask(query, variables) {
    const r = await api('https://api.maildrop.cc/graphql', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query, variables })
    });
    if (!r.data) throw Error('risposta non valida');
    return r.data;
  },
  async list(address) {
    const { inbox } = await this.ask('query($m:String!){inbox(mailbox:$m){id headerfrom subject date}}', { m: nameOf(address) });
    return (inbox || []).map(m => ({ id: m.id, from: words(m.headerfrom), subj: words(m.subject), date: Date.parse(m.date), att: 0 }))
      .sort((a, b) => a.date - b.date);
  },
  async body(address, id) {
    const { message } = await this.ask('query($m:String!,$i:String!){message(mailbox:$m,id:$i){html}}', { m: nameOf(address), i: id });
    if (!message) throw Error('mail non più disponibile');
    return message.html || '';
  },
  remove(address, id) { return this.ask('mutation($m:String!,$i:String!){delete(mailbox:$m,id:$i)}', { m: nameOf(address), i: id }); }
};

const grabmail = {
  name: 'GrabMail',
  keeps: '30 giorni',
  site: 'grabmail.io',
  domains: ['grabmail.io', 'mixozia.com', 'linqmail.com'],
  gap: 5 * 60e3, // accetta 1000 richieste al giorno: gli indirizzi che non stai guardando si controllano con calma
  ask: (path, params, options) => api(`https://grabmail.io/api/v1/${path}?${new URLSearchParams(params)}`, options),
  async list(address) {
    const { messages } = await this.ask('mailbox', { address });
    return messages.map(m => ({ id: m.id, from: m.from || '', subj: m.subject || '', date: Date.parse(m.date), att: m.attachments || 0 })).reverse();
  },
  async body(address, id) {
    const m = await this.ask('message/' + encodeURIComponent(id), { mailbox: address });
    return m.html || m.text || '';
  },
  remove(address, id) { return this.ask('message/' + encodeURIComponent(id), { mailbox: address }, { method: 'DELETE' }); }
};

const inboxkitten = {
  name: 'InboxKitten',
  keeps: '3 giorni',
  site: 'inboxkitten.com',
  domains: ['inboxkitten.com'],
  url: (path, params) => `https://inboxkitten.com/api/v1/mail/${path}?${new URLSearchParams(params)}`,
  async list(address) {
    const events = await api(this.url('list', { recipient: nameOf(address) }));
    return events.filter(m => m.storage?.key).map(({ storage, timestamp, message: { headers, attachments } }) => ({
      id: storage.region + '/' + storage.key, from: headers.from || '', subj: headers.subject || '', date: timestamp * 1000, att: attachments?.length || 0
    })).reverse();
  },
  async body(address, id) {
    const [region, key] = id.split(/\/(.*)/), r = await request(this.url('getHtml', { region, key }));
    return (await r.text()).replace(/<script>let linkArray[\s\S]*$/, ''); // un loro script in coda, qui inutile
  },
  async remove() {} // non previsto: scade da sola
};

// Non togliere domini da qui: gli indirizzi già salvati smetterebbero di aprirsi.
const SERVICES = [guerrilla, maildrop, grabmail, inboxkitten];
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

// Dominio fisso, se scelto in "Personalizza"; altrimenti si pesca da un mazzo mescolato: uno si ripete solo dopo averli usati tutti.
const fixedDomain = () => localStorage.getItem(KEY + 'fixed') || '';
function nextDomain() {
  if (fixedDomain()) return fixedDomain();
  const all = SERVICES.flatMap(s => s.domains);
  let deck = JSON.parse(localStorage.getItem(KEY + 'deck') || '[]').filter(d => all.includes(d));
  if (!deck.length) {
    deck = [...all];
    for (let i = deck.length - 1; i > 0; i--) { const j = pick(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    if (boxes[0]?.a.endsWith('@' + deck.at(-1))) deck.unshift(deck.pop()); // mai lo stesso due volte di fila
  }
  const domain = deck.pop();
  localStorage.setItem(KEY + 'deck', JSON.stringify(deck));
  return domain;
}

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
  const a = (first.includes('@') ? first : first + '@' + (domain || nextDomain())).toLowerCase();
  if (!service(a)) return { error: `Posso riaprire solo indirizzi di ${SERVICES.map(s => s.name).join(', ')}.` };
  if (!/^(?!.*\.\.)[a-z\d]([\w.-]{0,38}[a-z\d])?@/.test(a)) return { error: 'Nel nome usa solo lettere, numeri, punto e trattino.' };
  return { a, note };
}

/* ───────── Controllo della posta ───────── */

// Lavora solo quando l'app è in vista. In secondo piano si ferma, a meno che tu non abbia chiesto gli avvisi.
const asleep = location.hash === '#sfondo'; // pagina invisibile, aperta dal guscio Android solo per un controllo
const checked = new Map(); // ultimo controllo di ogni indirizzo
let timer, busy = false, again = false, fails = 0, touched = Date.now();

async function check(box) {
  const s = service(box.a);
  checked.set(box.a, Date.now());
  const known = heads.filter(m => m.a === box.a);
  for (const m of await s.list(box.a)) {
    const k = box.a + '/' + m.id;
    if (known.some(x => x.k === k)) continue;
    const body = await s.body(box.a, m.id), text = textOf(body);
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
  // Prima quello aperto, poi uno degli altri: quello che aspetta da più tempo.
  const open = current(), since = b => Date.now() - (checked.get(b.a) || 0);
  const next = boxes.filter(b => b !== open && since(b) >= (service(b.a).gap || 0)).sort((x, y) => since(y) - since(x))[0];
  const slow = Date.now() - touched > 5 * 60e3;
  let pause = 0;
  for (const box of [open, next]) {
    if (!box || since(box) < 1e3) continue; // appena controllato
    try {
      await check(box);
      if (box === open) fails = 0;
      say(box, slow ? 'Controllo ogni minuto' : 'Controllo ogni 10 secondi');
    } catch (e) {
      console.warn(box.a, e);
      if (box !== open) continue;
      const slowDown = e.message === 'HTTP 429';
      // Un singolo inciampo di rete si riprova subito, senza allarmare.
      if (!slowDown && ++fails < 2 && navigator.onLine) { pause = 3e3; continue; }
      pause = slowDown ? 5 * 60e3 : 30e3;
      say(box, navigator.onLine ? service(box.a).name + (slowDown ? ' chiede di rallentare. Riprovo tra 5 minuti.' : ' non risponde. Riprovo tra 30 secondi.') : 'Sei offline. Riprendo appena torna la rete.', true);
    }
  }
  $('sync-now').classList.remove('on');
  busy = false;
  if (again) { again = false; return tick(); }
  // Finché c'è un indirizzo mai controllato si procede in fretta, poi con calma.
  timer = setTimeout(tick, pause || (boxes.some(b => !checked.has(b.a)) ? 1e3 : slow ? 60e3 : 10e3));
}

// Giro in sottofondo chiesto dal guscio Android: tutti gli indirizzi, oppure solo quelli creati o copiati da poco.
async function background(all) {
  await ready;
  if (!boxes.length) shell.watch(false); // niente da controllare: si riparte al prossimo indirizzo
  while (busy) await new Promise(r => setTimeout(r, 300));
  busy = true;
  const age = b => Date.now() - Math.max(b.t, b.u || 0);
  // Chi ha un limite giornaliero (e tiene la posta a lungo) si controlla ogni volta solo nelle prime 24 ore, poi circa ogni ora.
  const calm = b => service(b.a).gap && age(b) > 24 * 3600e3 && (Date.now() / 900e3 | 0) % 4 !== hash(b.a) % 4;
  for (const b of boxes) if (all ? !calm(b) : age(b) < 10 * 60e3) await check(b).catch(e => console.warn(b.a, e));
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
// iPhone ferma le pagine in secondo piano, quindi lì il pulsante non compare e la schermata vuota lo dice.
const canAlert = !iphone;
const granted = () => shell ? shell.allowed() : window.Notification?.permission === 'granted';
const alerts = () => canAlert && localStorage.getItem(KEY + 'alerts') === '1' && (!shell || granted());

let onAllowed; // la chiama il guscio quando hai risposto alla richiesta di permesso
async function setAlerts(on) {
  localStorage.setItem(KEY + 'alerts', on ? '1' : '0');
  if (shell) {
    if (on && !granted()) await new Promise(r => { onAllowed = r; shell.ask(); });
    shell.watch(alerts());
    if (on && !granted()) toast('Le notifiche di MailMaker sono bloccate', 'Impostazioni', () => shell.settings());
    else if (on && shell.limited()) toast('Ti avviso per 10 minuti dopo che esci: poi il risparmio energetico ferma i controlli', 'Avvisami sempre', () => shell.unlimit());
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
  const n = unread(), on = alerts(), limited = on && shell?.limited();
  $('bell').hidden = !canAlert;
  $('bell').setAttribute('aria-pressed', on);
  if (iphone) paintBar();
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
      + (iphone ? ' Su iPhone gli avvisi non sono possibili: ricontrollo appena riapri MailMaker.' : '')
      + (!on ? '' : !shell ? ' Appena arriva ti avviso, se lasci aperta MailMaker.'
        : limited ? ' Ti avviso per 10 minuti dopo che esci, poi il risparmio energetico ferma i controlli.' : ' Appena arriva ti avviso, anche ad app chiusa.'),
    canAlert && (!on || limited) ? el('button', { className: 'btn soft', onclick: () => on ? shell.unlimit() : setAlerts(true) },
      svg('<use href="#bell-icon"/>', '24 24', ''), on ? 'Avvisami sempre' : 'Avvisami quando arriva') : null));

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
  if (m.att) $('notice').append(`Questa mail ha ${m.att === 1 ? 'un allegato' : m.att + ' allegati'}: per scaricarli apri la casella su ${service(m.a).site}. `);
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

$('new').onclick = () => { create(nextDomain()); go(boxes[0].a); hit(); tick(); };
$('copy-addr').onclick = async () => {
  const b = current();
  b.u = Date.now(); // usato adesso
  save();
  shell?.expect();
  if (await copy(b.a, 'Indirizzo copiato')) hit();
};
$('bell').onclick = () => setAlerts(!alerts());
$('sync-now').onclick = () => { $('sync-now').classList.add('on'); checked.delete(current().a); tick(); };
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
  service(a).remove(a, id).catch(() => {}); // al più scade da sola
  up();
  toast('Mail eliminata');
};

$('export').onclick = () => copy(boxes.map(b => (b.a + ' ' + b.n).trim()).join('\n'), 'Elenco copiato: incollalo in MailMaker su un altro dispositivo');

// Crea, recupera o incolla un elenco intero.
function submit(text) {
  const domain = $('domain').value, lines = text.split('\n').map(l => readLine(l, domain)).filter(Boolean);
  localStorage.setItem(KEY + 'fixed', domain);
  let target;
  if (!lines.length) create(nextDomain());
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
  tick();
}
$('form').onsubmit = e => { e.preventDefault(); submit($('name').value); };
$('name').onpaste = e => { const t = e.clipboardData.getData('text'); if (/\S\s*\n\s*\S/.test(t)) { e.preventDefault(); submit(t); } };
$('name').oninput = $('domain').onchange = () => options();

function hint(text, bad) { $('hint').textContent = text; $('hint').classList.toggle('bad', !!bad); }
function options() {
  const name = $('name').value.trim(), s = service('@' + $('domain').value);
  $('with').textContent = fixedDomain() ? '@' + fixedDomain() : 'domini diversi';
  $('domain').disabled = name.includes('@');
  hint(name && !name.includes('@') && name.length < 12
    ? 'Nome facile da indovinare: chiunque lo scriva può leggerne la posta.'
    : s ? `${s.name} conserva la posta per ${s.keeps}. Se un sito rifiuta l’indirizzo, prova un altro dominio.`
    : `Ogni indirizzo prende un dominio diverso, ne ho ${SERVICES.flatMap(x => x.domains).length}. Se un sito lo rifiuta, creane un altro.`);
}
$('domain').append(el('option', { value: '', textContent: 'Sempre diverso' }));
for (const s of SERVICES) $('domain').append(el('optgroup', { label: `${s.name}: posta per ${s.keeps}` }, ...s.domains.map(d => el('option', { value: d, textContent: d }))));
$('domain').value = fixedDomain();
options();

/* ───────── Avvio ───────── */

onpopstate = e => { view = e.state || {}; draw(); tick(); };
onkeydown = e => { if (e.key === 'Escape' && view.m) up(); };
onpointerdown = () => touched = Date.now();
ononline = tick;
document.onvisibilitychange = () => {
  if (!document.hidden) {
    touched = Date.now();
    for (const b of boxes) if (!service(b.a).gap) checked.delete(b.a); // al rientro si ricontrollano tutti
    shell?.watch(alerts()); // il permesso può essere cambiato nelle impostazioni
    draw();
  }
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

/* ───────── Solo iPhone ───────── */

// La barra di stato prende il colore di ciò che ha sotto, così l'ora si legge sempre.
function paintBar() {
  const top = $({ inbox: 'env', mail: 'mail' }[document.body.dataset.v]) || document.querySelector(boxes.length ? 'aside' : 'main');
  const c = el('canvas', { width: 1, height: 1 }).getContext('2d');
  c.fillStyle = getComputedStyle(document.body).backgroundColor;
  c.fillRect(0, 0, 1, 1);
  c.fillStyle = getComputedStyle(top).backgroundColor;
  c.fillRect(0, 0, 1, 1);
  const color = '#' + [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map(x => x.toString(16).padStart(2, '0')).join('');
  document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.removeAttribute('media'); m.content = color; });
}
if (iphone) {
  $('home').hidden = !!window.guscio || navigator.standalone;
  document.body.style.paddingInline = 'env(safe-area-inset-left) env(safe-area-inset-right)'; // tacca, in orizzontale
  matchMedia('(prefers-color-scheme:dark)').onchange = paintBar;
  // In Safari la tastiera copre la pagina invece di accorciarla: il modulo in basso resterebbe nascosto.
  if (!window.guscio && window.visualViewport) visualViewport.onresize = () => {
    if (visualViewport.scale > 1) return; // è uno zoom, non la tastiera
    document.body.style.height = visualViewport.height + 'px';
    scrollTo(0, 0);
  };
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
