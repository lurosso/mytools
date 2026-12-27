// Un coleottero che cammina: i piedi restano fermi a terra e fanno un passo solo quando il corpo si è allontanato.
import { mix, dolce } from './nucleo.js';

const ZAMPE = [[-1, 11, 20, 17], [1, 11, 20, 17], [-1, 0, 25, -1], [1, 0, 25, -1], [-1, -10, 21, -21], [1, -10, 21, -21]]; // lato, attacco y, riposo x, riposo y
const TERNA = [0, 1, 1, 0, 0, 1], LC = 44, AC = 62; // le tre zampe che si muovono insieme; larghezza e altezza della figurina

export class Coleottero {
  constructor({ x = 0, y = 0, s = 1, tinta = '#0f7a55', chiaro = '#6fe0b0', ombra = 'rgba(10,30,20,.28)', a = Math.random() * 6 } = {}) {
    Object.assign(this, { x, y, s, tinta, chiaro, ombra, a, va: a, vel: 0, corsa: 0, meta: null, pausa: Math.random() * 2, preso: false, ali: 0, t: Math.random() * 9 });
    this.piedi = ZAMPE.map((_, i) => ({ ...this.riposo(i), k: 1, da: null, al: null }));
  }
  punto(px, py) { const c = Math.cos(this.a), n = Math.sin(this.a); return { x: this.x + (py * c - px * n) * this.s, y: this.y + (py * n + px * c) * this.s }; }
  riposo(i) { const [l, , rx, ry] = ZAMPE[i]; return this.punto(l * rx, ry); }

  /** Cammina verso mete casuali dentro w x h; scappa da un punto {x, y} se è vicino. */
  passo(dt, w, h, paura) {
    this.t += dt;
    if (this.preso) { this.muoviZampe(dt, true); return; }
    let fuga = false;
    if (paura) { const dx = this.x - paura.x, dy = this.y - paura.y, d = Math.hypot(dx, dy); if (d < 120) { fuga = true; this.meta = { x: this.x + dx / (d || 1) * 260, y: this.y + dy / (d || 1) * 260 }; this.pausa = 0; } }
    if (this.pausa > 0) { this.pausa -= dt; this.vel = mix(this.vel, 0, 1 - Math.exp(-dt * 8)); }
    else {
      if (!this.meta) this.meta = { x: w * (.06 + Math.random() * .88), y: h * (.08 + Math.random() * .84) };
      const dx = this.meta.x - this.x, dy = this.meta.y - this.y, d = Math.hypot(dx, dy), verso = Math.atan2(dy, dx);
      let g = (verso - this.a + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      this.a += Math.max(-1, Math.min(1, g)) * dt * (fuga ? 9 : 3.4) + Math.sin(this.t * 3.1) * dt * .35;
      this.vel = mix(this.vel, (fuga ? 250 : 62) * this.s * Math.max(.15, Math.cos(g)), 1 - Math.exp(-dt * 7));
      if (d < 26) { this.meta = null; if (Math.random() < .5) this.pausa = .5 + Math.random() * 1.8; }
    }
    this.x += Math.cos(this.a) * this.vel * dt; this.y += Math.sin(this.a) * this.vel * dt;
    this.x = Math.max(10, Math.min(w - 10, this.x)); this.y = Math.max(10, Math.min(h - 10, this.y));
    this.muoviZampe(dt, false);
  }
  muoviZampe(dt, sospeso) {
    const volo = this.piedi.map(p => p.k < 1);
    this.piedi.forEach((p, i) => {
      const r = this.riposo(i);
      if (sospeso) { const o = Math.sin(this.t * 7 + i * 1.7) * 3 * this.s; p.x = mix(p.x, r.x + o, .2); p.y = mix(p.y, r.y + o * .6, .2); p.k = 1; return; }
      if (p.k < 1) { p.k = Math.min(1, p.k + dt * (7 + this.vel / this.s * .06)); const k = dolce(p.k); p.x = mix(p.da.x, p.al.x, k); p.y = mix(p.da.y, p.al.y, k); return; }
      const altra = volo.some((v, j) => v && TERNA[j] !== TERNA[i]);
      if (Math.hypot(r.x - p.x, r.y - p.y) > 9 * this.s && !altra) { p.da = { x: p.x, y: p.y }; p.al = { x: r.x + Math.cos(this.a) * 8 * this.s, y: r.y + Math.sin(this.a) * 8 * this.s }; p.k = 0; }
      if (Math.hypot(r.x - p.x, r.y - p.y) > 46 * this.s) { p.x = r.x; p.y = r.y; }
    });
  }
  /** Ombra, testa e corazza non cambiano mai: si dipingono una volta e poi si gira la figurina. Le zampe si tracciano tutte insieme. */
  corpo() {
    const k = this.s * Math.min(2, Math.max(1, devicePixelRatio || 1)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.ceil(LC * k); c.height = Math.ceil(AC * k); x.scale(k, k); x.translate(LC / 2, AC / 2);
    x.fillStyle = this.ombra; x.beginPath(); x.ellipse(5, -3, 14, 23, 0, 0, 7); x.fill(); this.corazza(x, 0); return c;
  }
  corazza(x, ali) {
    x.lineCap = x.lineJoin = 'round'; x.fillStyle = '#1b2a22'; x.beginPath(); x.ellipse(0, 23, 6.4, 5.6, 0, 0, 7); x.fill();
    const g = x.createRadialGradient(-5, 4, 1, 0, 0, 27); g.addColorStop(0, this.chiaro); g.addColorStop(.5, this.tinta); g.addColorStop(1, '#0a1f18');
    x.fillStyle = g; x.beginPath(); x.ellipse(0, 14, 10, 7.2, 0, 0, 7); x.fill();
    for (const l of [-1, 1]) { x.save(); x.translate(0, 9); x.rotate(l * ali * .7); x.translate(0, -9); x.beginPath(); x.moveTo(0, 9.5); x.bezierCurveTo(l * 11, 10, l * 15.5, 0, l * 12, -11); x.bezierCurveTo(l * 9, -20, l * 3, -23, 0, -23.5); x.closePath(); x.fill(); x.strokeStyle = 'rgba(8,24,18,.55)'; x.lineWidth = .9; x.stroke();
      for (const k of [.35, .66]) { x.beginPath(); x.moveTo(l * 11 * k, 7); x.quadraticCurveTo(l * 16 * k, -7, l * 8 * k, -19); x.strokeStyle = 'rgba(255,255,255,.14)'; x.stroke(); } x.restore(); }
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(-5.6, 0, 1.7, 7, .16, 0, 7); x.fill(); x.beginPath(); x.ellipse(-4, 15.6, 3, 1.3, -.2, 0, 7); x.fill();
  }
  disegna(x) {
    const s = this.s, O = 4 * s, N = 6 * s, G = []; x.lineCap = 'round'; x.lineJoin = 'round';
    ZAMPE.forEach(([l, by], i) => {
      const b = this.punto(l * 7, by), p = this.piedi[i], d = Math.min(Math.hypot(p.x - b.x, p.y - b.y), 33 * s), L1 = 15 * s, L2 = 19 * s;
      const g = Math.atan2(p.y - b.y, p.x - b.x), k = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d || 1)))), v = (by > 5 ? 1 : by < -5 ? -1 : (i % 2 ? 1 : -1)) * (l > 0 ? 1 : -1) * (by > 5 || by < -5 ? -1 : .6);
      G.push([b.x, b.y, b.x + Math.cos(g + k * v) * L1, b.y + Math.sin(g + k * v) * L1, p.x, p.y]);
    });
    x.strokeStyle = this.ombra; x.lineWidth = 2.6 * s; x.beginPath(); for (const [a, b, c, d, e, f] of G) { x.moveTo(a + O, b + N); x.lineTo(c + O, d + N); x.lineTo(e + s, f + 2 * s); } x.stroke();
    x.strokeStyle = '#14201a'; x.lineWidth = 3 * s; x.beginPath(); for (const [a, b, c, d] of G) { x.moveTo(a, b); x.lineTo(c, d); } x.stroke(); x.lineWidth = 1.8 * s; x.beginPath(); for (const [, , c, d, e, f] of G) { x.moveTo(c, d); x.lineTo(e, f); } x.stroke();
    x.save(); x.translate(this.x, this.y); x.rotate(this.a - Math.PI / 2); x.scale(s, s);   // da qui y punta in avanti
    const o = Math.sin(this.t * 5) * .12; x.strokeStyle = '#14201a'; x.lineWidth = 1.5; x.beginPath(); for (const l of [-1, 1]) { x.moveTo(l * 3, 25); x.quadraticCurveTo(l * (9 + o * 20), 32, l * (13 + o * 30), 40); } x.stroke();
    if (this.ali) { x.fillStyle = this.ombra; x.beginPath(); x.ellipse(5, -3, 14, 23, 0, 0, 7); x.fill(); this.corazza(x, this.ali); } else x.drawImage(this.figura ??= this.corpo(), -LC / 2, -AC / 2, LC, AC);
    x.restore();
  }
}
