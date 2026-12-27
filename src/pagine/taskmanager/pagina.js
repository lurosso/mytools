import { $, $$, tela, ciclo, punta, limita, mix, dolce, spezza, fermo, caso, rett } from '../js/nucleo.js';

// titolo che si scrive da solo, come in un terminale morbido
if (!fermo) spezza($('h1')).forEach((l, i) => l.animate([{ opacity: 0, filter: 'blur(7px)' }, { opacity: .35, filter: 'blur(1px)', offset: .5 }, { opacity: 1, filter: 'none' }], { duration: 620, delay: 350 + i * 62, fill: 'backwards', easing: 'ease-out' }));

const N = limita(navigator.hardwareConcurrency || 8, 4, 24), q = tela($('#gradini')), scala = $('#scala'), carico = $('#carico');
$('#core').textContent = navigator.hardwareConcurrency || '8';
const r = caso(77), semi = Array.from({ length: N }, () => [r() * 9, .5 + r() * 1.3, r()]), liv = new Float32Array(N).fill(1.1), luci = Array.from({ length: 7 }, (_, i) => ({ s: i / 7, v: .045 + r() * .05, l: 90 + r() * 170 }));
let calma = 0, onda = -9, media = 0, scritta = -1;
// la sfumatura delle colonne e l'alone dei lampi si dipingono una volta e poi si stirano
const striscia = document.createElement('canvas'), alone = document.createElement('canvas'); striscia.width = 1; striscia.height = 256; alone.width = alone.height = 140;
{ let x = striscia.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,122,61,.34)'); g.addColorStop(.35, 'rgba(255,77,122,.10)'); g.addColorStop(1, 'rgba(255,77,122,0)'); x.fillStyle = g; x.fillRect(0, 0, 1, 256); x = alone.getContext('2d'); g = x.createRadialGradient(70, 70, 0, 70, 70, 70); g.addColorStop(0, 'rgba(255,200,150,.30)'); g.addColorStop(1, 'rgba(255,120,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 140, 140); }
const PRISMA = [[-16, '255,60,40'], [-6, '255,190,60'], [4, '120,255,170'], [14, '80,140,255']], FORZA = Array.from({ length: 7 }, (_, k) => Math.sin((k + .5) / 14 * Math.PI) ** 2);

ciclo(scala, (t, dt) => {
  const { x, w, h } = q, cw = w / N, c = (N - 1) / 2, px = punta.sx - rett(scala).left; x.clearRect(0, 0, w, h);
  calma = Math.max(0, calma - dt * .09); let somma = 0; const pt = [];
  for (let i = 0; i < N; i++) {
    const d = c ? Math.abs(i - c) / c : 1, [a, f, k] = semi[i], u = .5 + .5 * Math.sin(t * f + a) * Math.sin(t * f * .37 + a * 2);
    const vicino = Math.exp(-(((i + .5) * cw - px) ** 2) / (cw * cw * 3)) * .13, base = mix(.80, .30, d) - (u - .5) * .13 - vicino - k * .02;
    const giu = limita((t - onda - (1 - d) * .45) * 2.4) * calma; const m = mix(base, .93, dolce(giu)); liv[i] = mix(liv[i], m, 1 - Math.exp(-dt * 6));
    somma += limita((.96 - liv[i]) / .66); const y = liv[i] * h; pt.push([i * cw, y], [(i + 1) * cw, y]);
    x.drawImage(striscia, i * cw, y, cw + .5, h - y);
    x.fillStyle = 'rgba(245,241,236,.07)'; x.fillRect(i * cw, y, 1, h - y);
  }
  x.beginPath(); pt.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.lineWidth = 1.2; x.strokeStyle = 'rgba(255,190,150,.42)'; x.stroke();
  // lampi di luce che corrono sul bordo dei gradini, scomposti come in un prisma
  const seg = [0]; for (let i = 1; i < pt.length; i++) seg.push(seg[i - 1] + Math.hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1])); const tot = seg.at(-1);
  const su = s => { s = limita(s, 0, tot); let a = 1, z = seg.length - 1; while (a < z) { const m = (a + z) >> 1; seg[m] < s ? a = m + 1 : z = m; } const i = a, k = (s - seg[i - 1]) / (seg[i] - seg[i - 1] || 1); return [mix(pt[i - 1][0], pt[i][0], k), mix(pt[i - 1][1], pt[i][1], k)]; };
  x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  // i tratti con lo stesso colore e la stessa forza si tracciano insieme: 28 passate al posto di quasi 400
  const vie = PRISMA.map(() => FORZA.map(() => new Path2D()));
  for (const [n, l] of luci.entries()) {
    if (!fermo) l.s += l.v * dt * (1 + calma * 2) * (n % 2 ? -1 : 1); const p = ((l.s % 1.2) + 1.2) % 1.2 / 1.2 * (tot + l.l * 2) - l.l;
    PRISMA.forEach(([o], c) => { let a = su(p + o - .5 * l.l); for (let k = 0; k < 14; k++) { const b = su(p + o + ((k + 1) / 14 - .5) * l.l); if (a[0] !== b[0] || a[1] !== b[1]) { const v = vie[c][k < 7 ? k : 13 - k]; v.moveTo(a[0], a[1]); v.lineTo(b[0], b[1]); } a = b; } });
    const [a, b] = su(p); x.drawImage(alone, a - 70, b - 70);
  }
  PRISMA.forEach(([, col], c) => FORZA.forEach((e, k) => { x.lineWidth = 1 + e * 2.6; x.strokeStyle = `rgba(${col},${e * .72})`; x.stroke(vie[c][k]); }));
  x.globalCompositeOperation = 'source-over'; media = mix(media, somma / N * 100, 1 - Math.exp(-dt * 5)); const n = Math.round(media); if (n !== scritta) carico.textContent = scritta = n;
});
$('#boost').addEventListener('click', () => { calma = 1; onda = fermo ? 6 : performance.now() / 1000; $('#nota').textContent = 'Simulazione. Sul telefono il Boost chiude davvero le app in background, e scegli tu quali.'; });

const voci = $$('.modi-tm li'), mostra = m => { voci.forEach((l, i) => setTimeout(() => l.classList.toggle('on', +l.dataset.l <= m), fermo ? 0 : i * 45)); $$('.leva button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.m === m))); $('#cosa-serve').textContent = m ? 'La modalità avanzata si attiva una volta dal computer con il debug USB, senza root. Dopo ogni riavvio il comando da ripetere è scritto nell’app.' : 'La modalità base funziona subito, senza computer e senza permessi speciali.'; };
$$('.leva button').forEach(b => b.addEventListener('click', () => mostra(+b.dataset.m))); mostra(0);

// dati veri del visitatore, ognuno con la sua fonte
const tb = $('#veri'), riga = (n, v, f) => { const tr = document.createElement('tr'); for (const [i, s] of [n, v ?? 'non disponibile', f].entries()) { const td = document.createElement(i ? 'td' : 'th'); if (!i) td.scope = 'row'; if (i === 1 && v == null) td.className = 'no'; td.textContent = s; tr.append(td); } tb.append(tr); return tr; };
riga('Core del processore', navigator.hardwareConcurrency ?? null, 'navigator.hardwareConcurrency');
riga('Memoria RAM', navigator.deviceMemory ? `almeno ${navigator.deviceMemory} GB` : null, 'navigator.deviceMemory');
const bat = riga('Batteria', null, 'navigator.getBattery()'), fot = riga('Fotogrammi al secondo', null, 'requestAnimationFrame');
riga('Uso della CPU', null, 'nessuna: il browser non lo dice, Android sì');
navigator.getBattery?.().then(b => { const s = () => { const c = bat.children[1]; c.className = ''; c.textContent = `${Math.round(b.level * 100)}%${b.charging ? ', in carica' : ''}`; }; s(); b.addEventListener('levelchange', s); b.addEventListener('chargingchange', s); });
let n = 0, t0 = 0; ciclo($('.fonti'), () => { const o = performance.now(); if (o - t0 > 1000) { if (t0 && n > 5) { const c = fot.children[1]; c.className = ''; c.textContent = Math.round(n * 1000 / (o - t0)); } t0 = o; n = 0; } n++; });
