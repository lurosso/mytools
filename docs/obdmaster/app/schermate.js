// Le schermate: stessi testi e stesse regole della versione Android, più la spiegazione dei codici che funziona anche in Safari.
import {archivio} from './archivio.js';
import {cercaBle, sembraObd} from './collegamenti.js';
import {ACCESS, CODING, Dtc, Errore, FAMILY, Labels, NoReply, Nrc, ascii, daEsa, esa, it, numero, pausa, u16, u8, uguali} from './motore.js';
import {codici, sessione as s} from './sessione.js';
import {Bottone, Foglio, Grafico, Griglia, Gruppo, Pianta, Schermata, Segmenti, Slitta, avviso, campo, condividi, conta, copia, el, nav, vibra} from './vista.js';

export const VERSIONE = '1.0.2';
/** L'app installata (file .ipa) sa parlare con gli adattatori; la stessa pagina aperta in Safari no. */
const APP = !!window.guscio;
const MAI_PROVATA = "Questa versione per iPhone non è ancora stata provata su un iPhone vero, e l'app non è mai stata usata su un'auto vera: finora solo su auto simulate.";
const ANNULLA = ['Annulla', 'piano'];

/** Tiene acceso lo schermo finché c'è almeno un motivo. */
const motivi = new Set();
export function veglia(motivo, si) {
  const prima = motivi.size > 0;
  if (si) motivi.add(motivo); else motivi.delete(motivo);
  if (motivi.size > 0 !== prima) window.guscio?.sveglio(!prima).catch(() => {});
}
const riprova = (lavoro) => async () => { try { await lavoro(); } catch (e) { avviso(e.message); } };

// ---- codici di guasto

/** Righe dei codici letti dall'auto, uguali in tutta l'app. */
function guasti(g, lista, auto) {
  for (const d of lista) {
    const tipo = Dtc.typeText(d.type);
    g.riga({icona: 'WARN', tinta: d.active ? 'red' : 'amber', forte: true, titolo: d.code, sotto: `${d.text ?? ''}${tipo ? ': ' + tipo : ''}\n${d.state}`, freccia: true, tocca: () => dettaglio(d, auto, d.state)});
  }
}

const AREE = {P: 'motore e trasmissione', C: 'telaio: freni, sospensioni, sterzo', B: 'carrozzeria: comfort, luci, airbag', U: 'rete tra le centraline'};
/** Terza cifra dei codici P0, secondo la stessa numerazione. */
const PARTI = {0: 'miscela e aria', 1: 'miscela e aria', 2: 'iniettori, carburante e sovralimentazione', 3: 'accensione e mancate accensioni', 4: 'controllo delle emissioni', 5: 'velocità, minimo e ingressi ausiliari', 6: 'centralina e sue uscite', 7: 'cambio', 8: 'cambio', 9: 'cambio', A: 'trazione ibrida o elettrica', B: 'trazione ibrida o elettrica', C: 'trazione ibrida o elettrica'};
/** Chi ha stabilito il significato del codice, secondo la numerazione SAE J2012. */
const standard = (c) => c[1] === '0' || c[0] === 'P' && (c[1] === '2' || c[1] === '3' && c[2] >= '4') || c[0] === 'U' && c[1] === '3';

function dettaglio(d, auto, stato) {
  const h = new Foglio(d.full), tipo = Dtc.typeText(d.type), sae = /^[PCBU]/.test(d.code);
  h.testo(d.text);
  if (tipo) h.testo(`Tipo di guasto: ${tipo}.`);
  if (stato) h.testo(`Stato: ${stato.toLowerCase()}.`);
  if (sae) {
    const parte = d.code.startsWith('P0') ? PARTI[d.code[2]] : null;
    h.suggerimento(`Riguarda ${AREE[d.code[0]]}${parte ? ', in particolare ' + parte : ''}. ${standard(d.code) ? 'È un codice standard: vuol dire la stessa cosa su tutte le marche.' : 'È un codice del costruttore: il significato esatto cambia da marca a marca.'}`);
  } else h.suggerimento('È un codice numerico del gruppo Volkswagen, usato dalle centraline più vecchie.');
  const q = d.code + (auto && auto !== 'La tua auto' ? ' ' + auto : '');
  h.bottone('Cerca sul web', 'primario', () => window.open('https://www.google.com/search?q=' + encodeURIComponent(q), '_blank', 'noopener'));
  h.bottone('Copia il codice', 'piano', () => copia(`${d.full} ${d.text}`));
  h.mostra();
}

/** Riconosce i codici in un testo qualsiasi, raggruppati sotto la riga della centralina quando è un nostro rapporto. */
export async function riconosci(testo) {
  const tabella = await codici(), gruppi = [], visti = new Set();
  let nome = '', ora = null;
  for (const riga of testo.split(/\r?\n/)) {
    const qui = [];
    for (const m of riga.matchAll(/(^|[^A-Z0-9])([PCBU][0-3][0-9A-F]{3})(?:[ :-]([0-9][0-9A-F]|[A-F][0-9])(?![0-9A-Z]))?(?![0-9A-Z])/gi)) qui.push(new Dtc(m[2].toUpperCase(), m[3] ? parseInt(m[3], 16) : -1, -1, 0));
    for (const m of riga.matchAll(/(^|[^A-Z0-9])(\d{5})(?![A-Z0-9])/gi)) if (tabella.includes(`\nVW:${m[2]}|`)) qui.push(new Dtc(m[2], -1, -1, 0));
    if (!qui.length) {
      // Una riga vuota chiude l'intestazione; una riga senza rientro è il nome della centralina.
      if (!riga.trim()) nome = ''; else if (/^\S/.test(riga)) nome = riga.trim(); else continue;
      ora = null;
      continue;
    }
    if (!ora) gruppi.push(ora = {nome: /^\s/.test(riga) ? nome : '', lista: []});
    for (const d of qui) if (!visti.has(ora.nome + d.full)) { visti.add(ora.nome + d.full); ora.lista.push(d); }
  }
  for (const g of gruppi) Dtc.describe(g.lista, tabella, true);
  return gruppi.filter((g) => g.lista.length);
}

export class Codici extends Schermata {
  constructor() {
    super('Codici di errore');
    const p = this.p;
    p.capo('Scrivi un codice, oppure incolla o apri un rapporto salvato: riconosco tutti i codici che contiene. Funziona anche senza internet.');
    const [l, c] = campo({nome: 'Codice o testo del rapporto', esempio: 'Per esempio P0299', esa: true, righe: 2});
    p.corpo.append(l, this.c = c);
    const file = el('input', {type: 'file', accept: '.txt,text/plain', hidden: true, onchange: async () => {
      const f = file.files[0];
      file.value = '';
      if (!f) return;
      if (f.size > 1e6) { avviso('È troppo grande per essere un rapporto'); return; }
      c.value = await f.text();
      this.leggi();
    }});
    p.corpo.append(file);
    p.bottone('Apri un file di testo', 'tenue', () => file.click());
    this.fuori = p.aggiungi(el('div', {'aria-live': 'polite'}));
    c.addEventListener('input', () => { clearTimeout(this.t); this.t = setTimeout(() => this.leggi(), 250); });
    this.leggi();
  }
  async leggi() {
    const testo = this.c.value, giro = this.giro = {}, gruppi = await riconosci(testo);
    if (giro !== this.giro) return;
    this.fuori.replaceChildren();
    const nota = (t) => this.fuori.append(el('p', {class: 'nota', style: 'margin-top:12px', testo: t}));
    if (!gruppi.length) {
      nota(testo.trim() ? 'Qui non riconosco nessun codice. Un codice ha una lettera fra P, C, B e U seguita da quattro cifre, per esempio P0299.'
        : 'P è il motore, C il telaio, B la carrozzeria, U la rete tra le centraline. Le due cifre in più, come in P0299 00, dicono il tipo di guasto.');
      return;
    }
    for (const {nome, lista} of gruppi) {
      if (nome) this.fuori.append(el('h2', {testo: nome}));
      const g = new Gruppo();
      for (const d of lista) {
        const tipo = Dtc.typeText(d.type);
        g.riga({icona: 'WARN', tinta: 'amber', forte: true, titolo: d.full, sotto: d.text + (tipo ? ': ' + tipo : ''), freccia: true, tocca: () => dettaglio(d, this.auto(testo))});
      }
      this.fuori.append(g.e);
    }
    nota('Il testo dice cosa ha visto la centralina, non quale pezzo cambiare: la causa va sempre cercata.');
    this.fuori.append(new Bottone('Salva in Cronologia', 'piano', () => this.salva(testo, gruppi)).e);
  }
  auto(testo) { return /^OBD Master\r?\n(.+)/.exec(testo)?.[1].trim() ?? ''; }
  async salva(testo, gruppi) {
    const righe = (l) => l.map((d) => `${d.full} · ${d.text}`), con = gruppi.filter((g) => g.nome), senza = gruppi.filter((g) => !g.nome).flatMap((g) => righe(g.lista));
    try {
      await archivio.aggiungi({kind: 'scan', time: Date.now(), vin: /Telaio: (\w{17})/.exec(testo)?.[1] ?? '', car: this.auto(testo) || 'Codici inseriti a mano', demo: false, aperto: true,
        units: con.map((g) => ({code: '', name: g.nome, part: '', software: '', faults: righe(g.lista)})), standard: senza, count: con.reduce((n, g) => n + g.lista.length, 0)});
      avviso('Salvato in Cronologia');
    } catch { avviso('Non riesco a salvare su questo dispositivo'); }
  }
}

// ---- auto

const DIMOSTRATIVE = [['Golf 7 del 2017', 'Si legge e si modifica'], ['Golf 8 del 2021', 'Protetta dal costruttore: rifiuta le modifiche'], ['Golf 5 del 2006', 'Centraline più vecchie, adattatore economico']];
const dimostra = (i) => { nav.scegli(0); s.dimostra(i); };
function dimostrative(p) {
  const g = p.gruppo();
  DIMOSTRATIVE.forEach(([titolo, sotto], i) => g.riga({icona: 'CAR', titolo, sotto, freccia: true, tocca: () => dimostra(i)}));
  return g;
}
/** Safari su iPhone, non ancora aggiunta alla schermata Home. */
const DA_AGGIUNGERE = !APP && navigator.standalone === false;

export class Casa extends Schermata {
  constructor() {
    super('OBD Master', true);
    const p = this.p;
    p.azione('SLIDERS', 'Impostazioni', () => nav.vai(new Impostazioni()));
    this.riga = p.capo('');
    this.pianta = p.aggiungi(new Pianta());
    this.stato = p.testa('');
    this.stato.style.marginTop = '8px';
    this.dettaglio = p.nota('');
    this.primo = p.bottone('', 'primario', () => this.agisci());
    this.altro = p.bottone('Scegli un altro adattatore', 'piano', () => nav.vai(new Collega()));

    this.senza = p.aggiungi(el('div'));
    const q = {aggiungi: (x) => { this.senza.append(x.e ?? x); return x; }, gruppo: () => q.aggiungi(new Gruppo())};
    if (APP) {
      const g = q.gruppo();
      g.riga({icona: 'PLAY', titolo: 'Auto dimostrativa', sotto: "Prova l'app senza essere in auto", freccia: true, tocca: () => dimostra(0)});
      g.riga({icona: 'SEARCH', titolo: 'Codici di errore', sotto: 'Cosa vuol dire un codice, anche senza auto', freccia: true, tocca: () => nav.vai(new Codici())});
    } else {
      q.aggiungi(el('h2', {testo: 'Auto dimostrative'}));
      q.aggiungi(el('p', {class: 'nota', testo: "Auto simulate per vedere come funziona l'app: nessun dato è reale."}));
      dimostrative(q);
      q.gruppo().riga({icona: 'PLUG', titolo: 'Collegare la tua auto', sotto: 'Cosa serve e quali adattatori funzionano', freccia: true, tocca: () => nav.vai(new Collegare())});
    }
    if (DA_AGGIUNGERE) q.aggiungi(el('p', {class: 'nota', testo: 'Per averla come app: tocca Condividi, poi «Aggiungi alla schermata Home». Funzionerà anche senza internet.'}));
    q.aggiungi(el('p', {class: 'nota', testo: MAI_PROVATA}));

    this.info = p.gruppo();
    this.errori = this.info.riga({icona: 'WARN', titolo: 'Errori', freccia: true, tocca: () => nav.scegli(1)});
    this.puoi = this.info.riga({icona: 'LOCK', titolo: 'Cosa puoi fare', freccia: true, tocca: () => nav.vai(new CosaPuoiFare())});
    this.batteria = this.info.riga({icona: 'BOLT', titolo: 'Batteria'});
    this.adattatore = this.info.riga({icona: 'PLUG', titolo: 'Adattatore', freccia: true, tocca: () => nav.vai(new Adattatore())});
    this.piu = p.gruppo();
    this.piu.riga({icona: 'LEAF', titolo: 'Controllo emissioni', sotto: 'Spia motore e prove sulle emissioni', freccia: true, tocca: () => nav.vai(new Emissioni())});
    this.piu.riga({icona: 'CAR', titolo: "Scheda dell'auto", freccia: true, tocca: () => nav.vai(new SchedaAuto())});
    this.piu.riga({icona: 'SEARCH', titolo: 'Codici di errore', sotto: 'Cosa vuol dire un codice qualsiasi', freccia: true, tocca: () => nav.vai(new Codici())});
    this.cambia();
  }
  agisci() {
    if (s.stato === 'COLLEGO') s.scollega();
    else if (s.scansiona) s.ferma = true;
    else if (s.accesa) s.scansiona_(false);
    else if (!APP) nav.vai(new Codici());
    else if (s.ultimoNome) s.ricollega();
    else nav.vai(new Collega());
  }
  scrive(stato, dettaglio, primo, tipo = 'primario') {
    this.stato.textContent = stato;
    this.dettaglio.textContent = dettaglio;
    this.primo.testo(primo).tipo(tipo);
  }
  cambia() {
    const p = this.p, on = s.accesa, attesa = s.stato === 'COLLEGO', ultimo = APP ? s.ultimoNome : null;
    this.info.mostra(on);
    this.piu.mostra(on);
    this.riga.hidden = !on;
    this.senza.hidden = on || attesa;
    this.altro.mostra(!on && !attesa && !!ultimo);
    if (!on) {
      p.nome('OBD Master');
      this.pianta.imposta(null, attesa, s.avanzamento);
      if (attesa) this.scrive(s.passo || 'Collegamento', s.demo ? 'Auto dimostrativa: nessun dato è reale.' : "Tieni acceso il quadro, resta vicino all'auto e non uscire dall'app.", 'Annulla', 'tenue');
      else if (APP) this.scrive('Nessuna auto collegata', "Inserisci l'adattatore nella presa OBD, accendi il quadro e collegati.", ultimo ? 'Collega ' + ultimo : 'Collega adattatore');
      else this.scrive('Capire un codice di errore', "Scrivi un codice o apri un rapporto salvato e ti dico cosa vuol dire. Safari non può parlare con l'adattatore OBD: per leggere la tua auto serve l'app installata.", 'Spiega un codice');
      return;
    }
    const c = s.auto, n = c.modules.length;
    p.nome(c.vin.model || c.vin.title);
    this.riga.textContent = s.demo ? 'Auto dimostrativa · dati non reali' : (c.vin.model ? c.vin.maker : '') + (c.vin.year ? ' · ' + c.vin.year : '') || FAMILY[c.family];
    this.pianta.imposta(c.modules, s.scansiona, s.avanzamento);
    const male = c.modules.filter((m) => m.faults.length).length, presenti = c.modules.reduce((k, m) => k + m.activeFaults, 0), quanti = n ? c.modules.reduce((k, m) => k + m.faults.length, 0) : c.faults.length;
    if (s.scansiona) this.scrive(s.passo, n ? conta(n, 'centralina trovata', 'centraline trovate') : 'Cerco le centraline', 'Interrompi', 'tenue');
    else {
      const fai = c.scanned ? 'Ripeti la scansione' : 'Scansiona tutte le centraline';
      if (!c.scanned) this.scrive('Auto collegata', 'La scansione legge gli errori di ogni centralina. Non modifica nulla.', fai);
      else if (!quanti) this.scrive('Nessun errore', n ? `Ho controllato ${conta(n, 'centralina.', 'centraline.')}` : 'Diagnosi standard completata.', fai);
      else this.scrive(conta(quanti, 'errore', 'errori') + (male ? ' in ' + conta(male, 'centralina', 'centraline') : ''),
        !n ? 'Dalla diagnosi standard del motore.' : !presenti ? 'Nessuno è presente adesso: sono solo memorizzati.' : `${conta(presenti, 'è presente adesso', 'sono presenti adesso')}, gli altri sono memorizzati.`, fai);
    }
    const noti = c.scanned || quanti > 0;
    this.errori.valore(!noti ? 'Da leggere' : !quanti ? 'Nessuno' : String(quanti), !noti ? '' : !quanti ? 'green' : presenti ? 'red' : 'amber');
    this.batteria.valore(Number.isNaN(c.volts) ? 'Non misurata' : it(c.volts, 1) + ' V', c.volts < 12 ? 'amber' : '');
    this.adattatore.valore(s.demo ? 'Simulato' : s.ultimoNome);
    this.puoi.valore(...riassunto());
  }
  mostra() { this.cambia(); }
}

/** Cosa serve per leggere un'auto vera, e a che punto è l'app. */
export class Collegare extends Schermata {
  constructor() {
    super('Collegare la tua auto');
    const p = this.p;
    if (!APP) p.capo("Da Safari non si può: il browser dell'iPhone non dà accesso né al Bluetooth né alle reti degli adattatori OBD. Serve la stessa app installata dal file .ipa.");
    p.testa('Quali adattatori funzionano');
    const g = p.gruppo();
    g.riga({icona: 'CHECK', tinta: 'green', titolo: 'Bluetooth Low Energy', sotto: 'Detti anche BLE o Bluetooth 4.0, di solito venduti come compatibili con iPhone'});
    g.riga({icona: 'CHECK', tinta: 'green', titolo: 'Wi-Fi', sotto: "L'iPhone si collega alla rete creata dall'adattatore"});
    g.riga({icona: 'CROSS', tinta: 'amber', titolo: 'Bluetooth classico', sotto: "I più comuni ed economici: l'iPhone non permette alle app di usarli"});
    p.nota("Vanno bene i chip ELM327 e compatibili. I cloni più economici spesso leggono ma non riescono a scrivere: l'app lo verifica e te lo dice.");
    p.testa('A che punto è');
    p.nota(MAI_PROVATA + ' Comincia dalla sola lettura.');
  }
}

/** Scelta dell'adattatore: Bluetooth LE, Wi-Fi o auto simulate. Esiste solo nell'app installata. */
export class Collega extends Schermata {
  constructor() {
    super('Adattatore');
    const p = this.p;
    p.capo('Inseriscilo nella presa OBD, di solito sotto il volante, e accendi il quadro.');
    p.aggiungi(new Segmenti(['Bluetooth', 'Wi-Fi'], 0, (i) => { this.bt.hidden = i !== 0; this.rete.hidden = i !== 1; }));
    this.bt = p.aggiungi(el('div'));
    this.stato = el('p', {class: 'nota', testo: 'Funzionano gli adattatori Bluetooth Low Energy (BLE). Quelli Bluetooth classici sull\'iPhone non si possono usare, quindi qui non compaiono.'});
    this.cerca = new Bottone('Cerca adattatori', 'primario', () => this.trova());
    this.trovati = el('div', {'aria-live': 'polite'});
    this.bt.append(this.stato, this.cerca.e, this.trovati);

    this.rete = p.aggiungi(el('div', {hidden: true}));
    const [lh, host] = campo({nome: "Indirizzo dell'adattatore", valore: archivio.testo('wifi.host', '192.168.0.10'), numero: 'decimal'});
    const [lp, porta] = campo({nome: 'Porta', valore: archivio.testo('wifi.porta', '35000'), numero: 'numeric'});
    this.rete.append(el('p', {class: 'nota', testo: "Prima collega l'iPhone alla rete dell'adattatore, spesso chiamata WiFi_OBDII, da Impostazioni. È normale che non abbia internet."}), lh, host, lp, porta,
      new Bottone('Collega', 'primario', () => {
        const h = host.value.trim(), n = /^\d{1,5}$/.test(porta.value.trim()) ? +porta.value : 0;
        if (!h || n < 1 || n > 65535) { avviso('Controlla indirizzo e porta'); return; }
        archivio.metti('wifi.host', h);
        archivio.metti('wifi.porta', n);
        nav.scegli(0);
        s.wifi(h, n);
      }).e);

    p.testa('Senza auto');
    p.nota("Auto simulate per provare l'app. Mostrano anche i casi in cui si può solo leggere.");
    dimostrative(p);
  }
  async trova() {
    this.cerca.occupato(true);
    this.stato.textContent = 'Cerco qui vicino…';
    let lista = [], errore = null;
    try { lista = await cercaBle(6); } catch (e) { errore = e; }
    this.cerca.occupato(false).testo('Cerca di nuovo').tipo(lista.length ? 'tenue' : 'primario');
    this.trovati.replaceChildren();
    this.stato.textContent = errore ? errore.message : lista.length ? 'Tocca il tuo adattatore.' : "Nessun dispositivo. Controlla che l'adattatore sia inserito con la spia accesa e che non sia Bluetooth classico.";
    if (errore?.codice === 'negato') this.trovati.append(new Bottone('Apri le Impostazioni', 'tenue', () => window.guscio.impostazioni().catch(() => {})).e);
    lista = lista.filter((d) => d.nome).sort((a, b) => b.segnale - a.segnale);
    for (const [titolo, chi, tinta] of [['Adattatori OBD', lista.filter((d) => sembraObd(d.nome)), 'accent'], ['Altri dispositivi', lista.filter((d) => !sembraObd(d.nome)), 'text2']]) {
      if (!chi.length) continue;
      const g = new Gruppo();
      for (const d of chi) g.riga({icona: 'BLUETOOTH', tinta, titolo: d.nome, sotto: d.segnale > -65 ? 'Vicinissimo' : d.segnale > -85 ? 'Nelle vicinanze' : 'Lontano', freccia: true, tocca: () => { nav.scegli(0); s.bluetooth(d.id, d.nome); }});
      this.trovati.append(el('h2', {testo: titolo}), g.e);
    }
  }
}

// ---- cosa si può fare

/** Un adattatore capace non basta: contano anche l'auto e la scelta dell'utente. */
function permesso() {
  const c = s.auto;
  if (c.adapter.level === 0 || c.family === 'OBD') return 0;
  if (c.family === 'VAG_OLD') return 1;
  if (c.family === 'UDS') return 6;
  if (c.adapter.longTx === false) return 2;
  if (c.sfd) return 3;
  return archivio.scrittura ? 5 : 4;
}
function riassunto() {
  const k = permesso();
  return [['Solo il motore', 'Solo leggere', 'Solo leggere', 'Leggere', 'Leggere', 'Anche scrivere', 'Solo leggere'][k], k === 5 ? 'green' : k < 3 || k === 6 ? 'amber' : ''];
}
const perche = (c) => (c.adapter.level === 0 ? "L'adattatore non ha i comandi necessari" : "Quest'auto espone solo la diagnosi standard");

export class CosaPuoiFare extends Schermata {
  constructor() { super('Cosa puoi fare'); }
  mostra() {
    const p = this.p;
    p.svuota();
    if (!s.accesa) { p.capo("Collega un'auto per vedere cosa permette."); return; }
    const c = s.auto, k = permesso(), unita = k > 0, scrive = k >= 3 && k !== 6, g0 = 'Con questo adattatore si legge la diagnosi standard del motore, uguale per tutte le auto.';
    p.capo([g0, "Quest'auto usa centraline di una generazione più vecchia. Qui si leggono e se ne cancellano gli errori, ma non si modificano.",
      'Il tuo adattatore legge tutto, ma non riesce a inviare i messaggi lunghi che servono per scrivere.',
      "Quest'auto ha la protezione SFD del costruttore. Leggere si può sempre; molte modifiche vengono rifiutate.",
      "Quest'auto e questo adattatore permettono anche le modifiche. Per ora sono disattivate: accendile qui sotto quando ti servono.",
      'Puoi leggere e modificare. Prima di ogni scrittura salvo il valore attuale, così puoi sempre tornare indietro.',
      "Di quest'auto leggo tutte le centraline che rispondono e i loro errori. Le modifiche sono previste solo per il gruppo Volkswagen: sulle altre marche non so riconoscere con certezza i sistemi di sicurezza."][k]);
    const g = p.gruppo(), voce = (titolo, si, sotto) => g.riga({icona: si ? 'CHECK' : 'CROSS', tinta: si ? 'green' : 'text2', titolo, sotto, valore: si ? 'Sì' : 'No', vTinta: si ? 'green' : ''});
    voce('Errori del motore', true);
    voce('Dati live del motore', true);
    voce('Errori di tutte le centraline', unita, unita ? null : perche(c));
    voce('Cancellare gli errori', true);
    voce('Codifica e parametri', k >= 2, k >= 2 ? null : k === 0 ? perche(c) : 'Protocollo TP2.0: disponibili i blocchi di misura');
    if (k === 3) g.riga({icona: 'INFO', tinta: 'amber', titolo: 'Modificare la codifica', sotto: 'Dipende dalla centralina: se è protetta rifiuta e non cambia nulla', valore: 'Forse', vTinta: 'amber'});
    else if (k === 4) g.riga({icona: 'LOCK', tinta: 'text2', titolo: 'Modificare la codifica', sotto: "L'adattatore ha superato la prova dei messaggi lunghi", valore: 'Disattivato'});
    else voce('Modificare la codifica', scrive, scrive ? null : k === 2 ? 'Serve un adattatore che gestisca i messaggi lunghi' : k === 1 ? 'Non disponibile sul protocollo TP2.0' : k === 6 ? 'Solo per le auto del gruppo Volkswagen' : perche(c));
    if (scrive) {
      p.gruppo().riga({titolo: 'Consenti le modifiche', sotto: "Mostra i comandi per scrivere sull'auto", leva: {su: archivio.scrittura, cambia: (si) => {
        if (si) this.conferma(); else { archivio.scrittura = false; this.mostra(); nav.cambia(); }
      }}});
    }
    p.testa('Sempre in sola lettura');
    p.nota("Airbag, freni, sterzo, cruise adattivo, immobilizer, avviamento e alta tensione. Un errore lì può essere pericoloso o lasciare l'auto ferma, quindi l'app non li modifica mai.");
    if (scrive) {
      p.testa('Con conferma a scorrimento');
      p.nota('Motore, cambio, trazione, assetto, gateway, fari, pressione pneumatici, aiuti alla guida, chiamata di emergenza e tachigrafo si possono modificare. Prima ti spiego il rischio, poi devi scorrere fino in fondo per confermare. Lo stesso vale per test e impostazioni di base.');
    }
    if (c.sfd && unita) {
      p.testa("Cos'è la protezione SFD");
      p.nota("Dal 2020 circa il gruppo Volkswagen chiede un'autorizzazione online per modificare le centraline. La danno solo gli strumenti con licenza ufficiale: nessun adattatore generico può aggirarla.");
    }
  }
  conferma() {
    const h = new Foglio('Attivo le modifiche?');
    h.testo("Potrai cambiare codifiche e parametri. Un valore sbagliato può disattivare funzioni dell'auto o accendere spie.");
    h.testo('Scrivi solo con motore spento, quadro acceso e batteria carica. Ogni valore precedente resta salvato in Cronologia.');
    if (!s.demo) h.testo("Tieni conto che quest'app non ha ancora mai scritto su un'auto vera.");
    h.bottone('Attiva le modifiche', 'primario', () => { archivio.scrittura = true; });
    h.bottone(...ANNULLA);
    h.alChiudere(() => setTimeout(() => { this.mostra(); nav.cambia(); }, 60));
    h.mostra();
  }
}

// ---- centraline

export class Centraline extends Schermata {
  constructor() {
    super('Centraline', true);
    const p = this.p;
    this.capo = p.capo('');
    this.vai = p.bottone('', 'primario', () => { if (!s.accesa) { if (APP) nav.scegli(0); else dimostra(0); } else if (s.scansiona) s.ferma = true; else s.scansiona_(false); });
    this.solo = false;
    this.seg = p.aggiungi(new Segmenti(['Tutte', 'Con errori'], 0, (i) => { this.solo = i === 1; this.disegnate = null; this.cambia(); }));
    this.std = p.gruppo();
    this.rigaStd = this.std.riga({sigla: 'OBD', tinta: 'text2', titolo: 'Diagnosi standard', sotto: 'Uguale per tutte le auto', freccia: true, tocca: () => nav.vai(new Emissioni())});
    this.unita = p.gruppo();
    this.fondo = p.bottone('Ricerca approfondita', 'piano', () => {
      new Foglio('Ricerca approfondita').testo('Provo anche gli indirizzi meno comuni, uno per uno. Dura qualche minuto e non modifica nulla.').bottone('Avvia', 'primario', () => s.scansiona_(true)).bottone(...ANNULLA).mostra();
    });
    this.cambia();
  }
  cambia() {
    const c = s.accesa ? s.auto : null, n = c ? c.modules.length : 0, male = c ? c.modules.filter((m) => m.faults.length).length : 0;
    this.seg.mostra(n > 0);
    this.std.mostra(!!c && (!this.solo || c.faults.length > 0));
    this.unita.mostra(n > 0);
    this.fondo.mostra(!!c && c.scanned && !s.scansiona && c.family !== 'OBD' && c.family !== 'VAG_OLD');
    this.vai.mostra(!c || !c.scanned || s.scansiona);
    if (!c) {
      this.disegnate = null;
      this.capo.textContent = APP ? "Collega un'auto per vedere le sue centraline e gli errori di ognuna." : "Qui si vedono le centraline dell'auto e gli errori di ognuna. Da Safari puoi provarlo sull'auto dimostrativa: per la tua serve l'app installata.";
      this.vai.testo(APP ? 'Vai al collegamento' : "Prova l'auto dimostrativa").tipo('primario').attivo(s.stato === 'SPENTA');
      return;
    }
    this.vai.attivo(true);
    if (s.scansiona) {
      this.capo.textContent = `${s.passo}\n${Math.round(s.avanzamento * 100)}%`;
      this.vai.testo('Interrompi').tipo('tenue');
    } else {
      this.capo.textContent = !c.scanned ? 'Leggo gli errori di ogni centralina, senza modificare nulla.' : !n ? "Quest'auto espone solo la diagnosi standard." : FAMILY[c.family];
      this.vai.testo('Avvia la scansione').tipo('primario');
    }
    this.rigaStd.valore(!c.scanned ? null : c.faults.length ? conta(c.faults.length, 'errore', 'errori') : 'Nessun errore', c.faults.length ? 'amber' : '');
    this.seg.nome(0, `Tutte (${n})`);
    this.seg.nome(1, `Con errori (${male})`);
    const chiave = `${n} ${male} ${s.scansiona} ${this.solo}`;
    if (chiave === this.disegnate) return;
    this.disegnate = chiave;
    this.unita.svuota();
    // Durante la scansione l'ordine non cambia, poi i guasti salgono in cima.
    const grado = (m) => (m.activeFaults ? 0 : m.faults.length ? 1 : 2), lista = c.modules.filter((m) => !this.solo || m.faults.length);
    if (!s.scansiona) lista.sort((x, y) => grado(x) - grado(y));
    for (const m of lista) this.riga(m);
    if (!lista.length) this.unita.riga({titolo: s.scansiona ? 'Nessun errore finora' : 'Nessuna centralina ha errori', colore: 'text2'});
  }
  riga(m) {
    const c = s.auto, tinta = m.activeFaults ? 'red' : m.faults.length ? 'amber' : 'text2', limite = !m.writable(c.adapter, c.sfd) ? 'solo lettura' : m.access(c.adapter, c.sfd) === 'MAYBE' ? 'forse protetta' : '';
    this.unita.riga({sigla: m.code || String(m.addr).slice(-2), tinta, titolo: m.name, sotto: m.problem ?? [m.part || m.system, limite].filter(Boolean).join(' · '),
      valore: m.faults.length ? conta(m.faults.length, 'errore', 'errori') : null, vTinta: tinta === 'text2' ? '' : tinta, freccia: true, tocca: () => nav.vai(new Centralina(m))});
  }
  mostra() { this.disegnate = null; this.cambia(); }
}

export class Centralina extends Schermata {
  constructor(m) { super(m.name); this.m = m; }
  mostra() {
    this.disegna();
    if (this.chiesto || !s.accesa) return;
    this.chiesto = true;
    s.esegui((c) => c.details(this.m)).catch(() => {}).then(() => this.disegna());
  }
  disegna() {
    const p = this.p, m = this.m;
    p.svuota();
    if (!s.accesa) { p.capo("L'auto non è più collegata."); return; }
    const c = s.auto, x = m.access(c.adapter, c.sfd), libera = x === 'WRITE', scrivibile = m.writable(c.adapter, c.sfd);
    p.capo((m.code ? 'Centralina ' + m.code : 'Indirizzo ' + m.addr) + (m.part ? ' · ' + m.part : ''));
    const g = p.gruppo();
    if (libera && !archivio.scrittura) g.riga({icona: 'LOCK', tinta: 'text2', titolo: 'Modifiche disattivate', sotto: 'Questa centralina si può modificare. Attiva le modifiche in "Cosa puoi fare".', freccia: true, tocca: () => nav.vai(new CosaPuoiFare())});
    else g.riga({icona: libera ? 'CHECK' : 'LOCK', tinta: libera ? 'green' : 'amber', titolo: ACCESS[x][0], sotto: ACCESS[x][1]});
    if (m.risk && scrivibile) g.riga({icona: 'WARN', tinta: 'amber', titolo: 'Da modificare con cautela', sotto: m.risk});

    p.testa('Errori');
    const f = p.gruppo();
    if (m.problem) f.riga({icona: 'INFO', tinta: 'amber', titolo: 'Memoria errori non letta', sotto: m.problem});
    else if (!m.faults.length) f.riga({icona: 'CHECK', tinta: 'green', titolo: 'Nessun errore'});
    else guasti(f, m.faults, c.vin.title);
    if (m.faults.length) p.bottone('Cancella gli errori', 'piano', () => this.cancella());
    else {
      const b = p.bottone('Rileggi', 'piano', async () => {
        b.occupato(true);
        try { await s.esegui(async (a) => { await a.readFaults(m); await s.descrivi(m.faults); }); } catch (e) { avviso(e.message); }
        this.disegna();
      });
    }

    p.testa('Funzioni');
    const w = p.gruppo(), voce = (ic, titolo, sotto, dove) => w.riga({icona: ic, titolo, sotto, freccia: true, tocca: () => nav.vai(dove())});
    if (m.kind === 'UDS') {
      voce('BITS', 'Codifica', 'Le opzioni attive, byte per byte', () => new Codifica(m));
      voce('SLIDERS', 'Dati e adattamenti', scrivibile ? 'Leggi e modifica i singoli parametri' : 'Leggi i singoli parametri', () => new Dati(m));
      if (s.puoScrivere(m)) voce('PLAY', 'Test e impostazioni di base', 'Comanda attuatori e procedure', () => new Comandi(m));
      if (!m.critical) w.riga({icona: 'KEY', titolo: 'Codice di accesso', valore: m.login === null ? 'Nessuno' : 'Inserito', freccia: true, tocca: () => this.codice()});
    } else voce('GAUGE', 'Blocchi di misura', 'Valori in tempo reale', () => new Blocchi(m));

    p.testa('Identificazione');
    const i = p.gruppo();
    for (const [k, v] of [['Codice ricambio', m.part], ['Hardware', m.hardware], ['Software', m.software], ['Sistema', m.system], ['Numero di serie', m.serial], ['File dati', m.dataset],
      ['Indirizzo CAN', m.kind === 'TP20' ? 'TP2.0 ' + u8(m.tp20) : String(m.addr)]]) if (v) i.riga({titolo: k, valore: v, tocca: () => copia(v)});
    p.nota('Tocca una riga per copiarla.');
  }
  cancella() {
    const m = this.m, h = new Foglio('Cancello gli errori?');
    h.testo("Spariscono dalla memoria di questa centralina e restano salvati in Cronologia. Se il guasto c'è ancora, l'errore torna.");
    const vai = async () => {
      const prima = [...m.faults];
      let e = null;
      try { await s.esegui(async (c) => { await c.clearFaults(m); await s.descrivi(m.faults); }); } catch (x) { e = x; }
      if (!e) s.salvaCancellazione(m, prima);
      this.disegna();
      avviso(e ? e.message : !m.faults.length ? 'Errori cancellati' : conta(m.faults.length, 'errore è ancora presente', 'errori sono ancora presenti'));
    };
    if (m.critical) {
      h.testo("Questo è un sistema di sicurezza: cancellare l'errore può spegnere la spia, ma non ripara il guasto. Prima fai controllare la causa.");
      h.slitta('Scorri per cancellare', vai);
    } else h.bottone('Cancella gli errori', 'pericolo', vai);
    h.bottone(...ANNULLA).mostra();
  }
  codice() {
    const m = this.m, h = new Foglio('Codice di accesso');
    h.testo('Alcune centraline accettano modifiche solo dopo un codice a 5 cifre, che trovi nella documentazione di officina. Dopo pochi tentativi errati si bloccano per qualche minuto.');
    const e = h.campo({nome: '5 cifre', valore: m.login === null ? '' : String(m.login).padStart(5, '0'), numero: 'numeric'});
    h.bottone('Usa questo codice', 'primario', () => {
      const t = e.value.trim();
      if (/^\d{1,5}$/.test(t)) { m.login = +t; m.refused = false; avviso('Lo userò alla prossima modifica'); } else { m.login = null; avviso('Codice rimosso'); }
      this.disegna();
    });
    h.bottone(...ANNULLA).mostra();
  }
}

/** Codifica lunga: griglia di byte, interruttori per i singoli bit, nomi personalizzabili. */
export class Codifica extends Schermata {
  constructor(m) { super('Codifica'); this.m = m; this.base = this.ora = this.errore = null; this.quale = 0; this.disegna(); }
  mostra() { if (!this.base || uguali(this.base, this.ora)) this.carica(); else this.disegna(); }
  async carica() {
    try {
      const v = await s.esegui((c) => c.read(this.m, CODING));
      this.base = v;
      this.ora = v.slice();
      if (this.quale >= v.length) this.quale = 0;
      this.errore = null;
    } catch (e) { if (!this.base) this.errore = e.message; }
    this.disegna();
  }
  nomeBit(i, bit) { return archivio.nome(this.m.key, `${i}.${bit}`); }
  noto(i, bit) { return s.accesa ? Labels.bit(s.auto.vin, this.m.code, i, bit) : null; }
  disegna() {
    const p = this.p, m = this.m;
    p.svuota();
    p.basso();
    p.capo(m.name + (m.part ? ' · ' + m.part : ''));
    if (!this.base) {
      if (!this.errore) { p.nota('Leggo la codifica…'); return; }
      p.gruppo().riga({icona: 'INFO', tinta: 'amber', titolo: 'Codifica non disponibile', sotto: this.errore});
      p.bottone('Riprova', 'tenue', () => { this.errore = null; this.disegna(); this.carica(); });
      return;
    }
    const si = this.si = s.puoScrivere(m);
    if (!si) {
      const c = s.auto, x = s.accesa ? m.access(c.adapter, c.sfd) : 'PROTOCOL', g = p.gruppo();
      if (s.accesa && m.writable(c.adapter, c.sfd)) g.riga({icona: 'LOCK', tinta: 'text2', titolo: 'Stai solo guardando', sotto: 'Per cambiare le opzioni attiva le modifiche', freccia: true, tocca: () => nav.vai(new CosaPuoiFare())});
      else g.riga({icona: 'LOCK', tinta: 'amber', titolo: ACCESS[x][0], sotto: ACCESS[x][1]});
    }
    this.griglia = new Griglia(this.ora.length, (i) => { this.quale = i; this.aggiorna(); });
    const g = p.gruppo();
    g.e.append(this.griglia.e);
    this.nome = p.testa('');
    const b = p.gruppo();
    this.bit = Array.from({length: 8}, (_, i) => b.riga(si ? {titolo: 'Bit ' + i, leva: {su: false, cambia: (v) => {
      this.ora[this.quale] = v ? this.ora[this.quale] | 1 << i : this.ora[this.quale] & ~(1 << i);
      this.aggiorna();
    }}} : {titolo: 'Bit ' + i}));
    this.valore = b.riga({titolo: 'Valore del byte', freccia: si, tocca: si ? () => this.scriviByte() : null});
    b.riga({titolo: 'Dai un nome ai bit', sotto: 'I nomi restano salvati per questo codice ricambio', freccia: true, tocca: () => this.nomina()});
    p.bottone('Copia tutta la codifica', 'piano', () => copia(esa(this.ora)));
    if (si) this.vai = new Bottone('', 'primario', () => nav.vai(new Scrivi(m, CODING, this.base, this.ora.slice(), () => { this.base = this.ora = null; })));
    this.aggiorna();
  }
  aggiorna() {
    const k = this.quale;
    this.griglia.imposta(this.base, this.ora, k);
    this.nome.textContent = 'Byte ' + k;
    this.bit.forEach((r, i) => {
      const mio = this.nomeBit(k, i), noto = this.noto(k, i), su = (this.ora[k] >> i & 1) === 1, cambiato = ((this.base[k] ^ this.ora[k]) >> i & 1) === 1;
      r.titolo(mio ?? noto ?? 'Bit ' + i).sotto((mio ?? noto) === null ? (cambiato ? 'Modificato' : null) : `Bit ${i}${mio === null ? ' · nota per Golf 7, verificala' : ''}${cambiato ? ' · modificato' : ''}`, cambiato ? 'accent' : '');
      if (this.si) r.leva(su); else r.valore(su ? 'Attivo' : 'Spento', su ? 'green' : '');
    });
    this.valore.valore(`${u8(this.ora[k])}  ·  ${this.ora[k]}`);
    if (!this.si) return;
    let n = 0;
    this.ora.forEach((v, i) => { for (let x = v ^ this.base[i]; x; x &= x - 1) n++; });
    if (n) this.vai.testo('Rivedi ' + conta(n, 'modifica', 'modifiche'));
    if (n > 0 === this.p.fondo.hidden) this.p.basso(...(n ? [this.vai] : []));
  }
  scriviByte() {
    const h = new Foglio('Byte ' + this.quale), e = h.campo({nome: 'Valore esadecimale', valore: u8(this.ora[this.quale]), esa: true});
    h.suggerimento('Due caratteri, da 00 a FF.');
    h.bottone('Usa questo valore', 'primario', () => {
      const v = daEsa(e.value);
      if (v?.length !== 1) { avviso('Valore non valido'); return; }
      this.ora[this.quale] = v[0];
      this.aggiorna();
    });
    h.bottone(...ANNULLA).mostra();
  }
  nomina() {
    const k = this.quale, h = new Foglio('Nomi dei bit, byte ' + k), campi = [];
    h.testo('Lascia vuoto quello che non conosci.');
    for (let i = 0; i < 8; i++) campi.push(h.campo({nome: 'Bit ' + i, valore: this.nomeBit(k, i) ?? '', esempio: i ? null : 'Per esempio: luci di svolta'}));
    h.bottone('Salva', 'primario', () => { campi.forEach((c, i) => archivio.chiama(this.m.key, `${k}.${i}`, c.value)); this.aggiorna(); });
    h.bottone(...ANNULLA).mostra();
  }
}

/** Ultimo passaggio prima di scrivere: cosa cambia, controlli, conferma, esito. */
export class Scrivi extends Schermata {
  /** @param cambiato chiamato quando l'auto potrebbe avere un valore diverso da quello mostrato prima. */
  constructor(m, did, prima, dopo, cambiato) {
    super('Rivedi e scrivi');
    Object.assign(this, {m, did, prima, dopo, cambiato, passo: 'CONTROLLO', controlli: null, errore: null, esito: null});
    this.disegna();
  }
  mostra() { if (this.passo === 'CONTROLLO' && !this.controllo) this.controlla(); }
  puoUscire() { return this.passo !== 'SCRIVO'; }
  async controlla() {
    this.controllo = true;
    try { this.controlli = await s.esegui((c) => c.precheck()); this.passo = 'PRONTO'; } catch (e) { this.errore = e.message; this.passo = 'FALLITO'; }
    this.controllo = false;
    this.disegna();
  }
  daCapo() { Object.assign(this, {passo: 'CONTROLLO', controlli: null, esito: null}); this.disegna(); this.controlla(); }
  disegna() {
    this.p.svuota();
    this.vai = null;
    if (this.passo === 'FATTO') this.fatto(); else if (this.passo === 'FALLITO') this.fallito(); else this.conferma();
  }
  conferma() {
    const p = this.p, m = this.m;
    p.nome('Rivedi e scrivi');
    p.capo(m.name + (this.did === CODING ? ', codifica' : ', ' + nomeDato(m, this.did).toLowerCase()));
    if (m.risk) p.gruppo().riga({icona: 'WARN', tinta: 'red', forte: true, titolo: 'Modifica rischiosa', sotto: m.risk + ' Continua solo se sai con certezza cosa significa questo valore.'});
    p.testa('Cosa cambia');
    this.differenze();
    p.testa('Controlli');
    const g = p.gruppo(), ferma = this.controlli?.some((k) => k.level === 2);
    if (!this.controlli) g.riga({titolo: 'Controllo batteria e motore…', colore: 'text2'});
    else for (const k of this.controlli) g.riga({icona: ['CHECK', 'INFO', 'CROSS'][k.level], tinta: ['green', 'amber', 'red'][k.level], titolo: k.text});
    p.nota('Prima di scrivere salvo il valore attuale in Cronologia: da lì puoi ripristinarlo quando vuoi.');
    if (!s.demo) p.nota("Finché non ho finito non uscire dall'app e non bloccare lo schermo: l'iPhone interromperebbe il collegamento a metà.");
    if (ferma) { p.basso(new Bottone('Ricontrolla', 'primario', () => this.daCapo())); return; }
    if (m.risk && this.passo !== 'SCRIVO') { p.basso(new Slitta('Scorri per scrivere', () => this.scrivi()).attiva(this.passo === 'PRONTO')); return; }
    this.vai = new Bottone('Tieni premuto per scrivere', 'primario').tieni(() => this.scrivi()).attivo(this.passo === 'PRONTO');
    if (this.passo === 'SCRIVO') this.vai.occupato(true);
    p.basso(this.vai);
  }
  differenze() {
    const g = this.p.gruppo(), {m, did, prima, dopo} = this, mostra = (v) => esa(v, ' ') + (Labels.value(did, v) ? '\n' + Labels.value(did, v) : '');
    if (did !== CODING || prima.length !== dopo.length) {
      g.riga({titolo: 'Adesso', sotto: mostra(prima)});
      g.riga({titolo: 'Nuovo valore', sotto: mostra(dopo), sTinta: 'accent'});
      return;
    }
    prima.forEach((v, i) => {
      const x = v ^ dopo[i], righe = [];
      if (!x) return;
      for (let b = 0; b < 8; b++) if (x >> b & 1) righe.push(`${archivio.nome(m.key, `${i}.${b}`) ?? (s.accesa ? Labels.bit(s.auto.vin, m.code, i, b) : null) ?? 'Bit ' + b}: si ${dopo[i] >> b & 1 ? 'attiva' : 'spegne'}`);
      g.riga({titolo: 'Byte ' + i, sotto: righe.join('\n'), valore: `${u8(v)} → ${u8(dopo[i])}`, vTinta: 'accent'});
    });
  }
  async scrivi() {
    if (this.passo !== 'PRONTO') return;
    this.passo = 'SCRIVO';
    veglia('scrivo', true);
    if (this.vai) this.vai.occupato(true); else this.disegna();
    try { this.esito = await s.scrivi(this.m, this.did, this.prima, this.dopo); this.errore = this.esito.errore; } catch (e) { this.esito = null; this.errore = e.message; }
    veglia('scrivo', false);
    const bene = this.esito && !this.esito.errore;
    this.passo = bene ? 'FATTO' : 'FALLITO';
    this.cambiato();
    vibra(bene ? 'successo' : 'errore');
    this.disegna();
    this.p.titolo.focus({preventScroll: true});
  }
  fatto() {
    const p = this.p;
    p.nome('Modifica scritta');
    p.capo('Ho riletto il valore dalla centralina e corrisponde.');
    this.differenze();
    p.nota('Se non noti il cambiamento, spegni il quadro, aspetta un minuto e riaccendi.');
    p.basso(new Bottone('Fine', 'primario', () => nav.indietro()), new Bottone('Torna al valore di prima', 'piano', () => nav.sostituisci(new Scrivi(this.m, this.did, this.dopo, this.prima, this.cambiato))));
  }
  fallito() {
    // "Non è cambiata" si può dire solo quando la centralina ha rifiutato o non ha ricevuto nulla.
    const p = this.p, incerto = this.esito?.incerto, diverso = !!this.esito?.riletto, dubbio = incerto || diverso, casa = this.m.refused && s.accesa && s.auto.sfd;
    p.nome(incerto ? 'Esito incerto' : diverso ? 'Valore diverso' : 'Non scritto');
    p.gruppo().riga({icona: dubbio ? 'INFO' : 'CROSS', tinta: dubbio ? 'amber' : 'red', titolo: dubbio ? "Controlla il valore sull'auto" : "L'auto non è cambiata", sotto: this.errore});
    if (dubbio) p.nota('Il valore di prima è salvato in Cronologia: da lì puoi ripristinarlo.');
    if (this.m.refused && s.accesa) {
      p.testa(casa ? 'Perché' : 'Cosa puoi provare');
      p.nota(casa ? "Quest'auto ha la protezione SFD: serve lo sblocco online di uno strumento con licenza ufficiale. Qui la centralina resta in sola lettura."
        : 'Alcune centraline chiedono un codice di accesso: inseriscilo nella scheda della centralina. Su certe auto recenti basta aprire il cofano e riprovare.');
    }
    // Con la protezione del costruttore riprovare non serve: l'azione principale è chiudere.
    const ancora = new Bottone('Riprova', casa ? 'piano' : 'primario', () => this.daCapo()), chiudi = new Bottone('Chiudi', casa ? 'primario' : 'piano', () => nav.indietro());
    p.basso(...(casa ? [chiudi, ancora] : [ancora, chiudi]));
  }
}

// ---- dati, comandi, blocchi

const nomeDato = (m, did) => archivio.nome(m.key, 'd' + u16(did)) ?? Labels.did(did) ?? 'Dato ' + u16(did);

/** Singoli dati di una centralina: valori da leggere e adattamenti da modificare. */
export class Dati extends Schermata {
  constructor(m) {
    super('Dati e adattamenti');
    const p = this.p;
    this.m = m;
    this.valori = new Map();
    p.azione('PLUS', 'Aggiungi un dato', () => this.aggiungi());
    p.capo(`${m.name}. Ogni dato ha un numero di quattro caratteri. Tocca per vederlo nei vari formati${s.puoScrivere(m) ? ' o modificarlo.' : '.'}`);
    this.g = p.gruppo();
    p.bottone('Aggiungi per numero', 'tenue', () => this.aggiungi());
    p.bottone('Esplora un intervallo', 'piano', () => nav.vai(new Esplora(m)));
    p.nota('I numeri cambiano da centralina a centralina. "Esplora" prova in lettura tutti quelli di un intervallo e ti mostra i dati che rispondono.');
  }
  /** Legge un dato alla volta, così l'elenco si riempie subito e si può uscire in ogni momento. */
  async mostra() {
    const m = this.m, giro = this.giro = {}, righe = new Map();
    this.g.svuota();
    for (const d of [...new Set([...archivio.dati(m.key), ...Labels.suggested(m)])].sort((a, b) => a - b)) righe.set(d, this.g.riga({titolo: nomeDato(m, d), sotto: u16(d), valore: '…', freccia: true, tocca: () => this.apri(d)}));
    for (const [d, r] of righe) {
      if (giro !== this.giro || !s.accesa) return;
      try {
        const v = await s.esegui((c) => c.read(m, d));
        this.valori.set(d, v);
        r.valore(Labels.value(d, v) ?? (v.length <= 4 ? esa(v, ' ') : v.length + ' byte'), 'text');
      } catch { this.valori.delete(d); r.valore('Non disponibile'); }
    }
  }
  nascondi() { this.giro = null; }
  tieni(lista) { archivio.mettiDati(this.m.key, lista); this.mostra(); }
  aggiungi() {
    const h = new Foglio('Aggiungi un dato'), e = h.campo({nome: 'Numero, per esempio 2260', esa: true});
    h.suggerimento('Quattro caratteri esadecimali.');
    h.bottone('Aggiungi', 'primario', () => {
      const v = daEsa(e.value);
      if (v?.length !== 2) avviso('Servono quattro caratteri, da 0000 a FFFF'); else this.tieni([...archivio.dati(this.m.key), numero(v)]);
    });
    h.bottone(...ANNULLA).mostra();
  }
  apri(did) {
    const m = this.m, v = this.valori.get(did), h = new Foglio(nomeDato(m, did)), miei = archivio.dati(m.key);
    if (!v) h.testo(`Questa centralina non fornisce il dato ${u16(did)}.`);
    else {
      const g = h.gruppo(), noto = Labels.value(did, v), testo = ascii(v);
      if (noto && noto !== testo) g.riga({titolo: 'Valore', valore: noto, vTinta: 'text'});
      g.riga(v.length <= 6 ? {titolo: 'Esadecimale', valore: esa(v, ' '), vTinta: 'text'} : {titolo: 'Esadecimale', sotto: esa(v, ' ')});
      if (v.length <= 4) g.riga({titolo: 'Decimale', valore: String(numero(v)), vTinta: 'text'});
      if (testo && v.length >= 4) g.riga({titolo: 'Testo', sotto: testo});
    }
    if (v && s.puoScrivere(m) && did < 0xF180) h.bottone('Modifica', 'primario', () => this.modifica(did, v));
    h.bottone('Cambia nome', 'tenue', () => {
      const n = new Foglio('Nome del dato ' + u16(did)), e = n.campo({nome: 'Nome', valore: archivio.nome(m.key, 'd' + u16(did)) ?? ''});
      n.bottone('Salva', 'primario', () => { archivio.chiama(m.key, 'd' + u16(did), e.value); this.mostra(); }).bottone(...ANNULLA).mostra();
    });
    if (miei.includes(did)) h.bottone("Togli dall'elenco", 'piano', () => this.tieni(miei.filter((d) => d !== did)));
    h.bottone('Chiudi', 'piano').mostra();
  }
  modifica(did, v) {
    const h = new Foglio('Modifica ' + nomeDato(this.m, did));
    h.testo(`Il nuovo valore deve avere la stessa lunghezza: ${v.length} byte.`);
    const e = h.campo({nome: 'Esadecimale', valore: esa(v, ' '), esa: true}), dec = v.length <= 4 ? h.campo({nome: 'Oppure in decimale', numero: 'numeric'}) : null;
    h.bottone('Continua', 'primario', () => {
      let n = daEsa(e.value);
      const d = dec?.value.trim() ?? '';
      if (d) {
        const x = /^\d{1,10}$/.test(d) ? +d : Infinity;
        n = x < 256 ** v.length ? Uint8Array.from({length: v.length}, (_, i) => Math.floor(x / 256 ** (v.length - 1 - i)) & 255) : null;
      }
      if (n?.length !== v.length) avviso(`Il valore non entra in ${v.length} byte`);
      else if (uguali(n, v)) avviso('È già questo valore');
      else nav.vai(new Scrivi(this.m, did, v, n, () => this.valori.delete(did)));
    });
    h.bottone(...ANNULLA).mostra();
  }
}

/** Ricerca in sola lettura dei dati disponibili in un intervallo. */
export class Esplora extends Schermata {
  constructor(m) {
    super('Esplora');
    const p = this.p;
    this.m = m;
    p.capo("Leggo tutti i dati di un intervallo e aggiungo all'elenco quelli che rispondono. Non modifico nulla.");
    const [l1, da] = campo({nome: 'Da', valore: '2200', esa: true}), [l2, a] = campo({nome: 'A', valore: '22FF', esa: true});
    p.corpo.append(l1, da, l2, a);
    this.vai = p.bottone('Avvia', 'primario', () => {
      if (this.gira) { this.ferma = true; return; }
      const x = daEsa(da.value), y = daEsa(a.value);
      if (x?.length !== 2 || y?.length !== 2 || numero(x) > numero(y)) avviso("Controlla l'intervallo: quattro caratteri per campo"); else this.cerca(numero(x), numero(y));
    });
    this.g = p.gruppo().mostra(false);
  }
  nascondi() { this.ferma = true; }
  async cerca(da, a) {
    const m = this.m;
    let trovati = 0;
    this.gira = true;
    this.ferma = false;
    this.g.svuota().mostra(true);
    veglia('esploro', true);
    for (let i = da; i <= a && !this.ferma && s.accesa; i += 8) {
      this.vai.testo(`Interrompi · ${Math.floor((i - da) * 100 / Math.max(1, a - da))}%`).tipo('tenue');
      const qui = new Map();
      try {
        await s.esegui(async (c) => {
          for (let d = i; d <= Math.min(a, i + 7) && !this.ferma; d++) {
            // Un rifiuto vuol dire numero non usato: si passa al prossimo.
            try { qui.set(d, await c.uds(m).read(d)); } catch (e) { if (!(e instanceof Nrc)) throw e; }
          }
        });
      } catch (e) { avviso(e.message); this.ferma = true; }
      if (!qui.size) continue;
      trovati += qui.size;
      archivio.mettiDati(m.key, [...archivio.dati(m.key), ...qui.keys()]);
      for (const [d, v] of qui) {
        const t = ascii(v);
        this.g.riga({titolo: nomeDato(m, d), sotto: `${u16(d)} · ${v.length > 12 ? esa(v.slice(0, 12), ' ') + ' …' : esa(v, ' ')}${t && v.length > 2 ? '\n' + t : ''}`});
      }
    }
    this.gira = false;
    veglia('esploro', false);
    this.vai.testo('Avvia di nuovo').tipo('primario');
    if (!trovati) this.g.riga({titolo: 'Nessun dato in questo intervallo', colore: 'text2'});
  }
}

/** Impostazioni di base (routine) e test attuatori, per chi ha i numeri dalla documentazione. */
export class Comandi extends Schermata {
  constructor(m) {
    super('Test e impostazioni');
    const p = this.p;
    this.m = m;
    this.attuatore = false;
    p.capo(m.name + '. Servono i numeri della documentazione di officina: cambiano da centralina a centralina.');
    p.aggiungi(new Segmenti(['Impostazioni di base', 'Attuatori'], 0, (i) => { this.attuatore = i === 1; this.leggi.mostra(i === 0); }));
    const [l1, n] = campo({nome: 'Numero, quattro caratteri', esa: true}), [l2, par] = campo({nome: 'Parametri, facoltativi', esa: true});
    p.corpo.append(l1, this.n = n, l2, this.par = par);
    p.nota('Un attuatore può muoversi davvero: tieni lontane mani e oggetti da ventole, vetri, specchietti e portellone.').style.marginTop = '10px';
    p.bottone('Avvia', 'primario', () => this.chiedi());
    p.bottone('Ferma', 'tenue', () => this.fai(2));
    this.leggi = p.bottone("Leggi l'esito", 'piano', () => this.fai(3));
    this.g = p.gruppo().mostra(false);
  }
  chiedi() {
    const n = daEsa(this.n.value), m = this.m;
    if (n?.length !== 2) { avviso('Il numero ha quattro caratteri, da 0000 a FFFF'); return; }
    const h = new Foglio(this.attuatore ? 'Avvio il test?' : 'Avvio la procedura?');
    h.testo(`Numero ${u16(numero(n))} su ${m.name}. Auto ferma, motore spento salvo diversa indicazione.`);
    h.testo("Può muovere parti dell'auto o cambiare una regolazione, e non c'è un valore salvato a cui tornare." + (m.risk ? ' ' + m.risk : ''));
    h.slitta('Scorri per avviare', () => this.fai(1)).bottone(...ANNULLA).mostra();
  }
  async fai(op) {
    const n = daEsa(this.n.value), par = daEsa(this.par.value), m = this.m, att = this.attuatore;
    if (n?.length !== 2 || !par) { avviso('Controlla numero e parametri'); return; }
    let r = null, e = null;
    try {
      r = await s.esegui(async (c) => {
        if (m.critical) throw new Errore(ACCESS.SAFETY[1]);
        const u = c.uds(m), dati = op === 1 ? par : [];
        await u.session(3);
        if (m.login !== null) await u.login(m.login);
        return att ? u.actuator(numero(n), op === 1 ? 3 : 0, dati) : u.routine(op, numero(n), dati);
      });
    } catch (x) { e = x; }
    this.g.svuota().mostra(true);
    this.g.riga(e ? {icona: 'CROSS', tinta: 'red', titolo: 'Non eseguito', sotto: e.message} : {icona: 'CHECK', tinta: 'green', titolo: ['', 'Avviato', 'Fermato', 'Esito'][op], sotto: 'Risposta: ' + esa(r, ' ')});
  }
}

/** Blocchi di misura delle centraline TP2.0, riletti di continuo. */
export class Blocchi extends Schermata {
  constructor(m) {
    super('Blocchi di misura');
    const p = this.p;
    this.m = m;
    p.capo(m.name + '. Ogni blocco contiene fino a quattro valori.');
    this.scelto = p.gruppo().riga({titolo: 'Blocco', freccia: true, tocca: () => this.scegli()});
    this.g = p.gruppo();
    p.bottone('Blocco successivo', 'tenue', () => this.vai(this.n + 1));
    p.bottone('Blocco precedente', 'piano', () => this.vai(this.n - 1));
    this.vai(1);
  }
  vai(n) {
    this.n = Math.max(1, Math.min(255, n));
    this.scelto.valore(String(this.n), 'accent');
    this.righe = null;
    this.g.svuota().riga({titolo: 'Leggo…', colore: 'text2'});
  }
  scegli() {
    const h = new Foglio('Numero del blocco'), e = h.campo({nome: 'Da 1 a 255', valore: String(this.n), numero: 'numeric'});
    h.bottone('Apri', 'primario', () => { if (/^\d{1,3}$/.test(e.value)) this.vai(+e.value); }).bottone(...ANNULLA).mostra();
  }
  async mostra() {
    const giro = this.giro = {};
    veglia('blocchi', true);
    while (giro === this.giro && s.accesa) {
      const n = this.n;
      let v = null, e = null;
      try { v = await s.esegui((c) => c.group(this.m, n)); } catch (x) { e = x; }
      if (giro !== this.giro) return;
      if (n === this.n) {
        if (e) { this.righe = null; this.g.svuota().riga({icona: 'INFO', tinta: 'amber', titolo: `Blocco ${n} non disponibile`, sotto: e.message}); } else {
          if (this.righe?.length !== v.length) { this.g.svuota(); this.righe = v.map((_, i) => this.g.riga({titolo: 'Valore ' + (i + 1)})); }
          v.forEach((x, i) => this.righe[i].valore(x, 'text'));
        }
      }
      await pausa(e ? 900 : 60);
    }
  }
  nascondi() { this.giro = null; veglia('blocchi', false); }
}

/** Diagnosi standard OBD-II: spia motore, errori, prove per la revisione, istantanea del guasto. */
export class Emissioni extends Schermata {
  constructor() { super('Diagnosi standard'); this.disegna(); }
  mostra() { this.carica(); }
  async carica() {
    if (!s.accesa) return;
    try {
      this.dati = await s.esegui(async (c) => {
        c.faults = await c.obd.faults();
        await s.descrivi(c.faults);
        const r = await c.obd.readiness();
        // L'istantanea manca su molte auto: non è un errore.
        try { r.istantanea = await c.obd.freezeFrame(); } catch (e) { if (!(e instanceof Nrc || e instanceof NoReply)) throw e; r.istantanea = []; }
        return r;
      });
      this.errore = null;
    } catch (e) { this.dati = null; this.errore = e.message; }
    this.disegna();
  }
  disegna() {
    const p = this.p, d = this.dati;
    p.svuota();
    p.capo('Spia motore, errori e prove sulle emissioni: li fornisce quasi ogni auto europea, a benzina dal 2001 e diesel dal 2004.');
    const g = p.gruppo();
    if (!d) {
      if (!this.errore) g.riga({titolo: s.accesa ? 'Leggo i dati…' : "L'auto non è più collegata", colore: 'text2'});
      else { g.riga({icona: 'INFO', tinta: 'amber', titolo: 'Dati non disponibili', sotto: this.errore}); p.bottone('Riprova', 'tenue', () => this.carica()); }
      return;
    }
    const mancano = d.tests.filter((t) => !t.done).length, spia = d.lamp ? 'red' : 'green', prove = mancano ? 'amber' : 'green';
    g.riga({icona: 'WARN', tinta: spia, titolo: 'Spia motore', valore: d.lamp ? 'Accesa' : 'Spenta', vTinta: spia});
    g.riga({icona: 'LEAF', tinta: prove, titolo: 'Prove emissioni', valore: mancano ? mancano + ' da completare' : 'Complete', vTinta: prove});
    p.testa('Errori');
    const f = p.gruppo(), lista = s.accesa ? s.auto.faults : [];
    if (!lista.length) f.riga({icona: 'CHECK', tinta: 'green', titolo: 'Nessun errore'});
    else { guasti(f, lista, s.auto.vin.title); p.bottone('Cancella gli errori', 'piano', () => this.cancella()); }
    if (d.istantanea.length) {
      p.testa('Quando è comparso il guasto');
      const z = p.gruppo();
      for (const [k, v] of d.istantanea) z.riga({titolo: k, valore: v.trim(), vTinta: 'text'});
    }
    p.testa('Prove');
    const q = p.gruppo();
    for (const t of d.tests) q.riga({icona: t.done ? 'CHECK' : 'CLOCK', tinta: t.done ? 'green' : 'amber', titolo: t.name, valore: t.done ? 'Completata' : 'Da completare', vTinta: t.done ? '' : 'amber'});
    p.nota('Le prove si azzerano quando si cancellano gli errori o si scollega la batteria. Si completano da sole dopo qualche giorno di guida mista.');
  }
  cancella() {
    const h = new Foglio('Cancello gli errori?');
    h.testo("Si spegne la spia motore e si azzerano le prove sulle emissioni: evita di farlo poco prima di una revisione. Se il guasto c'è ancora, l'errore torna.");
    h.bottone('Cancella gli errori', 'pericolo', async () => {
      if (!s.accesa) return;
      const prima = [...s.auto.faults];
      let e = null;
      try { await s.esegui((c) => c.obd.clear()); } catch (x) { e = x; }
      if (!e) s.salvaCancellazione(null, prima);
      avviso(e ? e.message : 'Errori cancellati');
      this.carica();
    });
    h.bottone(...ANNULLA).mostra();
  }
}

// ---- dati live

/** Dati del motore in tempo reale: un grafico in evidenza e l'elenco dei valori scelti. */
export class Live extends Schermata {
  constructor() {
    super('Dati live', true);
    const p = this.p;
    this.capo = p.capo('');
    this.vai = p.bottone(APP ? 'Vai al collegamento' : "Prova l'auto dimostrativa", 'primario', () => { if (APP) nav.scegli(0); else dimostra(0); });
    this.nome = el('p');
    this.numero = document.createTextNode('–');
    this.unita = el('small');
    this.grafico = new Grafico();
    this.scheda = p.gruppo();
    this.scheda.e.append(el('div', {class: 'vivo'}, this.nome, el('output', {'aria-live': 'off'}, this.numero, ' ', this.unita), this.grafico.e));
    this.g = p.gruppo();
    this.scegli = p.bottone('Scegli i parametri', 'piano', () => nav.vai(new Parametri(this)));
    this.tutti = null;
    this.scelti = [];
    this.cambia();
  }
  cambia() {
    const on = s.accesa;
    if (!on || s.auto !== this.auto) { this.auto = on ? s.auto : null; this.tutti = null; this.scelti = []; }
    const pronti = on && !!this.tutti?.length;
    this.vai.mostra(!on).attivo(s.stato === 'SPENTA' || APP);
    this.scheda.mostra(pronti);
    this.g.mostra(pronti);
    this.scegli.mostra(pronti);
    this.capo.hidden = pronti;
    if (!pronti && !this.motivo) this.capo.textContent = on ? "Chiedo all'auto quali dati fornisce…" : APP ? "Collega un'auto per vedere giri, temperature, pressioni e altri valori del motore in tempo reale."
      : "Giri, temperature, pressioni e altri valori del motore in tempo reale. Da Safari puoi provarlo sull'auto dimostrativa: per la tua serve l'app installata.";
    veglia('live', this.attivo && on);
    if (this.attivo) this.gira();
  }
  carica() {
    const miei = archivio.testo('live').split(',').map((k) => this.tutti.find((p) => p.id === parseInt(k, 16))).filter(Boolean);
    this.scelti = miei.length ? miei : this.tutti.slice(0, 8);
    this.g.svuota();
    this.righe = this.scelti.map((p) => this.g.riga({titolo: p.name, valore: '–', vTinta: 'text', tocca: () => this.fuoco(p)}));
    this.fuoco(this.scelti.includes(this.vivo) ? this.vivo : this.scelti[0]);
  }
  fuoco(p) {
    this.vivo = p;
    this.nome.textContent = p.name;
    this.numero.data = '–';
    this.unita.textContent = p.unit;
    this.grafico.pid(p);
    this.righe.forEach((r, i) => r.colore(this.scelti[i] === p ? 'accent' : ''));
  }
  async gira() {
    if (this.giro) return;
    this.giro = true;
    try {
      while (this.attivo && s.accesa) {
        const t = performance.now(), auto = this.auto;
        try {
          if (!this.tutti) {
            const tutti = await s.esegui((c) => c.obd.supported());
            if (auto !== this.auto) continue;
            this.tutti = tutti;
            this.motivo = !tutti.length;
            if (!tutti.length) { this.capo.textContent = "Quest'auto non fornisce dati live standard."; return; }
            this.carica();
            this.cambia();
          }
          const chiesti = this.scelti, v = await s.esegui((c) => c.obd.live(chiesti));
          if (!this.attivo || chiesti !== this.scelti) continue;
          chiesti.forEach((p, i) => {
            const n = p.format(v[i]);
            this.righe[i].valore(p.unit ? `${n} ${p.unit}` : n, 'text');
            if (p === this.vivo) { this.numero.data = n; this.grafico.aggiungi(v[i]); }
          });
          // Dieci letture al secondo bastano all'occhio e lasciano respirare l'adattatore.
          await pausa(Math.max(0, 100 - (performance.now() - t)));
        } catch (e) {
          if (!this.attivo || !s.accesa) return;
          avviso(e.message);
          await pausa(1500);
        }
      }
    } finally { this.giro = false; }
  }
  mostra() {
    this.attivo = true;
    this.motivo = false;
    if (this.tutti && s.accesa) this.carica();
    this.cambia();
  }
  nascondi() { this.attivo = false; veglia('live', false); }
}

export class Parametri extends Schermata {
  constructor(live) {
    super('Parametri');
    this.p.capo('Meno ne scegli, più spesso si aggiornano.');
    const g = this.p.gruppo(), si = new Set(live.scelti), tutti = live.tutti ?? [];
    for (const x of tutti) g.riga({titolo: x.name, leva: {su: si.has(x), cambia: (v) => { if (v) si.add(x); else si.delete(x); archivio.metti('live', tutti.filter((y) => si.has(y)).map((y) => y.id.toString(16)).join(',')); }}});
  }
}

// ---- cronologia

const ora = (t) => new Date(t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'});
function giorno(t) {
  const d = new Date(t), oggi = new Date(), ieri = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() - 1);
  if (d.toDateString() === oggi.toDateString()) return 'Oggi';
  if (d.toDateString() === ieri.toDateString()) return 'Ieri';
  const x = d.toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
  return x[0].toUpperCase() + x.slice(1);
}

/** Scansioni, cancellazioni e modifiche, dalla più recente. */
export class Cronologia extends Schermata {
  constructor() { super('Cronologia', true); }
  async mostra() {
    const p = this.p, giro = this.giro = {};
    let voci = [];
    try { voci = await archivio.tutte(); } catch { /* archivio negato: equivale a vuoto */ }
    if (giro !== this.giro) return;
    p.svuota();
    if (!voci.length) p.capo("Qui trovi ogni scansione e ogni modifica. Prima di scrivere qualcosa sull'auto salvo il valore di partenza, così da qui puoi ripristinarlo.");
    let ultimo = '', g = null;
    for (const o of voci) {
      const d = giorno(o.time);
      if (d !== ultimo) { p.testa(ultimo = d); g = p.gruppo(); }
      const base = {sotto: `${ora(o.time)} · ${o.car}${o.demo ? ' (demo)' : ''}`, freccia: true, tocca: () => nav.vai(new Voce(o))}, bene = o.result === 'ok', n = o.count + (o.units?.length ? 0 : o.standard?.length ?? 0) + (o.aperto && o.units?.length ? o.standard.length : 0);
      g.riga(o.kind === 'write' ? {...base, icona: 'EDIT', titolo: o.name, valore: bene ? 'Modificata' : 'Non riuscita', vTinta: bene ? 'green' : 'amber'}
        : o.kind === 'clear' ? {...base, icona: 'TRASH', titolo: 'Errori cancellati', valore: o.unit}
          : {...base, icona: 'SEARCH', titolo: o.aperto ? 'Rapporto' : 'Scansione', valore: n ? conta(n, 'errore', 'errori') : 'Nessun errore', vTinta: n ? 'amber' : 'green'});
    }
    if (DA_AGGIUNGERE) p.nota("Safari cancella i dati dei siti che non apri da una settimana. Aggiungi l'app alla schermata Home per conservarli.");
  }
}

/** Dettaglio di una voce della cronologia, con il ripristino per le modifiche. */
export class Voce extends Schermata {
  constructor(o) {
    super(o.kind === 'write' ? 'Modifica' : o.kind === 'clear' ? 'Errori cancellati' : o.aperto ? 'Rapporto' : 'Scansione');
    const p = this.p, quando = `${giorno(o.time)}, ${ora(o.time)}`;
    this.o = o;
    p.capo(`${o.car}${o.demo ? ' (demo)' : ''}\n${quando}`);
    if (o.kind === 'write') this.modifica(); else if (o.kind === 'clear') this.guasti(o.name, o.faults); else this.scansione();
    p.azione('SHARE', 'Condividi', () => condividi('OBD Master', this.testo(quando)));
  }
  modifica() {
    const p = this.p, o = this.o, g = p.gruppo(), bene = o.result === 'ok';
    g.riga({titolo: 'Centralina', valore: `${o.unit} ${o.name}`, vTinta: 'text'});
    g.riga({titolo: 'Dato', valore: Labels.did(o.did) ?? u16(o.did), vTinta: 'text'});
    g.riga({titolo: 'Esito', sotto: bene ? 'Scritto e verificato' : o.result ?? 'Interrotto: controlla il valore attuale', sTinta: bene ? 'green' : 'amber'});
    p.testa('Valori');
    const v = p.gruppo();
    for (const [k, h] of [['Prima', o.before], ['Dopo', o.after]]) v.riga({titolo: k, sotto: esa(daEsa(h) ?? [], ' '), tocca: () => copia(h)});
    p.bottone('Ripristina il valore di prima', 'primario', riprova(() => this.ripristina()));
    p.nota('Serve la stessa auto collegata, con le modifiche attive.');
  }
  async ripristina() {
    const o = this.o;
    if (!s.accesa) throw new Errore("Prima collega l'auto");
    if (s.auto.vin.vin !== o.vin) throw new Errore("Questo valore viene da un'altra auto");
    const m = s.auto.modules.find((x) => x.addr.tx === o.tx), vecchio = daEsa(o.before);
    if (!m) throw new Errore('Avvia prima la scansione, così trovo la centralina');
    if (!s.puoScrivere(m)) { nav.vai(new CosaPuoiFare()); return; }
    const adesso = await s.esegui((c) => c.read(m, o.did));
    if (uguali(adesso, vecchio)) avviso("L'auto ha già questo valore"); else nav.vai(new Scrivi(m, o.did, adesso, vecchio, () => {}));
  }
  scansione() {
    const p = this.p, o = this.o, sane = o.units.filter((u) => !u.faults.length);
    if (o.standard.length) this.guasti(o.aperto ? 'Codici' : 'Diagnosi standard', o.standard);
    for (const u of o.units) if (u.faults.length) this.guasti(u.name, u.faults);
    if (!sane.length) return;
    p.testa('Senza errori');
    const g = p.gruppo();
    for (const u of sane) g.riga({sigla: u.code || '–', tinta: 'text2', titolo: u.name, sotto: u.part});
  }
  guasti(nome, lista) {
    this.p.testa(nome);
    const g = this.p.gruppo();
    for (const x of lista) {
      const i = x.indexOf(' · '), codice = i < 0 ? x : x.slice(0, i), testo = i < 0 ? '' : x.slice(i + 3), [c, tipo] = codice.split(' ');
      g.riga({icona: 'WARN', tinta: 'amber', forte: true, titolo: codice, sotto: testo, freccia: true, tocca: () => dettaglio(Object.assign(new Dtc(c, tipo ? parseInt(tipo, 16) : -1, -1, 0), {text: testo}), this.o.car)});
    }
  }
  testo(quando) {
    const o = this.o, t = [`OBD Master\n${o.car}\nTelaio: ${o.vin}\n${quando}\n`], lista = (l) => { for (const x of l) t.push('  ' + x); };
    if (o.kind === 'write') t.push(`${o.unit} ${o.name}, dato ${u16(o.did)}`, `Prima: ${o.before}`, `Dopo: ${o.after}`);
    else if (o.kind === 'clear') { t.push('Cancellati da ' + o.name); lista(o.faults); } else {
      lista(o.standard);
      for (const u of o.units) { t.push(`${u.code} ${u.name}  ${u.part}`.trim()); lista(u.faults); }
    }
    return t.join('\n') + '\n';
  }
}

// ---- schede e impostazioni

/** Dati dell'auto ricavati dal telaio e dal collegamento. */
export class SchedaAuto extends Schermata {
  constructor() {
    super("Scheda dell'auto");
    const p = this.p;
    if (!s.accesa) { p.capo("L'auto non è più collegata."); return; }
    const c = s.auto, riga = (g, titolo, valore) => { if (valore) g.riga({titolo, valore, vTinta: 'text'}); }, g = p.gruppo();
    riga(g, 'Marca', c.vin.maker);
    riga(g, 'Modello', c.vin.model);
    riga(g, 'Anno modello', c.vin.year ? String(c.vin.year) : '');
    g.riga(c.vin.vin ? {titolo: 'Telaio', sotto: c.vin.vin, tocca: () => copia(c.vin.vin)} : {titolo: 'Telaio', valore: "Non fornito dall'auto"});
    p.testa('Collegamento');
    const l = p.gruppo();
    riga(l, 'Protocollo', c.obd.protocolName);
    riga(l, 'Centraline', FAMILY[c.family]);
    riga(l, 'Protezione SFD', c.vin.vag ? (c.sfd ? 'Probabile' : 'No') : '');
    p.nota('Marca, modello e anno vengono dal numero di telaio e possono essere approssimati.');
  }
}

/** Carta d'identità dell'adattatore: cosa dichiara e cosa sa fare davvero. */
export class Adattatore extends Schermata {
  constructor() {
    super('Adattatore');
    const p = this.p;
    if (!s.accesa) { p.capo('Nessun adattatore collegato.'); return; }
    const d = s.auto.adapter, legge = d.level > 0, scrive = d.longTx === true;
    p.capo(scrive ? 'Ha superato tutte le prove: può leggere e scrivere.' : !legge ? 'Va bene per la diagnosi del motore, ma non raggiunge le altre centraline.'
      : d.longTx === false ? 'Legge tutte le centraline, ma non riesce a inviare messaggi lunghi: niente modifiche.' : "Legge tutte le centraline. La scrittura non è stata ancora verificata su quest'auto.");
    const g = p.gruppo();
    g.riga({titolo: 'Dichiara', valore: d.version, vTinta: 'text'});
    if (d.stn) g.riga({titolo: 'Chip', valore: d.stn, vTinta: 'text'});
    g.riga({titolo: 'Comandi effettivi', valore: 'fino alla ' + d.realVersion, vTinta: 'text'});
    g.riga({titolo: 'Originale', valore: d.stn ? 'Chip STN' : d.isClone ? 'No, è un clone' : 'Compatibile', vTinta: d.isClone ? 'amber' : 'text'});
    p.testa('Prove');
    const t = p.gruppo(), prova = (titolo, si, sotto) => t.riga({icona: si ? 'CHECK' : 'CROSS', tinta: si ? 'green' : 'amber', titolo, sotto});
    prova('Vede chi risponde', d.headers);
    prova('Parla con ogni centralina', d.rawCan && (d.filter || d.mask));
    prova('Riceve risposte lunghe', d.flowAuto || d.flowManual, d.flowAuto ? null : "Ci pensa l'app, un po' più lentamente");
    prova('Invia messaggi lunghi', scrive, d.longTx === null ? "Non verificato su quest'auto" : null);
    prova('Auto VW 2004-2012 (TP2.0)', legge, d.userCan ? null : 'In modalità compatibile');
    prova('Misura la batteria', d.hasVolts);
    p.nota('La prova dei messaggi lunghi chiede più dati di identificazione insieme: è una lettura, non scrive nulla.'
      + (d.version.includes('v1.5') ? ' La versione 1.5 non è mai stata prodotta da ELM Electronics: chi la dichiara è un clone.' : ''));
    p.bottone('Scollega', 'tenue', () => { s.scollega(); nav.scegli(0); });
  }
}

/** Impostazioni e assistenza. */
export class Impostazioni extends Schermata {
  constructor() { super('Impostazioni'); }
  mostra() {
    const p = this.p;
    p.svuota();
    if (APP || s.accesa) {
      const g = p.gruppo();
      if (APP) g.riga({icona: 'PLUG', titolo: 'Scegli adattatore', valore: s.ultimoNome, freccia: true, tocca: () => { if (s.accesa) avviso("Prima scollega l'auto dalla pagina Adattatore"); else nav.vai(new Collega()); }});
      if (s.accesa) { const [valore, vTinta] = riassunto(); g.riga({icona: 'LOCK', titolo: 'Cosa puoi fare', valore, vTinta, freccia: true, tocca: () => nav.vai(new CosaPuoiFare())}); }
    }
    p.gruppo().riga({icona: 'INFO', titolo: 'Collegare la tua auto', sotto: "Adattatori che funzionano e a che punto è l'app", freccia: true, tocca: () => nav.vai(new Collegare())});

    p.testa('Se qualcosa non funziona');
    p.gruppo().riga({icona: 'LOG', titolo: 'Condividi il registro', sotto: "I messaggi scambiati con l'adattatore. Può contenere il numero di telaio.", tocca: () => {
      const g = s.giornale();
      if (g) condividi('Registro OBD Master', g); else avviso('Il registro è vuoto: collega prima ' + (APP ? 'un adattatore' : "l'auto dimostrativa"));
    }});

    p.testa('Privacy');
    p.nota(`Cronologia, backup e nomi restano solo su questo dispositivo. L'app non ha pubblicità, account o statistiche. ${APP ? 'Usa la rete solo per parlare con gli adattatori Wi-Fi.' : 'Dopo la prima apertura funziona anche senza internet.'}`);
    p.gruppo().riga({icona: 'TRASH', tinta: 'red', titolo: 'Elimina la cronologia', colore: 'red', tocca: () => {
      new Foglio('Elimino la cronologia?').testo('Perdi anche i valori salvati prima delle modifiche, quindi non potrai più ripristinarli da qui. Non si può annullare.')
        .bottone('Elimina tutto', 'pericolo', async () => { try { await archivio.svuota(); avviso('Cronologia eliminata'); } catch { avviso('Non riesco a eliminarla: riprova'); } }).bottone(...ANNULLA).mostra();
    }});

    p.testa('Limiti');
    p.nota(MAI_PROVATA);
    p.nota("OBD Master è indipendente e non è collegata a Volkswagen, OBDeleven o ELM Electronics. Non sblocca la protezione SFD, non legge le auto con il vecchio protocollo KWP1281 (prima del 2004 circa) e non modifica i sistemi di sicurezza.");
    p.nota('Versione ' + VERSIONE);
  }
}

