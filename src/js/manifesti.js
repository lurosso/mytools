// I manifesti delle app, disegnati su canvas 800x1000. Li usa strumenti/manifesti.html per creare le immagini del sito.
export const L = 800, A = 1000;

const font = (s, peso, f) => `${peso} ${s}px "${f}"`;
/** Dimensione del testo perché occupi esattamente la larghezza data. */
function adatta(x, t, f, peso, larg) { x.font = font(100, peso, f); return 100 * larg / x.measureText(t).width; }
function scrivi(x, t, f, peso, px, py, s, colore, al = 'left') { x.font = font(s, peso, f); x.fillStyle = colore; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, px, py); }
const cerchio = (x, cx, cy, r, c) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = c; x.fill(); };
const tondo = (x, a, b, w, h, r, c) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = c; x.fill(); };
const poli = (x, p, c) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = c; x.fill(); };
const linea = (x, p, w, c, cap = 'round') => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.lineWidth = w; x.strokeStyle = c; x.lineCap = cap; x.lineJoin = cap === 'round' ? 'round' : 'miter'; x.stroke(); };
const lin = (x, a, b, c, d, stop) => { const g = x.createLinearGradient(a, b, c, d); stop.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const rad = (x, a, b, r, stop) => { const g = x.createRadialGradient(a, b, 0, a, b, r); stop.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const caso = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const mixM = (a, b, t) => a + (b - a) * t;

export const BISCOTTO = 'M46.56,70.19A20.88,20.88 0 0 0 74.68,47.83A6.96,6.96 0 0 1 68.15,39.83A6.96,6.96 0 0 1 62.23,34.86A6.96,6.96 0 0 1 53.22,29.81A20.88,20.88 0 0 0 37.43,63.39L33.12,77.94Z';
export const GOCCE = [[44.14, 48.36, 2.9], [57.48, 44.88, 2.61], [55.16, 59.96, 2.9]];
const FRECCIA = 'M43,36l28,20.5l-12.6,2.1l6.4,13.2l-6.6,3.2l-6.4,-13.2l-8.8,9.2z';

export const manifesti = {
  biscord(x) {
    x.fillStyle = '#2b3fe0'; x.fillRect(0, 0, L, A);
    x.save(); x.translate(-400, -170); x.scale(16.4, 16.4); x.fillStyle = '#f6dfb4'; x.fill(new Path2D(BISCOTTO));
    GOCCE.forEach(([a, b, r]) => cerchio(x, a, b, r * 1.15, '#4a2415')); x.restore();
    [[742, 452, 17], [768, 512, 9], [700, 396, 8], [660, 352, 13], [748, 398, 6]].forEach(c => cerchio(x, ...c, '#f6dfb4'));
    scrivi(x, 'Biscord', 'biscord', 900, 44, 190, adatta(x, 'Biscord', 'biscord', 900, 712), '#fff');
  },
  prendilo(x) {
    x.fillStyle = '#3ee0a0'; x.fillRect(0, 0, L, A);
    for (let i = 3; i >= 0; i--) {
      const y = 470 - i * 128, c = ['#04221a', '#17986a', '#28bd86', '#35d295'][i];
      linea(x, [[400, y - 470], [400, y + 80]], 118, c, 'butt'); linea(x, [[190, y - 60], [400, y + 150], [610, y - 60]], 118, c, 'butt');
    }
    x.fillStyle = '#04221a'; x.fillRect(60, 706, 680, 50);
    scrivi(x, 'Prendilo', 'prendilo', 900, 52, 930, adatta(x, 'Prendilo', 'prendilo', 900, 696), '#04221a');
  },
  easytransfer(x) {
    x.fillStyle = '#e9f2fb'; x.fillRect(0, 0, L, A);
    x.save(); x.beginPath(); x.rect(0, 0, L, A); x.rect(46, 46, L - 92, A - 92); x.clip('evenodd');
    for (let i = -12; i < 30; i++) poli(x, [[i * 66, 0], [i * 66 + 40, 0], [i * 66 + 40 - 600, A], [i * 66 - 600, A]], i % 2 ? '#e23a3a' : '#1f56d8');
    for (let i = 16; i < 34; i++) poli(x, [[i * 66, 0], [i * 66 + 40, 0], [i * 66 + 40 - 600, A], [i * 66 - 600, A]], i % 2 ? '#e23a3a' : '#1f56d8');
    x.restore();
    [[-9, 190, 180, '#e23a3a'], [4, 300, 330, '#1f56d8']].forEach(([a, px, py, c]) => {
      x.save(); x.translate(px + 170, py + 130); x.rotate(a * Math.PI / 180);
      x.shadowColor = 'rgba(11,42,91,.28)'; x.shadowBlur = 40; x.shadowOffsetY = 22; tondo(x, -200, -135, 400, 270, 8, '#fff'); x.shadowColor = 'transparent';
      linea(x, [[-200, -128], [0, 24], [200, -128]], 9, c); x.restore();
    });
    x.save(); x.translate(560, 300); x.rotate(-.24); x.globalAlpha = .75;
    for (const r of [84, 66]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.lineWidth = 5; x.strokeStyle = '#0b2a5b'; x.stroke(); }
    for (let i = -2; i < 3; i++) { x.beginPath(); for (let k = 0; k < 40; k++) x.lineTo(-250 + k * 4.4, i * 19 + Math.sin(k * .5) * 6); x.lineWidth = 5; x.stroke(); } x.restore();
    scrivi(x, 'Easy', 'easytransfer', 900, 84, 790, 128, '#0b2a5b'); scrivi(x, 'Transfer', 'easytransfer', 900, 84, 900, adatta(x, 'Transfer', 'easytransfer', 900, 620), '#e23a3a');
  },
  easyconnect(x) {
    x.fillStyle = '#ff8a4c'; x.fillRect(0, 0, L, A);
    const k = 2.46, X = 34, Y = 60, pc = [X, Y, 262 * k, 190 * k, 50 * k], tx = X + 160 * k, ty = Y + 56 * k, tel = [tx, ty, 150 * k, 214 * k, 48 * k], b = (a, c, w, h, t) => tondo(x, tx + a * k, ty + c * k, w * k, h * k, h * k / 2.2, t);
    tondo(x, ...pc, 'rgba(255,255,255,.44)'); tondo(x, ...tel, 'rgba(255,255,255,.44)');
    x.save(); x.beginPath(); x.roundRect(...pc); x.clip(); x.beginPath(); x.roundRect(...tel); x.clip(); x.fillStyle = '#fff'; x.fillRect(0, 0, L, A);
    cerchio(x, tx + 30 * k, ty + 35 * k, 13 * k, '#ff8a4c'); b(50, 30, 44, 10, '#2a1206'); b(17, 57, 76, 20, '#ececf1'); b(48, 83, 86, 20, '#ff8a4c'); b(17, 109, 92, 20, '#ececf1'); x.restore();
    scrivi(x, 'Easy', 'easyconnect', 900, 50, 814, 136, '#2a1206'); scrivi(x, 'Connect', 'easyconnect', 900, 50, 948, adatta(x, 'Connect', 'easyconnect', 900, 620), '#2a1206');
  },
  seccam(x) {
    x.fillStyle = '#e4e9ee'; x.fillRect(0, 0, L, A);
    const cx = 455, cy = 625;
    x.save(); x.shadowColor = 'rgba(10,20,40,.45)'; x.shadowBlur = 70; x.shadowOffsetY = 40; cerchio(x, cx, cy, 390, '#11161d'); x.restore();
    [[390, '#1a212b'], [352, '#07090d'], [338, '#232c38'], [300, '#05070a']].forEach(([r, c]) => cerchio(x, cx, cy, r, c));
    cerchio(x, cx, cy, 262, rad(x, cx - 60, cy + 90, 330, [[0, '#2f8bff'], [.45, '#0a5cff'], [.8, '#04256e'], [1, '#020a22']]));
    cerchio(x, cx, cy, 128, '#01040c'); cerchio(x, cx - 6, cy + 6, 96, rad(x, cx, cy, 100, [[0, '#0a1c4a'], [1, '#01030a']]));
    x.save(); x.globalAlpha = .85; x.beginPath(); x.ellipse(cx - 108, cy - 128, 74, 42, -.7, 0, 7); x.fillStyle = lin(x, cx - 170, cy - 180, cx - 60, cy - 90, [[0, '#fff'], [1, 'rgba(255,255,255,.05)']]); x.fill(); x.restore();
    cerchio(x, cx + 96, cy + 122, 17, 'rgba(255,255,255,.55)');
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; linea(x, [[cx + Math.cos(a) * 362, cy + Math.sin(a) * 362], [cx + Math.cos(a) * (i % 5 ? 372 : 382), cy + Math.sin(a) * (i % 5 ? 372 : 382)]], 3, '#8fa0b3', 'butt'); }
    scrivi(x, 'SecCam', 'seccam', 900, 42, 172, adatta(x, 'SecCam', 'seccam', 900, 716), '#0b0f14');
  },
  specchio(x) {
    x.fillStyle = '#0b0c0e'; x.fillRect(0, 0, L, A); x.fillStyle = lin(x, 0, 500, 0, A, [[0, '#dfe6ec'], [1, '#8ea2b5']]); x.fillRect(0, 500, L, 500);
    const s = adatta(x, 'Specchio', 'specchio', 100, 724);
    x.save(); x.translate(0, 500); x.scale(1, 2.5); scrivi(x, 'Specchio', 'specchio', 100, 38, -2, s, '#f4f7f9'); x.restore();
    const t = document.createElement('canvas'); t.width = L; t.height = 500; const y = t.getContext('2d');
    y.translate(0, 0); y.scale(1, -2.5); scrivi(y, 'Specchio', 'specchio', 100, 38, -2, s, '#0b0c0e');
    for (let i = 0; i < 500; i += 4) x.drawImage(t, 0, i, L, 4, Math.sin(i * .052) * i * .085, 500 + i * 1.05, L, 5);
  },
  screencare(x) {
    x.fillStyle = '#0e1116'; x.fillRect(0, 0, L, A);
    const a = 50, b = 250, w = 700, h = 394; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
    x.fillStyle = lin(x, 0, b, 0, b + h, [[0, '#1b2a6b'], [.45, '#c2477f'], [.72, '#ff9a52'], [1, '#ffd98a']]); x.fillRect(a, b, w, h);
    cerchio(x, 400, 520, 92, '#fff2c9'); [[600, '#7a2d5e'], [636, '#40184a'], [672, '#170b26']].forEach(([y, c], k) => { x.beginPath(); x.moveTo(a, A); for (let i = a; i <= a + w; i += 10) x.lineTo(i, y - 60 - Math.sin(i * .011 + k * 2.1) * 34 - Math.sin(i * .031 + k) * 12); x.lineTo(a + w, A); x.fillStyle = c; x.fill(); });
    x.restore();
    [[a, b, 1, 1], [a + w, b, -1, 1], [a, b + h, 1, -1], [a + w, b + h, -1, -1]].forEach(([p, q, i, j]) => linea(x, [[p - i * 16, q + j * 74], [p - i * 16, q - j * 16], [p + i * 74, q - j * 16]], 12, '#39d0ff'));
    const t = 'ScreenCare'; let tot = 0; const pesi = [...t].map((_, i) => 100 + i / 9 * 800); [...t].forEach((c, i) => { x.font = font(100, pesi[i], 'screencare'); tot += x.measureText(c).width; });
    const s = 100 * 704 / tot; let px = 48; [...t].forEach((c, i) => { scrivi(x, c, 'screencare', pesi[i], px, 880, s, '#e9edf3'); px += x.measureText(c).width; });
  },
  remoteio(x) {
    x.fillStyle = '#1b0533'; x.fillRect(0, 0, L, A);
    const cx = 330, cy = 400; [[760, '#3a0a58'], [620, '#6b1072'], [490, '#a91b6f'], [375, '#e23a45'], [270, '#ff6a1f'], [175, '#ffa92b'], [92, '#ffe469']].forEach(([r, c]) => { x.beginPath(); for (let i = 0; i <= 90; i++) { const g = i / 90 * 6.283, q = r * (1 + .06 * Math.sin(g * 3 + r) + .045 * Math.sin(g * 5 - r * .02)); x.lineTo(cx + Math.cos(g) * q, cy + Math.sin(g) * q * .94); } x.fillStyle = c; x.fill(); });
    x.save(); x.translate(-160, -100); x.scale(11.4, 11.4); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.lineJoin = 'round'; const p = new Path2D(FRECCIA); x.fill(p); x.stroke(p); x.restore();
    scrivi(x, 'RemoteIO', 'remoteio', 900, 44, 926, adatta(x, 'RemoteIO', 'remoteio', 900, 712), '#ffe9c9');
  },
  pockettv(x) {
    x.fillStyle = '#f0503f'; x.fillRect(0, 0, L, A);
    const cx = 400, cy = 410, r = 330; x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = '#fff4e2'; x.fillRect(0, 0, L, A);
    for (let i = 0; i < 14; i++) { x.fillStyle = '#1a0d0b'; x.fillRect(cx - r + i * 48, 0, 3, A); x.fillRect(0, cy - r + i * 48, L, 3); }
    ['#1a0d0b', '#5b2a20', '#a04a35', '#f0503f', '#ff9d6b', '#fff4e2'].forEach((c, i) => { x.fillStyle = c; x.fillRect(cx - 216 + i * 72, cy + 60, 72, 92); });
    for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#fff4e2' : '#1a0d0b'; x.fillRect(cx - 208 + i * 16 * (1 - i * .004), cy + 152, 16, 58); }
    x.fillStyle = '#1a0d0b'; x.fillRect(cx - 216, cy - 170, 432, 150); x.fillStyle = '#f0503f'; x.fillRect(cx - 216, cy - 20, 432, 80); x.fillStyle = '#fff4e2'; x.fillRect(cx - 2, cy - 20, 4, 80);
    scrivi(x, '7', 'pockettv', 900, cx, cy - 44, 160, '#fff4e2', 'center'); x.restore();
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.lineWidth = 14; x.strokeStyle = '#1a0d0b'; x.stroke();
    scrivi(x, 'PocketTV', 'pockettv', 900, 44, 918, adatta(x, 'PocketTV', 'pockettv', 900, 712), '#fff4e2');
  },
  rectask(x) {
    x.fillStyle = '#15171c'; x.fillRect(0, 0, L, A);
    cerchio(x, 540, 330, 230, '#e5484d');
    x.beginPath(); for (let i = 0; i <= 400; i++) { const t = i / 400 * 6.283 * 2; x.lineTo(400 + Math.sin(t * 1.5 + .4) * 330, 420 + Math.sin(t * 2.5) * 300 * (1 - i / 1100)); }
    x.lineWidth = 11; x.strokeStyle = '#eceef2'; x.lineJoin = 'round'; x.stroke();
    x.beginPath(); for (let i = 0; i <= 400; i++) { const t = i / 400 * 6.283 * 2; x.lineTo(400 + Math.sin(t * 1.5 + .4) * 330 + 22, 420 + Math.sin(t * 2.5) * 300 * (1 - i / 1100) + 26); }
    x.lineWidth = 4; x.strokeStyle = '#3e7bfa'; x.stroke();
    x.save(); x.translate(520, 470); x.scale(3.4, 3.4); poli(x, [[0, 0], [0, 40], [10, 31], [17, 47], [24, 44], [17, 29], [30, 28]], '#fff'); x.restore();
    scrivi(x, 'RecTask', 'rectask', 900, 46, 916, adatta(x, 'RecTask', 'rectask', 900, 708), '#eceef2');
  },
  sint(x) {
    x.fillStyle = lin(x, 0, 0, 260, A, [[0, '#eceef0'], [.5, '#c9cdd1'], [1, '#a7adb3']]); x.fillRect(0, 0, L, A);
    const r = caso(7); for (let i = 0; i < 520; i++) { x.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '0,0,0'},${r() * .05})`; x.fillRect(0, r() * A, L, 1 + r() * 2); }
    [.2, .32, .5, .66, .74, .7, .56, .42, .3, .24].forEach((v, i) => {
      const px = 92 + i * 68.4, y = 420 + v * 420; tondo(x, px - 5, 400, 10, 470, 5, '#15161a');
      for (let k = 0; k < 11; k++) { x.fillStyle = '#15161a'; x.fillRect(px - 25, 410 + k * 45, k % 5 ? 9 : 15, 2.5); }
      x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 16; x.shadowOffsetY = 10; tondo(x, px - 24, y - 32, 48, 64, 7, lin(x, 0, y - 32, 0, y + 32, [[0, '#4a4d53'], [.46, '#1b1c20'], [.5, '#ff9d2e'], [.55, '#1b1c20'], [1, '#2c2e33']])); x.restore();
    });
    scrivi(x, 'Sint', 'sint', 100, 56, 300, adatta(x, 'Sint', 'sint', 100, 688), '#15161a');
  },
  voicerust(x) {
    x.fillStyle = '#ff6a3d'; x.fillRect(0, 0, L, A); poli(x, [[L, 0], [L, A], [170, A]], '#ff3d81');
    [.42, .78, 1, .64, .34].forEach((h, i) => tondo(x, 74 + i * 138, 420 - h * 350, 100, h * 700, 50, i === 2 ? '#1a0a06' : '#fff'));
    scrivi(x, 'Voice', 'voicerust', 900, 48, 870, 118, '#1a0a06'); scrivi(x, 'Rust', 'voicerust', 900, 752, 950, 150, '#fff', 'right');
  },
  seccamera(x) {
    x.fillStyle = '#0c110e'; x.fillRect(0, 0, L, A);
    const cx = 400, cy = 430, fe = (u, v) => { const r = Math.hypot(u, v), k = Math.sin(Math.min(1.5, r * 1.12)) / (r || 1) * 372; return [cx + u * k, cy + v * k]; };
    cerchio(x, cx, cy, 372, rad(x, cx, cy, 380, [[0, '#4d6a52'], [.6, '#27382b'], [1, '#0f1711']]));
    for (let i = -8; i <= 8; i++) for (const o of [0, 1]) { x.beginPath(); for (let k = -30; k <= 30; k++) { const a = i * .17, b = k * .05; const [p, q] = o ? fe(a, b) : fe(b, a); x.lineTo(p, q); } x.lineWidth = 2.4; x.strokeStyle = 'rgba(215,230,210,.42)'; x.stroke(); }
    x.save(); x.beginPath(); x.arc(cx, cy, 372, 0, 7); x.clip(); tondo(x, 280, 330, 240, 430, 10, '#0c110e'); poli(x, [[230, 340], [400, 210], [570, 340]], '#0c110e'); tondo(x, 360, 420, 80, 80, 4, '#f3ffe9'); x.restore();
    x.beginPath(); x.arc(cx, cy, 372, 0, 7); x.lineWidth = 12; x.strokeStyle = '#d7e6d2'; x.stroke();
    cerchio(x, 72, 84, 17, '#ff4b3e'); scrivi(x, 'REC', 'seccamera', 900, 104, 100, 46, '#d7e6d2');
    scrivi(x, 'SecCamera', 'seccamera', 900, 46, 936, adatta(x, 'SecCamera', 'seccamera', 900, 708), '#d7e6d2');
  },
  foglio(x) {
    x.fillStyle = '#0a62f0'; x.fillRect(0, 0, L, A);
    x.save(); x.translate(420, 480); x.rotate(-.13); x.shadowColor = 'rgba(0,16,60,.45)'; x.shadowBlur = 60; x.shadowOffsetY = 34;
    poli(x, [[-250, -330], [150, -330], [250, -230], [250, 330], [-250, 330]], '#fff'); x.shadowColor = 'transparent'; poli(x, [[150, -330], [250, -230], [150, -230]], '#b9d6ff');
    [320, 390, 360, 400, 250].forEach((w, i) => tondo(x, -190, -170 + i * 62, w, 15, 8, i ? '#c4d3e8' : '#0a62f0'));
    x.beginPath(); x.moveTo(-60, 230); x.bezierCurveTo(-20, 120, 10, 130, 0, 220); x.bezierCurveTo(-8, 280, 60, 120, 80, 190); x.bezierCurveTo(90, 240, 130, 170, 180, 190); x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#0b1c3d'; x.stroke(); x.restore();
    x.fillStyle = lin(x, 0, 430, 0, 590, [[0, 'rgba(185,214,255,0)'], [.94, 'rgba(185,214,255,.6)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(0, 430, L, 160); x.fillStyle = '#fff'; x.fillRect(0, 580, L, 6);
    [[62, 92, 1, 1], [738, 92, -1, 1]].forEach(([p, q, i, j]) => linea(x, [[p, q + j * 96], [p, q], [p + i * 96, q]], 16, '#fff'));
    scrivi(x, 'Foglio', 'foglio', 900, 48, 942, adatta(x, 'Foglio', 'foglio', 900, 520), '#fff');
  },
  calco(x) {
    x.fillStyle = '#d5dce3'; x.fillRect(0, 0, L, A);
    const c = [400, 400], u = 300, P = (a, b, d) => [c[0] + (a - b) * u * .866, c[1] + (a + b) * u * .5 - d * u];
    const facce = [[(a, b) => P(a, b, .5), '#5ac8fa'], [(a, b) => P(a, .5, b), '#0a84ff'], [(a, b) => P(.5, a, b), '#0050c8']];
    facce.forEach(([f, k], n) => { x.save(); x.beginPath(); x.rect(0, 0, 440 + n * 0, A); x.clip(); poli(x, [f(-.5, -.5), f(.5, -.5), f(.5, .5), f(-.5, .5)], k); x.restore(); });
    const r = caso(11); facce.forEach(([f, k]) => { for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { const p = f(-.5 + i / 23, -.5 + j / 23), d = (p[0] - 440) / 270; if (d > -.06) { const s = d * d * 90; cerchio(x, p[0] + (r() - .3) * s, p[1] + (r() - .5) * s, 7.4 * (1 - d * .55), k); } } });
    linea(x, [[110, 770], [690, 770]], 4, '#0a1a33', 'butt'); linea(x, [[110, 750], [110, 790]], 4, '#0a1a33', 'butt'); linea(x, [[690, 750], [690, 790]], 4, '#0a1a33', 'butt');
    scrivi(x, 'Calco', 'calco', 900, 46, 942, adatta(x, 'Calco', 'calco', 900, 540), '#0a1a33');
  },
  livella(x) {
    x.fillStyle = lin(x, 0, 0, 0, A, [[0, '#2c2d30'], [1, '#101113']]); x.fillRect(0, 0, L, A);
    x.save(); x.translate(400, 420); x.rotate(-.2);
    tondo(x, -560, -150, 1120, 300, 150, lin(x, 0, -150, 0, 150, [[0, '#e2fb7e'], [.4, '#c8f04a'], [1, '#3fbf4a']]));
    x.save(); x.globalAlpha = .5; tondo(x, -540, -132, 1080, 60, 30, '#fff'); x.restore();
    tondo(x, 30, -100, 300, 200, 100, 'rgba(255,255,255,.9)'); tondo(x, 60, -82, 210, 44, 22, '#fff'); x.fillStyle = '#17181a'; x.fillRect(-150, -150, 16, 300); x.fillRect(134, -150, 16, 300); x.restore();
    linea(x, [[0, 700], [L, 700]], 3, '#f4f6ee', 'butt');
    scrivi(x, 'Livella', 'livella', 900, 46, 880, adatta(x, 'Livella', 'livella', 900, 708), '#f4f6ee');
  },
  penombra(x) {
    x.fillStyle = '#0b1022'; x.fillRect(0, 0, L, A);
    x.fillStyle = rad(x, 330, 420, 620, [[0, '#2a3360'], [.5, '#141b35'], [1, 'rgba(11,16,34,0)']]); x.fillRect(0, 0, L, A);
    x.save(); x.translate(-330, -210); x.scale(13, 13); x.fillStyle = lin(x, 30, 30, 70, 78, [[0, '#fff8e6'], [1, '#c59b4f']]); x.fill(new Path2D('M66,30 A24,24 0 1,0 66,78 A30,30 0 0,1 66,30 Z')); x.restore();
    const r = caso(5); for (let i = 0; i < 60; i++) cerchio(x, r() * L, r() * 760, r() * 2.4, `rgba(227,220,200,${r() * .8})`);
    scrivi(x, 'Penombra', 'penombra', 700, 44, 916, adatta(x, 'Penombra', 'penombra', 700, 712), '#e3dcc8');
  },
  taskmanager(x) {
    x.fillStyle = '#0b0a0c'; x.fillRect(0, 0, L, A);
    const g = lin(x, 0, 130, 0, 720, [[0, '#ffc24b'], [.4, '#ff7a3d'], [1, '#ff2f62']]);
    [.98, .8, .6, .38, .38, .6, .8, .98].forEach((h, i) => { x.fillStyle = g; x.fillRect(44 + i * 90, 720 - h * 600, 82, h * 600); });
    scrivi(x, 'Task', 'taskmanager', 900, 42, 846, 132, '#f5f1ec'); scrivi(x, 'Manager', 'taskmanager', 900, 42, 954, 132, '#f5f1ec');
  },
  stipetto(x) {
    x.fillStyle = '#1a1240'; x.fillRect(0, 0, L, A);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const a = 44 + c * 240, b = 44 + r * 178, aperto = r === 1 && c === 1; tondo(x, a, b, 232, 170, 12, lin(x, a, b, a + 232, b + 170, [[0, '#6a4cff'], [1, '#3a24a8']]));
      if (!aperto) { tondo(x, a + 14, b + 14, 204, 142, 8, 'rgba(255,255,255,.07)'); tondo(x, a + 82, b + 76, 68, 16, 8, '#22c7e8'); }
    }
    x.save(); x.shadowColor = 'rgba(8,4,34,.8)'; x.shadowBlur = 50; x.shadowOffsetY = 44; poli(x, [[284, 222], [516, 222], [560, 330], [240, 330]], '#0b0626'); x.restore();
    [[330, 262, 38, '#ffc65c'], [400, 250, 44, '#ff4fa3'], [470, 264, 36, '#22c7e8']].forEach(c => cerchio(x, ...c)); tondo(x, 228, 300, 344, 200, 16, lin(x, 228, 300, 572, 500, [[0, '#ff7cbf'], [1, '#e0277f']])); tondo(x, 350, 388, 100, 22, 11, '#fff');
    scrivi(x, 'Stipetto', 'stipetto', 900, 46, 920, adatta(x, 'Stipetto', 'stipetto', 900, 708), '#f5f3ff');
  },
  cubaria(x) {
    x.fillStyle = lin(x, 0, 0, 0, A, [[0, '#4aa8ec'], [1, '#bfe6fb']]); x.fillRect(0, 0, L, A); x.fillStyle = '#fff6c2'; x.fillRect(560, 90, 120, 120);
    [[60, 150, 220, 40], [120, 118, 110, 34], [430, 270, 170, 30]].forEach(n => { x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(...n); });
    const s = 52, cubo = (i, j, k, [t, l, d]) => { const a = 400 + (i - j) * s, b = 520 + (i + j) * s * .5 - k * s; poli(x, [[a, b - s / 2], [a + s, b], [a, b + s / 2], [a - s, b]], t); poli(x, [[a - s, b], [a, b + s / 2], [a, b + s * 1.5], [a - s, b + s]], l); poli(x, [[a + s, b], [a, b + s / 2], [a, b + s * 1.5], [a + s, b + s]], d); };
    const E = ['#8fd16a', '#6cae4b', '#4f8a35'], T = ['#9b6b43', '#7d5230', '#5f3d22'], B = ['#8a6238', '#6b4a28', '#50361c'], F = ['#4fa04a', '#3b7f38', '#2b622a'], Q = ['#58b8f0', '#3b98d6', '#2b7db8'];
    for (let k = -3; k <= 0; k++) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const m = Math.abs(i) + Math.abs(j) - k * 1.1; if (m > 5.4) continue; cubo(i, j, k, k ? T : (i > 1 && j > -1 && i + j < 5) ? Q : E); if (!k && i === -1 && j === -1) for (let h = 1; h < 4; h++) cubo(i, j, h, B); }
    for (let k = 3; k < 6; k++) for (let i = -2; i <= 0; i++) for (let j = -2; j <= 0; j++) if (k < 5 || (i === -1 && j === -1)) cubo(i, j, k, F);
    scrivi(x, 'Cubaria', 'cubaria', 100, 44, 938, adatta(x, 'Cubaria', 'cubaria', 100, 712), '#1d2b16');
  },
  lume(x) {
    x.fillStyle = '#0d1d21'; x.fillRect(0, 0, L, A); const O = 612, alba = [[0, '#ffe9c2'], [.13, '#ffc777'], [.32, '#f08a3e'], [.56, 'rgba(176,82,52,.72)'], [.8, 'rgba(70,58,62,.34)'], [1, 'rgba(13,29,33,0)']];
    x.save(); x.beginPath(); x.rect(0, 0, L, O); x.clip(); x.fillStyle = rad(x, 400, O, 640, alba); x.fillRect(0, 0, L, O); x.restore();
    x.save(); x.globalAlpha = .26; x.translate(0, O); x.scale(1, .42); x.translate(0, -O); x.beginPath(); x.rect(0, O, L, 1000); x.clip(); x.fillStyle = rad(x, 400, O, 640, alba); x.fillRect(0, O, L, 1000); x.restore();
    const r = caso(11); for (let i = 0; i < 2600; i++) { const a = r() * L, b = r() * A, d = Math.hypot(a - 400, b - O); x.fillStyle = `rgba(${r() > .5 ? '255,232,196' : '0,10,14'},${r() * .16 * Math.max(.15, 1 - d / 700)})`; x.fillRect(a, b, 1.5 + r() * 7, 1 + r() * 1.6); }
    x.save(); x.shadowColor = '#ffb45c'; x.shadowBlur = 90; tondo(x, 96, O - 27, 608, 54, 27, '#fff6e4'); x.shadowBlur = 34; tondo(x, 96, O - 27, 608, 54, 27, '#fffaf0'); x.restore();
    x.save(); x.shadowColor = '#ff9a45'; x.shadowBlur = 44; scrivi(x, 'Lume', 'lume', 520, 56, 916, adatta(x, 'Lume', 'lume', 520, 690), '#fff1d6'); x.restore();
  },
  mscleaner(x) {
    x.fillStyle = '#2b3038'; x.fillRect(0, 0, L, A); const r = caso(29), P = [58, 742], R = 690, F = -.43;
    for (let i = 0; i < 46; i++) { const g = rad(x, r() * L, r() * 800, 60 + r() * 200, [[0, `rgba(${r() > .5 ? '96,101,110' : '14,16,20'},${.12 + r() * .22})`], [1, 'rgba(40,44,52,0)']]); x.fillStyle = g; x.fillRect(0, 0, L, A); }
    for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${r() > .55 ? '190,194,202' : '8,9,12'},${r() * .22})`; const s = r() ** 5 * 6 + .8; x.fillRect(r() * L, r() * A, s, s); }
    x.beginPath(); x.moveTo(...P); x.arc(...P, R, -Math.PI / 2, F); x.closePath(); x.fillStyle = '#ffe85e'; x.fill();
    x.save(); x.clip(); for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(...P, 120 + i * 88 + r() * 30, -Math.PI / 2, F); x.lineWidth = 2 + r() * 5; x.strokeStyle = `rgba(255,255,255,${.25 + r() * .4})`; x.stroke(); } x.restore();
    const B = [P[0] + Math.cos(F) * R, P[1] + Math.sin(F) * R]; linea(x, [P, B], 58, '#0f1115'); linea(x, [P, B], 22, '#f2f4f7'); cerchio(x, ...P, 46, '#0f1115'); cerchio(x, ...P, 17, '#ffe85e');
    [[742, 536, 25], [664, 592, 17], [752, 622, 12], [596, 660, 11], [702, 672, 20], [520, 706, 8]].forEach(([a, b, k]) => { cerchio(x, a, b, k, '#dfe3ea'); cerchio(x, a - k * .3, b - k * .34, k * .3, '#fff'); });
    scrivi(x, 'MsCleaner', 'mscleaner', 900, 44, 934, adatta(x, 'MsCleaner', 'mscleaner', 900, 712), '#ffe85e');
  },
  autobuy(x) {
    x.fillStyle = '#c8975a'; x.fillRect(0, 0, L, A); const r = caso(3); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() > .5 ? '90,55,20' : '255,235,200'},${r() * .13})`; x.fillRect(r() * L, r() * A, 10 + r() * 60, 1.4); }
    x.fillStyle = 'rgba(70,40,12,.35)'; x.fillRect(0, 344, L, 5); x.fillStyle = '#ffd400'; x.fillRect(0, 296, L, 100); for (let i = -1; i < 12; i++) poli(x, [[i * 90, 296], [i * 90 + 45, 296], [i * 90 + 5, 396], [i * 90 - 40, 396]], '#1c130a');
    x.save(); x.translate(400, 560); x.rotate(-.05); x.shadowColor = 'rgba(50,25,0,.4)'; x.shadowBlur = 34; x.shadowOffsetY = 18; tondo(x, -290, -120, 580, 290, 6, '#fdfbf6'); x.shadowColor = 'transparent';
    let p = -250; const q = caso(21); while (p < 246) { const w = 4 + Math.floor(q() * 4) * 4; x.fillStyle = '#1c130a'; x.fillRect(p, -84, w, 170); p += w + 5 + Math.floor(q() * 3) * 5; } scrivi(x, 'prezzo giusto', 'autobuy', 100, -250, 138, 40, '#1c130a'); x.restore();
    scrivi(x, 'AutoBuy', 'autobuy', 900, 46, 226, adatta(x, 'AutoBuy', 'autobuy', 900, 708), '#1c130a'); scrivi(x, 'EU', 'autobuy', 900, 752, 936, 150, '#1c130a', 'right');
  },
  mailmaker(x) {
    x.fillStyle = '#f7b3c6'; x.fillRect(0, 0, L, A); const r = caso(53);
    // il francobollo: un rettangolo con i denti, ritagliati uno per uno
    const denti = (w, h, passo, d) => { x.beginPath(); [[-w / 2, -h / 2, 0, w], [w / 2, -h / 2, Math.PI / 2, h], [w / 2, h / 2, Math.PI, w], [-w / 2, h / 2, -Math.PI / 2, h]].forEach(([a, b, g, l]) => { const n = Math.round(l / passo), k = l / n, u = Math.cos(g), v = Math.sin(g); for (let i = 0; i < n; i++) { const c = (i + .5) * k; x.arc(a + u * c, b + v * c, d, g + Math.PI, g, true); } }); x.closePath(); };
    x.save(); x.translate(372, 372); x.rotate(-.1); x.shadowColor = 'rgba(110,16,54,.38)'; x.shadowBlur = 54; x.shadowOffsetY = 30; denti(560, 610, 46, 14); x.fillStyle = '#fff7f2'; x.fill(); x.shadowColor = 'transparent';
    x.fillStyle = '#d12f1f'; x.fillRect(-238, -262, 476, 524); x.save(); x.beginPath(); x.rect(-238, -262, 476, 524); x.clip(); for (let i = 0; i < 15; i++) { x.beginPath(); x.arc(0, -22, 60 + i * 34, 0, 7); x.lineWidth = 9; x.strokeStyle = i % 2 ? 'rgba(247,179,198,.34)' : 'rgba(58,11,32,.16)'; x.stroke(); } cerchio(x, 0, -22, 196, '#d12f1f'); x.restore();
    scrivi(x, '@', 'Manrope', 800, 0, 92, 400, '#fff7f2', 'center'); x.restore();
    // l'annullo postale
    x.save(); x.translate(560, 196); x.rotate(-.22); x.globalAlpha = .82; for (const q of [98, 76]) { x.beginPath(); x.arc(0, 0, q, 0, 7); x.lineWidth = 6; x.strokeStyle = '#3a0b20'; x.stroke(); } for (let i = -2; i < 3; i++) { x.beginPath(); for (let k = 0; k < 60; k++) x.lineTo(104 + k * 4.4, i * 22 + Math.sin(k * .46) * 7); x.lineWidth = 6; x.stroke(); } x.restore();
    // la pallina di carta: facce chiare e scure intorno a un centro storto
    const cx = 640, cy = 660, R = 122, P = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, q = R * (.86 + r() * .2); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }), I = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283 + .4, q = R * (.36 + r() * .2); return [cx - 10 + Math.cos(a) * q, cy - 12 + Math.sin(a) * q]; }), vic = p => I.reduce((m, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(m[0] - p[0], m[1] - p[1]) ? q : m), T = ['#ffffff', '#f3e7ea', '#e3ced5', '#fffafa', '#d3b8c2'];
    x.save(); x.shadowColor = 'rgba(110,16,54,.45)'; x.shadowBlur = 44; x.shadowOffsetY = 24; poli(x, P, '#efe1e5'); x.restore(); P.forEach((p, i) => { const q = P[(i + 1) % 13], u = vic(p), v = vic(q), l = Math.atan2((p[1] + q[1]) / 2 - cy, (p[0] + q[0]) / 2 - cx), k = l < -.6 && l > -2.8 ? r() * 2 | 0 : 2 + (r() * 3 | 0); poli(x, [p, q, v, u], T[k % 5]); }); I.forEach((p, i) => poli(x, [p, I[(i + 1) % 7], [cx - 6 + i * 2, cy - 16 + i]], T[(i * 3 + 1) % 5])); linea(x, [I[1], [cx - 6, cy - 16], I[5]], 3, 'rgba(58,11,32,.3)'); linea(x, [P[3], vic(P[3]), I[2]], 3, 'rgba(58,11,32,.25)');
    [[430, 742, -.5], [402, 700, -.42], [420, 786, -.6]].forEach(([a, b, g]) => linea(x, [[a, b], [a + 74 * Math.cos(g), b + 74 * Math.sin(g)]], 11, '#3a0b20'));
    scrivi(x, 'MailMaker', 'mailmaker', 900, 46, 938, adatta(x, 'MailMaker', 'mailmaker', 900, 708), '#3a0b20');
  },
  alzato(x) {
    x.fillStyle = '#e2eae5'; x.fillRect(0, 0, L, A); for (let i = 0; i < 21; i++) { x.fillStyle = i % 5 ? 'rgba(15,42,34,.07)' : 'rgba(15,42,34,.16)'; x.fillRect(i * 40, 0, 1.5, A); x.fillRect(0, i * 50, L, 1.5); }
    // assonometria: davanti la pianta e' ancora un disegno, verso il fondo i muri sono gia' alti
    const U = 63, W = 6.6, D = 5.6, s = .3, P = (a, b, h) => [410 + (a - b) * U * .866, 262 + (a + b) * U * .5 - h * U], H = (a, b) => Math.max(0, 1 - (a + b) / 8.2) * 2.75;
    const piano = (a, b, w, d, c) => poli(x, [P(a, b, 0), P(a + w, b, 0), P(a + w, b + d, 0), P(a, b + d, 0)], c), scatola = (a, b, w, d, h, c, h0 = 0) => { poli(x, [P(a, b + d, h0), P(a + w, b + d, h0), P(a + w, b + d, h), P(a, b + d, h)], c[1]); poli(x, [P(a + w, b, h0), P(a + w, b + d, h0), P(a + w, b + d, h), P(a + w, b, h)], c[2]); poli(x, [P(a, b, h), P(a + w, b, h), P(a + w, b + d, h), P(a, b + d, h)], c[0]); };
    const muro = (a, b, w, d) => { const [p, q, r, t] = [H(a, b), H(a + w, b), H(a + w, b + d), H(a, b + d)]; poli(x, [P(a, b + d, 0), P(a + w, b + d, 0), P(a + w, b + d, r), P(a, b + d, t)], '#c9d5cf'); poli(x, [P(a + w, b, 0), P(a + w, b + d, 0), P(a + w, b + d, r), P(a + w, b, q)], '#93a89f'); poli(x, [P(a, b, p), P(a + w, b, q), P(a + w, b + d, r), P(a, b + d, t)], '#0f2a22'); };
    x.save(); x.shadowColor = 'rgba(15,42,34,.3)'; x.shadowBlur = 46; x.shadowOffsetY = 26; piano(0, 0, W + s, D + s, '#eef4f0'); x.restore(); piano(0, 0, 3.6, D + s, '#e6a95c'); for (let i = 1; i < 12; i++) linea(x, [P(i * .3, 0, 0), P(i * .3, D, 0)], 2, 'rgba(110,62,14,.28)'); piano(3.6, 0, W - 3.6, 3, '#dcb27a'); piano(3.6, 3, W - 3.6, D - 3, '#bcd9dc'); for (let i = 1; i < 7; i++) { linea(x, [P(3.6, 3 + i * .42, 0), P(W, 3 + i * .42, 0)], 2, 'rgba(15,42,34,.16)'); linea(x, [P(3.6 + i * .46, 3, 0), P(3.6 + i * .46, D, 0)], 2, 'rgba(15,42,34,.16)'); }
    muro(0, 0, 1, s); muro(2.5, 0, 1.4, s); muro(5.3, 0, W + s - 5.3, s); muro(0, s, s, .9); muro(0, 2.6, s, D + s - 2.6);
    scatola(.75, .8, 1.9, .8, .42, ['#f4efe4', '#d6cdbb', '#b9ae98']); scatola(.75, .62, 1.9, .24, .8, ['#f4efe4', '#d6cdbb', '#b9ae98']); scatola(1.15, 2.15, 1.1, .7, .34, ['#8a4b26', '#6b3819', '#532a11']);
    muro(3.6, s, s, .55); muro(3.6, 1.7, s, 1.3); scatola(4.7, .55, 1.35, 1.95, .4, ['#fbf8f2', '#d9d2c4', '#bcb3a1']); scatola(4.7, 1.35, 1.35, .75, .46, ['#d8613c', '#b44a29', '#93391d'], .1); muro(3.6, 3, 1, s); muro(5.7, 3, W + s - 5.7, s); muro(W, s, s, .8); muro(W, 2.2, s, .8);
    muro(3.6, 3 + s, s, .5); muro(3.6, 4.7, s, D - 4.7); muro(W, 3 + s, s, D - 3 - s); muro(s, D, 1.1, s); muro(2.5, D, W + s - 2.5, s); scatola(.75, 3.9, 1.5, .75, .3, ['#1e5a47', '#174637', '#10352a']);
    // la quota, come il righello della pagina
    linea(x, [[70, 116], [70, 640]], 6, '#0f2a22', 'butt'); for (let i = 0; i < 12; i++) linea(x, [[70, 119 + i * 47.1], [i % 3 ? 88 : 104, 119 + i * 47.1]], i % 3 ? 4 : 6, '#0f2a22', 'butt'); poli(x, [[78, 168], [110, 134], [214, 134], [214, 202], [110, 202]], '#f5b400'); scrivi(x, '2,70', 'alzato', 900, 118, 184, 44, '#0f2a22');
    scrivi(x, 'Alzato', 'alzato', 900, 44, 942, adatta(x, 'Alzato', 'alzato', 900, 712), '#0f2a22');
  },
  obdmaster(x) {
    x.fillStyle = '#ffb000'; x.fillRect(0, 0, L, A);
    const F = [[14, 220], [18, 168], [34, 120], [70, 88], [140, 68], [240, 58], [360, 54], [520, 52], [680, 54], [800, 60], [890, 74], [948, 104], [976, 150], [984, 220]], curva = p => { x.moveTo(...p[0]); for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; x.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } }, giu = F.map(([a, b]) => [a, 440 - b]), sagoma = () => { x.beginPath(); curva([...F, ...giu.reverse().slice(1)]); giu.reverse(); x.closePath(); };
    x.save(); x.translate(400, 34); x.rotate(Math.PI / 2); x.scale(.8, .8); x.translate(0, -220);
    x.fillStyle = '#17110a'; for (const [a, b] of [[152, 44], [762, 44], [152, 362], [762, 362]]) { x.beginPath(); x.roundRect(a, b, 104, 34, 9); x.fill(); } for (const b of [18, 390]) { x.beginPath(); x.roundRect(322, b, 40, 32, 11); x.fill(); } x.save(); x.shadowColor = 'rgba(110,60,0,.55)'; x.shadowBlur = 40; x.shadowOffsetY = 18; sagoma(); x.fillStyle = '#17110a'; x.fill(); x.restore();
    const g = x.createLinearGradient(0, 52, 0, 388); [[0, '#57472f'], [.09, '#241b11'], [.5, '#33281a'], [.9, '#241b11'], [1, '#0f0b06']].forEach(q => g.addColorStop(...q)); sagoma(); x.fillStyle = g; x.fill(); for (const u of [1, -1]) { const Y = b => u > 0 ? b : 440 - b; x.beginPath(); curva([[30, Y(134)], [44, Y(104)], [84, Y(82)], [116, Y(78)], [92, Y(104)], [56, Y(128)], [30, Y(134)]]); x.fillStyle = '#ffe9bd'; x.fill(); } x.beginPath(); x.moveTo(690, 118); x.quadraticCurveTo(708, 220, 690, 322); x.lineTo(772, 344); x.quadraticCurveTo(796, 220, 772, 96); x.closePath(); x.fillStyle = '#4a3b26'; x.fill();
    // la fascia passata ai raggi: motore, cavi, volante
    const a0 = 92, a1 = 560; x.save(); x.beginPath(); x.rect(a0, 0, a1 - a0, 440); x.clip(); sagoma(); x.clip(); x.fillStyle = '#0c0803'; x.fillRect(0, 0, 1000, 440); x.strokeStyle = 'rgba(255,176,0,.13)'; x.lineWidth = 1.5; for (let i = 0; i < 1000; i += 26) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 440); x.moveTo(0, i); x.lineTo(1000, i); x.stroke(); }
    x.strokeStyle = '#ffb000'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = 6; const R = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.stroke(); }; R(104, 142, 112, 156, 14); for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(172, 168 + i * 35, 12.5, 0, 7); x.stroke(); cerchio(x, 172, 168 + i * 35, i === 1 ? 7 : 4, '#fff'); } for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(256, 176, 9 + i * 8, i, i + 5.3); x.stroke(); } R(238, 250, 62, 68, 7); for (const b of [50, 352]) R(152, b, 104, 38, 9); x.beginPath(); x.ellipse(404, 290, 12, 32, .12, 0, 7); x.stroke(); R(446, 130, 90, 70, 15); R(446, 246, 90, 70, 15); x.lineWidth = 9; x.globalAlpha = .4; x.beginPath(); x.moveTo(216, 222); x.lineTo(600, 222); x.stroke(); x.globalAlpha = 1; x.lineWidth = 3.4;
    for (const [a, b] of [[262, 132], [306, 90], [380, 116], [430, 74], [352, 200], [330, 340], [430, 366], [470, 220]]) { x.beginPath(); x.moveTo(372, 306); x.bezierCurveTo(350, (306 + b) / 2, a + 40, b + 20, a, b); x.stroke(); x.fillStyle = '#0c0803'; x.beginPath(); x.roundRect(a - 11, b - 11, 22, 22, 5); x.fill(); x.stroke(); } poli(x, [[348, 294], [396, 294], [388, 318], [356, 318]], '#fff'); x.restore();
    x.fillStyle = '#17110a'; for (const a of [a0, a1]) x.fillRect(a - 4, -22, 8, 484); for (const [a, k] of [[a0, 0], [a1, 1]]) for (const b of [-22, 454]) x.fillRect(k ? a - 40 : a, b, 40, 8);
    for (const [a, b] of [[172, 203], [256, 176], [404, 290]]) { x.beginPath(); x.arc(a, b, 34, 0, 7); x.lineWidth = 5; x.strokeStyle = 'rgba(255,59,36,.75)'; x.stroke(); cerchio(x, a, b, 16, '#ff3b24'); cerchio(x, a, b, 6, '#fff'); } x.restore();
    const z = adatta(x, 'OBD Master', 'obdmaster', 900, 708); scrivi(x, 'OBD', 'obdmaster', 900, 46, 940, z, '#d4180f'); scrivi(x, 'Master', 'obdmaster', 900, 754, 940, z, '#17110a', 'right');
  },
  ponte(x) {
    x.fillStyle = lin(x, 0, 0, 0, 640, [[0, '#6fbcc3'], [.62, '#b7dedd'], [1, '#e3f1ea']]); x.fillRect(0, 0, L, A); const vx = 400, vy = 548, O = '#e8402a', S = '#b92c1b';
    cerchio(x, 516, 418, 62, 'rgba(255,250,236,.95)'); x.fillStyle = lin(x, 0, vy - 6, 0, A, [[0, '#cfe6e2'], [.2, '#4f98a0'], [1, '#17505a']]); x.fillRect(0, vy, L, A - vy);
    // la torre lontana, gia' nella nebbia, e lo schermo acceso in fondo
    x.save(); x.globalAlpha = .5; for (const s of [-1, 1]) { x.fillStyle = O; x.fillRect(vx + s * 46 - 8, 392, 16, 176); } for (const y of [396, 446, 500]) x.fillRect(vx - 46, y, 92, 11); x.restore(); tondo(x, vx - 27, 519, 54, 31, 3, '#0a2a30'); tondo(x, vx - 24, 522, 48, 25, 2, '#effffb');
    // la strada, che corre verso il punto di fuga
    poli(x, [[vx - 15, vy], [vx + 15, vy], [L + 210, A], [-210, A]], '#0f3038'); for (const s of [-1, 1]) { poli(x, [[vx + s * 15, vy], [vx + s * 17, vy], [vx + s * 650, A], [vx + s * 600, A]], O); poli(x, [[vx + s * 12.5, vy], [vx + s * 13.3, vy], [vx + s * 520, A], [vx + s * 496, A]], '#e3f1ea'); } for (let i = 0, y = vy + 12; y < 730; i++) { const h = (y - vy) * .34, a = (y - vy) * .012, b = (y + h - vy) * .012; poli(x, [[vx - a, y], [vx + a, y], [vx + b, y + h], [vx - b, y + h]], '#e3f1ea'); y += h * 2.5; }
    // i cavi scendono dalle cime: dietro verso il fondo, davanti verso chi guarda
    for (const s of [-1, 1]) { x.strokeStyle = S; x.lineWidth = 2; for (let i = 1; i < 12; i++) { const t = i / 12, px = vx + s * mixM(252, 20, Math.pow(t, .62)), cy = mixM(62, 505, Math.pow(t, .5)); x.lineWidth = 3.4 - t * 2.6; x.beginPath(); x.moveTo(px, cy); x.lineTo(px, vy + (px - vx) * s * .11); x.stroke(); } x.beginPath(); x.moveTo(vx + s * 252, 60); x.quadraticCurveTo(vx + s * 92, 400, vx + s * 44, 398); x.strokeStyle = O; x.lineWidth = 9; x.stroke(); x.beginPath(); x.moveTo(vx + s * 252, 56); x.quadraticCurveTo(vx + s * 340, 330, vx + s * 520, 560); x.lineWidth = 21; x.stroke(); for (let i = 1; i < 5; i++) { const t = i / 5, q = 1 - t, px = q * q * 252 + 2 * q * t * 340 + t * t * 520, py = q * q * 56 + 2 * q * t * 330 + t * t * 560; linea(x, [[vx + s * px, py], [vx + s * px, 900]], 5 + i, S, 'butt'); } }
    // la torre: due gambe a gradoni, quattro traverse scanalate
    for (const s of [-1, 1]) for (const [y0, y1, w] of [[30, 236, 68], [236, 440, 82], [440, 760, 98]]) { x.fillStyle = O; x.fillRect(vx + s * 252 - w / 2, y0, w, y1 - y0); x.fillStyle = S; x.fillRect(vx + s * 252 - w * .2, y0 + 16, w * .4, y1 - y0 - 22); x.fillStyle = 'rgba(255,214,190,.5)'; x.fillRect(vx + (s < 0 ? s * 252 + w / 2 - 7 : s * 252 - w / 2), y0, 7, y1 - y0); }
    for (const [y, h] of [[44, 56], [176, 62], [330, 70]]) { x.fillStyle = O; x.fillRect(vx - 226, y, 452, h); x.fillStyle = S; for (let i = 0; i < 9; i++) x.fillRect(vx - 196 + i * 44, y + 11, 26, h - 22); }
    x.fillStyle = lin(x, 0, 470, 0, 690, [[0, 'rgba(227,241,234,0)'], [.45, 'rgba(227,241,234,.78)'], [1, 'rgba(227,241,234,0)']]); x.fillRect(0, 470, L, 220); tondo(x, vx - 24, 522, 48, 25, 2, 'rgba(239,255,251,.9)');
    // il nome dipinto sull'asfalto, in prospettiva
    const t = document.createElement('canvas'); t.width = L; t.height = 420; const y = t.getContext('2d'), z = adatta(y, 'Ponte', 'ponte', 900, 660); y.save(); y.translate(400, 400); y.scale(1, 400 / (z * .74)); scrivi(y, 'Ponte', 'ponte', 900, 0, 0, z, '#fff', 'center'); y.restore(); const ya = 712, yb = 968, za = 1 / (ya - vy), zb = 1 / (yb - vy); for (let r = ya; r < yb; r++) { const v = q => (1 / (q - vy) - za) / (zb - za) * 420, k = (r - vy) / (yb - vy) * 1.12, v0 = v(r), v1 = v(r + 1); x.drawImage(t, 0, v0, L, Math.max(.4, v1 - v0), vx - 400 * k, r, 800 * k, 1.35); }
  },
  risacca(x) {
    x.fillStyle = lin(x, 0, 0, 0, 620, [[0, '#ff8a6b'], [1, '#ffd0a3']]); x.fillRect(0, 0, L, A); cerchio(x, 470, 338, 214, '#fff3e2');
    const O = [['#ffb08c', '#ff9d7a', 470, 20, 520, .4], ['#e06d5f', '#c95a55', 556, 30, 430, 2.1], ['#2c7f86', '#1f6871', 650, 40, 560, 4.2], ['#145561', '#0e4450', 772, 46, 660, 1.2], ['#0a3844', '#06222b', 886, 44, 780, 3.3]], f = (o, i, q) => { const k = 6.2832 / o[4]; return o[2] - (Math.sin(q * k + o[5]) * .62 + Math.sin(q * k * 2.3 - o[5] * 1.4 + i) * .24 + Math.sin(q * k * .47 + o[5] * .6 + i * 2) * .5) * o[3]; }, onda = i => { const o = O[i]; x.beginPath(); x.moveTo(-10, A + 10); for (let q = -10; q <= L + 14; q += 8) x.lineTo(q, f(o, i, q)); x.lineTo(L + 20, A + 10); x.closePath(); x.fillStyle = lin(x, 0, o[2] - o[3], 0, o[2] + 200, [[0, o[0]], [1, o[1]]]); x.fill(); };
    onda(0); for (let i = 0; i < 6; i++) tondo(x, 470 - (300 - i * 34) / 2 + (i % 2 ? 18 : -14), 482 + i * 15, 300 - i * 34, 5, 3, 'rgba(255,243,226,.62)'); onda(1); onda(2);
    const t = 'Risacca', s = adatta(x, t, 'risacca', 900, 742); let p = 29; x.font = font(s, 900, 'risacca'); const w = [...t].map(c => x.measureText(c).width); [...t].forEach((c, i) => { const m = p + w[i] / 2, y = f(O[3], 3, m), g = (f(O[3], 3, m + 40) - f(O[3], 3, m - 40)) / 80; x.save(); x.translate(m, y - s * .35); x.rotate(g * 1.1 + (i % 2 ? .05 : -.05)); scrivi(x, c, 'risacca', 900, 0, s * .36, s, '#fff3e2', 'center'); x.restore(); p += w[i]; });
    onda(3); onda(4); x.beginPath(); for (let q = -10; q <= L + 14; q += 8) x.lineTo(q, f(O[4], 4, q) + 14 + Math.sin(q * .02) * 4); x.lineWidth = 4; x.strokeStyle = 'rgba(255,243,226,.6)'; x.stroke();
  },
};

/** Immagine 1200x630 per le anteprime dei link. */
export function anteprima(x, a, poster) {
  x.fillStyle = a.col[0]; x.fillRect(0, 0, 1200, 630); x.save(); x.beginPath(); x.rect(696, 0, 504, 630); x.clip(); x.drawImage(poster, 696, 0, 504, 630); x.restore();
  const s = Math.min(120, adatta(x, a.nome, a.slug, 900, 580)); scrivi(x, a.nome, a.slug, 900, 58, 300, s, a.col[1]);
  x.font = '600 34px Manrope'; x.fillStyle = a.col[1]; x.textAlign = 'left'; 
  // righe della stessa lunghezza circa: mai una parola sola in fondo
  const righe = m => a.frase.split(' ').reduce((r, w) => { const t = r.length ? `${r.at(-1)} ${w}` : w; if (r.length && x.measureText(t).width <= m) r[r.length - 1] = t; else r.push(w); return r; }, []); let m = 580, y = 372; const n = righe(m).length; while (m > 300 && righe(m - 10).length === n) m -= 10;
  for (const r of righe(m)) { x.fillText(r, 60, y); y += 46; } scrivi(x, 'MyTools', 'mytools', 900, 60, 570, 30, a.col[1]);
}

/** Anteprima della home: i manifesti disposti a tunnel, come nella galleria. */
export function anteprimaHome(x, poster, t) {
  x.fillStyle = '#e7eae8'; x.fillRect(0, 0, 1200, 630); const n = 10; let px = 0; const larg = [150, 134, 112, 88, 70, 62, 70, 88, 112, 134, 150], h = k => 170 + Math.pow(Math.abs(k), 1.55) * 330, tot = larg.reduce((a, b) => a + b, 0) + n * 8; px = (1200 - tot) / 2;
  larg.forEach((w, i) => { const im = poster[(i * 2 + 1) % poster.length]; for (let s = 0; s < w; s++) { const k = (px + s - 600) / 600, H = h(k); x.drawImage(im, s / w * 800, 0, 800 / w + 1, 1000, px + s, 392 - H / 2, 1.6, H); } px += w + 8; });
  scrivi(x, t, 'mytools', 900, 600, 118, adatta(x, t, 'mytools', 900, 900), '#101214', 'center');
}
