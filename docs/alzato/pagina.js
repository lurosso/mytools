import { $, $$, ciclo, punta, limita, mix, tratto, dolce, fermo, Molla, appena } from '../js/nucleo.js';
import { creaCasa, norma, ALT, CARTA } from './casa.js';
import './regia.js';

// ------------------------------------------------------------------ alza i muri: la casa sale dal foglio con la quota
const sale = $('#sale'), cv = $('#casa'), quota = $('#quota'), q = new Molla(0, 46, 12.5), casa = creaCasa(cv); let vuole = 0, giroT = 0, giro = 0, toccata = false;
const scriviQ = () => { const k = limita(q.x / ALT); quota.style.setProperty('--k', k.toFixed(4)); const m = `${limita(q.x, 0, ALT).toFixed(2).replace('.', ',')} m`; if (quota.dataset.m !== m) { quota.dataset.m = m; quota.setAttribute('aria-valuenow', Math.round(k * 270)); quota.setAttribute('aria-valuetext', m); } }; scriviQ();
function scena(t, dt) {
  const a = casa.rapporto, m = cv.clientWidth < 760, Q = Math.max(0, q.x), e = dolce(limita(Q / 1.25)), px = (punta.sx / innerWidth - .5) * (fermo ? 0 : 1), py = (punta.sy / innerHeight - .5) * (fermo ? 0 : 1); giro = mix(giro, giroT, 1 - Math.exp(-dt * 8));
  const pi = mix(Math.PI / 2 - .0005, .86 + py * .1, e), ya = mix(0, -.52, e) + giro + px * -.2 * e, f = .454, wv = m ? mix(12.9, 15.5, e) : mix(23.6, 26, e), d = Math.max(wv / (2 * Math.tan(f / 2) * a), (m ? 15 : mix(11.6, 14.4, e)) / (2 * Math.tan(f / 2))), T = [5.7, mix(0, .45, e), 4.1];
  casa.disegna({ E: [T[0] + Math.sin(ya) * Math.cos(pi) * d, T[1] + Math.sin(pi) * d, T[2] + Math.cos(ya) * Math.cos(pi) * d], T, su: [-Math.sin(ya) * Math.sin(pi), Math.cos(pi), -Math.cos(ya) * Math.sin(pi)], f, Q, S: m ? [0, -.24] : [mix(.24, .29, e), mix(-.02, -.06, e)], vero: 0, vetri: 1, luce: { ...MATTINO, S: norma([Math.cos(2.35 + Math.sin((fermo ? 0 : t) * .16) * .75 + px * .5) * .75, .66, Math.sin(2.35 + Math.sin((fermo ? 0 : t) * .16) * .75 + px * .5) * .75]) } });
}
const MATTINO = { sole: [.5, .45, .36], amb: [.6, .645, .66], alto: CARTA, basso: CARTA, prato: CARTA, notte: 0 };
ciclo(sale, (t, dt) => { q.a = vuole; q.passo(dt); if (Math.abs(q.x - q.a) > .0005 || Math.abs(q.v) > .0005) scriviQ(); if (casa) scena(t, dt); });
appena(sale, () => setTimeout(() => { if (!toccata) vuole = 1.32; }, fermo ? 0 : 650), '0%');
// la quota: si trascina la freccia, oppure la casa con il mouse; a destra e sinistra la casa gira
const daY = e => { const r = quota.getBoundingClientRect(); toccata = true; vuole = limita(1 - (e.clientY - r.top) / r.height) * ALT; q.k = 190; q.c = 25; };
quota.addEventListener('pointerdown', e => { quota.setPointerCapture(e.pointerId); daY(e); }); quota.addEventListener('pointermove', e => { if (quota.hasPointerCapture(e.pointerId)) daY(e); });
quota.addEventListener('keydown', e => { const k = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1, PageUp: .5, PageDown: -.5, Home: -9, End: 9 }[e.key]; if (!k) return; e.preventDefault(); toccata = true; vuole = limita(vuole + k, 0, ALT); });
let presa = null; cv.addEventListener('pointerdown', e => { presa = [e.clientX, e.clientY, giroT, vuole]; cv.setPointerCapture(e.pointerId); sale.classList.add('presa'); }); cv.addEventListener('pointermove', e => { if (!presa) return; giroT = limita(presa[2] + (e.clientX - presa[0]) * .0052, -1.5, 1.5); if (e.pointerType === 'mouse' && Math.abs(e.clientY - presa[1]) > 6) { toccata = true; vuole = limita(presa[3] - (e.clientY - presa[1]) / (innerHeight * .62) * ALT, 0, ALT); } }); for (const x of ['pointerup', 'pointercancel']) cv.addEventListener(x, () => { presa = null; sale.classList.remove('presa'); });

$('#entra-b').addEventListener('click', () => dispatchEvent(new Event('entra-in-casa')));

// ------------------------------------------------------------------ il cinema: otto video girati dall'app da sola, uno dopo l'altro
const film = $('#proiettore'), scene = $$('.pellicola button'), musica = $('#musica'); let inOnda = 0, davanti = false; const segna = i => { inOnda = i; const b = scene[i]; scene.forEach((q, j) => { q.setAttribute('aria-pressed', j === i); q.style.setProperty('--p', 0); }); $('#ci-n').textContent = b.textContent; $('#ci-d').textContent = b.dataset.d; film.poster = `film/${b.dataset.f}.webp`; }, proietta = i => { segna(i); film.src = `film/${scene[i].dataset.f}.mp4`; film.play().catch(() => { film.controls = true; }); const r = scene[i].parentNode; r.scrollTo({ left: scene[i].offsetLeft - (r.clientWidth - scene[i].offsetWidth) / 2, behavior: fermo ? 'auto' : 'smooth' }); };
scene.forEach((b, i) => b.addEventListener('click', () => proietta(i))); film.addEventListener('ended', () => proietta((inOnda + 1) % scene.length)); film.addEventListener('timeupdate', () => scene[inOnda].style.setProperty('--p', film.duration ? (film.currentTime / film.duration).toFixed(3) : 0)); segna(0); if (fermo) film.controls = true;
musica.addEventListener('click', () => { film.muted = !film.muted; musica.setAttribute('aria-pressed', !film.muted); musica.textContent = film.muted ? 'Accendi la musica' : 'Spegni la musica'; if (!film.src) proietta(inOnda); else film.play().catch(() => {}); });
new IntersectionObserver(v => { davanti = v[0].isIntersecting; if (!davanti) film.pause(); else if (!fermo) film.src ? film.play().catch(() => {}) : proietta(0); }, { threshold: .35 }).observe(film);

// ------------------------------------------------------------------ il confronto, con un filo a piombo che oscilla
const passa = $('#passa'), filo = $('#filo'), X = new Molla(.5, 170, 22), osc = new Molla(0, 58, 3.4); let xv = .5, tenuto = false, visto = false;
const metti = e => { const r = passa.getBoundingClientRect(); xv = limita((e.clientX - r.left) / r.width, .02, .98); visto = true; };
passa.addEventListener('pointerdown', e => { tenuto = true; passa.setPointerCapture(e.pointerId); metti(e); }); passa.addEventListener('pointermove', e => { if (tenuto) metti(e); }); for (const x of ['pointerup', 'pointercancel']) passa.addEventListener(x, () => { tenuto = false; });
filo.addEventListener('keydown', e => { const k = { ArrowLeft: -.05, ArrowRight: .05, Home: -1, End: 1 }[e.key]; if (!k) return; e.preventDefault(); visto = true; xv = limita(xv + k, .02, .98); });
ciclo(passa, (t, dt) => { X.a = visto || fermo ? xv : .5 + Math.sin(t * .8) * .22; const p = X.x; X.passo(dt); osc.a = 0; osc.v += (X.x - p) * -58; osc.passo(dt); passa.style.setProperty('--x', `${(X.x * 100).toFixed(2)}%`); filo.style.transform = `rotate(${limita(osc.x * 9, -9, 9).toFixed(2)}deg)`; filo.setAttribute('aria-valuenow', Math.round(X.x * 100)); });

// ------------------------------------------------------------------ la stessa cucina a sei ore del giorno: render veri
const ORE = [[7, 'Che luce c’è alle sette?', 'Chiara e morbida. Il sole è ancora dall’altra parte.'], [12.5, 'E a mezzogiorno?', 'Tutto uniforme, nessuna ombra dura sul piano.'], [16, 'Che luce c’è alle quattro?', 'Il sole arriva sul tavolo.'], [18.5, 'E alle sei e mezza?', 'Entra di taglio e sale sui pensili.'], [20.25, 'Al tramonto?', 'La luce della cappa comincia a vincere.'], [22.5, 'E di notte?', 'Resta accesa solo la cappa, e fuori è blu.']];
const ore = $('#ore'), arco = $('#arco'), sole = $('#sole'), via = $('#via'), figure = ORE.map((_, i) => { const im = new Image(1440, 810); im.alt = ''; im.decoding = 'async'; im.dataset.src = `ore/${i}.webp`; $('#cielo').append(im); return im; }), O = new Molla(2 / 5, 90, 17); let ov = 2 / 5, quale = -1, tieneO = false, lung = via.getTotalLength();
figure[2].style.opacity = 1; appena(ore, () => figure.forEach(i => { i.src = i.dataset.src; }), '60%'); sole.insertAdjacentHTML('beforebegin', ORE.map((_, i) => { const p = via.getPointAtLength(lung * i / 5); return `<i style="left:${p.x / 10}%;top:${p.y / 1.9}%"></i>`; }).join(''));
const mettiO = e => { const r = arco.getBoundingClientRect(); ov = limita(((e.clientX - r.left) / r.width - .02) / .96); }; arco.addEventListener('pointerdown', e => { tieneO = true; arco.setPointerCapture(e.pointerId); mettiO(e); }); arco.addEventListener('pointermove', e => { if (tieneO) mettiO(e); }); for (const x of ['pointerup', 'pointercancel']) arco.addEventListener(x, () => { tieneO = false; });
arco.addEventListener('keydown', e => { const k = { ArrowLeft: -.1, ArrowRight: .1, Home: -1, End: 1 }[e.key]; if (!k) return; e.preventDefault(); ov = limita(ov + k); });
ciclo(ore, (t, dt) => {
  O.a = ov; O.passo(dt); const f = limita(O.x) * 5, i = Math.min(4, Math.floor(f)), k = f - i, r = [arco.clientWidth / 1000, arco.clientHeight / 190], p = via.getPointAtLength(lung * limita(O.x)); figure.forEach((im, j) => { const a = j === i ? 1 : j === i + 1 ? dolce(k) : 0; if (im._a !== a) { im._a = a; im.style.opacity = a; } });
  sole.style.transform = `translate(${p.x * r[0]}px,${p.y * r[1]}px)`; const n = tratto(4.1, 4.9, f); sole.style.setProperty('--luna', n.toFixed(2)); sole.classList.toggle('notte', n > .5); const h = mix(ORE[i][0], ORE[i + 1][0], k), m = Math.round(h * 4) * 15, s = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; if (sole.dataset.h !== s) { sole.dataset.h = s; sole.firstChild.textContent = s; arco.setAttribute('aria-valuetext', s); arco.setAttribute('aria-valuenow', Math.round(O.x * 100)); }
  const c = Math.round(f); if (c !== quale) { quale = c; $('#or-h').textContent = ORE[c][1]; $('#or-p').textContent = ORE[c][2]; }
});
