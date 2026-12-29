// Righello, sismografo, tachimetro, fonometro, sensori.
import {P, G, daHome, moto, dati, el, num, testo, stringi, alfa, vibra, microfono, posizione} from './base.js';
import {Tela, linea, cerchio, riquadro, scrivi, btn, riga, cursore, quadrante} from './disegno.js';

// ---------------------------------------------------------------- Righello
/** Punti CSS per millimetro. Safari non dice la densità vera: si ricava dal modello di schermo, poi si calibra con una carta. */
function scalaPredefinita(sicuroSopra) {
  const lati = [screen.width, screen.height].sort((a, b) => a - b), d = window.devicePixelRatio || 1;
  let ppi = 96;
  if (/iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) ppi = lati[0] <= 744 ? 163 : 132;
  else if (/iPhone|iPod/.test(navigator.userAgent)) {
    ppi = d >= 3 ? 153.3 : 163;
    // iPhone 12 e 13 mini: stessi punti di X e 11 Pro, ma la barra in alto è di 50 punti invece di 44
    const barra = Math.max(sicuroSopra, daHome ? lati[1] - window.innerHeight : 0);
    if (lati[0] === 375 && lati[1] === 812 && barra >= 47 && barra < 60) ppi = 165.3;
  }
  return ppi / 25.4;
}
export function righello(p) {
  const base = scalaPredefinita(p.sopra()), iPhone = base > 4;
  let k = dati.leggi('ppmm', base), a = 0, b = 50, calibra = false, preso = -1, ultimoMm = -1;
  const testa = 6;                                              // lo zero sta poco sotto il bordo del riquadro
  const tela = new Tela((x, w, h) => {
    const Y = (mm) => testa + mm * k, ya = Y(a), yb = Y(b);
    x.fillStyle = alfa(P.accent, .12); x.fillRect(0, Math.min(ya, yb), w, Math.abs(yb - ya));
    x.strokeStyle = P.label; x.lineCap = 'butt';
    for (let i = 0; Y(i) < h; i++) {
      const d = i % 10 === 0;
      x.lineWidth = d ? 1.6 : 1; linea(x, 0, Y(i), d ? 34 : i % 5 ? 14 : 24, Y(i));
      if (d && i) scrivi(x, String(i / 10), 40, Y(i) + 5, 13, 600, P.label, 'left');
    }
    for (let i = 0; Y(i * 25.4 / 16) < h; i++) {
      const y = Y(i * 25.4 / 16), d = i % 16 === 0;
      x.lineWidth = d ? 1.6 : 1; linea(x, w, y, w - (d ? 34 : i % 8 === 0 ? 26 : i % 4 === 0 ? 19 : i % 2 === 0 ? 13 : 8), y);
      if (d && i) scrivi(x, String(i / 16), w - 40, y + 5, 13, 600, P.label, 'right');
    }
    scrivi(x, 'cm', 40, Y(5) + 4, 12, 600, P.label2, 'left'); scrivi(x, 'in', w - 40, Y(12.7) + 4, 12, 600, P.label2, 'right');
    x.strokeStyle = x.fillStyle = P.accent; x.lineWidth = 2;
    for (const y of [ya, yb]) { linea(x, 0, y, w, y); cerchio(x, w / 2, y, 9, true); }
    if (calibra) { x.strokeStyle = P.orange; x.lineWidth = 2; riquadro(x, 1, testa, 53.98 * k, 85.6 * k, 3.2 * k); x.stroke(); }
    return false;
  }, 'Righello');
  const grande = el('b', {class: 'misura'}), piccola = el('span', {class: 'nota'});
  const aggiorna = () => { const mm = Math.abs(b - a); testo(grande, num(mm / 10, 2) + ' cm'); testo(piccola, `${num(mm, 1)} mm · ${num(mm / 25.4, 2)} in`); tela.ridisegna(); };
  tela.c.setAttribute('class', 'trascina');
  const muovi = (e) => {
    const mm = Math.round(stringi((e.clientY - tela.c.getBoundingClientRect().top - testa) / k, 0, (tela.h - testa) / k) * 2) / 2;
    if (preso < 0) preso = Math.abs(mm - a) < Math.abs(mm - b) ? 0 : 1;
    if (preso) b = mm; else a = mm;
    if (Math.floor(mm) !== ultimoMm) { ultimoMm = Math.floor(mm); vibra(); }
    aggiorna();
  };
  tela.c.addEventListener('pointerdown', (e) => { preso = -1; try { tela.c.setPointerCapture(e.pointerId); } catch { /* puntatore già finito */ } muovi(e); });
  tela.c.addEventListener('pointermove', (e) => { if (preso >= 0) muovi(e); });
  for (const t of ['pointerup', 'pointercancel']) tela.c.addEventListener(t, () => { preso = -1; });

  const min = .8, largo = .4, pos = () => (k / base - min) / largo;
  const metti = (v, salva) => { k = base * (min + largo * stringi(v, 0, 1)); if (salva) dati.scrivi('ppmm', k); aggiorna(); };
  const slitta = cursore('Dimensione del riquadro', pos(), (v) => metti(v, true));
  const scatola = el('div', {class: 'scheda calibra', hidden: true}, el('p', {class: 'nota'}, 'Appoggia una carta di credito in alto a sinistra, sul riquadro arancione, e regola finché i bordi coincidono.'),
    slitta, riga(btn('−', () => { metti(pos() - .005, true); slitta.metti(pos()); }), btn('+', () => { metti(pos() + .005, true); slitta.metti(pos()); })));
  const bc = btn('Calibra', () => { calibra = !calibra; scatola.hidden = !calibra; bc.premi(calibra, calibra ? 'Fatto' : 'Calibra'); aggiorna(); }, {premuto: false});
  const avviso = dati.leggi('ppmm', 0) ? null : el('p', {class: 'nota'}, iPhone ? 'Trascina le linee blu. Per la misura esatta calibra con una carta.' : 'Qui la scala non è affidabile: calibra con una carta.');
  aggiorna();
  return {mostra() {}, nascondi() {}, chiudi() { tela.ferma(); }, nodo: el('div', {class: 'strumento righello'}, tela.nodo, el('div', {class: 'galleggia'}, el('div', {class: 'scheda lettura'}, grande, piccola), avviso, bc, scatola))};
}

// ---------------------------------------------------------------- Sismografo
export function sismografo() {
  const q = quadrante({
    nome: 'Sismografo', min: 0, max: 20, log: true, unita: () => 'm/s²', fmt: (v) => num(v, v < 10 ? 2 : 1), colore: 'pink', scala: ['green', 'yellow', 'orange', 'red'],
    minimo: () => '0', massimo: () => '20',
    descrivi: (v) => (v < .05 ? 'Nessuna vibrazione' : v < .25 ? 'Vibrazione lieve' : v < 1 ? 'Vibrazione moderata' : v < 4 ? 'Scossa forte' : 'Scossa molto forte!'),
  });
  const su = (che) => { if (che === 'moto') q.valore(Math.hypot(...moto.acc)); };
  return {nodo: q.nodo, async mostra(t) { moto.ascolta.add(su); await moto.attiva(t); }, nascondi() { moto.ascolta.delete(su); moto.ferma(); }, chiudi: q.ferma};
}

// ---------------------------------------------------------------- Tachimetro
const UNITA = [['km/h', 1], ['mph', .621371], ['m/s', 1 / 3.6], ['nodi', .539957]];
export function tachimetro(p) {
  let u = dati.leggi('velocita', 0) % UNITA.length, prima = null, metri = 0, secondi = 0, stop = null, inizio = 0;
  const fmt = (v) => num(v * UNITA[u][1], v * UNITA[u][1] < 10 ? 1 : 0);
  const bu = btn(UNITA[u][0], () => { u = (u + 1) % UNITA.length; dati.scrivi('velocita', u); testo(bu, UNITA[u][0]); q.aggiorna(); });
  const q = quadrante({
    nome: 'Tachimetro', min: 0, max: 200, unita: () => UNITA[u][0], fmt, colore: 'accent', scala: ['teal', 'accent', 'indigo', 'purple'],
    minimo: () => '0', massimo: () => num(200 * UNITA[u][1]), voci: ['Distanza', 'Media', 'Max'], extra: [bu],
    stat: (i, s) => (i === 0 ? (metri < 1000 ? num(metri) + ' m' : num(metri / 1000, 2) + ' km') : !s.n ? '–' : i === 1 ? fmt(secondi > 1 ? metri / secondi * 3.6 : 0) : fmt(s.max)),
    descrivi: () => `Precisione ±${num(prima.accuracy)} m` + (prima.altitude != null ? ` · Quota ${num(prima.altitude)} m` : ''),
    azzera() { metri = secondi = 0; inizio = prima ? prima.t : 0; },
  });
  function arriva(pos) {
    const c = pos.coords, ora = {latitude: c.latitude, longitude: c.longitude, accuracy: c.accuracy, altitude: c.altitude, t: pos.timestamp};
    p.avviso(null);
    let v = c.speed != null && c.speed >= 0 ? c.speed * 3.6 : null;
    if (prima && c.accuracy < 30) {
      const d = distanza(prima, ora), dt = (ora.t - prima.t) / 1000;
      if (d > Math.max(1.5, c.accuracy * .3)) metri += d; else if (v == null) v = 0;
      if (v == null) v = d / Math.max(.2, dt) * 3.6;
      if (inizio) secondi = (ora.t - inizio) / 1000;
    }
    inizio ||= ora.t;
    if (!prima || c.accuracy < 30) prima = ora; else prima = {...prima, accuracy: c.accuracy};
    q.valore(v ?? 0);
  }
  return {nodo: q.nodo, mostra() { if (!prima) q.frase('Ricerca del segnale…'); stop = posizione(arriva, (e) => p.avviso(e)); }, nascondi() { stop?.(); stop = null; }, chiudi: q.ferma};
}
function distanza(a, b) {
  const r = Math.PI / 180, x = Math.sin((b.latitude - a.latitude) * r / 2) ** 2 + Math.cos(a.latitude * r) * Math.cos(b.latitude * r) * Math.sin((b.longitude - a.longitude) * r / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(x)));
}

// ---------------------------------------------------------------- Fonometro
export function fonometro() {
  let cal = dati.leggi('dbcal', 0), mic = null, orologio = 0, liscio = null, vivo = false;
  const regola = (d) => { cal += d; dati.scrivi('dbcal', cal); liscio = null; q.frase(`Correzione ${num(cal, 0, true)} dB`); };
  const q = quadrante({
    nome: 'Fonometro', min: 20, max: 120, unita: () => 'dB', fmt: (v) => num(v), colore: 'red', scala: ['green', 'yellow', 'orange', 'red'], minimo: () => '20', massimo: () => '120',
    extra: [btn('−1 dB', () => regola(-1)), btn('+1 dB', () => regola(1))],
    descrivi: (v) => (v < 30 ? 'Silenzio quasi totale' : v < 40 ? 'Sussurro, biblioteca' : v < 50 ? 'Stanza tranquilla' : v < 60 ? 'Ufficio, pioggia leggera' : v < 70 ? 'Conversazione normale'
      : v < 80 ? 'Aspirapolvere, traffico' : v < 90 ? 'Traffico intenso' : v < 100 ? 'Moto, attrezzi: proteggi l\'udito' : 'Concerto: pericoloso a lungo!'),
  });
  q.nodo.querySelector('.pannello').append(el('p', {class: 'nota'}, 'Valore indicativo: per averlo preciso confrontalo con un fonometro vero e correggilo.'));
  const onda = new Float32Array(4096);
  function leggi() {
    if (mic.fermo()) return;
    mic.an.getFloatTimeDomainData(onda);
    let m = 0, s = 0;
    for (const v of onda) m += v; m /= onda.length;
    for (const v of onda) s += (v - m) ** 2;
    const rms = Math.sqrt(s / onda.length);
    if (rms === 0) return;                                      // all'apertura iPhone manda qualche istante di zeri
    const db = Math.max(20, 20 * Math.log10(rms) + 92 + cal);
    liscio = liscio == null ? db : liscio * .6 + db * .4;
    q.valore(liscio);
  }
  return {
    nodo: q.nodo, chiudi: q.ferma,
    async mostra() { vivo = true; const m = await microfono(4096); if (!vivo) { m.ferma(); return; } mic = m; orologio = setInterval(leggi, 90); },
    nascondi() { vivo = false; clearInterval(orologio); mic?.ferma(); mic = null; liscio = null; },
  };
}

// ---------------------------------------------------------------- Sensori
export function sensori() {
  const voci = {}, blocco = (titolo, righe) => [el('h2', {}, titolo), el('div', {class: 'gruppo'}, righe.map(([k, t]) => el('div', {class: 'voce'}, el('span', {}, t), voci[k] = el('span', {class: 'val'}, '–'))))];
  const nodo = el('div', {class: 'scorri'}, blocco('Movimento', [['incl', 'Inclinazione'], ['grav', 'Verso l\'alto x · y · z'], ['acc', 'Accelerazione (m/s²)'], ['rot', 'Rotazione (°/s)'], ['nord', 'Nord magnetico']]),
    blocco('Schermo', [['mis', 'Dimensioni'], ['den', 'Densità'], ['hz', 'Aggiornamento'], ['ruo', 'Rotazione pagina']]), blocco('Telefono', [['sis', 'Sistema'], ['rete', 'Rete'], ['mem', 'Spazio usato dall\'app']]));
  const tre = (v, d) => v.map((x) => num(x, d, true)).join('  ');
  let orologio = 0, quadri = 0, vivo = false;
  const conta = () => { quadri++; if (vivo) requestAnimationFrame(conta); };
  function scrivi() {
    if (moto.su) { testo(voci.incl, num(Math.acos(stringi(Math.abs(moto.su[2]), 0, 1)) * 180 / Math.PI, 1) + '°'); testo(voci.grav, tre(moto.su, 2)); }
    if (moto.acc) testo(voci.acc, tre(moto.acc, 2));
    if (moto.rot) testo(voci.rot, tre(moto.rot, 0));
    if (moto.nord != null) testo(voci.nord, num(moto.nord) + '°');
    testo(voci.mis, `${screen.width} × ${screen.height} punti`); testo(voci.den, `${num(window.devicePixelRatio || 1, 1)}×`);
    testo(voci.ruo, moto.giro + '°'); testo(voci.rete, navigator.onLine ? 'Collegato' : 'Senza rete');
  }
  let ultimi = 0;
  const secondo = () => { testo(voci.hz, num(quadri - ultimi) + ' Hz'); ultimi = quadri; };
  let orologio2 = 0;
  return {
    nodo,
    async mostra(t) {
      vivo = true; requestAnimationFrame(conta); orologio = setInterval(scrivi, 200); orologio2 = setInterval(secondo, 1000); scrivi();
      const v = /OS (\d+[_.]\d+)/.exec(navigator.userAgent);
      testo(voci.sis, v ? 'iOS ' + v[1].replace('_', '.') : navigator.platform || '–');
      if (G) G.info().then((i) => testo(voci.sis, `${i.modello} · iOS ${i.ios}`)).catch(() => {});
      navigator.storage?.estimate?.().then((s) => testo(voci.mem, num(s.usage / 1024) + ' KB')).catch(() => {});
      await moto.attiva(t);
    },
    nascondi() { vivo = false; clearInterval(orologio); clearInterval(orologio2); moto.ferma(); }, chiudi() {},
  };
}
