// Generato da strumenti/InJavaScript.java a partire dai sorgenti Java dell'app: non modificare a mano.
const $f = Math.fround, $i = Math.imul, $t = Math.trunc;
const $d = (x) => x >= 2147483647 ? 2147483647 : x <= -2147483648 ? -2147483648 : x | 0;
const $r = (x) => $d(Math.floor(x + 0.5));
const $a = (n, f) => { const r = new Array(n); for (let i = 0; i < n; i++) r[i] = f(); return r; };
const $bits = (x) => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return $i((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24; };
const $cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const $copy = (s, p, d, q, n) => { if (s.subarray) d.set(s.subarray(p, p + n), q); else { const t = s.slice(p, p + n); for (let i = 0; i < n; i++) d[q + i] = t[i]; } };
const $copyOf = (a, n) => { if (n <= a.length) return a.slice(0, n); if (!a.subarray) return a.concat(new Array(n - a.length).fill(null)); const r = new a.constructor(n); r.set(a); return r; };
class ThreadLocal { v = null; initialValue() { return null; } get() { return this.v ??= this.initialValue(); } }
class EdgeDetector$Scratch {
constructor()  {
this.cap = 0;
this.dimCap = 0;
this.blur = null;
this.tmp = null;
this.gx = null;
this.gy = null;
this.mag = null;
this.nms = null;
this.list = null;
this.elist = null;
this.queue = null;
this.listN = 0;
this.edgeN = 0;
this.edge = null;
this.dil = null;
this.omask = null;
this.omTmp = null;
this.sbin = null;
this.rowMin = null;
this.rowMax = null;
this.ptx = null;
this.pty = null;
this.hx = null;
this.hy = null;
this.fx = null;
this.fy = null;
this.fw = null;
this.hist = new Int32Array(1024);
this.hist256 = new Int32Array(256);
this.cand = new Float32Array(128);
this.ncand = 0;
this.lines = new Float32Array(12);
this.work = new Float32Array(8);
this.next = new Float32Array(8);
this.best = new Float32Array(8);
this.cStart = new Int32Array(4);
this.cEnd = new Int32Array(4);
this.cMinY = new Int32Array(4);
this.cMaxY = new Int32Array(4);
this.cKey = new Float64Array(4);
this.acc = null;
this.accCap = 0;
this.pkV = new Int32Array(64);
this.pkK = new Int32Array(64);
this.pkR = new Int32Array(64);
this.lnX = new Float32Array(14);
this.lnY = new Float32Array(14);
this.lnR = new Float32Array(14);
this.lnA = new Float32Array(14);
this.lnD = new Float32Array(14);
this.lnV = new Int32Array(14);
this.prA = new Int32Array(40);
this.prB = new Int32Array(40);
this.hq = new Float32Array(8);
this.topS = new Float32Array(4);
this.topQ = new Float32Array(32);
this.sideCnt = new Int32Array(4);
this.sidePos = new Int32Array(4);
this.sideNeg = new Int32Array(4);
this.stepCnt = new Int32Array(4);
this.stepPos = new Int32Array(4);
this.stepNeg = new Int32Array(4);
this.blines = new Float32Array(12);
this.bborder = new Float32Array(12);
this.blq = new Float32Array(12);
this.bfound = new Uint8Array(4);
this.bq = new Float32Array(12);
this.cells = new Int32Array(64);
this.sacc = null;
this.saccOff = new Int32Array(4);
this.saccNb = new Int32Array(4);
this.saccBand = new Int32Array(4);
this.borderStart = 0;
this.agnostic = false;
this.p95 = 0;
}
ensure(w, h) {
let n = $i(w, h);
if ((n > this.cap)) {
this.cap = n;
this.blur = new Int32Array(n);
this.tmp = new Int32Array(n);
this.gx = new Int32Array(n);
this.gy = new Int32Array(n);
this.mag = new Int32Array(n);
this.nms = new Int32Array(n);
this.list = new Int32Array(n);
this.elist = new Int32Array(n);
this.queue = new Int32Array(n);
this.edge = new Int8Array(n);
this.dil = new Int8Array(n);
this.omask = new Int8Array(n);
this.omTmp = new Int8Array(n);
this.sbin = new Int8Array(n);
this.listN = 0;
}
let d = (w + h | 0);
if ((d > this.dimCap)) {
this.dimCap = d;
this.rowMin = new Int32Array(d);
this.rowMax = new Int32Array(d);
this.ptx = new Float32Array(($i(2, d) + 4 | 0));
this.pty = new Float32Array(($i(2, d) + 4 | 0));
this.hx = new Float32Array(($i(2, d) + 4 | 0));
this.hy = new Float32Array(($i(2, d) + 4 | 0));
this.fx = new Float32Array(($i(2, d) + 4 | 0));
this.fy = new Float32Array(($i(2, d) + 4 | 0));
this.fw = new Float32Array(($i(2, d) + 4 | 0));
}
let sa = $i(148, ($d($f(0.41999998688697815 * Math.max(w, h))) + 3 | 0));
if (((this.sacc == null) || (this.sacc.length < sa))) this.sacc = new Int32Array(sa);
let a = $i(90, ((($i(2, w) + h | 0) >> 1) + 8 | 0));
if ((a > this.accCap)) {
this.accCap = a;
this.acc = new Int32Array(a);
}
}
}
class ImageOps$Field {
constructor(bs, gw, gh, nc)  {
this.bs = 0;
this.gw = 0;
this.gh = 0;
this.ch = null;
this.bs = bs;
this.gw = gw;
this.gh = gh;
this.ch = $a(nc, () => new Float32Array($i(gw, gh)));
}
}
class ImageOps$Interp {
constructor(w, bs, gw, gh)  {
this.bs = 0;
this.gw = 0;
this.gh = 0;
this.x0 = null;
this.x1 = null;
this.fx = null;
this.bs = bs;
this.gw = gw;
this.gh = gh;
this.x0 = new Int32Array(w);
this.x1 = new Int32Array(w);
this.fx = new Float32Array(w);
for (let x = 0; (x < w); x++) {
let g = $f($f($f(x + 0.5) / bs) - 0.5);
let a = $d(Math.floor(g));
let t = $f(g - a);
if ((a < 0)) {
a = 0;
t = 0;
}
let b = (a + 1 | 0);
if ((b > (gw - 1 | 0))) {
b = (gw - 1 | 0);
if ((a > (gw - 1 | 0))) a = (gw - 1 | 0);
if ((a == b)) t = 0;
}
this.x0[x] = a;
this.x1[x] = b;
this.fx[x] = t;
}
}
row(grid, y, dst) {
let g = $f($f($f(y + 0.5) / this.bs) - 0.5);
let a = $d(Math.floor(g));
let t = $f(g - a);
if ((a < 0)) {
a = 0;
t = 0;
}
let b = (a + 1 | 0);
if ((b > (this.gh - 1 | 0))) {
b = (this.gh - 1 | 0);
if ((a > (this.gh - 1 | 0))) a = (this.gh - 1 | 0);
if ((a == b)) t = 0;
}
let oa = $i(a, this.gw);
let ob = $i(b, this.gw);
for (let i = 0; (i < this.gw); i++) dst[i] = $f(grid[(oa + i | 0)] + $f($f(grid[(ob + i | 0)] - grid[(oa + i | 0)]) * t));
}
inverseRow(grid, y, target, dst) {
this.row(grid, y, dst);
for (let i = 0; (i < this.gw); i++) dst[i] = $f(target / dst[i]);
}
at(row, x) {
let a = this.x0[x];
return $f(row[a] + $f($f(row[this.x1[x]] - row[a]) * this.fx[x]));
}
}
class ImageOps$Sheet {
constructor(lr, lw, lh)  {
this.w = 0;
this.h = 0;
this.px = null;
this.lum = null;
this.paper = null;
this.px = lr;
this.w = lw;
this.h = lh;
let n = $i(lw, lh);
let rgb = $a(3, () => new Float32Array(n));
this.lum = new Float32Array(n);
this.paper = new Uint8Array(n);
let hist = new Int32Array(256);
for (let i = 0; (i < n); i++) {
let c = lr[i];
rgb[0][i] = $f(((c >> 16) & 255));
rgb[1][i] = $f(((c >> 8) & 255));
rgb[2][i] = $f((c & 255));
this.lum[i] = $f($f($f(0.30000001192092896 * rgb[0][i]) + $f(0.5899999737739563 * rgb[1][i])) + $f(0.10999999940395355 * rgb[2][i]));
hist[ImageOps$clampI($d(this.lum[i]), 0, 255)]++;
}
let acc = 0;
let top = 255;
for (; (top > 0); top--) {
acc = (acc + hist[top] | 0);
if ((acc >= (n / 4 | 0))) break;
}
let cell = Math.max(8, (Math.min(lw, lh) / 9 | 0));
let tw = (((lw + cell | 0) - 1 | 0) / cell | 0);
let th = (((lh + cell | 0) - 1 | 0) / cell | 0);
let tint = ImageOps$paperTint(rgb, this.lum, lw, lh, cell, tw, th);
let bgl = this.lum.slice();
let r = Math.max(2, $r($f(Math.max(lw, lh) / 150)));
ImageOps$morph(bgl, lw, lh, r, true);
ImageOps$morph(bgl, lw, lh, r, false);
let t = new Float32Array(3);
for (let y = 0; (y < lh); y++) {
let gy = Math.max(0, Math.min($f(th - 1), $f($f($f(y + 0.5) / cell) - 0.5)));
let y0 = $d(gy);
let y1 = Math.min((th - 1 | 0), (y0 + 1 | 0));
let fy = $f(gy - y0);
for (let x = 0; (x < lw); x++) {
let i = ($i(y, lw) + x | 0);
if (((this.lum[i] < $f(0.8799999952316284 * bgl[i])) || (this.lum[i] <= $f(0.30000001192092896 * top)))) continue;
let gx = Math.max(0, Math.min($f(tw - 1), $f($f($f(x + 0.5) / cell) - 0.5)));
let x0 = $d(gx);
let x1 = Math.min((tw - 1 | 0), (x0 + 1 | 0));
let fx = $f(gx - x0);
let hi = 0;
let lo = 9;
for (let c = 0; (c < 3); c++) {
let q = tint[c];
t[c] = $f($f($f(1 - fy) * $f($f($f(1 - fx) * q[($i(y0, tw) + x0 | 0)]) + $f(fx * q[($i(y0, tw) + x1 | 0)]))) + $f(fy * $f($f($f(1 - fx) * q[($i(y1, tw) + x0 | 0)]) + $f(fx * q[($i(y1, tw) + x1 | 0)]))));
let v = $f(rgb[c][i] / $f(Math.max(1, this.lum[i]) * t[c]));
hi = Math.max(hi, v);
lo = Math.min(lo, v);
}
this.paper[i] = ($f(hi - lo) < 0.14000000059604645);
}
}
}
field(dist, near, inner, ref) {
let n = $i(this.w, this.h);
let nk = 0;
let out = $a(3, () => new Float32Array(n));
let wgt = new Float32Array(n);
for (let i = 0; (i < n); i++) {
if (!this.paper[i]) continue;
if ((((dist != null) && (dist[i] < near)) && (((ref == null) || (dist[i] <= inner)) || (this.lum[i] < $f(0.9300000071525574 * $f($f($f(0.30000001192092896 * ref[0][i]) + $f(0.5899999737739563 * ref[1][i])) + $f(0.10999999940395355 * ref[2][i]))))))) continue;
let c = this.px[i];
out[0][i] = $f(((c >> 16) & 255));
out[1][i] = $f(((c >> 8) & 255));
out[2][i] = $f((c & 255));
wgt[i] = 1;
nk++;
}
if ((nk < (n / 50 | 0))) return null;
ImageOps$pushPull(out, wgt, this.w, this.h);
return out;
}
}
class SheetDetector$Sheet {
constructor(q, s, n)  {
this.quad = null;
this.score = 0;
this.sides = 0;
this.quad = q;
this.score = s;
this.sides = n;
}
}
class SheetDetector$Map {
constructor(lum, rb, w, h)  {
this.w = 0;
this.h = 0;
this.n = 0;
this.side = 0;
this.raw = null;
this.warm = null;
this.light = null;
this.white = 0;
this.dark = null;
this.cold = null;
this.marks = null;
this.ok = false;
this.d = 0;
this.w = w;
this.h = h;
this.n = $i(w, h);
this.side = $f(Math.max(w, h));
let p90 = SheetDetector$percentile(lum, 0.8999999761581421);
if ((p90 < 28)) return;
let t0 = new Float32Array(this.n);
let v = new Float32Array(this.n);
let c = 0;
for (let k = 0; (k < this.n); k++) {
t0[k] = $f(rb[k] / Math.max(8, lum[k]));
if ((lum[k] > $f(0.6000000238418579 * p90))) v[c++] = t0[k];
}
if ((c < (this.n / 12 | 0))) return;
v.subarray(0, c).sort();
let ref = v[(c / 4 | 0)];
let other = new Uint8Array(this.n);
for (let k = 0; (k < this.n); k++) other[k] = (((lum[k] < $f(0.4000000059604645 * p90)) || (t0[k] > $f(ref + 0.12999999523162842))) || (t0[k] < $f(ref - 0.10999999940395355)));
let ink = new Uint8Array(this.n);
SheetDetector$split(other, ink, w, h);
this.white = p90;
let noInk = new Uint8Array(this.n);
for (let k = 0; (k < this.n); k++) noInk[k] = !ink[k];
this.light = SheetDetector$mean(lum, noInk, w, h, 1);
this.dark = other;
SheetDetector$grow(ink, w, h, Math.max(1, $r($f(this.side * 0.009999999776482582))));
let rt = Math.max(1, $r($f(this.side * 0.012000000104308128)));
let a = new Float32Array(this.n);
let b = new Float32Array(this.n);
SheetDetector$extreme(lum, a, w, h, rt, true);
SheetDetector$extreme(a, b, w, h, rt, false);
let thin = new Uint8Array(this.n);
for (let k = 0; (k < this.n); k++) thin[k] = (!other[k] && (lum[k] < $f(0.8999999761581421 * b[k])));
let good = new Uint8Array(this.n);
for (let k = 0; (k < this.n); k++) good[k] = ((!other[k] && !ink[k]) && !thin[k]);
let m0 = SheetDetector$median(SheetDetector$smooth(lum, rb, good, w, h, 1, $r($f(this.side * 0.05000000074505806))), good, other, w, h, $r($f(this.side * 0.054999999701976776)), $f(ref - 0.10999999940395355), $f(ref + 0.12999999523162842));
let tint = new Uint8Array(this.n);
for (let k = 0; (k < this.n); k++) tint[k] = (!other[k] && (t0[k] > $f(m0[k] + 0.054999999701976776)));
SheetDetector$grow(tint, w, h, 1);
for (let k = 0; (k < this.n); k++) if (tint[k]) good[k] = false;
this.marks = new Uint8Array(this.n);
for (let k = 0; (k < this.n); k++) this.marks[k] = ((!other[k] && !good[k]) && (b[k] > $f(0.5 * p90)));
this.cold = new Uint8Array(this.n);
for (let k = 0; (k < this.n); k++) this.cold[k] = ((other[k] && (lum[k] >= $f(0.2199999988079071 * p90))) && (t0[k] < $f(ref - 0.10999999940395355)));
this.raw = SheetDetector$smooth(lum, rb, good, w, h, Math.max(1, $r($f(this.side / 150))), $r($f(this.side * 0.05000000074505806)));
this.warm = SheetDetector$median(this.raw, good, this.dark, w, h, Math.max(2, $r($f(this.side * 0.029999999329447746))), $f(ref - 0.10999999940395355), $f(ref + 0.12999999523162842));
this.d = Math.max(2, $f(this.side * 0.017000000923871994));
this.ok = true;
}
best() {
if (!this.ok) return null;
let a = this.search(1);
let b = this.search((-1));
let s = ((a == null) ? b : (((b == null) || (a.score >= b.score)) ? a : b));
return (((s != null) && (s.score >= 0.550000011920929)) ? s : null);
}
step(m, x, y, nx, ny, sign) {
let ix = $d($f(x - $f(nx * this.d)));
let iy = $d($f(y - $f(ny * this.d)));
let ox = $d($f(x + $f(nx * this.d)));
let oy = $d($f(y + $f(ny * this.d)));
if (((((ix < 0) || (iy < 0)) || (ix >= this.w)) || (iy >= this.h))) return 0;
let i = ($i(iy, this.w) + ix | 0);
if (this.dark[i]) return 0;
if (((((ox < 0) || (oy < 0)) || (ox >= this.w)) || (oy >= this.h))) return (-1);
let o = ($i(oy, this.w) + ox | 0);
if (this.dark[o]) return (this.cold[o] ? 0.25 : 1);
let s = $f($f($f(sign * $f(m[o] - m[i])) - 0.003000000026077032) / 0.010999999940395355);
return ((s < 0) ? 0 : ((s > 1) ? 1 : s));
}
pick(c, e) {
let nc = new Int32Array(1);
let ne = new Int32Array(1);
let jc = ((c == null) ? (-1) : this.joint(c.quad, nc));
let je = ((e == null) ? (-1) : this.joint(e, ne));
if (((c == null) && (e == null))) return null;
let q = ((c == null) ? e : ((e == null) ? c.quad : (this.prefer(c.quad, jc, e, je) ? c.quad : e)));
let t = this.includeText(q);
if ((t != q)) {
let nt = new Int32Array(1);
let jt = this.joint(t, nt);
return new SheetDetector$Sheet(t, jt, nt[0]);
}
return ((q == e) ? new SheetDetector$Sheet(e, Math.max(0, je), ne[0]) : new SheetDetector$Sheet(q, jc, nc[0]));
}
prefer(c, jc, e, je) {
let both = 0;
let any = 0;
let onlyE = 0;
let inkC = 0;
let inkE = 0;
for (let y = 1; (y < this.h); y = (y + 2 | 0)) for (let x = 1; (x < this.w); x = (x + 2 | 0)) {
let u = $f($f(x + 0.5) / this.w);
let v = $f($f(y + 0.5) / this.h);
let a = SheetDetector$inside(c, u, v);
let b = SheetDetector$inside(e, u, v);
if ((!a && !b)) continue;
any++;
let m = this.marks[($i(y, this.w) + x | 0)];
if ((a && b)) both++;
if ((a && m)) inkC++;
if ((b && !a)) {
onlyE++;
if (m) inkE++;
}
}
let over = $f(both / $f(Math.max(1, any)));
if ((over > 0.8600000143051147)) return (jc > $f(je + 0.03999999910593033));
let inC = Math.max(1, (both + ((any - both | 0) - onlyE | 0) | 0));
if (((((onlyE > $f(0.03999999910593033 * any)) && ($f(inkE / $f(onlyE)) > $f($f(0.3499999940395355 * inkC) / inC))) && (inkC > $f(0.009999999776482582 * inC))) && (je > 0.44999998807907104))) return false;
return ($f(jc + 0.05000000074505806) >= je);
}
includeText(qn) {
if (!this.ok) return qn;
let q = new Float32Array(8);
for (let i = 0; (i < 4); i++) {
q[$i(2, i)] = $f(qn[$i(2, i)] * this.w);
q[($i(2, i) + 1 | 0)] = $f(qn[($i(2, i) + 1 | 0)] * this.h);
}
let off = new Float32Array(4);
let any = false;
let S = 40;
for (let i = 0; (i < 4); i++) {
let j = ((i + 1 | 0) % 4 | 0);
let x0 = q[$i(2, i)];
let y0 = q[($i(2, i) + 1 | 0)];
let dx = $f(q[$i(2, j)] - x0);
let dy = $f(q[($i(2, j) + 1 | 0)] - y0);
let len = $f(Math.hypot(dx, dy));
if ((len < 6)) return qn;
let nx = $f(dy / len);
let ny = $f((-dx) / len);
let last = 0;
if ((this.lightEdge(x0, y0, dx, dy, nx, ny) > 0.550000011920929)) continue;
let rows = 0;
for (let o = $f(0.5 * this.d); (o < $f(0.30000001192092896 * this.side)); o = $f(o + 1)) {
if ((o > $f(((last > 0) ? last : 0) + $f(0.05999999865889549 * this.side)))) break;
let ink = 0;
let seen = 0;
let stop = 0;
for (let t = 0; (t < S); t++) {
let f = $f(0.03999999910593033 + $f($f(0.9200000166893005 * t) / (S - 1 | 0)));
let x = $d($f($f(x0 + $f(dx * f)) + $f(nx * o)));
let y = $d($f($f(y0 + $f(dy * f)) + $f(ny * o)));
if (((((x < 0) || (y < 0)) || (x >= this.w)) || (y >= this.h))) continue;
seen++;
if (this.dark[($i(y, this.w) + x | 0)]) stop++;
else if (this.marks[($i(y, this.w) + x | 0)]) ink++;
}
if (((seen < (S / 2 | 0)) || (stop > $f(0.44999998807907104 * seen)))) break;
if (((ink >= $f(0.2199999988079071 * seen)) && (ink <= $f(0.800000011920929 * seen)))) {
last = o;
rows++;
}
}
if (((rows < 3) || (last < $f(1.5 * this.d)))) continue;
let bs = 0.30000001192092896;
let bo = $f(last + $f(0.02199999988079071 * this.side));
for (let o = $f(last + $f(0.6000000238418579 * this.d)); (o < $f(last + $f(0.12999999523162842 * this.side))); o = $f(o + 1)) {
let a = 0;
let c = 0;
for (let t = 0; (t < S); t++) {
let f = $f(0.03999999910593033 + $f($f(0.9200000166893005 * t) / (S - 1 | 0)));
let x = $f($f(x0 + $f(dx * f)) + $f(nx * o));
let y = $f($f(y0 + $f(dy * f)) + $f(ny * o));
if (((((x < 0) || (y < 0)) || (x >= this.w)) || (y >= this.h))) continue;
c++;
a = $f(a + Math.max(0, Math.max(this.step(this.warm, x, y, nx, ny, 1), this.step(this.warm, x, y, nx, ny, (-1)))));
}
if (((c > (S / 2 | 0)) && ($f(a / c) > bs))) {
bs = $f(a / c);
bo = o;
}
}
off[i] = bo;
any = true;
}
if (!any) return qn;
let o = new Float32Array(8);
let keep = new Uint8Array(4);
for (let i = 0; (i < 4); i++) {
let a = ((i + 3 | 0) % 4 | 0);
let b = i;
let a2 = ((a + 1 | 0) % 4 | 0);
let b2 = ((b + 1 | 0) % 4 | 0);
let ux = $f(q[$i(2, a2)] - q[$i(2, a)]);
let uy = $f(q[($i(2, a2) + 1 | 0)] - q[($i(2, a) + 1 | 0)]);
let vx = $f(q[$i(2, b2)] - q[$i(2, b)]);
let vy = $f(q[($i(2, b2) + 1 | 0)] - q[($i(2, b) + 1 | 0)]);
let lu = $f(Math.hypot(ux, uy));
let lv = $f(Math.hypot(vx, vy));
let px = $f(q[$i(2, a)] + $f($f(uy / lu) * off[a]));
let py = $f(q[($i(2, a) + 1 | 0)] - $f($f(ux / lu) * off[a]));
let rx = $f(q[$i(2, b)] + $f($f(vy / lv) * off[b]));
let ry = $f(q[($i(2, b) + 1 | 0)] - $f($f(vx / lv) * off[b]));
let det = $f($f(ux * vy) - $f(uy * vx));
if ((Math.abs(det) < 0.0010000000474974513)) return qn;
let t = $f($f($f($f(rx - px) * vy) - $f($f(ry - py) * vx)) / det);
o[$i(2, i)] = $f(px + $f(ux * t));
o[($i(2, i) + 1 | 0)] = $f(py + $f(uy * t));
keep[i] = (off[i] == 0);
}
o = this.refine(o, keep, 1);
for (let i = 0; (i < 4); i++) {
o[$i(2, i)] = SheetDetector$clamp($f(o[$i(2, i)] / this.w), 0, 1);
o[($i(2, i) + 1 | 0)] = SheetDetector$clamp($f(o[($i(2, i) + 1 | 0)] / this.h), 0, 1);
}
o = EdgeDetector$order(o);
return (EdgeDetector$isConvex(o) ? o : qn);
}
lightEdge(x0, y0, dx, dy, nx, ny) {
let s = 0;
let c = 0;
for (let t = 0; (t < 30); t++) {
let f = $f(0.03999999910593033 + $f($f(0.9200000166893005 * t) / 29));
let x = $f(x0 + $f(dx * f));
let y = $f(y0 + $f(dy * f));
let ix = $d($f(x - $f(nx * this.d)));
let iy = $d($f(y - $f(ny * this.d)));
let ox = $d($f(x + $f(nx * this.d)));
let oy = $d($f(y + $f(ny * this.d)));
if (((((((((ix < 0) || (iy < 0)) || (ix >= this.w)) || (iy >= this.h)) || (ox < 0)) || (oy < 0)) || (ox >= this.w)) || (oy >= this.h))) continue;
let li = this.light[($i(iy, this.w) + ix | 0)];
let lo = this.light[($i(oy, this.w) + ox | 0)];
let v = $f($f(li - lo) / Math.max(1, Math.max(li, lo)));
c++;
s = $f(s + $f(Math.sign(v) * SheetDetector$clamp($f($f(Math.abs(v) - 0.05000000074505806) / 0.10000000149011612), 0, 1)));
}
return ((c < 10) ? 0 : $f(Math.abs(s) / c));
}
joint(qn, good) {
if (!this.ok) return 0;
let q = new Float32Array(8);
for (let i = 0; (i < 4); i++) {
q[$i(2, i)] = $f(qn[$i(2, i)] * this.w);
q[($i(2, i) + 1 | 0)] = $f(qn[($i(2, i) + 1 | 0)] * this.h);
}
let sum = 0;
let per = 0;
let min = 1;
let blen = 0;
let gd = 0;
for (let i = 0; (i < 4); i++) {
let j = ((i + 1 | 0) % 4 | 0);
let x0 = q[$i(2, i)];
let y0 = q[($i(2, i) + 1 | 0)];
let dx = $f(q[$i(2, j)] - x0);
let dy = $f(q[($i(2, j) + 1 | 0)] - y0);
let len = $f(Math.hypot(dx, dy));
if ((len < 6)) return 0;
dx = $f(dx / len);
dy = $f(dy / len);
let nx = dy;
let ny = (-dx);
let acc = 0;
let dep = $f(0.4000000059604645 * this.depth(q, i));
let c = 0;
let out = 0;
let inner = 0;
let text = 0;
let S = 24;
for (let t = 0; (t < S); t++) {
let f = $f(0.03999999910593033 + $f($f(0.9200000166893005 * t) / (S - 1 | 0)));
let x = $f(x0 + $f($f(dx * len) * f));
let y = $f(y0 + $f($f(dy * len) * f));
let ix = $d($f(x - $f(nx * this.d)));
let iy = $d($f(y - $f(ny * this.d)));
let ox = $d($f(x + $f(nx * this.d)));
let oy = $d($f(y + $f(ny * this.d)));
if (((((ox < 0) || (oy < 0)) || (ox >= this.w)) || (oy >= this.h))) {
out++;
continue;
}
if (((((ix < 0) || (iy < 0)) || (ix >= this.w)) || (iy >= this.h))) continue;
c++;
let li = this.light[($i(iy, this.w) + ix | 0)];
let lo = this.light[($i(oy, this.w) + ox | 0)];
let sl = ((li < $f(0.30000001192092896 * this.white)) ? 0 : SheetDetector$clamp($f($f($f(Math.abs($f(lo - li)) / Math.max(li, lo)) - 0.05999999865889549) / 0.1599999964237213), 0, 1));
let sw = Math.max(this.step(this.warm, x, y, nx, ny, 1), this.step(this.warm, x, y, nx, ny, (-1)));
acc = $f(acc + Math.max(sl, sw));
if (((sl < 0.8999999761581421) && this.textBeyond(x, y, nx, ny))) text++;
if (((t & 1) == 0)) for (let o = $f(2.5999999046325684 * this.d); (o < dep); o = $f(o + this.d)) {
if ((this.step(this.warm, $f(x - $f(nx * o)), $f(y - $f(ny * o)), nx, ny, 1) > 0.550000011920929)) {
inner++;
break;
}
}
}
per = $f(per + len);
if (((out > (S / 2 | 0)) || (c == 0))) {
blen = $f(blen + len);
continue;
}
let s = $f($f($f(acc / c) * $f(1 - $f(0.75 * SheetDetector$clamp($f($f($f($f(2 * inner) / c) - 0.75) / 0.30000001192092896), 0, 1)))) * $f(1 - $f(0.4000000059604645 * SheetDetector$clamp($f($f($f(text / $f(c)) - 0.4000000059604645) / 0.30000001192092896), 0, 1))));
sum = $f(sum + $f(s * len));
min = Math.min(min, s);
if ((s >= 0.6000000238418579)) gd++;
}
good[0] = gd;
let seen = $f(per - blen);
return ((seen < $f(0.30000001192092896 * per)) ? 0 : $f($f($f($f(0.6200000047683716 * sum) / seen) + $f(0.3799999952316284 * min)) * $f(1 - $f($f(0.30000001192092896 * blen) / per))));
}
search(sign) {
let cx = $f(this.w / 2);
let cy = $f(this.h / 2);
let R = $f(Math.hypot(cx, cy));
let dr = Math.max(1, $f(this.side / 110));
let dt = Math.max(1.5, $f(this.side / 64));
let nr = ($d($f($f(2 * R) / dr)) + 1 | 0);
let nt = $d($f(R / dt));
let val = new Float32Array($i(120, nr));
for (let a = 0; (a < 120); a++) {
let th = ((6.283185307179586 * a) / 120);
let nx = $f(Math.cos(th));
let ny = $f(Math.sin(th));
for (let r = 0; (r < nr); r++) {
let rho = $f((-R) + $f(r * dr));
let bx = $f(cx + $f(nx * rho));
let by = $f(cy + $f(ny * rho));
let run = 0;
let top = 0;
for (let t = (-nt | 0); (t <= nt); t++) {
let x = $f(bx - $f($f(ny * t) * dt));
let y = $f(by + $f($f(nx * t) * dt));
if (((((x < 0) || (y < 0)) || (x >= this.w)) || (y >= this.h))) {
run = 0;
continue;
}
let s = this.step(this.warm, x, y, nx, ny, sign);
run = $f(run + $f(((s < 0) ? 0 : s) - 0.3799999952316284));
if ((run < 0)) run = 0;
else if ((run > top)) top = run;
}
val[($i(a, nr) + r | 0)] = $f(top * dt);
}
}
let ln = new Array(34).fill(null);
let m = 0;
let minVal = $f(0.08500000089406967 * this.side);
let da = 2;
let drr = $r($f($f(0.03500000014901161 * this.side) / dr));
while ((m < 30)) {
let bi = (-1);
let bv = minVal;
for (let k = 0; (k < val.length); k++) if ((val[k] > bv)) {
bv = val[k];
bi = k;
}
if ((bi < 0)) break;
let a = (bi / nr | 0);
let r = (bi % nr | 0);
for (let i = (-da | 0); (i <= da); i++) {
let aa = ((((a + i | 0) % 120 | 0) + 120 | 0) % 120 | 0);
for (let j = Math.max(0, (r - drr | 0)); (j <= Math.min((nr - 1 | 0), (r + drr | 0))); j++) val[($i(aa, nr) + j | 0)] = 0;
}
let th = ((6.283185307179586 * a) / 120);
ln[m++] = Float32Array.of($f(Math.cos(th)), $f(Math.sin(th)), $f((-R) + $f(r * dr)), $f(a), 0);
}
let e = 0.5;
ln[m++] = Float32Array.of(1, 0, $f(cx - e), 0, 1);
ln[m++] = Float32Array.of(0, 1, $f(cy - e), 30, 1);
ln[m++] = Float32Array.of((-1), 0, $f(cx - e), 60, 1);
ln[m++] = Float32Array.of(0, (-1), $f(cy - e), 90, 1);
let L = $copyOf(ln, m);
L.sort((p, q) => $cmp(p[3], q[3]));
let lo = 16;
let hi = 44;
let q = new Float32Array(8);
let K = 70;
let nk = 0;
let kq = new Array(K).fill(null);
let ks = new Float32Array(K);
let kb = new Int32Array(K);
for (let i = 0; (i < m); i++) for (let j = (i + 1 | 0); (j < m); j++) {
let g1 = $f(L[j][3] - L[i][3]);
if ((g1 < lo)) continue;
if ((g1 > hi)) break;
for (let k = (j + 1 | 0); (k < m); k++) {
let g2 = $f(L[k][3] - L[j][3]);
if ((g2 < lo)) continue;
if ((g2 > hi)) break;
for (let l = (k + 1 | 0); (l < m); l++) {
let g3 = $f(L[l][3] - L[k][3]);
let g4 = $f(120 - $f(L[l][3] - L[i][3]));
if ((g3 < lo)) continue;
if ((g3 > hi)) break;
if (((g4 < lo) || (g4 > hi))) continue;
if (($f($f($f(L[i][4] + L[j][4]) + L[k][4]) + L[l][4]) > 2)) continue;
if ((((!this.meet(L[l], L[i], q, 0) || !this.meet(L[i], L[j], q, 2)) || !this.meet(L[j], L[k], q, 4)) || !this.meet(L[k], L[l], q, 6))) continue;
let bm = $d($f($f($f(L[i][4] + $f(2 * L[j][4])) + $f(4 * L[k][4])) + $f(8 * L[l][4])));
let s = this.score(this.warm, q, bm, sign, null, false);
if (((s <= 0.30000001192092896) || ((nk == K) && (s <= ks[(K - 1 | 0)])))) continue;
let p = ((nk < K) ? nk++ : (K - 1 | 0));
while (((p > 0) && (ks[(p - 1 | 0)] < s))) {
ks[p] = ks[(p - 1 | 0)];
kq[p] = kq[(p - 1 | 0)];
kb[p] = kb[(p - 1 | 0)];
p--;
}
ks[p] = s;
kq[p] = q.slice();
kb[p] = bm;
}
}
}
let bestQ = null;
let bestS = 0;
let bm = 0;
for (let i = 0; ((i < nk) && (ks[i] > bestS)); i++) {
let s = this.score(this.warm, kq[i], kb[i], sign, null, true);
if ((s > bestS)) {
bestS = s;
bestQ = kq[i];
bm = kb[i];
}
}
if ((bestQ == null)) return null;
let bd = Uint8Array.of(((bm & 1) != 0), ((bm & 2) != 0), ((bm & 4) != 0), ((bm & 8) != 0));
bestQ = this.refine(bestQ, bd, sign);
let good = new Int32Array(1);
let s = Math.max($f(bestS * 0.9700000286102295), this.score(this.warm, bestQ, bm, sign, good, true));
for (let i = 0; (i < 4); i++) {
bestQ[$i(2, i)] = SheetDetector$clamp($f(bestQ[$i(2, i)] / this.w), 0, 1);
bestQ[($i(2, i) + 1 | 0)] = SheetDetector$clamp($f(bestQ[($i(2, i) + 1 | 0)] / this.h), 0, 1);
}
bestQ = EdgeDetector$order(bestQ);
return (EdgeDetector$isConvex(bestQ) ? new SheetDetector$Sheet(bestQ, s, good[0]) : null);
}
meet(a, b, q, o) {
let det = $f($f(a[0] * b[1]) - $f(b[0] * a[1]));
if ((Math.abs(det) < 0.30000001192092896)) return false;
let x = $f($f(this.w / 2) + $f($f($f(a[2] * b[1]) - $f(b[2] * a[1])) / det));
let y = $f($f(this.h / 2) + $f($f($f(a[0] * b[2]) - $f(b[0] * a[2])) / det));
let mx = $f(0.11999999731779099 * this.w);
let my = $f(0.11999999731779099 * this.h);
if (((((x < (-mx)) || (y < (-my))) || (x > $f(this.w + mx))) || (y > $f(this.h + my)))) return false;
q[o] = x;
q[(o + 1 | 0)] = y;
return true;
}
score(mp, q, border, sign, good, full) {
let area = $f(SheetDetector$quadArea(q) / this.n);
if ((area < 0.10000000149011612)) return 0;
if ((full && !this.paperInside(q))) return 0;
let sum = 0;
let per = 0;
let min = 1;
let blen = 0;
let open = 1;
let nb = $d(border);
let gd = 0;
for (let i = 0; (i < 4); i++) {
let j = ((i + 1 | 0) % 4 | 0);
let x0 = q[$i(2, i)];
let y0 = q[($i(2, i) + 1 | 0)];
let dx = $f(q[$i(2, j)] - x0);
let dy = $f(q[($i(2, j) + 1 | 0)] - y0);
let len = $f(Math.hypot(dx, dy));
if ((len < $f(0.1599999964237213 * this.side))) return 0;
dx = $f(dx / len);
dy = $f(dy / len);
let nx = dy;
let ny = (-dx);
let bd = ((nb & (1 << i)) != 0);
let c = 0;
let S = 20;
let inner = 0;
let text = 0;
let acc = 0;
let depth = $f(0.4000000059604645 * this.depth(q, i));
for (let t = 0; (t < S); t++) {
let f = $f(0.05000000074505806 + $f($f(0.8999999761581421 * t) / (S - 1 | 0)));
let x = $f(x0 + $f($f(dx * len) * f));
let y = $f(y0 + $f($f(dy * len) * f));
let ix = $d($f(x - $f(nx * this.d)));
let iy = $d($f(y - $f(ny * this.d)));
if (((((ix < 0) || (iy < 0)) || (ix >= this.w)) || (iy >= this.h))) continue;
c++;
if ((full && ((t & 1) == 0))) {
for (let o = (bd ? this.d : $f(2.5999999046325684 * this.d)); (o < depth); o = $f(o + this.d)) {
if ((this.step(mp, $f(x - $f(nx * o)), $f(y - $f(ny * o)), nx, ny, sign) > 0.550000011920929)) {
inner++;
break;
}
}
}
if (bd) {
if (this.dark[($i(iy, this.w) + ix | 0)]) acc++;
continue;
}
let s = this.step(mp, x, y, nx, ny, sign);
acc = $f(acc + ((s < 0) ? 0.4000000059604645 : s));
if ((full && this.textBeyond(x, y, nx, ny))) text++;
}
if ((c < (S / 3 | 0))) {
blen = $f(blen + len);
per = $f(per + len);
continue;
}
per = $f(per + len);
let in_ = (full ? SheetDetector$clamp($f($f($f($f(2 * inner) / c) - 0.75) / 0.30000001192092896), 0, 1) : 0);
if (bd) {
if (((acc > $f(0.3499999940395355 * c)) || (in_ > 0.699999988079071))) return 0;
open = $f(open * $f(1 - $f(0.6000000238418579 * SheetDetector$clamp($f($f($f($f(2 * inner) / c) - 0.3499999940395355) / 0.3499999940395355), 0, 1))));
blen = $f(blen + len);
continue;
}
let s = $f($f($f(acc / c) * $f(1 - $f(0.75 * in_))) * $f(1 - $f(0.4000000059604645 * SheetDetector$clamp($f($f($f(text / $f(c)) - 0.4000000059604645) / 0.30000001192092896), 0, 1))));
if ((s < 0.2199999988079071)) return 0;
sum = $f(sum + $f(s * len));
min = Math.min(min, s);
if ((s >= 0.6000000238418579)) gd++;
}
if ((good != null)) good[0] = gd;
let seen = $f(per - blen);
if ((seen < $f(0.4000000059604645 * per))) return 0;
return $f($f($f($f($f($f(0.6200000047683716 * sum) / seen) + $f(0.3799999952316284 * min)) * $f(1 - $f($f(0.30000001192092896 * blen) / per))) * open) * $f(0.949999988079071 + $f(0.05000000074505806 * Math.min(1, $f(area / 0.5)))));
}
textBeyond(x, y, nx, ny) {
for (let o = $f(2.4000000953674316 * this.d); (o < $f(5 * this.d)); o = $f(o + 1)) {
let ox = $d($f(x + $f(nx * o)));
let oy = $d($f(y + $f(ny * o)));
if ((((((ox < 0) || (oy < 0)) || (ox >= this.w)) || (oy >= this.h)) || this.dark[($i(oy, this.w) + ox | 0)])) return false;
if (this.marks[($i(oy, this.w) + ox | 0)]) return true;
}
return false;
}
depth(q, i) {
let a = $i(2, i);
let b = $i(2, ((i + 1 | 0) % 4 | 0));
let c = $i(2, ((i + 2 | 0) % 4 | 0));
let e = $i(2, ((i + 3 | 0) % 4 | 0));
return $f(Math.hypot($f($f($f($f(q[a] + q[b]) - q[c]) - q[e]) / 2), $f($f($f($f(q[(a + 1 | 0)] + q[(b + 1 | 0)]) - q[(c + 1 | 0)]) - q[(e + 1 | 0)]) / 2)));
}
paperInside(q) {
let c = 0;
let g = 0;
for (let j = 0; (j < 8); j++) for (let i = 0; (i < 8); i++) {
let s = $f(0.07999999821186066 + $f(0.11999999731779099 * i));
let t = $f(0.07999999821186066 + $f(0.11999999731779099 * j));
let x = $f($f($f(1 - t) * $f($f($f(1 - s) * q[0]) + $f(s * q[2]))) + $f(t * $f($f($f(1 - s) * q[6]) + $f(s * q[4]))));
let y = $f($f($f(1 - t) * $f($f($f(1 - s) * q[1]) + $f(s * q[3]))) + $f(t * $f($f($f(1 - s) * q[7]) + $f(s * q[5]))));
if (((((x < 0) || (y < 0)) || (x >= this.w)) || (y >= this.h))) continue;
c++;
if (!this.dark[($i($d(y), this.w) + $d(x) | 0)]) g++;
}
return ((c > 20) && (g >= $f(0.8600000143051147 * c)));
}
refine(q, bd, sign) {
let P = new Array(4).fill(null);
for (let i = 0; (i < 4); i++) {
let j = ((i + 1 | 0) % 4 | 0);
let dx = $f(q[$i(2, j)] - q[$i(2, i)]);
let dy = $f(q[($i(2, j) + 1 | 0)] - q[($i(2, i) + 1 | 0)]);
let len = $f(Math.hypot(dx, dy));
if ((len < 6)) return q;
P[i] = Float32Array.of($f(q[$i(2, i)] + $f(0.10000000149011612 * dx)), $f(q[($i(2, i) + 1 | 0)] + $f(0.10000000149011612 * dy)), $f(q[$i(2, i)] + $f(0.8999999761581421 * dx)), $f(q[($i(2, i) + 1 | 0)] + $f(0.8999999761581421 * dy)), $f(dy / len), $f((-dx) / len), 0, 0);
}
let max = $f(0.03500000014901161 * this.side);
let steps = Float32Array.of($f(0.019999999552965164 * this.side), $f(0.009999999776482582 * this.side), $f(0.004999999888241291 * this.side), $f(0.0024999999441206455 * this.side));
let mv = [Int32Array.of(1, 0), Int32Array.of((-1), 0), Int32Array.of(0, 1), Int32Array.of(0, (-1)), Int32Array.of(1, 1), Int32Array.of((-1), (-1)), Int32Array.of(1, (-1)), Int32Array.of((-1), 1)];
for (let i = 0; (i < 4); i++) {
if (bd[i]) continue;
let p = P[i];
let cur = this.along(p, 0, 0, sign);
let a = 0;
let b = 0;
for (const st of steps) {
for (let it = 0; (it < 4); it++) {
let ba = a;
let bb = b;
let bv = cur;
for (const v of mv) {
let na = $f(a + $f(v[0] * st));
let nb = $f(b + $f(v[1] * st));
if (((Math.abs(na) > max) || (Math.abs(nb) > max))) continue;
let f = this.along(p, na, nb, sign);
if ((f > $f(bv + 9.999999747378752E-5))) {
bv = f;
ba = na;
bb = nb;
}
}
if ((bv <= cur)) break;
cur = bv;
a = ba;
b = bb;
}
}
p[0] += $f(p[4] * a);
p[1] += $f(p[5] * a);
p[2] += $f(p[4] * b);
p[3] += $f(p[5] * b);
}
let o = new Float32Array(8);
for (let i = 0; (i < 4); i++) {
let u = P[((i + 3 | 0) % 4 | 0)];
let v = P[i];
let ux = $f(u[2] - u[0]);
let uy = $f(u[3] - u[1]);
let vx = $f(v[2] - v[0]);
let vy = $f(v[3] - v[1]);
let det = $f($f(ux * vy) - $f(uy * vx));
if ((Math.abs(det) < 0.0010000000474974513)) return q;
let t = $f($f($f($f(v[0] - u[0]) * vy) - $f($f(v[1] - u[1]) * vx)) / det);
o[$i(2, i)] = $f(u[0] + $f(ux * t));
o[($i(2, i) + 1 | 0)] = $f(u[1] + $f(uy * t));
}
return o;
}
along(p, a, b, sign) {
let x0 = $f(p[0] + $f(p[4] * a));
let y0 = $f(p[1] + $f(p[5] * a));
let x1 = $f(p[2] + $f(p[4] * b));
let y1 = $f(p[3] + $f(p[5] * b));
let dx = $f(x1 - x0);
let dy = $f(y1 - y0);
let len = $f(Math.hypot(dx, dy));
let g = Math.max(1, $f(this.side * 0.006000000052154064));
let sum = 0;
let nx = $f(dy / len);
let ny = $f((-dx) / len);
let S = 44;
for (let t = 0; (t < S); t++) {
let f = $f((-0.05999999865889549) + $f($f(1.1200000047683716 * t) / (S - 1 | 0)));
sum = $f(sum + this.jump($f(x0 + $f(dx * f)), $f(y0 + $f(dy * f)), nx, ny, g, sign));
}
return $f(sum / S);
}
jump(x, y, nx, ny, g, sign) {
let in_ = 0;
let out = 0;
let di = 0;
let dq = 0;
let no = 0;
let ni = 0;
for (let t = 1; (t <= 4); t++) {
let f = $f(g * t);
let ix = $d($f(x - $f(nx * f)));
let iy = $d($f(y - $f(ny * f)));
let ox = $d($f(x + $f(nx * f)));
let oy = $d($f(y + $f(ny * f)));
if (((((ix >= 0) && (iy >= 0)) && (ix < this.w)) && (iy < this.h))) {
let k = ($i(iy, this.w) + ix | 0);
ni++;
if (this.dark[k]) di++;
else in_ = $f(in_ + this.raw[k]);
}
if (((((ox >= 0) && (oy >= 0)) && (ox < this.w)) && (oy < this.h))) {
let k = ($i(oy, this.w) + ox | 0);
no++;
if (this.dark[k]) dq++;
else out = $f(out + this.raw[k]);
}
}
if (((ni == 0) || (no == 0))) return 0;
let bright = $f(1 - $f(di / $f(ni)));
let s = (((dq == no) || (di == ni)) ? 0 : SheetDetector$clamp($f($f(sign * $f($f(out / (no - dq | 0)) - $f(in_ / (ni - di | 0)))) / 0.04500000178813934), (-0.5), 1));
return $f($f(bright * bright) * Math.max($f(dq / $f(no)), $f($f(s * $f(1 - $f(dq / $f(no)))) + $f(dq / $f(no)))));
}
}
function EdgeDetector$detect(gray, w, h) {
if (((((gray == null) || (w < 24)) || (h < 24)) || (gray.length < $i(w, h)))) return null;
let s = EdgeDetector$SCRATCH.get();
s.ensure(w, h);
EdgeDetector$blur(gray, w, h, s.tmp, s.blur);
EdgeDetector$sobel(s.blur, w, h, s);
let high = EdgeDetector$suppress(w, h, s);
let low = Math.max(240, $d($f(high * 0.4000000059604645)));
EdgeDetector$hysteresis(w, high, low, s);
EdgeDetector$dilate(w, h, s);
EdgeDetector$buildMask(w, h, low, s);
s.ncand = 0;
EdgeDetector$edgeCandidates(w, h, s);
EdgeDetector$brightCandidates(w, h, s);
EdgeDetector$houghCandidates(w, h, s);
s.borderStart = s.ncand;
s.p95 = EdgeDetector$percentile95(w, h, s);
s.agnostic = true;
EdgeDetector$borderCandidates(w, h, s);
s.agnostic = false;
if ((s.ncand == 0)) return EdgeDetector$finish(EdgeDetector$fallback(w, h, s), w, h, s);
let band = Math.max(3, $r($f(0.029999999329447746 * Math.min(w, h))));
let bestScore = 0;
for (let c = 0; (c < s.ncand); c++) {
if (((c < s.borderStart) && EdgeDetector$isDuplicate(s.cand, c))) continue;
$copy(s.cand, $i(c, 8), s.work, 0, 8);
s.agnostic = (c >= s.borderStart);
let sc = EdgeDetector$score(s.work, w, h, s);
if ((sc > bestScore)) {
bestScore = sc;
$copy(s.work, 0, s.best, 0, 8);
}
for (let it = 0; (it < 3); it++) {
let bd = ((c >= s.borderStart) ? 2 : ((it == 0) ? band : Math.max(2, (band / 2 | 0))));
if (!EdgeDetector$refine(s.work, w, h, 100, bd, s, s.next)) break;
let moved = EdgeDetector$maxMove(s.work, s.next);
$copy(s.next, 0, s.work, 0, 8);
sc = EdgeDetector$score(s.work, w, h, s);
if ((sc > bestScore)) {
bestScore = sc;
$copy(s.work, 0, s.best, 0, 8);
}
if ((moved < 0.25)) break;
}
}
s.agnostic = false;
if ((bestScore <= 0)) {
return EdgeDetector$finish(EdgeDetector$fallback(w, h, s), w, h, s);
}
let r = new Float32Array(8);
for (let i = 0; (i < 4); i++) {
r[$i(2, i)] = EdgeDetector$clamp01($f($f(s.best[$i(2, i)] + 0.5) / w));
r[($i(2, i) + 1 | 0)] = EdgeDetector$clamp01($f($f(s.best[($i(2, i) + 1 | 0)] + 0.5) / h));
}
r = EdgeDetector$order(r);
return (EdgeDetector$isConvex(r) ? EdgeDetector$finish(r, w, h, s) : null);
}
function EdgeDetector$order(p) {
let cx = $f($f($f($f(p[0] + p[2]) + p[4]) + p[6]) * 0.25);
let cy = $f($f($f($f(p[1] + p[3]) + p[5]) + p[7]) * 0.25);
let idx = Int32Array.of(0, 1, 2, 3);
let ang = new Float64Array(4);
for (let i = 0; (i < 4); i++) ang[i] = Math.atan2($f(p[($i(2, i) + 1 | 0)] - cy), $f(p[$i(2, i)] - cx));
for (let i = 1; (i < 4); i++) {
let v = idx[i];
let j = (i - 1 | 0);
while (((j >= 0) && (ang[idx[j]] > ang[v]))) {
idx[(j + 1 | 0)] = idx[j];
j--;
}
idx[(j + 1 | 0)] = v;
}
let start = 0;
let bestSum = 3.4028234663852886E38;
for (let k = 0; (k < 4); k++) {
let i = idx[k];
let sum = $f(p[$i(2, i)] + p[($i(2, i) + 1 | 0)]);
if ((sum < bestSum)) {
bestSum = sum;
start = k;
}
}
let r = new Float32Array(8);
for (let k = 0; (k < 4); k++) {
let i = idx[((start + k | 0) & 3)];
r[$i(2, k)] = p[$i(2, i)];
r[($i(2, k) + 1 | 0)] = p[($i(2, i) + 1 | 0)];
}
return r;
}
function EdgeDetector$isConvex(q) {
if (((q == null) || (q.length < 8))) return false;
for (let i = 0; (i < 8); i++) if ((Number.isNaN(q[i]) || (Math.abs(q[i]) === Infinity))) return false;
let sign = 0;
for (let i = 0; (i < 4); i++) {
let a = $i(2, i);
let b = $i(2, ((i + 1 | 0) & 3));
let c = $i(2, ((i + 2 | 0) & 3));
let ax = $f(q[b] - q[a]);
let ay = $f(q[(b + 1 | 0)] - q[(a + 1 | 0)]);
let bx = $f(q[c] - q[b]);
let by = $f(q[(c + 1 | 0)] - q[(b + 1 | 0)]);
let la = $f($f(ax * ax) + $f(ay * ay));
let lb = $f($f(bx * bx) + $f(by * by));
if (((la < 9.999999960041972E-13) || (lb < 9.999999960041972E-13))) return false;
let cr = $f($f(ax * by) - $f(ay * bx));
if (($f(cr * cr) < $f($f(9.999999747378752E-5 * la) * lb))) return false;
let sg = ((cr > 0) ? 1 : (-1));
if ((sign == 0)) sign = sg;
else if ((sg != sign)) return false;
}
return true;
}
function EdgeDetector$blur(g, w, h, tmp, out) {
for (let y = 0; (y < h); y++) {
let o = $i(y, w);
let v0 = (g[o] & 255);
let v1 = (g[(o + 1 | 0)] & 255);
let v2 = (g[(o + 2 | 0)] & 255);
let v3 = (g[(o + 3 | 0)] & 255);
let l0 = (g[((o + w | 0) - 1 | 0)] & 255);
let l1 = (g[((o + w | 0) - 2 | 0)] & 255);
let l2 = (g[((o + w | 0) - 3 | 0)] & 255);
let l3 = (g[((o + w | 0) - 4 | 0)] & 255);
tmp[o] = (($i(11, v0) + $i(4, v1) | 0) + v2 | 0);
tmp[(o + 1 | 0)] = ((($i(5, v0) + $i(6, v1) | 0) + $i(4, v2) | 0) + v3 | 0);
tmp[((o + w | 0) - 1 | 0)] = (($i(11, l0) + $i(4, l1) | 0) + l2 | 0);
tmp[((o + w | 0) - 2 | 0)] = ((($i(5, l0) + $i(6, l1) | 0) + $i(4, l2) | 0) + l3 | 0);
let p0 = v0;
let p1 = v1;
let p2 = v2;
let p3 = v3;
for (let x = 2; (x < (w - 2 | 0)); x++) {
let p4 = (g[((o + x | 0) + 2 | 0)] & 255);
tmp[(o + x | 0)] = (((p0 + ((p1 + p3 | 0) << 2) | 0) + $i(6, p2) | 0) + p4 | 0);
p0 = p1;
p1 = p2;
p2 = p3;
p3 = p4;
}
}
for (let y = 0; (y < h); y++) {
let r0 = $i(y, w);
let rm2 = $i(((y >= 2) ? (y - 2 | 0) : 0), w);
let rm1 = $i(((y >= 1) ? (y - 1 | 0) : 0), w);
let rp1 = $i((((y + 1 | 0) < h) ? (y + 1 | 0) : (h - 1 | 0)), w);
let rp2 = $i((((y + 2 | 0) < h) ? (y + 2 | 0) : (h - 1 | 0)), w);
for (let x = 0; (x < w); x++) {
out[(r0 + x | 0)] = ((((tmp[(rm2 + x | 0)] + ((tmp[(rm1 + x | 0)] + tmp[(rp1 + x | 0)] | 0) << 2) | 0) + $i(6, tmp[(r0 + x | 0)]) | 0) + tmp[(rp2 + x | 0)] | 0) >> 4);
}
}
}
function EdgeDetector$sobel(a, w, h, s) {
let gx = s.gx;
let gy = s.gy;
let mag = s.mag;
for (let y = 1; (y < (h - 1 | 0)); y++) {
let o = $i(y, w);
let u = (o - w | 0);
let d = (o + w | 0);
let vA = ((a[u] + $i(2, a[o]) | 0) + a[d] | 0);
let dA = (a[d] - a[u] | 0);
let vB = ((a[(u + 1 | 0)] + $i(2, a[(o + 1 | 0)]) | 0) + a[(d + 1 | 0)] | 0);
let dB = (a[(d + 1 | 0)] - a[(u + 1 | 0)] | 0);
for (let x = 1; (x < (w - 1 | 0)); x++) {
let xn = (x + 1 | 0);
let vC = ((a[(u + xn | 0)] + $i(2, a[(o + xn | 0)]) | 0) + a[(d + xn | 0)] | 0);
let dC = (a[(d + xn | 0)] - a[(u + xn | 0)] | 0);
let sx = (vC - vA | 0);
let sy = ((dA + $i(2, dB) | 0) + dC | 0);
let i = (o + x | 0);
gx[i] = sx;
gy[i] = sy;
mag[i] = (((sx < 0) ? (-sx | 0) : sx) + ((sy < 0) ? (-sy | 0) : sy) | 0);
vA = vB;
vB = vC;
dA = dB;
dB = dC;
}
}
}
function EdgeDetector$suppress(w, h, s) {
let gx = s.gx;
let gy = s.gy;
let mag = s.mag;
let nms = s.nms;
let list = s.list;
let hist = s.hist;
let e = s.edge;
let sb = s.sbin;
for (let k = 0, n = s.listN; (k < n); k++) {
let i = list[k];
nms[i] = 0;
e[i] = 0;
sb[i] = 0;
}
hist.fill(0);
let cnt = 0;
let strong = 0;
for (let y = 2; (y < (h - 2 | 0)); y++) {
let o = $i(y, w);
for (let x = 2; (x < (w - 2 | 0)); x++) {
let i = (o + x | 0);
let m = mag[i];
if ((m < 100)) continue;
let sx = gx[i];
let sy = gy[i];
let ax = ((sx < 0) ? (-sx | 0) : sx);
let ay = ((sy < 0) ? (-sy | 0) : sy);
let n1;
let n2;
if (($i(ay, 1000) <= $i(ax, 414))) {
n1 = mag[(i - 1 | 0)];
n2 = mag[(i + 1 | 0)];
}
else if (($i(ax, 1000) <= $i(ay, 414))) {
n1 = mag[(i - w | 0)];
n2 = mag[(i + w | 0)];
}
else if (((sx ^ sy) >= 0)) {
n1 = mag[((i - w | 0) - 1 | 0)];
n2 = mag[((i + w | 0) + 1 | 0)];
}
else {
n1 = mag[((i - w | 0) + 1 | 0)];
n2 = mag[((i + w | 0) - 1 | 0)];
}
if (((m > n1) && (m >= n2))) {
nms[i] = m;
list[cnt++] = i;
if ((m >= 240)) {
let b = (m >> 5);
hist[((b > 1023) ? 1023 : b)]++;
strong++;
}
}
}
}
s.listN = cnt;
if ((strong == 0)) return 600;
let target = $d($f(strong * 0.5));
let acc = 0;
let bin = 0;
for (; (bin < 1023); bin++) {
acc = (acc + hist[bin] | 0);
if ((acc >= target)) break;
}
return Math.min(1400, Math.max(600, ((bin + 1 | 0) << 5)));
}
function EdgeDetector$hysteresis(w, high, low, s) {
let nms = s.nms;
let list = s.list;
let el = s.elist;
let e = s.edge;
let sp = 0;
for (let k = 0, n = s.listN; (k < n); k++) {
let i = list[k];
if ((nms[i] >= high)) {
e[i] = 1;
el[sp++] = i;
}
}
let head = 0;
while ((head < sp)) {
let i = el[head++];
for (let dy = (-w | 0); (dy <= w); dy = (dy + w | 0)) {
for (let dx = (-1); (dx <= 1); dx++) {
let j = ((i + dy | 0) + dx | 0);
if (((e[j] == 0) && (nms[j] >= low))) {
e[j] = 1;
el[sp++] = j;
}
}
}
}
s.edgeN = sp;
}
function EdgeDetector$dilate(w, h, s) {
let d = s.dil;
d.fill(0, 0, $i(w, h));
let el = s.elist;
for (let k = 0, n = s.edgeN; (k < n); k++) {
let i = el[k];
let u = (i - w | 0);
let b = (i + w | 0);
d[(u - 1 | 0)] = 1;
d[u] = 1;
d[(u + 1 | 0)] = 1;
d[(i - 1 | 0)] = 1;
d[i] = 1;
d[(i + 1 | 0)] = 1;
d[(b - 1 | 0)] = 1;
d[b] = 1;
d[(b + 1 | 0)] = 1;
}
}
function EdgeDetector$buildMask(w, h, low, s) {
let n = $i(w, h);
let om = s.omask;
let t = s.omTmp;
t.fill(0, 0, n);
om.fill(0, 0, n);
let list = s.list;
let nms = s.nms;
let gx = s.gx;
let gy = s.gy;
let sb = s.sbin;
for (let k = 0, c = s.listN; (k < c); k++) {
let i = list[k];
let ob = EdgeDetector$orientBin(gx[i], gy[i]);
sb[i] = ((nms[i] >= 240) ? ((ob + 1 | 0) << 24 >> 24) : 0);
let b = EdgeDetector$SPREAD[ob];
t[(i - 2 | 0)] = ((t[(i - 2 | 0)] | b) << 24 >> 24);
t[(i - 1 | 0)] = ((t[(i - 1 | 0)] | b) << 24 >> 24);
t[i] = ((t[i] | b) << 24 >> 24);
t[(i + 1 | 0)] = ((t[(i + 1 | 0)] | b) << 24 >> 24);
t[(i + 2 | 0)] = ((t[(i + 2 | 0)] | b) << 24 >> 24);
}
for (let y = 2; (y < (h - 2 | 0)); y++) {
let o = $i(y, w);
for (let x = 0; (x < w); x++) {
let v = t[(o + x | 0)];
if ((v == 0)) continue;
let j = (o + x | 0);
om[(j - $i(2, w) | 0)] = ((om[(j - $i(2, w) | 0)] | v) << 24 >> 24);
om[(j - w | 0)] = ((om[(j - w | 0)] | v) << 24 >> 24);
om[j] = ((om[j] | v) << 24 >> 24);
om[(j + w | 0)] = ((om[(j + w | 0)] | v) << 24 >> 24);
om[(j + $i(2, w) | 0)] = ((om[(j + $i(2, w) | 0)] | v) << 24 >> 24);
}
}
}
function EdgeDetector$edgeCandidates(w, h, s) {
let n = $i(w, h);
let d = s.dil;
let q = s.queue;
let el = s.elist;
let kept = 0;
let qEnd = 0;
let minCount = ((w + h | 0) / 3 | 0);
let minBox = $d($f(0.10000000149011612 * n));
for (let k = 0, ne = s.edgeN; (k < ne); k++) {
let i = el[k];
if ((d[i] != 1)) continue;
let start = qEnd;
q[qEnd++] = i;
d[i] = 2;
let head = start;
while ((head < qEnd)) {
let p = q[head++];
for (let r = (p - w | 0); (r <= (p + w | 0)); r = (r + w | 0)) {
if ((d[(r - 1 | 0)] == 1)) {
d[(r - 1 | 0)] = 2;
q[qEnd++] = (r - 1 | 0);
}
if ((d[r] == 1)) {
d[r] = 2;
q[qEnd++] = r;
}
if ((d[(r + 1 | 0)] == 1)) {
d[(r + 1 | 0)] = 2;
q[qEnd++] = (r + 1 | 0);
}
}
}
let cnt = (qEnd - start | 0);
if ((cnt < minCount)) continue;
let minx = w;
let maxx = (-1);
let miny = h;
let maxy = (-1);
for (let j = start; (j < qEnd); j++) {
let p = q[j];
let py = (p / w | 0);
let px = (p - $i(py, w) | 0);
if ((px < minx)) minx = px;
if ((px > maxx)) maxx = px;
if ((py < miny)) miny = py;
if ((py > maxy)) maxy = py;
}
let bw = ((maxx - minx | 0) + 1 | 0);
let bh = ((maxy - miny | 0) + 1 | 0);
if ((((bw < (w / 5 | 0)) || (bh < (h / 5 | 0))) || ($i(bw, bh) < minBox))) continue;
kept = EdgeDetector$keep(s, kept, (bw * bh), start, qEnd, miny, maxy);
}
for (let k = 0; (k < kept); k++) {
EdgeDetector$resetRows(s, s.cMinY[k], s.cMaxY[k]);
EdgeDetector$addRows(s, w, s.cStart[k], s.cEnd[k]);
EdgeDetector$quadFromRows(s, s.cMinY[k], s.cMaxY[k], n, 1, 0);
}
if ((kept >= 2)) {
let y0 = h;
let y1 = (-1);
for (let k = 0; (k < kept); k++) {
y0 = Math.min(y0, s.cMinY[k]);
y1 = Math.max(y1, s.cMaxY[k]);
}
EdgeDetector$resetRows(s, y0, y1);
for (let k = 0; (k < kept); k++) EdgeDetector$addRows(s, w, s.cStart[k], s.cEnd[k]);
EdgeDetector$quadFromRows(s, y0, y1, n, 1, 0);
}
}
function EdgeDetector$brightCandidates(w, h, s) {
let hw = (w >> 1);
let hh = (h >> 1);
let hn = $i(hw, hh);
let b = s.blur;
let hb = s.tmp;
let hist = s.hist256;
hist.fill(0);
for (let y = 0; (y < hh); y++) {
let so = $i($i(2, y), w);
let o = $i(y, hw);
for (let x = 0; (x < hw); x++) {
let j = (so + $i(2, x) | 0);
let v = ((((b[j] + b[(j + 1 | 0)] | 0) + b[(j + w | 0)] | 0) + b[((j + w | 0) + 1 | 0)] | 0) >> 2);
hb[(o + x | 0)] = v;
hist[(v >> 4)]++;
}
}
let sumAll = 0;
for (let v = 0; (v < 256); v++) sumAll = (sumAll + (v * hist[v]));
let sumB = 0;
let wB = 0;
let t = (-1);
let bestVar = (-1);
let bestMB = 0;
let bestMF = 0;
for (let v = 0; (v < 256); v++) {
wB = (wB + hist[v] | 0);
if ((wB == 0)) continue;
let wF = (hn - wB | 0);
if ((wF == 0)) break;
sumB = (sumB + (v * hist[v]));
let mB = (sumB / wB);
let mF = ((sumAll - sumB) / wF);
let var_ = (((wB * wF) * (mB - mF)) * (mB - mF));
if ((var_ > bestVar)) {
bestVar = var_;
t = v;
bestMB = mB;
bestMF = mF;
}
}
if (((t < 0) || ((bestMF - bestMB) < 18))) return;
let thr = ((t + 1 | 0) << 4);
let vis = s.omTmp;
vis.fill(0, 0, hn);
let q = s.queue;
let kept = 0;
let qEnd = 0;
let minCount = $d($f(0.07999999821186066 * hn));
let maxCount = $d($f(0.9700000286102295 * hn));
for (let i = 0; (i < hn); i++) {
if (((vis[i] != 0) || (hb[i] < thr))) continue;
let start = qEnd;
q[qEnd++] = i;
vis[i] = 1;
let head = start;
let minx = hw;
let maxx = (-1);
let miny = hh;
let maxy = (-1);
while ((head < qEnd)) {
let p = q[head++];
let py = (p / hw | 0);
let px = (p - $i(py, hw) | 0);
if ((px < minx)) minx = px;
if ((px > maxx)) maxx = px;
if ((py < miny)) miny = py;
if ((py > maxy)) maxy = py;
if ((((px > 0) && (vis[(p - 1 | 0)] == 0)) && (hb[(p - 1 | 0)] >= thr))) {
vis[(p - 1 | 0)] = 1;
q[qEnd++] = (p - 1 | 0);
}
if ((((px < (hw - 1 | 0)) && (vis[(p + 1 | 0)] == 0)) && (hb[(p + 1 | 0)] >= thr))) {
vis[(p + 1 | 0)] = 1;
q[qEnd++] = (p + 1 | 0);
}
if ((((py > 0) && (vis[(p - hw | 0)] == 0)) && (hb[(p - hw | 0)] >= thr))) {
vis[(p - hw | 0)] = 1;
q[qEnd++] = (p - hw | 0);
}
if ((((py < (hh - 1 | 0)) && (vis[(p + hw | 0)] == 0)) && (hb[(p + hw | 0)] >= thr))) {
vis[(p + hw | 0)] = 1;
q[qEnd++] = (p + hw | 0);
}
}
let cnt = (qEnd - start | 0);
let bw = ((maxx - minx | 0) + 1 | 0);
let bh = ((maxy - miny | 0) + 1 | 0);
if (((cnt < minCount) || (cnt > maxCount))) continue;
if ((((bw >= (hw - 1 | 0)) && (bh >= (hh - 1 | 0))) && (cnt > $f(0.6000000238418579 * hn)))) continue;
kept = EdgeDetector$keep(s, kept, cnt, start, qEnd, miny, maxy);
}
for (let k = 0; (k < kept); k++) {
EdgeDetector$resetRows(s, s.cMinY[k], s.cMaxY[k]);
EdgeDetector$addRows(s, hw, s.cStart[k], s.cEnd[k]);
EdgeDetector$quadFromRows(s, s.cMinY[k], s.cMaxY[k], $i(w, h), 2, 0.5);
}
}
function EdgeDetector$keep(s, kept, key, start, end, miny, maxy) {
let pos;
if ((kept < 4)) {
pos = kept++;
}
else {
let mi = 0;
for (let k = 1; (k < 4); k++) if ((s.cKey[k] < s.cKey[mi])) mi = k;
if ((s.cKey[mi] >= key)) return kept;
pos = mi;
}
s.cKey[pos] = key;
s.cStart[pos] = start;
s.cEnd[pos] = end;
s.cMinY[pos] = miny;
s.cMaxY[pos] = maxy;
return kept;
}
function EdgeDetector$resetRows(s, y0, y1) {
for (let y = y0; (y <= y1); y++) {
s.rowMin[y] = 2147483647;
s.rowMax[y] = (-2147483648);
}
}
function EdgeDetector$addRows(s, w, start, end) {
let q = s.queue;
let mn = s.rowMin;
let mx = s.rowMax;
for (let k = start; (k < end); k++) {
let p = q[k];
let y = (p / w | 0);
let x = (p - $i(y, w) | 0);
if ((x < mn[y])) mn[y] = x;
if ((x > mx[y])) mx[y] = x;
}
}
function EdgeDetector$quadFromRows(s, y0, y1, n, sc, off) {
if ((s.ncand >= 16)) return;
let px = s.ptx;
let py = s.pty;
let m = 0;
for (let y = y0; (y <= y1); y++) {
let a = s.rowMin[y];
let b = s.rowMax[y];
if ((a > b)) continue;
let fy = $f($f(y * sc) + off);
px[m] = $f($f(a * sc) + off);
py[m] = fy;
m++;
if ((b != a)) {
px[m] = $f($f(b * sc) + off);
py[m] = fy;
m++;
}
}
if ((m < 4)) return;
let hn = EdgeDetector$hull(px, py, m, s.hx, s.hy);
if ((hn < 4)) return;
let hullArea = Math.abs(EdgeDetector$polyArea(s.hx, s.hy, hn));
if ((hullArea < $f(0.07999999821186066 * n))) return;
hn = EdgeDetector$simplify(s.hx, s.hy, hn, 14);
let hx = s.hx;
let hy = s.hy;
let bestA = 0;
let bi = 0;
let bj = 1;
let bk = 2;
let bl = 3;
for (let i = 0; (i < hn); i++) {
for (let j = (i + 1 | 0); (j < hn); j++) {
for (let k = (j + 1 | 0); (k < hn); k++) {
for (let l = (k + 1 | 0); (l < hn); l++) {
let a = Math.abs(EdgeDetector$area4(hx[i], hy[i], hx[j], hy[j], hx[k], hy[k], hx[l], hy[l]));
if ((a > bestA)) {
bestA = a;
bi = i;
bj = j;
bk = k;
bl = l;
}
}
}
}
}
if (((bestA < $f(0.07999999821186066 * n)) || (bestA < $f(0.6000000238418579 * hullArea)))) return;
let o = $i(s.ncand, 8);
let c = s.cand;
c[o] = hx[bi];
c[(o + 1 | 0)] = hy[bi];
c[(o + 2 | 0)] = hx[bj];
c[(o + 3 | 0)] = hy[bj];
c[(o + 4 | 0)] = hx[bk];
c[(o + 5 | 0)] = hy[bk];
c[(o + 6 | 0)] = hx[bl];
c[(o + 7 | 0)] = hy[bl];
s.ncand++;
}
function EdgeDetector$hull(px, py, m, hx, hy) {
let k = 0;
for (let i = 0; (i < m); i++) {
while (((k >= 2) && (EdgeDetector$cross(hx[(k - 2 | 0)], hy[(k - 2 | 0)], hx[(k - 1 | 0)], hy[(k - 1 | 0)], px[i], py[i]) <= 0))) k--;
hx[k] = px[i];
hy[k] = py[i];
k++;
}
for (let i = (m - 2 | 0), t = (k + 1 | 0); (i >= 0); i--) {
while (((k >= t) && (EdgeDetector$cross(hx[(k - 2 | 0)], hy[(k - 2 | 0)], hx[(k - 1 | 0)], hy[(k - 1 | 0)], px[i], py[i]) <= 0))) k--;
hx[k] = px[i];
hy[k] = py[i];
k++;
}
return (k - 1 | 0);
}
function EdgeDetector$cross(ox, oy, ax, ay, bx, by) {
return $f($f($f(ax - ox) * $f(by - oy)) - $f($f(ay - oy) * $f(bx - ox)));
}
function EdgeDetector$simplify(x, y, n, target) {
while ((n > target)) {
let best = 0;
let bestA = 3.4028234663852886E38;
for (let i = 0; (i < n); i++) {
let p = ((i == 0) ? (n - 1 | 0) : (i - 1 | 0));
let q = ((i == (n - 1 | 0)) ? 0 : (i + 1 | 0));
let a = Math.abs($f($f($f(x[i] - x[p]) * $f(y[q] - y[p])) - $f($f(y[i] - y[p]) * $f(x[q] - x[p]))));
if ((a < bestA)) {
bestA = a;
best = i;
}
}
$copy(x, (best + 1 | 0), x, best, ((n - best | 0) - 1 | 0));
$copy(y, (best + 1 | 0), y, best, ((n - best | 0) - 1 | 0));
n--;
}
return n;
}
function EdgeDetector$angle180(y, x) {
if (((y < 0) || ((y == 0) && (x < 0)))) {
x = (-x);
y = (-y);
}
let ax = ((x < 0) ? (-x) : x);
if (((ax == 0) && (y == 0))) return 0;
let a;
if ((ax >= y)) {
let t = $f(y / ax);
a = $f($f(45 * t) + $f($f(15.640000343322754 * t) * $f(1 - t)));
}
else {
let t = $f(ax / y);
a = $f(90 - $f($f(45 * t) + $f($f(15.640000343322754 * t) * $f(1 - t))));
}
a = ((x >= 0) ? a : $f(180 - a));
return ((a >= 180) ? $f(a - 180) : a);
}
function EdgeDetector$houghCandidates(w, h, s) {
if ((s.ncand >= 16)) return;
let nr = ((($i(2, w) + h | 0) >> 1) + 8 | 0);
let A = $i(90, nr);
let acc = s.acc;
let gx = s.gx;
let gy = s.gy;
let el = s.elist;
acc.fill(0, 0, A);
let shift = $f((w + 2 | 0));
for (let k0 = 0, ne = s.edgeN; (k0 < ne); k0++) {
let i = el[k0];
let y = (i / w | 0);
let x = (i - $i(y, w) | 0);
let c = $d($f($f(EdgeDetector$angle180(gy[i], gx[i]) * 0.5) + 0.5));
for (let dk = (-2); (dk <= 2); dk++) {
let k = (c + dk | 0);
if ((k < 0)) k = (k + 90 | 0);
else if ((k >= 90)) k = (k - 90 | 0);
let r = $d($f($f($f($f(x * EdgeDetector$COS[k]) + $f(y * EdgeDetector$SIN[k])) + shift) * 0.5));
acc[($i(k, nr) + r | 0)]++;
}
}
let minVotes = Math.max(20, $d($f(0.11999999731779099 * Math.min(w, h))));
let np = 0;
let pkV = s.pkV;
let pkK = s.pkK;
let pkR = s.pkR;
for (let k = 0; (k < 90); k++) {
let b = $i(k, nr);
for (let r = 1; (r < (nr - 1 | 0)); r++) {
let v = acc[(b + r | 0)];
if ((v < minVotes)) continue;
let max = true;
for (let dk = (-1); ((dk <= 1) && max); dk++) {
let kk = (k + dk | 0);
if (((kk < 0) || (kk >= 90))) continue;
let bb = ($i(kk, nr) + r | 0);
for (let dr = (-1); (dr <= 1); dr++) {
if (((dk == 0) && (dr == 0))) continue;
let u = acc[(bb + dr | 0)];
if (((u > v) || ((u == v) && ((dk < 0) || ((dk == 0) && (dr < 0)))))) {
max = false;
break;
}
}
}
if (!max) continue;
let pos;
if ((np < 64)) pos = np++;
else if ((pkV[63] < v)) pos = 63;
else continue;
while (((pos > 0) && (pkV[(pos - 1 | 0)] < v))) {
pkV[pos] = pkV[(pos - 1 | 0)];
pkK[pos] = pkK[(pos - 1 | 0)];
pkR[pos] = pkR[(pos - 1 | 0)];
pos--;
}
pkV[pos] = v;
pkK[pos] = k;
pkR[pos] = r;
}
}
let cx = $f(w * 0.5);
let cy = $f(h * 0.5);
let nl = 0;
for (let p = 0; ((p < np) && (nl < 14)); p++) {
let k = pkK[p];
let nx = EdgeDetector$COS[k];
let ny = EdgeDetector$SIN[k];
let rho = $f($f($f(pkR[p] * 2) + 1) - shift);
let ang = $f(2 * k);
let dc = $f(rho - $f($f(cx * nx) + $f(cy * ny)));
let dup = false;
for (let j = 0; ((j < nl) && !dup); j++) {
let da = Math.abs($f(ang - s.lnA[j]));
let flip = false;
if ((da > 90)) {
da = $f(180 - da);
flip = true;
}
let dd = Math.abs($f(dc - (flip ? (-s.lnD[j]) : s.lnD[j])));
if (((da <= 6) && (dd <= 6))) dup = true;
}
if (dup) continue;
s.lnX[nl] = nx;
s.lnY[nl] = ny;
s.lnR[nl] = rho;
s.lnA[nl] = ang;
s.lnD[nl] = dc;
s.lnV[nl] = pkV[p];
nl++;
}
if ((nl < 4)) return;
let minSep = $f(0.20000000298023224 * Math.min(w, h));
let npairs = 0;
for (let i = 0; ((i < nl) && (npairs < 40)); i++) {
for (let j = (i + 1 | 0); ((j < nl) && (npairs < 40)); j++) {
let da = Math.abs($f(s.lnA[i] - s.lnA[j]));
let flip = false;
if ((da > 90)) {
da = $f(180 - da);
flip = true;
}
if ((da > 30)) continue;
let sep = Math.abs($f(s.lnD[i] - (flip ? (-s.lnD[j]) : s.lnD[j])));
if ((sep < minSep)) continue;
s.prA[npairs] = i;
s.prB[npairs] = j;
npairs++;
}
}
let kept = 0;
let topS = s.topS;
let topQ = s.topQ;
let hq = s.hq;
for (let p = 0; (p < npairs); p++) {
for (let r = (p + 1 | 0); (r < npairs); r++) {
let a1 = s.prA[p];
let a2 = s.prB[p];
let b1 = s.prA[r];
let b2 = s.prB[r];
if (((((a1 == b1) || (a1 == b2)) || (a2 == b1)) || (a2 == b2))) continue;
if (((((EdgeDetector$crossAngle(s, a1, b1) < 40) || (EdgeDetector$crossAngle(s, a1, b2) < 40)) || (EdgeDetector$crossAngle(s, a2, b1) < 40)) || (EdgeDetector$crossAngle(s, a2, b2) < 40))) continue;
if ((((!EdgeDetector$intersect(s, a1, b1, hq, 0) || !EdgeDetector$intersect(s, a1, b2, hq, 2)) || !EdgeDetector$intersect(s, a2, b2, hq, 4)) || !EdgeDetector$intersect(s, a2, b1, hq, 6))) continue;
if (((((s.lnV[a1] < $f(0.25 * EdgeDetector$dist(hq, 0, 2))) || (s.lnV[b2] < $f(0.25 * EdgeDetector$dist(hq, 2, 4)))) || (s.lnV[a2] < $f(0.25 * EdgeDetector$dist(hq, 4, 6)))) || (s.lnV[b1] < $f(0.25 * EdgeDetector$dist(hq, 6, 0))))) continue;
let sc = EdgeDetector$score(hq, w, h, s);
if ((sc <= 0)) continue;
let pos;
if ((kept < 4)) pos = kept++;
else if ((topS[3] < sc)) pos = 3;
else continue;
while (((pos > 0) && (topS[(pos - 1 | 0)] < sc))) {
topS[pos] = topS[(pos - 1 | 0)];
$copy(topQ, $i((pos - 1 | 0), 8), topQ, $i(pos, 8), 8);
pos--;
}
topS[pos] = sc;
$copy(hq, 0, topQ, $i(pos, 8), 8);
}
}
for (let k = 0; ((k < kept) && (s.ncand < 16)); k++) {
$copy(topQ, $i(k, 8), s.cand, $i(s.ncand, 8), 8);
s.ncand++;
}
}
function EdgeDetector$dist(q, a, b) {
let dx = $f(q[a] - q[b]);
let dy = $f(q[(a + 1 | 0)] - q[(b + 1 | 0)]);
return $f(Math.sqrt($f($f(dx * dx) + $f(dy * dy))));
}
function EdgeDetector$crossAngle(s, i, j) {
let da = Math.abs($f(s.lnA[i] - s.lnA[j]));
return ((da > 90) ? $f(180 - da) : da);
}
function EdgeDetector$intersect(s, i, j, out, o) {
let det = $f($f(s.lnX[i] * s.lnY[j]) - $f(s.lnY[i] * s.lnX[j]));
if ((Math.abs(det) < 0.0010000000474974513)) return false;
out[o] = $f($f($f(s.lnR[i] * s.lnY[j]) - $f(s.lnY[i] * s.lnR[j])) / det);
out[(o + 1 | 0)] = $f($f($f(s.lnX[i] * s.lnR[j]) - $f(s.lnR[i] * s.lnX[j])) / det);
return true;
}
function EdgeDetector$isDuplicate(cand, c) {
let oc = $i(c, 8);
for (let p = 0; (p < c); p++) {
let op = $i(p, 8);
let all = true;
for (let i = 0; ((i < 4) && all); i++) {
let x = cand[(oc + $i(2, i) | 0)];
let y = cand[((oc + $i(2, i) | 0) + 1 | 0)];
let near = false;
for (let j = 0; (j < 4); j++) {
let dx = $f(x - cand[(op + $i(2, j) | 0)]);
let dy = $f(y - cand[((op + $i(2, j) | 0) + 1 | 0)]);
if (($f($f(dx * dx) + $f(dy * dy)) <= 6.25)) {
near = true;
break;
}
}
all = near;
}
if (all) return true;
}
return false;
}
function EdgeDetector$fillsView(w, h, s) {
let G = 8;
let cells = s.cells;
cells.fill(0);
let list = s.list;
let nms = s.nms;
let sw = Math.max(3, $r($f(0.03999999910593033 * w)));
let sh = Math.max(3, $r($f(0.03999999910593033 * h)));
let bl = 0;
let br = 0;
let bt = 0;
let bb = 0;
for (let k = 0, n = s.listN; (k < n); k++) {
let i = list[k];
if ((nms[i] < 240)) continue;
let y = (i / w | 0);
let x = (i - $i(y, w) | 0);
cells[($i(($i(y, 8) / h | 0), 8) + ($i(x, 8) / w | 0) | 0)]++;
if ((x < sw)) bl++;
if ((x >= (w - sw | 0))) br++;
if ((y < sh)) bt++;
if ((y >= (h - sh | 0))) bb++;
}
let minCell = Math.max(8, ($i((w / 8 | 0), (h / 8 | 0)) / 50 | 0));
let busyCells = 0;
for (let cy = 1; (cy < 7); cy++) for (let cx = 1; (cx < 7); cx++) if ((cells[($i(cy, 8) + cx | 0)] >= minCell)) busyCells++;
let loud = 0;
if ((bl > $f(0.07999999821186066 * h))) loud++;
if ((br > $f(0.07999999821186066 * h))) loud++;
if ((bt > $f(0.07999999821186066 * w))) loud++;
if ((bb > $f(0.07999999821186066 * w))) loud++;
let hist = s.hist256;
let b = s.blur;
hist.fill(0);
let ns = 0;
for (let y = 0; (y < h); y = (y + 2 | 0)) for (let x = 0; (x < w); x = (x + 2 | 0), ns++) hist[(b[($i(y, w) + x | 0)] >> 4)]++;
let acc = 0;
let p95 = 255;
for (let v = 255; (v >= 0); v--) {
acc = (acc + hist[v] | 0);
if ((acc >= (ns / 20 | 0))) {
p95 = v;
break;
}
}
let thr = $d($f(0.7200000286102295 * p95));
let bright = 0;
for (let v = thr; (v < 256); v++) bright = (bright + hist[v] | 0);
let brightFrac = $f(bright / $f(ns));
return (((busyCells >= 20) && (loud <= 3)) && (brightFrac >= 0.699999988079071));
}
function EdgeDetector$fallback(w, h, s) {
if (EdgeDetector$fillsView(w, h, s)) return Float32Array.of(0, 0, 1, 0, 1, 1, 0, 1);
return EdgeDetector$contentQuad(w, h, s);
}
function EdgeDetector$contentQuad(w, h, s) {
let list = s.list;
let nms = s.nms;
let gx = s.gx;
let gy = s.gy;
let xs = s.tmp;
let nx = 0;
for (let k = 0, n = s.listN; (k < n); k++) {
let i = list[k];
if ((nms[i] < 240)) continue;
let b = EdgeDetector$orientBin(gx[i], gy[i]);
if (((b != 0) && (b != 4))) continue;
xs[nx++] = i;
}
if ((nx < (w + h | 0))) return null;
let hx = new Int32Array(w);
let hy = new Int32Array(h);
for (let k = 0; (k < nx); k++) {
let i = xs[k];
let y = (i / w | 0);
hx[(i - $i(y, w) | 0)]++;
hy[y]++;
}
let x0 = EdgeDetector$pct(hx, nx, 0.029999999329447746);
let x1 = EdgeDetector$pct(hx, nx, 0.9700000286102295);
let y0 = EdgeDetector$pct(hy, nx, 0.029999999329447746);
let y1 = EdgeDetector$pct(hy, nx, 0.9700000286102295);
if ((($f(x1 - x0) < $f(0.30000001192092896 * w)) || ($f(y1 - y0) < $f(0.30000001192092896 * h)))) return null;
let cnt = 0;
let bright = 0;
let thr = $f(0.6000000238418579 * s.p95);
for (let y = $d(y0); (y <= $d(y1)); y = (y + 3 | 0)) {
for (let x = $d(x0); (x <= $d(x1)); x = (x + 3 | 0), cnt++) if ((s.blur[($i(y, w) + x | 0)] >= thr)) bright++;
}
if (((cnt == 0) || (bright < $f(0.550000011920929 * cnt)))) return null;
let mx = $f(0.05999999865889549 * $f(x1 - x0));
let my = $f(0.05000000074505806 * $f(y1 - y0));
let Q = s.blq;
let L = s.blines;
Q[0] = 1;
Q[1] = 0;
Q[2] = (-Math.max((-0.5), $f(x0 - mx)));
Q[3] = 1;
Q[4] = 0;
Q[5] = (-Math.min($f(w - 0.5), $f(x1 + mx)));
Q[6] = 0;
Q[7] = 1;
Q[8] = (-Math.max((-0.5), $f(y0 - my)));
Q[9] = 0;
Q[10] = 1;
Q[11] = (-Math.min($f(h - 0.5), $f(y1 + my)));
for (let sd = 0; (sd < 4); sd++) if (s.bfound[sd]) $copy(L, $i(3, sd), Q, $i(3, sd), 3);
let q = new Float32Array(8);
if ((((!EdgeDetector$meet(Q, 0, 2, q, 0) || !EdgeDetector$meet(Q, 2, 1, q, 2)) || !EdgeDetector$meet(Q, 1, 3, q, 4)) || !EdgeDetector$meet(Q, 3, 0, q, 6))) return null;
for (let i = 0; (i < 4); i++) {
q[$i(2, i)] = EdgeDetector$clamp01($f($f(q[$i(2, i)] + 0.5) / w));
q[($i(2, i) + 1 | 0)] = EdgeDetector$clamp01($f($f(q[($i(2, i) + 1 | 0)] + 0.5) / h));
}
q = EdgeDetector$order(q);
return ((EdgeDetector$isConvex(q) && (Math.abs(EdgeDetector$area4(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7])) >= 0.11999999731779099)) ? q : null);
}
function EdgeDetector$pct(hist, total, p) {
let target = $d($f(p * total));
let acc = 0;
for (let i = 0; (i < hist.length); i++) {
acc = (acc + hist[i] | 0);
if ((acc > target)) return i;
}
return (hist.length - 1 | 0);
}
function EdgeDetector$finish(nq, w, h, s) {
if ((nq == null)) return null;
let q = new Float32Array(8);
for (let i = 0; (i < 4); i++) {
q[$i(2, i)] = $f($f(nq[$i(2, i)] * w) - 0.5);
q[($i(2, i) + 1 | 0)] = $f($f(nq[($i(2, i) + 1 | 0)] * h) - 0.5);
}
if (!EdgeDetector$fitToContent(q, w, h, s)) return nq;
let r = new Float32Array(8);
for (let i = 0; (i < 4); i++) {
r[$i(2, i)] = EdgeDetector$clamp01($f($f(q[$i(2, i)] + 0.5) / w));
r[($i(2, i) + 1 | 0)] = EdgeDetector$clamp01($f($f(q[($i(2, i) + 1 | 0)] + 0.5) / h));
}
r = EdgeDetector$order(r);
return (EdgeDetector$isConvex(r) ? r : nq);
}
function EdgeDetector$fitToContent(q, w, h, s) {
let cx = $f($f($f($f(q[0] + q[2]) + q[4]) + q[6]) * 0.25);
let cy = $f($f($f($f(q[1] + q[3]) + q[5]) + q[7]) * 0.25);
let L = s.blq;
let blur = s.blur;
let sb = s.sbin;
let om = s.omask;
let paperThr = $f(0.699999988079071 * s.p95);
let darkThr = $f(0.5 * s.p95);
let dip = 96;
let margin = Math.max(3, $r($f(0.029999999329447746 * Math.min(w, h))));
let moved = false;
let dv = s.rowMin;
for (let k = 0; (k < 4); k++) {
let a = $i(2, k);
let b = $i(2, ((k + 1 | 0) & 3));
let px = q[a];
let py = q[(a + 1 | 0)];
let dx = $f(q[b] - px);
let dy = $f(q[(b + 1 | 0)] - py);
let len = $f(Math.sqrt($f($f(dx * dx) + $f(dy * dy))));
if ((len < 4)) return false;
let ux = $f(dx / len);
let uy = $f(dy / len);
let nx = (-uy);
let ny = ux;
if (($f($f(nx * $f($f(cx - px) - $f(dx * 0.5))) + $f(ny * $f($f(cy - py) - $f(dy * 0.5)))) < 0)) {
nx = (-nx);
ny = (-ny);
}
L[$i(3, k)] = nx;
L[($i(3, k) + 1 | 0)] = ny;
L[($i(3, k) + 2 | 0)] = (-$f($f(nx * px) + $f(ny * py)));
let nbin = EdgeDetector$orientBin(nx, ny);
let onFrame = (EdgeDetector$onBorder(px, py, q[b], q[(b + 1 | 0)], w, h) || EdgeDetector$nearBorder(px, py, q[b], q[(b + 1 | 0)], w, h));
let maxD = $d($f(0.4000000059604645 * ((Math.abs(nx) > Math.abs(ny)) ? w : h)));
let samples = 0;
let hits = 0;
let withContent = 0;
let notFlat = 0;
let nIn = 0;
for (let t = $f(len * 0.07999999821186066); (t <= $f(len * 0.9200000166893005)); t = $f(t + 2)) {
let sx = $f(px + $f(ux * t));
let sy = $f(py + $f(uy * t));
samples++;
let run = 0;
let diag = 0;
let last = (-1);
let dips = 0;
for (let d = 1; (d <= maxD); d++) {
let x = $d($f($f(sx - $f(nx * d)) + 0.5));
let y = $d($f($f(sy - $f(ny * d)) + 0.5));
if (((((x < 3) || (y < 3)) || (x >= (w - 3 | 0))) || (y >= (h - 3 | 0)))) break;
let j = ($i(y, w) + x | 0);
let v = blur[j];
run = ((v < paperThr) ? (run + 1 | 0) : 0);
if ((run >= 6)) break;
let sv = sb[j];
if ((sv != 0)) {
let dd = (((sv - 1 | 0) - nbin | 0) & 7);
if ((((dd == 2) || (dd == 6)) && (++diag >= 3))) break;
}
if (EdgeDetector$isInk($f(sx - $f(nx * d)), $f(sy - $f(ny * d)), (-nx), (-ny), w, blur, dip, paperThr)) {
last = d;
dips++;
d = (d + 2 | 0);
}
}
if (((last > 0) && (dips >= 2))) dv[hits++] = last;
if (onFrame) {
let flat = true;
let first = (-1);
let dark = 0;
let dg = 0;
for (let d = 2; (d <= maxD); d++) {
let x = $d($f($f(sx + $f(nx * d)) + 0.5));
let y = $d($f($f(sy + $f(ny * d)) + 0.5));
if (((((x < 3) || (y < 3)) || (x >= (w - 3 | 0))) || (y >= (h - 3 | 0)))) continue;
let j = ($i(y, w) + x | 0);
if ((blur[j] < darkThr)) {
if ((++dark >= 4)) flat = false;
}
else dark = 0;
let sv = sb[j];
if ((sv != 0)) {
let dd = (((sv - 1 | 0) - nbin | 0) & 7);
if (((dd == 2) || (dd == 6))) {
if ((++dg >= 2)) flat = false;
}
else {
first = d;
break;
}
}
}
if ((first > 0)) {
withContent++;
if (!flat) notFlat++;
s.rowMax[nIn++] = first;
}
}
}
let shift = 0;
if ((hits >= Math.max(3, $d($f(0.10000000149011612 * samples))))) {
dv.subarray(0, hits).sort();
let far = dv[$d($f(0.8999999761581421 * (hits - 1 | 0)))];
shift = $f((far + margin | 0));
let lim = $d($f((far + margin | 0) + $f($f(0.11999999731779099 * maxD) / 0.4000000059604645)));
for (let o = (far + 2 | 0); (o <= lim); o++) {
if ((EdgeDetector$edgeSupport($f(px - $f(nx * o)), $f(py - $f(ny * o)), ux, uy, len, nbin, w, h, om) >= 0.44999998807907104)) {
shift = $f(Math.max(o, (far + 2 | 0)));
break;
}
}
}
else if (((onFrame && (withContent >= Math.max(4, $d($f(0.15000000596046448 * samples))))) && (notFlat >= $f(0.30000001192092896 * withContent)))) {
s.rowMax.subarray(0, nIn).sort();
let near = s.rowMax[$d($f(0.10000000149011612 * (nIn - 1 | 0)))];
if ((near > (margin + 2 | 0))) {
let in_ = $f((near - margin | 0));
for (let o = (near - 2 | 0); (o >= 2); o--) {
if ((EdgeDetector$edgeSupport($f(px + $f(nx * o)), $f(py + $f(ny * o)), ux, uy, len, nbin, w, h, om) >= 0.44999998807907104)) {
in_ = Math.min(in_, o);
break;
}
}
shift = (-in_);
}
}
if ((shift != 0)) {
L[($i(3, k) + 2 | 0)] += shift;
moved = true;
}
}
if (!moved) return false;
let nq = new Float32Array(8);
for (let k = 0; (k < 4); k++) {
let p = ((k + 3 | 0) & 3);
let a1 = L[$i(3, p)];
let b1 = L[($i(3, p) + 1 | 0)];
let c1 = L[($i(3, p) + 2 | 0)];
let a2 = L[$i(3, k)];
let b2 = L[($i(3, k) + 1 | 0)];
let c2 = L[($i(3, k) + 2 | 0)];
let det = $f($f(a1 * b2) - $f(a2 * b1));
if ((Math.abs(det) < 0.0010000000474974513)) return false;
nq[$i(2, k)] = $f($f($f(b1 * c2) - $f(b2 * c1)) / det);
nq[($i(2, k) + 1 | 0)] = $f($f($f(a2 * c1) - $f(a1 * c2)) / det);
}
$copy(nq, 0, q, 0, 8);
return true;
}
function EdgeDetector$isInk(fx, fy, dx, dy, w, blur, dip, paperThr) {
let j = ($i($d($f(fy + 0.5)), w) + $d($f(fx + 0.5)) | 0);
let jb = ($i($d($f($f(fy - $f(dy * 3)) + 0.5)), w) + $d($f($f(fx - $f(dx * 3)) + 0.5)) | 0);
let ja = ($i($d($f($f(fy + $f(dy * 3)) + 0.5)), w) + $d($f($f(fx + $f(dx * 3)) + 0.5)) | 0);
if (((((jb < 0) || (ja < 0)) || (jb >= blur.length)) || (ja >= blur.length))) return false;
let v = blur[j];
return (((blur[ja] >= paperThr) && ((blur[jb] - v | 0) >= dip)) && ((blur[ja] - v | 0) >= dip));
}
function EdgeDetector$edgeSupport(px, py, ux, uy, len, nbin, w, h, om) {
let bit = (1 << nbin);
let cnt = 0;
let hit = 0;
for (let t = $f(len * 0.07999999821186066); (t <= $f(len * 0.9200000166893005)); t = $f(t + 2)) {
let x = $d($f($f(px + $f(ux * t)) + 0.5));
let y = $d($f($f(py + $f(uy * t)) + 0.5));
if (((((x < 2) || (y < 2)) || (x >= (w - 2 | 0))) || (y >= (h - 2 | 0)))) continue;
cnt++;
if (((om[($i(y, w) + x | 0)] & bit) != 0)) hit++;
}
return ((cnt >= 8) ? $f(hit / $f(cnt)) : 0);
}
function EdgeDetector$nearBorder(x0, y0, x1, y1, w, h) {
let tol = 2.5;
if (((x0 < 2.5) && (x1 < 2.5))) return true;
if (((x0 > $f((w - 1 | 0) - 2.5)) && (x1 > $f((w - 1 | 0) - 2.5)))) return true;
if (((y0 < 2.5) && (y1 < 2.5))) return true;
return ((y0 > $f((h - 1 | 0) - 2.5)) && (y1 > $f((h - 1 | 0) - 2.5)));
}
function EdgeDetector$borderCandidates(w, h, s) {
let L = s.blines;
let found = s.bfound;
let nf = 0;
EdgeDetector$voteSides(w, h, s);
for (let sd = 0; (sd < 4); sd++) {
found[sd] = EdgeDetector$searchSide(sd, w, h, s, L);
if (found[sd]) nf++;
}
if ((nf == 0)) return;
let B = s.bborder;
B[0] = 1;
B[1] = 0;
B[2] = 0.5;
B[3] = 1;
B[4] = 0;
B[5] = (-$f(w - 0.5));
B[6] = 0;
B[7] = 1;
B[8] = 0.5;
B[9] = 0;
B[10] = 1;
B[11] = (-$f(h - 0.5));
let Q = s.blq;
let hq = s.hq;
let topS = s.topS;
let topQ = s.topQ;
let kept = 0;
let fmask = 0;
for (let sd = 0; (sd < 4); sd++) if (found[sd]) fmask = (fmask | (1 << sd));
for (let real = $bits(fmask); ((real >= 1) && (kept == 0)); real--) {
for (let mask = 1; (mask < 16); mask++) {
if ((((mask & (~fmask)) != 0) || ($bits(mask) != real))) continue;
for (let sd = 0; (sd < 4); sd++) $copy(((((mask >> sd) & 1) != 0) ? L : B), $i(3, sd), Q, $i(3, sd), 3);
if ((((!EdgeDetector$meet(Q, 0, 2, hq, 0) || !EdgeDetector$meet(Q, 2, 1, hq, 2)) || !EdgeDetector$meet(Q, 1, 3, hq, 4)) || !EdgeDetector$meet(Q, 3, 0, hq, 6))) continue;
let sc = EdgeDetector$score(hq, w, h, s);
if ((sc <= 0)) continue;
let pos;
if ((kept < 4)) pos = kept++;
else if ((topS[3] < sc)) pos = 3;
else continue;
while (((pos > 0) && (topS[(pos - 1 | 0)] < sc))) {
topS[pos] = topS[(pos - 1 | 0)];
$copy(topQ, $i((pos - 1 | 0), 8), topQ, $i(pos, 8), 8);
pos--;
}
topS[pos] = sc;
$copy(hq, 0, topQ, $i(pos, 8), 8);
}
}
for (let k = 0; ((k < kept) && (s.ncand < 16)); k++) {
$copy(topQ, $i(k, 8), s.cand, $i(s.ncand, 8), 8);
s.ncand++;
}
}
function EdgeDetector$meet(Q, a, b, out, o) {
let a1 = Q[$i(3, a)];
let b1 = Q[($i(3, a) + 1 | 0)];
let c1 = Q[($i(3, a) + 2 | 0)];
let a2 = Q[$i(3, b)];
let b2 = Q[($i(3, b) + 1 | 0)];
let c2 = Q[($i(3, b) + 2 | 0)];
let det = $f($f(a1 * b2) - $f(a2 * b1));
if ((Math.abs(det) < 0.0010000000474974513)) return false;
out[o] = $f($f($f(b1 * c2) - $f(b2 * c1)) / det);
out[(o + 1 | 0)] = $f($f($f(a2 * c1) - $f(a1 * c2)) / det);
return true;
}
function EdgeDetector$voteSides(w, h, s) {
let acc = s.sacc;
let off = s.saccOff;
let nbs = s.saccNb;
let bands = s.saccBand;
let total = 0;
for (let sd = 0; (sd < 4); sd++) {
let D = ((sd < 2) ? w : h);
bands[sd] = $d($f(0.41999998688697815 * D));
nbs[sd] = (bands[sd] + 2 | 0);
off[sd] = total;
total = (total + $i(37, nbs[sd]) | 0);
}
acc.fill(0, 0, total);
let ucV = $f((h - 1 | 0) * 0.5);
let ucH = $f((w - 1 | 0) * 0.5);
let list = s.list;
let gx = s.gx;
let gy = s.gy;
for (let k = 0, n = s.listN; (k < n); k++) {
let i = list[k];
let y = (i / w | 0);
let x = (i - $i(y, w) | 0);
let fgx = $f(gx[i]);
let fgy = $f(gy[i]);
for (let sd = 0; (sd < 4); sd++) {
let d = ((sd == 0) ? x : ((sd == 1) ? ((w - 1 | 0) - x | 0) : ((sd == 2) ? y : ((h - 1 | 0) - y | 0))));
let band = bands[sd];
if ((d > band)) continue;
let gd = ((sd == 0) ? fgx : ((sd == 1) ? (-fgx) : ((sd == 2) ? fgy : (-fgy))));
if ((gd == 0)) continue;
let gu = ((sd < 2) ? fgy : fgx);
if (($f(gu * gu) > $f($f(0.6000000238418579 * gd) * gd))) continue;
let cb = $d($f($f($f($f((-gu) / gd) + 0.44999998807907104) / 0.02500000037252903) + 0.5));
let u = ((sd < 2) ? $f(y - ucV) : $f(x - ucH));
let nb = nbs[sd];
let o = off[sd];
for (let b = (cb - 2 | 0); (b <= (cb + 2 | 0)); b++) {
if (((b < 0) || (b >= 37))) continue;
let r = $d($f($f(d - $f($f((-0.44999998807907104) + $f(b * 0.02500000037252903)) * u)) + 0.5));
if (((r < 0) || (r > band))) continue;
acc[((o + $i(b, nb) | 0) + r | 0)]++;
}
}
}
}
function EdgeDetector$searchSide(sd, w, h, s, out) {
let vert = (sd < 2);
let D = (vert ? w : h);
let Lu = (vert ? h : w);
let band = $d($f(0.41999998688697815 * D));
let nb = (band + 2 | 0);
let acc = s.sacc;
let base = s.saccOff[sd];
let minVotes = Math.max(14, $d($f(0.1599999964237213 * Lu)));
let tried = 0;
let bestQ = 0;
for (let r = band; (((r >= 0) && (tried < 30)) && (bestQ == 0)); r--) {
for (let b = 0; (((b < 37) && (tried < 30)) && (bestQ == 0)); b++) {
let v = EdgeDetector$votes3(acc, base, b, r, nb, band);
if ((v < minVotes)) continue;
let max = true;
for (let db = (-1); ((db <= 1) && max); db++) {
let bb = (b + db | 0);
if (((bb < 0) || (bb >= 37))) continue;
for (let dr = (-1); (dr <= 1); dr++) {
let rr = (r + dr | 0);
if (((((db == 0) && (dr == 0)) || (rr < 0)) || (rr > band))) continue;
let u2 = EdgeDetector$votes3(acc, base, bb, rr, nb, band);
if (((u2 > v) || ((u2 == v) && ((db < 0) || ((db == 0) && (dr < 0)))))) {
max = false;
break;
}
}
}
if (!max) continue;
tried++;
let q = $f(v * EdgeDetector$validateSide(sd, r, $f((-0.44999998807907104) + $f(b * 0.02500000037252903)), w, h, s, s.bq));
if ((q > bestQ)) {
bestQ = q;
$copy(s.bq, $i(3, sd), out, $i(3, sd), 3);
}
}
}
return (bestQ > 0);
}
function EdgeDetector$busyIn(fx, fy, nx, ny, off, w, h, nbin, s) {
let xb = $d($f($f(fx + $f(nx * (off + 2 | 0))) + 0.5));
let yb = $d($f($f(fy + $f(ny * (off + 2 | 0))) + 0.5));
if (((((xb < 1) || (yb < 1)) || (xb >= (w - 1 | 0))) || (yb >= (h - 1 | 0)))) return (-1);
return (EdgeDetector$strongCross(($i(yb, w) + xb | 0), w, nbin, s) ? 1 : 0);
}
function EdgeDetector$busyAt(fx, fy, nx, ny, off, deep, w, h, nbin, s) {
let seen = 0;
for (let k = 0; (k < 6); k++) {
let dd = ((k == 0) ? (off + 2 | 0) : ((k == 1) ? (deep + 2 | 0) : ((k == 2) ? ($i(2, deep) + 2 | 0) : ((k == 3) ? $i(3, deep) : ((k == 4) ? $i(5, deep) : $i(8, deep))))));
let xb = $d($f($f(fx - $f(nx * dd)) + 0.5));
let yb = $d($f($f(fy - $f(ny * dd)) + 0.5));
if (((((xb < 1) || (yb < 1)) || (xb >= (w - 1 | 0))) || (yb >= (h - 1 | 0)))) continue;
seen++;
if (EdgeDetector$strongCross(($i(yb, w) + xb | 0), w, nbin, s)) return 1;
}
return ((seen > 0) ? 0 : (-1));
}
function EdgeDetector$strongCross(j0, w, nbin, s) {
let sb = s.sbin;
for (let dy = (-w | 0); (dy <= w); dy = (dy + w | 0)) {
for (let dx = (-1); (dx <= 1); dx++) {
let v = sb[((j0 + dy | 0) + dx | 0)];
if ((v == 0)) continue;
let d = (((v - 1 | 0) - nbin | 0) & 7);
if (((d >= 3) && (d <= 5))) return true;
}
}
return false;
}
function EdgeDetector$percentile95(w, h, s) {
let hist = s.hist256;
let b = s.blur;
hist.fill(0);
let ns = 0;
for (let y = 0; (y < h); y = (y + 2 | 0)) for (let x = 0; (x < w); x = (x + 2 | 0), ns++) hist[(b[($i(y, w) + x | 0)] >> 4)]++;
let acc = 0;
for (let v = 255; (v >= 0); v--) {
acc = (acc + hist[v] | 0);
if ((acc >= (ns / 20 | 0))) return (v << 4);
}
return 0;
}
function EdgeDetector$votes3(acc, base, b, r, nb, band) {
let o = ((base + $i(b, nb) | 0) + r | 0);
return ((acc[o] + ((r > 0) ? acc[(o - 1 | 0)] : 0) | 0) + ((r < band) ? acc[(o + 1 | 0)] : 0) | 0);
}
function EdgeDetector$validateSide(sd, d0, m, w, h, s, out) {
let vert = (sd < 2);
let Lu = (vert ? h : w);
let uc = $f((Lu - 1 | 0) * 0.5);
let inv = $f(1 / $f(Math.sqrt($f(1 + $f(m * m)))));
let nx;
let ny;
let tx;
let ty;
switch (sd) {
case 0:
nx = inv;
ny = $f((-m) * inv);
tx = $f(m * inv);
ty = inv;
break;
case 1:
nx = (-inv);
ny = $f((-m) * inv);
tx = $f((-m) * inv);
ty = inv;
break;
case 2:
nx = $f((-m) * inv);
ny = inv;
tx = inv;
ty = $f(m * inv);
break;
default:
nx = $f((-m) * inv);
ny = (-inv);
tx = inv;
ty = $f((-m) * inv);
break;
}
let nbin = EdgeDetector$orientBin(nx, ny);
let bit = (1 << nbin);
let off = Math.max(2, $r($f(0.012000000104308128 * Math.min(w, h))));
let deep = Math.max(4, $r($f(0.029999999329447746 * Math.min(w, h))));
let om = s.omask;
let blur = s.blur;
let cnt = 0;
let pos = 0;
let cntStep = 0;
let sPos = 0;
let busy = 0;
let cntBusy = 0;
let qb = 0;
let qn = 0;
for (let u = 0; (u < Lu); u = (u + 4 | 0)) {
let d = $f(d0 + $f(m * $f(u - uc)));
let fx = ((sd == 0) ? d : ((sd == 1) ? $f((w - 1 | 0) - d) : u));
let fy = ((sd < 2) ? u : ((sd == 2) ? d : $f((h - 1 | 0) - d)));
let bo = EdgeDetector$busyAt(fx, fy, nx, ny, off, deep, w, h, nbin, s);
let bi = EdgeDetector$busyIn(fx, fy, nx, ny, off, w, h, nbin, s);
if (((bo < 0) && (bi < 0))) continue;
qn++;
if (((bo > 0) || (bi > 0))) qb++;
}
if (((qn >= 4) && (qb > $f(0.20000000298023224 * qn)))) return 0;
let busyI = 0;
let cntBusyI = 0;
let sumStep = 0;
for (let u = 0; (u < Lu); u++) {
let d = $f(d0 + $f(m * $f(u - uc)));
let fx;
let fy;
switch (sd) {
case 0:
fx = d;
fy = $f(u);
break;
case 1:
fx = $f((w - 1 | 0) - d);
fy = $f(u);
break;
case 2:
fx = $f(u);
fy = d;
break;
default:
fx = $f(u);
fy = $f((h - 1 | 0) - d);
break;
}
let x = $d($f(fx + 0.5));
let y = $d($f(fy + 0.5));
if (((((x < 4) || (y < 4)) || (x > (w - 5 | 0))) || (y > (h - 5 | 0)))) continue;
cnt++;
let xi = $d($f($f(fx + $f(nx * deep)) + 0.5));
let yi = $d($f($f(fy + $f(ny * deep)) + 0.5));
let xo = $d($f($f(fx - $f(nx * deep)) + 0.5));
let yo = $d($f($f(fy - $f(ny * deep)) + 0.5));
if (((((((((xi >= 0) && (yi >= 0)) && (xi < w)) && (yi < h)) && (xo >= 0)) && (yo >= 0)) && (xo < w)) && (yo < h))) {
cntStep++;
let ds = (blur[($i(yi, w) + xi | 0)] - blur[($i(yo, w) + xo | 0)] | 0);
if ((ds < 0)) ds = (-ds | 0);
sumStep = (sumStep + ds);
if ((ds >= 48)) sPos++;
}
let bz = EdgeDetector$busyAt(fx, fy, nx, ny, off, deep, w, h, nbin, s);
if ((bz >= 0)) {
cntBusy++;
busy = (busy + bz | 0);
}
let bzi = EdgeDetector$busyIn(fx, fy, nx, ny, off, w, h, nbin, s);
if ((bzi >= 0)) {
cntBusyI++;
busyI = (busyI + bzi | 0);
}
if (((om[($i(y, w) + x | 0)] & bit) == 0)) continue;
let ii = ($i($d($f($f(fy + $f(ny * off)) + 0.5)), w) + $d($f($f(fx + $f(nx * off)) + 0.5)) | 0);
let io = ($i($d($f($f(fy - $f(ny * off)) + 0.5)), w) + $d($f($f(fx - $f(nx * off)) + 0.5)) | 0);
let dn = (blur[ii] - blur[io] | 0);
if (((dn >= 48) || (dn <= (-48)))) pos++;
}
if (((cnt < $f(0.30000001192092896 * Lu)) || (pos < $f(0.30000001192092896 * cnt)))) return 0;
if (((cntStep >= 6) && (sPos < $f(0.6000000238418579 * cntStep)))) return 0;
if (((cntBusy >= 6) && (busy > $f(0.07999999821186066 * cntBusy)))) return 0;
if (((cntBusyI >= 6) && (busyI > $f(0.07999999821186066 * cntBusyI)))) return 0;
let px;
let py;
switch (sd) {
case 0:
px = d0;
py = uc;
break;
case 1:
px = $f((w - 1 | 0) - d0);
py = uc;
break;
case 2:
px = uc;
py = d0;
break;
default:
px = uc;
py = $f((h - 1 | 0) - d0);
break;
}
out[$i(3, sd)] = nx;
out[($i(3, sd) + 1 | 0)] = ny;
out[($i(3, sd) + 2 | 0)] = (-$f($f(nx * px) + $f(ny * py)));
let step = ((cntStep > 0) ? $f(sumStep / $f(16 * cntStep)) : 4);
return $f($f(pos / $f(cnt)) * Math.min(24, Math.max(1, step)));
}
function EdgeDetector$refine(q, w, h, low, band, s, out) {
let L = s.lines;
let fitted = 0;
for (let k = 0; (k < 4); k++) {
let a = $i(2, k);
let b = $i(2, ((k + 1 | 0) & 3));
if (EdgeDetector$fitSide(q[a], q[(a + 1 | 0)], q[b], q[(b + 1 | 0)], w, h, low, band, s, L, $i(3, k))) fitted++;
}
if ((fitted == 0)) return false;
let lim = $f(0.25 * Math.min(w, h));
for (let k = 0; (k < 4); k++) {
let p = $i(3, ((k + 3 | 0) & 3));
let c = $i(3, k);
let a1 = L[p];
let b1 = L[(p + 1 | 0)];
let c1 = L[(p + 2 | 0)];
let a2 = L[c];
let b2 = L[(c + 1 | 0)];
let c2 = L[(c + 2 | 0)];
let det = $f($f(a1 * b2) - $f(a2 * b1));
if ((Math.abs(det) < 0.05000000074505806)) return false;
let x = $f($f($f(b1 * c2) - $f(b2 * c1)) / det);
let y = $f($f($f(a2 * c1) - $f(a1 * c2)) / det);
if (((Math.abs($f(x - q[$i(2, k)])) > lim) || (Math.abs($f(y - q[($i(2, k) + 1 | 0)])) > lim))) return false;
out[$i(2, k)] = x;
out[($i(2, k) + 1 | 0)] = y;
}
return true;
}
function EdgeDetector$fitSide(px, py, qx, qy, w, h, low, band, s, L, o) {
let dx = $f(qx - px);
let dy = $f(qy - py);
let len = $f(Math.sqrt($f($f(dx * dx) + $f(dy * dy))));
if ((len < 0.0010000000474974513)) return false;
let ux = $f(dx / len);
let uy = $f(dy / len);
let nx = (-uy);
let ny = ux;
L[o] = nx;
L[(o + 1 | 0)] = ny;
L[(o + 2 | 0)] = (-$f($f(nx * px) + $f(ny * py)));
if ((len < 8)) return false;
let nms = s.nms;
let gx = s.gx;
let gy = s.gy;
let fx = s.fx;
let fy = s.fy;
let fw = s.fw;
let m = 0;
let samples = 0;
let pos = 0;
let neg = 0;
let t0 = $d($f(len * 0.07999999821186066));
let t1 = $d($f(len * 0.9200000166893005));
for (let t = t0; (t <= t1); t++) {
let cx = $f(px + $f(ux * t));
let cy = $f(py + $f(uy * t));
let cix = $d($f(cx + 0.5));
let ciy = $d($f(cy + 0.5));
if (((((cix < 2) || (ciy < 2)) || (cix > (w - 3 | 0))) || (ciy > (h - 3 | 0)))) continue;
samples++;
let bestJ = (-1);
let bestS = 0;
let bestDot = 0;
for (let d = (-band | 0); (d <= band); d++) {
let x = $d($f($f(cx + $f(nx * d)) + 0.5));
let y = $d($f($f(cy + $f(ny * d)) + 0.5));
if (((((x < 2) || (y < 2)) || (x > (w - 3 | 0))) || (y > (h - 3 | 0)))) continue;
let j = ($i(y, w) + x | 0);
let mg = nms[j];
if ((mg < low)) continue;
let g1 = $f(gx[j]);
let g2 = $f(gy[j]);
let dot = $f($f(g1 * nx) + $f(g2 * ny));
if (($f(dot * dot) < $f(0.75 * $f($f(g1 * g1) + $f(g2 * g2))))) continue;
let sc = $f(mg * $f(1 - $f($f(0.5 * Math.abs(d)) / $f(band + 1))));
if ((sc > bestS)) {
bestS = sc;
bestJ = j;
bestDot = dot;
}
}
if ((bestJ >= 0)) {
let yy = (bestJ / w | 0);
fx[m] = $f((bestJ - $i(yy, w) | 0));
fy[m] = $f(yy);
fw[m] = ((bestDot >= 0) ? bestS : (-bestS));
if ((bestDot >= 0)) pos = $f(pos + bestS);
else neg = $f(neg + bestS);
m++;
}
}
if (((m < 6) || (m < $f(0.30000001192092896 * samples)))) return false;
let keepPos = (pos >= neg);
let k = 0;
for (let i = 0; (i < m); i++) {
if ((!(fw[i] >= 0) == !keepPos)) {
fx[k] = fx[i];
fy[k] = fy[i];
fw[k] = Math.abs(fw[i]);
k++;
}
}
if (((k < 6) || (k < $f(0.30000001192092896 * samples)))) return false;
EdgeDetector$tls(fx, fy, fw, k, L, o);
let k2 = 0;
for (let i = 0; (i < k); i++) {
let r = $f($f($f(L[o] * fx[i]) + $f(L[(o + 1 | 0)] * fy[i])) + L[(o + 2 | 0)]);
if ((Math.abs(r) <= 1.5)) {
fx[k2] = fx[i];
fy[k2] = fy[i];
fw[k2] = fw[i];
k2++;
}
}
if (((k2 >= 6) && (k2 >= $f(0.5 * k)))) EdgeDetector$tls(fx, fy, fw, k2, L, o);
if ((Math.abs($f($f(L[o] * nx) + $f(L[(o + 1 | 0)] * ny))) < 0.9399999976158142)) {
L[o] = nx;
L[(o + 1 | 0)] = ny;
L[(o + 2 | 0)] = (-$f($f(nx * px) + $f(ny * py)));
return false;
}
return true;
}
function EdgeDetector$tls(x, y, wt, m, L, o) {
let sw = 0;
let mx = 0;
let my = 0;
for (let i = 0; (i < m); i++) {
sw = (sw + wt[i]);
mx = (mx + $f(wt[i] * x[i]));
my = (my + $f(wt[i] * y[i]));
}
if ((sw <= 0)) return;
mx = (mx / sw);
my = (my / sw);
let sxx = 0;
let sxy = 0;
let syy = 0;
for (let i = 0; (i < m); i++) {
let dx = (x[i] - mx);
let dy = (y[i] - my);
sxx = (sxx + ((wt[i] * dx) * dx));
sxy = (sxy + ((wt[i] * dx) * dy));
syy = (syy + ((wt[i] * dy) * dy));
}
let theta = (0.5 * Math.atan2((2 * sxy), (sxx - syy)));
let nx = $f((-Math.sin(theta)));
let ny = $f(Math.cos(theta));
if (($f($f(nx * L[o]) + $f(ny * L[(o + 1 | 0)])) < 0)) {
nx = (-nx);
ny = (-ny);
}
L[o] = nx;
L[(o + 1 | 0)] = ny;
L[(o + 2 | 0)] = $f((-((nx * mx) + (ny * my))));
}
function EdgeDetector$score(q, w, h, s) {
if (!EdgeDetector$isConvex(q)) return 0;
let n = $i(w, h);
let area = Math.abs(EdgeDetector$area4(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]));
if ((area < $f(0.11999999731779099 * n))) return 0;
let mx = $f(0.15000000596046448 * w);
let my = $f(0.15000000596046448 * h);
for (let i = 0; (i < 4); i++) {
let x = q[$i(2, i)];
let y = q[($i(2, i) + 1 | 0)];
if (((((x < (-mx)) || (x > $f(w + mx))) || (y < (-my))) || (y > $f(h + my)))) return 0;
}
let minSide = $f(0.10000000149011612 * Math.min(w, h));
for (let i = 0; (i < 4); i++) {
let p = ((i + 3 | 0) & 3);
let nx = ((i + 1 | 0) & 3);
let ax = $f(q[$i(2, p)] - q[$i(2, i)]);
let ay = $f(q[($i(2, p) + 1 | 0)] - q[($i(2, i) + 1 | 0)]);
let bx = $f(q[$i(2, nx)] - q[$i(2, i)]);
let by = $f(q[($i(2, nx) + 1 | 0)] - q[($i(2, i) + 1 | 0)]);
let la = $f(Math.sqrt($f($f(ax * ax) + $f(ay * ay))));
let lb = $f(Math.sqrt($f($f(bx * bx) + $f(by * by))));
if ((lb < minSide)) return 0;
let cos = $f($f($f(ax * bx) + $f(ay * by)) / $f(la * lb));
if (((cos > 0.7200000286102295) || (cos < (-0.7200000286102295)))) return 0;
}
let cx = $f($f($f($f(q[0] + q[2]) + q[4]) + q[6]) * 0.25);
let cy = $f($f($f($f(q[1] + q[3]) + q[5]) + q[7]) * 0.25);
let off = Math.max(2, $r($f(0.012000000104308128 * Math.min(w, h))));
let deep = Math.max(4, $r($f(0.029999999329447746 * Math.min(w, h))));
let om = s.omask;
let blur = s.blur;
let totCnt = 0;
let totPos = 0;
let totNeg = 0;
let nReal = 0;
let virtLen = 0;
let realIdx = (-1);
let inSum = 0;
let inCnt = 0;
for (let k = 0; (k < 4); k++) {
let a = $i(2, k);
let b = $i(2, ((k + 1 | 0) & 3));
let px = q[a];
let py = q[(a + 1 | 0)];
let dx = $f(q[b] - px);
let dy = $f(q[(b + 1 | 0)] - py);
let len = $f(Math.sqrt($f($f(dx * dx) + $f(dy * dy))));
if (EdgeDetector$onBorder(px, py, q[b], q[(b + 1 | 0)], w, h)) {
s.sideCnt[k] = (-1);
virtLen = (virtLen + $d(len) | 0);
continue;
}
nReal++;
realIdx = k;
let ux = $f(dx / len);
let uy = $f(dy / len);
let nx = (-uy);
let ny = ux;
let mxs = $f(px + $f(dx * 0.5));
let mys = $f(py + $f(dy * 0.5));
if (($f($f(nx * $f(cx - mxs)) + $f(ny * $f(cy - mys))) < 0)) {
nx = (-nx);
ny = (-ny);
}
let nbin = EdgeDetector$orientBin(nx, ny);
let bit = (1 << nbin);
let cnt = 0;
let pos = 0;
let neg = 0;
let cntStep = 0;
let sPos = 0;
let sNeg = 0;
let busy = 0;
let cntBusy = 0;
let t0 = $d(Math.ceil($f(len * 0.03999999910593033)));
let t1 = $d($f(len * 0.9599999785423279));
for (let t = t0; (t <= t1); t++) {
let fx = $f(px + $f(ux * t));
let fy = $f(py + $f(uy * t));
let x = $d($f(fx + 0.5));
let y = $d($f(fy + 0.5));
if (((((x < 4) || (y < 4)) || (x > (w - 5 | 0))) || (y > (h - 5 | 0)))) continue;
cnt++;
let xi = $d($f($f(fx + $f(nx * deep)) + 0.5));
let yi = $d($f($f(fy + $f(ny * deep)) + 0.5));
let xo = $d($f($f(fx - $f(nx * deep)) + 0.5));
let yo = $d($f($f(fy - $f(ny * deep)) + 0.5));
if (((((((((xi >= 0) && (yi >= 0)) && (xi < w)) && (yi < h)) && (xo >= 0)) && (yo >= 0)) && (xo < w)) && (yo < h))) {
let vin = blur[($i(yi, w) + xi | 0)];
let ds = (vin - blur[($i(yo, w) + xo | 0)] | 0);
if ((ds >= 48)) sPos++;
else if ((ds <= (-48))) sNeg++;
cntStep++;
inSum = (inSum + vin);
inCnt++;
}
if (s.agnostic) {
let bz = EdgeDetector$busyAt(fx, fy, nx, ny, off, deep, w, h, nbin, s);
let bzi = EdgeDetector$busyIn(fx, fy, nx, ny, off, w, h, nbin, s);
if (((bz >= 0) || (bzi >= 0))) {
cntBusy++;
if (((bz > 0) || (bzi > 0))) busy++;
}
}
if (((om[($i(y, w) + x | 0)] & bit) == 0)) continue;
let ii = ($i($d($f($f(fy + $f(ny * off)) + 0.5)), w) + $d($f($f(fx + $f(nx * off)) + 0.5)) | 0);
let io = ($i($d($f($f(fy - $f(ny * off)) + 0.5)), w) + $d($f($f(fx - $f(nx * off)) + 0.5)) | 0);
let diff = (blur[ii] - blur[io] | 0);
if ((diff >= 48)) pos++;
else if ((diff <= (-48))) neg++;
}
if ((cnt < 6)) return 0;
if (((s.agnostic ? (pos + neg | 0) : Math.max(pos, neg)) < $f(0.30000001192092896 * cnt))) return 0;
if (((s.agnostic && (cntBusy >= 6)) && (busy > $f(0.07999999821186066 * cntBusy)))) return 0;
s.sideCnt[k] = cnt;
s.sidePos[k] = pos;
s.sideNeg[k] = neg;
s.stepCnt[k] = cntStep;
s.stepPos[k] = sPos;
s.stepNeg[k] = sNeg;
totCnt = (totCnt + cnt | 0);
totPos = (totPos + pos | 0);
totNeg = (totNeg + neg | 0);
}
if ((nReal == 0)) return 0;
let ag = s.agnostic;
let brighterInside = (totPos >= totNeg);
let paper = ((inCnt > 0) ? $f(inSum / $f(inCnt)) : 0);
if (((ag && (inCnt > 0)) && (paper < $f(0.6499999761581421 * s.p95)))) return 0;
if ((nReal < 4)) {
if (((!ag && !brighterInside) || (area < $f(0.5 * n)))) return 0;
if (((inCnt > 0) && !EdgeDetector$virtualSidesArePaper(q, w, h, deep, paper, s))) return 0;
}
let minSup = 1;
let good = 0;
for (let k = 0; (k < 4); k++) {
if ((s.sideCnt[k] < 0)) continue;
let sp = (ag ? (s.sidePos[k] + s.sideNeg[k] | 0) : (brighterInside ? s.sidePos[k] : s.sideNeg[k]));
good = (good + sp | 0);
let sup = $f(sp / $f(s.sideCnt[k]));
if ((sup < minSup)) minSup = sup;
let sc = s.stepCnt[k];
let st = (ag ? (s.stepPos[k] + s.stepNeg[k] | 0) : (brighterInside ? s.stepPos[k] : s.stepNeg[k]));
if (((sc >= 6) && (st < $f(0.6000000238418579 * sc)))) return 0;
}
if ((minSup < 0.30000001192092896)) return 0;
let realSup = $f(good / $f(totCnt));
if ((nReal == 1)) {
let sc = s.stepCnt[realIdx];
let st = (ag ? (s.stepPos[realIdx] + s.stepNeg[realIdx] | 0) : s.stepPos[realIdx]);
if ((((realSup < 0.75) || (totCnt < $f(0.5 * Math.max(w, h)))) || (area < $f(0.3499999940395355 * n)))) return 0;
if (((sc >= 6) && (st < $f(0.75 * sc)))) return 0;
}
if ((realSup < 0.550000011920929)) return 0;
let avg = $f($f(good + $f(0.5 * virtLen)) / (totCnt + virtLen | 0));
return $f($f($f($f(area / n) * avg) * avg) * avg);
}
function EdgeDetector$virtualSidesArePaper(q, w, h, deep, paper, s) {
let blur = s.blur;
let cx = $f($f($f($f(q[0] + q[2]) + q[4]) + q[6]) * 0.25);
let cy = $f($f($f($f(q[1] + q[3]) + q[5]) + q[7]) * 0.25);
let tol = Math.max(160, $f(0.20000000298023224 * paper));
for (let k = 0; (k < 4); k++) {
if ((s.sideCnt[k] >= 0)) continue;
let a = $i(2, k);
let b = $i(2, ((k + 1 | 0) & 3));
let px = q[a];
let py = q[(a + 1 | 0)];
let dx = $f(q[b] - px);
let dy = $f(q[(b + 1 | 0)] - py);
let len = $f(Math.sqrt($f($f(dx * dx) + $f(dy * dy))));
let nx = $f((-dy) / len);
let ny = $f(dx / len);
if (($f($f(nx * $f($f(cx - px) - $f(dx * 0.5))) + $f(ny * $f($f(cy - py) - $f(dy * 0.5)))) < 0)) {
nx = (-nx);
ny = (-ny);
}
let sum = 0;
let cnt = 0;
for (let t = $d($f(len * 0.05000000074505806)); (t <= $d($f(len * 0.949999988079071))); t = (t + 2 | 0)) {
let x = $d($f($f($f(px + $f($f(dx / len) * t)) + $f(nx * (deep + 1 | 0))) + 0.5));
let y = $d($f($f($f(py + $f($f(dy / len) * t)) + $f(ny * (deep + 1 | 0))) + 0.5));
if (((((x < 0) || (y < 0)) || (x >= w)) || (y >= h))) continue;
sum = (sum + blur[($i(y, w) + x | 0)]);
cnt++;
}
if (((cnt > 0) && ($f(sum / $f(cnt)) < $f(paper - tol)))) return false;
}
return true;
}
function EdgeDetector$onBorder(x0, y0, x1, y1, w, h) {
let tol = 1.5;
if (((Math.abs($f(x0 + 0.5)) < 1.5) && (Math.abs($f(x1 + 0.5)) < 1.5))) return true;
if (((Math.abs($f(x0 - $f(w - 0.5))) < 1.5) && (Math.abs($f(x1 - $f(w - 0.5))) < 1.5))) return true;
if (((Math.abs($f(y0 + 0.5)) < 1.5) && (Math.abs($f(y1 + 0.5)) < 1.5))) return true;
return ((Math.abs($f(y0 - $f(h - 0.5))) < 1.5) && (Math.abs($f(y1 - $f(h - 0.5))) < 1.5));
}
function EdgeDetector$orientBin(x, y) {
if (((y < 0) || ((y == 0) && (x < 0)))) {
x = (-x);
y = (-y);
}
let ax = ((x < 0) ? (-x) : x);
let b;
if ((y < $f(0.19890999794006348 * ax))) b = 0;
else if ((y < $f(0.668179988861084 * ax))) b = 1;
else if ((y < $f(1.4966100454330444 * ax))) b = 2;
else if ((y < $f(5.027339935302734 * ax))) b = 3;
else b = 4;
if (((x < 0) && (b != 4))) b = ((8 - b | 0) & 7);
return b;
}
function EdgeDetector$area4(x0, y0, x1, y1, x2, y2, x3, y3) {
return $f(0.5 * $f($f($f($f($f(x0 * y1) - $f(x1 * y0)) + $f($f(x1 * y2) - $f(x2 * y1))) + $f($f(x2 * y3) - $f(x3 * y2))) + $f($f(x3 * y0) - $f(x0 * y3))));
}
function EdgeDetector$polyArea(x, y, n) {
let a = 0;
for (let i = 0, j = (n - 1 | 0); (i < n); j = i++) a = $f(a + $f($f(x[j] * y[i]) - $f(x[i] * y[j])));
return $f(0.5 * a);
}
function EdgeDetector$maxMove(a, b) {
let m = 0;
for (let i = 0; (i < 4); i++) {
let dx = $f(a[$i(2, i)] - b[$i(2, i)]);
let dy = $f(a[($i(2, i) + 1 | 0)] - b[($i(2, i) + 1 | 0)]);
m = Math.max(m, $f($f(dx * dx) + $f(dy * dy)));
}
return $f(Math.sqrt(m));
}
function EdgeDetector$clamp01(v) {
return ((v < 0) ? 0 : ((v > 1) ? 1 : v));
}
function ImageOps$clampQ(q) {
return ((q < 1) ? 1 : ((q > 100) ? 100 : q));
}
function ImageOps$apply(px, w, h, filter) {
if (((filter > 0) && (filter < ImageOps$FILTER_NAMES.length))) ImageOps$deshadow(px, w, h);
switch (filter) {
case 1:
ImageOps$magic(px, w, h);
break;
case 2:
ImageOps$sharp(px, w, h);
break;
case 3:
ImageOps$gray(px, w, h);
break;
case 4:
ImageOps$bw(px, w, h);
break;
default:
break;
}
}
function ImageOps$outputSize(p, sw, sh) {
let top = ImageOps$dist(p, 0, 1);
let right = ImageOps$dist(p, 1, 2);
let bottom = ImageOps$dist(p, 2, 3);
let left = ImageOps$dist(p, 3, 0);
let w0 = Math.max(top, bottom);
let h0 = Math.max(left, right);
if (((w0 < 1) || (h0 < 1))) return Float64Array.of(Math.max(1, w0), Math.max(1, h0));
let naive = ((top + bottom) / (left + right));
let ratio = naive;
let est = ImageOps$perspectiveAspect(p, (sw * 0.5), (sh * 0.5), Math.hypot(sw, sh));
if ((((est > 0) && (est < (naive * 1.5))) && (est > (naive / 1.5)))) ratio = est;
if (((w0 / h0) > ratio)) return Float64Array.of(w0, (w0 / ratio));
return Float64Array.of((h0 * ratio), h0);
}
function ImageOps$dist(p, a, b) {
return Math.hypot($f(p[$i(2, a)] - p[$i(2, b)]), $f(p[($i(2, a) + 1 | 0)] - p[($i(2, b) + 1 | 0)]));
}
function ImageOps$perspectiveAspect(p, u0, v0, diag) {
let m1 = Float64Array.of((p[0] - u0), (p[1] - v0), 1);
let m2 = Float64Array.of((p[2] - u0), (p[3] - v0), 1);
let m4 = Float64Array.of((p[4] - u0), (p[5] - v0), 1);
let m3 = Float64Array.of((p[6] - u0), (p[7] - v0), 1);
let c14 = ImageOps$cross3(m1, m4);
let d2 = ImageOps$dot3(ImageOps$cross3(m2, m4), m3);
let d3 = ImageOps$dot3(ImageOps$cross3(m3, m4), m2);
if (((Math.abs(d2) < 1.0E-9) || (Math.abs(d3) < 1.0E-9))) return (-1);
let k2 = (ImageOps$dot3(c14, m3) / d2);
let k3 = (ImageOps$dot3(c14, m2) / d3);
let n2 = Float64Array.of(((k2 * m2[0]) - m1[0]), ((k2 * m2[1]) - m1[1]), ((k2 * m2[2]) - m1[2]));
let n3 = Float64Array.of(((k3 * m3[0]) - m1[0]), ((k3 * m3[1]) - m1[1]), ((k3 * m3[2]) - m1[2]));
let f2 = (-1);
let den = (n2[2] * n3[2]);
if ((Math.abs(den) > 1.0E-12)) f2 = ((-((n2[0] * n3[0]) + (n2[1] * n3[1]))) / den);
let fmin = (0.3 * diag);
let fmax = (5 * diag);
if (!((f2 > (fmin * fmin)) && (f2 < (fmax * fmax)))) f2 = (((0.8 * diag) * 0.8) * diag);
let a = ((((n2[0] * n2[0]) + (n2[1] * n2[1])) / f2) + (n2[2] * n2[2]));
let b = ((((n3[0] * n3[0]) + (n3[1] * n3[1])) / f2) + (n3[2] * n3[2]));
if (!((a > 0) && (b > 0))) return (-1);
return Math.sqrt((a / b));
}
function ImageOps$cross3(a, b) {
return Float64Array.of(((a[1] * b[2]) - (a[2] * b[1])), ((a[2] * b[0]) - (a[0] * b[2])), ((a[0] * b[1]) - (a[1] * b[0])));
}
function ImageOps$dot3(a, b) {
return (((a[0] * b[0]) + (a[1] * b[1])) + (a[2] * b[2]));
}
function ImageOps$parallel(n, band) { if (n > 0) band.run(0, n); }
function ImageOps$cellSize(w, h) {
return Math.max(4, (Math.max(w, h) / 200 | 0));
}
function ImageOps$blockMaxRGB(px, w, h) {
let bs = ImageOps$cellSize(w, h);
let gw = (((w + bs | 0) - 1 | 0) / bs | 0);
let gh = (((h + bs | 0) - 1 | 0) / bs | 0);
let f = new ImageOps$Field(bs, gw, gh, 3);
let R = f.ch[0];
let G = f.ch[1];
let B = f.ch[2];
ImageOps$parallel(gh, new (class {
constructor()  {
}
run(from, to) {
for (let cy = from; (cy < to); cy++) {
let y0 = $i(cy, bs);
let y1 = Math.min(h, (y0 + bs | 0));
for (let cx = 0; (cx < gw); cx++) {
let x0 = $i(cx, bs);
let x1 = Math.min(w, (x0 + bs | 0));
let mr = 0;
let mg = 0;
let mb = 0;
for (let y = y0; (y < y1); y = (y + 2 | 0)) {
let ra = $i(y, w);
let rb = $i((((y + 1 | 0) < y1) ? (y + 1 | 0) : y), w);
for (let x = x0; (x < x1); x = (x + 2 | 0)) {
let xb = (((x + 1 | 0) < x1) ? (x + 1 | 0) : x);
let a = px[(ra + x | 0)];
let b = px[(ra + xb | 0)];
let c = px[(rb + x | 0)];
let d = px[(rb + xb | 0)];
let r = ((((((a >> 16) & 255) + ((b >> 16) & 255) | 0) + ((c >> 16) & 255) | 0) + ((d >> 16) & 255) | 0) >> 2);
let g = ((((((a >> 8) & 255) + ((b >> 8) & 255) | 0) + ((c >> 8) & 255) | 0) + ((d >> 8) & 255) | 0) >> 2);
let bl = (((((a & 255) + (b & 255) | 0) + (c & 255) | 0) + (d & 255) | 0) >> 2);
if ((r > mr)) mr = r;
if ((g > mg)) mg = g;
if ((bl > mb)) mb = bl;
}
}
let o = ($i(cy, gw) + cx | 0);
R[o] = $f(mr);
G[o] = $f(mg);
B[o] = $f(mb);
}
}
}
})());
return f;
}
function ImageOps$blockMaxY(Y, w, h) {
let bs = ImageOps$cellSize(w, h);
let gw = (((w + bs | 0) - 1 | 0) / bs | 0);
let gh = (((h + bs | 0) - 1 | 0) / bs | 0);
let f = new ImageOps$Field(bs, gw, gh, 1);
let V = f.ch[0];
ImageOps$parallel(gh, new (class {
constructor()  {
}
run(from, to) {
for (let cy = from; (cy < to); cy++) {
let y0 = $i(cy, bs);
let y1 = Math.min(h, (y0 + bs | 0));
for (let cx = 0; (cx < gw); cx++) {
let x0 = $i(cx, bs);
let x1 = Math.min(w, (x0 + bs | 0));
let mv = 0;
for (let y = y0; (y < y1); y = (y + 2 | 0)) {
let ra = $i(y, w);
let rb = $i((((y + 1 | 0) < y1) ? (y + 1 | 0) : y), w);
for (let x = x0; (x < x1); x = (x + 2 | 0)) {
let xb = (((x + 1 | 0) < x1) ? (x + 1 | 0) : x);
let v = (((((Y[(ra + x | 0)] & 255) + (Y[(ra + xb | 0)] & 255) | 0) + (Y[(rb + x | 0)] & 255) | 0) + (Y[(rb + xb | 0)] & 255) | 0) >> 2);
if ((v > mv)) mv = v;
}
}
V[($i(cy, gw) + cx | 0)] = $f(mv);
}
}
}
})());
return f;
}
function ImageOps$smoothField(f) {
let gw = f.gw;
let gh = f.gh;
let G = $i(gw, gh);
let nc = f.ch.length;
for (let c = 0; (c < nc); c++) f.ch[c] = ImageOps$maxFilter(f.ch[c], gw, gh, 1);
let lum = new Float32Array(G);
for (let i = 0; (i < G); i++) {
lum[i] = ((nc == 3) ? $f($f($f(0.30000001192092896 * f.ch[0][i]) + $f(0.5899999737739563 * f.ch[1][i])) + $f(0.10999999940395355 * f.ch[2][i])) : f.ch[0][i]);
}
let sorted = lum.slice();
sorted.sort();
let p90 = Math.max(1, sorted[$d($f(0.8999999761581421 * (G - 1 | 0)))]);
let tint = new Float32Array(nc);
if ((nc == 3)) {
let cnt = 0;
for (let i = 0; (i < G); i++) {
if (((lum[i] >= p90) && (lum[i] > 0))) {
for (let c = 0; (c < 3); c++) tint[c] += $f(f.ch[c][i] / lum[i]);
cnt++;
}
}
for (let c = 0; (c < 3); c++) tint[c] = ((cnt > 0) ? $f(tint[c] / cnt) : 1);
}
let cand = new Uint8Array(G);
for (let i = 0; (i < G); i++) {
let ok = (lum[i] >= $f(0.30000001192092896 * p90));
if ((ok && (nc == 3))) {
for (let c = 0; ((c < 3) && ok); c++) if ((Math.abs($f($f(f.ch[c][i] / lum[i]) - tint[c])) > 0.10000000149011612)) ok = false;
}
cand[i] = ok;
}
let STEP = 0.8999999761581421;
let known = new Uint8Array(G);
let queue = new Int32Array(G);
let qh = 0;
let qt = 0;
for (let i = 0; (i < G); i++) {
if ((cand[i] && (lum[i] >= $f(0.949999988079071 * p90)))) {
known[i] = true;
queue[qt++] = i;
}
}
while ((qh < qt)) {
let i = queue[qh++];
let x = (i % gw | 0);
let y = (i / gw | 0);
for (let dy = (-1); (dy <= 1); dy++) {
let yy = (y + dy | 0);
if (((yy < 0) || (yy >= gh))) continue;
for (let dx = (-1); (dx <= 1); dx++) {
let xx = (x + dx | 0);
if ((((xx < 0) || (xx >= gw)) || ((dx == 0) && (dy == 0)))) continue;
let j = ($i(yy, gw) + xx | 0);
if ((known[j] || !cand[j])) continue;
let ok = true;
for (let c = 0; ((c < nc) && ok); c++) if ((f.ch[c][j] < $f(0.8999999761581421 * f.ch[c][i]))) ok = false;
if (!ok) continue;
known[j] = true;
queue[qt++] = j;
}
}
}
let nk = qt;
if (((nk >= (G / 25 | 0)) && (nk < G))) ImageOps$fillUnknown(f.ch, gw, gh, known);
let br = Math.max(1, (Math.max(gw, gh) / 90 | 0));
for (let c = 0; (c < nc); c++) {
ImageOps$boxBlur(f.ch[c], gw, gh, br);
ImageOps$boxBlur(f.ch[c], gw, gh, br);
let a = f.ch[c];
for (let i = 0; (i < G); i++) if ((a[i] < 8)) a[i] = 8;
}
}
function ImageOps$maxFilter(a, gw, gh, r) {
let t = new Float32Array(a.length);
let o = new Float32Array(a.length);
for (let y = 0; (y < gh); y++) {
let row = $i(y, gw);
for (let x = 0; (x < gw); x++) {
let x0 = Math.max(0, (x - r | 0));
let x1 = Math.min((gw - 1 | 0), (x + r | 0));
let m = a[(row + x0 | 0)];
for (let k = (x0 + 1 | 0); (k <= x1); k++) if ((a[(row + k | 0)] > m)) m = a[(row + k | 0)];
t[(row + x | 0)] = m;
}
}
for (let y = 0; (y < gh); y++) {
let y0 = Math.max(0, (y - r | 0));
let y1 = Math.min((gh - 1 | 0), (y + r | 0));
for (let x = 0; (x < gw); x++) {
let m = t[($i(y0, gw) + x | 0)];
for (let k = (y0 + 1 | 0); (k <= y1); k++) {
let v = t[($i(k, gw) + x | 0)];
if ((v > m)) m = v;
}
o[($i(y, gw) + x | 0)] = m;
}
}
return o;
}
function ImageOps$fillUnknown(ch, gw, gh, known) {
let G = $i(gw, gh);
let nc = ch.length;
let todo = new Int32Array(G);
let nt = 0;
for (let i = 0; (i < G); i++) if (!known[i]) todo[nt++] = i;
let got = new Int32Array(nt);
let vals = new Float32Array($i(Math.max(1, nt), nc));
let sum = new Float32Array(nc);
while ((nt > 0)) {
let ng = 0;
for (let k = 0; (k < nt); k++) {
let i = todo[k];
let x = (i % gw | 0);
let y = (i / gw | 0);
let cnt = 0;
sum.fill(0);
for (let dy = (-1); (dy <= 1); dy++) {
let yy = (y + dy | 0);
if (((yy < 0) || (yy >= gh))) continue;
for (let dx = (-1); (dx <= 1); dx++) {
let xx = (x + dx | 0);
if ((((xx < 0) || (xx >= gw)) || ((dx == 0) && (dy == 0)))) continue;
let j = ($i(yy, gw) + xx | 0);
if (!known[j]) continue;
cnt++;
for (let c = 0; (c < nc); c++) sum[c] += ch[c][j];
}
}
if ((cnt > 0)) {
got[ng] = k;
for (let c = 0; (c < nc); c++) vals[($i(ng, nc) + c | 0)] = $f(sum[c] / cnt);
ng++;
}
}
if ((ng == 0)) break;
for (let g = 0; (g < ng); g++) {
let i = todo[got[g]];
for (let c = 0; (c < nc); c++) ch[c][i] = vals[($i(g, nc) + c | 0)];
known[i] = true;
}
let m = 0;
for (let k = 0; (k < nt); k++) if (!known[todo[k]]) todo[m++] = todo[k];
nt = m;
}
}
function ImageOps$boxBlur(a, gw, gh, r) {
let t = new Float32Array(a.length);
let inv = $f(1 / ($i(2, r) + 1 | 0));
for (let y = 0; (y < gh); y++) {
let o = $i(y, gw);
let s = 0;
for (let k = (-r | 0); (k <= r); k++) s = $f(s + a[(o + ImageOps$clampI(k, 0, (gw - 1 | 0)) | 0)]);
for (let x = 0; (x < gw); x++) {
t[(o + x | 0)] = $f(s * inv);
s = $f(s + $f(a[(o + ImageOps$clampI(((x + r | 0) + 1 | 0), 0, (gw - 1 | 0)) | 0)] - a[(o + ImageOps$clampI((x - r | 0), 0, (gw - 1 | 0)) | 0)]));
}
}
for (let x = 0; (x < gw); x++) {
let s = 0;
for (let k = (-r | 0); (k <= r); k++) s = $f(s + t[($i(ImageOps$clampI(k, 0, (gh - 1 | 0)), gw) + x | 0)]);
for (let y = 0; (y < gh); y++) {
a[($i(y, gw) + x | 0)] = $f(s * inv);
s = $f(s + $f(t[($i(ImageOps$clampI(((y + r | 0) + 1 | 0), 0, (gh - 1 | 0)), gw) + x | 0)] - t[($i(ImageOps$clampI((y - r | 0), 0, (gh - 1 | 0)), gw) + x | 0)]));
}
}
}
function ImageOps$toneLut(black, white, gamma) {
let lut = new Int32Array(256);
for (let v = 0; (v < 256); v++) {
let t = $f($f(v - black) / $f(white - black));
if ((t <= 0)) lut[v] = 0;
else if ((t >= 1)) lut[v] = 255;
else lut[v] = $r($f(255 * $f(Math.pow(t, gamma))));
}
return lut;
}
function ImageOps$luminance(px, w, h) {
let y = new Int8Array($i(w, h));
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
for (let i = $i(from, w), e = $i(to, w); (i < e); i++) {
let c = px[i];
y[i] = (((($i(77, ((c >> 16) & 255)) + $i(150, ((c >> 8) & 255)) | 0) + $i(29, (c & 255)) | 0) >> 8) << 24 >> 24);
}
}
})());
return y;
}
function ImageOps$magic(px, w, h) {
let f = ImageOps$blockMaxRGB(px, w, h);
ImageOps$smoothField(f);
let lut = ImageOps$toneLut(30, 226, 1.2000000476837158);
let ip = new ImageOps$Interp(w, f.bs, f.gw, f.gh);
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
let ir = new Float32Array(f.gw);
let ig = new Float32Array(f.gw);
let ib = new Float32Array(f.gw);
for (let y = from; (y < to); y++) {
ip.inverseRow(f.ch[0], y, 255, ir);
ip.inverseRow(f.ch[1], y, 255, ig);
ip.inverseRow(f.ch[2], y, 255, ib);
let o = $i(y, w);
for (let x = 0; (x < w); x++) {
let c = px[(o + x | 0)];
let a0 = ip.x0[x];
let a1 = ip.x1[x];
let t = ip.fx[x];
let r = $d($f(((c >> 16) & 255) * $f(ir[a0] + $f($f(ir[a1] - ir[a0]) * t))));
let g = $d($f(((c >> 8) & 255) * $f(ig[a0] + $f($f(ig[a1] - ig[a0]) * t))));
let b = $d($f((c & 255) * $f(ib[a0] + $f($f(ib[a1] - ib[a0]) * t))));
r = lut[((r > 255) ? 255 : r)];
g = lut[((g > 255) ? 255 : g)];
b = lut[((b > 255) ? 255 : b)];
let Y = ((($i(77, r) + $i(150, g) | 0) + $i(29, b) | 0) >> 8);
r = (Y + ($i((r - Y | 0), 340) >> 8) | 0);
g = (Y + ($i((g - Y | 0), 340) >> 8) | 0);
b = (Y + ($i((b - Y | 0), 340) >> 8) | 0);
r = ((r < 0) ? 0 : ((r > 255) ? 255 : r));
g = ((g < 0) ? 0 : ((g > 255) ? 255 : g));
b = ((b < 0) ? 0 : ((b > 255) ? 255 : b));
px[(o + x | 0)] = ((((-16777216) | (r << 16)) | (g << 8)) | b);
}
}
}
})());
}
function ImageOps$sharp(px, w, h) {
let f = ImageOps$blockMaxRGB(px, w, h);
ImageOps$smoothField(f);
let ip = new ImageOps$Interp(w, f.bs, f.gw, f.gh);
let Y = new Int8Array($i(w, h));
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
let ir = new Float32Array(f.gw);
let ig = new Float32Array(f.gw);
let ib = new Float32Array(f.gw);
for (let y = from; (y < to); y++) {
ip.inverseRow(f.ch[0], y, 250, ir);
ip.inverseRow(f.ch[1], y, 250, ig);
ip.inverseRow(f.ch[2], y, 250, ib);
let o = $i(y, w);
for (let x = 0; (x < w); x++) {
let c = px[(o + x | 0)];
let a0 = ip.x0[x];
let a1 = ip.x1[x];
let t = ip.fx[x];
let r = $d($f(((c >> 16) & 255) * $f(ir[a0] + $f($f(ir[a1] - ir[a0]) * t))));
let g = $d($f(((c >> 8) & 255) * $f(ig[a0] + $f($f(ig[a1] - ig[a0]) * t))));
let b = $d($f((c & 255) * $f(ib[a0] + $f($f(ib[a1] - ib[a0]) * t))));
if ((r > 255)) r = 255;
if ((g > 255)) g = 255;
if ((b > 255)) b = 255;
px[(o + x | 0)] = ((((-16777216) | (r << 16)) | (g << 8)) | b);
Y[(o + x | 0)] = (((($i(77, r) + $i(150, g) | 0) + $i(29, b) | 0) >> 8) << 24 >> 24);
}
}
}
})());
let H = new Int16Array($i(w, h));
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
for (let y = from; (y < to); y++) {
let o = $i(y, w);
for (let x = 0; (x < w); x++) {
let a = (Y[(o + ImageOps$clampI((x - 4 | 0), 0, (w - 1 | 0)) | 0)] & 255);
let b = (Y[(o + ImageOps$clampI((x - 2 | 0), 0, (w - 1 | 0)) | 0)] & 255);
let c = (Y[(o + x | 0)] & 255);
let d = (Y[(o + ImageOps$clampI((x + 2 | 0), 0, (w - 1 | 0)) | 0)] & 255);
let e = (Y[(o + ImageOps$clampI((x + 4 | 0), 0, (w - 1 | 0)) | 0)] & 255);
H[(o + x | 0)] = (((((a + $i(4, b) | 0) + $i(6, c) | 0) + $i(4, d) | 0) + e | 0) << 16 >> 16);
}
}
}
})());
let lut = ImageOps$toneLut(10, 246, 1.0800000429153442);
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
for (let y = from; (y < to); y++) {
let o = $i(y, w);
let ra = $i(ImageOps$clampI((y - 4 | 0), 0, (h - 1 | 0)), w);
let rb = $i(ImageOps$clampI((y - 2 | 0), 0, (h - 1 | 0)), w);
let rd = $i(ImageOps$clampI((y + 2 | 0), 0, (h - 1 | 0)), w);
let re = $i(ImageOps$clampI((y + 4 | 0), 0, (h - 1 | 0)), w);
for (let x = 0; (x < w); x++) {
let blur = (((((H[(ra + x | 0)] + $i(4, H[(rb + x | 0)]) | 0) + $i(6, H[(o + x | 0)]) | 0) + $i(4, H[(rd + x | 0)]) | 0) + H[(re + x | 0)] | 0) >> 8);
let add = ($i(((Y[(o + x | 0)] & 255) - blur | 0), 400) >> 8);
let c = px[(o + x | 0)];
let r = (((c >> 16) & 255) + add | 0);
let g = (((c >> 8) & 255) + add | 0);
let b = ((c & 255) + add | 0);
r = lut[((r < 0) ? 0 : ((r > 255) ? 255 : r))];
g = lut[((g < 0) ? 0 : ((g > 255) ? 255 : g))];
b = lut[((b < 0) ? 0 : ((b > 255) ? 255 : b))];
px[(o + x | 0)] = ((((-16777216) | (r << 16)) | (g << 8)) | b);
}
}
}
})());
}
function ImageOps$gray(px, w, h) {
let Y = ImageOps$luminance(px, w, h);
let f = ImageOps$blockMaxY(Y, w, h);
ImageOps$smoothField(f);
let lut = ImageOps$toneLut(30, 224, 1.350000023841858);
let ip = new ImageOps$Interp(w, f.bs, f.gw, f.gh);
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
let iv = new Float32Array(f.gw);
for (let y = from; (y < to); y++) {
ip.inverseRow(f.ch[0], y, 255, iv);
let o = $i(y, w);
for (let x = 0; (x < w); x++) {
let n = $d($f((Y[(o + x | 0)] & 255) * ip.at(iv, x)));
let v = lut[((n > 255) ? 255 : n)];
px[(o + x | 0)] = ((((-16777216) | (v << 16)) | (v << 8)) | v);
}
}
}
})());
}
function ImageOps$bw(px, w, h) {
let N = ImageOps$luminance(px, w, h);
let f = ImageOps$blockMaxY(N, w, h);
ImageOps$smoothField(f);
let ip = new ImageOps$Interp(w, f.bs, f.gw, f.gh);
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
let iv = new Float32Array(f.gw);
for (let y = from; (y < to); y++) {
ip.inverseRow(f.ch[0], y, 255, iv);
let o = $i(y, w);
for (let x = 0; (x < w); x++) {
let n = $d($f((N[(o + x | 0)] & 255) * ip.at(iv, x)));
N[(o + x | 0)] = (((n > 255) ? 255 : n) << 24 >> 24);
}
}
}
})());
let ds = 4;
let mw = (((w + 4 | 0) - 1 | 0) / 4 | 0);
let mh = (((h + 4 | 0) - 1 | 0) / 4 | 0);
let m = new Float32Array($i(mw, mh));
ImageOps$parallel(mh, new (class {
constructor()  {
}
run(from, to) {
for (let cy = from; (cy < to); cy++) {
let y0 = $i(cy, 4);
let y1 = Math.min(h, (y0 + 4 | 0));
for (let cx = 0; (cx < mw); cx++) {
let x0 = $i(cx, 4);
let x1 = Math.min(w, (x0 + 4 | 0));
let s = 0;
let c = 0;
for (let y = y0; (y < y1); y++) {
let o = $i(y, w);
for (let x = x0; (x < x1); x++) {
s = (s + (N[(o + x | 0)] & 255) | 0);
c++;
}
}
m[($i(cy, mw) + cx | 0)] = $f(s / $f(c));
}
}
}
})());
let r = Math.max(2, $r($f($f(w / 60) / 4)));
ImageOps$boxBlur(m, mw, mh, r);
let im = new ImageOps$Interp(w, 4, mw, mh);
let B = new Int8Array($i(w, h));
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
let row = new Float32Array(mw);
for (let y = from; (y < to); y++) {
im.row(m, y, row);
let o = $i(y, w);
for (let x = 0; (x < w); x++) {
let n = (N[(o + x | 0)] & 255);
let mean = im.at(row, x);
let black = ((n < 96) || ((n < 215) && (n < $f(mean - $f(8 + $f(0.05000000074505806 * mean))))));
B[(o + x | 0)] = ((black ? 1 : 0) << 24 >> 24);
}
}
}
})());
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
for (let y = from; (y < to); y++) {
let o = $i(y, w);
let up = (y > 0);
let dn = (y < (h - 1 | 0));
for (let x = 0; (x < w); x++) {
let i = (o + x | 0);
let nb = 0;
let lf = (x > 0);
let rt = (x < (w - 1 | 0));
if (up) {
if (lf) nb = (nb + B[((i - w | 0) - 1 | 0)] | 0);
nb = (nb + B[(i - w | 0)] | 0);
if (rt) nb = (nb + B[((i - w | 0) + 1 | 0)] | 0);
}
if (lf) nb = (nb + B[(i - 1 | 0)] | 0);
if (rt) nb = (nb + B[(i + 1 | 0)] | 0);
if (dn) {
if (lf) nb = (nb + B[((i + w | 0) - 1 | 0)] | 0);
nb = (nb + B[(i + w | 0)] | 0);
if (rt) nb = (nb + B[((i + w | 0) + 1 | 0)] | 0);
}
let black = (B[i] != 0);
if ((black && (nb <= 1))) black = false;
else if ((!black && (nb >= 7))) black = true;
px[i] = (black ? (-16777216) : (-1));
}
}
}
})());
}
function ImageOps$blockAverage(px, w, h, maxSide, dims) {
let f = Math.max(1, $d(Math.ceil((Math.max(w, h) / maxSide))));
let lw = (((w + f | 0) - 1 | 0) / f | 0);
let lh = (((h + f | 0) - 1 | 0) / f | 0);
let lr = new Int32Array($i(lw, lh));
ImageOps$parallel(lh, new (class {
constructor()  {
}
run(from, to) {
for (let cy = from; (cy < to); cy++) {
let y0 = $i(cy, f);
let y1 = Math.min(h, (y0 + f | 0));
for (let cx = 0; (cx < lw); cx++) {
let x0 = $i(cx, f);
let x1 = Math.min(w, (x0 + f | 0));
let sr = 0;
let sg = 0;
let sb = 0;
let n = 0;
for (let y = y0; (y < y1); y++) {
let o = $i(y, w);
for (let x = x0; (x < x1); x++) {
let c = px[(o + x | 0)];
sr = (sr + ((c >> 16) & 255) | 0);
sg = (sg + ((c >> 8) & 255) | 0);
sb = (sb + (c & 255) | 0);
n++;
}
}
lr[($i(cy, lw) + cx | 0)] = ((((-16777216) | ((sr / n | 0) << 16)) | ((sg / n | 0) << 8)) | (sb / n | 0));
}
}
}
})());
dims[0] = lw;
dims[1] = lh;
dims[2] = f;
return lr;
}
function ImageOps$morph(a, w, h, r, max) {
let k = ($i(2, r) + 1 | 0);
let m = ((Math.max(w, h) + $i(2, r) | 0) + k | 0);
let buf = new Float32Array(m);
let g = new Float32Array(m);
let hh = new Float32Array(m);
for (let pass = 0; (pass < 2); pass++) {
let lines = ((pass == 0) ? h : w);
let len = ((pass == 0) ? w : h);
for (let l = 0; (l < lines); l++) {
let n = (len + $i(2, r) | 0);
for (let i = 0; (i < n); i++) {
let j = ImageOps$clampI((i - r | 0), 0, (len - 1 | 0));
buf[i] = ((pass == 0) ? a[($i(l, w) + j | 0)] : a[($i(j, w) + l | 0)]);
}
for (let i = 0; (i < n); i++) {
g[i] = (((i % k | 0) == 0) ? buf[i] : (max ? Math.max(g[(i - 1 | 0)], buf[i]) : Math.min(g[(i - 1 | 0)], buf[i])));
}
for (let i = (n - 1 | 0); (i >= 0); i--) {
hh[i] = (((i == (n - 1 | 0)) || (((i + 1 | 0) % k | 0) == 0)) ? buf[i] : (max ? Math.max(hh[(i + 1 | 0)], buf[i]) : Math.min(hh[(i + 1 | 0)], buf[i])));
}
for (let i = 0; (i < len); i++) {
let v = (max ? Math.max(hh[i], g[(i + $i(2, r) | 0)]) : Math.min(hh[i], g[(i + $i(2, r) | 0)]));
if ((pass == 0)) a[($i(l, w) + i | 0)] = v;
else a[($i(i, w) + l | 0)] = v;
}
}
}
}
function ImageOps$median3(a, w, h) {
let o = new Float32Array(a.length);
let t = new Float32Array(9);
for (let y = 0; (y < h); y++) {
for (let x = 0; (x < w); x++) {
let c = 0;
for (let dy = (-1); (dy <= 1); dy++) {
let yy = ImageOps$clampI((y + dy | 0), 0, (h - 1 | 0));
for (let dx = (-1); (dx <= 1); dx++) t[c++] = a[($i(yy, w) + ImageOps$clampI((x + dx | 0), 0, (w - 1 | 0)) | 0)];
}
for (let i = 1; (i < 9); i++) {
let v = t[i];
let j = (i - 1 | 0);
while (((j >= 0) && (t[j] > v))) {
t[(j + 1 | 0)] = t[j];
j--;
}
t[(j + 1 | 0)] = v;
}
o[($i(y, w) + x | 0)] = t[4];
}
}
return o;
}
function ImageOps$shadowMap(lr, lw, lh, target) {
let n = $i(lw, lh);
let P = $a(3, () => new Float32Array(n));
for (let i = 0; (i < n); i++) {
let c = lr[i];
P[0][i] = $f(((c >> 16) & 255));
P[1][i] = $f(((c >> 8) & 255));
P[2][i] = $f((c & 255));
}
let r = Math.max(2, $r($f(Math.max(lw, lh) / 150)));
for (let c = 0; (c < 3); c++) {
ImageOps$morph(P[c], lw, lh, r, true);
ImageOps$morph(P[c], lw, lh, r, false);
P[c] = ImageOps$median3(P[c], lw, lh);
}
let lum = new Float32Array(n);
for (let i = 0; (i < n); i++) lum[i] = $f($f($f(0.30000001192092896 * P[0][i]) + $f(0.5899999737739563 * P[1][i])) + $f(0.10999999940395355 * P[2][i]));
let sorted = lum.slice();
sorted.sort();
let p90 = Math.max(1, sorted[$d($f(0.8999999761581421 * (n - 1 | 0)))]);
let tint = new Float32Array(3);
let tc = 0;
for (let i = 0; (i < n); i++) {
if ((lum[i] < $f(0.9700000286102295 * p90))) continue;
for (let c = 0; (c < 3); c++) tint[c] += $f(P[c][i] / Math.max(1, lum[i]));
tc++;
}
for (let c = 0; (c < 3); c++) tint[c] = ((tc > 0) ? $f(tint[c] / tc) : 1);
let known = new Uint8Array(n);
let nk = 0;
for (let i = 0; (i < n); i++) {
let ok = (lum[i] >= $f(0.2800000011920929 * p90));
for (let c = 0; ((c < 3) && ok); c++) if ((Math.abs($f($f(P[c][i] / Math.max(1, lum[i])) - tint[c])) > 0.2199999988079071)) ok = false;
known[i] = ok;
if (ok) nk++;
}
if (((nk >= (n / 25 | 0)) && (nk < n))) ImageOps$fillUnknown(P, lw, lh, known);
for (let i = 0; (i < n); i++) lum[i] = $f($f($f(0.30000001192092896 * P[0][i]) + $f(0.5899999737739563 * P[1][i])) + $f(0.10999999940395355 * P[2][i]));
sorted = lum.slice();
sorted.sort();
p90 = Math.max(1, sorted[$d($f(0.8999999761581421 * (n - 1 | 0)))]);
let p5 = sorted[$d($f(0.05000000074505806 * (n - 1 | 0)))];
if ((p5 >= $f(0.9300000071525574 * p90))) return null;
for (let c = 0; (c < 3); c++) {
let s = 0;
let k = 0;
for (let i = 0; (i < n); i++) {
if ((lum[i] >= $f(0.9700000286102295 * p90))) {
s = (s + P[c][i]);
k++;
}
}
target[c] = ((k > 0) ? $f((s / k)) : 255);
for (let i = 0; (i < n); i++) if ((P[c][i] < 4)) P[c][i] = 4;
}
return P;
}
function ImageOps$applyShadowMap(px, w, h, P, lw, lh, f, target) {
let lum = new Float32Array($i(lw, lh));
for (let i = 0; (i < lum.length); i++) lum[i] = $f($f($f(0.30000001192092896 * P[0][i]) + $f(0.5899999737739563 * P[1][i])) + $f(0.10999999940395355 * P[2][i]));
let ip = new ImageOps$Interp(w, f, lw, lh);
let guide = new Float32Array(257);
for (let i = 0; (i <= 256); i++) {
let t = $f($f(i / 128) - 1);
guide[i] = $f($f(Math.exp($f((-$f(t * t)) / 0.02879999950528145))) + 0.029999999329447746);
}
let tr = target[0];
let tg = target[1];
let tb = target[2];
let bs = f;
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
for (let y = from; (y < to); y++) {
let gy = $f($f($f(y + 0.5) / bs) - 0.5);
let y0 = $d(Math.floor(gy));
let fy = $f(gy - y0);
if ((y0 < 0)) {
y0 = 0;
fy = 0;
}
let y1 = Math.min((lh - 1 | 0), (y0 + 1 | 0));
if ((y0 > (lh - 1 | 0))) y0 = (lh - 1 | 0);
let o = $i(y, w);
for (let x = 0; (x < w); x++) {
let c = px[(o + x | 0)];
let R = ((c >> 16) & 255);
let G = ((c >> 8) & 255);
let B = (c & 255);
let Y = $f($f($f(0.30000001192092896 * R) + $f(0.5899999737739563 * G)) + $f(0.10999999940395355 * B));
let x0 = ip.x0[x];
let x1 = ip.x1[x];
let fx = ip.fx[x];
let k00 = ($i(y0, lw) + x0 | 0);
let k01 = ($i(y0, lw) + x1 | 0);
let k10 = ($i(y1, lw) + x0 | 0);
let k11 = ($i(y1, lw) + x1 | 0);
let w00 = $f($f($f(1 - fx) * $f(1 - fy)) * guide[ImageOps$gIdx(Y, lum[k00])]);
let w01 = $f($f(fx * $f(1 - fy)) * guide[ImageOps$gIdx(Y, lum[k01])]);
let w10 = $f($f($f(1 - fx) * fy) * guide[ImageOps$gIdx(Y, lum[k10])]);
let w11 = $f($f(fx * fy) * guide[ImageOps$gIdx(Y, lum[k11])]);
let sw = $f($f($f(w00 + w01) + w10) + w11);
let lr = $f($f($f($f($f(w00 * P[0][k00]) + $f(w01 * P[0][k01])) + $f(w10 * P[0][k10])) + $f(w11 * P[0][k11])) / sw);
let lg = $f($f($f($f($f(w00 * P[1][k00]) + $f(w01 * P[1][k01])) + $f(w10 * P[1][k10])) + $f(w11 * P[1][k11])) / sw);
let lb = $f($f($f($f($f(w00 * P[2][k00]) + $f(w01 * P[2][k01])) + $f(w10 * P[2][k10])) + $f(w11 * P[2][k11])) / sw);
let r = $d($f($f($f(R * tr) / lr) + 0.5));
let g = $d($f($f($f(G * tg) / lg) + 0.5));
let b = $d($f($f($f(B * tb) / lb) + 0.5));
px[(o + x | 0)] = ((((-16777216) | (((r > 255) ? 255 : r) << 16)) | (((g > 255) ? 255 : g) << 8)) | ((b > 255) ? 255 : b));
}
}
}
})());
}
function ImageOps$gIdx(Y, L) {
let i = $d($f($f(Y / L) * 128));
return ((i < 0) ? 0 : ((i > 256) ? 256 : i));
}
function ImageOps$deshadow(px, w, h) {
let d = new Int32Array(3);
let lr = ImageOps$blockAverage(px, w, h, 640, d);
let target = new Float32Array(3);
let P = ImageOps$shadowMap(lr, d[0], d[1], target);
if ((P == null)) return false;
ImageOps$applyShadowMap(px, w, h, P, d[0], d[1], d[2], target);
return true;
}
function ImageOps$fingerMask(lr, lw, lh, paper) {
let n = $i(lw, lh);
let side = Math.min(lw, lh);
let core = new Int8Array(n);
let weak = new Int8Array(n);
for (let i = 0; (i < n); i++) {
let c = lr[i];
let r = $f(((c >> 16) & 255) / Math.max(8, paper[0][i]));
let g = $f(((c >> 8) & 255) / Math.max(8, paper[1][i]));
let b = $f((c & 255) / Math.max(8, paper[2][i]));
let l = $f($f($f(0.30000001192092896 * r) + $f(0.5899999737739563 * g)) + $f(0.10999999940395355 * b));
let rg = $f($f(r + 0.009999999776482582) / $f(g + 0.009999999776482582));
let gb = $f($f(g + 0.009999999776482582) / $f(b + 0.009999999776482582));
core[i] = (((((((((l > 0.10000000149011612) && (l < 1)) && (rg > 1.1299999952316284)) && (rg < 2.299999952316284)) && (gb > 0.800000011920929)) && (gb < 1.75)) && ($f(r - g) > 0.04500000178813934)) ? 1 : 0) << 24 >> 24);
weak[i] = (((((((((l > 0.029999999329447746) && (l < 1.149999976158142)) && (rg > 1.1200000047683716)) && (rg < 2.5999999046325684)) && (gb > 0.7200000286102295)) && (gb < 2)) && ($f(r - g) > 0.012000000104308128)) ? 1 : 0) << 24 >> 24);
}
core = ImageOps$openMask(ImageOps$close3(core, lw, lh), lw, lh, Math.max(2, $r($f(0.012000000104308128 * side))));
let keep = new Int8Array(n);
let q = new Int32Array(n);
if ((ImageOps$keepBorderBlobs(core, lw, lh, keep, q) == 0)) return null;
let dist = new Int32Array(n);
let qh = 0;
let qt = 0;
let max = Math.max(3, $r($f(0.05999999865889549 * side)));
for (let i = 0; (i < n); i++) if ((keep[i] != 0)) q[qt++] = i;
let thick = ImageOps$openMask(weak, lw, lh, Math.max(1, $r($f(0.006000000052154064 * side))));
while ((qh < qt)) {
let p = q[qh++];
let y = (p / lw | 0);
let x = (p - $i(y, lw) | 0);
if ((dist[p] >= max)) continue;
for (let k = 0; (k < 4); k++) {
let xx = (x + ((k == 0) ? 1 : ((k == 1) ? (-1) : 0)) | 0);
let yy = (y + ((k == 2) ? 1 : ((k == 3) ? (-1) : 0)) | 0);
if (((((xx < 0) || (yy < 0)) || (xx >= lw)) || (yy >= lh))) continue;
let j = ($i(yy, lw) + xx | 0);
if (((keep[j] != 0) || (thick[j] == 0))) continue;
keep[j] = 1;
dist[j] = (dist[p] + 1 | 0);
q[qt++] = j;
}
}
return ImageOps$fillHoles(ImageOps$closeMask(keep, lw, lh, Math.max(2, $r($f(0.019999999552965164 * side)))), lw, lh, q);
}
function ImageOps$closeMask(m, w, h, r) {
let a = new Float32Array(m.length);
for (let i = 0; (i < a.length); i++) a[i] = m[i];
ImageOps$morph(a, w, h, r, true);
ImageOps$morph(a, w, h, r, false);
let o = new Int8Array(m.length);
for (let i = 0; (i < o.length); i++) o[i] = (((a[i] > 0.5) ? 1 : 0) << 24 >> 24);
return o;
}
function ImageOps$fillHoles(m, w, h, q) {
let n = $i(w, h);
let qh = 0;
let qt = 0;
let out = new Int8Array(n);
for (let i = 0; (i < n); i++) {
let y = (i / w | 0);
let x = (i - $i(y, w) | 0);
if ((((((x == 0) || (y == 0)) || (x == (w - 1 | 0))) || (y == (h - 1 | 0))) && (m[i] == 0))) {
out[i] = 1;
q[qt++] = i;
}
}
while ((qh < qt)) {
let p = q[qh++];
let y = (p / w | 0);
let x = (p - $i(y, w) | 0);
for (let k = 0; (k < 4); k++) {
let xx = (x + ((k == 0) ? 1 : ((k == 1) ? (-1) : 0)) | 0);
let yy = (y + ((k == 2) ? 1 : ((k == 3) ? (-1) : 0)) | 0);
if (((((xx < 0) || (yy < 0)) || (xx >= w)) || (yy >= h))) continue;
let j = ($i(yy, w) + xx | 0);
if (((m[j] == 0) && (out[j] == 0))) {
out[j] = 1;
q[qt++] = j;
}
}
}
for (let i = 0; (i < n); i++) out[i] = ((1 - out[i] | 0) << 24 >> 24);
return out;
}
function ImageOps$distance(m, w, h) {
let n = $i(w, h);
let d = new Float32Array(n);
for (let i = 0; (i < n); i++) d[i] = ((m[i] != 0) ? 0 : 1000000);
for (let pass = 0; (pass < 2); pass++) {
let s = ((pass == 0) ? 1 : (-1));
for (let yy = 0; (yy < h); yy++) {
let y = ((pass == 0) ? yy : ((h - 1 | 0) - yy | 0));
for (let xx = 0; (xx < w); xx++) {
let x = ((pass == 0) ? xx : ((w - 1 | 0) - xx | 0));
let i = ($i(y, w) + x | 0);
let v = d[i];
let l = (((x - s | 0) >= 0) && ((x - s | 0) < w));
let u = (((y - s | 0) >= 0) && ((y - s | 0) < h));
let r = (((x + s | 0) >= 0) && ((x + s | 0) < w));
if (l) v = Math.min(v, $f(d[(i - s | 0)] + 1));
if (u) {
v = Math.min(v, $f(d[(i - $i(s, w) | 0)] + 1));
if (l) v = Math.min(v, $f(d[((i - $i(s, w) | 0) - s | 0)] + 1.333299994468689));
if (r) v = Math.min(v, $f(d[((i - $i(s, w) | 0) + s | 0)] + 1.333299994468689));
}
d[i] = v;
}
}
}
return d;
}
function ImageOps$paperTint(P, lum, lw, lh, cell, tw, th) {
let t = $a(3, () => new Float32Array($i(tw, th)));
let o = $a(3, () => new Float32Array($i(tw, th)));
let hist = new Int32Array(256);
for (let cy = 0; (cy < th); cy++) {
for (let cx = 0; (cx < tw); cx++) {
let xa = $i(cx, cell);
let xb = Math.min(lw, (xa + cell | 0));
let ya = $i(cy, cell);
let yb = Math.min(lh, (ya + cell | 0));
let tot = $i((xb - xa | 0), (yb - ya | 0));
hist.fill(0);
for (let y = ya; (y < yb); y++) for (let x = xa; (x < xb); x++) hist[ImageOps$clampI($d(lum[($i(y, lw) + x | 0)]), 0, 255)]++;
let acc = 0;
let v = 255;
for (; (v > 0); v--) {
acc = (acc + hist[v] | 0);
if ((acc >= Math.max(1, ($i(tot, 3) / 10 | 0)))) break;
}
let r = 0;
let g = 0;
let b = 0;
let l = 0.0010000000474974513;
for (let y = ya; (y < yb); y++) {
for (let x = xa; (x < xb); x++) {
let i = ($i(y, lw) + x | 0);
if ((lum[i] < v)) continue;
r = $f(r + P[0][i]);
g = $f(g + P[1][i]);
b = $f(b + P[2][i]);
l = $f(l + lum[i]);
}
}
t[0][($i(cy, tw) + cx | 0)] = Math.max(0.05000000074505806, $f(r / l));
t[1][($i(cy, tw) + cx | 0)] = Math.max(0.05000000074505806, $f(g / l));
t[2][($i(cy, tw) + cx | 0)] = Math.max(0.05000000074505806, $f(b / l));
}
}
let s = new Float32Array(9);
for (let c = 0; (c < 3); c++) {
for (let cy = 0; (cy < th); cy++) {
for (let cx = 0; (cx < tw); cx++) {
let k = 0;
for (let dy = (-1); (dy <= 1); dy++) for (let dx = (-1); (dx <= 1); dx++) if ((((((cy + dy | 0) >= 0) && ((cy + dy | 0) < th)) && ((cx + dx | 0) >= 0)) && ((cx + dx | 0) < tw))) s[k++] = t[c][(($i((cy + dy | 0), tw) + cx | 0) + dx | 0)];
s.subarray(0, k).sort();
o[c][($i(cy, tw) + cx | 0)] = s[(k / 2 | 0)];
}
}
}
return o;
}
function ImageOps$pushPull(ch, wgt, w, h) {
if (((w <= 1) && (h <= 1))) return;
let W = ((w + 1 | 0) / 2 | 0);
let H = ((h + 1 | 0) / 2 | 0);
let nc = ch.length;
let c2 = $a(nc, () => new Float32Array($i(W, H)));
let w2 = new Float32Array($i(W, H));
for (let y = 0; (y < h); y++) {
for (let x = 0; (x < w); x++) {
let i = ($i(y, w) + x | 0);
let j = ($i((y / 2 | 0), W) + (x / 2 | 0) | 0);
if ((wgt[i] <= 0)) continue;
w2[j] += wgt[i];
for (let c = 0; (c < nc); c++) c2[c][j] += $f(wgt[i] * ch[c][i]);
}
}
for (let j = 0; (j < w2.length); j++) {
if ((w2[j] <= 0)) continue;
for (let c = 0; (c < nc); c++) c2[c][j] /= w2[j];
w2[j] = Math.min(1, w2[j]);
}
ImageOps$pushPull(c2, w2, W, H);
for (let y = 0; (y < h); y++) {
let gy = Math.max(0, $f($f($f(y + 0.5) / 2) - 0.5));
let y0 = Math.min((H - 1 | 0), $d(gy));
let y1 = Math.min((H - 1 | 0), (y0 + 1 | 0));
let fy = $f(gy - y0);
for (let x = 0; (x < w); x++) {
let i = ($i(y, w) + x | 0);
if ((wgt[i] >= 1)) continue;
let gx = Math.max(0, $f($f($f(x + 0.5) / 2) - 0.5));
let x0 = Math.min((W - 1 | 0), $d(gx));
let x1 = Math.min((W - 1 | 0), (x0 + 1 | 0));
let fx = $f(gx - x0);
let a = wgt[i];
for (let c = 0; (c < nc); c++) {
let s = c2[c];
let v = $f($f($f(1 - fy) * $f($f($f(1 - fx) * s[($i(y0, W) + x0 | 0)]) + $f(fx * s[($i(y0, W) + x1 | 0)]))) + $f(fy * $f($f($f(1 - fx) * s[($i(y1, W) + x0 | 0)]) + $f(fx * s[($i(y1, W) + x1 | 0)]))));
ch[c][i] = $f($f(a * ch[c][i]) + $f($f(1 - a) * v));
}
}
}
}
function ImageOps$close3(m, w, h) {
let d = new Int8Array(m.length);
let e = new Int8Array(m.length);
for (let y = 0; (y < h); y++) {
for (let x = 0; (x < w); x++) {
let v = 0;
for (let dy = (-1); ((dy <= 1) && (v == 0)); dy++) {
let yy = (y + dy | 0);
if (((yy < 0) || (yy >= h))) continue;
for (let dx = (-1); (dx <= 1); dx++) {
let xx = (x + dx | 0);
if ((((xx >= 0) && (xx < w)) && (m[($i(yy, w) + xx | 0)] != 0))) {
v = 1;
break;
}
}
}
d[($i(y, w) + x | 0)] = (v << 24 >> 24);
}
}
for (let y = 0; (y < h); y++) {
for (let x = 0; (x < w); x++) {
let v = 1;
for (let dy = (-1); ((dy <= 1) && (v == 1)); dy++) {
let yy = ImageOps$clampI((y + dy | 0), 0, (h - 1 | 0));
for (let dx = (-1); (dx <= 1); dx++) {
if ((d[($i(yy, w) + ImageOps$clampI((x + dx | 0), 0, (w - 1 | 0)) | 0)] == 0)) {
v = 0;
break;
}
}
}
e[($i(y, w) + x | 0)] = (v << 24 >> 24);
}
}
return e;
}
function ImageOps$removeFingers(px, w, h) {
let d = new Int32Array(3);
let lr = ImageOps$blockAverage(px, w, h, 320, d);
let sheet = new ImageOps$Sheet(lr, d[0], d[1]);
let P = sheet.field(null, 0, 0, null);
if (((P == null) || (ImageOps$fingerMask(lr, d[0], d[1], P) == null))) return false;
lr = ImageOps$blockAverage(px, w, h, 640, d);
let lw = d[0];
let lh = d[1];
let f = d[2];
let n = $i(lw, lh);
let side = $f(Math.min(lw, lh));
sheet = new ImageOps$Sheet(lr, lw, lh);
P = sheet.field(null, 0, 0, null);
let m = ((P == null) ? null : ImageOps$fingerMask(lr, lw, lh, P));
if ((m == null)) return false;
let zone = Math.max(6, $f(0.10000000149011612 * side));
let rd = Math.max(1.5, $f(0.01600000075995922 * side));
let feather = 2.5;
let dist = ImageOps$distance(m, lw, lh);
P = sheet.field(dist, zone, 0, null);
if ((P == null)) P = sheet.field(dist, $f(rd + 1), 0, null);
if ((P == null)) return false;
P = sheet.field(dist, zone, $f($f(2 * rd) + feather), P);
if ((P == null)) return false;
let alpha = new Float32Array(n);
let gain = new Float32Array(n);
let shade = new Float32Array(n);
let seen = new Float32Array(n);
for (let i = 0; (i < n); i++) {
seen[i] = ((dist[i] > rd) ? 1 : 0);
shade[i] = $f(sheet.lum[i] / Math.max(8, $f($f($f(0.30000001192092896 * P[0][i]) + $f(0.5899999737739563 * P[1][i])) + $f(0.10999999940395355 * P[2][i]))));
}
ImageOps$pushPull([shade], seen, lw, lh);
let r = Math.max(2, $r($f(Math.max(lw, lh) / 130)));
ImageOps$morph(shade, lw, lh, r, true);
ImageOps$morph(shade, lw, lh, r, false);
ImageOps$boxBlur(shade, lw, lh, 2);
for (let i = 0; (i < n); i++) {
alpha[i] = ((dist[i] <= rd) ? 1 : ((dist[i] >= $f(rd + feather)) ? 0 : $f($f($f(rd + feather) - dist[i]) / feather)));
let k = ((dist[i] >= zone) ? 0 : Math.min(1, $f(2 * $f(1 - $f(dist[i] / zone)))));
gain[i] = $f(1 + $f(k * $f(Math.min(4, $f(1 / Math.max(0.05000000074505806, Math.min(1, shade[i])))) - 1)));
}
let fill = P;
let ip = new ImageOps$Interp(w, f, lw, lh);
ImageOps$parallel(h, new (class {
constructor()  {
}
run(from, to) {
for (let y = from; (y < to); y++) {
let gy = Math.max(0, Math.min($f(lh - 1), $f($f($f(y + 0.5) / f) - 0.5)));
let y0 = $d(gy);
let y1 = Math.min((lh - 1 | 0), (y0 + 1 | 0));
let o = $i(y, w);
let fy = $f(gy - y0);
for (let x = 0; (x < w); x++) {
let k00 = ($i(y0, lw) + ip.x0[x] | 0);
let k01 = ($i(y0, lw) + ip.x1[x] | 0);
let k10 = ($i(y1, lw) + ip.x0[x] | 0);
let k11 = ($i(y1, lw) + ip.x1[x] | 0);
let fx = ip.fx[x];
let w00 = $f($f(1 - fx) * $f(1 - fy));
let w01 = $f(fx * $f(1 - fy));
let w10 = $f($f(1 - fx) * fy);
let w11 = $f(fx * fy);
let a = $f($f($f($f(w00 * alpha[k00]) + $f(w01 * alpha[k01])) + $f(w10 * alpha[k10])) + $f(w11 * alpha[k11]));
let g = $f($f($f($f(w00 * gain[k00]) + $f(w01 * gain[k01])) + $f(w10 * gain[k10])) + $f(w11 * gain[k11]));
if (((a == 0) && (g < 1.003999948501587))) continue;
let c = px[(o + x | 0)];
let v = (-16777216);
for (let s = 0; (s < 3); s++) {
let sh = (16 - $i(8, s) | 0);
let p = fill[s];
let t = $f($f($f($f(w00 * p[k00]) + $f(w01 * p[k01])) + $f(w10 * p[k10])) + $f(w11 * p[k11]));
v = (v | (ImageOps$clampI($d($f($f($f(a * t) + $f($f($f(1 - a) * g) * ((c >> sh) & 255))) + 0.5)), 0, 255) << sh));
}
px[(o + x | 0)] = v;
}
}
}
})());
return true;
}
function ImageOps$keepBorderBlobs(skin, lw, lh, keep, q) {
let n = $i(lw, lh);
let kept = 0;
let mx = Math.max(1, $r($f(lw * 0.03500000014901161)));
let my = Math.max(1, $r($f(lh * 0.03500000014901161)));
for (let i0 = 0; (i0 < n); i0++) {
if ((skin[i0] != 1)) continue;
let qh = 0;
let qt = 0;
q[qt++] = i0;
skin[i0] = 2;
let minx = lw;
let maxx = (-1);
let miny = lh;
let maxy = (-1);
while ((qh < qt)) {
let p = q[qh++];
let y = (p / lw | 0);
let x = (p - $i(y, lw) | 0);
if ((x < minx)) minx = x;
if ((x > maxx)) maxx = x;
if ((y < miny)) miny = y;
if ((y > maxy)) maxy = y;
for (let dy = (-1); (dy <= 1); dy++) {
let yy = (y + dy | 0);
if (((yy < 0) || (yy >= lh))) continue;
for (let dx = (-1); (dx <= 1); dx++) {
let xx = (x + dx | 0);
if (((xx < 0) || (xx >= lw))) continue;
let j = ($i(yy, lw) + xx | 0);
if ((skin[j] == 1)) {
skin[j] = 2;
q[qt++] = j;
}
}
}
}
let area = qt;
if (((area < Math.max(20, (n / 1200 | 0))) || (area > (n / 10 | 0)))) continue;
let bw = ((maxx - minx | 0) + 1 | 0);
let bh = ((maxy - miny | 0) + 1 | 0);
if ((area < $f($f(0.25 * bw) * bh))) continue;
let depth = 3.4028234663852886E38;
if ((minx <= mx)) depth = Math.min(depth, $f((maxx + 1 | 0) / $f(lw)));
if ((maxx >= ((lw - 1 | 0) - mx | 0))) depth = Math.min(depth, $f((lw - minx | 0) / $f(lw)));
if ((miny <= my)) depth = Math.min(depth, $f((maxy + 1 | 0) / $f(lh)));
if ((maxy >= ((lh - 1 | 0) - my | 0))) depth = Math.min(depth, $f((lh - miny | 0) / $f(lh)));
if ((depth > 0.41999998688697815)) continue;
for (let k = 0; (k < qt); k++) keep[q[k]] = 1;
kept++;
}
return kept;
}
function ImageOps$openMask(m, w, h, r) {
let a = new Int8Array(m.length);
let b = new Int8Array(m.length);
for (let y = 0; (y < h); y++) {
let o = $i(y, w);
let run = 0;
let cnt = new Int32Array((w + 1 | 0));
for (let x = 0; (x < w); x++) cnt[(x + 1 | 0)] = (cnt[x] + ((m[(o + x | 0)] != 0) ? 1 : 0) | 0);
for (let x = 0; (x < w); x++) {
let x0 = Math.max(0, (x - r | 0));
let x1 = Math.min((w - 1 | 0), (x + r | 0));
a[(o + x | 0)] = ((((cnt[(x1 + 1 | 0)] - cnt[x0] | 0) == ((x1 - x0 | 0) + 1 | 0)) ? 1 : 0) << 24 >> 24);
}
}
for (let x = 0; (x < w); x++) {
let cnt = new Int32Array((h + 1 | 0));
for (let y = 0; (y < h); y++) cnt[(y + 1 | 0)] = (cnt[y] + a[($i(y, w) + x | 0)] | 0);
for (let y = 0; (y < h); y++) {
let y0 = Math.max(0, (y - r | 0));
let y1 = Math.min((h - 1 | 0), (y + r | 0));
b[($i(y, w) + x | 0)] = ((((cnt[(y1 + 1 | 0)] - cnt[y0] | 0) == ((y1 - y0 | 0) + 1 | 0)) ? 1 : 0) << 24 >> 24);
}
}
for (let y = 0; (y < h); y++) {
let o = $i(y, w);
let cnt = new Int32Array((w + 1 | 0));
for (let x = 0; (x < w); x++) cnt[(x + 1 | 0)] = (cnt[x] + b[(o + x | 0)] | 0);
for (let x = 0; (x < w); x++) {
let x0 = Math.max(0, (x - r | 0));
let x1 = Math.min((w - 1 | 0), (x + r | 0));
a[(o + x | 0)] = ((((cnt[(x1 + 1 | 0)] - cnt[x0] | 0) > 0) ? 1 : 0) << 24 >> 24);
}
}
let out = new Int8Array(m.length);
for (let x = 0; (x < w); x++) {
let cnt = new Int32Array((h + 1 | 0));
for (let y = 0; (y < h); y++) cnt[(y + 1 | 0)] = (cnt[y] + a[($i(y, w) + x | 0)] | 0);
for (let y = 0; (y < h); y++) {
let y0 = Math.max(0, (y - r | 0));
let y1 = Math.min((h - 1 | 0), (y + r | 0));
let i = ($i(y, w) + x | 0);
out[i] = (((((cnt[(y1 + 1 | 0)] - cnt[y0] | 0) > 0) && (m[i] != 0)) ? 1 : 0) << 24 >> 24);
}
}
return out;
}
function ImageOps$clampI(v, lo, hi) {
return ((v < lo) ? lo : ((v > hi) ? hi : v));
}
function PaperCheck$isPaper$BABABAIIFA(y, u, v, w, h, q) {
if ((q == null)) return false;
if (((u == null) || (v == null))) return true;
let uw = (w / 2 | 0);
let uh = (h / 2 | 0);
return PaperCheck$decide(new (class {
constructor()  {
}
lum(nx, ny) {
let x = Math.min((w - 1 | 0), Math.max(0, $d($f(nx * w))));
let yy = Math.min((h - 1 | 0), Math.max(0, $d($f(ny * h))));
return (y[($i(yy, w) + x | 0)] & 255);
}
chroma(nx, ny) {
let x = Math.min((uw - 1 | 0), Math.max(0, $d($f(nx * uw))));
let yy = Math.min((uh - 1 | 0), Math.max(0, $d($f(ny * uh))));
let i = ($i(yy, uw) + x | 0);
return (Math.abs(((u[i] & 255) - 128 | 0)) + Math.abs(((v[i] & 255) - 128 | 0)) | 0);
}
})(), q);
}
function PaperCheck$isPaper$IAIIFA(px, w, h, q) {
return PaperCheck$decide(new (class {
constructor()  {
}
at(nx, ny) {
let x = Math.min((w - 1 | 0), Math.max(0, $d($f(nx * w))));
let yy = Math.min((h - 1 | 0), Math.max(0, $d($f(ny * h))));
return px[($i(yy, w) + x | 0)];
}
lum(nx, ny) {
let c = this.at(nx, ny);
return ((($i(77, ((c >> 16) & 255)) + $i(150, ((c >> 8) & 255)) | 0) + $i(29, (c & 255)) | 0) >> 8);
}
chroma(nx, ny) {
let c = this.at(nx, ny);
let r = ((c >> 16) & 255);
let g = ((c >> 8) & 255);
let bl = (c & 255);
let uu = ((($i((-43), r) - $i(85, g) | 0) + $i(128, bl) | 0) >> 8);
let vv = ((($i(128, r) - $i(107, g) | 0) - $i(21, bl) | 0) >> 8);
return (Math.abs(uu) + Math.abs(vv) | 0);
}
})(), q);
}
function PaperCheck$decide(p, q) {
let all = new Int32Array(768);
let k = 0;
for (let j = 0; (j < 24); j++) for (let i = 0; (i < 32); i++) all[k++] = p.lum($f($f(i + 0.5) / 32), $f($f(j + 0.5) / 24));
all.sort();
let p90 = all[$d($f(all.length * 0.8999999761581421))];
let n = 18;
let lum = new Int32Array($i(n, n));
let chr = new Int32Array($i(n, n));
k = 0;
for (let j = 0; (j < n); j++) {
let t = $f(0.10000000149011612 + $f($f(0.800000011920929 * j) / (n - 1 | 0)));
for (let i = 0; (i < n); i++) {
let s = $f(0.10000000149011612 + $f($f(0.800000011920929 * i) / (n - 1 | 0)));
let x = $f($f($f(1 - t) * $f($f($f(1 - s) * q[0]) + $f(s * q[2]))) + $f(t * $f($f($f(1 - s) * q[6]) + $f(s * q[4]))));
let y = $f($f($f(1 - t) * $f($f($f(1 - s) * q[1]) + $f(s * q[3]))) + $f(t * $f($f($f(1 - s) * q[7]) + $f(s * q[5]))));
lum[k] = p.lum(x, y);
chr[k] = p.chroma(x, y);
k++;
}
}
let sorted = lum.slice();
sorted.sort();
let median = sorted[(sorted.length / 2 | 0)];
let p75 = sorted[$d($f(sorted.length * 0.75))];
let cs = 0;
let cn = 0;
for (let i = 0; (i < lum.length); i++) if ((lum[i] >= median)) {
cs = (cs + chr[i]);
cn++;
}
let chroma = ((cn == 0) ? 255 : ($t(cs / cn) | 0));
return ((p75 >= Math.max(95, $f(0.7400000095367432 * p90))) && (chroma <= 44));
}
function SheetDetector$sure(s) {
return (((s != null) && (s.score >= 0.6200000047683716)) && (s.sides >= 3));
}
function SheetDetector$find$BABABAII(y, u, v, w, h) {
let m = SheetDetector$map$BABABAII(y, u, v, w, h);
let e = EdgeDetector$detect(y, w, h);
return ((m == null) ? ((e == null) ? null : new SheetDetector$Sheet(e, 0, 0)) : m.pick(m.best(), e));
}
function SheetDetector$find$IAIIBAII(px, w, h, gray, gw, gh) {
let m = SheetDetector$map$IAII(px, w, h);
return m.pick(m.best(), EdgeDetector$detect(gray, gw, gh));
}
function SheetDetector$detect$BABABAII(y, u, v, w, h) {
let m = SheetDetector$map$BABABAII(y, u, v, w, h);
return ((m == null) ? null : m.best());
}
function SheetDetector$map$BABABAII(y, u, v, w, h) {
let gw = (w / 2 | 0);
let gh = (h / 2 | 0);
let n = $i(gw, gh);
if ((((((u == null) || (v == null)) || (u.length < n)) || (v.length < n)) || (y.length < $i(w, h)))) return null;
let lum = new Float32Array(n);
let rb = new Float32Array(n);
for (let j = 0; (j < gh); j++) {
for (let i = 0; (i < gw); i++) {
let k = ($i(j, gw) + i | 0);
let a = ($i($i(2, j), w) + $i(2, i) | 0);
lum[k] = $f(((((y[a] & 255) + (y[(a + 1 | 0)] & 255) | 0) + (y[(a + w | 0)] & 255) | 0) + (y[((a + w | 0) + 1 | 0)] & 255) | 0) * 0.25);
rb[k] = $f($f(1.4019999504089355 * ((v[k] & 255) - 128 | 0)) - $f(1.7719999551773071 * ((u[k] & 255) - 128 | 0)));
}
}
return new SheetDetector$Map(lum, rb, gw, gh);
}
function SheetDetector$detect$IAII(px, w, h) {
return SheetDetector$map$IAII(px, w, h).best();
}
function SheetDetector$map$IAII(px, w, h) {
let n = $i(w, h);
let lum = new Float32Array(n);
let rb = new Float32Array(n);
for (let k = 0; (k < n); k++) {
let c = px[k];
let r = ((c >> 16) & 255);
let g = ((c >> 8) & 255);
let b = (c & 255);
lum[k] = $f($f($f(0.29899999499320984 * r) + $f(0.5870000123977661 * g)) + $f(0.11400000005960464 * b));
rb[k] = $f((r - b | 0));
}
return new SheetDetector$Map(lum, rb, w, h);
}
function SheetDetector$inside(q, x, y) {
let p = false;
let n = false;
for (let i = 0; (i < 4); i++) {
let j = ((i + 1 | 0) % 4 | 0);
let c = $f($f($f(q[$i(2, j)] - q[$i(2, i)]) * $f(y - q[($i(2, i) + 1 | 0)])) - $f($f(q[($i(2, j) + 1 | 0)] - q[($i(2, i) + 1 | 0)]) * $f(x - q[$i(2, i)])));
if ((c > 0)) p = true;
else if ((c < 0)) n = true;
}
return !(p && n);
}
function SheetDetector$quadArea(q) {
let a = 0;
for (let i = 0; (i < 4); i++) {
let j = ((i + 1 | 0) % 4 | 0);
a = $f(a + $f($f(q[$i(2, i)] * q[($i(2, j) + 1 | 0)]) - $f(q[$i(2, j)] * q[($i(2, i) + 1 | 0)])));
}
return $f(Math.abs(a) / 2);
}
function SheetDetector$percentile(v, p) {
let hist = new Int32Array(256);
for (const f of v) hist[Math.max(0, Math.min(255, $d(f)))]++;
let acc = 0;
let want = $d($f(v.length * p));
for (let i = 0; (i < 256); i++) {
acc = (acc + hist[i] | 0);
if ((acc >= want)) return i;
}
return 255;
}
function SheetDetector$smooth(lum, rb, ok, w, h, r, R) {
let W = (w + 1 | 0);
let a = new Float64Array($i(W, (h + 1 | 0)));
let b = new Float64Array(a.length);
let c = new Int32Array(a.length);
for (let y = 0; (y < h); y++) {
let ra = 0;
let rl = 0;
let rc = 0;
for (let x = 0; (x < w); x++) {
let k = ($i(y, w) + x | 0);
let o = (($i((y + 1 | 0), W) + x | 0) + 1 | 0);
if (ok[k]) {
ra = (ra + rb[k]);
rl = (rl + lum[k]);
rc++;
}
a[o] = (a[(o - W | 0)] + ra);
b[o] = (b[(o - W | 0)] + rl);
c[o] = (c[(o - W | 0)] + rc | 0);
}
}
let out = new Float32Array($i(w, h));
for (let y = 0; (y < h); y++) for (let x = 0; (x < w); x++) {
for (let p = 0; (p < 2); p++) {
let s = ((p == 0) ? r : R);
let y0 = $i(Math.max(0, (y - s | 0)), W);
let y1 = $i(Math.min(h, ((y + s | 0) + 1 | 0)), W);
let x0 = Math.max(0, (x - s | 0));
let x1 = Math.min(w, ((x + s | 0) + 1 | 0));
let cnt = (((c[(y1 + x1 | 0)] - c[(y0 + x1 | 0)] | 0) - c[(y1 + x0 | 0)] | 0) + c[(y0 + x0 | 0)] | 0);
if (((cnt == 0) || ((p == 0) && ($i(cnt, 3) < ($i((x1 - x0 | 0), (y1 - y0 | 0)) / W | 0))))) continue;
let sb = (((b[(y1 + x1 | 0)] - b[(y0 + x1 | 0)]) - b[(y1 + x0 | 0)]) + b[(y0 + x0 | 0)]);
out[($i(y, w) + x | 0)] = $f(((((a[(y1 + x1 | 0)] - a[(y0 + x1 | 0)]) - a[(y1 + x0 | 0)]) + a[(y0 + x0 | 0)]) / Math.max(1, sb)));
break;
}
}
return out;
}
function SheetDetector$split(m, ink, w, h) {
let n = $i(w, h);
let t;
let q = new Int32Array(n);
let seen = new Uint8Array(n);
for (let s = 0; (s < n); s++) {
if ((!m[s] || seen[s])) continue;
t = 0;
q[t++] = s;
seen[s] = true;
let edge = false;
for (let i = 0; (i < t); i++) {
let k = q[i];
let x = (k % w | 0);
let y = (k / w | 0);
if (((((x == 0) || (y == 0)) || (x == (w - 1 | 0))) || (y == (h - 1 | 0)))) edge = true;
if ((((x > 0) && m[(k - 1 | 0)]) && !seen[(k - 1 | 0)])) {
seen[(k - 1 | 0)] = true;
q[t++] = (k - 1 | 0);
}
if ((((x < (w - 1 | 0)) && m[(k + 1 | 0)]) && !seen[(k + 1 | 0)])) {
seen[(k + 1 | 0)] = true;
q[t++] = (k + 1 | 0);
}
if ((((y > 0) && m[(k - w | 0)]) && !seen[(k - w | 0)])) {
seen[(k - w | 0)] = true;
q[t++] = (k - w | 0);
}
if ((((y < (h - 1 | 0)) && m[(k + w | 0)]) && !seen[(k + w | 0)])) {
seen[(k + w | 0)] = true;
q[t++] = (k + w | 0);
}
}
if ((t < $f(n * (edge ? 0.004000000189989805 : 0.04500000178813934)))) for (let i = 0; (i < t); i++) {
m[q[i]] = false;
ink[q[i]] = true;
}
}
}
function SheetDetector$mean(v, ok, w, h, r) {
let o = new Float32Array($i(w, h));
for (let y = 0; (y < h); y++) for (let x = 0; (x < w); x++) {
let s = 0;
let c = 0;
for (let j = Math.max(0, (y - r | 0)); (j <= Math.min((h - 1 | 0), (y + r | 0))); j++) for (let i = Math.max(0, (x - r | 0)); (i <= Math.min((w - 1 | 0), (x + r | 0))); i++) if (ok[($i(j, w) + i | 0)]) {
s = $f(s + v[($i(j, w) + i | 0)]);
c++;
}
o[($i(y, w) + x | 0)] = ((c == 0) ? v[($i(y, w) + x | 0)] : $f(s / c));
}
return o;
}
function SheetDetector$grow(m, w, h, r) {
let W = (w + 1 | 0);
let s = new Int32Array($i(W, (h + 1 | 0)));
for (let y = 0; (y < h); y++) for (let x = 0, run = 0; (x < w); x++) {
if (m[($i(y, w) + x | 0)]) run++;
s[(($i((y + 1 | 0), W) + x | 0) + 1 | 0)] = (s[(($i(y, W) + x | 0) + 1 | 0)] + run | 0);
}
for (let y = 0; (y < h); y++) for (let x = 0; (x < w); x++) {
let y0 = $i(Math.max(0, (y - r | 0)), W);
let y1 = $i(Math.min(h, ((y + r | 0) + 1 | 0)), W);
let x0 = Math.max(0, (x - r | 0));
let x1 = Math.min(w, ((x + r | 0) + 1 | 0));
m[($i(y, w) + x | 0)] = ((((s[(y1 + x1 | 0)] - s[(y0 + x1 | 0)] | 0) - s[(y1 + x0 | 0)] | 0) + s[(y0 + x0 | 0)] | 0) > 0);
}
}
function SheetDetector$extreme(in_, out, w, h, r, max) {
let t = new Float32Array(in_.length);
for (let y = 0; (y < h); y++) for (let x = 0; (x < w); x++) {
let m = in_[($i(y, w) + x | 0)];
for (let i = Math.max(0, (x - r | 0)), e = Math.min((w - 1 | 0), (x + r | 0)); (i <= e); i++) {
let f = in_[($i(y, w) + i | 0)];
if ((max ? (f > m) : (f < m))) m = f;
}
t[($i(y, w) + x | 0)] = m;
}
for (let y = 0; (y < h); y++) for (let x = 0; (x < w); x++) {
let m = t[($i(y, w) + x | 0)];
for (let i = Math.max(0, (y - r | 0)), e = Math.min((h - 1 | 0), (y + r | 0)); (i <= e); i++) {
let f = t[($i(i, w) + x | 0)];
if ((max ? (f > m) : (f < m))) m = f;
}
out[($i(y, w) + x | 0)] = m;
}
}
function SheetDetector$median(in_, good, skip, w, h, r, lo, hi) {
let B = 160;
let k = $f(159 / $f(hi - lo));
let bin = new Int32Array($i(w, h));
for (let i = 0; (i < bin.length); i++) bin[i] = (good[i] ? Math.max(0, Math.min(159, $r($f($f(in_[i] - lo) * k)))) : (-1));
let out = new Float32Array($i(w, h));
let hist = new Int32Array(160);
for (let y = 0; (y < h); y++) {
hist.fill(0);
let tot = 0;
let y0 = Math.max(0, (y - r | 0));
let y1 = Math.min((h - 1 | 0), (y + r | 0));
for (let x = 0; (x < Math.min(w, r)); x++) for (let j = y0; (j <= y1); j++) {
let b = bin[($i(j, w) + x | 0)];
if ((b >= 0)) {
hist[b]++;
tot++;
}
}
for (let x = 0; (x < w); x++) {
if (((x + r | 0) < w)) for (let j = y0; (j <= y1); j++) {
let b = bin[(($i(j, w) + x | 0) + r | 0)];
if ((b >= 0)) {
hist[b]++;
tot++;
}
}
if ((((x - r | 0) - 1 | 0) >= 0)) for (let j = y0; (j <= y1); j++) {
let b = bin[((($i(j, w) + x | 0) - r | 0) - 1 | 0)];
if ((b >= 0)) {
hist[b]--;
tot--;
}
}
let o = ($i(y, w) + x | 0);
if (((tot == 0) || skip[o])) {
out[o] = in_[o];
continue;
}
let acc = 0;
let b = 0;
let half = ((tot + 1 | 0) / 2 | 0);
while (((acc = (acc + hist[b] | 0)) < half)) b++;
let f = ((hist[b] == 0) ? 0 : $f((half - (acc - hist[b] | 0) | 0) / $f(hist[b])));
out[o] = $f(lo + $f($f($f(b - 0.5) + f) / k));
}
}
return out;
}
function SheetDetector$clamp(v, lo, hi) {
return ((v < lo) ? lo : ((v > hi) ? hi : v));
}
let EdgeDetector$COS = new Float32Array(90);
let EdgeDetector$SIN = new Float32Array(90);
let EdgeDetector$SPREAD = new Int32Array(8);
{
for (let k = 0; (k < 90); k++) {
let a = ((2 * k) * Math.PI / 180);
EdgeDetector$COS[k] = $f(Math.cos(a));
EdgeDetector$SIN[k] = $f(Math.sin(a));
}
for (let b = 0; (b < 8); b++) EdgeDetector$SPREAD[b] = (((1 << b) | (1 << ((b + 1 | 0) & 7))) | (1 << ((b + 7 | 0) & 7)));
}
let EdgeDetector$SCRATCH = new (class extends ThreadLocal {
constructor()  {
super();
}
initialValue() {
return new EdgeDetector$Scratch();
}
})();
let ImageOps$FILTER_NAMES = ["Originale", "Magia", "Nitido", "Grigio", "B/N"];

export {EdgeDetector$detect, EdgeDetector$order, EdgeDetector$isConvex, EdgeDetector$blur, EdgeDetector$sobel, EdgeDetector$suppress, EdgeDetector$hysteresis, EdgeDetector$dilate, EdgeDetector$buildMask, EdgeDetector$edgeCandidates, EdgeDetector$brightCandidates, EdgeDetector$keep, EdgeDetector$resetRows, EdgeDetector$addRows, EdgeDetector$quadFromRows, EdgeDetector$hull, EdgeDetector$cross, EdgeDetector$simplify, EdgeDetector$angle180, EdgeDetector$houghCandidates, EdgeDetector$dist, EdgeDetector$crossAngle, EdgeDetector$intersect, EdgeDetector$isDuplicate, EdgeDetector$fillsView, EdgeDetector$fallback, EdgeDetector$contentQuad, EdgeDetector$pct, EdgeDetector$finish, EdgeDetector$fitToContent, EdgeDetector$isInk, EdgeDetector$edgeSupport, EdgeDetector$nearBorder, EdgeDetector$borderCandidates, EdgeDetector$meet, EdgeDetector$voteSides, EdgeDetector$searchSide, EdgeDetector$busyIn, EdgeDetector$busyAt, EdgeDetector$strongCross, EdgeDetector$percentile95, EdgeDetector$votes3, EdgeDetector$validateSide, EdgeDetector$refine, EdgeDetector$fitSide, EdgeDetector$tls, EdgeDetector$score, EdgeDetector$virtualSidesArePaper, EdgeDetector$onBorder, EdgeDetector$orientBin, EdgeDetector$area4, EdgeDetector$polyArea, EdgeDetector$maxMove, EdgeDetector$clamp01, ImageOps$clampQ, ImageOps$apply, ImageOps$outputSize, ImageOps$dist, ImageOps$perspectiveAspect, ImageOps$cross3, ImageOps$dot3, ImageOps$parallel, ImageOps$cellSize, ImageOps$blockMaxRGB, ImageOps$blockMaxY, ImageOps$smoothField, ImageOps$maxFilter, ImageOps$fillUnknown, ImageOps$boxBlur, ImageOps$toneLut, ImageOps$luminance, ImageOps$magic, ImageOps$sharp, ImageOps$gray, ImageOps$bw, ImageOps$blockAverage, ImageOps$morph, ImageOps$median3, ImageOps$shadowMap, ImageOps$applyShadowMap, ImageOps$gIdx, ImageOps$deshadow, ImageOps$fingerMask, ImageOps$closeMask, ImageOps$fillHoles, ImageOps$distance, ImageOps$paperTint, ImageOps$pushPull, ImageOps$close3, ImageOps$removeFingers, ImageOps$keepBorderBlobs, ImageOps$openMask, ImageOps$clampI, PaperCheck$isPaper$BABABAIIFA, PaperCheck$isPaper$IAIIFA, PaperCheck$decide, SheetDetector$sure, SheetDetector$find$BABABAII, SheetDetector$find$IAIIBAII, SheetDetector$detect$BABABAII, SheetDetector$map$BABABAII, SheetDetector$detect$IAII, SheetDetector$map$IAII, SheetDetector$inside, SheetDetector$quadArea, SheetDetector$percentile, SheetDetector$smooth, SheetDetector$split, SheetDetector$mean, SheetDetector$grow, SheetDetector$extreme, SheetDetector$median, SheetDetector$clamp};
