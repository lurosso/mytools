# MyTools

Ventitré app fatte in casa per Android, Windows, TV e browser, ognuna con la sua pagina.

**[lurosso.github.io/mytools](https://lurosso.github.io/mytools/)** · [Segnala un problema](https://lurosso.github.io/mytools/segnala/) · [Tutti i download](https://github.com/lurosso/mytools/releases)

Il sito è statico e senza librerie: HTML, CSS e JavaScript, con WebGL scritto a mano. Non usa cookie né statistiche. Anche i caratteri dei titoli sono generati da un programma: un solo alfabeto parametrico, una voce variabile per ogni app.

## Com'è fatto

```
src/dati/app.mjs         il catalogo: testi, limiti, primo avvio
src/dati/argomenti.mjs   gli argomenti e le parole con cui si trova ogni app
src/pagine/<app>/        la pagina di ogni app (html, css, js)
src/js/nucleo.js         ciclo di animazione, puntatore, tele 2D e WebGL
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
2. Aggiorna versione e file in `strumenti/pacchetti.elenco.json`, poi `node strumenti/pacchetti.mjs`: calcola peso e impronta SHA-256.
3. `node strumenti/costruisci.mjs`, poi commit e push: il sito si aggiorna in un paio di minuti.
4. `node strumenti/pubblica.mjs` mostra le release da creare, `node strumenti/pubblica.mjs --fai` le crea con i file.

## Licenze

Il testo usa [Manrope](src/font/OFL-Manrope.txt), con licenza SIL Open Font License 1.1. I caratteri dei titoli sono originali. Prendilo è distribuito con licenza GPL-3.0: i sorgenti sono nella sua release.
