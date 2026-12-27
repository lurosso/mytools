import {
  fmt, fmtPlain, parseAmount, hasOperator, round2, clamp, sum, todayISO, addDaysISO, addMonthsISO,
  daysBetween, shortDate, monthName, monthYear, dayHeading, uid, haptic, esc, download, isISODate, isNativeApp, fromISO, IPHONE, inHome,
} from './util.js';
import { createStore } from './store.js';
import { liquidify, setLiquidEnabled, spring, supportsLiquid } from './glass.js';
import { guessCategory, tidyMerchant } from './categorize.js';
import { processReceipt, saveReceipt, loadReceipt, loadReceiptImage, deleteReceipt, exportReceipt, setServerMode, base64ToBlob } from './receipts.js';

// Nell'APK la versione la dà Android (quella di android/build.py)
const VERSION = (() => { try { return window.StipettoNative?.version?.() || '1.3.1'; } catch { return '1.3.1'; } })();
const receiptsLabel = (n) => (n ? `${n} ${n === 1 ? 'ricevuta salvata' : 'ricevute salvate'}: vedile e salvale in ${IPHONE ? 'Foto' : 'Galleria'}` : 'Nessuna ricevuta ancora: si salvano quando ne carichi una con una spesa');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const EASE = 'cubic-bezier(.23, 1, .32, 1)';

/* ---------------- Icone & categorie ---------------- */
const ICONS = {
  food: '<path d="M5 9h12v4a6 6 0 0 1-12 0z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5h-1.9"/><path d="M8 3.5V6M11 3.5V6M14 3.5V6"/>',
  go: '<path d="M4 16v-4.5L6.5 6h11l2.5 5.5V16z"/><path d="M4 16v2.5h3V16M17 16v2.5h3V16M4.5 11.5h15"/>',
  fun: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  shop: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  health: '<path d="M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.3-7 9.6-7 9.6z"/>',
  other: '<circle cx="6.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="17.5" cy="12" r="1.3"/>',
  income: '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 20h14"/>',
  extra: '<path d="M12 5v14M5 12h14"/>',
  cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 9z"/>',
  upload: '<path d="M12 15V4M7 9l5-5 5 5"/><path d="M5 20h14"/>',
  table: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M4 10h16M10 10v9"/>',
  drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/>',
  wave: '<path d="M3 13c2.5-4 4.5-4 7 0s4.5 4 7 0 3-3 4-3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
  server: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5z"/><path d="M5.5 10v7M10 10v7M14 10v7M18.5 10v7M3.5 20h17"/>',
  refresh: '<path d="M19.5 10.5A7.5 7.5 0 0 0 5.6 7.4M4.5 4.5v3.4h3.4M4.5 13.5a7.5 7.5 0 0 0 13.9 3.1M19.5 19.5v-3.4h-3.4"/>',
};
const svg = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
const ico = (name, color) => `<span class="ico" style="--cc:${color}">${svg(name)}</span>`;
const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

const CATS = [
  { id: 'food', label: 'Cibo', color: '#ffb86b' },
  { id: 'go', label: 'Trasporti', color: '#6bd5ff' },
  { id: 'fun', label: 'Svago', color: '#c08bff' },
  { id: 'shop', label: 'Shopping', color: '#ff7ab8' },
  { id: 'home', label: 'Casa', color: '#7cf2c4' },
  { id: 'health', label: 'Salute', color: '#ff8f7a' },
  { id: 'other', label: 'Altro', color: '#a9a7c9' },
];
const catOf = (id) => CATS.find((c) => c.id === id) || CATS[CATS.length - 1];

/* ---------------- Preferenze ---------------- */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const prefs = (() => {
  try { return { liquid: true, motion: true, ...JSON.parse(localStorage.getItem('stipetto.prefs') || '{}') }; }
  catch { return { liquid: true, motion: true }; }
})();
const animOK = () => prefs.motion && !reduceMotion.matches;
function applyPrefs() {
  document.documentElement.dataset.motion = animOK() ? 'on' : 'off';
  setLiquidEnabled(prefs.liquid);
}
function savePrefs() { try { localStorage.setItem('stipetto.prefs', JSON.stringify(prefs)); } catch { /* */ } applyPrefs(); }

/* ---------------- Modello: dai movimenti ai "mesi di stipetto" ---------------- */
// Ogni stipetto apre un periodo che dura fino al prossimo stipetto (come le righe dell'Excel).
// Spese ed entrate extra finiscono nel periodo in cui cade la loro data, oppure in quello
// scelto a mano (campo "period"): così si possono aggiungere spese a un mese già passato.
function periodForDate(periods, date) {
  let p = periods[0];
  for (const q of periods) if (q.start && q.start <= date) p = q;
  return p;
}

function buildModel(items, today) {
  const sorted = [...items].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.createdAt || 0) - (b.createdAt || 0)));
  const salaries = sorted.filter((i) => i.type === 'income' && i.kind !== 'extra');
  const periods = salaries.length
    ? salaries.map((s, k) => ({ id: s.id, start: s.date, end: salaries[k + 1]?.date ?? null, salary: s, entries: [] }))
    : [{ id: 'all', start: null, end: null, salary: null, entries: [] }];
  const byId = new Map(periods.map((p) => [p.id, p]));
  for (const it of sorted) {
    if (it.type === 'income' && it.kind !== 'extra') continue;
    const p = (it.period && byId.get(it.period)) || periodForDate(periods, it.date);
    p.entries.push(it);
  }
  for (const p of periods) {
    const exps = p.entries.filter((e) => e.type === 'expense');
    const extras = p.entries.filter((e) => e.type === 'income');
    p.income = round2((p.salary?.amount || 0) + sum(extras));
    p.spent = sum(exps);
    p.left = round2(p.income - p.spent);
    p.future = !!p.start && p.start > today;
    p.nextStart = p.end || (p.start ? addMonthsISO(p.start, 1) : null);
    p.estimated = !p.end;
    p.list = p.salary ? [p.salary, ...p.entries] : [...p.entries];
    const byCat = new Map();
    exps.forEach((e) => byCat.set(e.cat || 'other', round2((byCat.get(e.cat || 'other') || 0) + e.amount)));
    p.byCat = [...byCat].map(([id, total]) => ({ id, total })).sort((a, b) => b.total - a.total);
  }
  let currentIdx = 0;
  periods.forEach((p, i) => { if (!p.start || p.start <= today) currentIdx = i; });
  const incomes = items.filter((i) => i.type === 'income');
  const spent = sum(items.filter((i) => i.type === 'expense'));
  const received = sum(incomes.filter((i) => i.date <= today));
  const projected = sum(incomes);
  return {
    periods, currentIdx,
    totals: { received, spent, left: round2(received - spent), projected, projLeft: round2(projected - spent) },
  };
}

/* ---------------- Stato ---------------- */
const store = createStore();
const state = { view: 'home', periodId: null, revealId: null, chartPeriod: null, chartSel: null, chartYear: null, yearSel: null };
let model = buildModel([], todayISO());
let knownIds = null;
let deferredInstall = null;
let excelAvailable = false; // c'è public/dati-excel.json da importare?
let holding = null;

const viewIdx = () => {
  if (state.periodId) { const i = model.periods.findIndex((p) => p.id === state.periodId); if (i >= 0) return i; }
  return model.currentIdx;
};
const lastSalary = () => [...store.items].filter((i) => i.type === 'income' && i.kind !== 'extra').sort((a, b) => (a.date < b.date ? 1 : -1))[0];

/* ---------------- Toast ---------------- */
function toast(msg, { action, onAction, ms } = {}) {
  const box = $('#toasts');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}`;
  box.append(t);
  while (box.children.length > 3) box.firstElementChild.remove();
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('in')));
  const kill = () => { clearTimeout(timer); t.classList.replace('in', 'out') || t.classList.add('out'); setTimeout(() => t.remove(), 200); };
  const timer = setTimeout(kill, ms ?? (action ? 5000 : 2600));
  t.querySelector('button')?.addEventListener('click', () => { onAction?.(); haptic(8); kill(); });
}

/* ---------------- Numeri che scorrono ---------------- */
function paintBig(el, v) {
  el._shown = v;
  const [int, dec] = fmtPlain(Math.abs(v)).split(',');
  el.firstElementChild.textContent = (v < -0.004 ? '−' : '') + int;
  el.lastElementChild.textContent = `,${dec} €`;
}
function tween(el, to, paint, dur = 750) {
  const from = el._shown ?? 0;
  cancelAnimationFrame(el._raf);
  if (!animOK() || Math.abs(from - to) < 0.005) { paint(el, to); return; }
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - t0) / dur);
    paint(el, from + (to - from) * (1 - Math.pow(1 - t, 4)));
    if (t < 1) el._raf = requestAnimationFrame(step);
  };
  el._raf = requestAnimationFrame(step);
}

/* ---------------- Meter a categorie ---------------- */
function meterSegs(p) {
  const base = Math.max(p.income, p.spent) || 1;
  const segs = p.byCat.map((c) => `<i style="--cc:${catOf(c.id).color};width:calc(${(c.total / base) * 100}% - 2px)"></i>`).join('');
  return { segs, hide: clamp(100 - (p.spent / base) * 100, 0, 100) };
}

/* ---------------- HOME ---------------- */
function periodTitle(p) { return p.salary ? `Stipetto di ${monthName(p.start)}` : 'Tutti i movimenti'; }
function periodRange(p) {
  if (!p.start) return 'Aggiungi uno stipetto per iniziare un mese';
  return `${shortDate(p.start)} → ${shortDate(addDaysISO(p.nextStart, -1))}${p.start.slice(0, 4) !== todayISO().slice(0, 4) ? ' ' + p.start.slice(0, 4) : ''}`;
}

function renderHome({ dir = 0, stagger = false, newIds = null } = {}) {
  const today = todayISO();
  const idx = viewIdx();
  const p = model.periods[idx];
  const isCurrent = idx === model.currentIdx;
  const hasData = store.items.length > 0;

  $('#p-title').textContent = periodTitle(p);
  $('#p-range').textContent = periodRange(p);
  $('#p-prev').disabled = idx <= 0;
  $('#p-next').disabled = idx >= model.periods.length - 1;
  $('#p-today').hidden = isCurrent;

  const big = $('#h-left');
  big.classList.toggle('neg', p.left < 0);
  tween(big, p.left, paintBig);
  $('#h-eyebrow').textContent = !hasData ? 'Benvenuto' : p.left < 0 ? 'Sei sotto di' : p.future ? 'Previsto' : isCurrent ? 'Ti rimangono' : 'Ti erano rimasti';
  const badge = $('#h-badge');
  const over = p.left < 0 && p.income > 0;
  badge.className = 'badge ' + (over ? 'over' : p.future ? 'future' : isCurrent && p.start ? 'live' : '');
  badge.textContent = over ? 'Sforato' : p.future ? 'Previsto' : isCurrent && p.start ? 'In corso' : p.start ? 'Chiuso' : '';
  const extras = p.entries.filter((e) => e.type === 'income').length;
  $('#h-sub').textContent = p.income > 0
    ? `su ${fmt(p.income)}${extras ? ` (stipetto + ${extras} extra)` : ''}`
    : hasData ? 'nessuno stipetto in questo periodo' : 'Aggiungi il tuo primo stipetto';

  const { segs, hide } = meterSegs(p);
  const meter = $('#h-meter');
  meter.innerHTML = segs;
  meter.style.clipPath = `inset(0 ${hide}% 0 0 round 99px)`;
  $('#h-legend').innerHTML = p.byCat.slice(0, 4).map((c) => `<span style="--cc:${catOf(c.id).color}">${catOf(c.id).label} <em>${fmt(c.total)}</em></span>`).join('')
    + (p.byCat.length > 4 ? `<span style="--cc:#fff3">+${p.byCat.length - 4}</span>` : '');

  const set = (n, label, value) => { $(`#s${n}-l`).textContent = label; $(`#s${n}`).textContent = value; };
  set(1, 'Speso', fmt(p.spent));
  const moves = p.entries.length;
  if (isCurrent && p.start && !p.future) {
    const daysLeft = Math.max(1, daysBetween(today, p.nextStart));
    set(2, 'Al giorno', fmt(Math.max(0, p.left) / daysLeft));
    set(3, p.estimated ? 'Stipetto tra ~' : 'Stipetto tra', `${daysLeft} ${daysLeft === 1 ? 'giorno' : 'giorni'}`);
  } else if (p.future) {
    set(2, 'Movimenti', String(moves));
    set(3, 'Arriva il', shortDate(p.start));
  } else if (p.start) {
    set(2, 'Movimenti', String(moves));
    set(3, 'Chiuso il', shortDate(addDaysISO(p.nextStart, -1)));
  } else {
    set(2, 'Movimenti', String(moves));
    set(3, 'Entrate', fmt(p.income));
  }

  renderList(p, { stagger, newIds });

  const banner = $('#install-banner');
  banner.hidden = !(deferredInstall || (IPHONE && !inHome())) || localStorage.getItem('stipetto.installDismissed') === '1';

  if (dir && animOK()) {
    const swap = $('#hero-swap');
    swap.animate([{ opacity: 0, transform: `translateX(${dir * 34}px)`, filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 380, easing: EASE });
    $('#list').animate([{ opacity: 0, transform: `translateX(${dir * 20}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
  }
}

function rowHTML(it) {
  const inc = it.type === 'income';
  const c = inc ? { label: it.kind === 'extra' ? 'Entrata extra' : 'Stipetto', color: '#5ef2b5' } : catOf(it.cat);
  const title = it.note || c.label;
  const sub = [it.note ? c.label : inc ? 'Entrata' : '', it.source === 'revolut' ? 'Revolut' : '', it.receipt ? '🧾 ricevuta' : ''].filter(Boolean).join(' · ');
  return `<li class="row" data-id="${esc(it.id)}">
    <div class="row-bg">${svg('trash')}Elimina</div>
    <div class="row-fg">
      ${ico(inc ? (it.kind === 'extra' ? 'extra' : 'income') : c.id, c.color)}
      <div class="row-txt"><div class="row-title">${esc(title)}</div>${sub ? `<div class="row-sub">${esc(sub)}</div>` : ''}</div>
      <div class="row-amt ${inc ? 'pos' : ''}">${inc ? '+' : '−'}${fmt(it.amount)}</div>
    </div></li>`;
}

function renderList(p, { stagger, newIds }) {
  const ul = $('#list');
  const today = todayISO();
  const rows = [...p.list].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.createdAt || 0) - (a.createdAt || 0)));
  $('#list-count').textContent = rows.length ? `${rows.length} ${rows.length === 1 ? 'movimento' : 'movimenti'}` : '';
  if (!store.items.length) {
    ul.innerHTML = `<li class="welcome"><div class="orb"></div><b>Iniziamo!</b>
      <p>Aggiungi lo <b>stipendio</b> che ricevi (qui lo chiamiamo «stipetto»): da quel giorno parte il tuo mese. Poi segna le spese con il tasto <b>+</b>, anche fotografando lo scontrino.</p>
      <p>Stipetto ti dice quanto ti resta e quanto puoi spendere al giorno.</p>
      ${store.status.mode === 'local' ? '<p class="welcome-note">Tutto resta su questo dispositivo: niente account, niente pubblicità.</p>' : ''}
      <div class="btns"><button class="btn btn-small" type="button" data-act="first-income">Aggiungi lo stipendio</button>
      ${excelAvailable ? '<button class="btn btn-soft" type="button" data-act="import-excel">Importa dati Excel</button>' : ''}
      <button class="btn btn-soft" type="button" data-act="import">Importa backup</button></div></li>`;
    return;
  }
  if (!rows.length) {
    ul.innerHTML = `<li class="list-empty">Nessun movimento in questo periodo.<br>Tocca + per aggiungere una spesa.</li>`;
    return;
  }
  const groups = [];
  for (const r of rows) {
    const g = groups[groups.length - 1];
    if (g && g.date === r.date) g.items.push(r); else groups.push({ date: r.date, items: [r] });
  }
  ul.innerHTML = groups.map((g) => {
    const out = sum(g.items.filter((i) => i.type === 'expense'));
    return `<li class="day"><span>${esc(dayHeading(g.date, today))}</span><span>${out ? '−' + fmt(out) : ''}</span></li>${g.items.map(rowHTML).join('')}`;
  }).join('');

  if (!animOK()) return;
  if (stagger) {
    [...ul.children].slice(0, 16).forEach((el, i) => el.animate(
      [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay: i * 30, easing: EASE, fill: 'backwards' },
    ));
  } else if (newIds?.size) {
    newIds.forEach((id) => {
      const el = ul.querySelector(`.row[data-id="${CSS.escape(id)}"]`);
      el?.animate([{ opacity: 0, transform: 'scale(.94)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 480, easing: EASE });
    });
  }
}

/* ---------------- STORICO ---------------- */
function renderHistory(stagger = false) {
  const { periods, totals } = model;
  $('#totals').innerHTML = `
    <div class="total-card wide glass"><span>Totale rimasto</span><b class="${totals.left < 0 ? 'neg' : ''}">${fmt(totals.left)}</b>
      ${totals.projected !== totals.received ? `<p class="proj">Con gli stipetti già previsti: ${fmt(totals.projLeft)}</p>` : '<p class="proj">Entrate ricevute meno tutte le spese</p>'}</div>
    <div class="total-card card"><span>Totale entrate</span><b>${fmt(totals.received)}</b></div>
    <div class="total-card card"><span>Totale speso</span><b>${fmt(totals.spent)}</b></div>`;
  $('#periods-count').textContent = periods[0].start ? `${periods.length} ${periods.length === 1 ? 'mese' : 'mesi'}` : '';
  // Prima il mese in corso e quelli passati, i previsti in fondo
  const list = [...periods.filter((p) => !p.future).reverse(), ...periods.filter((p) => p.future)];
  $('#periods').innerHTML = list.map((p) => {
    const idx = periods.indexOf(p);
    const { segs, hide } = meterSegs(p);
    const badge = idx === model.currentIdx && p.start ? '<span class="badge live">In corso</span>' : p.future ? '<span class="badge future">Previsto</span>' : '';
    return `<button type="button" class="prow card ${p.future ? 'future' : ''}" data-pid="${esc(p.id)}">
      <div class="prow-top"><b>${p.start ? monthYear(p.start) : 'Senza stipetto'}</b>${badge}<span class="prow-left ${p.left < 0 ? 'neg' : ''}">${fmt(p.left)}</span></div>
      <div class="meter"><div class="meter-fill" data-hide="${hide}" style="clip-path:inset(0 ${stagger && animOK() ? 100 : hide}% 0 0 round 99px)">${segs}</div></div>
      <div class="prow-sub"><span>${p.start ? periodRange(p) : 'Movimenti senza stipetto'}</span><span>Entrate <b>${fmt(p.income)}</b></span><span>Spese <b>${fmt(p.spent)}</b></span></div>
    </button>`;
  }).join('');
  renderCharts(stagger);
  if (stagger && animOK()) {
    const els = [...$('#totals').children, ...$('#periods').children];
    els.slice(0, 14).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 440, delay: i * 40, easing: EASE, fill: 'backwards' }));
    requestAnimationFrame(() => requestAnimationFrame(() => $$('#periods .meter-fill').forEach((m) => { m.style.clipPath = `inset(0 ${m.dataset.hide}% 0 0 round 99px)`; })));
  }
}

/* ---------------- GRAFICI ---------------- */
const CHEVRON_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
const CHEVRON_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';
const nf0 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 });
const fmt0 = (n) => `${nf0.format(n)} €`;
const dayLong = (d) => capFirst(fromISO(d).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }));
const dayShort = (d) => capFirst(fromISO(d).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }));
const WEEKDAYS = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];

function expensesByDate() {
  const m = new Map();
  for (const i of store.items) {
    if (i.type !== 'expense') continue;
    const c = m.get(i.date) || { total: 0, n: 0 };
    c.total = round2(c.total + i.amount); c.n++;
    m.set(i.date, c);
  }
  return m;
}

function renderCharts(stagger) {
  const byDate = expensesByDate();
  renderDayChart(byDate, stagger);
  renderYearChart(byDate);
}

/** Spese giorno per giorno nel mese (periodo di stipetto) scelto. */
function renderDayChart(byDate, animate) {
  const el = $('#dchart');
  const today = todayISO();
  const usable = model.periods.filter((p) => p.start && !p.future);
  let start, end, title, idx = -1;
  if (usable.length) {
    let p = usable.find((x) => x.id === state.chartPeriod) || model.periods[model.currentIdx];
    if (!usable.includes(p)) p = usable[usable.length - 1];
    idx = usable.indexOf(p);
    start = p.start; end = addDaysISO(p.nextStart, -1); title = periodShort(p);
  } else {
    end = today; start = addDaysISO(today, -29); title = 'Ultimi 30 giorni';
  }
  const days = [];
  for (let d = start; d <= end && days.length < 62; d = addDaysISO(d, 1)) days.push(d);
  const vals = days.map((d) => byDate.get(d)?.total || 0);
  const max = Math.max(0, ...vals);
  const maxDay = max > 0 ? days[vals.indexOf(max)] : null;
  const past = days.filter((d) => d <= today);
  const total = round2(vals.reduce((s, v) => s + v, 0));
  const zeroDays = past.filter((d) => !byDate.get(d)).length;
  const avg = past.length ? total / past.length : 0;
  const sel = days.includes(state.chartSel) ? state.chartSel : maxDay;
  const mid = days[Math.floor((days.length - 1) / 2)];
  const dnum = (d) => Number(d.slice(8));
  const grow = animate && animOK();

  el.innerHTML = `
    <div class="chart-nav">
      <button class="icon-btn mini" type="button" data-cnav="-1" aria-label="Mese precedente" ${idx <= 0 ? 'disabled' : ''}>${CHEVRON_L}</button>
      <div><b>${esc(title)}</b><span>${shortDate(start)} → ${shortDate(end)} · ${fmt(total)}</span></div>
      <button class="icon-btn mini" type="button" data-cnav="1" aria-label="Mese successivo" ${idx < 0 || idx >= usable.length - 1 ? 'disabled' : ''}>${CHEVRON_R}</button>
    </div>
    <p class="chart-cap" id="dchart-cap"></p>
    <div class="bars" role="group" aria-label="Spese per giorno">
      ${days.map((d, i) => {
        const h = max ? vals[i] / max : 0;
        const cls = [d === maxDay && 'max', !vals[i] && 'zero', d > today && 'future', d === sel && 'sel'].filter(Boolean).join(' ');
        return `<button type="button" class="bar ${cls}" data-d="${d}" aria-label="${esc(dayLong(d))}: ${fmt(vals[i])}"><i style="--h:${grow ? 0 : h};transition-delay:${grow ? i * 14 : 0}ms" data-h="${h}"></i></button>`;
      }).join('')}
    </div>
    <div class="bars-axis"><span>${dnum(start)}</span><span>${dnum(mid)}</span><span>${dnum(end)}</span></div>
    <div class="chart-stats">
      <div class="stat"><span>Al giorno</span><b>${fmt(avg)}</b></div>
      <div class="stat"><span>Giorni a zero</span><b>${zeroDays}</b></div>
      <div class="stat"><span>Il più caro</span><b>${max ? fmt(max) : '—'}</b></div>
    </div>`;
  el.dataset.maxDay = maxDay || '';
  setDayCaption(sel, byDate);
  if (grow) requestAnimationFrame(() => requestAnimationFrame(() => $$('#dchart .bar i').forEach((i) => i.style.setProperty('--h', i.dataset.h))));
}

function setDayCaption(d, byDate = expensesByDate()) {
  const cap = $('#dchart-cap');
  if (!d) { cap.innerHTML = 'Nessuna spesa in questo mese'; return; }
  const c = byDate.get(d);
  cap.innerHTML = `${esc(dayShort(d))} · <b>${c ? fmt(c.total) : 'nessuna spesa'}</b>${c ? ` · ${c.n} ${c.n === 1 ? 'spesa' : 'spese'}` : ''}${d === $('#dchart').dataset.maxDay ? '<em>il più caro</em>' : ''}`;
}

/** Calendario dell'anno: ogni giorno colorato in base a quanto hai speso. */
function renderYearChart(byDate) {
  const el = $('#ychart');
  const today = todayISO();
  const thisYear = Number(today.slice(0, 4));
  const years = [...new Set([thisYear, ...[...byDate.keys()].map((d) => Number(d.slice(0, 4)))])].sort();
  const year = years.includes(state.chartYear) ? state.chartYear : thisYear;
  const yi = years.indexOf(year);
  el.dataset.years = years.join(',');
  el.dataset.year = year;
  const prefix = `${year}-`;
  const inYear = [...byDate].filter(([d]) => d.startsWith(prefix));
  const sorted = inYear.map(([, c]) => c.total).sort((a, b) => a - b);
  const q = (f) => sorted[Math.min(sorted.length - 1, Math.floor(f * (sorted.length - 1)))] || 0;
  const t1 = q(0.25), t2 = q(0.5), t3 = q(0.8);
  const level = (v) => (!v ? 0 : v <= t1 ? 1 : v <= t2 ? 2 : v <= t3 ? 3 : 4);
  const sel = state.yearSel?.startsWith(prefix) ? state.yearSel : null;

  const wkSum = Array(7).fill(0), wkCount = Array(7).fill(0);
  // Le medie partono dal primo giorno con una spesa: i mesi prima di usare l'app non contano
  const firstDay = inYear.map(([d]) => d).sort()[0] || `${year}-12-31`;
  let yearTotal = 0, best = null;
  const months = [];
  for (let m = 0; m < 12; m++) {
    const n = new Date(year, m + 1, 0).getDate();
    const lead = (new Date(year, m, 1).getDay() + 6) % 7;
    let mt = 0, cells = '<i class="pad"></i>'.repeat(lead);
    for (let day = 1; day <= n; day++) {
      const d = `${year}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const v = byDate.get(d)?.total || 0;
      mt += v;
      if (d <= today && d >= firstDay) { const w = (lead + day - 1) % 7; wkSum[w] += v; wkCount[w]++; }
      cells += `<i class="l${level(v)}${d === today ? ' today' : ''}${d > today ? ' fut' : ''}${d === sel ? ' sel' : ''}" data-d="${d}"></i>`;
    }
    yearTotal += mt;
    if (!best || mt > best.total) best = { m, total: mt };
    const name = capFirst(new Date(year, m, 1).toLocaleDateString('it-IT', { month: 'short' }).replace('.', ''));
    const future = `${year}-${String(m + 1).padStart(2, '0')}-01` > today;
    months.push(`<div class="ymonth${future ? ' future' : ''}"><div class="ym-head"><b>${name}</b><span>${mt ? fmt0(mt) : ''}</span></div><div class="ym-grid">${cells}</div></div>`);
  }
  const wkAvg = wkSum.map((s, i) => (wkCount[i] ? s / wkCount[i] : 0));
  const wkMax = Math.max(0, ...wkAvg);
  const WD = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
  const topWd = wkMax ? wkAvg.indexOf(wkMax) : -1;
  const spentDays = inYear.length;

  el.innerHTML = `
    <div class="chart-nav">
      <button class="icon-btn mini" type="button" data-ynav="-1" aria-label="Anno precedente" ${yi <= 0 ? 'disabled' : ''}>${CHEVRON_L}</button>
      <div><b>${year}</b><span>${fmt(yearTotal)} spesi · ${spentDays} ${spentDays === 1 ? 'giorno' : 'giorni'} con spese</span></div>
      <button class="icon-btn mini" type="button" data-ynav="1" aria-label="Anno successivo" ${yi >= years.length - 1 ? 'disabled' : ''}>${CHEVRON_R}</button>
    </div>
    <p class="chart-cap" id="ychart-cap"></p>
    <div class="ygrid">${months.join('')}</div>
    <div class="legend-scale" aria-hidden="true">Meno <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> Più</div>
    <h3 class="sub-title">In media, per giorno della settimana</h3>
    <div class="wk">
      ${wkAvg.map((v, i) => `<div><em>${v ? fmt0(v) : ''}</em><i class="${i === topWd ? 'max' : ''}" style="--h:${wkMax ? v / wkMax : 0}"></i><span>${WD[i]}</span></div>`).join('')}
    </div>`;
  const cap = $('#ychart-cap');
  if (sel) setYearCaption(sel, byDate);
  else cap.innerHTML = best && best.total
    ? `Mese più caro: <b>${capFirst(monthName(`${year}-${String(best.m + 1).padStart(2, '0')}-01`))}</b> · ${fmt(best.total)}${topWd >= 0 ? ` · spendi di più ${topWd === 6 ? 'la' : 'il'} <b>${WEEKDAYS[topWd]}</b>` : ''}`
    : 'Nessuna spesa in quest\'anno';
}

function setYearCaption(d, byDate = expensesByDate()) {
  const c = byDate.get(d);
  $('#ychart-cap').innerHTML = `${esc(dayShort(d))} · <b>${c ? fmt(c.total) : 'nessuna spesa'}</b>${c ? ` · ${c.n} ${c.n === 1 ? 'spesa' : 'spese'}` : ''}`;
}

function setupCharts() {
  $('#dchart').addEventListener('click', (e) => {
    const nav = e.target.closest('[data-cnav]');
    if (nav) {
      const usable = model.periods.filter((p) => p.start && !p.future);
      const cur = usable.find((x) => x.id === state.chartPeriod) || model.periods[model.currentIdx];
      const next = usable[clamp(usable.indexOf(cur) + Number(nav.dataset.cnav), 0, usable.length - 1)];
      if (next) { state.chartPeriod = next.id; state.chartSel = null; renderDayChart(expensesByDate(), true); haptic(5); }
      return;
    }
    const bar = e.target.closest('.bar');
    if (!bar) return;
    state.chartSel = bar.dataset.d;
    $$('#dchart .bar.sel').forEach((b) => b.classList.remove('sel'));
    bar.classList.add('sel');
    setDayCaption(bar.dataset.d);
    haptic(3);
  });
  $('#ychart').addEventListener('click', (e) => {
    const nav = e.target.closest('[data-ynav]');
    if (nav) {
      const el = $('#ychart');
      const years = el.dataset.years.split(',').map(Number);
      const i = clamp(years.indexOf(Number(el.dataset.year)) + Number(nav.dataset.ynav), 0, years.length - 1);
      state.chartYear = years[i];
      state.yearSel = null;
      renderYearChart(expensesByDate());
      haptic(5);
      return;
    }
    const cell = e.target.closest('.ym-grid i[data-d]');
    if (!cell) return;
    state.yearSel = cell.dataset.d;
    $$('#ychart .ym-grid i.sel').forEach((c) => c.classList.remove('sel'));
    cell.classList.add('sel');
    setYearCaption(cell.dataset.d);
    haptic(3);
  });
}

/* ---------------- Solo edizione iPhone ---------------- */
const HOME_STEPS = 'In Safari tocca Condividi, poi «Aggiungi alla schermata Home». Fallo prima di segnare le spese: l\'app nella Home ha un archivio suo, separato da Safari.';
// iPhone dà l'inclinazione solo se la chiedi dentro un tocco
const tiltAPI = IPHONE && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
const askTilt = () => DeviceOrientationEvent.requestPermission().then((r) => r === 'granted', () => false);

function iphoneHTML() {
  const row = (icon, color, title, text) => `<div class="set-row">${ico(icon, color)}<div class="t"><b>${title}</b><span>${text}</span></div></div>`;
  return `<h3 class="set-title">iPhone</h3><div class="card set-card">
    ${inHome() ? '' : row('phone', '#c08bff', 'Mettila nella Home', HOME_STEPS)}
    ${row('upload', '#a9a7c9', 'Ricevute da altre app', `Su iPhone «Condividi» non può mandarle a Stipetto: salvale in Foto o in File, poi premi + e «Carica una ricevuta».${window.guscio ? '' : ' La vibrazione ai tocchi in Safari non c\'è.'}`)}
  </div>`;
}
function iphoneEffectsHTML() {
  return `<div class="set-row">${ico('drop', '#6bd5ff')}<div class="t"><b>Vetro sfocato</b><span>La rifrazione sui bordi su iPhone non è possibile: barra e pulsanti restano di vetro sfocato</span></div></div>
    ${tiltAPI ? `<button class="set-row" type="button" data-act="toggle-tilt">${ico('phone', '#ffd36b')}<div class="t"><b>Riflesso che segue il movimento</b><span>La luce si sposta inclinando l'iPhone, che ti chiede il permesso</span></div><span class="switch ${prefs.tilt ? 'on' : ''}"></span></button>` : ''}`;
}
/** Tastiera di Safari: copre la pagina senza accorciarla, quindi il pannello segue la parte visibile. */
function setupIPhone() {
  document.addEventListener('touchstart', () => {}, { passive: true }); // attiva gli stati :active
  navigator.storage?.persist?.().catch(() => {});
  const vv = window.visualViewport;
  if (vv) {
    const fit = () => {
      const s = document.documentElement.style;
      s.setProperty('--vv-top', `${Math.round(vv.offsetTop)}px`);
      s.setProperty('--vv-h', `${Math.round(vv.height)}px`);
    };
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit();
  }
  if (tiltAPI && prefs.tilt) document.addEventListener('click', askTilt, { once: true });
  const banner = $('#install-banner');
  banner.querySelector('.t').innerHTML = `<b>Mettila nella Home</b><span>${HOME_STEPS}</span>`;
  banner.querySelector('[data-act="install"]').remove();
}

/* ---------------- IMPOSTAZIONI ---------------- */
function renderSettings() {
  if (holding) return;
  const st = store.status;
  let sync;
  if (st.mode === 'server') {
    sync = st.offline
      ? `<div class="set-row">${ico('server', '#ffc46b')}<div class="t"><b>Mini PC non raggiungibile</b><span>Le modifiche restano in coda su questo dispositivo e partono appena il mini PC risponde (Tailscale acceso?).</span></div></div>`
      : `<div class="set-row">${ico('server', '#7cf2c4')}<div class="t"><b>Server di casa collegato</b><span>I dati stanno sul mini PC e si aggiornano in tempo reale su telefono e PC.</span></div></div>`;
  } else if (IPHONE) {
    sync = `<div class="set-row">${ico('phone', '#7cc8ff')}<div class="t"><b>Solo su questo iPhone</b><span>${inHome()
      ? 'Niente account: i dati restano qui. Ogni tanto usa «Esporta backup» qui sotto per tenerne una copia.'
      : 'Niente account: i dati restano qui. Safari però può cancellarli se non apri la pagina per una settimana: mettila nella Home e usa «Esporta backup».'}</span></div></div>`;
  } else if (!st.configured) {
    sync = `<div class="set-row">${ico('cloud', '#7cc8ff')}<div class="t"><b>Solo su questo dispositivo</b><span>Niente account: i dati restano qui. Ogni tanto usa «Esporta backup» qui sotto per tenerne una copia.</span></div></div>`;
  } else if (st.user) {
    const av = st.user.photo ? `<img class="avatar" src="${esc(st.user.photo)}" alt="" referrerpolicy="no-referrer">` : `<span class="avatar">${esc((st.user.name || st.user.email || '?')[0].toUpperCase())}</span>`;
    sync = `<div class="set-row">${av}<div class="t"><b>${esc(st.user.name || 'Account Google')}</b><span>${esc(st.user.email)} · sincronizzato tra telefono e PC</span></div></div>
      <button class="set-row" type="button" data-act="signout">${ico('logout', '#a9a7c9')}<div class="t"><b>Esci</b><span>I dati restano al sicuro nel cloud</span></div></button>`;
  } else {
    sync = `<div class="set-row">${ico('cloud', '#7cc8ff')}<div class="t"><b>Collega telefono e PC</b><span>Accedi con lo stesso account Google su entrambi: i dati si aggiornano in tempo reale.</span></div></div>
      <div class="set-pad"><button class="btn btn-google" type="button" data-act="signin">${GOOGLE}Accedi con Google</button></div>`;
  }
  const n = store.items.length;
  $('#settings').innerHTML = `
    <h3 class="set-title">${IPHONE ? 'I tuoi dati' : 'Sincronizzazione'}</h3>
    <div class="card set-card">${sync}${st.error ? `<p class="set-err">${esc(st.error)}</p>` : ''}</div>
    <h3 class="set-title">Revolut</h3>
    <div class="card set-card">${revolutHTML(st)}</div>
    ${deferredInstall ? `<h3 class="set-title">App</h3><div class="card set-card"><button class="set-row" type="button" data-act="install">${ico('phone', '#c08bff')}<div class="t"><b>Installa Stipetto</b><span>Aggiungila alla Home come un'app vera</span></div></button></div>` : ''}
    ${IPHONE ? iphoneHTML() : ''}
    <h3 class="set-title">Effetti</h3>
    <div class="card set-card">
      ${IPHONE ? iphoneEffectsHTML() : `<button class="set-row" type="button" data-act="toggle-liquid">${ico('drop', '#6bd5ff')}<div class="t"><b>Vetro liquido</b><span>${supportsLiquid ? 'Rifrazione sui bordi di barra e pulsanti' : 'Rifrazione disponibile su Chrome e Android'}</span></div><span class="switch ${prefs.liquid ? 'on' : ''}"></span></button>`}
      <button class="set-row" type="button" data-act="toggle-motion">${ico('wave', '#ff7ab8')}<div class="t"><b>Sfondo animato</b><span>Spegnilo per risparmiare batteria</span></div><span class="switch ${prefs.motion ? 'on' : ''}"></span></button>
    </div>
    <h3 class="set-title">Dati</h3>
    <div class="card set-card">
      <button class="set-row" type="button" data-act="export-json">${ico('income', '#5ef2b5')}<div class="t"><b>Esporta backup</b><span>File .json da reimportare quando vuoi${IPHONE ? '. Le foto delle ricevute non ci sono: salvale a parte' : ''}</span></div></button>
      <button class="set-row" type="button" data-act="export-csv">${ico('table', '#7cf2c4')}<div class="t"><b>Esporta per Excel</b><span>Tabella .csv con tutti i movimenti</span></div></button>
      <button class="set-row" type="button" data-act="receipts">${ico('table', '#ffd36b')}<div class="t"><b>Ricevute</b><span>${receiptsLabel(store.items.filter((i) => i.receipt).length)}</span></div></button>
      <button class="set-row" type="button" data-act="import">${ico('upload', '#ffb86b')}<div class="t"><b>Importa</b><span>Backup .json oppure estratto conto Revolut .csv</span></div></button>
      ${excelAvailable ? `<button class="set-row" type="button" data-act="import-excel">${ico('table', '#7cc8ff')}<div class="t"><b>Importa dati del vecchio Excel</b><span>I mesi del tuo vecchio foglio: se ci sono già non li duplica</span></div></button>` : ''}
      <button class="set-row" type="button" data-hold="wipe"><span class="hold-fill"></span>${ico('trash', '#ff7a93')}<div class="t"><b>Cancella tutto</b><span>Tieni premuto per confermare</span></div></button>
    </div>
    <p class="foot">Stipetto ${VERSION} · ${n} ${n === 1 ? 'movimento salvato' : 'movimenti salvati'} ${st.mode === 'cloud' ? 'nel cloud' : 'su questo dispositivo'}</p>`;
}

function revolutHTML(st) {
  const row = (icon, color, title, text) => `<div class="set-row">${ico(icon, color)}<div class="t"><b>${title}</b><span>${text}</span></div></div>`;
  const btn = (act, icon, color, title, text) => `<button class="set-row" type="button" data-act="${act}">${ico(icon, color)}<div class="t"><b>${title}</b><span>${text}</span></div></button>`;
  if (st.mode !== 'server') {
    return btn('import', 'bank', '#9b87ff', 'Importa estratto conto Revolut', 'Nell\'app Revolut scarica l\'estratto conto in formato CSV (Excel), poi caricalo qui: aggiungo tutte le spese in un colpo.');
  }
  const r = st.server?.revolut;
  if (!r) return row('bank', '#9b87ff', 'Revolut', st.offline ? 'Stato non disponibile: il mini PC non risponde.' : 'Controllo lo stato…');
  const when = (s) => new Date(s).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const day = (s) => new Date(s).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
  switch (r.state) {
    case 'not-configured':
      return row('bank', '#9b87ff', 'Revolut non ancora configurato', 'Sul mini PC mancano la chiave di Enable Banking e config.json: segui la guida nel README (gratis).');
    case 'off':
      return row('bank', '#9b87ff', 'Spese Revolut automatiche', `Collega il conto: il mini PC scarica le spese da solo ogni ${r.everyHours} ore e le mette nel mese giusto.`)
        + `<div class="set-pad"><button class="btn btn-google" type="button" data-act="revolut-connect">${svg('bank')}Collega Revolut</button></div>`;
    case 'expired':
      return row('bank', '#ffc46b', 'Collegamento Revolut scaduto', 'Per le regole europee va confermato ogni qualche mese. Ci vuole un minuto.')
        + `<div class="set-pad"><button class="btn btn-google" type="button" data-act="revolut-connect">${svg('bank')}Ricollega Revolut</button></div>`;
    default: {
      const acc = r.accounts.map((a) => esc(a.name + (a.iban ? ' ' + a.iban : ''))).join(', ') || 'Conto Revolut';
      const last = r.lastSync ? `Ultimo controllo ${when(r.lastSync)}${r.lastAdded ? ` · ${r.lastAdded} nuove` : ''}` : 'Primo controllo in corso…';
      return row('bank', r.state === 'error' ? '#ff7a93' : '#5ef2b5', `Revolut collegato · ${acc}`, `${last}. Rinnovo entro il ${day(r.validUntil)}.`)
        + (r.lastError ? `<p class="set-err">${esc(r.lastError)}</p>` : '')
        + btn('revolut-sync', 'refresh', '#6bd5ff', 'Controlla adesso', 'Scarica subito le ultime spese')
        + (r.state === 'error' ? btn('revolut-connect', 'bank', '#ffc46b', 'Ricollega Revolut', 'Se l\'errore continua, rinnova l\'accesso') : '')
        + btn('revolut-disconnect', 'logout', '#a9a7c9', 'Scollega Revolut', 'Le spese già importate restano');
    }
  }
}

async function postJSON(url, body = {}) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Errore ${res.status}`);
  return data;
}
const refreshServerStatus = () => store.health().then(() => renderSettings()).catch(() => {});

function renderSyncPill() {
  const st = store.status;
  const el = $('#sync-pill');
  if (st.mode === 'server') {
    const off = st.offline || !navigator.onLine;
    el.innerHTML = `<span class="dot ${off ? 'off' : st.pending ? 'busy' : 'ok'}"></span><span>${off ? (st.pending ? 'In coda' : 'Offline') : st.pending ? 'Sincronizzo…' : 'Casa'}</span>`;
  } else if (st.mode === 'cloud' && st.user) {
    const off = !navigator.onLine;
    const busy = st.pending || st.loading;
    const av = st.user.photo ? `<img class="avatar" src="${esc(st.user.photo)}" alt="" referrerpolicy="no-referrer">` : `<span class="avatar">${esc((st.user.name || '?')[0])}</span>`;
    el.innerHTML = `${av}<span class="dot ${off ? 'off' : busy ? 'busy' : 'ok'}"></span><span>${off ? 'Offline' : busy ? 'Sincronizzo…' : 'Sincronizzato'}</span>`;
  } else if (st.configured) {
    el.innerHTML = `<span class="dot"></span><span>${st.loading ? 'Connessione…' : 'Accedi'}</span>`;
  } else {
    el.innerHTML = `<span class="dot"></span><span>Locale</span>`;
  }
}

/* ---------------- Aggiornamento dati ---------------- */
function onData(items, st) {
  document.body.classList.toggle('loading', !!st.loading);
  setServerMode(st.mode === 'server');
  renderSyncPill();
  if (st.loading) return;
  const ids = new Set(items.map((i) => i.id));
  const first = knownIds === null;
  const newIds = first ? null : new Set([...ids].filter((id) => !knownIds.has(id)));
  knownIds = ids;
  const bulk = newIds && newIds.size > 3;
  if (newIds?.size && state.view !== 'settings') {
    const fromBank = items.filter((i) => newIds.has(i.id) && i.source === 'revolut').length;
    if (fromBank) toast(`${fromBank} ${fromBank === 1 ? 'nuova spesa' : 'nuove spese'} da Revolut`);
  }
  model = buildModel(items, todayISO());
  if (state.revealId) {
    const i = model.periods.findIndex((p) => p.list.some((x) => x.id === state.revealId));
    if (i >= 0) state.periodId = i === model.currentIdx ? null : model.periods[i].id;
    state.revealId = null;
  }
  updateMood();
  renderHome({ stagger: first || bulk, newIds: bulk ? null : newIds });
  if (state.view === 'history') renderHistory(bulk);
  renderSettings();
}

function updateMood() {
  const p = model.periods[model.currentIdx];
  let mood = 'ok';
  if (p && p.income > 0) { const r = p.left / p.income; mood = r < 0.1 ? 'bad' : r < 0.3 ? 'warn' : 'ok'; }
  else if (p && p.left < 0) mood = 'bad';
  document.body.dataset.mood = mood;
}

/* ---------------- Navigazione ---------------- */
function go(dir) {
  const idx = clamp(viewIdx() + dir, 0, model.periods.length - 1);
  if (idx === viewIdx()) return;
  state.periodId = idx === model.currentIdx ? null : model.periods[idx].id;
  haptic(6);
  renderHome({ dir });
}

function setView(v) {
  if (v === state.view) {
    window.scrollTo({ top: 0, behavior: animOK() ? 'smooth' : 'auto' });
    return;
  }
  const prev = $(`#view-${state.view}`);
  const next = $(`#view-${v}`);
  state.view = v;
  prev.hidden = true;
  next.hidden = false;
  window.scrollTo(0, 0);
  $$('.tab').forEach((t) => { const on = t.dataset.view === v; t.classList.toggle('is-active', on); t.setAttribute('aria-current', on ? 'page' : 'false'); });
  movePill(true);
  if (v === 'history') renderHistory(true);
  if (v === 'settings') { renderSettings(); if (store.status.mode === 'server') refreshServerStatus(); }
  if (v === 'home') renderHome({ stagger: true });
  if (animOK()) next.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE });
  haptic(5);
}

function movePill(animate) {
  const tab = $(`.tab[data-view="${state.view}"]`);
  const pill = $('#tab-pill');
  if (!animate) pill.style.transition = 'none';
  pill.style.width = tab.offsetWidth + 'px';
  pill.style.transform = `translateX(${tab.offsetLeft}px)`;
  if (!animate) { pill.offsetWidth; pill.style.transition = ''; }
  if (animate && animOK()) {
    pill.firstElementChild.animate(
      [{ transform: 'none' }, { transform: 'scaleX(1.22) scaleY(.9)', offset: 0.35 }, { transform: 'none' }],
      { duration: 460, easing: 'ease-out' },
    );
  }
}

/* ---------------- Gesture: swipe sulle righe ---------------- */
function setupRowSwipe() {
  const list = $('#list');
  let s = null;
  list.addEventListener('pointerdown', (e) => {
    const row = e.target.closest('.row');
    if (!row || s || e.button > 0) return;
    s = { row, fg: row.querySelector('.row-fg'), bg: row.querySelector('.row-bg'), x0: e.clientX, y0: e.clientY, t0: e.timeStamp, dx: 0, axis: null, id: e.pointerId };
  });
  list.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
    if (!s.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (s.axis === 'x') { s.row.setPointerCapture(e.pointerId); s.row.classList.add('swiping'); }
    }
    if (s.axis !== 'x') return;
    s.dx = dx > 0 ? dx * 0.2 : dx;
    s.fg.style.transform = `translateX(${s.dx}px)`;
    s.bg.style.opacity = String(clamp(-s.dx / 90, 0, 1));
    if (!s.armed && s.dx < -s.row.offsetWidth * 0.4) { s.armed = true; haptic(6); }
    if (s.armed && s.dx > -s.row.offsetWidth * 0.4) s.armed = false;
  });
  const end = (e) => {
    if (!s || e.pointerId !== s.id) return;
    const st = s; s = null;
    if (!st.axis) { if (e.type === 'pointerup') { const it = store.items.find((i) => i.id === st.row.dataset.id); if (it) openSheet({ item: it }); } return; }
    if (st.axis !== 'x') return;
    const v = st.dx / Math.max(1, e.timeStamp - st.t0);
    if (st.dx < -st.row.offsetWidth * 0.4 || (v < -0.45 && st.dx < -40)) { deleteRow(st); return; }
    st.row.classList.remove('swiping');
    st.fg.style.transform = '';
    st.bg.style.opacity = '';
  };
  list.addEventListener('pointerup', end);
  list.addEventListener('pointercancel', end);
}

async function deleteRow({ row, fg }) {
  const item = store.items.find((i) => i.id === row.dataset.id);
  if (!item) return;
  haptic(14);
  if (animOK()) {
    // Il timeout garantisce l'eliminazione anche se il browser sospende le animazioni
    const done = (a, ms) => Promise.race([a.finished, new Promise((r) => setTimeout(r, ms))]).catch(() => {});
    await done(fg.animate([{ transform: fg.style.transform || 'none' }, { transform: 'translateX(-110%)' }], { duration: 200, easing: EASE, fill: 'forwards' }), 260);
    await done(row.animate([{ height: row.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 220, easing: EASE, fill: 'forwards' }), 280);
  }
  removeWithUndo(item);
}

function removeWithUndo(item) {
  store.remove(item.id).catch((e) => toast('Eliminazione non riuscita: ' + e.message));
  toast(`${item.type === 'income' ? 'Entrata' : 'Spesa'} eliminata`, {
    action: 'Annulla',
    onAction: () => { state.revealId = item.id; store.put(item).catch(() => {}); },
  });
}

/* ---------------- Gesture: swipe sulla card per cambiare mese ---------------- */
function setupHeroSwipe() {
  const hero = $('#hero'), swap = $('#hero-swap');
  let s = null;
  hero.addEventListener('pointerdown', (e) => { if (e.button > 0) return; s = { x0: e.clientX, y0: e.clientY, t0: e.timeStamp, dx: 0, axis: null, id: e.pointerId }; });
  hero.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
    if (!s.axis) {
      if (Math.hypot(dx, dy) < 10) return;
      s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (s.axis === 'x') { hero.setPointerCapture(e.pointerId); swap.classList.add('dragging'); }
    }
    if (s.axis !== 'x') return;
    const idx = viewIdx();
    const edge = (dx > 0 && idx <= 0) || (dx < 0 && idx >= model.periods.length - 1);
    s.dx = dx;
    const shown = dx * (edge ? 0.12 : 0.35);
    swap.style.transform = `translateX(${shown}px)`;
    swap.style.opacity = String(1 - Math.min(0.5, Math.abs(shown) / 260));
  });
  const end = (e) => {
    if (!s || e.pointerId !== s.id) return;
    const st = s; s = null;
    if (st.axis !== 'x') return;
    swap.classList.remove('dragging');
    swap.style.transform = '';
    swap.style.opacity = '';
    const v = Math.abs(st.dx) / Math.max(1, e.timeStamp - st.t0);
    if (Math.abs(st.dx) > 60 || (v > 0.4 && Math.abs(st.dx) > 24)) go(st.dx < 0 ? 1 : -1);
  };
  hero.addEventListener('pointerup', end);
  hero.addEventListener('pointercancel', end);
}

/* ---------------- Luce che segue il telefono / il mouse ---------------- */
function setupLight() {
  const hero = $('#hero'), sheen = $('#sheen');
  let raf = 0, tx = 0.5, ty = 0.2, cx = 0.5, cy = 0.2;
  const loop = () => {
    cx += (tx - cx) * 0.1; cy += (ty - cy) * 0.1;
    sheen.style.transform = `translate(${((cx - 0.5) * 50).toFixed(2)}%, ${((cy - 0.5) * 50).toFixed(2)}%)`;
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(loop) : 0;
  };
  const aim = (x, y) => { tx = clamp(x, 0, 1); ty = clamp(y, 0, 1); if (!raf && animOK()) raf = requestAnimationFrame(loop); };
  addEventListener('deviceorientation', (e) => { if (e.gamma != null && !document.hidden && (!IPHONE || prefs.tilt)) aim(0.5 + e.gamma / 50, 0.5 + (e.beta - 40) / 60); }, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); aim((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    hero.addEventListener('pointerleave', () => aim(0.5, 0.2));
  }
}

/* ---------------- Sheet aggiungi / modifica ---------------- */
const sh = { open: false, type: 'expense', cat: 'other', kind: 'salary', editing: null, t: 0, period: null, periodManual: false };
const wrap = $('#sheet-wrap'), sheetEl = $('#sheet'), scrim = $('#scrim');
const fAmount = $('#f-amount'), fNote = $('#f-note'), fDate = $('#f-date'), fHint = $('#f-hint');

function suggestion() { return sh.type === 'income' && !sh.editing && sh.kind === 'salary' ? lastSalary()?.amount : null; }

/* --- In quale mese va la spesa --- */
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const periodShort = (p) => {
  if (!p.start) return 'Tutto';
  const sameYear = p.start.slice(0, 4) === todayISO().slice(0, 4);
  return capFirst(monthName(p.start)) + (sameYear ? '' : ' ' + p.start.slice(0, 4));
};
const datePeriodId = (date) => periodForDate(model.periods, date)?.id || null;
const periodPickerUsed = () => sh.type === 'expense' || sh.kind === 'extra';

function renderPeriodChips() {
  const row = $('#f-period-row');
  const usable = model.periods.filter((p) => p.start && !p.future);
  row.hidden = !periodPickerUsed() || usable.length < 2;
  if (row.hidden) return;
  const current = model.periods[model.currentIdx];
  const list = usable.slice().reverse();
  const cap = list.slice(0, 8);
  const sel = list.find((p) => p.id === sh.period);
  if (sel && !cap.includes(sel)) cap.push(sel);
  $('#f-periods').innerHTML = cap.map((p) => `<button type="button" class="chip ${p.id === sh.period ? 'on' : ''}" data-period="${esc(p.id)}" style="--cc:${p === current ? '#5ef2b5' : '#9b87ff'}"><i></i>${esc(periodShort(p))}${p === current ? ' · ora' : ''}</button>`).join('');
  // Scorre la riga solo se il mese scelto non si vede
  const box = $('#f-periods'), on = box.querySelector('.chip.on');
  if (on && on.offsetLeft + on.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
  else if (on && on.offsetLeft < box.scrollLeft) box.scrollLeft = on.offsetLeft - 18;
  const auto = sh.period === datePeriodId(fDate.value);
  $('#f-period-hint').textContent = auto ? 'in base alla data' : 'scelto da te';
  updateSaveLabel();
}

function updateSaveLabel() {
  let label = sh.editing ? 'Salva modifiche' : sh.type === 'expense' ? 'Aggiungi spesa' : 'Aggiungi entrata';
  const p = model.periods.find((x) => x.id === sh.period);
  if (!sh.editing && periodPickerUsed() && p && model.periods.indexOf(p) !== model.currentIdx && p.start) label += ` a ${monthName(p.start)}`;
  $('#f-save').textContent = label;
}

function renderChips() {
  $('#f-cats').innerHTML = CATS.map((c) => `<button type="button" class="chip ${c.id === sh.cat ? 'on' : ''}" data-cat="${c.id}" style="--cc:${c.color}"><i></i>${c.label}</button>`).join('');
  $$('#f-kinds .chip').forEach((b) => b.classList.toggle('on', b.dataset.kind === sh.kind));
}
function setType(t) {
  sh.type = t;
  $('#seg').dataset.type = t;
  sheetEl.dataset.type = t;
  $$('#seg button').forEach((b) => b.classList.toggle('on', b.dataset.type === t));
  $('#f-cats').hidden = t !== 'expense';
  $('#f-kinds').hidden = t !== 'income';
  $('#f-sign').textContent = t === 'expense' ? '−' : '+';
  const sug = suggestion();
  fAmount.placeholder = sug ? fmtPlain(sug) : '0,00';
  updateHint();
  renderPeriodChips();
}
function updateHint() {
  const raw = fAmount.value;
  const v = parseAmount(raw);
  if (raw && hasOperator(raw) && v > 0) { fHint.textContent = `= ${fmt(v)}`; fHint.classList.add('calc'); return; }
  fHint.classList.remove('calc');
  const sug = suggestion();
  if (!raw && sug) fHint.textContent = `Lascia vuoto per usare ${fmt(sug)}`;
  else if (raw && !(v > 0)) fHint.textContent = 'Importo non valido';
  else fHint.textContent = 'Puoi scrivere anche 12,5+8 come su Excel';
}
function syncDateChips() {
  const t = todayISO();
  $$('.date-row .chip').forEach((b) => b.classList.toggle('on', fDate.value === addDaysISO(t, Number(b.dataset.d))));
}

function openSheet({ type = 'expense', item = null } = {}) {
  sh.editing = item;
  sh.open = true;
  sh.cat = item?.cat || 'other';
  sh.kind = item?.kind || 'salary';
  fAmount.value = item ? String(item.amount).replace('.', ',') : '';
  fNote.value = item?.note || '';
  const today = todayISO();
  if (item) {
    fDate.value = item.date;
    const kept = item.period && model.periods.some((p) => p.id === item.period);
    sh.period = kept ? item.period : datePeriodId(item.date);
    sh.periodManual = !!kept;
  } else {
    // Se stai guardando un mese passato, la nuova spesa va in quel mese
    const viewed = state.view === 'home' ? model.periods[viewIdx()] : null;
    const pastView = viewed && viewed.start && !viewed.future && viewIdx() !== model.currentIdx;
    fDate.value = pastView ? [today, addDaysISO(viewed.nextStart, -1)].sort()[0] : today;
    sh.period = pastView ? viewed.id : datePeriodId(fDate.value);
    sh.periodManual = !!pastView;
  }
  setType(item?.type || type);
  renderChips();
  syncDateChips();
  const chips = $('#f-cats'), on = chips.querySelector('.chip.on');
  chips.scrollLeft = on ? on.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2 : 0;
  $('#f-del').hidden = !item;
  sh.receipt = item?.receipt ? { ref: item.receipt } : null;
  sh.busy = false;
  renderReceipt();
  clearTimeout(sh.t);
  sheetEl.style.transform = '';
  scrim.style.opacity = '';
  wrap.hidden = false;
  wrap.classList.remove('closing');
  void wrap.offsetWidth;
  wrap.classList.add('open');
  if (!item) fAmount.focus({ preventScroll: true });
  if (!history.state?.sheet) history.pushState({ sheet: 1 }, '');
  haptic(6);
}

function closeSheet({ fromPop = false } = {}) {
  if (!sh.open) return;
  sh.open = false;
  if (document.activeElement && sheetEl.contains(document.activeElement)) document.activeElement.blur();
  sheetEl.classList.remove('dragging');
  wrap.classList.add('closing');
  wrap.classList.remove('open');
  sheetEl.style.transform = '';
  scrim.style.opacity = '';
  clearTimeout(sh.t);
  sh.t = setTimeout(() => { if (!sh.open) { wrap.hidden = true; wrap.classList.remove('closing'); } }, 340);
  if (!fromPop && history.state?.sheet) history.back();
}

function shake(el) {
  el.animate([{ transform: 'none' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
}

/* ---------------- Ricevute ---------------- */
const objUrls = new Set();
const objUrl = (blob) => { const u = URL.createObjectURL(blob); objUrls.add(u); return u; };
const PDF_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><text x="12" y="17" text-anchor="middle" font-size="5.2" font-weight="800" fill="currentColor" stroke="none">PDF</text></svg>';
const receiptTitle = (it) => it.note || catOf(it.cat).label;
const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Scheda della ricevuta nel pannello: pulsante, avanzamento o anteprima. */
async function renderReceipt() {
  const r = sh.receipt;
  $('#f-receipt-add').hidden = !!r || sh.busy;
  $('#f-receipt-busy').hidden = !sh.busy;
  $('#f-receipt-card').hidden = !r || sh.busy;
  if (!r || sh.busy) return;
  const meta = r.prepared ? r.prepared : r.ref;
  const type = r.prepared ? r.prepared.blob.type : r.ref.type;
  $('#f-receipt-name').textContent = type === 'application/pdf' ? 'Ricevuta PDF' : 'Foto della ricevuta';
  $('#f-receipt-meta').textContent = `${kb(r.prepared ? r.prepared.blob.size : r.ref.size || 0)}${r.prepared ? ' · si salva con la spesa' : ' · salvata'}`;
  $('#f-receipt-save').setAttribute('aria-label', window.StipettoNative ? 'Salva in Galleria' : IPHONE ? 'Salva o condividi' : 'Scarica');
  const thumb = $('#f-receipt-thumb');
  thumb.innerHTML = type === 'application/pdf' ? PDF_ICON : '';
  const img = r.prepared ? (r.prepared.preview || (type.startsWith('image/') ? r.prepared.blob : null)) : await loadReceiptImage(meta).catch(() => null);
  if (img && sh.receipt === r) thumb.innerHTML = `<img src="${objUrl(img)}" alt="">`;
}

function setReceiptProgress(step, p) {
  $('#f-receipt-step').textContent = step + (p < 1 ? '…' : '');
  $('#f-receipt-pct').textContent = `${Math.round(p * 100)}%`;
  $('#f-receipt-bar').style.transform = `scaleX(${clamp(p, 0.02, 1)})`;
}

/** Legge una ricevuta e compila la spesa con quello che trova. */
async function handleReceiptFile(file) {
  if (!file) return;
  if (file.size > 25 * 1048576) { toast('File troppo grande (max 25 MB)'); return; }
  sh.busy = true;
  setReceiptProgress('Preparo la ricevuta', 0.02);
  renderReceipt();
  try {
    const prepared = await processReceipt(file, setReceiptProgress);
    if (!sh.open) return;
    sh.receipt = { prepared };
    const p = prepared.parsed;
    if (sh.type !== 'expense') { setType('expense'); renderChips(); }
    const filled = [];
    if (p.amount) { fAmount.value = String(p.amount).replace('.', ','); filled.push(fAmount.closest('.amount')); }
    if (p.date) { fDate.value = p.date; syncDateChips(); if (!sh.periodManual) sh.period = datePeriodId(p.date); filled.push(fDate.closest('.field')); }
    if (p.note && !fNote.value.trim()) { fNote.value = p.note; filled.push(fNote.closest('.field')); }
    if (p.cat && p.cat !== 'other') { sh.cat = p.cat; renderChips(); }
    renderPeriodChips();
    updateHint();
    if (p.amount) {
      fHint.textContent = p.confident ? 'Letto dalla ricevuta: controlla e conferma' : 'Totale incerto: controllalo';
      fHint.classList.add('calc');
    }
    if (animOK()) filled.forEach((el) => el?.animate([{ boxShadow: '0 0 0 2px rgba(94,242,181,.9)' }, { boxShadow: '0 0 0 2px rgba(94,242,181,0)' }], { duration: 1200, easing: 'ease-out' }));
    haptic([8, 40, 8]);
    if (!p.amount) toast('Ricevuta allegata, ma non ho trovato il totale: scrivilo tu', { ms: 5000 });
  } catch (e) {
    console.error(e);
    toast('Non riesco a leggere questa ricevuta: ' + (e.message || e), { ms: 5000 });
  } finally {
    sh.busy = false;
    renderReceipt();
  }
}

/* Visualizzatore a tutto schermo */
let viewerItem = null;
async function openViewer(src, item) {
  viewerItem = { src, item };
  const body = $('#viewer-body');
  body.innerHTML = '<div class="viewer-wait">Carico…</div>';
  $('#viewer-info').innerHTML = item ? `<b>${esc(receiptTitle(item))}</b><span>${esc(dayShort(item.date))} · ${fmt(item.amount)}</span>` : '';
  const type = src.blob ? src.blob.type : src.type;
  $('#viewer-save').textContent = window.StipettoNative ? (type === 'application/pdf' ? 'Salva PDF in Download' : 'Salva in Galleria') : IPHONE ? 'Salva o condividi' : 'Scarica';
  // Safari apre «Condividi» solo subito dopo il tocco: il file dev'essere già pronto
  if (IPHONE && !src.blob) loadReceipt(src).then((blob) => { if (blob && viewerItem?.src === src) viewerItem.src = { blob, type: src.type }; }).catch(() => {});
  const v = $('#viewer');
  v.hidden = false;
  requestAnimationFrame(() => v.classList.add('open'));
  history.pushState({ viewer: 1 }, '');
  const img = src.blob ? (src.preview || (type.startsWith('image/') ? src.blob : null)) : await loadReceiptImage(src).catch(() => null);
  body.innerHTML = img ? `<img src="${objUrl(img)}" alt="Ricevuta">` : `<div class="viewer-wait">${PDF_ICON}<span>Anteprima non disponibile: salva il PDF per aprirlo</span></div>`;
}
function closeViewer({ fromPop = false } = {}) {
  const v = $('#viewer');
  if (v.hidden) return;
  v.classList.remove('open');
  setTimeout(() => { v.hidden = true; $('#viewer-body').innerHTML = ''; }, 220);
  if (!fromPop && history.state?.viewer) history.back();
}
async function saveViewerCopy() {
  if (!viewerItem) return;
  const { src, item } = viewerItem;
  try {
    const where = await exportReceipt(src, `ricevuta ${item ? receiptTitle(item).split(':')[0] : ''} ${item?.date || todayISO()}`);
    if (where === 'annullato') return;
    toast(where === 'salvato' ? 'Fatto' : where === 'gallery' ? 'Salvata in Galleria (album Stipetto)' : where === 'downloads' ? 'Salvata in Download/Stipetto' : where === 'picker' ? 'Scegli dove salvarla' : 'Ricevuta scaricata');
    haptic(10);
  } catch (e) { toast('Non riesco a salvarla: ' + e.message); }
}

/* Elenco di tutte le ricevute */
function openReceiptList() {
  const list = store.items.filter((i) => i.receipt).sort((a, b) => (a.date < b.date ? 1 : -1));
  $('#rlist-sub').textContent = list.length ? `${list.length} ${list.length === 1 ? 'ricevuta' : 'ricevute'} · tocca per vederla e salvarla` : '';
  const body = $('#rlist-body');
  body.innerHTML = list.length
    ? list.map((it) => `<button type="button" class="rcard" data-id="${esc(it.id)}"><span class="rthumb">${it.receipt.type === 'application/pdf' ? PDF_ICON : ''}</span><span class="t"><b>${esc(receiptTitle(it))}</b><span>${esc(dayShort(it.date))} · ${fmt(it.amount)}</span></span></button>`).join('')
    : '<p class="rlist-empty">Nessuna ricevuta ancora.<br>Quando aggiungi una spesa tocca <b>Carica una ricevuta</b>.</p>';
  const p = $('#rlist');
  p.hidden = false;
  requestAnimationFrame(() => p.classList.add('open'));
  history.pushState({ rlist: 1 }, '');
  list.forEach(async (it) => {
    const img = await loadReceiptImage(it.receipt).catch(() => null);
    const slot = body.querySelector(`.rcard[data-id="${CSS.escape(it.id)}"] .rthumb`);
    if (img && slot) slot.innerHTML = `<img src="${objUrl(img)}" alt="">`;
  });
}
function closeReceiptList({ fromPop = false } = {}) {
  const p = $('#rlist');
  if (p.hidden) return;
  p.classList.remove('open');
  setTimeout(() => { p.hidden = true; $('#rlist-body').innerHTML = ''; objUrls.forEach((u) => URL.revokeObjectURL(u)); objUrls.clear(); }, 240);
  if (!fromPop && history.state?.rlist) history.back();
}

/** File condiviso da un'altra app ("Condividi → Stipetto") o trascinato nella finestra. */
function startReceiptFlow(file) {
  if (!sh.open) openSheet({ type: 'expense' });
  document.activeElement?.blur();
  handleReceiptFile(file);
}
function checkSharedFile() {
  const raw = window.StipettoNative?.getSharedFile?.();
  if (!raw) return;
  try {
    const f = JSON.parse(raw);
    startReceiptFlow(new File([base64ToBlob(f.data, f.mime)], f.name || 'ricevuta', { type: f.mime }));
  } catch (e) { toast('File condiviso non leggibile'); }
}

function setupReceipts() {
  const input = $('#receipt-in');
  $('#f-receipt-add').addEventListener('click', () => input.click());
  input.addEventListener('change', () => { const f = input.files?.[0]; input.value = ''; if (f) handleReceiptFile(f); });
  $('#f-receipt-del').addEventListener('click', () => { sh.receipt = null; renderReceipt(); haptic(6); });
  $('#f-receipt-save').addEventListener('click', async () => {
    const r = sh.receipt; if (!r) return;
    viewerItem = { src: r.prepared || r.ref, item: sh.editing || { note: fNote.value.trim(), date: fDate.value, amount: parseAmount(fAmount.value) || 0, cat: sh.cat } };
    await saveViewerCopy();
  });
  $('#f-receipt-thumb').addEventListener('click', () => { const r = sh.receipt; if (r) openViewer(r.prepared || r.ref, sh.editing); });
  $('#viewer-close').addEventListener('click', () => closeViewer());
  $('#viewer-save').addEventListener('click', saveViewerCopy);
  $('#viewer-body').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeViewer(); });
  $('#rlist-close').addEventListener('click', () => closeReceiptList());
  $('#rlist-body').addEventListener('click', (e) => {
    const c = e.target.closest('.rcard'); if (!c) return;
    const it = store.items.find((i) => i.id === c.dataset.id);
    if (it?.receipt) openViewer(it.receipt, it);
  });
  // PC: trascina una ricevuta (foto o PDF) nella finestra
  addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); });
  addEventListener('drop', (e) => {
    const f = e.dataTransfer?.files?.[0];
    if (!f || !(f.type.startsWith('image/') || f.type === 'application/pdf')) return;
    e.preventDefault();
    startReceiptFlow(f);
  });
  // APK: file condivisi da altre app
  addEventListener('stipetto-shared', checkSharedFile);
  setTimeout(checkSharedFile, 300);
}

function setupSheet() {
  $('#seg').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-type]');
    if (!b || b.dataset.type === sh.type) return;
    setType(b.dataset.type); renderChips(); haptic(5);
  });
  $('#f-cats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    sh.cat = b.dataset.cat; renderChips(); haptic(4);
  });
  $('#f-kinds').addEventListener('click', (e) => {
    const b = e.target.closest('[data-kind]'); if (!b) return;
    sh.kind = b.dataset.kind; renderChips(); setType(sh.type); haptic(4);
  });
  // Cambiando la data il mese la segue, a meno che tu non l'abbia scelto a mano
  const dateChanged = () => {
    syncDateChips();
    if (!sh.periodManual && isISODate(fDate.value)) sh.period = datePeriodId(fDate.value);
    renderPeriodChips();
  };
  $('.date-row').addEventListener('click', (e) => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    fDate.value = addDaysISO(todayISO(), Number(b.dataset.d)); dateChanged(); haptic(4);
  });
  fDate.addEventListener('change', dateChanged);
  $('#f-periods').addEventListener('click', (e) => {
    const b = e.target.closest('[data-period]'); if (!b) return;
    sh.period = b.dataset.period;
    sh.periodManual = sh.period !== datePeriodId(fDate.value);
    renderPeriodChips(); haptic(4);
  });
  fAmount.addEventListener('input', updateHint);
  // Tasto "+" per le somme stile Excel (senza far chiudere la tastiera)
  const plus = $('#f-plus');
  plus.addEventListener('pointerdown', (e) => e.preventDefault());
  plus.addEventListener('click', () => {
    const v = fAmount.value;
    if (v.trim()) {
      const a = fAmount.selectionStart ?? v.length, b = fAmount.selectionEnd ?? v.length;
      const head = v.slice(0, a).replace(/[\s+]+$/, '') + '+';
      fAmount.value = head + v.slice(b);
      fAmount.focus();
      fAmount.setSelectionRange(head.length, head.length);
      updateHint();
    } else fAmount.focus();
    haptic(4);
  });
  scrim.addEventListener('click', () => closeSheet());
  // Indietro chiude per primo quello che sta sopra: visualizzatore, elenco ricevute, pannello
  window.addEventListener('popstate', () => {
    if (!$('#viewer').hidden) closeViewer({ fromPop: true });
    else if (!$('#rlist').hidden) closeReceiptList({ fromPop: true });
    else if (sh.open) closeSheet({ fromPop: true });
  });

  sheetEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sh.busy) { toast('Aspetta: sto ancora leggendo la ricevuta'); return; }
    let v = parseAmount(fAmount.value);
    if (!fAmount.value.trim() && suggestion()) v = suggestion();
    if (!(v > 0)) { shake($('.amount')); haptic([10, 50, 10]); fAmount.focus(); updateHint(); return; }
    // Ricevuta: salvo il file (nuovo) e preparo il riferimento da mettere nella spesa
    let receipt = sh.editing?.receipt || null;
    const oldReceipt = receipt;
    try {
      if (sh.receipt?.prepared) receipt = await saveReceipt('rc-' + uid(), sh.receipt.prepared);
      else if (!sh.receipt) receipt = null;
    } catch (err) {
      toast('Ricevuta non salvata: ' + err.message, { ms: 5000 });
      return;
    }
    if (oldReceipt && oldReceipt.id !== receipt?.id) deleteReceipt(oldReceipt).catch(() => {});
    const editing = sh.editing;
    const base = editing || { id: uid(), createdAt: Date.now() };
    const date = isISODate(fDate.value) ? fDate.value : todayISO();
    const item = {
      ...base,
      type: sh.type,
      amount: v,
      date,
      note: fNote.value.trim(),
      cat: sh.type === 'expense' ? sh.cat : null,
      kind: sh.type === 'income' ? sh.kind : null,
      // Il mese si salva solo se diverso da quello della data (così gli altri seguono la data)
      period: periodPickerUsed() && sh.period && sh.period !== datePeriodId(date) ? sh.period : null,
      receipt,
    };
    state.revealId = item.id;
    store.put(item).catch((err) => toast('Salvataggio non riuscito: ' + err.message));
    haptic(12);
    closeSheet();
    if (state.view !== 'home') setView('home');
    toast(editing ? 'Modifica salvata' : `${item.type === 'expense' ? 'Spesa' : 'Entrata'} aggiunta · ${item.type === 'expense' ? '−' : '+'}${fmt(v)}`);
  });

  $('#f-del').addEventListener('click', () => { const it = sh.editing; closeSheet(); if (it) removeWithUndo(it); });

  // Trascina giù per chiudere (dalla maniglia)
  const head = $('#sheet-head');
  let d = null;
  head.addEventListener('pointerdown', (e) => {
    d = { y0: e.clientY, t0: e.timeStamp, dy: 0, id: e.pointerId };
    head.setPointerCapture(e.pointerId);
    sheetEl.classList.add('dragging');
  });
  head.addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return;
    d.dy = e.clientY - d.y0;
    const shown = d.dy > 0 ? d.dy : -Math.sqrt(-d.dy) * 2.5;
    sheetEl.style.transform = `translateY(${shown}px)`;
    scrim.style.opacity = String(1 - clamp(d.dy / 500, 0, 0.8));
  });
  const end = (e) => {
    if (!d || e.pointerId !== d.id) return;
    const st = d; d = null;
    sheetEl.classList.remove('dragging');
    const v = st.dy / Math.max(1, e.timeStamp - st.t0);
    if (st.dy > 110 || (v > 0.5 && st.dy > 20)) closeSheet();
    else { sheetEl.style.transform = ''; scrim.style.opacity = ''; }
  };
  head.addEventListener('pointerup', end);
  head.addEventListener('pointercancel', end);
}

/* ---------------- Azioni (impostazioni, banner, benvenuto) ---------------- */
async function exportText(name, text, type, done) {
  try {
    const how = await download(name, text, type);
    if (how !== 'annullato') toast(how === 'salvato' ? 'Fatto' : done);
  } catch (e) { toast('Non riesco a salvarlo: ' + e.message); }
}

async function act(name) {
  switch (name) {
    case 'signin':
      try { await store.signIn(); } catch (e) { toast('Accesso non riuscito: ' + (e.code || e.message)); }
      break;
    case 'signout':
      await store.signOut(); toast('Disconnesso'); break;
    case 'install':
      if (!deferredInstall) break;
      deferredInstall.prompt();
      await deferredInstall.userChoice.catch(() => {});
      deferredInstall = null; renderSettings(); renderHome(); break;
    case 'dismiss-install':
      try { localStorage.setItem('stipetto.installDismissed', '1'); } catch { /* */ }
      $('#install-banner').hidden = true; break;
    case 'first-income':
      openSheet({ type: 'income' }); break;
    case 'import':
      $('#file-in').click(); break;
    case 'receipts':
      openReceiptList(); break;
    case 'import-excel': // dati del vecchio Excel (public/dati-excel.json)
      try {
        const data = await (await fetch('dati-excel.json', { cache: 'no-store' })).json();
        const fresh = (data.items || []).filter((i) => !store.has(i.id));
        if (fresh.length) await store.bulkPut(fresh);
        toast(fresh.length ? `Importati ${fresh.length} movimenti dal tuo Excel` : 'I dati dell\'Excel ci sono già');
      } catch (e) { toast('Import non riuscito: ' + e.message); }
      break;
    case 'export-json':
      exportText(`stipetto-backup-${todayISO()}.json`, JSON.stringify({ app: 'stipetto', version: 1, exportedAt: new Date().toISOString(), items: store.items }, null, 2), 'application/json', 'Backup scaricato');
      break;
    case 'export-csv': {
      const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
      const rows = [...store.items].sort((a, b) => (a.date < b.date ? -1 : 1)).map((i) => [
        i.date, i.type === 'income' ? (i.kind === 'extra' ? 'Entrata extra' : 'Stipetto') : 'Spesa',
        (i.type === 'income' ? '' : '-') + fmtPlain(i.amount).replace(/\./g, ''),
        i.type === 'expense' ? catOf(i.cat).label : '', i.note,
      ].map(q).join(';'));
      exportText(`stipetto-${todayISO()}.csv`, '﻿' + ['Data;Tipo;Importo;Categoria;Commento', ...rows].join('\r\n'), 'text/csv', 'File per Excel scaricato');
      break;
    }
    case 'revolut-connect':
      try {
        const r = await postJSON('api/revolut/connect', { origin: location.origin });
        location.href = r.url;
      } catch (e) { toast('Revolut: ' + e.message, { ms: 6000 }); }
      break;
    case 'revolut-sync':
      toast('Controllo Revolut…');
      try {
        const r = await postJSON('api/revolut/sync');
        toast(r.added ? `${r.added} ${r.added === 1 ? 'nuova spesa' : 'nuove spese'} da Revolut` : 'Nessuna nuova spesa su Revolut');
      } catch (e) { toast('Revolut: ' + e.message, { ms: 6000 }); }
      refreshServerStatus();
      break;
    case 'revolut-disconnect':
      try { await postJSON('api/revolut/disconnect'); toast('Revolut scollegato'); } catch (e) { toast('Errore: ' + e.message); }
      refreshServerStatus();
      break;
    case 'toggle-tilt': {
      const on = !prefs.tilt && await askTilt();
      if (!prefs.tilt && !on) { toast('iPhone non ha dato il permesso per il movimento'); break; }
      prefs.tilt = on; savePrefs();
      $('[data-act="toggle-tilt"] .switch')?.classList.toggle('on', on);
      haptic(6); break;
    }
    case 'toggle-liquid':
    case 'toggle-motion': {
      const key = name === 'toggle-liquid' ? 'liquid' : 'motion';
      prefs[key] = !prefs[key]; savePrefs();
      $(`[data-act="${name}"] .switch`)?.classList.toggle('on', prefs[key]);
      haptic(6); break;
    }
  }
}

/* ---------- Import estratto conto Revolut (.csv) ---------- */
function parseCSV(text) {
  const firstLine = text.slice(0, text.indexOf('\n') >>> 0);
  const sep = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const num = (s) => { const t = String(s || '').trim().replace(/\s/g, ''); return parseFloat(t.includes(',') && !t.includes('.') ? t.replace(',', '.') : t.replace(/,/g, '')); };

function revolutCSV(text) {
  const rows = parseCSV(text.replace(/^﻿/, ''));
  if (rows.length < 2) throw new Error('file vuoto');
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...names) => head.findIndex((h) => names.includes(h));
  const c = {
    type: col('type', 'tipo'),
    started: col('started date', 'data di inizio', 'data inizio'),
    completed: col('completed date', 'data di completamento', 'data completamento'),
    desc: col('description', 'descrizione'),
    amount: col('amount', 'importo'),
    fee: col('fee', 'commissione', 'commissioni', 'tariffa'),
    currency: col('currency', 'valuta'),
    state: col('state', 'stato'),
  };
  if (c.amount < 0 || c.desc < 0 || (c.started < 0 && c.completed < 0)) throw new Error('non sembra un estratto conto Revolut');
  const out = [];
  for (const r of rows.slice(1)) {
    const state = (r[c.state] || '').trim().toUpperCase();
    if (c.state >= 0 && state && !['COMPLETED', 'COMPLETATO', 'COMPLETATA'].includes(state)) continue;
    const type = (r[c.type] || '').trim().toUpperCase();
    if (/EXCHANGE|CAMBIO/.test(type)) continue;
    if (c.currency >= 0 && r[c.currency] && r[c.currency].trim().toUpperCase() !== 'EUR') continue;
    const amount = num(r[c.amount]);
    if (!(amount < 0)) continue; // solo uscite
    const fee = Math.abs(num(r[c.fee]) || 0);
    const when = (r[c.completed] || r[c.started] || '').trim();
    const date = when.slice(0, 10);
    if (!isISODate(date)) continue;
    const desc = (r[c.desc] || '').trim();
    out.push({
      id: 'rvcsv-' + hashStr(`${r[c.started] || when}|${amount}|${desc}`),
      type: 'expense', amount: round2(Math.abs(amount) + fee), date,
      note: tidyMerchant(desc) || 'Revolut', cat: guessCategory(desc), kind: null, source: 'revolut',
      createdAt: Date.now(),
    });
  }
  return out;
}

async function importFile(file) {
  try {
    const text = await file.text();
    if (/\.csv$/i.test(file.name) || !/^\s*[[{]/.test(text)) {
      const list = revolutCSV(text);
      const fresh = list.filter((i) => !store.has(i.id));
      if (!list.length) throw new Error('nessuna spesa trovata');
      if (fresh.length) await store.bulkPut(fresh);
      toast(fresh.length ? `Importate ${fresh.length} spese da Revolut${list.length > fresh.length ? ` (${list.length - fresh.length} già presenti)` : ''}` : 'Tutte le spese erano già presenti');
      return;
    }
    const data = JSON.parse(text);
    const arr = Array.isArray(data) ? data : data.items;
    if (!Array.isArray(arr)) throw new Error('formato non riconosciuto');
    const valid = arr.filter((i) => i && i.id && (i.type === 'expense' || i.type === 'income') && Number(i.amount) > 0 && isISODate(i.date));
    if (!valid.length) throw new Error('nessun movimento valido');
    await store.bulkPut(valid);
    toast(`Importati ${valid.length} movimenti`);
  } catch (e) { toast('Importazione non riuscita: ' + e.message); }
}

function setupHold() {
  const root = $('#settings');
  const cancel = () => { holding?.classList.remove('holding'); holding = null; };
  root.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-hold]'); if (!b) return;
    holding = b; b.classList.add('holding'); haptic(8);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => root.addEventListener(ev, cancel));
  root.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-hold]')) e.preventDefault(); });
  root.addEventListener('transitionend', (e) => {
    if (!e.target.classList.contains('hold-fill') || !holding || !holding.contains(e.target)) return;
    const snapshot = store.items;
    cancel();
    if (!snapshot.length) { toast('Non c\'è niente da cancellare'); return; }
    haptic([20, 60, 20]);
    store.clearAll().catch((err) => toast('Errore: ' + err.message));
    toast(`${snapshot.length} movimenti eliminati`, { action: 'Annulla', ms: 7000, onAction: () => store.bulkPut(snapshot) });
  });
}

/* ---------------- Avvio ---------------- */
function init() {
  if (CSS.supports('transition-timing-function', 'linear(0, 1)')) {
    const sp = spring({ stiffness: 320, damping: 25 });
    document.documentElement.style.setProperty('--spring', sp.easing);
    document.documentElement.style.setProperty('--spring-dur', sp.duration + 'ms');
  }
  liquidify($('#tabbar'), { bezel: 20, scale: 48, blur: 2.5 });
  liquidify($('#fab'), { bezel: 22, scale: 56, blur: 2 });
  applyPrefs();
  reduceMotion.addEventListener?.('change', applyPrefs);
  movePill(false);

  store.onNotice = (msg) => toast(msg);
  store.subscribe(onData);
  if (IPHONE) setupIPhone();
  else fetch('dati-excel.json', { method: 'HEAD', cache: 'no-store' })
    .then((r) => { if (r.ok) { excelAvailable = true; renderHome(); renderSettings(); } })
    .catch(() => {});

  $('#fab').addEventListener('click', () => openSheet({ type: 'expense' }));
  $$('.tab').forEach((t) => t.addEventListener('click', () => setView(t.dataset.view)));
  $('#sync-pill').addEventListener('click', () => setView('settings'));
  $('#p-prev').addEventListener('click', () => go(-1));
  $('#p-next').addEventListener('click', () => go(1));
  $('#p-today').addEventListener('click', () => { const dir = model.currentIdx > viewIdx() ? 1 : -1; state.periodId = null; renderHome({ dir }); });
  $('#periods').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pid]'); if (!b) return;
    const i = model.periods.findIndex((p) => p.id === b.dataset.pid);
    state.periodId = i === model.currentIdx ? null : b.dataset.pid;
    setView('home');
  });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act); });
  $('#file-in').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) importFile(f); e.target.value = ''; });

  setupSheet();
  setupReceipts();
  setupCharts();
  setupRowSwipe();
  setupHeroSwipe();
  setupLight();
  setupHold();

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sh.open) { closeSheet(); return; }
    if (sh.open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea')) return;
    if (e.key === 'n' || e.key === '+') { e.preventDefault(); openSheet(); }
    else if (state.view === 'home' && e.key === 'ArrowLeft') go(-1);
    else if (state.view === 'home' && e.key === 'ArrowRight') go(1);
  });
  addEventListener('resize', () => movePill(false));
  addEventListener('online', renderSyncPill);
  addEventListener('offline', renderSyncPill);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) onData(store.items, store.status); });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; renderSettings(); renderHome(); });
  addEventListener('appinstalled', () => { deferredInstall = null; renderSettings(); renderHome(); toast('Stipetto installata!'); });

  const params = new URLSearchParams(location.search);
  if (params.get('add')) { history.replaceState(null, '', location.pathname); openSheet({ type: params.get('add') === 'income' ? 'income' : 'expense' }); }
  const rv = params.get('revolut');
  if (rv) {
    history.replaceState(null, '', location.pathname);
    setView('settings');
    toast(rv === 'ok' ? 'Revolut collegato! Scarico le ultime spese…' : 'Revolut: ' + (params.get('msg') || 'collegamento non riuscito'), { ms: 6000 });
    setTimeout(refreshServerStatus, 5000);
  }

  // Nell'APK i file sono già nel telefono: niente service worker
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !isNativeApp()) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
}

init();
