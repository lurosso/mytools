// Raccoglie exe e apk pronti in pacchetti/ (fuori dal repository) e ne scrive peso, versione e impronta
// in src/dati/pacchetti.json. Un pacchetto senza file pronto resta "in arrivo" sul sito.
//   node strumenti/pacchetti.mjs <cartella dei progetti>
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const progetti = resolve(process.argv[2] || join(radice, '..'));
const elenco = JSON.parse(await readFile(join(radice, 'strumenti', 'pacchetti.elenco.json'), 'utf8'));
const esito = {};
await mkdir(join(radice, 'pacchetti'), { recursive: true });
for (const [id, p] of Object.entries(elenco)) {
  const base = { app: p.app, sis: p.sis, nome: p.nome, v: p.v, req: p.req, ...(p.etichetta && { etichetta: p.etichetta }) };
  if (!p.pronto) { esito[id] = base; console.log(`in arrivo  ${id}`); continue; }
  const dati = await readFile(join(progetti, p.da));
  await copyFile(join(progetti, p.da), join(radice, 'pacchetti', p.nome));
  esito[id] = { ...base, tag: p.tag || `${p.app}-${p.v}`, peso: dati.length, sha256: createHash('sha256').update(dati).digest('hex') };
  console.log(`pronto     ${id.padEnd(18)} ${p.nome.padEnd(22)} v${p.v.padEnd(6)} ${(dati.length / 1024).toFixed(0)} KB`);
}
await writeFile(join(radice, 'src', 'dati', 'pacchetti.json'), JSON.stringify(esito, null, 1) + '\n');
