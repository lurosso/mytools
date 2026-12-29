// PDF scritto a mano: pagine JPEG, dimensioni A4, Lettera o adattate, password con AES a 128 bit (V4/R4, come nell'app Android).
const cod = new TextEncoder();
const PIENO = Uint8Array.from('28BF4E5E4E758A4164004E56FFFA01082E2E00B6D0683E802F0CA9FE6453697A'.match(/../g), (x) => parseInt(x, 16));
const PERMESSI = -4;

export function md5(m) {
  const K = md5.k ??= Array.from({length: 64}, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0), S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const n = ((m.length + 8) >> 6) + 1, b = new Uint8Array(n * 64), v = new DataView(b.buffer);
  b.set(m); b[m.length] = 128; v.setUint32(n * 64 - 8, m.length * 8, true);
  let a = 0x67452301, e = 0xefcdab89 | 0, c = 0x98badcfe | 0, d = 0x10325476;
  for (let o = 0; o < b.length; o += 64) {
    let A = a, B = e, C = c, D = d;
    for (let i = 0; i < 64; i++) {
      const r = i >> 4, F = r === 0 ? (B & C) | (~B & D) : r === 1 ? (D & B) | (~D & C) : r === 2 ? B ^ C ^ D : C ^ (B | ~D), g = (r === 0 ? i : r === 1 ? 5 * i + 1 : r === 2 ? 3 * i + 5 : 7 * i) & 15;
      const x = (A + F + K[i] + v.getInt32(o + g * 4, true)) | 0, s = S[r * 4 + (i & 3)];
      A = D; D = C; C = B; B = (B + ((x << s) | (x >>> (32 - s)))) | 0;
    }
    a = (a + A) | 0; e = (e + B) | 0; c = (c + C) | 0; d = (d + D) | 0;
  }
  const r = new DataView(new ArrayBuffer(16));
  [a, e, c, d].forEach((x, i) => r.setInt32(i * 4, x, true));
  return new Uint8Array(r.buffer);
}

export function rc4(k, m) {
  const s = Uint8Array.from({length: 256}, (_, i) => i), o = new Uint8Array(m.length);
  for (let i = 0, j = 0; i < 256; i++) { j = (j + s[i] + k[i % k.length]) & 255; [s[i], s[j]] = [s[j], s[i]]; }
  for (let n = 0, i = 0, j = 0; n < m.length; n++) { i = (i + 1) & 255; j = (j + s[i]) & 255; [s[i], s[j]] = [s[j], s[i]]; o[n] = m[n] ^ s[(s[i] + s[j]) & 255]; }
  return o;
}

const unisci = (...p) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };
const esa = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
/** Password in Latin-1, come vuole lo standard; riempita a 32 byte. */
const chiave32 = (s) => unisci(Uint8Array.from(s, (c) => c.charCodeAt(0) & 255), PIENO).slice(0, 32);
const passi = (k, m, giri) => { for (let i = 0; i < giri; i++) m = rc4(k.map((x) => x ^ i), m); return m; };

function cifratura(password, id) {
  const u = chiave32(password);
  let k = md5(u);
  for (let i = 0; i < 50; i++) k = md5(k);
  const O = passi(k, u, 20);
  k = md5(unisci(u, O, Uint8Array.of(PERMESSI & 255, 255, 255, 255), id));
  for (let i = 0; i < 50; i++) k = md5(k);
  const U = unisci(passi(k, md5(unisci(PIENO, id)), 20), new Uint8Array(16));
  return {
    k, diz: `<< /Filter /Standard /V 4 /R 4 /Length 128 /CF << /StdCF << /AuthEvent /DocOpen /CFM /AESV2 /Length 16 >> >> /StmF /StdCF /StrF /StdCF /O <${esa(O)}> /U <${esa(U)}> /P ${PERMESSI} >>`,
    async cifra(n, dati) {
      const kk = md5(unisci(k, Uint8Array.of(n & 255, (n >> 8) & 255, (n >> 16) & 255, 0, 0, 0x73, 0x41, 0x6c, 0x54)));
      const iv = crypto.getRandomValues(new Uint8Array(16)), c = await crypto.subtle.importKey('raw', kk, 'AES-CBC', false, ['encrypt']);
      return unisci(iv, new Uint8Array(await crypto.subtle.encrypt({name: 'AES-CBC', iv}, c, dati)));
    },
  };
}

export const FOGLI = [null, [595.28, 841.89], [612, 792]];

/** pagine: [{jpeg: Uint8Array, w, h}]; foglio: 0 adatta, 1 A4, 2 Lettera. Restituisce un Blob. */
export async function creaPdf({titolo, pagine, foglio = 0, password = ''}) {
  const id = crypto.getRandomValues(new Uint8Array(16)), cif = password ? cifratura(password, id) : null;
  const pezzi = [], pos = [];
  let lungo = 0, n = 3; // 1 catalogo, 2 elenco pagine, 3 informazioni
  const metti = (x) => { const b = typeof x === 'string' ? cod.encode(x) : x; pezzi.push(b); lungo += b.length; };
  const inizio = (k) => { pos[k] = lungo; metti(`${k} 0 obj\n`); };
  const flusso = async (k, diz, dati) => { if (cif) dati = await cif.cifra(k, dati); inizio(k); metti(`<< ${diz} /Length ${dati.length} >>\nstream\n`); metti(dati); metti('\nendstream\nendobj\n'); };
  metti('%PDF-1.6\n'); metti(Uint8Array.of(37, 226, 227, 207, 211, 10));
  const figli = [], f = (x) => String(Math.round(x * 100) / 100);
  for (const p of pagine) {
    let [pw, ph] = FOGLI[foglio] || [595.28, 595.28 * p.h / p.w], x = 0, y = 0, w = pw, h = ph;
    if (FOGLI[foglio]) {
      if (p.w > p.h) [pw, ph] = [ph, pw];
      const s = Math.min(pw / p.w, ph / p.h);
      w = p.w * s; h = p.h * s; x = (pw - w) / 2; y = (ph - h) / 2;
    }
    const img = ++n, cont = ++n, pag = ++n;
    await flusso(img, `/Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, p.jpeg);
    await flusso(cont, '', cod.encode(`q\n${f(w)} 0 0 ${f(h)} ${f(x)} ${f(y)} cm\n/Im0 Do\nQ\n`));
    inizio(pag); metti(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pw)} ${f(ph)}] /Resources << /XObject << /Im0 ${img} 0 R >> >> /Contents ${cont} 0 R >>\nendobj\n`);
    figli.push(`${pag} 0 R`);
  }
  const testo = async (s) => { const b = new Uint8Array(2 + s.length * 2); b[0] = 254; b[1] = 255; for (let i = 0; i < s.length; i++) { b[2 + i * 2] = s.charCodeAt(i) >> 8; b[3 + i * 2] = s.charCodeAt(i) & 255; } return `<${esa(cif ? await cif.cifra(3, b) : b)}>`; };
  inizio(1); metti('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  inizio(2); metti(`<< /Type /Pages /Count ${figli.length} /Kids [${figli.join(' ')}] >>\nendobj\n`);
  const t = await testo(titolo), pr = await testo('Foglio');
  inizio(3); metti(`<< /Title ${t} /Producer ${pr} >>\nendobj\n`);
  let enc = '';
  if (cif) { inizio(++n); metti(`${cif.diz}\nendobj\n`); enc = ` /Encrypt ${n} 0 R`; }
  const xref = lungo;
  metti(`xref\n0 ${n + 1}\n0000000000 65535 f \n`);
  for (let i = 1; i <= n; i++) metti(`${String(pos[i]).padStart(10, '0')} 00000 n \n`);
  metti(`trailer\n<< /Size ${n + 1} /Root 1 0 R /Info 3 0 R${enc} /ID [<${esa(id)}> <${esa(id)}>] >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(pezzi, {type: 'application/pdf'});
}
