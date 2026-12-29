// Fotocamera con contorno dal vivo, scatto automatico, documento o carta d'identità.
import * as A from './archivio.js';
import {h, ic, vai, indietro, tondo, vibra, anima, avviso, errore, scegliFoto, guscio, conferma, azioni} from './base.js';

const scarto = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const area = (q) => { let s = 0; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s += q[2 * i] * q[2 * j + 1] - q[2 * j] * q[2 * i + 1]; } return Math.abs(s) / 2; };

/** Su una tessera la foto e gli sfondi colorati verrebbero scambiati per ombre: qui si parte senza ritocchi. */
const TESSERA = {tessera: true, filtro: 0, ombre: false, dita: false};

/** Apre la fotocamera. fine(pagine) riceve le pagine scattate (mai vuote). */
export function fotocamera(fine) {
  let flusso, traccia, vivo = false, scatto = false, modo = 0, fronte = null, luce = false, veglia = null;
  let q = null, mostrato = null, fermoDa = 0, prima = null, ultimo = null, cambia = false, vuoti = 0, sicuro = false, avanzo = 0, ultimoGiro = 0, lento = 0;
  const pagine = [], file = [];
  const video = h('video', {playsInline: true, muted: true, autoplay: true}); video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
  const lente = h('canvas'), suggerimento = h('div.suggerimento', 'Inquadra il documento'), lampo = h('div.lampo');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'contorno');
  svg.innerHTML = '<polygon class="piano"/><polygon class="giro" pathLength="100"/>';
  const [piano, giro] = svg.children;
  const mirino = h('div.mirino', video, svg, suggerimento, lampo);
  const autoB = h('button.pillola', {onclick: () => { A.salvaPref('auto', !A.pref.auto); vibra(); segnaAuto(); fermoDa = performance.now(); }});
  const segnaAuto = () => { autoB.textContent = A.pref.auto ? 'Auto' : 'Manuale'; autoB.setAttribute('aria-pressed', A.pref.auto); autoB.setAttribute('aria-label', 'Scatto automatico'); };
  segnaAuto();
  const luceB = tondo('flash_off', 'Torcia', accendi, '.scuro'); luceB.hidden = true;
  const mini = h('button.mini', {onclick: finito, 'aria-label': 'Pagine scattate', hidden: true}), finitoB = h('button.finito', {onclick: finito, hidden: true}, 'Fine');
  const otturatore = h('button.otturatore', {onclick: () => scatta(), 'aria-label': 'Scatta'});
  const modi = ['Documento', "Carta d'identità"].map((t, i) => h('button', {onclick: () => scegli(i), 'aria-pressed': i === 0}, t));
  const el = h('div.schermo.camera', h('div.alto', tondo('close', 'Chiudi', esci, '.scuro'), autoB, luceB), mirino,
    h('div.modi', modi), h('div.comandi', h('div.lato', tondo('photo', 'Importa dalle foto', importa, '.scuro'), mini), otturatore, h('div.lato.fine', finitoB)));

  function scegli(i) {
    if (i === modo || scatto) return;
    modo = i; fronte = null; vibra(); q = prima = null;
    modi.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  }
  const dici = (t) => { if (suggerimento.textContent !== t) suggerimento.textContent = t; };

  async function avvia() {
    if (vivo) return;
    vivo = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), {name: 'NotSupportedError'});
      const f = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 4032}, height: {ideal: 3024}}});
      if (!vivo) return f.getTracks().forEach((t) => t.stop());
      flusso = f; traccia = f.getVideoTracks()[0];
      video.srcObject = f; await video.play();
      luceB.hidden = !(traccia.getCapabilities?.().torch || guscio);
      veglia = guscio ? (guscio.sveglio(true).catch(() => {}), null) : await navigator.wakeLock?.request('screen').catch(() => null);
      fermoDa = performance.now();
      requestAnimationFrame(ciclo);
    } catch (e) {
      vivo = false;
      senza(e);
    }
  }
  function ferma() {
    vivo = false; q = mostrato = null; disegna();
    flusso?.getTracks().forEach((t) => t.stop()); flusso = traccia = null; video.srcObject = null;
    if (luce) { luce = false; luceB.innerHTML = ic('flash_off'); luceB.setAttribute('aria-pressed', false); if (guscio) guscio.torcia(0).catch(() => {}); }
    guscio ? guscio.sveglio(false).catch(() => {}) : veglia?.release?.().catch(() => {});
    veglia = null;
  }
  async function senza(e) {
    const no = e.name === 'NotAllowedError' || e.name === 'SecurityError';
    dici('Fotocamera non disponibile');
    const v = await avviso(no ? 'Fotocamera non autorizzata' : 'Fotocamera non disponibile', no ? 'Consenti la fotocamera nelle impostazioni di iPhone per vedere il contorno del foglio dal vivo. Intanto puoi scattare con la fotocamera di iPhone: il ritaglio resta automatico.' : 'Puoi scattare con la fotocamera di iPhone o scegliere una foto: il ritaglio resta automatico.',
      [{t: 'Scatta con iPhone', v: 1}, ...(no && guscio ? [{t: 'Apri Impostazioni', v: 2}] : []), {t: 'Annulla'}]);
    if (v === 1) daFile(await scegliFoto({molte: false, scatta: true}));
    else if (v === 2) guscio.impostazioni();
    else if (!pagine.length) indietro();
  }
  async function accendi() {
    try {
      if (traccia?.getCapabilities?.().torch) await traccia.applyConstraints({advanced: [{torch: !luce}]}); else if (guscio) await guscio.torcia(luce ? 0 : 1);
      luce = !luce; luceB.innerHTML = ic(luce ? 'flash' : 'flash_off'); luceB.setAttribute('aria-pressed', luce);
    } catch (e) { errore(e); }
  }

  let occupato = false;
  async function guarda(t) {
    const w = video.videoWidth, hh = video.videoHeight;
    if (!w || occupato || scatto) return;
    occupato = true; ultimoGiro = t;
    try {
      const k = 320 / Math.max(w, hh), W = Math.round(w * k) & ~1, H = Math.round(hh * k) & ~1;
      if (lente.width !== W || lente.height !== H) { lente.width = W; lente.height = H; }
      const x = lente.getContext('2d', {willReadFrequently: true});
      x.imageSmoothingQuality = 'medium'; x.drawImage(video, 0, 0, W, H);
      const dati = x.getImageData(0, 0, W, H).data.buffer, t0 = performance.now();
      const r = await A.camera.chiedi('vivo', {dati, w: W, h: H, tessera: modo === 1}, [dati]);
      lento = lento * 0.8 + (performance.now() - t0) * 0.2;
      if (vivo && !scatto) visto(r);
    } catch { /* il prossimo fotogramma riprova */ } finally { occupato = false; }
  }
  /** Stesse regole dell'app Android: 1 secondo fermo, bordi sicuri, poi si aspetta la pagina dopo. */
  function visto(r) {
    const ora = performance.now();
    if (!r) {
      q = prima = null; fermoDa = ora; avanzo = 0;
      if (++vuoti > 6) cambia = false;
      return dici(modo ? (fronte ? 'Ora inquadra il retro' : 'Inquadra il fronte') : 'Inquadra il documento');
    }
    vuoti = 0; q = r.quad; sicuro = r.sicuro;
    if (!prima || scarto(q, prima) > 0.03) fermoDa = ora;
    prima = q;
    if (cambia && ultimo && scarto(q, ultimo) > 0.15) cambia = false;
    avanzo = 0;
    if (!sicuro) return dici('Bordi incerti · scatta tu e controlla il ritaglio');
    if (area(q) < 0.16 && !modo) return dici('Avvicinati');
    if (!A.pref.auto || cambia) return dici(cambia ? (modo && fronte ? 'Gira la carta e inquadra il retro' : 'Passa alla pagina successiva') : modo ? (fronte ? 'Scatta il retro' : 'Scatta il fronte') : 'Documento rilevato');
    avanzo = Math.min(1, (ora - fermoDa) / 1000);
    dici(avanzo < 0.15 ? 'Documento rilevato' : 'Tieni fermo…');
    if (avanzo >= 1) scatta(true);
  }
  function riquadro() { // dove finisce il video dentro il mirino (object-fit: contain)
    const W = mirino.clientWidth, H = mirino.clientHeight, k = Math.min(W / (video.videoWidth || 3), H / (video.videoHeight || 4)), w = (video.videoWidth || 3) * k, hh = (video.videoHeight || 4) * k;
    return {x: (W - w) / 2, y: (H - hh) / 2, w, h: hh};
  }
  function disegna() {
    svg.style.opacity = mostrato && q ? 1 : 0;
    if (!mostrato) return;
    const r = riquadro(), p = [0, 1, 2, 3].map((i) => `${(r.x + mostrato[2 * i] * r.w).toFixed(1)},${(r.y + mostrato[2 * i + 1] * r.h).toFixed(1)}`).join(' ');
    piano.setAttribute('points', p); giro.setAttribute('points', p);
    svg.classList.toggle('incerto', !sicuro);
    giro.style.strokeDashoffset = 100 - avanzo * 100;
  }
  function ciclo(t) {
    if (!vivo) return;
    if (q) mostrato = mostrato && scarto(q, mostrato) < 0.4 ? mostrato.map((v, i) => v + (q[i] - v) * 0.28) : q.slice();
    disegna();
    if (t - ultimoGiro > Math.max(90, lento * 1.6)) guarda(t); // sui telefoni lenti rallenta da solo
    requestAnimationFrame(ciclo);
  }

  async function scatta() {
    if (scatto) return;
    if (!vivo || !video.videoWidth) return daFile(await scegliFoto({molte: false, scatta: true}));
    scatto = true; ultimo = q && q.slice(); cambia = true; avanzo = 0;
    vibra('media'); anima(lampo, [{opacity: 0.85}, {opacity: 0}], 320);
    const c = A.tela(video.videoWidth, video.videoHeight);
    c.getContext('2d').drawImage(video, 0, 0);
    try { await aggiungi(await A.acquisisci(c, {tessera: modo === 1, riserva: ultimo})); } catch (e) { errore(e); } finally { A.libera(c); scatto = false; fermoDa = performance.now(); }
  }
  async function daFile(l) {
    for (const f of l) try { await aggiungi(await A.acquisisci(await A.apri(f), {tessera: modo === 1})); } catch (e) { errore(e); }
  }
  async function importa() { daFile(await scegliFoto()); }
  async function aggiungi(s) {
    file.push(s.file);
    const foto = {file: s.file, quad: s.quad};
    if (modo === 1) {
      if (!fronte) { fronte = {foto, rivedi: !s.sicuro}; vibra('successo'); return dici('Ora inquadra il retro'); }
      pagine.push(A.nuovaPagina([fronte.foto, foto], {...TESSERA, rivedi: fronte.rivedi || !s.sicuro}));
      fronte = null;
    } else pagine.push(A.nuovaPagina([foto], {rivedi: !s.sicuro}));
    const p = pagine[pagine.length - 1], c = await A.componi(p, 200).catch(() => null);
    if (c) { mini.replaceChildren(c); anima(mini, [{transform: 'scale(.6)'}, {transform: 'scale(1.12)'}, {transform: 'none'}], 420); }
    mini.dataset.n = pagine.length; mini.hidden = finitoB.hidden = false;
    finitoB.textContent = `Fine (${pagine.length})`;
  }
  let chiuso = false;
  async function finito() {
    if (scatto || chiuso) return;
    if (fronte && !(await conferma('Manca il retro', 'Hai scattato solo il fronte della carta. Vuoi tenere solo quello?', 'Tieni il fronte', false))) return;
    if (fronte) { pagine.push(A.nuovaPagina([fronte.foto], {...TESSERA, rivedi: fronte.rivedi})); fronte = null; }
    if (!pagine.length) return indietro();
    indietro(); // le pagine passano a fine() quando la schermata si chiude
  }
  async function esci() {
    if ((pagine.length || fronte) && !(await conferma('Eliminare le scansioni?', 'Le pagine appena scattate non verranno salvate.', 'Elimina'))) return;
    chiuso = true; A.butta(file); indietro();
  }
  const visibile = () => { if (document.hidden) ferma(); else avvia(); };
  vai({el, modale: true, mostra: () => { document.addEventListener('visibilitychange', visibile); avvia(); }, chiudi: () => { document.removeEventListener('visibilitychange', visibile); ferma(); if (!chiuso && pagine.length) setTimeout(() => fine(pagine)); else if (!chiuso) A.butta(file); }});
}

/** Aggiungere pagine: fotocamera o foto già fatte. */
export const aggiungiDa = (fine) => azioni(null, [{t: 'Scansiona', ic: 'camera', f: () => fotocamera(fine)}, {t: 'Importa dalle foto', ic: 'photo', f: async () => { const p = await importaFoto(); if (p.length) fine(p); }}]);
export async function importaFoto() {
  const {hud} = await import('./base.js'), l = await scegliFoto(), pagine = [];
  if (!l.length) return pagine;
  const a = hud('Cerco il foglio…', 'attesa', 0);
  for (const [i, f] of l.entries()) {
    if (l.length > 1) a.testo(`Foto ${i + 1} di ${l.length}`);
    try { const s = await A.acquisisci(await A.apri(f)); pagine.push(A.nuovaPagina([{file: s.file, quad: s.quad}], {rivedi: !s.sicuro})); } catch (e) { a.via(); await avviso('Foto non importata', `${f.name}: ${e.message}`); }
  }
  a.via();
  return pagine;
}
