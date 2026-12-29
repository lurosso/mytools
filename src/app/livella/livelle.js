// Livella, livella a tubo, goniometro e bussola: tutto parte dal versore «alto» di moto.su.
import {P, moto, dati, el, num, testo, stringi, giro180, daQuarto, GRADI, misto, alfa, vibra, bip, audio} from './base.js';
import {Tela, linea, cerchio, arco, riquadro, scrivi, ruota, btn, riga} from './disegno.js';

/** Filtro passa-basso sul versore, indipendente dalla frequenza dei sensori. */
class Filtro {
  constructor(tau) { this.tau = tau; this.v = null; this.t = 0; }
  dai(nuovo) {
    const t = performance.now(), k = this.v ? 1 - Math.exp(-Math.min(1000, t - this.t) / 1000 / this.tau) : 1;
    this.v = this.v ? this.v.map((x, i) => x + (nuovo[i] - x) * k) : [...nuovo];
    this.t = t;
  }
}
const asin = (v) => Math.asin(stringi(v, -1, 1)) * GRADI;
const rotolio = (u) => Math.atan2(u[0], u[1]) * GRADI;
/** Dagli assi del telefono a quelli della pagina, se Safari l'ha ruotata. */
function allaPagina(a, b) { const t = moto.giro / GRADI, c = Math.cos(t), s = Math.sin(t); return [a * c - b * s, a * s + b * c]; }

function conMoto(suDati, tela) {
  return {
    async mostra(daTocco) { moto.ascolta.add(suDati); await moto.attiva(daTocco); },
    nascondi() { moto.ascolta.delete(suDati); moto.ferma(); },
    chiudi() { tela.ferma(); },
  };
}
class Molla {
  constructor(k, c) { this.k = k; this.c = c; this.p = this.v = 0; }
  passo(meta, dt) { this.v += (this.k * (meta - this.p) - this.c * this.v) * dt; this.p += this.v * dt; return Math.abs(meta - this.p) + Math.abs(this.v); }
}

// ---------------------------------------------------------------- Livella
export function livella(p) {
  const f = new Filtro(.07);
  let cal = {x: dati.leggi('cx', 0), y: dati.leggi('cy', 0), r: dati.leggi('cz', 0)}, zero = null, blocco = false, bordo = false, passo = 0, primo = null, inBolla = false;
  const bx = new Molla(170, 17), by = new Molla(170, 17);
  let modo = -1, verde = 0;

  const angoli = () => allaPagina(asin(f.v[0]) - cal.x - (zero ? zero.x : 0), asin(f.v[1]) - cal.y - (zero ? zero.y : 0));
  const rot = () => giro180(rotolio(f.v) - cal.r - (zero ? zero.r : 0) - moto.giro);

  const tela = new Tela((x, w, h, dt) => {
    const [ax, ay] = f.v ? angoli() : [0, 0], incl = Math.hypot(ax, ay), r = f.v ? rot() : 0, scarto = daQuarto(r);
    const ok = f.v && (bordo ? Math.abs(scarto) : incl) < .25;
    const mm = bordo ? 1 : 0, vv = ok ? 1 : 0;
    if (modo < 0) modo = mm;
    modo += stringi(mm - modo, -dt * 5, dt * 5);
    verde += stringi(vv - verde, -dt * 6, dt * 6);
    let tx = ax / 15, ty = -ay / 15; const m = Math.hypot(tx, ty);
    if (m > 1) { tx /= m; ty /= m; }
    const moss = bx.passo(tx, dt) + by.passo(ty, dt);
    p.fondo(misto(P.bg, P.green, verde * (1 - modo)), verde * (1 - modo) > .5);
    if (modo < 1) { x.globalAlpha = 1 - modo; piano(x, w, h, ax, ay, incl); }
    if (modo > 0) { x.globalAlpha = modo; taglio(x, w, h, r, scarto); }
    x.globalAlpha = 1;
    return modo !== mm || verde !== vv || moss > .002;
  }, 'Livella a bolla');

  function piano(x, w, h, ax, ay, incl) {
    const largo = w > h * 1.15, R = largo ? Math.min(h * .43, w * .26) : Math.min(w * .42, h * .34), cx = largo ? w * .66 : w / 2, cy = largo ? h / 2 : h * .57, br = R * .27;
    const tx = largo ? w * .2 : cx, dim = Math.min(w, h) * .2;
    scrivi(x, num(incl, 1) + '°', tx, largo ? h * .48 : h * .2, dim, 200, misto(P.label, '#FFFFFF', verde));
    const reticolo = (col) => {
      x.strokeStyle = col; x.lineWidth = 1.4;
      for (const r of [R, R * 2 / 3, R / 3, br + 3]) cerchio(x, cx, cy, r);
      linea(x, cx - R - 10, cy, cx + R + 10, cy); linea(x, cx, cy - R - 10, cx, cy + R + 10);
      for (const i of [1, 2, 3]) scrivi(x, i * 5 + '°', cx + R * i / 3 + 4, cy - 5, 11, 500, col, 'left');
    };
    reticolo(misto(P.label3, 'rgba(255,255,255,0.6)', verde));
    const px = cx + bx.p * R, py = cy + by.p * R;
    x.fillStyle = misto(alfa(P.label, .9), '#FFFFFF', verde);
    cerchio(x, px, py, br, true);
    x.save(); x.beginPath(); x.arc(px, py, br, 0, 7); x.clip(); reticolo(misto(P.bg, P.green, verde)); x.restore();
    const c2 = misto(P.label2, 'rgba(255,255,255,0.9)', verde), t = [`X  ${num(ax, 1, true)}°`, `Y  ${num(ay, 1, true)}°`], y2 = largo ? h * .48 + 34 : Math.min(h - 12, cy + R + 42);
    scrivi(x, t[0], tx - 46, y2, 15, 500, c2); scrivi(x, t[1], tx + 46, y2, 15, 500, c2);
  }

  function taglio(x, w, h, r, scarto) {
    const cx = w / 2, cy = h / 2, G = Math.hypot(w, h), k = Math.round(r / 90), dim = Math.min(w, h) * .26;
    x.save(); ruota(x, r, cx, cy);
    x.fillStyle = misto(alfa(P.label, .92), P.green, verde);
    x.fillRect(cx - G, cy, 2 * G, G);
    x.restore();
    for (const sotto of [0, 1]) {                              // il numero cambia colore dove l'orizzonte lo taglia
      x.save(); ruota(x, r, cx, cy);
      x.beginPath(); x.rect(cx - G, sotto ? cy : cy - G, 2 * G, G); x.clip();
      ruota(x, 90 * k - r, cx, cy);
      scrivi(x, num(Math.abs(scarto), 1) + '°', cx, cy + dim * .35, dim, 200, sotto ? (verde > .5 ? '#FFFFFF' : P.bg) : P.label);
      x.restore();
    }
  }

  const nota = el('p', {class: 'nota', role: 'status'});
  const bz = btn('Zero', () => { if (!f.v) return; zero = zero ? null : {x: asin(f.v[0]) - cal.x, y: asin(f.v[1]) - cal.y, r: rotolio(f.v) - cal.r - moto.giro}; aggiorna(); }, {premuto: false});
  const bb = btn('Blocca', () => { blocco = !blocco; aggiorna(); }, {premuto: false});
  const bc = btn('Calibra', calibra);
  function aggiorna() {
    bz.premi(!!zero, zero ? 'Zero attivo' : 'Zero');
    bb.premi(blocco, blocco ? 'Bloccata' : 'Blocca');
    testo(bc, ['Calibra', 'Avanti', 'Fine'][passo]); bc.tinta(passo ? 'orange' : 'accent'); bc.classList.toggle('pieno', passo > 0);
    testo(nota, passo === 1 ? 'Calibrazione 1 di 2 · Appoggia il telefono e tocca Avanti'
      : passo === 2 ? 'Calibrazione 2 di 2 · Giralo di 180° nello stesso punto e tocca Fine'
        : blocco ? 'Lettura bloccata' : zero ? 'Misura relativa all\'inclinazione salvata'
          : bordo ? 'Appoggia un bordo del telefono' : 'Appoggia il telefono sulla superficie');
    tela.ridisegna();
  }
  function calibra() {
    if (!f.v) return;
    const g = {x: asin(f.v[0]), y: asin(f.v[1]), r: daQuarto(rotolio(f.v))};
    if (passo === 0) { passo = 1; zero = null; blocco = false; } else if (passo === 1) { primo = {...g, bordo}; passo = 2; vibra('successo'); } else {
      if (primo.bordo !== bordo) { passo = 1; aggiorna(); testo(nota, 'Le due misure vanno fatte nella stessa posizione: ricomincia e tocca Avanti'); return; }
      if (bordo) { cal.r = (primo.r + g.r) / 2; dati.scrivi('cz', cal.r); } else { cal.x = (primo.x + g.x) / 2; cal.y = (primo.y + g.y) / 2; dati.scrivi('cx', cal.x); dati.scrivi('cy', cal.y); }
      passo = 0; vibra('successo');
    }
    aggiorna();
  }
  aggiorna();

  const base = conMoto((che) => {
    if (che !== 'su' || (blocco && f.v)) return;
    f.dai(moto.su);
    const z = Math.abs(f.v[2]), era = bordo;
    if (bordo && z > .8) bordo = false; else if (!bordo && z < .6) bordo = true;
    if (era !== bordo && !passo) aggiorna();
    const ok = (bordo ? Math.abs(daQuarto(rot())) : Math.hypot(...angoli())) < .25;
    if (ok && !inBolla) { vibra('successo'); if (dati.leggi('bip', false)) bip(1320, .12); }
    inBolla = ok;
    tela.ridisegna();
  }, tela);
  return {...base, async mostra(t) { if (t && dati.leggi('bip', false)) audio(); await base.mostra(t); }, nodo: el('div', {class: 'strumento'}, tela.nodo, el('div', {class: 'pannello'}, nota, riga(bz, bb, bc)))};
}

// ---------------------------------------------------------------- Livella a tubo
export function tubo() {
  const f = new Filtro(.1), ml = new Molla(160, 16), mc = new Molla(160, 16);
  let zero = null, blocco = false, bene = [false, false];
  // inclinazione dell'asse corto (0) e di quello lungo (1) del telefono
  const ang = (i) => (f.v ? asin(f.v[i]) - dati.leggi(i ? 'cy' : 'cx', 0) - (zero ? zero[i] : 0) : 0);
  const tela = new Tela((x, w, h, dt) => {
    const oriz = Math.abs(moto.giro) === 90, corto = ang(0), lungo = ang(1), verso = oriz ? (moto.giro === 90 ? -1 : 1) : 1;
    // la bolla sale: in verticale il lato alto dell'asse lungo è in cima, in orizzontale finisce a sinistra o a destra
    const m = ml.passo(oriz ? verso * Math.tanh(lungo / 2.5) : -Math.tanh(lungo / 2.5), dt) + mc.passo(oriz ? verso * Math.tanh(corto / 2.5) : Math.tanh(corto / 2.5), dt);
    const okL = Math.abs(lungo) < .2, okC = Math.abs(corto) < .2;
    if (oriz) {
      const lw = w * .6, sp = Math.min(h * .24, 74), sh = Math.min(h * .8, lw * .7);
      fiala(x, w * .06, h * .3 - sp / 2, lw, sp, ml.p, okL, Math.abs(lungo) < 45);
      fiala(x, w * .84 - sp * .4, h / 2 - sh / 2, sp * .8, sh, mc.p, okC, Math.abs(corto) < 45);
      lettura(x, w * .21, h * .74, 0, 'ASSE LUNGO', lungo, w); lettura(x, w * .5, h * .74, 0, 'ASSE CORTO', corto, w);
    } else {
      const k = f.v && Math.abs(f.v[2]) < .6 ? Math.round(rotolio(f.v) / 90) : 0, sp = Math.min(w * .2, 78), su = h * .05, giu = h * .7, cw = Math.min(w * .62, (giu - su) * .75);
      fiala(x, w / 2 - sp / 2, su, sp, giu - su, ml.p, okL, Math.abs(lungo) < 45);
      fiala(x, w / 2 - cw / 2, h * .835 - sp * .4, cw, sp * .8, mc.p, okC, Math.abs(corto) < 45);
      const lx = (w / 2 - sp / 2) / 2;
      lettura(x, lx, (su + giu) / 2, k, 'ASSE LUNGO', lungo, w); lettura(x, w - lx, (su + giu) / 2, k, 'ASSE CORTO', corto, w);
    }
    return m > .002;
  }, 'Livella a tubo');

  function lettura(x, a, b, k, titolo, v, w) {
    const d = Math.min(44, w * .11), t = Math.abs(Math.tan(v / GRADI));
    x.save(); ruota(x, 90 * k, a, b);
    x.globalAlpha = Math.abs(v) < 45 ? 1 : .35;
    scrivi(x, titolo, a, b - d * .9, 12, 600, P.label2);
    scrivi(x, num(Math.abs(v), 1) + '°', a, b + d * .3, d, 300, Math.abs(v) < .2 ? P.green : P.label);
    scrivi(x, Math.abs(v) < 45 ? num(t * 100, 1) + '%' : 'oltre 45°', a, b + d * .3 + 24, 14, 500, P.label2);
    if (Math.abs(v) < 45) scrivi(x, num(t * 1000) + ' mm/m', a, b + d * .3 + 44, 14, 500, P.label2);
    x.restore();
  }
  function fiala(x, l, t, w, h, pos, ok, buona) {
    const vert = h > w, sp = vert ? w : h, lu = vert ? h : w, c = ok ? P.green : misto(P.yellow, P.green, .5);
    x.save(); x.globalAlpha = buona ? 1 : .35;
    const g = vert ? x.createLinearGradient(l, 0, l + w, 0) : x.createLinearGradient(0, t, 0, t + h);
    g.addColorStop(0, misto(c, '#000000', .12)); g.addColorStop(.35, misto(c, '#FFFFFF', .35)); g.addColorStop(.6, c); g.addColorStop(1, misto(c, '#000000', .15));
    riquadro(x, l, t, w, h, sp / 2); x.fillStyle = g; x.fill();
    const bl = Math.max(sp * 1.1, lu * .2), corsa = (lu - bl) / 2 - sp * .12, cx = l + w / 2, cy = t + h / 2, m = sp * .14, q = stringi(pos, -1, 1) * corsa;
    if (vert) riquadro(x, l + m, cy + q - bl / 2, w - 2 * m, bl, sp * .36); else riquadro(x, cx + q - bl / 2, t + m, bl, h - 2 * m, sp * .36);
    x.fillStyle = 'rgba(255,255,255,.9)'; x.fill();
    x.strokeStyle = ok ? '#FFFFFF' : 'rgba(0,0,0,.75)'; x.lineWidth = 2;
    for (const s of [-1, 1]) { const o = s * (bl / 2 + 3); if (vert) linea(x, l + 3, cy + o, l + w - 3, cy + o); else linea(x, cx + o, t + 3, cx + o, t + h - 3); }
    riquadro(x, l, t, w, h, sp / 2); x.strokeStyle = P.label3; x.lineWidth = 1.5; x.stroke();
    x.restore();
  }
  const bz = btn('Zero', () => { if (!f.v) return; if (zero) zero = null; else { const a = [ang(0), ang(1)]; zero = a; } bz.premi(!!zero, zero ? 'Zero attivo' : 'Zero'); tela.ridisegna(); }, {premuto: false});
  const bb = btn('Blocca', () => { blocco = !blocco; bb.premi(blocco, blocco ? 'Bloccata' : 'Blocca'); }, {premuto: false});
  return {...conMoto((che) => {
    if (che !== 'su' || (blocco && f.v)) return;
    f.dai(moto.su);
    const ora = [Math.abs(ang(0)) < .2, Math.abs(ang(1)) < .2];
    if ((ora[0] && !bene[0]) || (ora[1] && !bene[1])) vibra('successo');
    bene = ora;
    tela.ridisegna();
  }, tela), nodo: el('div', {class: 'strumento'}, tela.nodo, el('div', {class: 'pannello'}, riga(bz, bb)))};
}

// ---------------------------------------------------------------- Goniometro
export function goniometro() {
  const f = new Filtro(.1);
  let rif = null, blocco = false, piatto = false, filo = 0, vFilo = 0;
  const grezzo = () => (piatto ? Math.acos(stringi(Math.abs(f.v[2]), 0, 1)) * GRADI : rotolio(f.v));
  const angolo = () => (f.v ? giro180(grezzo() - (rif ?? 0)) : 0);
  // Il quadrante si disegna negli assi del telefono: così l'angolo non salta quando Safari ruota la pagina
  const tela = new Tela((x, w, h, dt) => {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .43, an = angolo(), r = f.v && !piatto ? rotolio(f.v) : 0;
    const d = giro180(r - filo);
    vFilo += (60 * d - 5 * vFilo) * dt; filo += vFilo * dt;
    x.fillStyle = P.card; cerchio(x, cx, cy, R + 8, true);
    x.save(); ruota(x, -moto.giro, cx, cy);
    x.save(); ruota(x, r, cx, cy);
    for (let i = 0; i < 360; i++) {
      const t = (i - 90) / GRADI, c = Math.cos(t), s = Math.sin(t), dieci = i % 10 === 0, cinque = i % 5 === 0, q = R * (dieci ? .86 : cinque ? .9 : .94);
      x.strokeStyle = dieci ? P.label : cinque ? P.label2 : P.label3; x.lineWidth = dieci ? 2 : cinque ? 1.5 : 1;
      linea(x, cx + c * q, cy + s * q, cx + c * R, cy + s * R);
      if (i % 30 === 0) { x.save(); ruota(x, i, cx, cy); scrivi(x, String(i <= 180 ? i : 360 - i), cx, cy - R * .74, 12, 500, P.label2); x.restore(); }
    }
    x.restore();
    x.strokeStyle = rif == null ? P.accent : P.orange; x.lineWidth = 6;
    if (Math.abs(an) > .05) arco(x, cx, cy, R * .6, -90, an);
    if (!piatto) {
      x.save(); ruota(x, filo, cx, cy);
      x.strokeStyle = x.fillStyle = P.orange; x.lineWidth = 2;
      linea(x, cx, cy, cx, cy + R * .8); cerchio(x, cx, cy + R * .8, 7, true);
      x.restore();
    }
    x.fillStyle = P.red; x.beginPath(); x.moveTo(cx, cy - R + 2); x.lineTo(cx - 8, cy - R - 14); x.lineTo(cx + 8, cy - R - 14); x.fill();
    x.restore();
    x.fillStyle = P.card; cerchio(x, cx, cy, R * .42, true);
    x.save(); ruota(x, piatto ? 0 : 90 * Math.round(giro180(r - moto.giro) / 90), cx, cy);
    const dim = R * .3;
    scrivi(x, num(Math.abs(an), 1) + '°', cx, cy + dim * .4, dim, 300, P.label);
    scrivi(x, piatto ? 'PENDENZA' : rif == null ? 'ROTAZIONE' : 'RELATIVO', cx, cy - dim * .62, 12, 600, P.label2);
    x.restore();
    return Math.abs(d) + Math.abs(vFilo) > .05;
  }, 'Goniometro');
  const nota = el('p', {class: 'nota'}, '\u00a0');
  const pend = (g) => (g > 89.9 && g < 90.1 ? '∞' : num(Math.abs(Math.tan(g / GRADI)) * 100, 1) + '%');
  const bz = btn('Zero', () => { if (!f.v) return; rif = rif == null ? grezzo() : null; bz.premi(rif != null, rif != null ? 'Zero attivo' : 'Zero'); tela.ridisegna(); }, {premuto: false});
  const bb = btn('Blocca', () => { blocco = !blocco; bb.premi(blocco, blocco ? 'Bloccato' : 'Blocca'); }, {premuto: false});
  return {...conMoto((che) => {
    if (che !== 'su' || (blocco && f.v)) return;
    f.dai(moto.su);
    const z = Math.abs(f.v[2]);
    if (piatto && z < .6) piatto = false; else if (!piatto && z > .8) piatto = true;
    const a = Math.abs(angolo());
    testo(nota, piatto ? `Pendenza della superficie ${pend(a)}` : `Pendenza ${pend(a)} · Complementare ${num(Math.abs(90 - a), 1)}°`);
    tela.ridisegna();
  }, tela), nodo: el('div', {class: 'strumento'}, tela.nodo, el('div', {class: 'pannello'}, nota, riga(bz, bb)))};
}

// ---------------------------------------------------------------- Bussola
const DIR = ['Nord', 'Nord-Est', 'Est', 'Sud-Est', 'Sud', 'Sud-Ovest', 'Ovest', 'Nord-Ovest'];
export function bussola(p) {
  let mostrata = null, rotta = null, bx = 0, by = 0, ultima = null, atteso = 0;
  const rotolo = () => (moto.nord == null ? null : (moto.nord + moto.giro + 360) % 360);
  const tela = new Tela((x, w, h, dt) => {
    const n = rotolo(), largo = w > h * 1.15, cx = largo ? w * .66 : w / 2, cy = largo ? h * .54 : h * .58, R = largo ? h * .4 : Math.min(w * .4, h * .32, h * .45 - 66), tx = largo ? w * .2 : cx, ty = largo ? h * .5 : h * .13;
    let d = 0;
    if (n != null) { if (mostrata == null) mostrata = n; d = giro180(n - mostrata); mostrata = (mostrata + d * Math.min(1, dt * 9) + 360) % 360; }
    const a = mostrata ?? 0, dim = Math.min(64, h * (largo ? .2 : .1));
    scrivi(x, n == null ? '–' : Math.round(a) % 360 + '°', tx + dim * .12, ty, dim, 200, P.label);
    if (n != null) scrivi(x, DIR[Math.round(a / 45) % 8], tx, ty + 30, 20, 500, P.label2);
    x.strokeStyle = P.label; x.lineWidth = 3.5; linea(x, cx, cy - R - 26, cx, cy - R + 4);
    if (rotta != null) { x.strokeStyle = P.orange; x.lineWidth = 5; arco(x, cx, cy, R + 10, -90, giro180(rotta - a)); }
    x.save(); ruota(x, -a, cx, cy);
    for (let i = 0; i < 360; i += 2) {
      const g = i % 30 === 0;
      x.save(); ruota(x, i, cx, cy);
      x.strokeStyle = g ? P.label : P.label3; x.lineWidth = g ? 2 : 1.2;
      linea(x, cx, cy - R, cx, cy - R + (g ? 16 : 9));
      if (g && i % 90) scrivi(x, String(i), cx, cy - R + 33, 13, 500, P.label2);
      if (i % 90 === 0) scrivi(x, 'NESO'[i / 90], cx, cy - R + 42, 22, 600, i ? P.label : P.red);
      x.restore();
    }
    x.fillStyle = P.red; x.beginPath(); x.moveTo(cx, cy - R - 12); x.lineTo(cx - 7, cy - R - 2); x.lineTo(cx + 7, cy - R - 2); x.fill();
    if (rotta != null) { x.save(); ruota(x, rotta, cx, cy); x.fillStyle = P.orange; cerchio(x, cx, cy - R - 10, 6, true); x.restore(); }
    x.restore();
    const cr = R * .42;
    x.strokeStyle = P.label3; x.lineWidth = 1; linea(x, cx - cr, cy, cx + cr, cy); linea(x, cx, cy - cr, cx, cy + cr);
    let mx = 0, my = 0;
    if (moto.su && Math.abs(moto.su[2]) >= .5) { const [ux, uy] = allaPagina(moto.su[0], moto.su[1]); mx = stringi(ux * 4, -1, 1); my = stringi(-uy * 4, -1, 1); }
    bx += (mx - bx) * Math.min(1, dt * 8); by += (my - by) * Math.min(1, dt * 8);
    x.fillStyle = Math.hypot(bx, by) < .06 ? alfa(P.green, .85) : alfa(P.label, .22);
    cerchio(x, cx + bx * cr, cy + by * cr, 16, true);
    return Math.abs(d) > .05 || Math.abs(mx - bx) + Math.abs(my - by) > .003;
  }, 'Bussola');
  const nota = el('p', {class: 'nota', role: 'status'}, '\u00a0');
  const bt = btn('Blocca la rotta', () => { const n = rotolo(); if (rotta == null && n == null) return; rotta = rotta == null ? n : null; bt.premi(rotta != null, rotta != null ? `Rotta ${Math.round(rotta) % 360}° bloccata` : 'Blocca la rotta'); vibra('successo'); tela.ridisegna(); }, {premuto: false});
  const base = conMoto((che) => {
    if (che !== 'su') return;
    const n = rotolo();
    if (n == null) {                                            // qualche evento senza nord all'inizio è normale
      if (++atteso === 90) testo(nota, 'Questo dispositivo non dà la direzione del nord: la bussola funziona solo su iPhone.');
    } else {
      atteso = 0;
      if (ultima != null && Math.floor(n / 30) !== Math.floor(ultima / 30) && Math.abs(giro180(n - ultima)) < 20) vibra();
      ultima = n;
      testo(nota, moto.errNord < 0 || moto.errNord > 25 ? 'Precisione bassa: muovi il telefono disegnando un 8 nell\'aria'
        : Math.abs(moto.su[2]) < .5 ? 'Tieni il telefono in piano, con lo schermo verso l\'alto' : `Nord magnetico · precisione ±${num(moto.errNord)}°`);
    }
    tela.ridisegna();
  }, tela);
  return {...base, nodo: el('div', {class: 'strumento'}, tela.nodo, el('div', {class: 'pannello'}, nota, riga(bt)))};
}
