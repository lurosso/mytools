import { $, $$, ciclo, punta, limita, mix, dolce, fermo, tela, vetro, spezza, audio, rett, desta, poi } from '../js/nucleo.js';

// ------------------------------------------------------------------ il mare: cinque onde, dalla piu' lontana alla riva. Ognuna e' uno strumento
const ONDE = [ // colore in cresta e sotto, altezza sullo schermo, ampiezza, lunghezza, velocita'
  { c: '#ffb08c', d: '#ff9d7a', y: .5, a: 9, l: 520, v: 16 }, { c: '#e06d5f', d: '#c95a55', y: .57, a: 14, l: 430, v: -22 }, { c: '#2c7f86', d: '#1f6871', y: .655, a: 19, l: 560, v: 30 }, { c: '#145561', d: '#0e4450', y: .755, a: 23, l: 660, v: -36 }, { c: '#0a3844', d: '#06222b', y: .86, a: 27, l: 780, v: 44 }];
const MARE = `
uniform float Q, D, PX; uniform vec2 N; uniform vec4 L[5], S; uniform vec3 C[5], E[5]; uniform highp sampler2D H; // L: quota, ampiezza, passo, fase. S: sole (x, y, raggio), larghezza
float mossa(float x) { float q = clamp(x / PX, 0., N.x - 1.001); int i = int(q); return mix(texelFetch(H, ivec2(i, 0), 0).r, texelFetch(H, ivec2(i + 1, 0), 0).r, fract(q)); }
float forma(int i, float x) { vec4 l = L[i]; float n = float(i); return l.x - (sin(x * l.z + l.w) * .62 + sin(x * l.z * 2.3 - l.w * 1.4 + n) * .24 + sin(x * l.z * .47 + l.w * .6 + n * 2.) * .5) * l.y; }
float bordo(float d, float f) { float s = dFdx(f) * D; return clamp(d * D / sqrt(1. + s * s) + .5, 0., 1.); }
vec4 onda(int i, vec2 q, float su) { float f = forma(i, q.x) + su, y = q.y - f; vec3 k = mix(C[i], E[i], clamp((q.y - L[i].x + L[i].y) / (L[i].y + N.y * .2), 0., 1.)); float v = (q.x - S.x) / (S.w * .3); k += vec3(1., .78, .6) * smoothstep(7., 0., y) * exp(-v * v) * .2; return vec4(k, bordo(y, f)); }
void main() {
  vec2 q = vec2(uv.x, 1. - uv.y) * R / D; float m = mossa(q.x), h = N.y; vec4 w;
  if (Q < .5) {
    vec3 k = mix(vec3(1., .541, .42), vec3(1., .816, .639), clamp(q.y / (h * .62), 0., 1.)); k = mix(k, vec3(1., .953, .886), clamp(.5 - (length(q - S.xy) - S.z) * D, 0., 1.));
    w = onda(0, q, 0.); k = mix(k, w.rgb, w.a);
    for (int i = 0; i < 9; i++) { float n = float(i), y = h * (.505 + n * .012), l = S.z * (1.5 - n * .1) * (.7 + .3 * sin(T * 1.3 + n * 2.)); vec2 p = abs(q - vec2(S.x + sin(T + n) * 9., y + 1.7)) - vec2(l * .5 - 1.7, 0.); k = mix(k, vec3(1., .953, .886), clamp(.5 - (length(max(p, 0.)) - 1.7) * D, 0., 1.) * .5 * w.a); }
    w = onda(1, q, 0.); k = mix(k, w.rgb, w.a); w = onda(2, q, m * .35); k = mix(k, w.rgb, w.a); o = vec4(k, 1.);
  } else {
    w = onda(3, q, m * .7); vec4 k = vec4(w.rgb, 1.) * w.a; w = onda(4, q, m); k = mix(k, vec4(w.rgb, 1.), w.a);
    float f = forma(4, q.x) + m + 9. + sin(q.x * .02 + T) * 3.; k.rgb = mix(k.rgb, vec3(1., .953, .886), bordo(1.25 - abs(q.y - f), f) * .55); o = k;
  }
}`;
const mare = $('#mare'), vetri = [vetro($('#fondale'), MARE, { max: 1.5 }), vetro($('#riva'), MARE, { max: 1.5, alfa: true })], riva = $('#riva'), lettere = spezza($('#boe')), bott = $$('#onde button'), bS = $('#suona'), F = { w: 0, h: 0 }; let lar = [], LH = 200, x0 = 0, gonfi = ONDE.map(() => 0), N = 0, H = null, VH = null; const PASSO = 9;
const tinta = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), CC = new Float32Array(ONDE.flatMap(o => tinta(o.c))), CD = new Float32Array(ONDE.flatMap(o => tinta(o.d))), LL = new Float32Array(20);
const misura = () => { const w = F.w = mare.clientWidth, h = F.h = mare.clientHeight; LH = Math.min(w * (w < 760 ? .245 : .232), h * .44); mare.style.setProperty('--lh', LH + 'px'); lar = lettere.map(l => l.offsetWidth); x0 = (w - lar.reduce((a, b) => a + b, 0)) / 2; const n = Math.ceil(w / PASSO) + 2; if (n !== N) { N = n; H = new Float32Array(N); VH = new Float32Array(N); } desta(); }; misura(); { const o = new ResizeObserver(misura); for (const e of [mare, ...lettere]) o.observe(e); } // le lettere cambiano larghezza da sole quando arriva il loro carattere
for (const v of vetri) if (v) { const g = v.g; v.acqua = g.createTexture(); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, v.acqua); for (const [k, q] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, q); }
const forma = (o, i, x, t) => { const g = 1 + gonfi[i] * 1.5, k = Math.PI * 2 / o.l, p = t * o.v * k; return F.h * o.y - (Math.sin(x * k + p) * .62 + Math.sin(x * k * 2.3 - p * 1.4 + i) * .24 + Math.sin(x * k * .47 + p * .6 + i * 2) * .5) * o.a * g; };
/** L'acqua vicina alla riva risponde al dito: ogni punto tira i vicini. */
const mossa = x => { const q = limita(x / PASSO, 0, N - 1.001), i = Math.floor(q); return mix(H[i], H[i + 1], q - i); };
function acqua(dt) { for (let s = 0; s < 2; s++) { for (let i = 0; i < N; i++) { const a = H[i - 1] ?? H[i], b = H[i + 1] ?? H[i]; VH[i] += ((a + b - 2 * H[i]) * 620 - H[i] * 9 - VH[i] * 1.7) * dt / 2; } for (let i = 0; i < N; i++) H[i] = limita(H[i] + VH[i] * dt / 2, -90, 90); } }
const spingi = (x, f, r = 90) => { for (let i = 0; i < N; i++) { const d = (i * PASSO - x) / r; VH[i] += Math.exp(-d * d) * f; } };
const sopraOnda = (px, py, t) => { for (let i = 4; i >= 0; i--) if (py > forma(ONDE[i], i, px, t) - 6) return i; return -1; }; let tempo = 0;

ciclo(mare, (t, dt) => {
  tempo = t; const { w, h } = F, r = rett(mare), mx = punta.sx - r.left, my = punta.sy - r.top, sr = Math.min(w, h) * (w < 760 ? .2 : .19) * (1 + gonfi[0] * .05);
  const liv = livelli(dt); gonfi.forEach((g, i) => { gonfi[i] = g + (liv[i] - g) * (1 - Math.exp(-dt * (liv[i] > g ? 12 : 3.2))); }); acqua(dt); if (my > h * .5 && my < h + 20 && Math.abs(punta.vx) + Math.abs(punta.vy) > 40) spingi(mx, limita(punta.vy * .5 - Math.abs(punta.vx) * .22, -260, 260) * dt * 9);
  ONDE.forEach((o, i) => { const k = Math.PI * 2 / o.l; LL.set([h * o.y, o.a * (1 + gonfi[i] * 1.5), k, (t * o.v * k) % 1256.6370614359173], i * 4); });
  vetri.forEach((v, i) => { if (!v) return; const g = v.g; g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, v.acqua); g.texImage2D(g.TEXTURE_2D, 0, g.R32F, N, 1, 0, g.RED, g.FLOAT, H); v.disegna(t % 1256.6370614359173, { Q: i, D: v.d, PX: PASSO, N: [N, h], L: LL, C: CC, E: CD, S: [w * (w < 760 ? .72 : .74), h * .43 + Math.sin(t * .2) * 6, sr, w], H: 7 }); });
  // le lettere galleggiano tra la terza e la quarta onda: seguono altezza e pendenza dell'acqua
  let px = x0; const o = ONDE[3], quota = q => forma(o, 3, q, t) + mossa(q) * .7; lettere.forEach((l, i) => { const c = px + lar[i] / 2, y = quota(c), p = (quota(c + 42) - quota(c - 42)) / 84; l.style.transform = `translate(${px.toFixed(1)}px,${(y - LH * .84 + Math.sin(t * 1.1 + i * 1.3) * LH * .014).toFixed(1)}px) rotate(${(p * .8).toFixed(4)}rad)`; px += lar[i]; });
});
riva.addEventListener('pointerdown', e => { const r = mare.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, i = sopraOnda(px, py, tempo); if (i < 0) return; spingi(px, 520, 70); if (e.pointerType === 'mouse') alterna(i); }); riva.addEventListener('click', e => { if (e.pointerType === 'mouse') return; const r = mare.getBoundingClientRect(), i = sopraOnda(e.clientX - r.left, e.clientY - r.top, tempo); if (i >= 0) alterna(i); });

// ------------------------------------------------------------------ la musica: cinque parti scritte sul momento, in re maggiore, a 74 battiti
const BATT = 60 / 74, ACC = [[146.83, 220, 277.18, 329.63], [123.47, 185, 246.94, 293.66], [98, 146.83, 246.94, 293.66], [110, 164.81, 220, 277.18]], PENTA = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51]; let S = null, prossimo = 0, passo = 0, taci = false, gioco = null; const accese = [false, false, false, false, false], colpi = [0, 0, 0, 0, 0];
function accendi() {
  if (S) { S.a.resume(); return; } const a = audio(), M = a.createGain(), C = a.createDynamicsCompressor(), eco = a.createDelay(1.2), ritorno = a.createGain(), filtro = a.createBiquadFilter(), Z = a.createGain(); M.gain.value = .55; Z.gain.value = taci ? 0 : 1; M.connect(C).connect(Z).connect(a.destination); eco.delayTime.value = BATT * .75; ritorno.gain.value = .42; filtro.type = 'lowpass'; filtro.frequency.value = 2400; eco.connect(filtro).connect(ritorno).connect(eco); ritorno.connect(M); const vie = [.5, .3, .4, .55, .6].map(v => { const g = a.createGain(); g.gain.value = 0; g.connect(M); g.v = v; return g; }); vie[2].connect(eco); vie[1].connect(eco);
  const n = a.sampleRate * 4, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 6; } const r = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), la = a.createGain(), lf = a.createGain(); r.buffer = b; r.loop = true; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = .5; lfo.frequency.value = .11; la.gain.value = .42; lf.gain.value = 520; lfo.connect(la).connect(g.gain); lfo.connect(lf).connect(f.frequency); r.connect(f).connect(g).connect(vie[0]); r.start(); lfo.start(); S = { a, M, Z, vie, rumore: b, t0: a.currentTime }; prossimo = a.currentTime + .08; passo = 0;
}
const nota = (v, f, t, d, tipo, vol, att = .01) => { const o = S.a.createOscillator(), g = S.a.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(S.vie[v]); o.start(t); o.stop(t + d + .05); return o; };
function scrivi() { // si prenotano le note con mezzo secondo d'anticipo
  while (prossimo < S.a.currentTime + .5) { const t = prossimo, p = passo % 64, c = ACC[Math.floor(p / 16)], seg = (i, q = 1) => setTimeout(() => { colpi[i] = Math.max(colpi[i], q); }, Math.max(0, (t - S.a.currentTime) * 1000));
    if (p % 16 === 0) { c.forEach((f, i) => { for (const s of [-3, 3]) { const o = nota(1, f * 2, t, BATT * 4.6, 'triangle', .1, .7 + i * .12); o.detune.value = s * 2; } }); seg(1); nota(3, c[0] / 2, t, BATT * 3.2, 'sine', .7, .03); nota(3, c[0], t, BATT * 1.6, 'triangle', .16, .02); seg(3); } if (p % 16 === 10) { nota(3, c[0] / 2, t, BATT * 1.2, 'sine', .5, .02); seg(3, .7); }
    if (Math.random() < (p % 4 === 0 ? .62 : p % 2 ? .1 : .34)) { const f = PENTA[Math.floor(Math.random() * PENTA.length)]; nota(2, f, t, 1.1, 'sine', .3, .004); nota(2, f * 2.01, t, .35, 'sine', .07, .002); seg(2, .9); }
    if (p % 8 === 0) { const o = nota(4, 120, t, .34, 'sine', .9, .003); o.frequency.exponentialRampToValueAtTime(44, t + .12); seg(4); } if (p % 4 === 2) { const s = S.a.createBufferSource(), f = S.a.createBiquadFilter(), g = S.a.createGain(); s.buffer = S.rumore; f.type = 'highpass'; f.frequency.value = 5200; g.gain.setValueAtTime(p % 8 === 6 ? .9 : .5, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); s.connect(f).connect(g).connect(S.vie[4]); s.start(t, Math.random() * 3, .12); } prossimo += BATT / 4; passo++; }
}
function livelli(dt) { if (S && accese.some(Boolean)) scrivi(); return colpi.map((c, i) => { colpi[i] = c * Math.exp(-dt * [0, .55, 3.4, 1.3, 5][i]); if (!accese[i]) return 0; return i ? colpi[i] : .55 + .45 * Math.sin((S.a.currentTime - S.t0) * .11 * Math.PI * 2); }); }
function alterna(i, su = !accese[i], daSe) { if (su && taci && !daSe) { gioco?.cedi(); tace(false, .16); } accendi(); if (!accese.some(Boolean)) { prossimo = Math.max(prossimo, S.a.currentTime + .06); } accese[i] = su; S.vie[i].gain.setTargetAtTime(su ? S.vie[i].v : 0, S.a.currentTime, su ? .25 : .18); bott[i].setAttribute('aria-pressed', su); bS.textContent = accese.some(Boolean) ? 'Zittisci il mare' : 'Suona il mare'; }
bott.forEach((b, i) => b.addEventListener('click', () => { alterna(i); spingi(F.w * (.2 + i * .15), 420, 80); })); bS.addEventListener('click', () => { if (accese.some(Boolean)) accese.forEach((a, i) => { if (a) alterna(i, false); }); else [0, 1, 3, 2, 4].forEach((q, i) => setTimeout(() => { if (!accese[q] && (i === 0 || accese.some(Boolean))) alterna(q, true, i); }, i * 1400)); }); document.addEventListener('visibilitychange', () => { if (S) document.hidden ? S.M.gain.setTargetAtTime(0, S.a.currentTime, .1) : S.M.gain.setTargetAtTime(.55, S.a.currentTime, .2); });
new IntersectionObserver(v => { if (S) S.M.gain.setTargetAtTime(v[0].isIntersecting ? .55 : .0001, S.a.currentTime, .3); }).observe(mare);

// ------------------------------------------------------------------ due rive: chi aggiunge un brano lo manda all'altro, sull'onda
const rive = $('#rive'), tel = $('.tel', rive), pc = $('.pc', rive), Z = tela($('#corrente'), { max: 1.75 }); let verso = 1, brani = 2, viaggio = 0, attesa = 1, segnato = false; tel.dataset.n = pc.dataset.n = fermo ? 4 : 2;
const COL = ['#ff8a6b', '#2c7f86', '#fff3e2', '#ffb08c', '#5fb3b3'];
ciclo(rive, (t, dt) => {
  if (!fermo) { if (attesa > 0) { attesa -= dt; if (attesa < .55 && !segnato) { segnato = true; brani = brani % 5 + 1; (verso > 0 ? tel : pc).dataset.n = brani; if (brani === 1) (verso > 0 ? pc : tel).dataset.n = 1; } } else { viaggio += dt / 2.3; if (viaggio >= 1) { (verso > 0 ? pc : tel).dataset.n = brani; viaggio = 0; verso *= -1; attesa = 1.5; segnato = false; } } }
  const { x, w, h } = Z, s = Math.min(1, h / 300), my = h / 2, onda = (q, k) => my + Math.sin(q / s * .0125 - t * 2.1 * verso + k) * h * .13 * dolce(limita(q / (w * .28))) * dolce(limita((w - q) / (w * .28))) + k * 5 * s; x.clearRect(0, 0, w, h); x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 9 * s;
  for (const [k, c] of [[2.4, '#2c7f86'], [0, '#ff8a6b']]) { x.strokeStyle = c; x.beginPath(); for (let q = 6; q <= w - 5; q += 9) x.lineTo(q, onda(q, k)); x.stroke(); }
  if (attesa > 0 && !fermo) return; const u = fermo ? .5 : dolce(viaggio), W = 128 * s, q = mix(-W * .6, w + W * .6, verso > 0 ? u : 1 - u), y = onda(limita(q, 0, w), 0), p = (onda(limita(q + 30 * s, 0, w), 0) - onda(limita(q - 30 * s, 0, w), 0)) / (60 * s);
  x.save(); x.translate(q, y - 40 * s); x.rotate(Math.atan(p) * .9); x.scale(s, s); x.fillStyle = '#fff3e2'; x.beginPath(); x.roundRect(-64, -32, 128, 64, 12); x.fill(); x.fillStyle = COL[brani - 1] === '#fff3e2' ? '#ffb08c' : COL[brani - 1]; x.beginPath(); x.roundRect(-52, -20, 40, 40, 7); x.fill(); x.fillStyle = '#06222b'; x.beginPath(); x.roundRect(0, -13, 50, 8, 4); x.roundRect(0, 5, 32, 8, 4); x.fill(); x.restore();
});

// ------------------------------------------------------------------ Nottiluca, il gioco. Suona o lui o il mare, mai insieme: chi comincia fa tacere l'altro
/** Il mare tace, o può tornare a farsi sentire. Dice quanti millisecondi ci mette. */
function tace(si, tra = 0) { if (taci === si) return 0; taci = si; if (!S) return 0; const g = S.Z.gain, t = S.a.currentTime + tra; g.cancelScheduledValues(t); if (si) { g.setValueAtTime(1, t); g.linearRampToValueAtTime(0, t + .18); } else { g.setValueAtTime(0, t); g.linearRampToValueAtTime(1, t + .5); } return si && accese.some(Boolean) ? 200 : 0; }
const nl = $('#nottiluca'); let viene = null; const chiama = () => { if (!viene) for (const f of ['gioco', 'pista', 'suono', 'brani', 'acqua', 'regole', 'lettere', 'copertine', 'film', 'gl', 'satin', 'forme']) { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = new URL(`./nottiluca/${f}.js`, import.meta.url); document.head.append(l); } return viene ??= import('./nottiluca/gioco.js').then(m => gioco = m.avvia(nl, { tace })); }; poi(chiama);
// la musica si va a prendere al primo accenno di scorrimento: la sezione è subito sotto
const vicina = () => { for (const e of ['scroll', 'wheel', 'touchmove']) removeEventListener(e, vicina); chiama().then(g => g.vicina()); }; for (const e of ['scroll', 'wheel', 'touchmove']) addEventListener(e, vicina, { passive: true }); if (scrollY > 40 || location.hash === '#nottiluca') vicina();
