// VoiceRust per iPhone e browser: registra la voce, la trasforma con il motore degli effetti
// (lo stesso del programma per Windows) e permette di ascoltare, condividere e salvare.
// Niente rete e niente account: tutto resta sul dispositivo.
'use strict';

const $ = (id) => document.getElementById(id);

const MASSIMO_SECONDI = 120;   // durata massima di una registrazione
const CODA_SECONDI = 1.5;      // silenzio aggiunto in fondo per echi e riverberi
const CHIAVE_VOCE = 'voicerust.voce';
const CHIAVE_RUMORE = 'voicerust.rumore';

const stato = {
  voci: [],
  voce: null,            // voce scelta
  originale: null,       // Float32Array mono
  frequenza: 48000,
  risultato: null,       // { blob, nome }
  contesto: null,        // AudioContext
  registrazione: null,   // { registratore, flusso, pezzi, inizio, orologio, analizzatore }
  operaio: null,
  richieste: new Map(),
  numero: 0,
  ultima: 0,             // numero dell'ultima trasformazione chiesta
};

// ---------------------------------------------------------------- Avvisi

let scadenzaMessaggio = 0;
function avvisa(testo) {
  const riquadro = $('messaggio');
  riquadro.textContent = testo;
  riquadro.hidden = false;
  clearTimeout(scadenzaMessaggio);
  scadenzaMessaggio = setTimeout(() => { riquadro.hidden = true; }, 6000);
}

function attesa(testo) {
  $('attesa').hidden = !testo;
  if (testo) $('testo-attesa').textContent = testo;
}

function ricorda(chiave, valore) {
  try { localStorage.setItem(chiave, valore); } catch (e) { /* navigazione privata: pazienza */ }
}

function ricordato(chiave) {
  try { return localStorage.getItem(chiave); } catch (e) { return null; }
}

// ---------------------------------------------------------------- Audio

// Su iPhone l'audio parte solo dopo un tocco: questa funzione va chiamata dentro un tocco.
function contesto() {
  if (!stato.contesto) {
    const Tipo = window.AudioContext || window.webkitAudioContext;
    if (!Tipo) return null;
    try {
      stato.contesto = new Tipo({ sampleRate: 48000 });   // la frequenza del motore
    } catch (e) {
      stato.contesto = new Tipo();
    }
  }
  if (stato.contesto.state === 'suspended') stato.contesto.resume().catch(() => {});
  return stato.contesto;
}

function decodifica(byte) {
  const ctx = contesto();
  if (!ctx) return Promise.reject(new Error('Questo browser non sa leggere i file audio.'));
  // La forma con le due funzioni vale anche per le versioni meno recenti di Safari.
  return new Promise((bene, male) => ctx.decodeAudioData(byte, bene, () => male(new Error('Non riesco a leggere questo audio.'))));
}

// Da un audio a piu' canali a uno solo, al massimo MASSIMO_SECONDI.
function inMono(audio) {
  const quanti = Math.min(audio.length, Math.round(MASSIMO_SECONDI * audio.sampleRate));
  const mono = new Float32Array(quanti);
  for (let c = 0; c < audio.numberOfChannels; c++) {
    const canale = audio.getChannelData(c);
    for (let i = 0; i < quanti; i++) mono[i] += canale[i] / audio.numberOfChannels;
  }
  return { mono, tagliato: audio.length > quanti };
}

// I microfoni dei telefoni registrano spesso a basso volume: si porta il picco a un livello comodo.
function livella(campioni) {
  let picco = 0;
  for (let i = 0; i < campioni.length; i++) picco = Math.max(picco, Math.abs(campioni[i]));
  if (picco > 0.01 && picco < 0.6) {
    const guadagno = Math.min(0.75 / picco, 8);
    for (let i = 0; i < campioni.length; i++) campioni[i] *= guadagno;
  }
  return campioni;
}

// Toglie il silenzio in fondo (la coda aggiunta per gli echi), senza scendere sotto `minimo`.
function senzaCoda(campioni, minimo) {
  let fine = campioni.length;
  while (fine > minimo && Math.abs(campioni[fine - 1]) < 0.0008) fine--;
  return campioni.subarray(0, Math.min(campioni.length, fine + 2400));
}

// File WAV mono a 16 bit: si apre e si condivide ovunque.
function wav(campioni, frequenza) {
  const dati = new DataView(new ArrayBuffer(44 + campioni.length * 2));
  const scrivi = (dove, testo) => { for (let i = 0; i < testo.length; i++) dati.setUint8(dove + i, testo.charCodeAt(i)); };
  scrivi(0, 'RIFF');
  dati.setUint32(4, 36 + campioni.length * 2, true);
  scrivi(8, 'WAVEfmt ');
  dati.setUint32(16, 16, true);
  dati.setUint16(20, 1, true);
  dati.setUint16(22, 1, true);
  dati.setUint32(24, frequenza, true);
  dati.setUint32(28, frequenza * 2, true);
  dati.setUint16(32, 2, true);
  dati.setUint16(34, 16, true);
  scrivi(36, 'data');
  dati.setUint32(40, campioni.length * 2, true);
  for (let i = 0; i < campioni.length; i++) {
    const v = Math.max(-1, Math.min(1, campioni[i]));
    dati.setInt16(44 + i * 2, Math.round(v * 32767), true);
  }
  return new Blob([dati], { type: 'audio/wav' });
}

function suona(lettore, blob) {
  if (lettore.src) URL.revokeObjectURL(lettore.src);
  lettore.src = URL.createObjectURL(blob);
}

function disegnaOnda(campioni) {
  const tela = $('onda');
  const scala = window.devicePixelRatio || 1;
  const larghezza = tela.clientWidth, altezza = tela.clientHeight;
  tela.width = Math.round(larghezza * scala);
  tela.height = Math.round(altezza * scala);
  const g = tela.getContext('2d');
  g.scale(scala, scala);
  g.clearRect(0, 0, larghezza, altezza);
  const barre = Math.max(1, Math.floor(larghezza / 4));
  const passo = campioni.length / barre;
  const sfumatura = g.createLinearGradient(0, 0, larghezza, 0);
  sfumatura.addColorStop(0, '#FF7A3D');
  sfumatura.addColorStop(1, '#FF3D81');
  g.fillStyle = sfumatura;
  for (let b = 0; b < barre; b++) {
    let picco = 0;
    const fine = Math.min(campioni.length, Math.floor((b + 1) * passo));
    for (let i = Math.floor(b * passo); i < fine; i++) picco = Math.max(picco, Math.abs(campioni[i]));
    const h = Math.max(2, Math.sqrt(picco) * (altezza - 10));
    g.fillRect(b * 4 + 1, (altezza - h) / 2, 2.4, h);
  }
}

function minutiSecondi(secondi) {
  const s = Math.floor(secondi);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// ---------------------------------------------------------------- Registrazione

function puoRegistrare() {
  return Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
}

// Safari registra in mp4, gli altri in webm: si prende quello che il browser sa fare.
function formato() {
  const candidati = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
  return candidati.find((f) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(f)) || '';
}

async function iniziaRegistrazione() {
  const ctx = contesto();
  let flusso;
  try {
    flusso = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
  } catch (errore) {
    avvisa(errore && errore.name === 'NotAllowedError'
      ? 'Il microfono non è stato autorizzato. Consentilo nelle impostazioni e riprova.'
      : 'Non riesco ad aprire il microfono.');
    return;
  }
  const tipo = formato();
  const registratore = tipo ? new MediaRecorder(flusso, { mimeType: tipo }) : new MediaRecorder(flusso);
  const r = { registratore, flusso, pezzi: [], inizio: performance.now(), orologio: 0, analizzatore: null, sorgente: null };
  registratore.ondataavailable = (e) => { if (e.data && e.data.size) r.pezzi.push(e.data); };
  registratore.onstop = () => fineRegistrazione(r);
  if (ctx) {
    r.sorgente = ctx.createMediaStreamSource(flusso);
    r.analizzatore = ctx.createAnalyser();
    r.analizzatore.fftSize = 1024;
    r.sorgente.connect(r.analizzatore);
  }
  stato.registrazione = r;
  registratore.start();
  $('zona-registra').classList.add('in-corso');
  $('registra').setAttribute('aria-label', 'Ferma la registrazione');
  $('guida').textContent = 'Sto registrando: tocca per fermare';
  const campioni = new Uint8Array(1024);
  const segui = () => {
    if (stato.registrazione !== r) return;
    const passati = (performance.now() - r.inizio) / 1000;
    $('tempo').textContent = minutiSecondi(passati);
    if (r.analizzatore) {
      r.analizzatore.getByteTimeDomainData(campioni);
      let picco = 0;
      for (let i = 0; i < campioni.length; i++) picco = Math.max(picco, Math.abs(campioni[i] - 128) / 128);
      $('livello').style.width = Math.min(100, Math.sqrt(picco) * 100) + '%';
    }
    if (passati >= MASSIMO_SECONDI) return fermaRegistrazione();
    r.orologio = requestAnimationFrame(segui);
  };
  segui();
}

function fermaRegistrazione() {
  const r = stato.registrazione;
  if (r && r.registratore.state !== 'inactive') r.registratore.stop();
}

async function fineRegistrazione(r) {
  stato.registrazione = null;
  cancelAnimationFrame(r.orologio);
  r.flusso.getTracks().forEach((traccia) => traccia.stop());   // spegne la spia del microfono
  if (r.sorgente) r.sorgente.disconnect();
  $('zona-registra').classList.remove('in-corso');
  $('registra').setAttribute('aria-label', 'Registra la voce');
  $('livello').style.width = '0';
  $('guida').textContent = 'Tocca per registrare di nuovo';
  if (!r.pezzi.length) return avvisa('La registrazione è vuota. Riprova.');
  const blob = new Blob(r.pezzi, { type: r.registratore.mimeType || 'audio/mp4' });
  await apri(blob);
}

// Legge una registrazione o un file scelto e lo fa diventare "la tua voce".
async function apri(blob) {
  attesa('Preparo la registrazione…');
  try {
    const audio = await decodifica(await blob.arrayBuffer());
    const { mono, tagliato } = inMono(audio);
    if (mono.length < audio.sampleRate * 0.2) throw new Error('La registrazione è troppo corta.');
    stato.originale = livella(mono);
    stato.frequenza = audio.sampleRate;
    $('originale').hidden = false;
    $('tempo').textContent = minutiSecondi(mono.length / audio.sampleRate);
    disegnaOnda(stato.originale);
    suona($('audio-originale'), wav(stato.originale, stato.frequenza));
    $('guida-voci').textContent = 'Tocca una voce per sentirla.';
    if (tagliato) avvisa('Audio lungo: ho tenuto i primi ' + MASSIMO_SECONDI / 60 + ' minuti.');
    attesa('');
    if (stato.voce) await trasforma();
  } catch (errore) {
    attesa('');
    avvisa((errore && errore.message) || 'Non riesco a leggere questo audio.');
  }
}

// ---------------------------------------------------------------- Voci e trasformazione

function mostraVoci() {
  const griglia = $('voci');
  griglia.textContent = '';
  for (const voce of stato.voci) {
    const bottone = document.createElement('button');
    bottone.type = 'button';
    bottone.className = 'voce';
    bottone.dataset.id = voce.id;
    bottone.setAttribute('aria-pressed', 'false');
    const faccina = document.createElement('span');
    faccina.className = 'faccina';
    faccina.setAttribute('aria-hidden', 'true');
    faccina.textContent = voce.icon;
    const nome = document.createElement('span');
    nome.className = 'nome';
    nome.textContent = voce.name;
    bottone.append(faccina, nome);
    bottone.addEventListener('click', () => scegliVoce(voce, true));
    griglia.append(bottone);
  }
}

function filtraVoci() {
  const cerca = $('cerca').value.trim().toLowerCase();
  let visibili = 0;
  for (const bottone of $('voci').children) {
    const voce = stato.voci.find((v) => v.id === bottone.dataset.id);
    const mostra = !cerca || voce.name.toLowerCase().includes(cerca);
    bottone.hidden = !mostra;
    if (mostra) visibili++;
  }
  $('nessuna-voce').hidden = visibili > 0;
}

function scegliVoce(voce, daTocco) {
  stato.voce = voce;
  ricorda(CHIAVE_VOCE, voce.id);
  for (const bottone of $('voci').children) {
    const scelta = bottone.dataset.id === voce.id;
    bottone.classList.toggle('scelta', scelta);
    bottone.setAttribute('aria-pressed', String(scelta));
  }
  if (daTocco) {
    contesto();
    if (stato.originale) trasforma();
  }
}

// Fa lavorare il motore in sottofondo; se il browser non lo permette, lavora la pagina.
function applicaVoce(campioni, frequenza, effetti, opzioni) {
  if (stato.operaio === null) {
    try {
      stato.operaio = new Worker('operaio.js');
      stato.operaio.onmessage = (evento) => {
        const richiesta = stato.richieste.get(evento.data.id);
        if (!richiesta) return;
        stato.richieste.delete(evento.data.id);
        if (evento.data.errore) richiesta.male(new Error(evento.data.errore));
        else richiesta.bene(evento.data.uscita);
      };
      stato.operaio.onerror = () => {
        for (const richiesta of stato.richieste.values()) richiesta.male(new Error('Il motore degli effetti si è fermato.'));
        stato.richieste.clear();
        stato.operaio.terminate();
        stato.operaio = false;   // da qui in poi lavora la pagina
      };
    } catch (e) {
      stato.operaio = false;
    }
  }
  if (!stato.operaio) {
    return new Promise((bene) => setTimeout(bene, 30)).then(() => Motore.applica(campioni, frequenza, effetti, opzioni));
  }
  return new Promise((bene, male) => {
    const id = ++stato.numero;
    stato.richieste.set(id, { bene, male });
    stato.operaio.postMessage({ id, campioni, frequenza, effetti, opzioni });
  });
}

async function trasforma() {
  const voce = stato.voce;
  if (!voce || !stato.originale) return;
  const giro = ++stato.ultima;
  attesa('Trasformo la voce…');
  try {
    const opzioni = { rumore: $('rumore').checked, coda: CODA_SECONDI };
    let uscita;
    try {
      uscita = await applicaVoce(stato.originale, stato.frequenza, voce.effects, opzioni);
    } catch (errore) {
      if (stato.operaio !== false) throw errore;
      // L'operaio si e' fermato: si riprova una volta nella pagina.
      uscita = await applicaVoce(stato.originale, stato.frequenza, voce.effects, opzioni);
    }
    if (giro !== stato.ultima) return;   // nel frattempo e' stata scelta un'altra voce
    const pulita = senzaCoda(uscita, stato.originale.length);
    const blob = wav(pulita, stato.frequenza);
    stato.risultato = { blob, nome: 'VoiceRust ' + voce.name + '.wav' };
    $('scheda-risultato').hidden = false;
    $('nome-risultato').textContent = voce.icon + ' ' + voce.name + ' · ' + minutiSecondi(pulita.length / stato.frequenza);
    const lettore = $('audio-risultato');
    suona(lettore, blob);
    attesa('');
    // Se il browser non lascia partire l'audio da solo, basta toccare il tasto di riproduzione.
    lettore.play().catch(() => {});
  } catch (errore) {
    if (giro !== stato.ultima) return;
    attesa('');
    avvisa((errore && errore.message) || 'Non sono riuscito a trasformare la voce.');
  }
}

// ---------------------------------------------------------------- Condividere e salvare

function fileRisultato() {
  return new File([stato.risultato.blob], stato.risultato.nome, { type: 'audio/wav' });
}

function puoCondividere() {
  if (window.guscio) return true;
  if (!navigator.share || !navigator.canShare) return false;
  try {
    return navigator.canShare({ files: [new File([new Blob(['x'])], 'prova.wav', { type: 'audio/wav' })] });
  } catch (e) {
    return false;
  }
}

async function condividi() {
  if (!stato.risultato) return;
  try {
    if (window.guscio) {
      await window.guscio.condividi({ file: [{ nome: stato.risultato.nome, dati: stato.risultato.blob }] });
    } else {
      await navigator.share({ files: [fileRisultato()], title: 'VoiceRust' });
    }
  } catch (errore) {
    // Chiudere il foglio di condivisione non e' un errore.
    if (errore && (errore.name === 'AbortError' || errore.codice === 'annullato')) return;
    avvisa((window.guscio && errore && errore.message) || 'Condivisione non riuscita.');
  }
}

async function salva() {
  if (!stato.risultato) return;
  if (window.guscio) {
    try {
      await window.guscio.salva({ nome: stato.risultato.nome, dati: stato.risultato.blob });
    } catch (errore) {
      if (!errore || errore.codice !== 'annullato') avvisa((errore && errore.message) || 'Salvataggio non riuscito.');
    }
    return;
  }
  const collegamento = document.createElement('a');
  collegamento.href = URL.createObjectURL(stato.risultato.blob);
  collegamento.download = stato.risultato.nome;
  document.body.append(collegamento);
  collegamento.click();
  collegamento.remove();
  setTimeout(() => URL.revokeObjectURL(collegamento.href), 60000);
}

// ---------------------------------------------------------------- Avvio

function suIphone() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function comeApp() {
  return Boolean(window.guscio) || navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
}

async function avvia() {
  // Cio' che il browser non sa fare si dice a parole, senza pulsanti che non fanno niente.
  if (!puoRegistrare()) {
    $('zona-registra').hidden = true;
    $('niente-microfono').hidden = false;
  }
  if (!puoCondividere()) {
    $('condividi').hidden = true;
    $('niente-condivisione').hidden = false;
  }
  $('home').hidden = !(suIphone() && !comeApp());
  $('rumore').checked = ricordato(CHIAVE_RUMORE) === '1';

  $('registra').addEventListener('click', () => (stato.registrazione ? fermaRegistrazione() : iniziaRegistrazione()));
  $('file').addEventListener('change', (evento) => {
    const scelto = evento.target.files && evento.target.files[0];
    evento.target.value = '';
    if (scelto) {
      contesto();
      apri(scelto);
    }
  });
  $('cerca').addEventListener('input', filtraVoci);
  $('rumore').addEventListener('change', () => {
    ricorda(CHIAVE_RUMORE, $('rumore').checked ? '1' : '0');
    if (stato.originale && stato.voce) trasforma();
  });
  $('condividi').addEventListener('click', condividi);
  $('salva').addEventListener('click', salva);
  window.addEventListener('resize', () => { if (stato.originale) disegnaOnda(stato.originale); });

  try {
    await Motore.carica('motore.wasm');
    stato.voci = Motore.voci();
    mostraVoci();
    const ricordata = stato.voci.find((v) => v.id === ricordato(CHIAVE_VOCE));
    if (ricordata) scegliVoce(ricordata, false);
  } catch (errore) {
    avvisa('Non riesco ad avviare il motore degli effetti. Ricarica la pagina.');
  }

  // Senza rete l'app aggiunta alla Home parte grazie a questa copia sul telefono (nell'.ipa non serve).
  if ('serviceWorker' in navigator && !window.guscio) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
else avvia();
