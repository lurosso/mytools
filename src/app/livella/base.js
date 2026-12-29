// Fondamenta condivise: dati salvati, tema, sensori, audio, permessi. Nessuna libreria, nessun servizio esterno.
export const G = window.guscio || null;                       // c'è solo nell'.ipa
export const daHome = !!G || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

export const dati = {
  leggi(k, d) { try { const v = localStorage.getItem('livella.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  scrivi(k, v) { try { localStorage.setItem('livella.' + k, JSON.stringify(v)); } catch { /* navigazione privata: si va avanti senza salvare */ } },
  togli(...ks) { for (const k of ks) try { localStorage.removeItem('livella.' + k); } catch { /* idem */ } },
};

// ---------------------------------------------------------------- numeri
export const stringi = (v, a, b) => Math.min(b, Math.max(a, v));
export const GRADI = 180 / Math.PI;
export const giro180 = (d) => { d = (d + 180) % 360; return (d < 0 ? d + 360 : d) - 180; };
export const daQuarto = (r) => r - 90 * Math.round(r / 90);

const formati = {};
export function num(v, dec = 0, segno = false) {
  if (Math.abs(v) < .5 / 10 ** dec) v = 0;                    // niente «-0,0»
  const k = dec + (segno ? '+' : '');
  formati[k] ||= new Intl.NumberFormat('it-IT', {minimumFractionDigits: dec, maximumFractionDigits: dec, signDisplay: segno ? 'always' : 'auto'});
  return formati[k].format(v);
}

// ---------------------------------------------------------------- pagina
export function el(tag, attr, ...figli) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attr || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...figli.flat().filter((f) => f != null && f !== false));
  return n;
}
export const testo = (n, t) => { if (n.textContent !== t) n.textContent = t; };

// ---------------------------------------------------------------- tema
const CHIARO = {
  bg: '#F2F2F7', card: '#FFFFFF', card2: '#E9E9EE', fill: 'rgba(120,120,128,0.2)', pomello: '#FFFFFF',
  label: '#000000', label2: 'rgba(60,60,67,0.74)', label3: 'rgba(60,60,67,0.3)', sep: '#C6C6C8',
  accent: '#007AFF', green: '#34C759', red: '#FF3B30', orange: '#FF9500', yellow: '#FFB800', teal: '#30B0C7',
  indigo: '#5856D6', purple: '#AF52DE', pink: '#FF2D55', mint: '#00C7BE', cyan: '#32ADE6', brown: '#A2845E', gray: '#8E8E93',
};
const SCURO = {
  bg: '#000000', card: '#1C1C1E', card2: '#2C2C2E', fill: 'rgba(120,120,128,0.36)', pomello: '#636366',
  label: '#FFFFFF', label2: 'rgba(235,235,245,0.64)', label3: 'rgba(235,235,245,0.3)', sep: '#38383A',
  accent: '#0A84FF', green: '#30D158', red: '#FF453A', orange: '#FF9F0A', yellow: '#FFD60A', teal: '#40C8E0',
  indigo: '#5E5CE6', purple: '#BF5AF2', pink: '#FF375F', mint: '#63E6E2', cyan: '#64D2FF', brown: '#AC8E68', gray: '#8E8E93',
};
export const P = {...SCURO, scuro: true};                     // tavolozza corrente, letta a ogni disegno
export const tele = new Set();
const notte = matchMedia('(prefers-color-scheme: dark)');
export function tema() {
  const m = dati.leggi('tema', 0), scuro = m === 2 || (m === 0 && notte.matches);
  Object.assign(P, scuro ? SCURO : CHIARO, {scuro});
  const r = document.documentElement;
  for (const k in CHIARO) r.style.setProperty('--' + k, P[k]);
  r.style.colorScheme = scuro ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = P.bg;
  for (const t of tele) t.ridisegna();
}
notte.addEventListener('change', tema);

const letti = {};
function rgba(c) {
  if (letti[c]) return letti[c];
  const v = c[0] === '#' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).concat(1) : c.match(/[\d.]+/g).map(Number);
  return (letti[c] = v);
}
export const alfa = (c, a) => { const [r, g, b] = rgba(c); return `rgba(${r},${g},${b},${a})`; };
export function misto(a, b, t) {
  t = stringi(t, 0, 1);
  if (t === 0) return a; if (t === 1) return b;
  const p = rgba(a), q = rgba(b), m = (i) => p[i] + (q[i] - p[i]) * t;
  return `rgba(${Math.round(m(0))},${Math.round(m(1))},${Math.round(m(2))},${m(3).toFixed(3)})`;
}

// ---------------------------------------------------------------- vibrazione e schermo acceso
export const puoVibrare = !!(G || navigator.vibrate);
export function vibra(tipo = 'leggera') {
  if (!dati.leggi('vibra', true)) return;
  if (G) G.vibra(tipo).catch(() => {});
  else if (navigator.vibrate) navigator.vibrate(tipo === 'successo' ? 25 : 8);
}

let vogliaSveglio = false, blocco = null;
export async function sveglio(si) {
  vogliaSveglio = si;
  if (G) { G.sveglio(si).catch(() => {}); return; }
  if (!si) { blocco?.release().catch(() => {}); blocco = null; return; }
  if (blocco || !navigator.wakeLock) return;
  try {
    const b = await navigator.wakeLock.request('screen');
    if (!vogliaSveglio || blocco) { b.release().catch(() => {}); return; }
    blocco = b;
    b.addEventListener('release', () => { if (blocco === b) blocco = null; });
  } catch { /* batteria scarica o pagina nascosta: lo schermo segue le regole del telefono */ }
}

// ---------------------------------------------------------------- errori da mostrare all'utente
/** `bottone`: etichetta per riprovare con un tocco; `azione`: che cosa fare invece di riprovare. */
export class Intoppo extends Error {
  constructor(testo, bottone, azione) { super(testo); this.bottone = bottone; this.azione = azione; }
}
const negato = (cosa, dove) => (G
  ? new Intoppo(`Hai negato ${cosa}. Puoi cambiare idea nelle Impostazioni dell'iPhone.`, 'Apri Impostazioni', () => G.impostazioni().catch(() => {}))
  : new Intoppo(`Hai negato ${cosa}. ${dove}`, 'Riprova'));

// ---------------------------------------------------------------- movimento e bussola
// Si usa l'orientamento (beta, gamma) e non l'accelerazione grezza: su iPhone quella ha il segno opposto agli altri telefoni.
export const moto = {
  attivo: false,
  su: null,             // versore «verso l'alto» negli assi del telefono: x a destra, y verso l'alto dello schermo, z fuori
  nord: null,           // gradi dal nord magnetico, precisione in `errNord` (negativa = da calibrare)
  errNord: 0,
  acc: null,            // accelerazione senza gravità, m/s²
  rot: null,            // velocità di rotazione, °/s
  ascolta: new Set(),
  permesso: false,

  get giro() {          // di quanto Safari ha ruotato la pagina
    if (typeof window.orientation === 'number') return window.orientation;
    return screen.orientation?.angle || 0;
  },

  /** `daTocco`: vero se siamo dentro un tocco, l'unico momento in cui iPhone lascia chiedere il permesso. */
  async attiva(daTocco) {
    const DM = window.DeviceMotionEvent, DO = window.DeviceOrientationEvent;
    if (!DO) throw new Intoppo('Questo browser non dà i sensori di movimento.');
    if (!this.permesso && typeof DM?.requestPermission === 'function') {
      if (!daTocco) throw new Intoppo('Per leggere i sensori l\'iPhone vuole un tocco.', 'Attiva i sensori');
      let esito;
      try { esito = await DM.requestPermission(); } catch { throw new Intoppo('Per leggere i sensori l\'iPhone vuole un tocco.', 'Attiva i sensori'); }
      if (esito !== 'granted') throw new Intoppo('Hai negato i sensori di movimento. Chiudi del tutto l\'app, riaprila e scegli Consenti.');
      try { await DO.requestPermission?.(); } catch { /* è lo stesso permesso, già dato */ }
    }
    this.permesso = true;
    if (!this.attivo) {
      this.attivo = true;
      window.addEventListener('deviceorientation', orientamento);
      window.addEventListener('devicemotion', movimento);
    }
    if (this.su || this.acc) return;
    for (let i = 0; i < 25; i++) {
      await new Promise((r) => setTimeout(r, 100));
      if (this.su || this.acc) return;
      if (!this.attivo) throw new Intoppo('');
    }
    throw new Intoppo('Dai sensori di movimento non arriva niente: questo dispositivo non li ha, oppure il browser non li concede.', 'Riprova');
  },

  ferma() {
    this.attivo = false;
    window.removeEventListener('deviceorientation', orientamento);
    window.removeEventListener('devicemotion', movimento);
    this.su = this.nord = this.acc = this.rot = grav = null;
  },
};

function orientamento(e) {
  if (e.beta == null || e.gamma == null) return;
  const b = e.beta / GRADI, g = e.gamma / GRADI;
  moto.su = [-Math.cos(b) * Math.sin(g), Math.sin(b), Math.cos(b) * Math.cos(g)];
  if (typeof e.webkitCompassHeading === 'number') {
    moto.nord = e.webkitCompassHeading;
    moto.errNord = e.webkitCompassAccuracy ?? 0;
  }
  for (const f of moto.ascolta) f('su');
}

let grav = null;
function movimento(e) {
  const a = e.acceleration, t = e.accelerationIncludingGravity;
  if (a && a.x != null) moto.acc = [a.x, a.y, a.z];
  else if (t && t.x != null) {                                // senza giroscopio: si toglie la parte lenta, che è la gravità
    const v = [t.x, t.y, t.z];
    grav = grav ? grav.map((x, i) => x * .9 + v[i] * .1) : v;
    moto.acc = v.map((x, i) => x - grav[i]);
  } else return;
  const r = e.rotationRate;
  moto.rot = r && r.alpha != null ? [r.beta, r.gamma, r.alpha] : null;
  for (const f of moto.ascolta) f('moto');
}

// ---------------------------------------------------------------- audio
let ctx = null;
/** Da chiamare dentro un tocco: su iPhone l'audio nasce fermo. */
export function audio(tipo = 'playback') {
  try { if (navigator.audioSession) navigator.audioSession.type = tipo; } catch { /* Safari meno recenti */ }
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}

export function bip(freq = 1000, dura = .09, vol = .35, quando = 0) {
  if (!ctx) return;
  const t = Math.max(ctx.currentTime, quando), o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + .004);
  g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dura + .02);
}

/** Apre il microfono e restituisce un analizzatore. L'audio resta sul telefono: non viene registrato né spedito. */
export async function microfono(campioni) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Intoppo('Questo browser non dà il microfono alle pagine.');
  const c = audio('play-and-record');
  let flusso;
  try {
    flusso = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}});
  } catch (e) {
    if (e.name === 'NotFoundError') throw new Intoppo('Non trovo un microfono.', 'Riprova');
    if (e.name === 'NotAllowedError') throw negato('il microfono', 'Tocca Riprova e scegli Consenti; se la domanda non torna, chiudi del tutto l\'app e riaprila.');
    throw new Intoppo('Il microfono è occupato da un\'altra app.', 'Riprova');
  }
  await Promise.race([c.resume(), new Promise((r) => setTimeout(r, 800))]).catch(() => {});
  if (c.state !== 'running') {
    for (const t of flusso.getTracks()) t.stop();
    throw new Intoppo('Il telefono ha messo in pausa l\'audio.', 'Riprendi');
  }
  const fonte = c.createMediaStreamSource(flusso), an = c.createAnalyser();
  an.fftSize = campioni;
  an.smoothingTimeConstant = 0;
  fonte.connect(an);
  return {
    an, freq: c.sampleRate,
    fermo: () => c.state !== 'running',
    ferma() { fonte.disconnect(); for (const t of flusso.getTracks()) t.stop(); audio('playback'); },
  };
}

export function posizione(suDati, suErrore) {
  if (!navigator.geolocation) { suErrore(new Intoppo('Questo browser non dà la posizione.')); return () => {}; }
  const id = navigator.geolocation.watchPosition(suDati, (e) => suErrore(e.code === 1
    ? negato('la posizione', 'Si riattiva in Impostazioni > Privacy e sicurezza > Localizzazione > Siti web di Safari.')
    : new Intoppo('Non trovo la posizione: spostati all\'aperto.', 'Riprova')), {enableHighAccuracy: true, maximumAge: 0, timeout: 30000});
  return () => navigator.geolocation.clearWatch(id);
}
