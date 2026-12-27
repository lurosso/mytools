// Quanta luce ogni lettera manda su ogni punto del muro: sono milioni di conti, perciò li fa un filo a parte e la pagina intanto resta fluida.
/** sorgenti: per ogni lettera i punti accesi del suo tubo, come [x, y, forza, …] in altezze di muro. */
export function campo({ GW, GH, sorgenti, vicino, lontano }) {
  const k = new Float32Array(GW * GH * 4), v2 = vicino * vicino, l2 = lontano * lontano, l1 = .2 * lontano; let max = 0;
  sorgenti.forEach((em, l) => {
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      let s = 0; const a = i / GH, b = j / GH;
      for (let e = 0; e < em.length; e += 3) { const p = em[e] - a, q = em[e + 1] - b, r = p * p + q * q, u = r + v2, z = r + l2; s += em[e + 2] * (vicino / (u * Math.sqrt(u)) + l1 / (z * Math.sqrt(z))); }
      k[(j * GW + i) * 4 + l] = s; if (s > max) max = s;
    }
  });
  const o = new Uint8ClampedArray(k.length); for (let i = 0; i < k.length; i++) o[i] = Math.round(255 * Math.sqrt(Math.sqrt(k[i] / max))); return o;
}
if (typeof WorkerGlobalScope !== 'undefined') self.onmessage = e => { const o = campo(e.data); self.postMessage({ n: e.data.n, o }, [o.buffer]); };
