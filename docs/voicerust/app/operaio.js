// Trasforma la voce in sottofondo, cosi' la pagina resta reattiva anche con registrazioni lunghe.
importScripts('motore.js');

let avvio = null;

self.onmessage = async (evento) => {
  const { id, campioni, frequenza, effetti, opzioni } = evento.data;
  try {
    if (!avvio) avvio = self.Motore.carica(new URL('motore.wasm', self.location.href).href);
    await avvio;
    const uscita = self.Motore.applica(campioni, frequenza, effetti, opzioni);
    self.postMessage({ id, uscita }, [uscita.buffer]);
  } catch (errore) {
    // Dopo un errore il motore riparte da capo alla prossima richiesta.
    avvio = null;
    self.postMessage({ id, errore: String((errore && errore.message) || errore) });
  }
};
