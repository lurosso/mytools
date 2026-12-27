// Crea su GitHub una release per ogni app, con i file di pacchetti/ e le note prese dal catalogo.
// Senza --fai mostra soltanto cosa farebbe. A una release che esiste già aggiunge i file mancanti, ma non sostituisce
// mai un file pubblicato: per aggiornare un'app si cambia la versione in pacchetti.elenco.json, che dà un nome nuovo.
//   node strumenti/pubblica.mjs [--fai] [--note] [app ...]     --note riscrive anche le note delle release già complete
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { app, sistemi } from '../src/dati/app.mjs';

const REPO = 'lurosso/mytools', SITO = 'https://lurosso.github.io/mytools/';
const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pacchetti = JSON.parse(await readFile(join(radice, 'src/dati/pacchetti.json'), 'utf8'));
const fai = process.argv.includes('--fai'), solo = process.argv.slice(2).filter(a => !a.startsWith('--'));
const gh = (arg, testo) => new Promise((si, no) => { const p = execFile('gh', arg, { maxBuffer: 1 << 24 }, (er, out, err) => er ? no(new Error(err.trim() || er.message)) : si(out.trim())); if (testo != null) p.stdin.end(testo); });
const peso = b => b >= 1048576 ? `${(b / 1048576).toLocaleString('it-IT', { maximumFractionDigits: 1 })} MB` : `${Math.round(b / 1024)} KB`;

const gruppi = new Map();
for (const p of Object.values(pacchetti)) {
  if (!p.tag || (solo.length && !solo.includes(p.app))) continue;
  const dati = await readFile(join(radice, 'pacchetti', p.nome)).catch(() => null);
  if (!dati || createHash('sha256').update(dati).digest('hex') !== p.sha256) { console.error(`FERMO: pacchetti/${p.nome} manca o non corrisponde all'impronta. Riesegui strumenti/pacchetti.mjs.`); process.exit(1); }
  gruppi.set(p.tag, [...(gruppi.get(p.tag) || []), p]);
}

function note(a, file) {
  const v = file[0].v, r = [`**${a.frase}**`, '', a.cosa, '', ...(a.attenzione ? ['> [!WARNING]', `> **${a.attenzione[0].replace(/([^.!?])$/, '$1.')}** ${a.attenzione[1]}`, ''] : []), `[La pagina di ${a.nome}](${SITO}${a.slug}/) · [Segnala un problema](${SITO}segnala/?app=${a.slug}&v=${v})`, '', '| File | Per | Versione | Peso | Serve |', '|---|---|---|---|---|'];
  for (const f of file) r.push(`| ${f.nome} | ${f.etichetta || sistemi[f.sis]} | ${f.v} | ${peso(f.peso)} | ${f.req} |`);
  if (a.novita) r.push('', `### Novità della ${a.novita.v}`, '', ...a.novita.voci.map(l => `- ${l}`));
  for (const [s, passi] of Object.entries(a.primo || {})) if (file.some(f => f.sis === s)) r.push('', `### La prima volta su ${sistemi[s]}`, '', ...passi.map((p, i) => `${i + 1}. ${p}`));
  r.push('', '### Da sapere prima', '', ...a.limiti.map(l => `- ${l}`));
  if (a.terzi) r.push('', '### Componenti di altri', '', ...a.terzi.map(l => `- ${l}`));
  r.push('', '<details><summary>Impronte SHA-256</summary>', '', '```', ...file.map(f => `${f.sha256}  ${f.nome}`), '```', '', '</details>');
  return r.join('\n');
}

// per ogni release già pubblicata: nome del file -> impronta calcolata da GitHub
const online = new Map((await gh(['api', `repos/${REPO}/releases?per_page=100`]).then(JSON.parse).catch(er => { if (fai) throw er; return []; })).map(r => [r.tag_name, new Map(r.assets.map(x => [x.name, (x.digest || '').replace('sha256:', '')]))]));
const lavori = [...gruppi].map(([tag, file]) => ({ tag, file, a: app.find(x => x.slug === file[0].app) })); let male = 0;
async function una({ tag, file, a }) {
  const titolo = `${a.nome} ${tag.slice(a.slug.length + 1)}`, testo = note(a, file), su = online.get(tag);
  if (su) {
    const diversi = file.filter(f => su.get(f.nome) && su.get(f.nome) !== f.sha256), nuovi = file.filter(f => !su.has(f.nome));
    if (diversi.length) { male++; return console.error(`DIVERSO    ${tag}: ${diversi.map(f => f.nome).join(', ')} è cambiato. Alza la versione in pacchetti.elenco.json.`); }
    if (!nuovi.length) { if (fai && process.argv.includes('--note')) await gh(['release', 'edit', tag, '-R', REPO, '--notes-file', '-'], testo); return console.log(`a posto    ${tag}`); }
    if (!fai) return console.log(`aggiungerei a ${tag}: ${nuovi.map(f => f.nome).join(', ')}`);
    try { await gh(['release', 'upload', tag, ...nuovi.map(f => join(radice, 'pacchetti', f.nome)), '-R', REPO]); await gh(['release', 'edit', tag, '-R', REPO, '--notes-file', '-'], testo); console.log(`completata ${tag}: ${nuovi.map(f => f.nome).join(', ')}`); }
    catch (er) { male++; console.error(`ERRORE     ${tag}: ${er.message.slice(0, 300)}`); }
    return;
  }
  if (!fai) return console.log(`farei      ${tag.padEnd(20)} ${titolo.padEnd(20)} ${file.map(f => `${f.nome} (${peso(f.peso)})`).join(', ')}`);
  try { await gh(['release', 'create', tag, ...file.map(f => join(radice, 'pacchetti', f.nome)), '-R', REPO, '--target', 'main', '--title', titolo, '--latest=false', '--notes-file', '-'], testo); console.log(`pubblicata ${tag}`); }
  catch (er) { male++; console.error(`ERRORE     ${tag}: ${er.message.slice(0, 300)}`); }
}
for (let i = 0; i < lavori.length; i += 4) await Promise.all(lavori.slice(i, i + 4).map(una));
if (!fai && lavori[0]) console.log(`\n--- note di ${lavori[0].tag} ---\n${note(lavori[0].a, lavori[0].file)}`);
process.exitCode = male ? 1 : 0;
