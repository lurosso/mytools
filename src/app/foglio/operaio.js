// Lavoro pesante fuori dall'interfaccia: rilevamento del foglio, raddrizzamento, filtri, ombre e dita.
import * as M from './motore.js';

const grigio = (p) => { const g = new Int8Array(p.length); for (let i = 0; i < p.length; i++) { const c = p[i]; g[i] = (77 * ((c >> 16) & 255) + 150 * ((c >> 8) & 255) + 29 * (c & 255)) >> 8; } return g; };
/** RGBA del canvas <-> ARGB del motore (stessa memoria). */
const scambia = (p) => { for (let i = 0; i < p.length; i++) { const v = p[i]; p[i] = (v & 0xff00ff00) | ((v >>> 16) & 255) | ((v & 255) << 16); } return p; };

/** Riduce facendo la media dei pixel coperti: le scritte sottili non sfarfallano. */
function riduci(p, w, h, W, H) {
  if (W >= w && H >= h) return p;
  const o = new Int32Array(W * H);
  for (let y = 0; y < H; y++) {
    const y0 = Math.floor(y * h / H), y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / H));
    for (let x = 0; x < W; x++) {
      const x0 = Math.floor(x * w / W), x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / W));
      let r = 0, g = 0, b = 0;
      for (let j = y0; j < y1; j++) for (let i = x0, k = j * w + x0; i < x1; i++, k++) { const c = p[k]; r += (c >> 16) & 255; g += (c >> 8) & 255; b += c & 255; }
      const n = (y1 - y0) * (x1 - x0);
      o[y * W + x] = 0xff000000 | ((r / n + 0.5) << 16) | ((g / n + 0.5) << 8) | (b / n + 0.5);
    }
  }
  return o;
}
const misura = (w, h, lato) => { const k = Math.min(1, lato / Math.max(w, h)); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]; };

/** Raddrizza il quadrilatero (angoli normalizzati, in senso orario dall'alto a sinistra). */
function raddrizza(s, sw, sh, quad, lato, forza) {
  if (!quad) { const [W, H] = misura(sw, sh, lato); return {p: W === sw && H === sh ? s.slice() : riduci(s, sw, sh, W, H), w: W, h: H}; }
  let q = Float32Array.from(quad, (v, i) => v * (i & 1 ? sh : sw));
  const d = M.ImageOps$outputSize(q, sw, sh), k = forza ? forza[0] / sw : Math.min(1, lato / Math.max(d[0], d[1]));
  const W = forza ? forza[0] : Math.max(1, Math.round(d[0] * k)), H = forza ? forza[1] : Math.max(1, Math.round(d[1] * k));
  if (k < 0.5) { const w = Math.max(1, Math.round(sw * k * 2)), h = Math.max(1, Math.round(sh * k * 2)); s = riduci(s, sw, sh, w, h); q = q.map((v, i) => v * (i & 1 ? h / sh : w / sw)); sw = w; sh = h; }
  // omografia dal quadrato unitario al quadrilatero
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
  const g = det ? (sx * dy2 - dx2 * sy) / det : 0, e = det ? (dx1 * sy - sx * dy1) / det : 0;
  const a = (x1 - x0 + g * x1) / W, b = (x3 - x0 + e * x3) / H, c = (y1 - y0 + g * y1) / W, f = (y3 - y0 + e * y3) / H, G = g / W, E = e / H;
  const o = new Int32Array(W * H), mx = sw - 1, my = sh - 1;
  for (let y = 0, k2 = 0; y < H; y++) {
    const v = y + 0.5;
    let X = a * 0.5 + b * v + x0, Y = c * 0.5 + f * v + y0, Z = G * 0.5 + E * v + 1;
    for (let x = 0; x < W; x++, k2++, X += a, Y += c, Z += G) {
      const px = X / Z - 0.5, py = Y / Z - 0.5, fx = Math.floor(px), fy = Math.floor(py), tx = px - fx, ty = py - fy;
      const xa = fx < 0 ? 0 : fx > mx ? mx : fx, xb = fx + 1 < 0 ? 0 : fx + 1 > mx ? mx : fx + 1, ya = (fy < 0 ? 0 : fy > my ? my : fy) * sw, yb = (fy + 1 < 0 ? 0 : fy + 1 > my ? my : fy + 1) * sw;
      const A = s[ya + xa], B = s[ya + xb], C = s[yb + xa], D = s[yb + xb], wa = (1 - tx) * (1 - ty), wb = tx * (1 - ty), wc = (1 - tx) * ty, wd = tx * ty;
      o[k2] = 0xff000000 | ((((A >> 16) & 255) * wa + ((B >> 16) & 255) * wb + ((C >> 16) & 255) * wc + ((D >> 16) & 255) * wd + 0.5) << 16)
        | ((((A >> 8) & 255) * wa + ((B >> 8) & 255) * wb + ((C >> 8) & 255) * wc + ((D >> 8) & 255) * wd + 0.5) << 8)
        | ((A & 255) * wa + (B & 255) * wb + (C & 255) * wc + (D & 255) * wd + 0.5);
    }
  }
  return {p: o, w: W, h: H};
}

function ruota(r, gradi) {
  const {p, w, h} = r, d = ((gradi % 360) + 360) % 360;
  if (!d) return r;
  const W = d === 180 ? w : h, H = d === 180 ? h : w, o = new Int32Array(w * h);
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) o[d === 90 ? x * W + (h - 1 - y) : d === 180 ? (h - 1 - y) * W + (w - 1 - x) : (w - 1 - x) * W + y] = p[k];
  return {p: o, w: W, h: H};
}

/** Come Retouch + ImageOps.filter: prima le dita, poi le ombre (gli altri filtri le tolgono già), poi il filtro. */
function ritocca(r, {filtro, ombre, dita}) {
  if (dita) M.ImageOps$removeFingers(r.p, r.w, r.h);
  if (ombre && !filtro) M.ImageOps$deshadow(r.p, r.w, r.h);
  if (filtro) M.ImageOps$apply(r.p, r.w, r.h, filtro);
  return r;
}

const esito = (s, carta) => s && carta ? {quad: [...s.quad], sicuro: M.SheetDetector$sure(s), punti: s.score} : null;

const OP = {
  /** Fotogramma della fotocamera, già ridotto a 320 px. */
  vivo({dati, w, h, tessera}) {
    const p = scambia(new Int32Array(dati)), y = grigio(p), W = w >> 1, H = h >> 1, u = new Int8Array(W * H), v = new Int8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = 2 * j * w + 2 * i, a = p[k], b = p[k + 1], c = p[k + w], d = p[k + w + 1];
      const R = (((a >> 16) & 255) + ((b >> 16) & 255) + ((c >> 16) & 255) + ((d >> 16) & 255)) >> 2, G = (((a >> 8) & 255) + ((b >> 8) & 255) + ((c >> 8) & 255) + ((d >> 8) & 255)) >> 2, B = ((a & 255) + (b & 255) + (c & 255) + (d & 255)) >> 2;
      u[j * W + i] = ((-43 * R - 85 * G + 128 * B) >> 8) + 128;
      v[j * W + i] = ((128 * R - 107 * G - 21 * B) >> 8) + 128;
    }
    const s = M.SheetDetector$find$BABABAII(y, u, v, w, h);
    return esito(s, s && (tessera || M.PaperCheck$isPaper$BABABAIIFA(y, u, v, w, h, s.quad)));
  },
  /** Foto intera, già ridotta a 400 px circa. */
  trova({dati, w, h, tessera}) {
    const p = scambia(new Int32Array(dati)), [W, H] = misura(w, h, 240), c = riduci(p, w, h, W, H);
    const s = M.SheetDetector$find$IAIIBAII(c, W, H, grigio(p), w, h);
    return esito(s, s && (tessera || M.PaperCheck$isPaper$IAIIFA(c, W, H, s.quad)));
  },
  /** Pagina finita da una o due foto (fronte e retro di una tessera). */
  pagina({foto, lato, rot, tessera, ...o}) {
    const parti = foto.map((f) => ritocca(raddrizza(scambia(new Int32Array(f.dati)), f.w, f.h, f.quad, tessera ? 1400 : lato), o));
    let r = parti[0];
    if (tessera) {
      const k = lato / 3508, W = Math.round(2480 * k), H = Math.round(3508 * k), f = new Int32Array(W * H).fill(-1);
      parti.forEach((c, n) => {
        const a = c.h / c.w, alto = H / 2;
        let w = W * 85.6 / 210, h = w * a;
        if (h > alto * 0.86) { h = alto * 0.86; w = h / a; }
        w = Math.round(w); h = Math.round(h);
        const t = raddrizza(c.p, c.w, c.h, [0, 0, 1, 0, 1, 1, 0, 1], 0, [w, h]).p, X = (W - w) >> 1, Y = Math.round(n * alto + (alto - h) / 2);
        for (let y = 0; y < h; y++) f.set(t.subarray(y * w, y * w + w), (Y + y) * W + X);
      });
      r = {p: f, w: W, h: H};
    }
    r = ruota(r, rot || 0);
    scambia(r.p);
    return {dati: r.p.buffer, w: r.w, h: r.h};
  },
};

self.onmessage = ({data: {n, op, arg}}) => {
  try {
    const r = OP[op](arg);
    self.postMessage({n, r}, r && r.dati ? [r.dati] : []);
  } catch (e) { self.postMessage({n, errore: String(e && e.message || e)}); }
};
