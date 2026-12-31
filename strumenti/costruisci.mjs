// Costruisce il sito in docs/, la cartella che GitHub Pages pubblica. Nessuna dipendenza.
//   node strumenti/costruisci.mjs
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { app, sistemi, quante } from '../src/dati/app.mjs';
import { icona, segni } from '../src/dati/icone.mjs';
import { temi, parole, lente, esempi } from '../src/dati/argomenti.mjs';
import { vetrine } from '../src/dati/vetrine.mjs';
import { qrSvg } from '../src/dati/qr.mjs';

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..'), src = join(radice, 'src'), docs = join(radice, 'docs');
const SITO = 'https://lurosso.github.io/mytools/', RIL = 'https://github.com/lurosso/mytools/releases/download/';
const pacchetti = JSON.parse(await readFile(join(src, 'dati', 'pacchetti.json'), 'utf8'));
const leggi = f => readFile(join(src, f), 'utf8');
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const peso = b => b >= 1048576 ? (b / 1048576).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' MB' : Math.round(b / 1024) + ' KB';

const dopo = f => f.sis === 'ios' ? 2 : f.dalpc ? 1 : 0;
for (const a of app) {
  a.file = [...(a.file || []), ...(a.pacchetti || []).map(id => { const p = pacchetti[id]; return { ...p, url: p.tag ? `${RIL}${p.tag}/${p.nome}` : '' }; })].sort((x, y) => dopo(x) - dopo(y)); // prima quello che si scarica, poi quello che si apre dal PC, iPhone per ultimo; chi arriva da un telefono trova per prima la sua versione (comune.js)
  a.leggero = Math.min(...a.file.filter(f => f.peso).map(f => f.peso));
}

const caratteri = ['mytools', ...app.map(a => a.slug)];
const fontCss = `@font-face{font-family:"Manrope";src:url("../font/manrope.woff2") format("woff2");font-weight:500 800;font-display:swap}\n` + caratteri.map(n => `@font-face{font-family:"${n}";src:url("../font/${n}.woff") format("woff");font-weight:100 900;font-display:swap}`).join('\n') + '\n';

// ricerca: la stessa casella, le stesse tessere e gli stessi gruppi stanno nella home e nel pannello della testata
for (const a of app) { const t = temi.filter(x => x.prime.includes(a.slug)); if (t.length !== 1) throw new Error(`${a.slug} deve stare sotto un argomento solo, ne ha ${t.length}`); if (!parole[a.slug]) throw new Error(`mancano le parole per cercare ${a.slug}`); }
const disegno = d => `<svg viewBox="0 0 64 48" aria-hidden="true">${d}</svg>`, quante_ = n => `${n} app`;
const casella = () => `<div class="cr-campo">${segni.cerca}<button type="button" class="cr-gett" hidden aria-label="Togli l’argomento"><span></span>${segni.chiudi}</button><div class="cr-scritta"><input type="search" aria-label="Cerca un’app" placeholder="Cerca un’app" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><p class="cr-giro" aria-hidden="true">Cerca <span>${esempi[0]}</span></p></div><button type="button" class="cr-vuota" hidden aria-label="Cancella la ricerca">${segni.chiudi}</button></div>`;
const tessere = () => `<div class="cr-temi" role="group" aria-label="Argomenti">${temi.map(t => `<button type="button" class="cr-tema" data-t="${t.id}" aria-pressed="false" style="--t:${t.t};--ti:${t.ti}">${disegno(t.disegno)}<b>${t.nome}</b><small>${t.app.length}</small></button>`).join('')}</div>`;
const gruppi = riga => temi.map(t => `<section class="cr-gruppo" data-tema="${t.id}" style="--t:${t.t};--ti:${t.ti};--n:${t.prime.length}"><div class="cr-capo"><div class="cr-carta">${disegno(t.disegno)}<h3>${t.nome}</h3><p>${quante_(t.prime.length)}</p></div></div><ul>${t.prime.map(s => riga(app.find(a => a.slug === s))).join('')}</ul></section>`).join('\n')
  + `\n<section class="cr-gruppo cr-esiti" hidden><div class="cr-capo"><div class="cr-carta">${disegno(lente)}<h3>Risultati</h3><p></p><button type="button" data-azzera>Torna a tutte</button></div></div><ul></ul></section>
<div class="cr-nulla" hidden><b></b><p>Prova con una parola sola, oppure scegli un argomento qui sopra.</p><button type="button" class="btn" data-azzera>Mostra tutte le app</button></div>`;

const elenco = base => `<dialog class="elenco" id="elenco" aria-label="Cerca un’app"><div class="el-cima">${casella()}<button type="button" class="btn chiudi" data-chiudi aria-label="Chiudi">${segni.chiudi}<span>Chiudi</span></button></div>${tessere()}<p class="solo-lettori cr-n" role="status"></p><div class="cr-gruppi">${gruppi(a => `<li data-app="${a.slug}" data-sis="${a.sis.join(' ')}"><a href="${base}${a.slug}/" style="--cf:'${a.slug}'"><b>${a.nome}</b><span class="cr-fr">${e(a.frase)}</span><small class="cr-per"></small></a></li>`)}</div></dialog>`;

// la versione da proporre nelle segnalazioni: solo di file che si scaricano, e a parte quella Android quando è diversa
const versione = (a, s) => a.file.find(f => f.v && f.url && (!s || f.sis === s))?.v || '';
const luce = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const stacco = (a, b) => { const [x, y] = [luce(a), luce(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
// data-ios: c'è già per iPhone, quindi si chiede un aggiornamento. data-c e data-f: i colori del telefono nella teca
const versioni = a => { const v = versione(a), va = versione(a, 'android'); return ` data-v="${v}"${va && va !== v ? ` data-va="${va}"` : ''}${a.sis.includes('ios') ? ' data-ios' : ''} data-c="${a.col[2]}" data-f="${stacco(a.col[0], a.col[2]) > stacco(a.col[1], a.col[2]) ? a.col[0] : a.col[1]}"`; };
/** Il collegamento che apre il modulo già pronto per chiedere un'app su iPhone. Senza JavaScript porta alla pagina del modulo. */
const chiedi = a => `href="../segnala/?app=${a.slug}&amp;tipo=iphone" data-segnala="${a.slug}" data-iphone`;
const sagoma = '<svg class="ico ip-sagoma" viewBox="0 0 52 52" aria-hidden="true"><rect x="14" y="3.500" width="24" height="45" rx="6.500"/><path d="M23 9.500h6M22 43.500h8"/></svg>';
const modulo = (h = 'h2') => `<div class="modulo">
  <div class="teca" aria-hidden="true"><canvas></canvas><div class="cartellino"><b class="c-nome">App</b><span class="c-tipo"></span><span class="c-testo"></span><span class="c-dove"></span></div></div>
  <div class="campi"><${h} id="sg-t">Segnala un problema</${h}>
    <div class="sg-due"><label><span>App</span><select name="app">${app.map(a => `<option value="${a.slug}"${versioni(a)}>${a.nome}</option>`).join('')}<option value="sito">Questo sito</option></select></label>
      <label class="l-ver"><span>Versione</span><input name="versione" autocomplete="off" maxlength="20"></label></div>
    <fieldset><legend>Che tipo di problema è?</legend><div class="tipi">${['Si blocca o si chiude', 'Non fa quello che dovrebbe', 'Si vede male', 'Non si scarica o non si installa', 'Ho un’idea'].map((t, i) => `<label><input type="radio" name="tipo" value="${t}"${i === 1 ? ' checked' : ''}><span>${t}</span></label>`).join('')}<label><input type="radio" name="tipo" value="iPhone"><span>La vorrei per iPhone</span></label></div></fieldset>
    <label class="l-cosa"><span>Cosa è successo?</span><textarea name="cosa" maxlength="3500" required placeholder="Per esempio: premo Esporta e la schermata resta bianca."></textarea></label>
    <label class="l-passi"><span>Come si fa a rifarlo? (facoltativo)</span><textarea name="passi" class="corta" maxlength="1500" placeholder="Apro un documento, tocco Condividi, scelgo PDF."></textarea></label>
    <label class="l-amb"><span>Dispositivo</span><input name="ambiente" autocomplete="off" maxlength="160"></label>
    <p class="sg-dopo d-solita">Il dispositivo lo compila il browser: se il problema è su un altro, correggilo. Su GitHub la segnalazione è pubblica, quindi non scrivere password o dati personali.</p>
    <p class="sg-dopo d-mela">Se qualcuno la chiede, la prepariamo. Su iPhone non tutto si può fare: in quel caso la risposta lo spiega. La richiesta è pubblica, quindi non scrivere dati personali. <a href="https://github.com/lurosso/mytools/issues?q=is%3Aissue+label%3Aiphone" target="_blank" rel="noopener">Guarda le richieste già fatte</a>.</p>
    <div class="azioni"><button type="button" class="btn manda">Continua su GitHub</button><button type="button" class="btn chiaro copia">Copia il testo</button></div>
    <p class="avviso" role="status"></p>
    <p class="sg-dopo">GitHub chiede un account gratuito. Se non ce l’hai, copia il testo e mandalo a chi ti ha passato l’app.</p></div></div>`;

function scarica(a) {
  const f = a.file, conSis = Object.keys(a.primo || {}).filter(s => a.primo[s]);
  // dalpc: sul telefono la pagina la serve il programma del PC. Non c'è un file né un indirizzo: il pulsante apre la guida
  const aggiorna = `<a class="ip-chiedi" ${chiedi(a)}>Chiedi un aggiornamento per iPhone</a>`;
  const voce = (x, i) => x.dalpc ? `<li data-di="${x.sis}"><button type="button" class="file-b pag" data-file="${e(x.nome)}" data-sis="${x.sis}">${icona(a.slug, 's' + i)}<span><b>${sistemi[x.sis]}</b><small>${e(x.nome)}</small></span>${segni.dx.replace('<svg', '<svg class="fr"')}</button><p>${e(x.req)}</p>${x.sis === 'ios' ? aggiorna : ''}</li>` : x.url
    ? `<li data-di="${x.sis}"><a class="file-b${x.pagina ? ' pag' : ''}" href="${e(x.url)}"${x.pagina ? '' : ` data-file="${e(x.nome)}" data-sis="${x.guida || x.sis}"`}>${icona(a.slug, 's' + i)}<span><b>${x.pagina ? e(x.nome) : `${x.etichetta || sistemi[x.sis]}`}</b><small>${x.pagina ? sistemi[x.sis] + (x.peso ? ` · ${peso(x.peso)}` : '') : `${e(x.nome)} · ${peso(x.peso)}${x.v ? ` · versione ${x.v}` : ''}`}</small></span>${(x.gioca ? segni.gioca : x.pagina ? segni.dx : segni.giu).replace('<svg', '<svg class="fr"')}</a><p>${e(x.req)}</p>${x.sha256 ? `<details><summary>Impronta SHA-256 per verificare il file</summary><code>${x.sha256}</code></details>` : ''}${x.sis === 'ios' ? aggiorna : ''}</li>`
    : `<li data-di="${x.sis}"><div class="file-b attesa" aria-disabled="true">${icona(a.slug, 's' + i)}<span><b>${sistemi[x.sis]}</b><small>In arrivo</small></span></div><p>${e(x.req)}</p></li>`;
  const qr = f.some(x => x.sis === 'android' && x.url) ? `<li class="qr">${qrSvg(`${SITO}${a.slug}/#scarica`)}<p>Sei al computer? Inquadra il codice per aprire questa pagina sul telefono.</p></li>` : '';
  // il posto vuoto per iPhone: chi la vuole la chiede da qui
  const posto = a.sis.includes('ios') ? '' : `<li class="ip-posto" data-di="ios"><a class="file-b ip-vuoto" ${chiedi(a)}>${sagoma}<span><b>iPhone</b><small>Non c’è ancora: chiedila</small></span>${segni.dx.replace('<svg', '<svg class="fr"')}</a><p>Se qualcuno la chiede, la prepariamo. Su iPhone non tutto si può fare: in quel caso la risposta lo spiega.</p></li>`;
  const nov = a.novita && f.some(x => x.url) ? `<div class="novita"><h3>Novità della ${e(a.novita.v)}</h3><ul>${a.novita.voci.map(v => `<li>${e(v)}</li>`).join('')}</ul></div>` : '';
  const att = a.attenzione && f.some(x => x.url) ? `<div class="attenzione" role="note"><h3>${e(a.attenzione[0])}</h3><p>${e(a.attenzione[1])}</p></div>` : '';
  return `<section class="scarica${nov ? ' con-novita' : ''}${att ? ' con-attenzione' : ''}" id="scarica" aria-labelledby="sc-t"><h2 id="sc-t">${a.privata ? 'Solo da guardare' : a.file.some(x => x.gioca) ? 'Entra a giocare' : f.some(x => x.url) ? `Scarica ${a.nome}` : `${a.nome} è in arrivo`}</h2>
  ${att}${a.privata ? `<p class="privata">${e(a.privata)}</p>` : `<ul class="file">${f.map(voce).join('')}${posto}${qr}</ul>`}${nov}
  <div class="note">${conSis.length ? `<div class="primo"><h3>La prima volta</h3>${conSis.length > 1 ? `<div class="sistemi" role="group" aria-label="Sistema">${conSis.map((s, i) => `<button type="button" data-per="${s}" aria-pressed="${!i}">${sistemi[s]}</button>`).join('')}</div>` : ''}${conSis.map((s, i) => `<div data-primo="${s}"${i ? ' hidden' : ''}><ol>${a.primo[s].map(p => `<li>${e(p)}</li>`).join('')}</ol></div>`).join('')}</div>` : ''}
  <div class="limiti"><h3>Da sapere prima</h3><ul>${a.limiti.map(l => `<li>${e(l)}</li>`).join('')}</ul></div>${a.codice ? `<p class="codice"><a href="${a.codice}">${a.codiceTesto || 'Il codice è aperto su GitHub'}</a></p>` : ''}</div></section>`;
}

// le schermate vere: senza JavaScript sono un elenco da scorrere, con JavaScript una scena (src/js/vetrina.js)
async function misureWebp(f) {
  const b = await readFile(f), t = b.toString('latin1', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}
async function vetrina(a) {
  const v = vetrine[a.slug]; if (!v) return '';
  const voci = await Promise.all(v.q.map(async ([f, t, p, strati]) => {
    const [w, h] = await misureWebp(join(src, 'vetrine', a.slug, f + '.webp'));
    return `<li${w > h ? ' class="largo"' : ''}${strati ? ` data-strati='${e(JSON.stringify(strati)).replace(/'/g, '&#39;')}'` : ''}><figure><img src="../img/vetrine/${a.slug}/${f}.webp" width="${w}" height="${h}" alt="${e(`${a.nome}, ${t}. ${p}`)}" loading="lazy" decoding="async"><figcaption><b>${e(t)}</b><span>${e(p)}</span></figcaption></figure></li>`;
  }));
  const col = ['vf', 'vi', 'va', 'v1', 'v2', 'v3'].filter(k => v[k]).map(k => `--${k}:${v[k]}`).join(';');
  return `<section class="vetrina ve-${v.stile}" id="vetrina" data-stile="${v.stile}"${v.petali ? ` data-petali='${JSON.stringify(v.petali)}'` : ''}${v.tinte ? ` data-tinte="${v.tinte.join(',')}"` : ''} aria-labelledby="ve-t" style="${col}"><div class="ve-palco">${v.stile === 'sospeso' ? '' : '<canvas class="ve-tela" aria-hidden="true"></canvas>'}<h2 id="ve-t">${e(v.titolo)}</h2><ul class="ve-q">${voci.join('')}</ul><div class="ve-nota" aria-live="polite"><h3></h3><p></p></div><div class="ve-guida" role="group" aria-label="Schermate di ${a.nome}"><button type="button" class="ve-prec" aria-label="Schermata precedente">${segni.dx}</button><div class="ve-tacche">${v.q.map(([, t]) => `<button type="button" aria-label="${e(t)}"><i></i></button>`).join('')}</div><button type="button" class="ve-succ" aria-label="Schermata successiva">${segni.dx}</button><button type="button" class="ve-zoom" aria-label="Ingrandisci la schermata">${segni.zoom}</button></div></div><p class="ve-dice">${e(v.dice)}</p></section>`;
}

const prossima = (a, base) => { const n = app[(app.indexOf(a) + 1) % app.length]; return `<a class="prossima" data-app="${n.slug}" href="${base}${n.slug}/" style="--pc:${n.col[0]};--pi:${n.col[1]};--pf:'${n.slug}'"><img src="${base}img/manifesti/${n.slug}.webp" alt="" width="800" height="1000" loading="lazy" data-manifesto><span><b>${n.nome}</b><span>${e(n.frase)}</span></span></a>`; };

const piede = base => `<footer class="piede"><span class="grande" aria-hidden="true">MyTools</span><div><p>App fatte per uso personale e poi condivise. Gratis, senza pubblicità. Questo sito non usa cookie né statistiche e non carica niente da altri siti: solo il lettore di YouTube nella pagina di Risacca, e solo se lo fai partire tu. Perfino i caratteri dei titoli sono disegnati apposta, uno per app.</p>
<nav aria-label="Piede"><a href="${base}">Galleria</a><a href="${base}#catalogo">Catalogo</a><a href="${base}segnala/">Segnala un problema</a><a href="https://github.com/lurosso/mytools">Codice del sito</a><button type="button" data-quieto>Ferma le animazioni</button></nav></div></footer>`;

/** I moduli che servono a una pagina, anche quelli importati da altri: dichiarati subito, il browser li scarica insieme e non uno dopo l'altro. */
function moduli(...partenze) {
  const visti = new Set(), guarda = f => { if (visti.has(f) || !existsSync(join(src, f))) return; visti.add(f); for (const [, a, b] of readFileSync(join(src, f), 'utf8').matchAll(/^import (?:[^'\n]*? from )?(?:'([^']+)'|"([^"]+)")/gm)) guarda(join(dirname(f), a || b).replace(/\\/g, '/').replace(/^pagine\/js\//, 'js/')); };
  partenze.forEach(guarda); return [...visti].filter(f => !partenze.includes(f)).map(f => f.replace(/^pagine\//, ''));
}

function pagina({ slug = '', cartella, titolo, descr, corpo, base, tema, og, testata = '', dati = '', dopo = '' }) {
  return `<!doctype html>
<html lang="it" data-app="${slug}" data-base="${base}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(titolo)}</title>
<meta name="description" content="${e(descr)}">
<meta name="theme-color" content="${tema}"><script>document.documentElement.classList.add('js');try{localStorage.getItem('mytools-quieto')&&document.documentElement.classList.add('quieto')}catch{}/* se il browser salta la transizione tra pagine non è un errore: si passa e basta. Qui e non in un modulo, che arriverebbe tardi */for(const n of ['pageswap','pagereveal'])addEventListener(n,e=>{const v=e.viewTransition;if(v)for(const p of [v.ready,v.finished,v.updateCallbackDone])p?.catch(()=>{})})</script>
<meta property="og:type" content="website"><meta property="og:locale" content="it_IT"><meta property="og:site_name" content="MyTools">
<meta property="og:title" content="${e(titolo)}"><meta property="og:description" content="${e(descr)}">
<meta property="og:url" content="${SITO}${slug ? slug + '/' : ''}"><meta property="og:image" content="${SITO}${og}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}img/icone/${existsSync(join(src, 'og', slug + '.jpg')) && slug !== 'mytools' ? slug : 'mytools'}.svg" type="image/svg+xml">
<link rel="preload" href="${base}font/${slug && caratteri.includes(slug) ? slug : 'mytools'}.woff" as="font" type="font/woff" crossorigin><link rel="preload" href="${base}font/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}css/caratteri.css"><link rel="stylesheet" href="${base}css/base.css"><link rel="stylesheet" href="${base}css/cerca.css"><link rel="stylesheet" href="${base}css/segnala.css"><link rel="stylesheet" href="${base}${cartella}/stile.css">${vetrine[slug] ? `<link rel="stylesheet" href="${base}css/vetrina.css">` : ''}
${moduli('js/comune.js', 'js/segnala.js', `pagine/${cartella}/pagina.js`).map(f => `<link rel="modulepreload" href="${base}${f}">`).join('')}
<script type="module" src="${base}js/comune.js"></script><script type="module" src="${base}js/segnala.js"></script>${existsSync(join(src, 'pagine', cartella, 'pagina.js')) ? `<script type="module" src="${base}${cartella}/pagina.js"></script>` : ''}
</head>
<body>
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header class="testata"><nav class="isola" aria-label="Sito"><a class="marchio" href="${base}">MyTools</a></nav><nav class="isola" aria-label="Azioni"><button type="button" class="cerca" data-elenco>${segni.cerca}<span>Cerca<span class="largo"> un’app</span></span><kbd>/</kbd></button><button type="button" class="largo" data-segnala="${slug || 'sito'}">Segnala un problema</button>${testata}</nav></header>
<main id="contenuto">
${corpo}
</main>
${dopo}
${piede(base)}
${elenco(base)}
${cartella === 'segnala' ? '' : `<dialog class="segnala" id="segnala" aria-labelledby="sg-t"><button type="button" class="chiudi" aria-label="Chiudi">${segni.chiudi}</button><form onsubmit="return false">${modulo()}</form></dialog>`}
${dati}
</body>
</html>
`;
}

const scrivi = async (f, t) => { const d = join(docs, f); await mkdir(dirname(d), { recursive: true }); await writeFile(d, t); };

await rm(docs, { recursive: true, force: true }); await mkdir(docs, { recursive: true });
await cp(join(src, 'font'), join(docs, 'font'), { recursive: true });
await cp(join(src, 'js'), join(docs, 'js'), { recursive: true, filter: f => !f.endsWith('manifesti.js') });
await cp(join(src, 'css'), join(docs, 'css'), { recursive: true });
await cp(join(src, 'manifesti'), join(docs, 'img', 'manifesti'), { recursive: true });
await cp(join(src, 'og'), join(docs, 'img', 'og'), { recursive: true });
await cp(join(src, 'vetrine'), join(docs, 'img', 'vetrine'), { recursive: true });
// l'indice della ricerca, caricato solo quando serve
const nomiSis = { win: 'Windows PC computer portatile', android: 'Android telefono smartphone tablet cellulare', ios: 'iPhone iPad iOS Safari Apple', tv: 'TV televisore televisione', web: 'browser sito pagina iPhone Mac', linux: 'Linux' };
await scrivi('js/indice.js', `// Scritto da strumenti/costruisci.mjs a partire da src/dati: non modificarlo a mano.\nexport const temi = ${JSON.stringify(temi.map(({ id, nome, t, ti, app }) => ({ id, nome, t, ti, app })))};\nexport const voci = ${JSON.stringify(app.map(a => ({ slug: a.slug, nome: a.nome, frase: a.frase, cosa: a.cosa, sis: a.sis, sistemi: a.sis.map(s => nomiSis[s]).join(' '), parole: parole[a.slug] })))};\nexport const esempi = ${JSON.stringify(esempi)};\n`);
await scrivi('css/caratteri.css', fontCss); await scrivi('.nojekyll', '');
for (const a of app) await scrivi(`img/icone/${a.slug}.svg`, icona(a.slug, 'f').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
await scrivi('img/icone/mytools.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect width="72" height="72" rx="17" fill="#101214"/><path d="M8 17l15 6v26L8 55z" fill="#ff3b2f"/><path d="M27 25h7v22h-7z" fill="#f4c81f"/><path d="M38 25h7v22h-7z" fill="#3ee0a0"/><path d="M49 23l15-6v38l-15-6z" fill="#2f7bff"/></svg>');

// home
{
  const n = s => app.filter(a => a.sis.includes(s)).length;
  const conta = { conteggi: `${n('android')} per Android, ${n('win')} per Windows, ${n('tv')} per la TV, ${n('web')} anche nel browser.`, base: './', quante,
    ricerca: `${casella()}${tessere()}<div class="cr-conta"><p role="status" class="cr-n">${quante_(app.length)}</p><div class="cr-sis" role="group" aria-label="Sistema">${['', 'win', 'android', 'ios', 'tv', 'web'].map(s => `<button type="button" data-f="${s}" aria-pressed="${!s}"${s ? '' : ' aria-label="Tutti i sistemi"'}>${s ? sistemi[s] : 'Tutti'}</button>`).join('')}</div></div>`,
    righe: gruppi(a => `<li data-app="${a.slug}" data-sis="${a.sis.join(' ')}"><a class="riga" data-app="${a.slug}" href="./${a.slug}/" style="--c:${a.col[0]};--ci:${a.col[1]};--cf:'${a.slug}'"><b>${a.nome}</b><span class="fr">${e(a.frase)}<small class="cr-per"></small></span><span class="pi"><span class="icone">${a.sis.map(s => segni[s].replace('aria-hidden="true"', `role="img" aria-label="${sistemi[s]}"`)).join('')}</span><span>${Number.isFinite(a.leggero) ? peso(a.leggero) : a.file.length && a.file.every(f => !f.url) ? 'in arrivo' : ''}</span></span></a></li>`),
    gettoni: app.flatMap(a => a.file.filter(f => f.peso && !f.pagina && f.peso < 1440 * 1024).map(f => ({ nome: a.file.filter(x => x.peso && !x.pagina).length > 1 ? `${a.nome} ${f.sis === 'win' ? 'PC' : 'Android'}` : a.nome, peso: f.peso }))).sort((x, y) => x.peso - y.peso).map(t => `<button type="button" data-nome="${e(t.nome)}" data-peso="${t.peso}" aria-pressed="false">${e(t.nome)} <small>${Math.round(t.peso / 1024)} KB</small></button>`).join('') };
  const corpo = (await leggi('pagine/home/pagina.html')).replace(/\{\{(\w+)\}\}/g, (_, k) => conta[k] ?? '');
  const dati = `<script type="application/json" id="dati">${JSON.stringify(app.map(({ slug, nome, frase, col }) => ({ slug, nome, frase, col }))).replace(/</g, '\\u003c')}</script>`;
  await scrivi('index.html', pagina({ cartella: 'home', titolo: `MyTools: ${quante.toLowerCase()} app fatte in casa`, descr: `${quante} app per Android, Windows, TV e browser. Gratis, senza pubblicità, spesso più leggere di una foto.`, corpo, base: './', tema: '#e7eae8', og: 'img/og/mytools.jpg', dati }));
  await cp(join(src, 'pagine/home/stile.css'), join(docs, 'home/stile.css')); await cp(join(src, 'pagine/home/pagina.js'), join(docs, 'home/pagina.js'));
}

// una pagina per app
const mancano = [];
for (const a of app) {
  const dir = join(src, 'pagine', a.slug);
  if (!existsSync(join(dir, 'pagina.html'))) { mancano.push(a.slug); continue; }
  const corpo = (await readFile(join(dir, 'pagina.html'), 'utf8')).replace(/\{\{icona\}\}/g, icona(a.slug, 'h')).replace(/\{\{segno:(\w+)\}\}/g, (_, k) => segni[k]).replace(/\{\{qr:([^}]*)\}\}/g, (_, k) => qrSvg(SITO + k));
  await scrivi(`${a.slug}/index.html`, pagina({ slug: a.slug, cartella: a.slug, titolo: `${a.nome} · MyTools`, descr: a.cosa, base: '../', tema: a.col[0], og: `img/og/${a.slug}.jpg`,
    corpo: `${corpo}\n${await vetrina(a)}\n${scarica(a)}\n<section class="aiuto"><canvas class="insetto" aria-hidden="true"></canvas><p>Qualcosa non funziona in ${a.nome}? Raccontalo: la segnalazione arriva direttamente a chi l’ha creata.</p><div class="ip-due">${a.privata ? `<a class="btn chiaro" ${chiedi(a)}>${a.sis.includes('ios') ? 'Aggiornala' : 'Chiedila'} per iPhone</a>` : ''}<button type="button" class="btn" data-segnala="${a.slug}">Segnala un problema</button></div></section>`,
    testata: (vetrine[a.slug] ? '<a class="largo" href="#vetrina">Anteprime</a>' : '') + (a.privata ? '' : `<a class="giu" href="#scarica">${a.slug === 'cubaria' ? 'Gioca' : a.file.some(f => f.url) ? 'Scarica' : 'In arrivo'}</a>`), dopo: prossima(a, '../') }));
  for (const f of await readdir(dir)) if (f !== 'pagina.html') await cp(join(dir, f), join(docs, a.slug, f), { recursive: true });
  // le app che girano nel browser stanno in src/app/<slug>/, cosi' come le produce il loro progetto
  // dove la versione per iPhone e' diversa da quella di tutti sta in src/app/<slug>-iphone e si apre a <slug>/iphone/
  const viva = join(src, 'app', a.slug), mela = join(src, 'app', `${a.slug}-iphone`); if (existsSync(mela)) await cp(mela, join(docs, a.slug, 'iphone'), { recursive: true }); if (existsSync(viva)) await cp(viva, join(docs, a.slug, 'app'), { recursive: true }); else if (a.file.some(f => f.url === './app/')) mancano.push(`${a.slug}/app`);
}

// il giro a 360° esce da Alzato già fatto: anche lì le animazioni valgono per tutti, tranne per chi le ha fermate sul sito
{
  const f = join(src, 'pagine/alzato/tour/index.html'), t = await readFile(f, 'utf8'), n = t.replace('@media(prefers-reduced-motion:reduce){*{transition:none!important}}', '').replace("matchMedia('(prefers-reduced-motion:reduce)').matches", "(()=>{try{return localStorage.getItem('mytools-quieto')}catch{}})()");
  if (/prefers-reduced-motion/.test(n)) throw new Error('Il giro a 360° di Alzato è cambiato: rivedere la parte sulle animazioni ferme'); await scrivi('alzato/tour/index.html', n);
}

// app che hanno cambiato nome: il vecchio indirizzo porta alla pagina nuova
for (const [vecchio, nuovo] of [['seccam', 'iride']]) {
  const nome = app.find(a => a.slug === nuovo).nome;
  await scrivi(`${vecchio}/index.html`, `<!doctype html>\n<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${nome} · MyTools</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITO}${nuovo}/"><script>location.replace('../${nuovo}/' + location.search + location.hash)</script><meta http-equiv="refresh" content="0; url=../${nuovo}/"></head><body><p><a href="../${nuovo}/">Questa app ora si chiama ${nome}: vai alla sua pagina.</a></p></body></html>\n`);
}

// il gioco: la stessa pagina di Cubaria, con il carattere del sito al posto di quello di Google
{
  const f = join(src, 'gioco', 'index.html');
  if (existsSync(f)) await scrivi('cubaria/gioca/index.html', (await readFile(f, 'utf8')).replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, '').replace('<style>', '<link rel="icon" href="../../img/icone/cubaria.svg" type="image/svg+xml">\n<style>\n@font-face{font-family:"Pixelify Sans";src:url("../../font/cubaria.woff") format("woff");font-weight:100 900}'));
  else mancano.push('cubaria/gioca');
}

// segnalazioni e 404
await scrivi('segnala/index.html', pagina({ cartella: 'segnala', titolo: 'Segnala un problema · MyTools', descr: 'Hai trovato un bug in una delle app? Raccontalo qui: basta un minuto.', base: '../', tema: '#dfe6da', og: 'img/og/mytools.jpg', corpo: (await leggi('pagine/segnala/pagina.html')).replace('{{modulo}}', `<form class="teca-pagina" onsubmit="return false">${modulo('h1')}</form>`) }));
await cp(join(src, 'pagine/segnala/stile.css'), join(docs, 'segnala/stile.css')); await cp(join(src, 'pagine/segnala/pagina.js'), join(docs, 'segnala/pagina.js'));
await scrivi('404.html', pagina({ cartella: 'segnala', titolo: 'Pagina non trovata · MyTools', descr: 'Questa pagina non esiste.', base: '/mytools/', tema: '#dfe6da', og: 'img/og/mytools.jpg', corpo: '<section class="persa"><h1>Qui non c’è niente.</h1><p>La pagina è stata spostata oppure l’indirizzo ha un errore.</p><a class="btn" href="/mytools/">Torna alla galleria</a></section>' }).replace(/<script type="module" src="[^"]*segnala\/pagina\.js"><\/script>/, ''));
console.log(`docs/ pronto${mancano.length ? `, mancano ancora: ${mancano.join(', ')}` : ', tutte le pagine ci sono'}`);
