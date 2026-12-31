// Gli argomenti del catalogo e le parole con cui si trova ogni app.
// app: la prima parte (prima di "|") sono le app che nell'indice stanno sotto quell'argomento, una volta sola ciascuna;
// dopo "|" quelle che compaiono anche lì quando lo si sceglie. t: fondo, ti: inchiostro. disegno: 64x48, i pezzi .cr-p si aprono di --x, --y.

const p = (x, y, dentro) => `<g class="cr-p" style="--x:${x};--y:${y}">${dentro}</g>`;

export const temi = [
  {
    id: 'insieme', nome: 'Telefono e PC', t: '#bfe0fb', ti: '#0b2447', app: 'easyconnect easytransfer remoteio ponte iride | specchio',
    disegno: p(-3, -2, '<path d="M4 8a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v22H4z" fill="#0b2447"/><path d="M8 9h30v17H8z" fill="#2f7de1"/><path d="M18 30h10l2 7H16z" fill="#0b2447"/>') + p(4, 3, '<rect x="41" y="14" width="19" height="31" rx="4" fill="#fff"/><path d="M44 19h13v18H44z" fill="#2f7de1"/>'),
  },
  {
    id: 'casa', nome: 'Casa e TV', t: '#f8d9a6', ti: '#3c1607', app: 'lume seccamera pockettv screencare specchio | remoteio alzato',
    disegno: p(0, -4, '<path d="M4 22L23 5l19 17z" fill="#e0662b"/>') + p(0, 1, '<path d="M9 22h28v21H9z" fill="#3c1607"/><path d="M19 29h8v14h-8z" fill="#ffc861"/>') + p(4, 2, '<path d="M39 24h22v15H39z" fill="#fff"/><path d="M42 27h16v9H42z" fill="#e0662b"/><path d="M45 39h10v4H45z" fill="#fff"/>'),
  },
  {
    id: 'chat', nome: 'Chat e voce', t: '#cdbcf7', ti: '#1f1263', app: 'biscord voicerust | iride',
    disegno: p(-3, -3, '<path d="M4 6h34v20H18l-8 8v-8H4z" fill="#5a3fd6"/><path d="M10 12h22v3H10zM10 18h14v3H10z" fill="#fff"/>') + p(4, 3, '<path d="M26 20h34v20h-6v7l-8-7H26z" fill="#1f1263"/><path d="M32 28h3v5h-3zM38 25h3v11h-3zM44 27h3v7h-3zM50 29h3v3h-3z" fill="#ffd9f1"/>'),
  },
  {
    id: 'media', nome: 'Video e musica', t: '#f7bccb', ti: '#4d0a22', app: 'prendilo sint risacca | pockettv voicerust screencare',
    disegno: p(-4, 0, '<path d="M6 6l27 18L6 42z" fill="#d9305f"/>') + p(1, -4, '<path d="M37 21h6v21h-6z" fill="#fff"/>') + p(3, -8, '<path d="M46 10h6v32h-6z" fill="#4d0a22"/>') + p(5, -2, '<path d="M55 26h6v16h-6z" fill="#d9305f"/>'),
  },
  {
    id: 'posta', nome: 'Posta e privacy', t: '#ffc9b3', ti: '#4a1408', app: 'mailmaker | mscleaner biscord',
    disegno: p(-3, 3, '<path d="M4 14h36v28H4z" fill="#4a1408"/><path d="M4 14l18 15 18-15" fill="none" stroke="#ff9068" stroke-width="4"/>') + p(4, -4, '<path d="M37 4h22v27H37z" fill="#fff"/><path d="M37 4h22v27H37z" fill="none" stroke="#ffc9b3" stroke-width="4" stroke-dasharray="0 5" stroke-linecap="round"/><circle cx="48" cy="17.500" r="6.500" fill="#d9431f"/>'),
  },
  {
    id: 'cura', nome: 'Pulizia e batteria', t: '#c3f2c6', ti: '#0b3320', app: 'mscleaner taskmanager penombra | sint',
    disegno: p(0, 0, '<path d="M4 15a4 4 0 0 1 4-4h42a4 4 0 0 1 4 4v5h6v12h-6v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#0b3320"/>') + p(-1, -7, '<path d="M9 16h11v20H9z" fill="#fff"/>') + p(0, -4, '<path d="M23 16h11v20H23z" fill="#3fd07f"/>') + p(1, -1, '<path d="M37 16h11v20H37z" fill="#1f9d57"/>'),
  },
  {
    id: 'carta', nome: 'Documenti e misure', t: '#f9f0a9', ti: '#3f3000', app: 'foglio calco alzato livella',
    disegno: p(-3, -3, '<path d="M8 3h23l10 10v31H8z" fill="#fff"/><path d="M31 3v10h10z" fill="#d3a400"/><path d="M14 18h20v3H14zM14 25h20v3H14zM14 32h11v3H14z" fill="#3f3000"/>') + p(4, 4, '<path d="M27 38l29-19 6 9-29 19z" fill="#d3a400"/><path d="M34 34l3 4M40 30l2 3M46 26l3 4M52 22l2 3" stroke="#3f3000" stroke-width="2" fill="none"/>'),
  },
  {
    id: 'soldi', nome: 'Soldi e acquisti', t: '#f2bdf4', ti: '#42104b', app: 'stipetto autobuy',
    disegno: p(-4, 2, '<circle cx="19" cy="29" r="15" fill="#b13fc0"/><circle cx="19" cy="29" r="9" fill="#ffe28a"/>') + p(4, -4, '<path d="M35 5h20l6 6v18L42 46 24 26z" fill="#42104b"/><circle cx="52" cy="14" r="3.500" fill="#f2bdf4"/><path d="M38 24l9 9" stroke="#ffe28a" stroke-width="4"/>'),
  },
  {
    id: 'auto', nome: 'Automazioni', t: '#b9ece6', ti: '#06332f', app: 'rectask | autobuy mscleaner',
    disegno: p(-3, -3, '<path d="M10 28a20 17 0 0 1 32-16" fill="none" stroke="#11897c" stroke-width="7"/><path d="M36 2l17 10-15 11z" fill="#11897c"/>') + p(3, 3, '<path d="M54 20a20 17 0 0 1-32 16" fill="none" stroke="#06332f" stroke-width="7"/><path d="M28 46L11 36l15-11z" fill="#06332f"/>') + p(0, 0, '<circle cx="32" cy="24" r="5" fill="#fff"/>'),
  },
  {
    id: 'motori', nome: 'In auto', t: '#d3dae1', ti: '#10161d', app: 'obdmaster',
    disegno: p(-2, 0, '<path d="M8 24a24 22 0 0 1 48 0v4H8z" fill="#10161d"/><path d="M14 25a18 17 0 0 1 36 0" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 5"/>') + p(3, -4, '<path d="M30.500 27L47 12l-12.500 18z" fill="#ff5a1f"/>') + p(0, 5, '<path d="M12 34h40l-4 11H16z" fill="#ffb000"/><path d="M20 39.500h.1M28 39.500h.1M36 39.500h.1M44 39.500h.1" stroke="#10161d" stroke-width="4" stroke-linecap="round"/>'),
  },
  {
    id: 'giochi', nome: 'Giochi', t: '#d9f29a', ti: '#22360a', app: 'cubaria | voicerust rectask',
    disegno: p(0, -5, '<path d="M32 3l21 10-21 11L11 13z" fill="#fff"/>') + p(-4, 2, '<path d="M11 13l21 11v22L11 35z" fill="#7fb51f"/>') + p(4, 2, '<path d="M53 13L32 24v22l21-11z" fill="#22360a"/>'),
  },
].map(x => { const [prime, anche = ''] = x.app.split('|').map(s => s.trim().split(/\s+/).filter(Boolean)); return { ...x, prime, app: [...prime, ...anche] }; });

/** Il disegno per "Risultati", quando si cerca senza scegliere un argomento. */
export const lente = p(-2, -2, '<circle cx="26" cy="21" r="17" fill="#101214"/><circle cx="26" cy="21" r="10.500" fill="#fff"/>') + p(4, 4, '<path d="M37 33l6-6 15 13-6 7z" fill="#101214"/>');

/** Le parole con cui una persona potrebbe cercarla. Si leggono nei risultati ("per: lampadine"), quindi scritte bene. */
export const parole = {
  biscord: 'chat, messaggi, chiamate, videochiamate, condividere lo schermo, gruppi, canali, server, amici, messaggi vocali, parlare, cifrata, privata, come Discord',
  prendilo: 'scaricare video, scaricare musica, download, downloader, MP3, MP4, YouTube, TikTok, Instagram, Facebook, SoundCloud, canzoni, reel, salvare un video, 4K, link',
  easytransfer: 'passare file, inviare file, mandare foto, trasferire, spostare, condividere, copiare cartelle, senza cavo, Wi-Fi, come AirDrop, ricevere file, mandare file a un amico, a distanza',
  easyconnect: 'telefono sul computer, notifiche, SMS, schermo del telefono, controllare il telefono, appunti, copia e incolla, collegare, rispondere ai messaggi, duplicare lo schermo, app del telefono in finestra, telefono come webcam',
  iride: 'webcam, fotocamera, videochiamate, riunioni, Teams, Zoom, Meet, OBS, telefono come webcam, cavo USB, inquadrare, SecCam, camera USB, sonda, endoscopio, microscopio, ispezione, tubi',
  specchio: 'duplicare lo schermo, trasmettere lo schermo, vedere il PC sul telefono, proiettare, presentazione, mirroring, televisore, secondo schermo, streaming, monitor, senza cavo HDMI',
  mscleaner: 'pulire Windows, pulizia, liberare spazio, file inutili, PC lento, velocizzare, pubblicità di Windows, telemetria, app preinstallate, debloat, newsletter, posta, email, disiscriversi, consumi, risparmio energetico',
  screencare: 'telefono sulla TV, trasmettere alla TV, schermo intero, bande nere, 16:9, siti in TV, streaming, Android TV, Fire TV, cast, televisore',
  remoteio: 'mouse, tastiera, telecomando, telefono come mouse, touchpad, trackpad, Bluetooth, infrarossi, controllare il PC, telecomando della TV, presentazioni, comandare',
  ponte: 'accesso remoto, RemoteControl, remote control, controllo remoto, desktop remoto, controllare il PC da fuori, usare il PC da lontano, PC di casa, assistenza, telelavoro, vedere lo schermo del PC, comandare il telefono, come TeamViewer, come AnyDesk, RDP, VNC',
  pockettv: 'televisione, TV in diretta, canali, guida TV, programmi, regionali, telegiornale, digitale terrestre, vedere la TV, dirette',
  rectask: 'macro, autoclicker, clic automatico, ripetere, registrare azioni, automatico, automatizzare, tocchi, mouse, tastiera, lavoro ripetitivo, bot',
  sint: 'volume, equalizzatore, mixer, cuffie, batteria delle cuffie, microfono, bassi, suono, audio, altoparlanti, casse, muto, Bluetooth',
  voicerust: 'cambiare voce, modificare la voce, soundboard, effetti sonori, voce da robot, scherzi, suoni, microfono, streaming, meme',
  seccamera: 'telecamere, videosorveglianza, sicurezza, registratore, NVR, ONVIF, RTSP, sorvegliare casa, registrazioni, antifurto, mini PC, cancello, giardino',
  foglio: 'scanner, scansionare, PDF, firmare, firma, documenti, fotografare un foglio, leggere il testo, OCR, contratto, ricevuta, fotocopia, stampare',
  lume: 'luci, luce, lampadine, strisce LED, lampade, prese, domotica, casa smart, Smart Life, Tuya, Tapo, Shelly, Philips Hue, consumi, bolletta, corrente, tende, sensori, accendere, spegnere',
  calco: '3D, scansione 3D, modello 3D, stampa 3D, fotogrammetria, STL, OBJ, oggetto, misurare un oggetto, millimetri, scanner 3D',
  livella: 'bolla, righello, metro, bussola, fonometro, decibel, rumore, accordatore, chitarra, metronomo, torcia, goniometro, angolo, misurare, sismografo, appendere un quadro',
  penombra: 'luminosità, schermo troppo luminoso, buio, notte, sera, occhi, leggere a letto, schermo scuro, abbassare la luce, dormire, risparmiare batteria',
  taskmanager: 'telefono lento, RAM, memoria, CPU, processi, batteria, salute della batteria, chiudere le app, velocizzare, app in background, temperatura, gestione attività, prestazioni',
  stipetto: 'spese, stipendio, budget, risparmiare, bilancio, conti, scontrini, ricevute, denaro, entrate, uscite, quanto ho speso',
  cubaria: 'gioco, giocare, blocchi, cubi, costruire, esplorare, come Minecraft, multigiocatore, con gli amici, browser',
  mailmaker: 'email temporanea, mail usa e getta, posta temporanea, indirizzo finto, casella temporanea, anonima, spam, codice di verifica, OTP, iscrizione, registrarsi, newsletter, privacy, disposable',
  alzato: 'planimetria, planimetria catastale, catasto, piantina, pianta della casa, importa pianta, progettare casa, tetto, facciata, giardino, villetta, esterno, arredare, arredamento, mobili, render, rendering, 3D, stanza, muri, architetto, interior design, casa in 3D, DXF, AutoCAD, preventivo, ristrutturare',
  obdmaster: 'auto, automobile, diagnosi auto, OBD, OBD2, ELM327, spia motore, spia accesa, errori centralina, centraline, macchina, motore, codici errore, contagiri, Volkswagen, Audi, Skoda, Seat, codifica, meccanico, officina, revisione',
  risacca: 'musica, lettore musicale, ascoltare, canzoni, brani, playlist, radio, album, artisti, MP3, importare da Spotify, testi delle canzoni, streaming, player, Nottiluca, gioco musicale, gioco di ritmo, ritmo, suonare a tempo',
  autobuy: 'comprare, Amazon, offerte, sconti, prezzo, prodotto esaurito, tornato disponibile, bot, ordine, carrello, shopping, acquisto automatico',
};

export const esempi = ['luci di casa', 'scaricare un video', 'telefono come mouse', 'firmare un PDF', 'telecomando della TV', 'spese del mese', 'cambiare voce', 'telefono lento'];
