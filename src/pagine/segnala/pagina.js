import { $, tela, ciclo, punta, fermo, rett } from '../js/nucleo.js';
import { Coleottero } from '../js/coleottero.js';
import { attiva } from '../js/segnala.js';

// le app possono aprire questa pagina già compilata: segnala/?app=rectask&v=1.0&so=Android%2015, oppure &tipo=iphone per chiedere quella per iPhone
const f = $('.teca-pagina'), q = new URLSearchParams(location.search), m = attiva(f);
if (q.get('so')) $('[name=ambiente]', f).value = q.get('so').slice(0, 160);
m.scegli({ seccam: 'iride' }[q.get('app')] || q.get('app') || 'biscord', (q.get('v') || '').slice(0, 20), q.get('tipo') === 'iphone', false);

const c = $('#prato'), t = tela(c), tinte = [['#0f7a55', '#6fe0b0'], ['#7a3b0f', '#e8a45c'], ['#1f3f8f', '#7fb0ff'], ['#5b1f6e', '#d08be8'], ['#8f1f2c', '#ff9a8a'], ['#3d5a12', '#cbe86a']];
const tutti = Array.from({ length: Math.round(Math.min(11, 4 + innerWidth / 200)) }, (_, i) => new Coleottero({ x: Math.random() * t.w, y: Math.random() * t.h, s: .6 + Math.random() * .7, tinta: tinte[i % 6][0], chiaro: tinte[i % 6][1] }));
ciclo(c, (_, dt) => { const r = rett(c); t.x.clearRect(0, 0, t.w, t.h); for (const b of tutti) { b.passo(fermo ? 0 : dt, t.w, t.h, { x: punta.x - r.left, y: punta.y - r.top }); b.disegna(t.x); } });
