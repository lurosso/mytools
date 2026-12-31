// Catalogo di MyTools. Pesi, versioni e impronte dei file arrivano da pacchetti.json (vedi strumenti/pacchetti.mjs).
// sis: win, android, tv, web, linux. col: [fondo, inchiostro, accento] usati da indice, transizioni e tema del browser.
// primo: cosa succede al primo avvio, per sistema. novita: cosa cambia nell'ultima versione, solo se il file si scarica.
// attenzione: [titolo, testo] di un riquadro sopra i pulsanti e in cima alle note della release, solo per rischi veri.
// limiti: detti prima, non dopo. terzi: licenze da citare nelle release.

const FIRMA_WIN = 'Se Windows mostra "Windows ha protetto il PC", scegli Ulteriori informazioni, poi Esegui comunque: il programma non ha la firma a pagamento. Se in Windows 11 è attivo il Controllo intelligente delle app, può restare bloccato.';
const FONTE_APK = 'Apri il file scaricato. Se Android lo chiede, consenti l’installazione da quell’app e torna indietro.';
/** Le versioni per iPhone si aprono con Safari e si aggiungono alla schermata Home. */
const CASA = 'Apri questa pagina con Safari dall’iPhone e tocca il pulsante per iPhone. Poi Condividi, Aggiungi alla schermata Home: da lì si apre come un’app.';
const IPHONE_FINTO = 'La versione per iPhone è provata solo su un telefono simulato, non ancora su uno vero.';
const IN_HOME = 'Per ritrovarla tocca Condividi, Aggiungi alla schermata Home. Se l’indirizzo del PC cambia, l’icona va rifatta.';

export const app = [
  {
    slug: 'biscord', nome: 'Biscord', col: ['#2b3fe0', '#ffffff', '#f6dfb4'],
    frase: 'Chat e chiamate senza un server in mezzo.',
    cosa: 'Chat, server, chiamate vocali e video e schermo condiviso che viaggiano direttamente tra i dispositivi, cifrati. La cronologia resta solo su quelli dei membri.',
    sis: ['win', 'android', 'ios', 'linux'],
    file: [
      { sis: 'win', nome: 'Biscord.exe', url: 'https://github.com/lurosso/biscord/releases/latest/download/Biscord.exe', peso: 2366464, req: 'La versione completa. Windows 10 o 11' },
      { sis: 'win', guida: 'nativo', etichetta: 'Windows, nativo in Rust', nome: 'Biscord-nativo.exe', url: 'https://github.com/lurosso/biscord/releases/latest/download/Biscord-nativo.exe', peso: 18848768, req: 'Anteprima più leggera: si apre senza installazione e appena aperta usa 27 MB di memoria invece di circa 210. Windows 10 o 11' },
      { sis: 'android', nome: 'Biscord.apk', url: 'https://github.com/lurosso/biscord/releases/latest/download/Biscord.apk', peso: 1078482, req: 'Android 8 o successivo' },
      { sis: 'linux', nome: 'AppImage per Linux', url: 'https://github.com/lurosso/biscord/releases/latest', peso: 2284024, req: 'Chrome o Chromium installato', pagina: true },
      { sis: 'ios', nome: 'Apri su iPhone', url: 'https://lurosso.github.io/biscord/', req: 'Safari, poi Condividi e Aggiungi alla schermata Home', pagina: true },
    ],
    primo: {
      win: [FIRMA_WIN, 'Biscord chiede se installarsi: lo fa solo per il tuo utente, senza permessi di amministratore.', 'Crea l’account: la chiave resta sul tuo PC. Salvala, perché senza non si recupera.'],
      nativo: [FIRMA_WIN, 'Si apre senza installazione: tienilo in una cartella tua e si aggiorna da solo.', 'Se usi già Biscord, copia la chiave da Impostazioni, Account e incollala qui con «Ho già un account su un altro dispositivo». Se è il primo, crea l’account e salva la chiave: senza non si recupera.'],
      android: [FONTE_APK, 'Crea l’account oppure collegalo a quello del PC da Impostazioni, Dispositivi.'],
    },
    limiti: ['I messaggi arrivano quando il destinatario è in linea; quelli persi si sincronizzano dagli altri membri al rientro.', 'Se perdi tutti i dispositivi collegati, l’account non si recupera.', 'I relay che fanno incontrare i dispositivi vedono l’indirizzo IP, mai i contenuti.', 'La versione nativa è un’anteprima: alcuni video si aprono con un altro programma e la videocamera non è ancora stata provata con una webcam vera.'],
  },
  {
    slug: 'prendilo', nome: 'Prendilo', col: ['#3ee0a0', '#04221a', '#ffffff'],
    frase: 'Incolli il link, riconosce il sito e scarica.',
    cosa: 'Un downloader personale di video e audio: incolli un link, Prendilo riconosce il sito, mostra le qualità disponibili e salva il file.',
    sis: ['win', 'android'], pacchetti: ['prendilo-win', 'prendilo-apk'],
    codice: 'https://github.com/lurosso/mytools/releases/download/prendilo-1.1.0/Prendilo-sorgenti.zip', codiceTesto: 'Il codice di questa versione, con licenza GPL-3.0',
    terzi: ['Prendilo è software libero, con licenza GPL-3.0: il codice di queste versioni è in Prendilo-sorgenti.zip, qui sotto.', 'FFmpeg 9.1 nella versione Windows, GPL-3.0: [codice](https://github.com/FFmpeg/FFmpeg/tree/n9.1), [build di gyan.dev](https://www.gyan.dev/ffmpeg/builds/).', 'youtubedl-android 0.18.1 nella versione Android, GPL-3.0: [codice](https://github.com/yausername/youtubedl-android).', 'mutagen 1.48.1, GPL-2.0 o successive: [codice](https://github.com/quodlibet/mutagen/tree/release-1.48.1).', 'yt-dlp 2026.12.12, Unlicense: [codice](https://github.com/yt-dlp/yt-dlp/tree/2026.12.12).'],
    primo: {
      win: [FIRMA_WIN, 'Si installa in pochi secondi solo per il tuo utente, senza permessi di amministratore. Si toglie da Impostazioni, App.', 'I file finiscono in Download, cartella Prendilo.', 'Per TikTok e Reddit serve un accesso: Impostazioni, Usa l’accesso del tuo browser.'],
      android: [FONTE_APK, 'Da un’altra app tocca Condividi, poi Prendilo: il link arriva già incollato.', 'La prima volta prepara il motore: servono Internet e circa un minuto.', 'I video vanno in Galleria, gli audio in Musica.'],
    },
    limiti: ['TikTok, Reddit e Vimeo chiedono di essere connessi con un account.', 'I siti cambiano spesso: se uno smette di funzionare, aggiorna il motore dalle Impostazioni.', 'Su Windows un video di YouTube si analizza in circa 20 secondi; con Node.js installato ne bastano 6.', 'Usalo per contenuti tuoi o che hai il diritto di salvare.'],
  },
  {
    slug: 'easytransfer', nome: 'EasyTransfer', col: ['#e9f2fb', '#0b2a5b', '#e23a3a'],
    frase: 'File da un dispositivo all’altro, senza Internet.',
    cosa: 'Manda file e cartelle tra PC e telefono sulla rete di casa. Passano direttamente da uno all’altro, cifrati, senza server e senza account. In prova c’è anche l’invio da lontano, che si accende solo se lo vuoi.',
    sis: ['win', 'android', 'ios'], pacchetti: ['easytransfer-win', 'easytransfer-apk'],
    file: [{ sis: 'ios', nome: 'Si apre dal PC, con un codice', dalpc: true, req: 'Con Safari, sulla stessa rete Wi-Fi del PC. Non si installa niente' }],
    primo: {
      win: [FIRMA_WIN, 'Quando Windows chiede l’accesso alla rete, scegli le reti private.', 'Apri EasyTransfer anche sull’altro dispositivo e controlla che il codice sia uguale.', 'I file arrivano in Download, cartella EasyTransfer.'],
      android: [FONTE_APK, 'Per cominciare, telefono e PC devono stare sulla stessa rete Wi-Fi.', 'La prima volta confronta il codice a sei cifre sui due schermi, poi scegli: è un mio dispositivo, oppure è un amico.'],
      ios: ['Sul PC apri EasyTransfer e scegli «Collega un iPhone…».', 'Inquadra il codice con la fotocamera: si apre la pagina per mandare e ricevere foto e file.', IN_HOME],
    },
    novita: { v: '1.3.1', voci: ['Anche con un iPhone: sul PC scegli «Collega un iPhone…», inquadri il codice e scambi foto e file nei due sensi.', 'Cambia solo il programma per Windows. Su Android resta la 1.2.0, che va bene così.'] },
    limiti: ['L’iPhone scambia file solo con il PC, in casa. Con Safari quelli oltre 300 MB passano senza cifratura, e la pagina avvisa prima. Provato con il motore di Safari su un computer, non ancora su un iPhone vero.', 'Di norma i due dispositivi stanno sulla stessa rete: va bene anche l’hotspot di un telefono.', 'Da lontano serve un PC acceso con l’app aperta, dietro un router con UPnP e un indirizzo IP pubblico. Due telefoni in rete mobile non si collegano tra loro.', 'Con un FRITZ!Box va dato un permesso al PC: Internet, Abilitazioni, Abilitazioni porte.', 'L’invio da lontano è sperimentale: ha funzionato in simulazione, ma non è ancora riuscito attraverso un router vero.', 'Sulla rete di casa è provata tra PC e telefono con file da 315 MB nei due sensi. La parte degli amici è provata solo su emulatore; Windows 10 e altre marche di telefono sono da provare.'],
  },
  {
    slug: 'easyconnect', nome: 'EasyConnect', col: ['#ff8a4c', '#2a1206', '#ffffff'],
    frase: 'Le app del telefono, in finestra sul PC.',
    cosa: 'Apre le app del telefono Android in finestre vere sul PC, mentre il telefono resta nero. Da lì leggi notifiche e messaggi e rispondi, e passi appunti, foto e file.',
    sis: ['win', 'android', 'web'], pacchetti: ['easyconnect-win', 'easyconnect-apk'],
    primo: {
      win: [FIRMA_WIN, 'Quando Windows lo chiede, consenti l’accesso alla rete. Se la rete di casa è impostata come pubblica, spunta anche quella.', 'Dal telefono inquadra il codice mostrato nella finestra: Android scarica l’app, gli altri aprono il browser. L’avviso sul certificato è previsto: è quello creato dal tuo PC.', 'Conferma solo se il codice a sei cifre è uguale sui due schermi.', 'Per aprire un’app: scheda App, un clic. Se il telefono ha un PIN o l’impronta, la prima volta sbloccalo tu.', 'Se chiudi la finestra resta attivo vicino all’orologio. Per uscire: clic destro sull’icona, Esci.'],
      android: [FONTE_APK, 'Il PC compare da solo se è sulla stessa rete. Confronta il codice e conferma.', 'Accendi quello che ti serve: ogni funzione chiede il suo permesso solo in quel momento. Per aprire le app dal PC basta «Controllo dal PC».', 'Se Android parla di impostazioni con limitazioni: Info app, i tre puntini in alto, Consenti impostazioni con limitazioni. Succede una volta sola.'],
    },
    novita: { v: '1.4', voci: ['Il telefono resta tuo: toccalo, o premi il tasto di accensione, e si riaccende. Torna nero solo quando clicchi di nuovo su una sua finestra dal PC.', 'Con più app aperte basta un clic: la finestra in pausa si riattiva e il clic arriva subito all’app.', 'WhatsApp, Telegram, YouTube, Gmail e altre app che esistono anche per computer si possono aprire direttamente sul PC, più di una insieme.', 'Sul PC apri il file nuovo: prende il posto di quello vecchio e tiene dispositivi e impostazioni.', 'Sul telefono scarica l’app un’ultima volta, poi riaccendi «Controllo dal PC», che Android spegne. Dalle prossime versioni basta premere «Aggiorna» sul PC.'] },
    limiti: ['Telefono e PC devono stare sulla stessa rete: da fuori casa non si collega.', 'Dal browser, senza app, ci sono file, testo e trackpad.', 'Mentre usi un’app dal PC il telefono è sbloccato, anche se nero: la schermata di blocco compare solo se era fermo da più di due minuti. Prima, chi lo prende in mano può usarlo. Quando ti allontani blocca anche il PC, con Win+L.', 'Google Play Protect può bloccare l’installazione, perché l’app può leggere SMS e notifiche, usa l’accessibilità e può installare i propri aggiornamenti. Se ti succede, segnalacelo.', 'È viva un’app del telefono per volta: le altre finestre aspettano ferme, finché non ci clicchi. Per i video premi il fulmine nella barra della finestra: è più fluido e ha l’audio, ma chiede conferma sul telefono e lo tiene acceso.', 'Le app delle banche e i video a pagamento non si lasciano mostrare: la finestra lo dice, e continui sul telefono.', 'Con Android 11, 12 e 13 si vede tutto lo schermo del telefono, che resta acceso. Con Android 10 serve anche una conferma.', 'La webcam non compare nell’app Fotocamera di Windows né nei programmi a 32 bit.', 'Provata su un telefono vero con Android 16. L’installazione dal browser, «Aggiorna» dal PC e i video con il fulmine sono provati solo su un telefono simulato. Da provare del tutto: Android dal 10 al 13, altre marche, iPhone e Windows 10.'],
  },
  {
    slug: 'mailmaker', nome: 'MailMaker', col: ['#f7b3c6', '#3a0b20', '#d12f1f'],
    frase: 'Un indirizzo email da usare e buttare.',
    cosa: 'Crea indirizzi email usa e getta, ogni volta con un dominio diverso, raccoglie la posta che arriva e mette in evidenza il codice di verifica. Su Android ti avvisa quando arriva posta. Gli indirizzi restano sul tuo dispositivo finché non li butti.',
    sis: ['web', 'android', 'ios'], pacchetti: ['mailmaker-apk'],
    file: [{ sis: 'web', nome: 'Apri nel browser', url: './app/', req: 'Un browser recente: provata in Edge e Firefox. Non si installa niente.', pagina: true }, { sis: 'ios', nome: 'Apri su iPhone', url: './app/', req: 'Con Safari, da iOS 16.4. Poi si aggiunge alla schermata Home', pagina: true }],
    primo: {
      web: ['Tocca Nuovo indirizzo: è già copiato, incollalo dove serve. Se il sito lo rifiuta, creane un altro.', 'La posta compare da sola. Se c’è un codice, toccalo: è copiato.'],
      ios: [CASA, 'Falla aprire dalla Home: Safari cancella i dati dei siti che non apri da una settimana.', 'Tocca Nuovo indirizzo: è già copiato, incollalo dove serve. Gli avvisi di posta su iPhone non ci sono.'],
      android: [FONTE_APK, 'Tocca Nuovo indirizzo: è già copiato, incollalo dove serve.', 'Tocca la campanella per avere gli avvisi: il codice si copia direttamente dalla notifica. Se usi il risparmio energetico, scegli anche Avvisami sempre.', 'Per passare gli indirizzi a un altro dispositivo: Copia l’elenco, poi incollalo in Personalizza o recupera.'],
    },
    limiti: [IPHONE_FINTO, 'Le caselle sono pubbliche: non c’è password, e chi conosce l’indirizzo può leggerne la posta. Non usarle per account importanti.', 'La posta non aspetta per sempre: un’ora con Guerrilla Mail, 24 ore con Maildrop, tre giorni con InboxKitten, trenta con GrabMail. Quella già arrivata nell’app resta sul tuo dispositivo.', 'A volte una mail ci mette qualche minuto. Gli avvisi su Android sono fitti per dieci minuti dopo che crei un indirizzo, poi uno ogni quarto d’ora circa. Con il risparmio energetico acceso dopo i dieci minuti si fermano, se non scegli Avvisami sempre.', 'Gli avvisi sono provati su un telefono con Android 16. Su iPhone non ci sono: il sistema ferma le pagine in secondo piano.', 'Alcuni siti rifiutano gli indirizzi usa e getta: ci sono 16 domini, prova con il successivo. Gli allegati non si scaricano dall’app.', 'Dipende da quattro servizi gratuiti di altri: se uno chiude, i suoi indirizzi smettono di ricevere. Con GrabMail e InboxKitten una mail vera non è ancora stata provata.'],
  },
  {
    slug: 'iride', nome: 'Iride', col: ['#10142a', '#eef3ff', '#30d1bc'],
    frase: 'Il telefono diventa la webcam del PC.',
    cosa: 'Usa la fotocamera del telefono come webcam in Teams, Zoom o nel browser, in Wi-Fi o con il cavo. Funziona anche con una camera USB collegata al telefono, come una sonda o un endoscopio, e ne salva foto e video. Si accende solo quando un programma la usa.',
    sis: ['win', 'android', 'ios'], pacchetti: ['iride-win', 'iride-apk'],
    file: [{ sis: 'ios', nome: 'Si apre dal PC, con un codice', dalpc: true, req: 'Con Safari, da iOS 16.4, sulla stessa rete Wi-Fi del PC. Non si installa niente' }],
    primo: {
      win: [FIRMA_WIN, 'Il programma non si installa: si apre e basta. Premi Attiva e conferma, serve una volta sola per aggiungere la webcam a Windows.', 'Scegli il telefono nell’elenco: devono stare sulla stessa rete Wi-Fi. Se non compare, scrivi l’indirizzo che vedi nell’app.', 'Nel programma che usi scegli la webcam chiamata Iride. Se chiudi la finestra resta vicino all’orologio.'],
      android: [FONTE_APK, 'Apri Iride e consenti la fotocamera.', 'Quando il PC si collega tocca Consenti: te lo chiede una volta per ogni computer.', 'Per una camera USB serve un adattatore OTG. Collegala, e Iride passa da sola alla voce USB.'],
      ios: ['Sul PC, alla voce iPhone, premi Codice. Se Windows chiede di Iride nel firewall, accetta.', 'Inquadra il codice con la fotocamera. Contiene una chiave: non mostrarlo ad altri.', 'Safari avvisa che il certificato non è riconosciuto, perché lo crea il tuo PC: tocca Mostra dettagli, poi Visita questo sito web.', 'Tocca Attiva la fotocamera e lascia la pagina aperta.'],
    },
    novita: { v: '1.3', voci: ['Dalle camere USB si scattano foto e si registra: sul telefono finiscono nella galleria, sul PC in Immagini e Video, sempre nella cartella Iride.', 'Anche l’iPhone fa da webcam: inquadri un codice sul PC e si apre Safari.', 'La finestra del PC si legge bene anche quando è molto stretta.', 'Per aggiornare: sul telefono installa sopra; sul PC esci dall’icona vicino all’orologio e sostituisci il file. Permessi, computer autorizzati e webcam restano.', 'Hai ancora SecCam sul PC? Chiudila, apri Iride, elimina il file vecchio e scegli di nuovo la webcam nei tuoi programmi.'] },
    limiti: ['La webcam richiede Windows 11, il telefono Android 9 o successivo e un processore a 64 bit.', 'Solo video, senza audio, anche nelle registrazioni. Da Android non è cifrato: evita le reti Wi-Fi pubbliche.', 'Su iPhone, a schermo spento o cambiando app la fotocamera si ferma e riparte quando torni. Le camere USB lì non si possono usare.', 'Un solo PC per volta. Una camera USB occupa la porta del telefono, quindi il PC si collega in Wi-Fi.', 'Le camere USB devono essere di tipo UVC, con video MJPEG o YUY2. Risoluzioni e regolazioni dipendono dalla camera.', 'Con il cavo tra telefono e PC serve il tethering USB, oppure il debug USB con adb installato sul PC.', 'Alcuni produttori, come Realme, non lasciano usare il grandangolo alle altre app.', 'Provata in Wi-Fi fino a 1080p e con una sonda USB vera, su un solo telefono Android e un solo PC. Da provare: un iPhone vero, foto e registrazioni con una camera USB vera, il cavo tra telefono e PC e i singoli programmi, come Teams, Zoom, OBS e i browser.'],
  },
  {
    slug: 'specchio', nome: 'Specchio', col: ['#0b0c0e', '#eef1f4', '#9fb4c8'],
    frase: 'Lo schermo del PC su qualsiasi altro schermo.',
    cosa: 'Trasmette lo schermo di Windows nella rete di casa. Chi guarda apre un indirizzo nel browser: televisore, telefono, tablet, console o un altro computer.',
    sis: ['win', 'web', 'android', 'ios'], pacchetti: ['specchio-win'],
    file: [{ sis: 'android', nome: 'Si apre dal PC, con il QR', dalpc: true, req: 'Con Chrome, sulla stessa rete Wi-Fi del PC. Non si installa niente' }, { sis: 'ios', nome: 'Si apre dal PC, con il QR', dalpc: true, req: 'Con Safari, sulla stessa rete Wi-Fi del PC. Non si installa niente' }],
    primo: {
      win: [FIRMA_WIN, 'Premi Trasmetti e consenti l’accesso alla rete.', 'Chi guarda inquadra il QR oppure scrive indirizzo e codice di quattro cifre.'],
      android: ['Sul PC apri Specchio e premi Trasmetti: compare il QR.', 'Inquadralo con la fotocamera e apri il collegamento: lo schermo del PC compare da solo.', 'Tocca il video: compaiono i pulsanti Schermo intero e Attiva audio.'],
      ios: ['Sul PC apri Specchio e premi Trasmetti: compare il QR.', 'Inquadralo con la fotocamera e apri il collegamento: lo schermo del PC compare da solo.', 'Per l’audio tocca il video, poi Attiva audio.', 'Per lo schermo intero tocca Condividi, Aggiungi alla schermata Home: dall’icona scrivi il codice e tocca Guarda. Se l’indirizzo del PC cambia, l’icona va rifatta.'],
    },
    novita: { v: '0.1.2', voci: ['Chi guarda dal telefono può mettere la pagina nella schermata Home e vedere il PC a schermo intero, anche su iPhone.'] },
    terzi: ['Contiene i crate cssparser, selectors, dtoa-short e option-ext, con licenza MPL-2.0, non modificati: il loro codice è su crates.io.'],
    limiti: ['Trasmette solo da Windows; riceve da ogni dispositivo con un browser recente.', 'È solo visione: mouse e tastiera non tornano indietro. Lo schermo di un iPhone non si può trasmettere.', 'I contenuti protetti, come Netflix, appaiono neri.', 'Usalo in reti di cui ti fidi: la pagina passa in HTTP semplice.', 'Provato finora con due copie sullo stesso PC: con telefoni e TV è da provare. Se lo usi, raccontaci com’è andata.'],
  },
  {
    slug: 'mscleaner', nome: 'MsCleaner', col: ['#ffe85e', '#17191f', '#ffe85e'],
    frase: 'Windows pulito, con un file da un mega.',
    cosa: 'Toglie file inutili, pubblicità e telemetria da Windows, ti disiscrive dalle newsletter e riduce i consumi del PC. Un solo file, niente da installare, e ogni modifica si annulla.',
    sis: ['win'], pacchetti: ['mscleaner-win'],
    primo: {
      win: [FIRMA_WIN, 'Si apre senza permessi di amministratore: solo per le voci con lo scudo Windows chiede conferma.', 'Prima di ogni modifica salva il valore originale: Impostazioni, Annulla tutto riporta il PC com’era.'],
    },
    limiti: ['È in arrivo perché le voci con lo scudo (servizi, criteri di sistema, punto di ripristino) non sono ancora state provate sul serio.', 'Non tocca di proposito Defender, firewall e Windows Update, e non pulisce il registro.', 'La posta funziona con Gmail, Yahoo, iCloud e gli altri provider IMAP, non con Outlook.com e Microsoft 365.', 'L’antivirus è spento finché non lo accendi, e affianca Defender: non lo sostituisce.', 'Due linee sommate aiutano i browser e i download in più parti, non un singolo flusso.'],
  },
  {
    slug: 'screencare', nome: 'ScreenCare', col: ['#0e1116', '#e9edf3', '#39d0ff'],
    frase: 'Il telefono in TV, nel formato della TV.',
    cosa: 'Trasmette siti e schermo del telefono alla TV in 16:9, così i video riempiono lo schermo. Lo stesso file fa da trasmettitore e da ricevitore.',
    sis: ['android', 'tv'], pacchetti: ['screencare-apk'],
    primo: {
      android: [FONTE_APK, 'Installa lo stesso file anche sulla Google TV, per esempio con un’app che invia file alla TV.', 'Apri ScreenCare sui due schermi: la TV compare da sola nell’elenco.'],
    },
    limiti: ['Non può mostrare contenuti protetti (Netflix, Prime Video, Disney+).', 'Aprire un’app sulla TV lasciando libero il telefono funziona solo con TV Miracast.', 'Provata finora con due dispositivi Android, non ancora su una Google TV reale: se la provi, facci sapere.'],
  },
  {
    slug: 'remoteio', nome: 'RemoteIO', col: ['#1b0533', '#ffe9c9', '#ff5a1f'],
    frase: 'Mouse, tastiera e telecomando nel telefono.',
    cosa: 'Il telefono Android comanda il PC come mouse e tastiera e la TV come telecomando, via Bluetooth, Wi-Fi o infrarossi.',
    sis: ['android', 'win'], pacchetti: ['remoteio-apk', 'remoteio-win'],
    primo: {
      android: [FONTE_APK, 'Con il Bluetooth sul PC non serve installare niente: tocca Collega un PC e poi aggiungi il telefono dalle impostazioni di Windows.', 'Se telefono e PC erano già associati, prima rimuovi il telefono dal PC.'],
      win: [FIRMA_WIN, 'Serve solo per il collegamento in Wi-Fi.', 'Controlla che il codice sia uguale sui due schermi.'],
    },
    limiti: ['Con il Bluetooth si collega un dispositivo alla volta, e solo con l’app aperta.', 'In Wi-Fi Windows non lascia comandare le finestre aperte come amministratore. In Bluetooth sì.', 'Una TV spenta del tutto di solito si accende solo con Bluetooth o infrarossi.', 'È la prima versione, provata finora solo in simulazione: con TV, adattatori a infrarossi e Bluetooth veri è da provare. Se la usi, raccontaci com’è andata.'],
  },
  {
    slug: 'ponte', nome: 'Ponte', col: ['#c6f44c', '#14180d', '#4f7f0d'],
    frase: 'Il PC di casa, a portata di telefono.',
    cosa: 'Vedi e usi il PC dal telefono o da un altro PC: schermo, audio, mouse, tastiera e appunti. Il collegamento è diretto e cifrato, senza account e senza un’azienda in mezzo.',
    sis: ['win', 'android'], pacchetti: ['ponte-win', 'ponte-apk'],
    attenzione: ['È la prima versione per tutti', 'Con un telefono Android 16 e un PC Windows 11 sulla stessa rete Wi-Fi funziona: lì abbiamo provato la 1.0.2, e la 1.0.3 aggiunge solo un avviso. Da fuori casa, con i dati mobili, sono state provate solo le versioni precedenti. Restano da provare due PC fisicamente diversi, le schede video Intel, Android 10, 11 e 12 e il passaggio da Wi-Fi a dati mobili mentre sei collegato. Con le schede AMD è provata solo in parte, e l’audio del PC sul telefono nessuno l’ha ancora ascoltato davvero.'],
    novita: { v: '1.0.3', voci: ['Se un telefono si può solo guardare, la finestra sul PC dice perché e cosa toccare per comandarlo. Prima i clic non facevano nulla, senza una spiegazione.', 'Basta aggiornare il PC. Gli abbinamenti restano.', 'Dalla 1.0.2 «Interrompi» manda via davvero chi è collegato, che per un minuto non può rientrare.'] },
    primo: {
      win: [FIRMA_WIN, 'Ponte resta vicino all’orologio e risponde solo ai dispositivi che abbini tu.', 'Se Windows chiede se far passare Ponte nella rete, accetta per le reti private: così in casa funziona anche senza Internet.', 'Scegli Aggiungi dispositivo: compaiono un codice QR e sei cifre.'],
      android: [FONTE_APK + ' Play Protect può chiedere conferma, perché l’app non arriva dal Play Store.', 'Tocca + e inquadra il codice che vedi sul PC. Se sei sulla stessa rete puoi anche scrivere le sei cifre.', 'Un dito muove il puntatore e un tocco fa clic. Tenere premuto fa clic destro. Per trascinare tocchi due volte e muovi il dito; con due dita scorri e ingrandisci, con tre apri la tastiera.', 'Vuoi controllare il telefono dal PC? In Ponte scegli «Fatti controllare», poi tocca anche «Tocchi e testo» e attiva Ponte in Accessibilità. Senza questo passaggio dal PC si può solo guardare.'],
    },
    limiti: ['Un PC spento o in sospensione non si raggiunge. Se è bloccato o chiede un’autorizzazione da amministratore, da lontano non lo vedi e non lo sblocchi.', 'Il collegamento diretto può non riuscire se tutte e due le reti sono molto chiuse, per esempio due telefoni su certe reti mobili.', 'Per trovarsi da fuori casa i due dispositivi usano servizi pubblici gratuiti: vedono l’indirizzo Internet e messaggi cifrati, mai schermo, audio e tasti.', 'Dal telefono gli appunti passano con un pulsante, non da soli.', 'Quando guardi il telefono dal PC, una notifica in sovrimpressione può fermare l’immagine per qualche secondo: Android le protegge mentre lo schermo è condiviso.', 'Sulle edizioni N di Windows serve prima il Media Feature Pack, gratuito, di Microsoft.', 'La cifratura usa librerie conosciute, ma nessuno di esterno ha ancora controllato il progetto.'],
  },
  {
    slug: 'pockettv', nome: 'PocketTV', col: ['#f0503f', '#fff4e2', '#1a0d0b'],
    frase: 'La TV in diretta, con i numeri al posto giusto.',
    cosa: 'Televisione in diretta su PC, telefono e TV box: canali nazionali e della tua regione, guida e pausa sulla diretta.',
    sis: ['win', 'android', 'tv'], pacchetti: ['pockettv-win', 'pockettv-apk'],
    primo: {
      win: [FIRMA_WIN, 'Scegli la regione: arrivano i canali locali.', 'Frecce per cambiare canale, numeri per saltare, F per lo schermo intero.'],
      android: [FONTE_APK, 'Su TV box e Google TV usa il telecomando: su e giù cambiano canale, OK apre la lista.'],
    },
    limiti: ['I canali arrivano da elenchi pubblici: alcuni possono sparire o cambiare indirizzo.', 'La versione da scaricare non comprende Rai e La7, che non offrono un collegamento libero.', 'Non funziona sulle TV Samsung e LG, che non installano app Android.'],
  },
  {
    slug: 'obdmaster', nome: 'OBD Master', col: ['#ffb000', '#17110a', '#d4180f'],
    frase: 'La spia è accesa. Ora scopri perché.',
    cosa: 'Diagnosi dell’auto dal telefono, con un adattatore OBD generico: legge gli errori delle centraline, li spiega e mostra i dati del motore dal vivo. Pesa meno di una foto.',
    sis: ['android', 'ios'], pacchetti: ['obdmaster-apk'],
    file: [{ sis: 'ios', nome: 'Apri su iPhone', url: './app/', req: 'Con Safari. Spiega i codici di errore e fa provare tre auto simulate: non si collega alla tua', pagina: true }],
    primo: {
      android: [FONTE_APK, 'Inserisci l’adattatore nella presa OBD e accendi il quadro, a motore spento.', 'Tocca Collega adattatore e consenti il Bluetooth. Se l’auto non viene trovata, tocca «Condividi il registro». Senza auto puoi provare quella dimostrativa.', 'Tocca Scansiona tutte le centraline: legge soltanto, non modifica nulla. In Cosa puoi fare vedi che cosa permettono la tua auto e il tuo adattatore.'],
      ios: [CASA, 'Scrivi un codice di errore, per esempio P0301, oppure incolla un rapporto: l’app spiega che cosa vuol dire. Funziona anche senza rete.', 'Le auto che vedi sono simulate. Per leggere la tua serve la versione Android.'],
    },
    attenzione: ['Su un’auto vera non ha ancora funzionato.', 'Nella prima prova l’adattatore si è collegato, ma l’auto non è stata trovata. La 1.0.3 rifà quella ricerca, però è provata solo con auto e adattatori simulati. Se la provi, accendi il quadro prima di collegarti, a motore spento e auto ferma, e fai solo la scansione. Lascia spente le modifiche: una scrittura sbagliata può mettere fuori servizio una centralina. Poi raccontaci com’è andata.'],
    novita: { v: '1.0.3', voci: ['Cerca l’auto in un altro modo, adatto anche agli adattatori economici: lascia provare l’adattatore, poi prova le reti una alla volta.', 'Se l’auto non risponde spiega il motivo più probabile, e «Condividi il registro» serve a capire che cosa è successo.', 'Riconosce le Volkswagen fino al 2008 circa con la diagnosi sulla vecchia linea K. Provato solo su un’auto simulata.', 'Si installa sopra la versione che hai, senza disinstallare niente.'] },
    limiti: ['Da iPhone non legge l’auto: Safari non può parlare con gli adattatori. Provata solo su un telefono simulato.', 'Gli errori del motore si leggono su quasi tutte le auto. Quelli di ogni centralina sul gruppo Volkswagen dal 2004 in poi, e sulle altre marche che usano lo standard UDS.', 'Cancellare gli errori è sempre possibile, anche con le modifiche spente: su airbag, freni e sterzo chiede di scorrere per confermare. Non si annulla, e azzera le prove sulle emissioni: non farlo poco prima di una revisione.', 'Le modifiche partono spente e valgono solo per Volkswagen, Audi, Seat e Škoda dal 2010 circa. Dal 2020 circa la protezione SFD ne blocca molte.', 'Airbag, freni, sterzo, cruise adattivo, immobilizer, avviamento e alta tensione non si possono modificare. Motore, cambio, trazione, fari, telecamera anteriore, chiamata di emergenza, tachigrafo e altre centraline delicate sì: l’app spiega il rischio e chiede di scorrere per confermare. Lasciale stare, se non sai esattamente cosa fai.', 'Durante una modifica: batteria carica, adattatore fermo, app aperta. Se compare «Esito incerto», spegni e riaccendi il quadro e ricontrolla il valore.', 'Codifiche e adattamenti si annullano da Cronologia, ma i valori di prima stanno solo sul telefono: disinstallando l’app si perdono. Le prove degli attuatori non si annullano.', 'Ogni modifica lascia una data nella centralina, anche se poi la annulli: può contare per la garanzia.', 'Il registro proposto quando l’auto non viene trovata non contiene il numero di telaio: puoi mandarlo. La cronologia e il registro delle Impostazioni sì: non allegarli alle segnalazioni su GitHub, che sono pubbliche.', 'Eseguita finora solo su Android 14 e 16. Non è collegata a Volkswagen, OBDeleven o Elm Electronics.'],
  },
  {
    slug: 'rectask', nome: 'RecTask', col: ['#15171c', '#eceef2', '#e5484d'],
    frase: 'Registra quello che fai. Poi lo rifà.',
    cosa: 'Registra mouse, tastiera o tocchi e li ripete quante volte vuoi. Fa anche da autoclicker. Due app native, senza Internet.',
    sis: ['win', 'android'], pacchetti: ['rectask-win', 'rectask-apk'],
    primo: {
      win: [FIRMA_WIN, 'F8 registra, F9 ripete, F10 clicca da solo. Uno qualsiasi dei tre ferma tutto.', 'La registrazione contiene i tasti premuti, password comprese: se non ti servono, togli la spunta alla tastiera.'],
      android: [FONTE_APK, 'Premi Attiva e accendi RecTask nell’elenco dell’Accessibilità.', 'Se l’interruttore è grigio: Impostazioni, App, RecTask, menu, Consenti impostazioni con limitazioni.'],
    },
    limiti: ['Le posizioni sono quelle dello schermo: per ripetere bene, le finestre devono stare dov’erano.', 'Sul telefono due tocchi quasi attaccati possono sfuggire: in quel caso compare un avviso.'],
  },
  {
    slug: 'sint', nome: 'Sint', col: ['#d3d6d9', '#15161a', '#ff9d2e'],
    frase: 'Volume, microfono ed equalizzatore accanto all’orologio.',
    cosa: 'Un’icona vicino all’orologio di Windows con batteria delle cuffie, volume, microfono, mixer per ogni app ed equalizzatore a dieci bande.',
    sis: ['win'], pacchetti: ['sint-win', 'sint-zip'],
    primo: {
      win: [FIRMA_WIN, 'Sint si installa da solo, senza permessi di amministratore, e parte con Windows. Si disattiva dal pannello.', 'Se l’icona finisce nel menu nascosto, trascinala sulla barra.'],
    },
    limiti: ['Batteria ed equalizzatore dentro le cuffie: provati con le SteelSeries Arctis Nova 5. Altri modelli sono previsti, ma non ancora provati.', 'Volume, microfono e mixer funzionano con qualsiasi dispositivo audio.', 'L’equalizzatore è dentro le Nova 5; con le altre cuffie serve Equalizer APO. Quello del microfono usa VB-CABLE.', 'Sulle Nova 5 porta al massimo il volume del microfono salvato nelle cuffie, e quel valore resta anche se disinstalli Sint.', 'Provato su Windows 11. Su Windows 10 dovrebbe andare, ma non è ancora stato verificato.'],
  },
  {
    slug: 'risacca', nome: 'Risacca', col: ['#ff8a6b', '#06222b', '#fff3e2'],
    frase: 'La musica va e viene, come le onde.',
    cosa: 'Un lettore musicale per Android e Windows: i tuoi file, il catalogo libero di Audius, le radio, le playlist fatte altrove e i testi a tempo, parola per parola. È un progetto personale: qui si può solo guardare.',
    sis: ['android', 'win'], privata: 'Risacca è un progetto personale: usa servizi musicali che non permettono di distribuire un’app così. Per questo qui si può solo guardare.',
    limiti: ['Le canzoni famose suonano con il lettore ufficiale di YouTube, che resta sempre in vista: a schermo spento si ferma. Qualche video non si può incorporare, e la coda lo salta.', 'Immersivo ha lampi e luci veloci: la prima volta avvisa, e si possono togliere.', 'Telefono e PC si sincronizzano sulla stessa rete di casa, con un server che accendi tu. I dati viaggiano senza cifratura.', 'Da un link di Spotify arrivano al massimo 100 brani, da YouTube 15.', 'C’è anche una versione web per iPhone, che vuole quel server acceso sul PC. Non è mai stata provata su un iPhone vero.', 'Le parti senza musica dei video si saltano con i dati di SponsorBlock, licenza CC BY-NC-SA 4.0.', 'Di Nottiluca, il gioco, qui c’è un assaggio: cinque brani scritti apposta, tutti da suonare. «Summer» suona dal lettore ufficiale di YouTube, che si carica solo se lo fai partire.'],
  },
  {
    slug: 'voicerust', nome: 'VoiceRust', col: ['#ff6a3d', '#1a0a06', '#2ee6c5'],
    frase: 'Trentanove voci e una soundboard in un solo file.',
    cosa: 'Cambia la voce in tempo reale e suona gli effetti con le scorciatoie, anche con un gioco in primo piano. Nessun account e nessuna telemetria. Su iPhone cambia la voce alle registrazioni.',
    sis: ['win', 'ios'], pacchetti: ['voicerust-win'],
    file: [{ sis: 'ios', nome: 'Apri su iPhone', url: './app/', req: 'Con Safari. Registri, scegli una delle 39 voci e condividi', pagina: true }],
    primo: {
      win: [FIRMA_WIN, 'Per farti sentire su Discord o in gioco serve un microfono virtuale: VoiceRust lo installa per te da Impostazioni, scaricando VB-CABLE dal sito ufficiale.', 'Nel programma che usi scegli il microfono chiamato VoiceRust.', 'Se chiudi la finestra continua a funzionare vicino all’orologio: per spegnerlo, tasto destro sull’icona, poi Esci.'],
      ios: [CASA, 'Tocca il cerchio e registra, al massimo due minuti, oppure scegli un file audio.', 'Tocca una voce: la senti subito, poi la condividi o salvi il file.'],
    },
    terzi: ['Contiene i crate symphonia e option-ext, con licenza MPL-2.0, non modificati: il loro codice è su crates.io.'],
    limiti: ['Su iPhone niente tempo reale: il sistema non lascia cambiare la voce nelle chiamate o dentro altre app. Provata solo su un telefono simulato, non ancora su uno vero.', 'Le voci che cambiano il tono aggiungono circa 30 millesimi di secondo di ritardo.', 'Niente clonazione di voci: solo effetti sul segnale.', 'L’icona vicino all’orologio, i suoni di conferma e l’editor dei suoni sono appena arrivati: se qualcosa non va, segnalacelo.'],
  },
  {
    slug: 'seccamera', nome: 'SecCamera', col: ['#0c110e', '#d7e6d2', '#ff4b3e'],
    frase: 'Il registratore delle tue telecamere, in casa tua.',
    cosa: 'Registra in continuo le telecamere di casa su un mini PC e le mostra nel browser. Tiene gli ultimi giorni e sovrascrive i più vecchi.',
    sis: ['win', 'web', 'android', 'ios'], pacchetti: ['seccamera-win'],
    file: [{ sis: 'android', nome: 'Si apre dal PC, con la password', dalpc: true, req: 'Con Chrome, sulla stessa rete Wi-Fi del PC. Non si installa niente' }, { sis: 'ios', nome: 'Si apre dal PC, con la password', dalpc: true, req: 'Con Safari. Il video dal vivo vuole iOS 17.1: con uno più vecchio vedi un’immagine ogni due secondi' }],
    primo: {
      win: [FIRMA_WIN, 'Doppio clic e si apre una pagina nel browser. Premi Scopri camere, oppure Aggiungi e incolla l’indirizzo RTSP.', 'Lascia aperta la finestra nera: se la chiudi, smette di registrare.', 'Serve ffmpeg: se manca, la pagina spiega come installarlo e non scarica niente da sola.', 'Di serie la vedi solo da quel PC. Per aprirla dal telefono imposta una password.'],
      android: ['Sul PC apri Impostazioni, attiva «Consenti l’accesso dalla rete di casa», scegli una password e salva. Se Windows chiede del firewall, consenti solo le reti private.', 'Lì sotto compare l’indirizzo da aprire: scrivilo in Chrome sul telefono ed entra con la password.', 'Per ritrovarla, dal menu di Chrome crea una scorciatoia nella schermata Home.'],
      ios: ['Sul PC apri Impostazioni, attiva «Consenti l’accesso dalla rete di casa», scegli una password e salva. Se Windows chiede del firewall, consenti solo le reti private.', 'Lì sotto compare l’indirizzo da aprire: scrivilo in Safari sul telefono ed entra con la password.', 'Tocca Condividi, Aggiungi alla schermata Home: da lì si apre come un’app.'],
    },
    novita: { v: '1.1.1', voci: ['Le registrazioni restano leggibili anche se il PC si spegne di colpo: prima si perdeva il pezzo in corso, fino a dieci minuti.', 'Dal telefono si entra con la password scritta nella pagina, che ora si può mettere nella schermata Home, anche su iPhone.'] },
    limiti: ['Funziona con telecamere RTSP e ONVIF, cioè quasi tutte quelle da rete.', 'Registra solo il video, senza audio.', 'Il collegamento dal telefono non è cifrato: usalo solo in casa, o con una VPN.', 'Se il video di una telecamera non si vede, aggiungila scegliendo «Converti in H.264».', 'Provata con un flusso RTSP di prova, non ancora con una telecamera vera né su un telefono vero.'],
  },
  {
    slug: 'foglio', nome: 'Foglio', col: ['#0a62f0', '#ffffff', '#b9d6ff'],
    frase: 'Inquadri un foglio, esce un PDF firmato.',
    cosa: 'Scanner per Android e iPhone: trova i bordi del foglio, lo raddrizza, toglie ombre e dita, lo firma e crea il PDF. Su Android legge anche il testo.',
    sis: ['android', 'ios'], pacchetti: ['foglio-apk'],
    file: [{ sis: 'ios', nome: 'Apri su iPhone', url: './app/', req: 'Con Safari, da iOS 16.4. Poi si aggiunge alla schermata Home', pagina: true }],
    primo: {
      android: [FONTE_APK, 'Inquadra il documento: quando i bordi sono sicuri scatta da solo.', 'Il riconoscimento del testo scarica il suo modello da Google Play Services la prima volta.'],
      ios: [CASA, 'Fallo prima di scansionare: fuori dalla Home, Safari cancella i documenti se non apri la pagina per una settimana.', 'Inquadra il documento: quando i bordi sono sicuri scatta da solo. Per tenere il PDF tocca Condividi, poi Salva su File.'],
    },
    novita: { v: '1.2', voci: ['Le dita che tengono il foglio, e la loro ombra, spariscono senza lasciare sbavature, con ogni carnagione.', 'Su 48 casi di prova ne escono puliti 47: con la 1.1 erano 11.', 'C’è anche per iPhone, da Safari.'] },
    limiti: [IPHONE_FINTO, 'Su iPhone mancano il riconoscimento del testo, l’importazione dei PDF e il blocco con Face ID. In una finestra privata di Safari i documenti non si salvano: aprila in una normale.', 'Quello che un dito copre non si può ricostruire: può mancare qualche lettera proprio lì accanto.', 'Su Android il testo ricercabile e lo scanner preciso usano Google Play Services.', 'Con ombre forti, o con un foglio quasi del colore del tavolo, un lato può venire storto: si sistema a mano trascinando gli angoli.', 'Il ritaglio e la rimozione delle dita sono provati su foto salvate, non ancora con la fotocamera dal vivo.'],
  },
  {
    slug: 'lume', nome: 'Lume', col: ['#0d1d21', '#fff1d6', '#ffb45c'],
    frase: 'Le luci e le prese di casa, senza passare dal cloud.',
    cosa: 'Trova strisce LED, lampadine, prese e sensori smart via Bluetooth e Wi-Fi e li comanda direttamente, dal telefono o dal PC. Per le prese mostra i consumi e quanto ti costano.',
    sis: ['android', 'win'], pacchetti: ['lume-apk', 'lume-win'],
    primo: {
      android: [FONTE_APK, 'Avvia la ricerca: Lume cerca i dispositivi vicini, in Bluetooth e sulla rete di casa.', 'Smart Life e Tapo ubbidiscono solo a chi ha la loro chiave o il loro account: l’app spiega come fare, una volta sola.'],
      win: [FIRMA_WIN, 'Non si installa: si apre con un doppio clic.', 'Per avere gli stessi dispositivi del telefono: un codice di sei cifre, una volta sola.'],
    },
    limiti: ['È in arrivo perché finora ha comandato solo dispositivi simulati: con luci e prese vere, e in Bluetooth, è ancora da provare.', 'Telefono e dispositivi Wi-Fi devono stare sulla stessa rete di casa.', 'La stima della spesa usa il prezzo dell’energia che imposti tu.'],
  },
  {
    slug: 'calco', nome: 'Calco', col: ['#d5dce3', '#0a1a33', '#0a6cff'],
    frase: 'Giri intorno a un oggetto, ottieni il modello 3D.',
    cosa: 'Scansione 3D con la sola fotocamera del telefono: giri intorno a un oggetto, Calco costruisce la superficie e la esporta in millimetri.',
    sis: ['android'], pacchetti: ['calco-apk'],
    primo: {
      android: [FONTE_APK, 'Appoggia l’oggetto su un tavolo con un po’ di trama e luce uniforme.', 'Fai un giro all’altezza dell’oggetto, uno più in alto e qualche ripresa da sopra.'],
    },
    limiti: ['È in arrivo perché la versione 1.0 sbagliava molto le forme. La 1.1 ha un motore nuovo, e prima di tornare qui deve riuscire in una scansione vera.', 'Se hai già la 1.0, non fidarti dei suoi modelli: la prossima versione si installerà sopra.', 'Serve un telefono compatibile con ARCore e con la sua stima della profondità.', 'Gli oggetti lucidi, trasparenti o neri riescono peggio.'],
  },
  {
    slug: 'alzato', nome: 'Alzato', col: ['#e2eae5', '#0f2a22', '#f5b400'],
    frase: 'Disegni la pianta, esce la casa.',
    cosa: 'Planimetrie, arredo in 3D, render fotorealistici e video girati in automatico, tutto sul tuo dispositivo. Parti da un disegno, dalla planimetria in foto o in PDF, o da un video della stanza: nessun server, nessun account.',
    sis: ['web', 'android', 'ios'], pacchetti: ['alzato-html', 'alzato-apk'],
    file: [{ sis: 'web', nome: 'Apri nel browser', url: './app/', req: 'Edge, Chrome o Firefox aggiornati. Meglio su un PC, con lo schermo grande.', pagina: true }, { sis: 'ios', nome: 'Apri su iPhone', url: './iphone/', req: 'Con Safari, da iOS 16.4. Poi si aggiunge alla schermata Home', pagina: true }],
    primo: {
      web: ['Scegli da dove partire: disegno, planimetria in foto o PDF, video, oppure una casa già arredata.', 'Se importi una pianta, controllala sopra il foglio: tocca quello che non torna, poi scrivi una misura che conosci, o due se la foto era presa di lato.', 'Passa da Pianta a 3D: Cammina ti porta dentro, Da fuori mostra la casa intera con il giardino. In Render ti fermi su un’inquadratura e l’immagine si definisce da sola.', 'In Video scegli il tipo di ripresa e premi Crea il video. La prima volta il motore può metterci anche mezzo minuto ad accendersi: vale per ogni browser, poi parte subito.', 'Il progetto resta in questo browser. Per spostarlo: menu del progetto, Salva una copia su file.'],
      android: [FONTE_APK, 'L’app non ha il permesso di usare Internet: tutto resta sul telefono.'],
      ios: [CASA, 'Fallo prima di cominciare un progetto: l’app nella Home ha un archivio suo, separato da Safari.', 'Per portare un progetto sul PC: menu del progetto, Salva una copia su file.'],
    },
    novita: { v: '1.7', voci: ['I nomi delle stanze non si coprono più: restano dentro la loro stanza a qualunque ingrandimento, anche nella tavola da stampare. Sul telefono la pianta si apre più grande.', 'Le foto prese di lato si raddrizzano da sole, anche se il foglio esce in parte o si vede solo la pianta.', 'Due misure invece di una: la prima mette in scala tutto, la seconda, nell’altro verso, corregge solo quello.', 'Sbaglia meno anche sui disegni dritti, soprattutto con muri grigi o sottili e foto sfocate.', 'Dalla 1.6: ogni foglio viene letto tre volte e resta la lettura più convincente. Quando ce n’è una diversa, «Altra lettura» te la mostra.', 'Dalla 1.5: Importa pianta parte da una foto, uno screenshot o un PDF, anche con tutto il foglio intorno. Riconosce muri, porte, finestre, scale, nomi delle stanze e altezza dei soffitti.', 'Dalla 1.5: quello che non torna si corregge toccandolo, e se togli qualcosa per sbaglio c’è Annulla.'] },
    limiti: ['Su iPhone c’è ancora la 1.5.1, provata solo con un telefono simulato e non con uno vero. Lì i render arrivano a 2K, i video a Full HD, e la musica entra nel video solo da iOS 26.', 'Le piante lette da foto, PDF o video vanno sempre controllate, e serve almeno una misura vera. Su 108 foto simulate di disegni inventati, prese anche di lato, ha riconosciuto 974 stanze su 981: sono prove, non piante vere. Se nella foto la pianta è minuscola le scritte non si leggono: fotografala più da vicino.', 'Meglio importare la foto originale, con tutto il foglio. Se la ritagli, larghezza e profondità possono non tornare: scrivi una misura per ogni verso e si sistemano. Dei PDF legge le scansioni: se il disegno è fatto di linee serve uno screenshot.', 'Render, camminata e video usano la scheda video: su un telefono o un PC vecchio ci mettono di più.', 'La 1.7 è provata su PC con Edge e Firefox, le foto di lato solo simulate. Su un telefono Android vero la pianta e la lettura delle planimetrie sono provate con la 1.7, il resto con la 1.5. Mancano ancora Chrome per PC e la creazione di un video dal telefono.', 'In Firefox il video si crea, ma con l’audio in formato Opus, che alcuni programmi non riproducono: per quello meglio Edge.', 'Il giardino serve alle viste e ai video: non entra nella pianta e nel preventivo.', 'I controlli sulle stanze sono indicativi: per pratiche e regolamenti comunali serve un tecnico. I prezzi del preventivo sono d’esempio.', 'I progetti non si sincronizzano tra PC e telefono: si passano con un file.'],
  },
  {
    slug: 'livella', nome: 'Livella', col: ['#17181a', '#f4f6ee', '#c8f04a'],
    frase: 'Venti strumenti di misura in un’app minuscola.',
    cosa: 'Livella, righello, bussola, fonometro, accordatore, metronomo, torcia e altri strumenti in un’unica app, scritta senza librerie.',
    sis: ['android', 'ios'], pacchetti: ['livella-apk'],
    file: [{ sis: 'ios', nome: 'Apri su iPhone', url: './app/', req: 'Con Safari. Sedici strumenti, anche senza rete', pagina: true }],
    primo: {
      android: [FONTE_APK, 'Tieni premuta l’icona per aprire subito Livella, Bussola, Torcia o Righello.'],
      ios: [CASA, 'Quando uno strumento chiede movimento, microfono o posizione, consenti: servono solo a lui.'],
    },
    limiti: [IPHONE_FINTO, 'Su iPhone mancano barometro, luxmetro, metal detector e contapassi. Al posto della torcia c’è lo schermo bianco, e il timer suona solo con l’app aperta.', 'Su Android barometro, luxmetro e metal detector dipendono dai sensori del tuo telefono.', 'Sono strumenti comodi, non certificati: per misure legali o di sicurezza usa quelli veri.'],
  },
  {
    slug: 'penombra', nome: 'Penombra', col: ['#0b1022', '#e3dcc8', '#c59b4f'],
    frase: 'Lo schermo più buio del minimo.',
    cosa: 'Abbassa la luminosità di Android sotto il minimo di sistema, con programmi serali e un riquadro rapido. Quando è spenta non resta niente in esecuzione.',
    sis: ['android'],
    pacchetti: ['penombra-apk'],
    primo: {
      android: [FONTE_APK, 'L’Eclissi funziona subito: al primo uso Penombra chiede di mostrarsi sopra le altre app.', 'La luce extra ridotta si sblocca una volta sola dal computer: il comando è scritto nell’app.'],
    },
    limiti: ['Senza il passaggio dal computer funziona solo il velo nero, l’Eclissi.', 'Google Play Protect può avvisare che l’app si mostra sopra le altre: è proprio il velo.'],
  },
  {
    slug: 'taskmanager', nome: 'Task Manager', col: ['#0b0a0c', '#f5f1ec', '#ff7a3d'],
    frase: 'Cosa sta pesando sul telefono, e come toglierlo.',
    cosa: 'Un task manager per Android in stile Windows: RAM, CPU per core, salute della batteria, app in background e un Boost guidato per chiuderle.',
    sis: ['android'], pacchetti: ['taskmanager-apk'],
    primo: {
      android: [FONTE_APK, 'Consenti l’accesso all’utilizzo: serve per vedere le app usate di recente.', 'La modalità avanzata è facoltativa e si attiva una volta dal computer.'],
    },
    novita: { v: '1.3', voci: ['Libera RAM: un tocco chiude le app ferme, come dopo un riavvio. Con la modalità avanzata, su un telefono vero, ha liberato 1,6 GB.', 'Le app che stai usando e quelle che escludi restano aperte.', 'Libera RAM si aggiunge anche alla tendina delle impostazioni rapide e al monitor nelle notifiche.'] },
    limiti: ['Nella modalità base il Boost è guidato: apre una alla volta le app da chiudere e tu tocchi Forza arresto.', 'La modalità avanzata va riattivata dopo ogni riavvio del telefono. Senza, alcuni valori non si leggono: l’app lo dice invece di inventarli.', 'Il pulsante nella tendina e la chiusura di una sola app sono provati solo su emulatore: se li usi, raccontaci com’è andata.', 'Nato su un realme P3 5G: su altri telefoni qualche voce può cambiare.'],
  },
  {
    slug: 'stipetto', nome: 'Stipetto', col: ['#1a1240', '#f5f3ff', '#ff4fa3'],
    frase: 'Stipendio e spese, un cassetto al mese.',
    cosa: 'Tieni il conto di stipendi e spese: ogni stipendio apre un mese, ogni spesa ci finisce dentro. Legge le ricevute sul telefono, senza Internet.',
    sis: ['android', 'ios'], pacchetti: ['stipetto-apk'],
    file: [{ sis: 'ios', nome: 'Apri su iPhone', url: './app/', req: 'Con Safari, da iOS 16.4. Poi si aggiunge alla schermata Home', pagina: true }],
    primo: {
      android: [FONTE_APK, 'Inserisci il primo stipendio: apre il primo mese.', 'I dati stanno solo sul telefono: ogni tanto fai Altro, Esporta backup.'],
      ios: [CASA, 'Fallo prima di segnare le spese: l’app nella Home ha un archivio suo, separato da Safari.', 'I dati stanno solo sull’iPhone: ogni tanto fai Altro, Esporta backup.'],
    },
    limiti: [IPHONE_FINTO, 'Se disinstalli l’app senza backup, i dati si perdono.', 'Le ricevute non sono nel backup: salvale in Galleria se ti servono.'],
  },
  {
    slug: 'cubaria', nome: 'Cubaria', col: ['#7cc4f2', '#1d2b16', '#8fd16a'],
    frase: 'Un mondo a cubi dentro una pagina sola.',
    cosa: 'Un gioco di costruzione ed esplorazione a blocchi che gira nel browser: animali, meteo, notte, amici e chat vocale di prossimità.',
    sis: ['web', 'ios'],
    file: [{ sis: 'web', nome: 'Gioca adesso', url: 'gioca/', req: 'Browser recente su PC o telefono', pagina: true, gioca: true }, { sis: 'ios', nome: 'Gioca su iPhone', url: './iphone/', req: 'Con Safari. Dalla schermata Home va a schermo intero, anche senza rete', pagina: true }],
    primo: {
      web: ['Crea un mondo e scegli un nome.', 'Tieni premuto C per zoomare, V per parlare agli amici vicini.'],
      ios: [CASA, 'Tieni il telefono in orizzontale: joystick a sinistra per muoverti, trascina a destra per guardare.', 'Da solo giochi anche senza rete. Per entrare nel mondo di un amico serve Internet.'],
    },
    limiti: [IPHONE_FINTO, 'Il mondo resta nel browser che usi: se cancelli i dati del sito, si perde.', 'Se una rete blocca i collegamenti diretti, il gioco va avanti ma la voce no.'],
  },
  {
    slug: 'autobuy', nome: 'AutoBuy EU', col: ['#c8975a', '#1c130a', '#ffd400'],
    frase: 'Aspetta il prezzo giusto e si ferma prima di pagare.',
    cosa: 'Un bot per Windows che segue i prodotti della tua lista e, quando tornano disponibili al tuo prezzo, prepara l’ordine e lo verifica.',
    sis: ['win'], privata: 'AutoBuy usa un account e una carta reali: per questo resta un progetto privato, qui si può solo guardare.',
    limiti: ['Di serie è in prova: arriva al riepilogo dell’ordine e si ferma.', 'Se il negozio chiede una verifica, si mette in pausa e avvisa.'],
  },
];

export const sistemi = { win: 'Windows', android: 'Android', ios: 'iPhone', tv: 'TV', web: 'Browser', linux: 'Linux', nativo: 'Nativo' };

/** Quante app ci sono, in lettere: lo usano la home, le anteprime e il titolo del sito. */
export const quante = ({ 21: 'Ventuno', 22: 'Ventidue', 23: 'Ventitré', 24: 'Ventiquattro', 25: 'Venticinque', 26: 'Ventisei', 27: 'Ventisette', 28: 'Ventotto', 29: 'Ventinove', 30: 'Trenta' })[app.length] || String(app.length);
