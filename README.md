# MyTools

Ventotto app fatte in casa per Android, Windows, TV e browser, ognuna con la sua pagina.

**[lurosso.github.io/mytools](https://lurosso.github.io/mytools/)** · [Segnala un problema](https://lurosso.github.io/mytools/segnala/) · [Richieste per iPhone](https://github.com/lurosso/mytools/issues?q=is%3Aissue+label%3Aiphone) · [Tutti i download](https://github.com/lurosso/mytools/releases)

Il sito è statico e senza librerie: HTML, CSS e JavaScript, con WebGL scritto a mano. Non usa cookie né statistiche. Anche i caratteri dei titoli sono generati da un programma: un solo alfabeto parametrico, una voce variabile per ogni app.

## Com'è fatto

```
src/dati/app.mjs         il catalogo: testi, limiti, primo avvio
src/dati/argomenti.mjs   gli argomenti e le parole con cui si trova ogni app
src/dati/vetrine.mjs     le vetrine: scena, colori, schermate e didascalie di ogni app
src/vetrine/             le schermate, una cartella per app
src/pagine/<app>/        la pagina di ogni app (html, css, js)
src/js/nucleo.js         ciclo di animazione, puntatore, tele 2D e WebGL, qualità adattiva
src/js/galleria.js       la galleria della home e le sue sei disposizioni
src/js/manifesti.js      i manifesti, disegnati da codice
strumenti/carattere.py   genera i caratteri (serve fontTools)
strumenti/costruisci.mjs costruisce il sito in docs/, la cartella pubblicata
```

## Lavorarci

```
node strumenti/servi.mjs          anteprima su http://localhost:4321/mytools/
node strumenti/costruisci.mjs     ricostruisce docs/
```

Le immagini si rigenerano aprendo `/__strumenti/manifesti.html?salva` dal server locale. `/__strumenti/prova.html` apre tutte le pagine a più larghezze e segnala errori e testi che escono dai bordi.

## Aggiungere o aggiornare un'app

1. Aggiungi o modifica la voce in `src/dati/app.mjs` e, se è nuova, il manifesto in `src/js/manifesti.js`, l'icona in `src/dati/icone.mjs`, la voce in `strumenti/carattere.py`, la cartella in `src/pagine/` e, in `src/dati/argomenti.mjs`, l'argomento e le parole con cui cercarla: se mancano, `costruisci.mjs` si ferma e lo dice.
2. Aggiorna versione e file in `strumenti/pacchetti.elenco.json`, poi `node strumenti/pacchetti.mjs .. <app>`: calcola peso e impronta SHA-256 di quella app. Senza nomi le controlla tutte e avvisa se un file è cambiato ma la versione no. In `app.mjs`, `novita` dice cosa cambia.
3. `node strumenti/costruisci.mjs`, poi commit e push: il sito si aggiorna in un paio di minuti.
4. `node strumenti/pubblica.mjs` mostra le release da creare, `node strumenti/pubblica.mjs --fai` le crea con i file.

### Le vetrine con le schermate

Ogni pagina ha una vetrina prima della sezione da scaricare. `src/js/vetrina.js` la mette in scena in uno di cinque modi (`scalinata`, `arco`, `sospeso`, `incastro`, `esploso`), scelto in `src/dati/vetrine.mjs`. Per cambiare o aggiungere una schermata:

1. `python strumenti/schermate.py livella bolla=C:/foto/01.png` la rimpicciolisce e la salva al suo posto.
2. In `vetrine.mjs` aggiungi `['bolla', 'Titolo', 'Una frase.']` alla lista `q` dell'app.

Usa solo dati inventati: niente nomi, indirizzi o messaggi veri. Gli effetti vanno provati anche in Firefox, dove costano caro le ombre sfocate, le sfumature e le maschere su elementi che si muovono.

### Restare fluidi anche sui dispositivi vecchi

Tutto passa da un ciclo solo, in `src/js/nucleo.js`, e ogni pagina segue le stesse regole:

- le misure si leggono con `rett()`, `finestra` e `misure()`, mai dopo aver scritto uno stile nello stesso fotogramma;
- quello che non cambia si dipinge una volta (figurine, ombre, sfondi) e poi si sposta; quando è tutto fermo non si ridisegna niente;
- gli shader si compilano senza fermare la pagina;
- la nitidezza viene prima: ogni scena chiede quanti punti disegnare a `nitidezza()`, che non scende mai sotto quelli dello schermo se il freno non è davvero la scheda grafica. Un PC occupato da altri programmi non è un motivo per sgranare; dove c’è margine si sale a una volta e mezzo, per bordi più lisci;
- le immagini a tutto schermo sono larghe almeno 1920 punti;
- i lavori pesanti e il primo fotogramma delle sezioni più in basso aspettano un momento libero (`poi()`);
- lo spessore delle lettere si anima a gradini (`--gradini`): ogni spessore diverso è un carattere da preparare;
- su quello che si muove, o sotto, niente sfumature grandi e fili fatti con `box-shadow`: in Firefox si rifanno a ogni fotogramma. Al loro posto un'immagine, una tela dipinta una volta o un `outline`;
- numeri e ore si scrivono con `numero()` e `orario()`: la prima chiamata a `toLocaleString` ferma la pagina.

### Le animazioni sono uguali per tutti

Il sito non segue `prefers-reduced-motion`: in Windows gli effetti di animazione si spengono spesso solo per avere un PC più scattante, e le pagine ferme sembravano rotte. Quindi niente regole legate a quella preferenza. Chi vuole davvero fermare tutto usa il pulsante nel piede: la scelta resta nel browser, `html` prende la classe `quieto` e in `nucleo.js` la costante `fermo` diventa vera, quindi ogni scena deve restare leggibile anche così.

Con quell’impostazione il browser scorre a scatti, cento punti per tacca di rotella: le scene legate allo scorrimento usano `corsa()`, che diluisce il salto, e mai la posizione della pagina presa a mano.

### Nottiluca, il gioco dentro la pagina di Risacca

Sta in `src/pagine/risacca/nottiluca/`: `gioco.js` tiene insieme tempo, menu e gesti; `suono.js` i brani e le dissolvenze; `acqua.js` come si muove e si apre l'acqua, canzone per canzone; `pista.js` il disegno; `regole.js` la partita; `film.js` il lettore di YouTube, che si carica solo se qualcuno lo fa partire. Musiche, suoni e livelli sono originali e vengono dal progetto del gioco: per cambiare un brano si copiano insieme il suo mp3 (`suoni/`) e i suoi livelli (`livelli/`), che dicono anche dove gira e dove esplode; i titoli stanno in `brani.js`.

La musica parte da sola quando la sezione prende lo schermo, tre battute prima dell'esplosione (due nei brani lenti). L'orologio è quello del suono: chi cambia qualcosa controlli che immagine e suono restino entro venti millesimi, e che il mare e il gioco non si sentano mai insieme.

### Le versioni per iPhone si fanno su richiesta

Ogni pagina ha un posto per iPhone nella lista dei file: vuoto se la versione non c'è, un collegamento sotto il file se c'è e va aggiornata. Apre lo stesso modulo delle segnalazioni (`src/js/segnala.js`), che su GitHub compila `.github/ISSUE_TEMPLATE/iphone.yml`: le richieste hanno tutte l'etichetta `iphone`. Quando un'app ha la sua versione per iPhone basta aggiungere `ios` a `sis` in `app.mjs`, e il posto vuoto sparisce.

Le classi del modulo cominciano con `sg-` e quelle del posto con `ip-`: le pagine hanno nomi loro, e due nomi uguali si pestano i piedi.

## Licenze

Il testo usa [Manrope](src/font/OFL-Manrope.txt), con licenza SIL Open Font License 1.1. I caratteri dei titoli sono originali. Prendilo è distribuito con licenza GPL-3.0: i sorgenti sono nella sua release.
