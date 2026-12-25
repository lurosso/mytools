// Server locale per lavorare al sito: serve docs/ come farà GitHub Pages, sotto /mytools/.
//   node strumenti/servi.mjs [porta]
// In più accetta POST /__salva?f=percorso per scrivere in src/ le immagini generate dalla pagina /__manifesti.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(radice, 'docs'), src = join(radice, 'src');
const porta = Number(process.argv[2] || process.env.PORT || 4321);
const tipi = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};
const dentro = (base, p) => { const f = normalize(join(base, p)); return f.startsWith(base) ? f : null; };

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = decodeURIComponent(url.pathname);
  try {
    if (req.method === 'POST' && p === '/__salva') {
      const f = dentro(src, url.searchParams.get('f') || '');
      if (!f || !['.webp', '.jpg', '.png'].includes(extname(f))) throw Object.assign(new Error('percorso'), { code: 400 });
      const pezzi = [];
      for await (const c of req) pezzi.push(c);
      await mkdir(dirname(f), { recursive: true });
      await writeFile(f, Buffer.concat(pezzi));
      res.end('ok');
      return;
    }
    let base = docs;
    if (p.startsWith('/__src/')) { base = src; p = p.slice(6); }
    else if (p.startsWith('/__strumenti/')) { base = join(radice, 'strumenti'); p = p.slice(12); }
    else if (p === '/' || p === '/mytools') { res.writeHead(302, { location: '/mytools/' }); res.end(); return; }
    else if (p.startsWith('/mytools/')) p = p.slice(8);
    let f = dentro(base, p);
    if (!f) throw Object.assign(new Error('fuori'), { code: 403 });
    if ((await stat(f)).isDirectory()) f = join(f, 'index.html');
    const dati = await readFile(f);
    res.writeHead(200, { 'content-type': tipi[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(dati);
  } catch (e) {
    const code = e.code === 'ENOENT' ? 404 : typeof e.code === 'number' ? e.code : 500;
    const p404 = code === 404 ? await readFile(join(docs, '404.html')).catch(() => null) : null;
    res.writeHead(code, { 'content-type': 'text/html; charset=utf-8' });
    res.end(p404 || String(code));
  }
}).listen(porta, '127.0.0.1', () => console.log(`http://localhost:${porta}/mytools/`));
