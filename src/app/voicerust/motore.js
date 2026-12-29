// Collegamento tra la pagina e il motore degli effetti di VoiceRust (WebAssembly).
// Lo stesso file serve alla pagina, all'operaio in sottofondo e alle prove automatiche.
(function (radice) {
  'use strict';

  const TOGLI_RUMORE = 1;
  let modulo = null;   // il motore compilato: si riusa se va fatto ripartire
  let e = null;        // le funzioni del motore in uso

  // `sorgente`: indirizzo di motore.wasm oppure i suoi byte.
  async function carica(sorgente) {
    if (!modulo) {
      let byte = sorgente;
      if (typeof sorgente === 'string') {
        const risposta = await fetch(sorgente);
        if (!risposta.ok) throw new Error('Non riesco a caricare il motore degli effetti.');
        byte = await risposta.arrayBuffer();
      }
      modulo = await WebAssembly.compile(byte);
    }
    e = (await WebAssembly.instantiate(modulo, {})).exports;
  }

  function pronto() {
    return e !== null;
  }

  // Le voci predefinite: [{id, name, icon, effects}], le stesse del programma per Windows.
  function voci() {
    // Prima si chiede l'elenco (la prima volta il motore lo prepara e la memoria puo' spostarsi),
    // poi si guarda la memoria.
    const dove = e.vr_voices();
    const lungo = e.vr_voices_len();
    return JSON.parse(new TextDecoder().decode(new Uint8Array(e.memory.buffer, dove, lungo)));
  }

  // Applica una voce a una registrazione mono. `coda` sono i secondi di silenzio aggiunti in
  // fondo, per lasciar finire echi e riverberi. Restituisce i nuovi campioni.
  function applica(campioni, frequenza, effetti, opzioni) {
    const scelte = opzioni || {};
    const coda = Math.round((scelte.coda || 0) * frequenza);
    const n = campioni.length + coda;
    const testo = new TextEncoder().encode(JSON.stringify(effetti || []));
    const pAudio = e.vr_alloc(n * 4);
    const pTesto = e.vr_alloc(testo.length);
    try {
      // Le viste si creano dopo le due richieste di memoria: una richiesta puo' spostarla.
      const audio = new Float32Array(e.memory.buffer, pAudio, n);
      audio.set(campioni);
      audio.fill(0, campioni.length);
      new Uint8Array(e.memory.buffer, pTesto, testo.length).set(testo);
      const esito = e.vr_render(pAudio, n, frequenza, pTesto, testo.length, scelte.rumore ? TOGLI_RUMORE : 0);
      if (esito !== 0) throw new Error('Questa voce non si può applicare.');
      return new Float32Array(e.memory.buffer, pAudio, n).slice();
    } finally {
      e.vr_free(pAudio, n * 4);
      e.vr_free(pTesto, testo.length);
    }
  }

  radice.Motore = { carica, pronto, voci, applica };
})(typeof self !== 'undefined' ? self : globalThis);
