// Codice QR in SVG: modalità byte, correzione M, versioni 1-10. Basta per gli indirizzi del sito.
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCCHI = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const ESP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) { ESP[i] = ESP[i + 255] = x; LOG[x] = i; x = (x << 1) ^ (x & 128 ? 0x11d : 0); }
const per = (a, b) => (a && b ? ESP[LOG[a] + LOG[b]] : 0);
const grezzi = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r; };

function correzione(dati, n) {
  let g = [1]; for (let i = 0; i < n; i++) { const h = new Array(g.length + 1).fill(0); g.forEach((c, j) => { h[j] ^= c; h[j + 1] ^= per(c, ESP[i]); }); g = h; }
  const r = new Array(n).fill(0); for (const b of dati) { const f = b ^ r.shift(); r.push(0); for (let i = 0; i < n; i++) r[i] ^= per(g[i + 1], f); } return r;
}

export function matrice(testo) {
  const dati = [...new TextEncoder().encode(testo)];
  let v = 1; const cap = k => Math.floor(grezzi(k) / 8) - ECC[k] * BLOCCHI[k];
  while (v <= 10 && dati.length * 8 + 4 + (v > 9 ? 16 : 8) > cap(v) * 8) v++;
  if (v > 10) throw new Error('testo troppo lungo per il QR');
  const bit = []; const metti = (x, n) => { for (let i = n - 1; i >= 0; i--) bit.push((x >> i) & 1); };
  metti(4, 4); metti(dati.length, v > 9 ? 16 : 8); dati.forEach(b => metti(b, 8)); metti(0, Math.min(4, cap(v) * 8 - bit.length)); while (bit.length % 8) bit.push(0);
  const cw = []; for (let i = 0; i < bit.length; i += 8) cw.push(parseInt(bit.slice(i, i + 8).join(''), 2)); for (let p = 0xec; cw.length < cap(v); p ^= 0xfd) cw.push(p);
  const nb = BLOCCHI[v], tot = Math.floor(grezzi(v) / 8), corti = nb - tot % nb, lung = Math.floor(tot / nb), bl = []; let k = 0;
  for (let i = 0; i < nb; i++) { const d = cw.slice(k, k += lung - ECC[v] + (i < corti ? 0 : 1)), e = correzione(d, ECC[v]); if (i < corti) d.push(null); bl.push([...d, ...e]); }
  const seq = []; for (let i = 0; i < bl[0].length; i++) for (const b of bl) if (b[i] !== null) seq.push(b[i]);

  const n = v * 4 + 17, m = Array.from({ length: n }, () => new Array(n).fill(0)), fisso = m.map(r => r.slice());
  const s = (x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = c ? 1 : 0; fisso[y][x] = 1; } };
  for (let i = 0; i < n; i++) { s(6, i, i % 2 === 0); s(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); s(cx + x, cy + y, d !== 2 && d !== 4); }
  if (v > 1) { const q = Math.floor(v / 7) + 2, passo = Math.ceil((v * 4 + 4) / (q * 2 - 2)) * 2, pos = [6]; for (let p = n - 7; pos.length < q; p -= passo) pos.splice(1, 0, p);
    pos.forEach((a, i) => pos.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === q - 1) || (i === q - 1 && j === 0)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) s(a + x, b + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); })); }
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const c = (b >> i) & 1, a = n - 11 + i % 3, d = Math.floor(i / 3); s(a, d, c); s(d, a, c); } }
  const formato = mk => { let r = mk; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537); const b = ((mk << 10) | r) ^ 0x5412, g = i => (b >> i) & 1;
    for (let i = 0; i <= 5; i++) s(8, i, g(i)); s(8, 7, g(6)); s(8, 8, g(7)); s(7, 8, g(8)); for (let i = 9; i < 15; i++) s(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) s(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) s(8, n - 15 + i, g(i)); s(8, n - 8, 1); };
  formato(0);
  let i = 0; for (let d = n - 1; d >= 1; d -= 2) { if (d === 6) d = 5; for (let w = 0; w < n; w++) for (let j = 0; j < 2; j++) { const x = d - j, y = ((d + 1) & 2) === 0 ? n - 1 - w : w; if (!fisso[y][x] && i < seq.length * 8) { m[y][x] = (seq[i >> 3] >> (7 - (i & 7))) & 1; i++; } } }
  const MK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const maschera = f => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fisso[y][x] && f(x, y) === 0) m[y][x] ^= 1; };
  const pena = () => { let p = 0, neri = 0; for (const T of [m, m[0].map((_, x) => m.map(r => r[x]))]) for (const r of T) { let run = 1; for (let x = 1; x <= n; x++) { if (x < n && r[x] === r[x - 1]) run++; else { if (run > 4) p += run - 2; run = 1; } } const t = r.join(''); for (const q of ['10111010000', '00001011101']) for (let k = t.indexOf(q); k >= 0; k = t.indexOf(q, k + 1)) p += 40; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { neri += m[y][x]; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; } return p + Math.floor(Math.abs(neri * 20 - n * n * 10) / (n * n)) * 10; };
  let meglio = 0, min = Infinity; MK.forEach((f, q) => { maschera(f); formato(q); const p = pena(); if (p < min) { min = p; meglio = q; } maschera(f); });
  maschera(MK[meglio]); formato(meglio); return m;
}

export function qrSvg(testo) {
  const m = matrice(testo), n = m.length; let d = '';
  m.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w; } });
  return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="Codice QR" shape-rendering="crispEdges"><path d="${d}" fill="currentColor"/></svg>`;
}
