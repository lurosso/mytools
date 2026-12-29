// Accordatore, generatore di toni, metronomo.
import {P, dati, el, num, testo, stringi, vibra, audio, microfono} from './base.js';
import {Tela, linea, cerchio, arco, riquadro, scrivi, ruota, btn, riga, segmenti, cursore, icona} from './disegno.js';

const IT = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'], EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const nota = (n) => ({it: IT[((n % 12) + 12) % 12], en: EN[((n % 12) + 12) % 12], ottava: Math.floor(n / 12) - 1});

function tondo(fai) {
  const b = el('button', {type: 'button', class: 'tondo', onclick: fai});
  b.stato = (suona) => { b.replaceChildren(icona(suona ? 'pausa' : 'avvia')); b.classList.toggle('acceso', suona); b.setAttribute('aria-label', suona ? 'Ferma' : 'Avvia'); };
  b.stato(false);
  return b;
}

// ---------------------------------------------------------------- Accordatore
const W = 2048, CORDE = [40, 45, 50, 55, 59, 64], NOMI = ['Mi', 'La', 'Re', 'Sol', 'Si', 'Mi'];
const diff = new Float32Array(W);
/** Algoritmo YIN: frequenza fondamentale in Hz, 0 se non c'è una nota chiara. */
export function yin(x, sr) {
  let e = 0;
  for (let i = 0; i < W; i++) e += x[i] * x[i];
  if (Math.sqrt(e / W) < .0035) return 0;
  const min = Math.floor(sr / 1400), max = Math.min(W - 1, Math.floor(sr / 55), x.length - W - 1);
  let somma = 0;
  diff[0] = 1;
  for (let t = 1; t <= max; t++) {
    let s = 0;
    for (let j = 0; j < W; j++) { const d = x[j] - x[j + t]; s += d * d; }
    somma += s;
    diff[t] = somma ? s * t / somma : 1;
  }
  for (let t = min; t <= max; t++) {
    if (diff[t] >= .12) continue;
    while (t < max && diff[t + 1] < diff[t]) t++;
    let q = t;
    if (t > 1 && t < max) { const a = diff[t - 1], b = diff[t], c = diff[t + 1], den = 2 * (2 * b - c - a); if (den) q = t + (c - a) / den; }
    const f = sr / q;
    return f > 50 && f < 1500 ? f : 0;
  }
  return 0;
}
export function accordatore() {
  let la = dati.leggi('la', 440), f = 0, sentita = 0, ago = 0, va = 0, luce = 0, mic = null, orologio = 0, vivo = false, eraOk = false;
  const tela = new Tela((x, w, h, dt) => {
    const largo = w > h * 1.15, cx = largo ? w * .36 : w / 2, R = largo ? Math.min(w * .3, h * .62) : Math.min(w * .44, h * .38), cy = h * .06 + R;
    const ora = f > 0 && performance.now() - sentita < 900, midi = f ? 12 * Math.log2(f / la) + 69 : 69, n = Math.round(midi), ct = (midi - n) * 100, ok = ora && Math.abs(ct) < 5;
    luce += stringi((ora ? 1 : 0) - luce, -dt * 2.5, dt * 6);
    const meta = ora ? ct : 0;
    va += (120 * (meta - ago) - 14 * va) * dt; ago += va * dt;
    if (ok && !eraOk) vibra('successo');
    eraOk = ok;
    x.strokeStyle = P.green; x.globalAlpha = .25; x.lineWidth = 26; x.lineCap = 'butt'; arco(x, cx, cy, R - 13, -96, 12); x.globalAlpha = 1; x.lineCap = 'round';
    for (let i = -50; i <= 50; i += 5) {
      const a = (-90 + i * 1.2) * Math.PI / 180, g = i % 25 === 0, c = Math.cos(a), s = Math.sin(a), q = R - (g ? 22 : 12);
      x.strokeStyle = g ? P.label2 : P.label3; x.lineWidth = g ? 2.2 : 1.5; linea(x, cx + c * q, cy + s * q, cx + c * R, cy + s * R);
      if (g) scrivi(x, i ? num(i, 0, true) : '0', cx + c * (R - 38), cy + s * (R - 38) + 4, 12, 500, P.label2);
    }
    const a = (-90 + stringi(ago, -50, 50) * 1.2) * Math.PI / 180, col = ok ? P.green : P.red;
    x.strokeStyle = x.fillStyle = col; x.lineWidth = 3; x.globalAlpha = .3 + .7 * luce;
    linea(x, cx, cy, cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4)); x.globalAlpha = 1; cerchio(x, cx, cy, 7, true);
    const dim = Math.min(96, h * (largo ? .26 : .15)), nx = largo ? w * .82 : cx, ny = largo ? h * .4 : cy + 30 + dim * .6;
    if (!f) scrivi(x, mic ? 'Suona una nota…' : ' ', nx, ny, 18, 500, P.label2);
    else {
      const v = nota(n);
      x.globalAlpha = .3 + .7 * luce;
      scrivi(x, v.it, nx - 8, ny, dim, 300, ok ? P.green : P.label);
      const l = x.measureText(v.it).width; scrivi(x, String(v.ottava), nx - 4 + l / 2, ny, dim * .32, 300, P.label2, 'left');
      scrivi(x, `${v.en}${v.ottava}  ·  ${num(f, 1)} Hz`, nx, ny + 32, 17, 500, P.label2);
      scrivi(x, ok ? 'Intonato ✓' : `${num(ct, 0, true)} cent · ${ct < 0 ? 'alza' : 'abbassa'}`, nx, ny + 58, 17, 600, ok ? P.green : Math.abs(ct) < 15 ? P.orange : P.red);
      x.globalAlpha = 1;
    }
    const lw = Math.min(50, (w - 32) / 6.6), gap = Math.min(24, (w - lw * 6) / 7), x0 = (w - lw * 6 - gap * 5) / 2, y = h - 30;
    let vicina = -1, bd = 3;
    if (ora) CORDE.forEach((c, i) => { const d = Math.abs(midi - c); if (d < bd) { bd = d; vicina = i; } });
    CORDE.forEach((c, i) => {
      const q = x0 + i * (lw + gap), su = i === vicina;
      riquadro(x, q, y - 22, lw, 44, 12); x.fillStyle = su ? (ok ? P.green : P.accent) : P.card; x.fill();
      scrivi(x, NOMI[i], q + lw / 2, y + 1, 15, 600, su ? '#FFFFFF' : P.label); scrivi(x, String(nota(c).ottava), q + lw / 2, y + 15, 11, 500, su ? '#FFFFFF' : P.label2);
    });
    return ora || Math.abs(meta - ago) + Math.abs(va) > .05 || (luce > 0 && luce < 1);
  }, 'Accordatore');
  const t = el('span', {class: 'centro'}), metti = (v) => { la = stringi(v, 415, 466); dati.scrivi('la', la); testo(t, `La₄ = ${la} Hz`); tela.ridisegna(); };
  metti(la);
  const onda = new Float32Array(W * 2);
  function leggi() {
    if (mic.fermo()) return;
    mic.an.getFloatTimeDomainData(onda);
    const v = yin(onda, mic.freq);
    if (!v) return;
    f = f && Math.abs(v / f - 1) < .03 ? f * .5 + v * .5 : v; sentita = performance.now(); tela.ridisegna();
  }
  return {
    nodo: el('div', {class: 'strumento'}, tela.nodo, el('div', {class: 'pannello'}, riga(btn('−', () => metti(la - 1), {classe: 'corto'}), t, btn('+', () => metti(la + 1), {classe: 'corto'})))),
    async mostra() { vivo = true; const m = await microfono(W * 2); if (!vivo) { m.ferma(); return; } mic = m; orologio = setInterval(leggi, 55); tela.ridisegna(); },
    nascondi() { vivo = false; clearInterval(orologio); mic?.ferma(); mic = null; f = 0; }, chiudi() { tela.ferma(); },
  };
}

// ---------------------------------------------------------------- Generatore di toni
const FORME = ['sine', 'square', 'triangle', 'sawtooth'], FORZA = [1, .6, 1, .7];
const forma = (i, p) => (i === 0 ? Math.sin(2 * Math.PI * p) : i === 1 ? (p < .5 ? 1 : -1) : i === 2 ? (p < .5 ? 4 * p - 1 : 3 - 4 * p) : 2 * p - 1);
export function toni() {
  let f = 440, vol = .5, onda = 0, voce = null, fase = 0;
  const pos = (v) => Math.log(v / 20) / Math.log(1000);
  const tela = new Tela((x, w, h, dt) => {
    x.strokeStyle = P.sep; x.lineWidth = 1; linea(x, 0, h / 2, w, h / 2);
    if (voce) fase = (fase + dt * .6) % 1;
    const giri = 1 + 7 * pos(f), A = h * .36 * (voce ? Math.max(.15, vol) : .35);
    x.strokeStyle = voce ? P.accent : P.label3; x.lineWidth = 3; x.beginPath();
    for (let i = 0; i <= 300; i++) { const y = h / 2 - A * forma(onda, (i / 300 * giri + fase) % 1); if (i) x.lineTo(w * i / 300, y); else x.moveTo(0, y); }
    x.stroke();
    return !!voce;
  }, 'Forma d\'onda');
  const grande = el('b', {class: 'numerone'}), sotto = el('p', {class: 'nota'}), slitta = cursore('Frequenza', pos(f), (v) => metti(20 * 1000 ** v, false));
  function metti(v, sposta = true) {
    f = stringi(Math.round(v * 10) / 10, 20, 20000);
    testo(grande, f >= 1000 ? num(f / 1000, 2) + ' kHz' : num(f, f < 100 ? 1 : 0) + ' Hz');
    const m = 12 * Math.log2(f / 440) + 69, n = Math.round(m), q = nota(n);
    testo(sotto, `Nota vicina: ${q.it}${q.ottava} (${q.en}${q.ottava}) ${num((m - n) * 100, 0, true)} cent`);
    if (sposta) slitta.metti(pos(f));
    voce?.o.frequency.setTargetAtTime(f, voce.c.currentTime, .015);
    tela.ridisegna();
  }
  const forte = () => voce?.g.gain.setTargetAtTime(vol * vol * FORZA[onda] * .9, voce.c.currentTime, .02);
  const b = tondo(() => { if (voce) ferma(); else avvia(); });
  function avvia() {
    const c = audio(), o = c.createOscillator(), g = c.createGain();
    o.type = FORME[onda]; o.frequency.value = f; g.gain.value = 0; o.connect(g).connect(c.destination); o.start();
    voce = {c, o, g}; forte(); b.stato(true); tela.ridisegna();
  }
  function ferma() {
    if (!voce) return;
    const {c, o, g} = voce; voce = null;
    g.gain.setTargetAtTime(0, c.currentTime, .02); o.stop(c.currentTime + .15); b.stato(false); tela.ridisegna();
  }
  metti(f);
  const passi = [['÷2', () => metti(f / 2)], ['−1', () => metti(f - 1)], ['+1', () => metti(f + 1)], ['×2', () => metti(f * 2)]], pronte = [[50, '50'], [440, '440'], [1000, '1k'], [8000, '8k'], [15000, '15k']];
  return {
    nodo: el('div', {class: 'strumento'}, el('div', {class: 'meta'}, el('div', {class: 'testata'}, grande, sotto), tela.nodo), el('div', {class: 'pannello'}, slitta, el('div', {class: 'estremi'}, el('span', {}, '20 Hz'), el('span', {}, '20 kHz')),
      riga(passi.map(([t, v]) => btn(t, v))), riga(pronte.map(([v, t]) => btn(t, () => metti(v), {colore: 'gray'}))),
      segmenti('Forma d\'onda', ['Sinusoide', 'Quadra', 'Triangolo', 'Sega'], onda, (i) => { onda = i; if (voce) { voce.o.type = FORME[i]; forte(); } tela.ridisegna(); }),
      el('div', {class: 'conNome'}, el('span', {}, 'Volume'), cursore('Volume', vol, (v) => { vol = v; forte(); tela.ridisegna(); })), b)),
    mostra() {}, nascondi: ferma, chiudi() { tela.ferma(); },
  };
}

// ---------------------------------------------------------------- Metronomo
const BATTUTE = [1, 2, 3, 4, 6];
export function metronomo() {
  let bpm = dati.leggi('bpm', 100), tempi = dati.leggi('tempi', 4), suona = null, colpi = [], acceso = -1, lampo = 0, ultimo = null, tocchi = [];
  const nome = (b) => (b < 60 ? 'Largo' : b < 76 ? 'Adagio' : b < 108 ? 'Andante' : b < 120 ? 'Moderato' : b < 168 ? 'Allegro' : 'Presto');
  const tela = new Tela((x, w, h, dt) => {
    let bp = null;
    if (suona) {
      const ora = suona.c.currentTime - (suona.c.outputLatency || 0);
      while (colpi.length && colpi[0].t <= ora) { ultimo = colpi.shift(); acceso = ultimo.n % tempi; lampo = 1; if (acceso === 0) vibra(); }
      if (ultimo) bp = ultimo.n + stringi((ora - ultimo.t) / (60 / bpm), 0, 1);
    }
    lampo = Math.max(0, lampo - dt * 4);
    const px = w / 2, py = h * .92, l = h * .66;
    x.strokeStyle = P.sep; x.lineWidth = 1.5; arco(x, px, py, l, -120, 60);
    x.save(); ruota(x, bp == null ? 0 : 28 * Math.cos(Math.PI * bp), px, py);
    x.strokeStyle = P.label; x.lineWidth = 4; linea(x, px, py, px, py - l);
    x.fillStyle = P.accent; riquadro(x, px - 16, py - l * (.35 + .55 * (240 - bpm) / 210) - 10, 32, 20, 5); x.fill();
    x.restore();
    x.fillStyle = P.card2; cerchio(x, px, py, 10, true);
    for (let i = 0; i < tempi; i++) {
      const su = suona && i === acceso;
      x.fillStyle = su ? (i === 0 && tempi > 1 ? P.accent : P.label) : P.label3;
      cerchio(x, px - (tempi - 1) * 14 + i * 28, h * .06 + 9, 9 * (su ? 1 + .35 * lampo : 1), true);
    }
    return !!suona;
  }, 'Pendolo del metronomo');
  function programma() {                                        // si prenotano i colpi in anticipo sull'orologio dell'audio: il tempo non dipende dalla pagina
    const c = suona.c;
    if (c.state !== 'running') return;
    if (suona.poi < c.currentTime - .2) suona.poi = c.currentTime + .05;
    while (suona.poi < c.currentTime + .15) {
      const forte = tempi > 1 && suona.n % tempi === 0, o = c.createOscillator(), g = c.createGain(), t = suona.poi;
      o.frequency.value = forte ? 1760 : 1100;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(forte ? .9 : .65, t + .001); g.gain.exponentialRampToValueAtTime(.0005, t + .055);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + .06);
      colpi.push({t, n: suona.n++}); suona.poi += 60 / bpm;
    }
  }
  const b = tondo(() => {
    if (suona) { ferma(); return; }
    const c = audio(); suona = {c, poi: c.currentTime + .1, n: 0, id: 0}; colpi = []; ultimo = null; acceso = -1;
    suona.id = setInterval(programma, 25); programma(); b.stato(true); tela.ridisegna();
  });
  function ferma() { if (!suona) return; clearInterval(suona.id); suona = null; ultimo = null; acceso = -1; b.stato(false); tela.ridisegna(); }
  const grande = el('b', {class: 'numerone'}), sotto = el('p', {class: 'nota'}), slitta = cursore('Battiti al minuto', 0, (v) => metti(30 + v * 210, false));
  function metti(v, sposta = true) { bpm = stringi(Math.round(v), 30, 240); dati.scrivi('bpm', bpm); testo(grande, String(bpm)); testo(sotto, nome(bpm) + ' · BPM'); if (sposta) slitta.metti((bpm - 30) / 210); tela.ridisegna(); }
  metti(bpm);
  function tocco() {
    const t = performance.now();
    if (tocchi.length && t - tocchi[tocchi.length - 1] > 2000) tocchi = [];
    tocchi = [...tocchi, t].slice(-6); vibra();
    if (tocchi.length > 1) metti(60000 * (tocchi.length - 1) / (t - tocchi[0]));
  }
  const bt = btn('Tap', () => {}, {classe: 'largo'});
  bt.addEventListener('pointerdown', tocco);
  bt.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) tocco(); });
  return {
    nodo: el('div', {class: 'strumento'}, el('div', {class: 'meta'}, el('div', {class: 'testata'}, grande, sotto), tela.nodo), el('div', {class: 'pannello'},
      el('div', {class: 'conNome'}, btn('−', () => metti(bpm - 1), {classe: 'corto'}), slitta, btn('+', () => metti(bpm + 1), {classe: 'corto'})),
      segmenti('Battuta', ['1', '2/4', '3/4', '4/4', '6/8'], Math.max(0, BATTUTE.indexOf(tempi)), (i) => { tempi = BATTUTE[i]; dati.scrivi('tempi', tempi); tela.ridisegna(); }),
      el('div', {class: 'tre'}, bt, b, el('span')))),
    mostra() {}, nascondi: ferma, chiudi() { tela.ferma(); },
  };
}
