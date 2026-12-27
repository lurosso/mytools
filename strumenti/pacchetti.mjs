// Raccoglie exe e apk pronti in pacchetti/ (fuori dal repository) e ne scrive peso, versione e impronta
// in src/dati/pacchetti.json. Un pacchetto senza file pronto resta "in arrivo" sul sito.
//   node strumenti/pacchetti.mjs <cartella dei progetti> [app ...]
// Con i nomi aggiorna solo quelle app. Senza nomi le guarda tutte, ma se un file è cambiato e la versione no tiene
// quello già registrato e lo dice: una build a metà lavoro non deve finire sul sito per sbaglio.
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile, chmod } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..'), registro = join(radice, 'src', 'dati', 'pacchetti.json');
const progetti = resolve(process.argv[2] || join(radice, '..')), solo = process.argv.slice(3);
const elenco = JSON.parse(await readFile(join(radice, 'strumenti', 'pacchetti.elenco.json'), 'utf8'));
const prima = JSON.parse(await readFile(registro, 'utf8').catch(() => '{}'));
const ignote = solo.filter(s => !Object.values(elenco).some(p => p.app === s));
if (ignote.length) { console.error(`FERMO: non conosco ${ignote.join(', ')}.`); process.exit(1); }
const esito = {};
await mkdir(join(radice, 'pacchetti'), { recursive: true });
for (const [id, p] of Object.entries(elenco)) {
  if (solo.length && !solo.includes(p.app)) { if (prima[id]) esito[id] = prima[id]; continue; }
  const base = { app: p.app, sis: p.sis, nome: p.nome, v: p.v, req: p.req, ...(p.etichetta && { etichetta: p.etichetta }) };
  if (!p.pronto) { esito[id] = base; console.log(`in arrivo  ${id}`); continue; }
  const dati = await readFile(join(progetti, p.da)), sha256 = createHash('sha256').update(dati).digest('hex'), tag = p.tag || `${p.app}-${p.v}`;
  if (!solo.length && prima[id]?.tag === tag && prima[id].v === p.v && prima[id].sha256 !== sha256) { esito[id] = prima[id]; console.warn(`CAMBIATO   ${id.padEnd(18)} il file è diverso ma la versione è ancora ${p.v}: tengo quello registrato`); continue; }
  const qui = join(radice, 'pacchetti', p.nome); await chmod(qui, 0o666).catch(() => {}); await copyFile(join(progetti, p.da), qui); await chmod(qui, 0o666).catch(() => {}); // i file congelati sono di sola lettura, e la copia lo eredita
  esito[id] = { ...base, tag, peso: dati.length, sha256 };
  console.log(`pronto     ${id.padEnd(18)} ${p.nome.padEnd(22)} v${p.v.padEnd(6)} ${(dati.length / 1024).toFixed(0)} KB`);
}
await writeFile(registro, JSON.stringify(esito, null, 1) + '\n');
