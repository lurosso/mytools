// Effetto "vetro liquido": rifrazione reale sui bordi tramite filtro SVG
// (feDisplacementMap) applicato come backdrop-filter. Funziona su Chrome/Android;
// altrove resta il classico vetro sfocato definito in CSS.

const NS = 'http://www.w3.org/2000/svg';
const ua = navigator.userAgent;
export const supportsLiquid = /Chrome\/\d+/.test(ua) && !/Firefox|FxiOS|CriOS|EdgiOS/.test(ua);

let enabled = true;
let defs = null;
let counter = 0;
const instances = new Set();

function ensureDefs() {
  if (defs) return defs;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  defs = document.createElementNS(NS, 'defs');
  svg.append(defs);
  document.body.append(svg);
  return defs;
}

const svgEl = (tag, attrs) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

/**
 * Genera la mappa di spostamento per un rettangolo arrotondato:
 * vicino al bordo i pixel campionano verso l'interno (come una lente convessa),
 * al centro nessuno spostamento.
 */
function displacementMap(w, h, radius, bezel) {
  const s = 0.5; // mezza risoluzione: basta e avanza
  const cw = Math.max(2, Math.round(w * s));
  const ch = Math.max(2, Math.round(h * s));
  const canvas = document.createElement('canvas');
  canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(cw, ch);
  const d = img.data;
  const hw = w / 2, hh = h / 2, r = Math.min(radius, hw, hh);
  for (let py = 0; py < ch; py++) {
    for (let px = 0; px < cw; px++) {
      const x = (px + 0.5) / s - hw;
      const y = (py + 0.5) / s - hh;
      const qx = Math.abs(x) - (hw - r);
      const qy = Math.abs(y) - (hh - r);
      let dist, nx, ny;
      if (qx > 0 && qy > 0) {
        const L = Math.hypot(qx, qy) || 1;
        dist = r - L; nx = (qx / L) * Math.sign(x); ny = (qy / L) * Math.sign(y);
      } else if (qx > qy) { dist = r - qx; nx = Math.sign(x); ny = 0; }
      else { dist = r - qy; nx = 0; ny = Math.sign(y); }
      let vx = 0, vy = 0;
      if (dist >= 0 && dist < bezel) {
        const m = Math.pow(1 - dist / bezel, 2.2);
        vx = -nx * m; vy = -ny * m;
      }
      const i = (py * cw + px) * 4;
      d[i] = 128 + vx * 127; d[i + 1] = 128 + vy * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

function apply(o) {
  o.el.style.backdropFilter = enabled && o.w ? `url(#${o.id}) blur(${o.blur}px) saturate(${o.sat}%) brightness(1.06)` : '';
  o.el.classList.toggle('is-liquid', enabled);
}

export function liquidify(el, { bezel = 18, scale = 44, blur = 3, sat = 185 } = {}) {
  if (!supportsLiquid || !el) return;
  const id = `lg-${++counter}`;
  const filter = svgEl('filter', { id, x: 0, y: 0, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  const image = svgEl('feImage', { result: 'map', x: 0, y: 0, preserveAspectRatio: 'none' });
  const disp = svgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale, xChannelSelector: 'R', yChannelSelector: 'G' });
  filter.append(image, disp);
  ensureDefs().append(filter);
  const o = { el, id, blur, sat, w: 0, h: 0 };
  const update = () => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h) return;
    if (w !== o.w || h !== o.h) {
      o.w = w; o.h = h;
      const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      const url = displacementMap(w, h, Math.min(r, w / 2, h / 2), bezel);
      for (const n of [filter, image]) { n.setAttribute('width', w); n.setAttribute('height', h); }
      image.setAttribute('href', url);
    }
    apply(o);
  };
  new ResizeObserver(update).observe(el);
  instances.add(o);
  update();
}

export function setLiquidEnabled(v) { enabled = !!v; instances.forEach(apply); }

/** Curva "a molla" espressa come CSS linear(): fisica vera, zero JS a runtime. */
export function spring({ stiffness = 300, damping = 26, mass = 1 } = {}) {
  const dt = 1 / 240;
  let x = 0, v = 0, t = 0;
  const pts = [0];
  while (t < 2.5) {
    const a = (-stiffness * (x - 1) - damping * v) / mass;
    v += a * dt; x += v * dt; t += dt; pts.push(x);
    if (t > 0.1 && Math.abs(1 - x) < 5e-4 && Math.abs(v) < 5e-3) break;
  }
  const N = 64, out = [];
  for (let i = 0; i <= N; i++) out.push(+pts[Math.round((i / N) * (pts.length - 1))].toFixed(4));
  out[N] = 1;
  return { easing: `linear(${out.join(', ')})`, duration: Math.round(t * 1000) };
}
