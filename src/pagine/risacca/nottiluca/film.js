// «Summer» dal lettore ufficiale di YouTube, con il video sempre in vista e niente sopra. Finché nessuno preme il pulsante qui non si carica nulla.
// Del lettore si sa soltanto a che punto è, qualche volta al secondo e con un po' di incertezza: l'orologio viene dal gioco (progetto di Risacca, web/nottiluca/js/tube.js).
let api = null;
/** Il codice ufficiale del lettore, preso da YouTube una volta sola. */
const carica = () => api ??= new Promise((si, no) => {
  const basta = () => { api = null; no(new Error('YouTube non risponde')); }, t = setTimeout(basta, 10000), s = document.createElement('script'); window.onYouTubeIframeAPIReady = () => { clearTimeout(t); si(); }; s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { clearTimeout(t); s.remove(); basta(); }; document.head.append(s);
});

export class Film {
  #p = null; #pronto = false; #stato = -1; #anello = []; #passo = 0; #tenuto; #mira = null; #letto = [0, 0]; #ultima = 0; #vol = -1; #volQuando = 0; #timer = 0; #fuori = 0; #piano = [1, 1, 0, 1];
  /** da, a: il pezzo che si ripete, in secondi. di: { parte(), aspetta(perché), guasto() } */
  constructor(el, { video, da, a, battuta }, di) { Object.assign(this, { el, video, da, a, battuta, di, aperto: true, zitto: false, vuole: true }); this.#tenuto = da; }
  /** daSolo: con le animazioni ferme nessuno chiama batti a ogni fotogramma, e il lettore si segue con un orologio suo. */
  async apri(daSolo) {
    if (daSolo) this.orologio = setInterval(() => this.batti(), 50); try { await carica(); } catch { if (this.aperto) this.di.guasto(); return; } if (!this.aperto) return; const posto = document.createElement('div'); this.el.replaceChildren(posto);
    this.#p = new YT.Player(posto, { host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: this.video, playerVars: { playsinline: 1, rel: 0, disablekb: 1, iv_load_policy: 3, autoplay: 1, start: Math.floor(this.da), origin: location.origin },
      events: { onReady: () => { if (!this.aperto) return; this.#pronto = true; this.el.querySelector('iframe')?.setAttribute('title', 'Il video, nel lettore di YouTube'); this.#volume(0, true); if (this.vuole) this.riprendi(); }, onStateChange: ({ data }) => this.#sente(data), onError: () => { if (this.aperto) this.di.guasto(); }, onAutoplayBlocked: () => { if (this.aperto) this.di.aspetta('tocca'); } } });
    clearTimeout(this.#timer); this.#timer = setTimeout(() => { if (this.aperto && !this.#pronto) this.di.guasto(); }, 12000);
  }
  /** Da capo: si torna all'inizio del pezzo e si riparte. */
  riprendi() { this.vuole = true; if (!this.#pronto) return; this.#cerca(this.da); this.#p.playVideo(); clearTimeout(this.#timer); this.#timer = setTimeout(() => { if (this.aperto && this.vuole && this.#stato !== 1) this.di.aspetta('tocca'); }, 4500); }
  pausa() { this.vuole = false; clearTimeout(this.#timer); this.#tenuto = this.at(); if (this.#pronto) { this.#volume(0, true); this.#p.pauseVideo(); } }
  chiudi() { this.aperto = false; clearInterval(this.orologio); clearTimeout(this.#timer); try { this.#p?.destroy(); } catch { /* non era ancora nato */ } this.#p = null; this.el.replaceChildren(); }
  muto(si) { this.zitto = si; this.#volume(0, true); }
  /** Un menu aperto abbassa anche il video: il filtro no, il suo suono non si tocca. */
  menu(si) { const ora = performance.now(); this.#piano = [this.#quanto(ora), si ? .355 : 1, ora, si ? 250 : 400]; }
  #quanto(ora) { const [a, b, da, dura] = this.#piano; return a + (b - a) * Math.min(1, (ora - da) / dura); }

  /** Si sente davvero: non carica, non è in pausa, non è una pubblicità. */
  get va() { return this.#stato === 1 && this.#anello.length > 0 && !this.#mira; }
  /** A che punto è, in secondi, in quell'istante della pagina. */
  at(ora = performance.now()) { return this.va ? ora / 1000 + this.#passo : this.#tenuto; }
  /** Una volta per fotogramma. */
  batti() {
    if (this.#stato !== 1 || !this.#pronto) return; const ora = performance.now(), t = this.at(ora);
    if (this.va) { if (t >= this.a - .03) { this.#cerca(this.da); return; } this.#volume(Math.min(1, Math.max(0, (t - this.da) / this.battuta)) * Math.min(1, Math.max(0, (this.a - t) / .3)) * this.#quanto(ora)); } // nella prima battuta sale, alla fine del giro si abbassa
    if (ora - this.#ultima < 90) return; this.#ultima = ora; const qui = this.#p.getCurrentTime?.() ?? 0; if (qui !== this.#letto[0]) this.#letto = [qui, ora];
    // appena spostato, per un attimo il lettore dice ancora dov'era prima; se stava aprendo il video la richiesta è andata persa, e gliela si ripete
    if (this.#mira) { const m = this.#mira; if (qui < m.t - .4 || qui > m.t + 1.5 + (ora - m.da) / 1000) { if (ora - m.da > 900 && m.volte++ < 8) { m.da = ora; this.#p.seekTo(m.t, true); } return; } this.#mira = null; this.#anello.length = 0; }
    if (qui < this.da - 1 || qui > this.a + 1) { this.#fermati(); this.#fuori ||= ora; if (ora - this.#fuori > 2500) { this.#fuori = ora; this.#cerca(this.da); } return; } this.#fuori = 0; // una pubblicità, o qualcuno ha spostato il video altrove
    if (ora - this.#letto[1] > 450) { this.#fermati(); return; } // dice che suona, ma sta fermo: carica, o c'è una pubblicità
    const s = qui - ora / 1000, r = this.#anello; if (!r.length || Math.abs(s - this.#passo) > .16) { const nuovo = !r.length; r.length = 0; this.#passo = s; if (nuovo) queueMicrotask(() => this.di.parte()); } r.push(s); if (r.length > 25) r.shift(); this.#passo += ([...r].sort((a, b) => a - b)[r.length >> 1] - this.#passo) * (r.length < 6 ? .5 : .15);
  }
  #fermati() { if (this.#anello.length) { this.#tenuto = this.at(); this.#anello.length = 0; this.di.aspetta('video'); } }
  #cerca(t) { this.#volume(0, true); this.#tenuto = t; this.#anello.length = 0; this.#mira = { t, da: performance.now(), volte: 0 }; this.#p.seekTo(t, true); }
  #volume(v, subito) { if (!this.#pronto) return; const n = this.zitto ? 0 : Math.round(v * 100), ora = performance.now(); if (n === this.#vol || (!subito && ora - this.#volQuando < 50)) return; this.#vol = n; this.#volQuando = ora; this.#p.setVolume(n); if (n) this.#p.unMute?.(); }
  /** 1 suona, 2 in pausa, 0 finito, 3 carica: finché carica il tempo sta fermo. */
  #sente(stato) { if (!this.aperto) return; const era = this.#stato; if (stato !== 1 && era === 1 && !this.#mira) this.#tenuto = this.at(); this.#stato = stato; if (stato === 1) { this.#anello.length = 0; this.#ultima = 0; this.#letto = [-1, performance.now()]; clearTimeout(this.#timer); if (!this.vuole) this.#p.pauseVideo(); } else { this.#anello.length = 0; if (this.vuole) this.di.aspetta(stato === 2 ? 'pausa' : 'video'); if (stato === 0) this.riprendi(); } }
}
