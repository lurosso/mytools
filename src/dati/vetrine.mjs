// Le vetrine: che scena usa ogni app, con quali schermate e quali parole. Le immagini stanno in src/vetrine/<app>/<nome>.webp.
// stile: scalinata, arco, sospeso, incastro o esploso (vedi src/js/vetrina.js). vf fondo, vi inchiostro, va accento, v1-v3 luci della scena.
// q: [file, titolo, testo, strati]. strati, solo per "esploso": [x, y, larghezza, altezza, etichetta] in frazioni della schermata, dal basso verso l'alto.
// petali, solo per "sospeso": [numero della schermata, x, y, larghezza, altezza, posto x, posto y, scala, profondità (negativa: dietro), gradi].

const ESEMPIO = 'Schermate vere dell’app, con nomi e dati d’esempio.';

export const vetrine = {
  // ------------------------------------------------------------ scalinata
  livella: {
    stile: 'scalinata', vf: '#070809', vi: '#f4f6ee', va: '#c8f04a', v1: '#7cff3a', v2: '#ffe14a', v3: '#c8f04a', titolo: 'Nove dei venti strumenti.', dice: 'Schermate vere, prese in una stanza silenziosa con il telefono appena inclinato.',
    q: [['elenco', 'Tutti in una pagina', 'Venti strumenti divisi per argomento. Ognuno si apre con un tocco.'], ['bolla', 'Livella', 'Quanto pende una superficie, in gradi, sui due assi insieme.'], ['tubo', 'Livella a tubo', 'Per mensole e travi: gradi, percentuale e millimetri al metro.'], ['goniometro', 'Goniometro', 'Metti lo zero dove vuoi e misura l’angolo da lì.'], ['righello', 'Righello', 'Trascini le linee blu. Si calibra una volta sola.'], ['bussola', 'Bussola', 'Direzione e campo magnetico. Un tocco blocca la rotta.'], ['sismografo', 'Sismografo', 'Vibrazioni di un tavolo o di un motore, con minimo, media e massimo.'], ['fonometro', 'Fonometro', 'Il rumore in decibel, con il grafico degli ultimi secondi.'], ['accordatore', 'Accordatore', 'Per chitarra: suoni una corda, la lancetta dice se tirare o mollare.']],
  },
  remoteio: {
    stile: 'scalinata', vf: '#0c0117', vi: '#ffe9c9', va: '#ff5a1f', v1: '#ff5a1f', v2: '#c04bff', v3: '#ffb14a', titolo: 'Il telefono cambia mestiere.', dice: ESEMPIO,
    q: [['tv', 'Telecomando', 'Frecce, volume, canali e riproduzione, per la TV scelta.'], ['trackpad', 'Trackpad', 'Un dito muove, un tocco clicca, due dita scorrono.'], ['tastiera', 'Tastiera', 'Scrivi sul PC dal telefono, con Ctrl, Alt e Win a portata.'], ['scorciatoie', 'Scorciatoie', 'Copia, incolla, cambia app, avanti con le diapositive.'], ['giroscopio', 'Giroscopio', 'Punti il telefono e il cursore ti segue.'], ['codice', 'Primo collegamento', 'Lo stesso codice sul PC e sul telefono, poi non lo chiede più.'], ['impostazioni', 'Su misura', 'Velocità, scorrimento, vibrazione e lingua della tastiera.']],
  },
  rectask: {
    stile: 'scalinata', vf: '#08090b', vi: '#eceef2', va: '#e5484d', v1: '#ff3d47', v2: '#4d7bff', v3: '#ff8a5a', titolo: 'Registra. Ripeti. Tocca.', dice: 'Schermate vere: RecTask lavora sopra un’altra app, qui Livella.',
    q: [['registra', 'Registra', 'Il bordo rosso dice che sta guardando. Tu usi il telefono come sempre.'], ['salvata', 'Salvata', 'Premi il quadrato e i gesti restano in memoria.'], ['elenco', 'Ripeti', 'Quante volte, e a che velocità. Zero vuol dire senza fine.'], ['mirino', 'Autoclick', 'Trascini il mirino dove serve e lui tocca al posto tuo.']],
  },
  lume: {
    stile: 'scalinata', vf: '#04090b', vi: '#fff1d6', va: '#ffb45c', v1: '#ff8a3c', v2: '#6f5bff', v3: '#38f0d8', titolo: 'Una casa accesa.', dice: 'Schermate vere con una casa simulata: le lampade rispondono con i loro protocolli, ma non esistono.',
    q: [['casa', 'Cosa è acceso', 'Le stanze, le luci accese e quanto stai consumando adesso.'], ['stanze', 'Ogni luce del suo colore', 'La barra di ogni lampada è della tinta che ha in quel momento.'], ['comodino', 'Il colore', 'Tocchi la tavolozza e la lampada cambia mentre trascini.'], ['pannelli', 'Marche diverse, un posto solo', 'Pannelli, strisce e lampadine si comandano allo stesso modo.'], ['presa', 'Quanto costa', 'Una presa ti dice i watt, e quanto spendi se resta così.'], ['tenda', 'Anche le tende', 'Apri, fermi, chiudi, o scegli a che punto.'], ['aggiungi', 'Le trova lei', 'Cerca intorno a te via Bluetooth e Wi-Fi.']],
  },

  obdmaster: {
    stile: 'scalinata', vf: '#0b0703', vi: '#ffe9c2', va: '#ffb000', v1: '#ff9a1f', v2: '#ff3b24', v3: '#ffd98a', titolo: 'Un’auto, sedici centraline.', dice: 'Schermate vere, con l’auto dimostrativa dell’app: gli errori sono inventati.',
    q: [['scansione', 'La scansione', 'L’onda attraversa l’auto e interroga una centralina alla volta.'], ['mappa', 'Dove sta il guasto', 'Rosso se c’è adesso, ambra se è rimasto in memoria.'], ['centraline', 'Centralina per centralina', 'Motore, freni, airbag, porte: ognuna con i suoi errori.'], ['diagnosi', 'Spiegato in italiano', 'Il codice, cosa vuol dire e com’era il motore quando è comparso.'], ['dati', 'Dati dal vivo', 'Giri, temperature, carico: tocchi una voce e diventa un grafico.'], ['permessi', 'Cosa puoi fare', 'Dipende dall’auto e dall’adattatore. Le modifiche partono spente.'], ['conferma', 'Le cose rischiose', 'Ti spiega cosa può andare storto. Per scrivere trascini fino in fondo.']],
  },

  // ------------------------------------------------------------ arco
  penombra: {
    stile: 'arco', vf: '#070a16', vi: '#e3dcc8', va: '#c59b4f', v1: '#3b4a86', v2: '#ffe2a6', v3: '#7a5cff', titolo: 'Le fasi, una per una.', dice: 'Schermate vere. Le ultime sono buie perché lo è lo schermo.',
    q: [['piena', 'Luna piena', 'Lo schermo alla luminosità normale: Penombra è spenta.'], ['quarto', 'Ultimo quarto', 'Un po’ sotto il minimo di Android, per la sera sul divano.'], ['falce', 'Falce', 'Per leggere a letto senza illuminare la stanza.'], ['nuova', 'Buio pesto', 'Luce ridotta al massimo, più un velo nero sopra tutto.'], ['programma', 'Da sola, ogni notte', 'Scegli da che ora a che ora, e non ci pensi più.']],
  },
  ponte: {
    stile: 'arco', vf: '#0b0e09', vi: '#eef5da', va: '#c6f44c', v1: '#93e23c', v2: '#e9ffb0', v3: '#c6f44c', titolo: 'Di qua il telefono, di là il PC.', dice: 'Schermate vere di telefono e PC. Nomi, desktop e contenuti sono inventati.',
    q: [['sessione', 'Il PC sul telefono', 'Lo schermo di casa, a tutto schermo. La P in alto apre i comandi.'], ['comandi', 'I comandi', 'Tastiera, trackpad, audio, appunti e rotazione. Chiudi con un tocco.'], ['telefono', 'I tuoi dispositivi', 'Un punto verde dice chi è pronto.'], ['accessi', 'Chi può entrare', 'Solo i dispositivi abbinati. Interrompi chiude il collegamento, Rimuovi dispositivo toglie l’accesso.'], ['controlla', 'Dal PC comandi tu', 'Telefoni, tablet e altri PC in una finestra sola.'], ['computer', 'Un PC dentro l’altro', 'In cima leggi ritardo, fotogrammi e banda, in diretta.'], ['qualita', 'La qualità', 'Risoluzione, priorità e banda si cambiano anche mentre sei collegato.'], ['chiaro', 'Tema chiaro', 'La stessa finestra, con il verde più scuro.']],
  },
  pockettv: {
    stile: 'arco', vf: '#120706', vi: '#fff4e2', va: '#f0503f', v1: '#ff5a3c', v2: '#ffd9a0', v3: '#ff2f6d', titolo: 'La TV, vista da vicino.', dice: 'L’interfaccia è quella vera della versione per PC. Canali, programmi e immagini sono inventati.',
    q: [['diretta', 'Canali e diretta', 'L’elenco a sinistra, il programma in onda e quello dopo.'], ['guida', 'Guida TV', 'La giornata di un canale, con il programma di adesso in evidenza.'], ['impostazioni', 'Da dove arriva', 'Regione, fonti dei canali e della guida: le scegli tu.']],
  },
  screencare: {
    stile: 'arco', vf: '#080b10', vi: '#e9edf3', va: '#39d0ff', v1: '#2f6bff', v2: '#9af0ff', v3: '#39d0ff', titolo: 'Dal telefono alla TV.', dice: 'Schermate vere di telefono e TV. Il sito in onda è questo.',
    q: [['tv', 'In onda', 'Un sito arriva sulla TV già in 16:9, con il cursore che guidi tu.'], ['telecomando', 'Telecomando', 'Il telefono diventa trackpad: muovi, tocchi, torni indietro.'], ['telefono', 'Scegli la TV', 'La trova sulla rete di casa e ricorda i siti che apri.'], ['attesa', 'Sulla TV', 'La stessa app fa da ricevitore. La apri e aspetta.']],
  },
  taskmanager: {
    stile: 'arco', vf: '#080609', vi: '#f5f1ec', va: '#ff7a3d', v1: '#ff4a6b', v2: '#ffc48a', v3: '#ff7a3d', titolo: 'Il telefono, sotto esame.', dice: ESEMPIO,
    q: [['sistema', 'Sistema', 'Memoria, frequenza di ogni core, batteria. «Libera RAM» chiude le app ferme.'], ['processi', 'Processi', 'Le app aperte o in attesa, in ordine di memoria.'], ['batteria', 'Batteria', 'La capacità che le è rimasta, i cicli, la potenza di carica.'], ['risparmio', 'Risparmio', 'Undici impostazioni da controllare, con quanto conta ciascuna.']],
  },
  iride: {
    stile: 'arco', vf: '#090c18', vi: '#eef3ff', va: '#30d1bc', v1: '#5e5ce6', v2: '#30d1bc', v3: '#0a84ff', titolo: 'Prima chiede, poi trasmette.', dice: 'L’interfaccia è quella vera, le scene sono inventate: la stanza è quella finta dell’emulatore, gatto compreso, il circuito è disegnato e il codice non apre niente.',
    q: [['inuso', 'In uso', 'In alto c’è scritto quale PC sta guardando.'], ['pc', 'La finestra sul PC', 'Fotocamera, qualità, zoom e torcia si cambiano da qui.'], ['usb', 'Una camera USB', 'Zoom, regolazioni, e due pulsanti per foto e video.'], ['pcusb', 'La stessa camera, dal PC', 'Anche da qui si scatta e si registra.'], ['codice', 'L’iPhone fa da webcam', 'Inquadri il codice e si apre Safari: non si installa niente.'], ['consenso', 'Il primo collegamento', 'Un computer nuovo deve avere il tuo sì, dal telefono.'], ['impostazioni', 'Tutto in chiaro', 'Qualità, collegamento e computer autorizzati, che puoi dimenticare.']],
  },

  // ------------------------------------------------------------ sospeso
  risacca: {
    stile: 'sospeso', vf: '#06222b', vi: '#fff3e2', va: '#ff8a6b', v1: '#b8455a', titolo: 'Tutto a tempo di musica.', dice: 'Schermate vere della versione web. Canzoni, artisti, copertine, testi e punteggi sono inventati.',
    q: [['player', 'In ascolto', 'Le linee attorno alla copertina seguono il tempo della canzone.'], ['testo', 'Il testo', 'Parola per parola, con sette animazioni diverse.'], ['immersivo', 'Immersivo', 'Copertina e parole si prendono tutto lo schermo e ballano.'], ['scopri', 'Scopri', 'Si riparte da quello che stavi ascoltando.'], ['special', 'Special', 'Rallenti, aggiungi riverbero, vai sott’acqua: la stessa canzone in un’altra stanza.'], ['computer', 'Sul computer', 'Copertina e testo insieme, con tutti i comandi in basso.'], ['pista-scura', 'Nottiluca', 'Il gioco musicale: i tasti scendono lungo il nastro, a tempo.'], ['pista-chiara', 'La pista chiara', 'Le piste sono due, scura e chiara. Si sceglie nel gioco.'], ['canzone', 'Tre mari', 'Calma, Mossa o Burrasca: ogni canzone ha tre difficoltà.'], ['risultati', 'Com’è andata', 'Cinque stelle da accendere, e la luna piena se non perdi una nota.']],
    petali: [[0, .035, .735, .93, .088, -.175, .22, 1.12, 1.2, -6], [0, .2, .822, .6, .098, .17, -.31, .74, .8, 6], [1, .04, .212, .9, .058, -.18, -.12, 1.12, 1.3, -6], [1, .04, .43, .9, .05, .175, .3, .98, .9, 5], [2, .683, .01, .31, .15, -.175, .2, .5, 1.3, -9], [2, .02, .832, .26, .12, .17, -.3, .46, .9, 8], [3, .508, .664, .435, .076, -.175, .2, .92, 1.2, -6], [3, .025, .915, .95, .072, .17, .31, 1.04, .9, 5], [4, .045, .588, .91, .07, -.18, .18, 1.1, 1.2, -6], [4, .25, .1, .5, .236, .17, -.24, .56, .9, 8], [5, .553, .283, .37, .078, -.215, .345, 1.06, 1.3, -5], [6, .12, .597, .76, .06, -.175, .24, 1.12, 1.2, -6], [6, .7, .096, .28, .072, .17, -.31, .5, .8, 7], [7, .035, .738, .945, .075, -.175, .22, 1.12, 1.2, -6], [7, .035, .022, .27, .053, .17, -.31, .56, .9, 6], [8, .045, .625, .91, .148, -.18, .2, 1.12, 1.2, -6], [8, .17, .448, .64, .135, .17, -.31, .84, .9, 6], [9, .1, .528, .8, .048, -.175, .22, 1.12, 1.2, -6], [9, .1, .268, .78, .168, .17, -.31, .84, .9, 6]],
  },
  stipetto: {
    stile: 'sospeso', vf: '#160d38', vi: '#f5f3ff', va: '#ff4fa3', v1: '#6b3df0', titolo: 'Dentro i cassetti.', dice: 'Schermate vere dell’app, con spese e stipendi inventati.',
    q: [['home', 'Quanto ti rimane', 'Il numero grande è quello che conta, fino al prossimo stipendio.'], ['movimenti', 'Movimenti', 'Ogni spesa con la sua categoria, giorno per giorno.'], ['spesa', 'Una spesa in due tocchi', 'Fa anche le somme: scrivi 7,50 + 4,20 e pensa lui al totale.'], ['storico', 'Giorno per giorno', 'Si vede subito qual è stato il giorno più caro.'], ['mesi', 'Mese per mese', 'Entrate, uscite e quanto è avanzato, da confrontare.'], ['altro', 'Solo su questo telefono', 'Niente account. Esporti una copia quando vuoi.']],
    petali: [[0, .085, .4, .83, .073, -.175, .24, 1.12, 1.2, -6], [0, .075, .195, .56, .08, .165, -.31, .74, .7, 6], [1, .05, .128, .9, .068, -.175, .2, 1.12, 1.2, -6], [2, .12, .495, .76, .075, -.18, -.1, 1.1, 1.3, -7], [2, .035, .845, .95, .06, .17, .3, 1.02, .9, 5], [3, .07, .6, .86, .2, -.18, .2, 1.12, 1.3, -7], [3, .51, .345, .45, .095, .17, .31, .66, .9, 6], [4, .04, .277, .92, .108, -.18, -.08, 1.12, 1.2, -6], [4, .04, .757, .92, .108, .17, .3, .98, 1, 5]],
  },
  mailmaker: {
    stile: 'sospeso', vf: '#f4a5bc', vi: '#3a0b20', va: '#d12f1f', v1: '#fff1f4', titolo: 'Una casella per ogni scusa.', dice: 'Schermate vere dell’app, con mittenti e messaggi inventati.',
    q: [['casella', 'Il codice, già staccato', 'La posta compare da sola. Se dentro c’è un codice, un tocco e lo copi.'], ['elenco', 'Un francobollo per indirizzo', 'Ognuno ha il suo colore e la nota di dove l’hai usato.'], ['pc', 'Anche nel browser del PC', 'La stessa app in una pagina. Non si installa niente.'], ['inizio', 'Si parte da qui', 'Un tocco e l’indirizzo è pronto, già copiato.']],
    petali: [[0, .02, .372, .96, .088, -.18, .2, 1.12, 1.3, -6], [0, .03, .096, .94, .178, .165, -.3, .74, .8, 6], [1, .03, .066, .94, .076, -.18, -.12, 1.12, 1.2, -6], [1, .11, .916, .78, .058, .17, .3, 1.04, .9, 5], [2, .285, .03, .42, .19, -.22, .35, 1.1, 1.2, -5], [2, .86, .355, .125, .09, .21, .33, 2.1, 1.2, 6], [3, .14, .25, .72, .155, -.18, .12, 1.08, 1.3, -7], [3, .035, .834, .93, .068, .17, .3, 1.02, .9, 5]],
  },
  easytransfer: {
    stile: 'sospeso', vf: '#dcebfb', vi: '#0b2a5b', va: '#e23a3a', v1: '#ffffff', titolo: 'Un invio, dall’inizio alla fine.', dice: ESEMPIO,
    q: [['vicini', 'Chi c’è intorno', 'I dispositivi con EasyTransfer sulla stessa rete compaiono da soli.'], ['codice', 'Lo stesso codice', 'Sei cifre uguali sui due schermi. Poi dici se è tuo o di un amico.'], ['invio', 'In viaggio', 'Otto foto verso il PC, senza passare da Internet.'], ['richiesta', 'Dagli amici, con permesso', 'I tuoi dispositivi inviano e basta. Gli amici chiedono ogni volta.'], ['ricezione', 'In arrivo', 'Velocità e tempo che manca. Se cade la rete, riprende da lì.']],
    petali: [[0, .04, .22, .92, .083, -.18, .18, 1.12, 1.2, -6], [1, .125, .297, .755, .406, -.19, .04, .98, 1.3, -6], [1, .3, .41, .4, .055, .165, .31, .6, .9, 6], [2, .04, .222, .92, .08, -.18, -.12, 1.12, 1.2, -6], [2, .04, .475, .92, .075, .17, .3, 1.04, 1, 5], [3, .125, .4, .755, .198, -.18, .08, 1.12, 1.3, -7], [4, .04, .361, .92, .082, -.18, -.08, 1.12, 1.2, -6], [4, .04, .702, .92, .075, .17, .3, 1.04, 1, 5]],
  },
  biscord: {
    stile: 'sospeso', vf: '#1f2fb8', vi: '#ffffff', va: '#f6dfb4', v1: '#6d7dff', titolo: 'Una gita organizzata in chat.', dice: 'Schermate vere: tre utenti di prova collegati davvero fra loro. Nomi e messaggi sono inventati.',
    q: [['chat', 'La chat', 'Canali, membri e messaggi, come sei abituato.'], ['chiamata', 'La chiamata', 'Si entra e si esce quando si vuole. Il bordo verde segue chi parla.'], ['telefono', 'Sul telefono', 'La stessa conversazione, con gli stessi messaggi.'], ['chiamata-tel', 'In chiamata dal telefono', 'Microfono, videocamera e schermo sono sotto il pollice.']],
    petali: [[0, .27, .49, .27, .075, -.23, .36, 1.15, 1.2, -5], [0, .8, .07, .19, .21, .2, .36, .62, .9, 6], [1, .365, .895, .44, .085, -.22, .37, 1.25, 1.3, -4], [2, .02, .475, .9, .13, -.17, .2, 1.12, 1.3, -7], [3, .02, .354, .96, .26, -.175, .16, .92, 1.3, -7]],
  },
  calco: {
    stile: 'sospeso', vf: '#c4cfd9', vi: '#0a1a33', va: '#0a5cff', v1: '#ffffff', titolo: 'Girala, misurala, stampala.', dice: 'Schermate vere del visualizzatore. Paperella, vaso e tazza sono modelli disegnati per la prova.',
    q: [['paperella', 'Il modello', 'Lo giri con un dito. Sotto ci sono già le misure.'], ['misura', 'Misura', 'Tocchi due punti e leggi la distanza in millimetri.'], ['forma', 'Solo la forma', 'Senza colore si vedono meglio i dettagli della superficie.'], ['vaso', 'Con la misura giusta', 'Una lunghezza che conosci, o una moneta, danno la scala.'], ['esporta', 'Esporta', 'STL per la stampa 3D, OBJ, PLY e GLB con i colori.'], ['scansioni', 'Le tue scansioni', 'Restano sul telefono, ognuna con le sue dimensioni.']],
    petali: [[0, .015, .833, .97, .068, -.17, .28, 1.08, 1.2, -5], [0, .235, .1, .53, .042, .165, -.32, .72, .7, 6], [1, .25, .49, .5, .09, -.17, -.14, .9, 1.2, -6], [1, .015, .833, .97, .068, .185, -.33, .86, .8, 5], [2, .235, .1, .53, .042, -.17, -.2, .92, 1, -5], [3, .015, .833, .97, .068, -.17, .28, 1.08, 1.2, -5], [4, .02, .6, .96, .32, -.185, .12, .98, 1.3, -6], [5, .045, .2, .44, .2, -.165, -.12, .62, 1.2, -8], [5, .045, .485, .44, .2, .165, .3, .56, .9, 7]],
  },
  prendilo: {
    stile: 'sospeso', vf: '#22c98a', vi: '#04221a', va: '#ffffff', v1: '#a5ffdc', titolo: 'Dal link al file.', dice: 'Schermate vere dell’app. Video, titoli e file sono d’esempio.',
    q: [['qualita', 'Scegli la qualità', 'Ogni risoluzione con il suo peso, prima di scaricare.'], ['audio', 'Oppure solo l’audio', 'Originale o MP3. Ti dice anche quando un MP3 più pesante non serve.'], ['scarica', 'Scarica', 'Va avanti da solo, con la velocità in chiaro.'], ['storico', 'Lo storico', 'Tutto quello che hai preso, da riaprire o rifare.'], ['inizio', 'Tre passi', 'Copi, incolli, scegli. Il sito lo riconosce lui.']],
    petali: [[0, .06, .41, .88, .24, -.18, .18, 1.1, 1.3, -6], [0, .06, .2, .88, .09, .165, -.31, .84, .7, 5], [1, .07, .41, .86, .22, -.18, .16, 1.1, 1.3, -7], [2, .06, .815, .88, .095, -.18, .24, 1.16, 1.3, -6], [3, .05, .2, .9, .15, -.18, .06, 1.12, 1.3, -6], [3, .05, .365, .9, .15, .17, .32, .84, .9, 5], [4, .03, .245, .94, .245, -.18, .16, 1.1, 1.2, -6]],
  },

  // ------------------------------------------------------------ incastro
  alzato: {
    stile: 'incastro', vf: '#0f2a22', vi: '#eef5f0', va: '#f5b400', tinte: ['#1b3d33', '#f5b400', '#24483d', '#1b3d33'], titolo: 'Una casa, dalla matita alla foto.', dice: 'Schermate vere, con il trilocale e la villetta già arredati che trovi dentro l’app.',
    q: [['fuori', 'Da fuori', 'Tetto, facciate e giardino con la luce vera. La giri, poi ci cammini intorno.'], ['video', 'Il video', 'Scegli lo stile e l’app monta le riprese. Ogni inquadratura si può spostare o cambiare.'], ['cammina', 'Cammina', 'Tocchi il pavimento e ci vai, con la luce che entra davvero dalle finestre.'], ['render', 'Il render', 'Ti fermi su un’inquadratura e l’immagine si definisce da sola, in pochi secondi.'], ['tre', 'In 3D', 'La giri e scegli tu: muri aperti, interi o bassi per guardare dentro.'], ['pianta', 'La pianta', 'Muri, porte e quote. I metri quadri si aggiornano mentre disegni.']],
  },
  easyconnect: {
    stile: 'incastro', vf: '#ff8a4c', vi: '#2a1206', va: '#ffffff', tinte: ['#ffe6d3', '#3a1a0c', '#b9efd9'], titolo: 'Ogni app, la sua finestra.', dice: 'Schermate vere, con un PC e un telefono d’esempio. Nomi, messaggi e importi sono inventati.',
    q: [['finestre', 'Le app del telefono, sul PC', 'Ognuna nella sua finestra. Quella che usi è viva, le altre aspettano un clic.'], ['app', 'Si aprono da qui', 'Un clic, e l’app si apre in una finestra. Il telefono intanto resta nero.'], ['messaggi', 'SMS e notifiche', 'Leggi e rispondi dalla tastiera del PC. Gli avvisi compaiono in alto a destra.'], ['collegato', 'Con l’app Android', 'Scegli cosa vede il PC: notifiche, foto, file, fotocamera.'], ['browser', 'Dal browser, anche su iPhone', 'File e testo nei due sensi, senza installare niente.'], ['trackpad', 'Trackpad', 'Muovi il cursore del PC e comandi la musica.']],
  },
  cubaria: {
    stile: 'incastro', vf: '#8fd0f6', vi: '#13230f', va: '#2f7d1f', tinte: ['#5a8f3a'], titolo: 'Cartoline da un mondo a cubi.', dice: 'Fotografie scattate dentro il gioco, nel mondo «rifugio». Scrivi quel seme e ci vai anche tu.',
    q: [['casa', 'Sera', 'Le torce illuminano davvero, e la casetta è fatta a mano.'], ['animali', 'Mattina', 'Pecore, maiali e galline che girano per conto loro.'], ['alba', 'Alba', 'Il sole sorge sul mare e la sabbia prende il suo colore.'], ['montagna', 'Montagna', 'Neve in alto, prati sotto, e si può salire.'], ['deserto', 'Deserto', 'Cactus, dune e un confine netto con il bosco.'], ['banco', 'Banco da lavoro', 'Le ricette si cercano per nome.']],
  },
  seccamera: {
    stile: 'incastro', vf: '#2b4236', vi: '#eef7ea', va: '#ff7a6b', tinte: ['#141b17', '#141b17', '#17211b'], titolo: 'La sera, in casa.', dice: 'L’interfaccia è quella vera. Le inquadrature sono disegnate: nessuna casa di nessuno.',
    q: [['dalvivo', 'Dal vivo', 'Tutte le telecamere in una pagina, da qualsiasi browser di casa.'], ['registrazioni', 'Registrazioni', 'Scegli telecamera e giorno, poi l’ora. Parte subito.'], ['telefono', 'Dal telefono', 'La stessa pagina si adatta, senza un’app da installare.']],
  },
  autobuy: {
    stile: 'incastro', vf: '#c8975a', vi: '#1c130a', va: '#7a1f0c', tinte: ['#241a10', '#332415', '#241a10'], titolo: 'Il bot al lavoro, in prova.', dice: 'Schermate vere, con prodotti e prezzi inventati. In modalità prova non compra niente.',
    q: [['prodotti', 'La lista', 'Per ogni prodotto un prezzo massimo, negozio per negozio.'], ['stato', 'Lo stato', 'In prova arriva al riepilogo e si ferma lì.'], ['storico', 'Lo storico', 'Ogni tentativo, con i secondi di ciascun passaggio.']],
  },

  // ------------------------------------------------------------ esploso
  sint: {
    stile: 'esploso', vf: '#c9ced3', vi: '#15161a', va: '#ff9d2e', titolo: 'Il pannello, smontato.', dice: 'Pannello ridisegnato dal vero, con dispositivi e programmi d’esempio.',
    q: [['pannello', 'Sopra l’orologio', 'Un clic sull’icona e hai tutto l’audio del PC.', [[.034, .586, .932, .337, 'Equalizzatore a dieci bande'], [.034, .351, .932, .223, 'Un volume per ogni programma'], [.034, .135, .932, .206, 'Volume e microfono'], [.034, .014, .932, .109, 'Batteria delle cuffie']]], ['uscite', 'Le uscite', 'Cuffie, casse o TV: cambi con un clic.', [[.034, .478, .932, .42, 'Ogni uscita con il suo volume'], [.034, .187, .932, .273, 'Volume e microfono'], [.034, .022, .932, .144, 'Batteria delle cuffie']]], ['chiaro', 'Anche chiaro', 'Segue il tema di Windows.', [[.034, .46, .932, .437, 'Equalizza anche la tua voce'], [.034, .18, .932, .262, 'Volume e microfono'], [.034, .022, .932, .138, 'Batteria delle cuffie']]]],
  },
  mscleaner: {
    stile: 'esploso', vf: '#ffe85e', vi: '#17191f', va: '#ff5a3c', titolo: 'Cosa c’è sotto il cofano.', dice: 'Schermate vere, con numeri e messaggi d’esempio.',
    q: [['panoramica', 'Panoramica', 'Come sta il PC e da dove conviene cominciare.', [[.222, .4, .74, .5, 'Da dove cominciare'], [.222, .28, .74, .095, 'Quanta energia usare'], [.222, .13, .74, .135, 'Il PC in questo momento']]], ['debloat', 'Debloat', 'Spegni quello che non usi. Ogni modifica si annulla.', [[.222, .59, .745, .33, 'Già fatte'], [.222, .3, .745, .25, 'Cosa smette di funzionare, voce per voce'], [.222, .115, .37, .06, 'Sicure, a scelta, app']]], ['posta', 'Posta', 'Chi ti scrive, quanto, e un clic per disiscriverti.', [[.222, .18, .745, .46, 'Chi ti scrive, e quanto'], [.222, .108, .345, .06, 'Newsletter e account'], [.72, .92, .25, .06, 'Disiscriviti e cestina']]], ['energia', 'Energia', 'Tre modalità, con i watt prima e dopo.', [[.222, .335, .745, .62, 'Cosa cambia, voce per voce'], [.222, .108, .345, .06, 'Normale, risparmio, ultra']]]],
  },
  voicerust: {
    stile: 'esploso', vf: '#ff6a3d', vi: '#1a0a06', va: '#2ee6c5', titolo: 'Lo studio, pezzo per pezzo.', dice: 'Schermate vere. I suoni della soundboard sono d’esempio.',
    q: [['voci', 'Le voci', 'Scegli una faccia e la tua voce cambia mentre parli.', [[.175, .2, .475, .77, 'Le voci pronte'], [.67, .115, .315, .86, 'Gli effetti della voce scelta'], [.15, .005, .72, .085, 'Cambia voce, ascoltati, muto']]], ['soundboard', 'Soundboard', 'Un tasto, un suono. Anche con un gioco in primo piano.', [[.178, .115, .208, .86, 'Cartelle'], [.398, .28, .575, .51, 'I tuoi suoni'], [.395, .12, .595, .15, 'Volume per gli altri e per te']]], ['microfono', 'Microfono', 'Pulisce la voce anche quando non la cambi.', [[.178, .205, .392, .725, 'Rumore, soglia, volume'], [.578, .205, .394, .57, 'Il timbro della tua voce']]]],
  },
  specchio: {
    stile: 'esploso', vf: '#b9c9d8', vi: '#0b0c0e', va: '#0a5cff', titolo: 'Due pulsanti, uno schermo.', dice: 'Schermate vere, con dispositivi d’esempio.',
    q: [['diretta', 'In diretta', 'Un codice, chi sta guardando e la qualità. Tutto qui.', [[.045, .68, .91, .31, 'Qualità e schermo da mandare'], [.045, .467, .91, .14, 'Chi sta guardando'], [.045, .152, .91, .25, 'Codice da inquadrare']]], ['scelta', 'Trasmetti o ricevi', 'La prima domanda è anche l’unica.', [[.045, .415, .91, .23, 'Guarda un altro computer'], [.045, .165, .91, .235, 'Mostra questo schermo']]], ['ricevi', 'Ricevi', 'I computer della tua rete compaiono da soli.', [[.045, .465, .91, .08, 'Oppure scrivi l’indirizzo'], [.045, .253, .91, .14, 'I computer trovati']]], ['codice', 'Sulla TV', 'Nel browser basta il codice.', [[.3, .61, .4, .1, 'E si guarda'], [.3, .45, .4, .145, 'Il codice letto sul PC']]]],
  },
  foglio: {
    stile: 'esploso', vf: '#0a62f0', vi: '#ffffff', va: '#ffd24a', titolo: 'Dal tavolo al PDF.', dice: 'Schermate vere. La lettera e la firma sono inventate.',
    q: [['ritaglia', 'Una foto storta', 'Trova i bordi da solo. Se sbaglia, li sposti con il dito.', [[.07, .245, .86, .505, 'Il foglio com’è sul tavolo'], [.165, .3, .74, .425, 'I bordi trovati da soli'], [.12, .905, .75, .065, 'Rileva, o pagina intera']]], ['pulito', 'Una pagina dritta', 'La raddrizza e toglie ombre e dita.', [[.068, .165, .865, .545, 'Raddrizzata e ripulita'], [.045, .785, .87, .12, 'Cinque aspetti tra cui scegliere'], [.51, .905, .31, .07, 'Via le ombre, via le dita']]], ['posiziona', 'La firma', 'La fai con il dito e la metti dove serve.', [[.05, .21, .9, .57, 'La pagina'], [.54, .632, .385, .075, 'La tua firma'], [.015, .895, .36, .05, 'Tre inchiostri']]], ['documenti', 'Un PDF', 'Pronto da mandare, e si ritrova anche cercando nel testo.', [[.045, .22, .435, .31, 'Due pagine, un documento'], [.04, .165, .92, .042, 'Cerca anche dentro il testo'], [.305, .885, .39, .065, 'Un’altra scansione']]]],
  },
};
