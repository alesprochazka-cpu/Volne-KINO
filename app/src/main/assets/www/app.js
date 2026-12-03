'use strict';
/* Volné kino – katalog legálně dostupných filmů. UI pro dálkový ovladač (D-pad), myš i dotyk. */
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const NATIVE = typeof window.Native !== 'undefined';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const LANG = { kk: 'Kazašsky / rusky', tr: 'Turecky', ru: 'Rusky', pl: 'Polsky', hi: 'Hindsky', ja: 'Japonsky', zh: 'Čínsky', it: 'Italsky', hu: 'Maďarsky', nl: 'Nizozemsky', sv: 'Švédsky', da: 'Dánsky', uk: 'Ukrajinsky', cs: 'Česky', sk: 'Slovensky', en: 'Anglicky', ko: 'Korejsky', es: 'Španělsky', de: 'Německy', fr: 'Francouzsky', silent: 'Němý film', und: 'neuvedeno' };
const TYPES = [['all', 'Vše'], ['film', 'Filmy'], ['serial', 'Seriály'], ['dokument', 'Dokumenty'], ['kratky', 'Krátké filmy'], ['resume', 'Rozkoukané'], ['fav', 'Oblíbené']];
const SORTS = [['new', 'Od nejnovějších'], ['old', 'Od nejstarších'], ['cz', 'Česky napřed'], ['az', 'Název A–Z'], ['long', 'Nejdelší']];

let CAT = [], BYID = {};
const S = { type: 'all', origin: '', genre: '', lang: '', country: '', len: '', prov: '', src: '', decade: '', sort: 'new', q: '' };
const FKEYS = ['origin', 'genre', 'lang', 'country', 'len', 'prov', 'src', 'decade'];
const isCzFilm = i => i.c === 'Česko' || i.c === 'Československo';
const provName = i => i.src === 'ia' ? 'Internet Archive' : i.prov.replace(/^YouTube – /, '').replace(/ \([^()]*\)$/, '');
let shown = [], rendered = 0;
let pos = store.get('pos', {}), fav = store.get('fav', {});

/* ---------- katalog ---------- */
async function loadCatalog() {
  let data = null, origin = 'vestavěný';
  if (NATIVE && Native.getCatalogUrl()) {
    try {
      const r = await fetch('/catalog-remote', { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.items) && j.items.length) { data = j; origin = 'online'; } }
    } catch (e) {}
  }
  if (!data) data = await (await fetch('catalog.json')).json();
  CAT = data.items; BYID = {}; CAT.forEach(i => BYID[i.id] = i);
  S.catInfo = origin + ', ' + data.generated + ', ' + CAT.length + ' titulů';
}
const isCz = i => i.lang === 'cs' || i.lang === 'sk' || (i.subs || []).includes('cs');

/* ---------- filtrování ---------- */
function applyFilters() {
  const q = norm(S.q);
  let a = CAT.filter(i => {
    if (S.type === 'resume') { if (!pos[i.id]) return false; }
    else if (S.type === 'fav') { if (!fav[i.id]) return false; }
    else if (S.type !== 'all' && i.type !== S.type) return false;
    if (S.genre && !i.g.includes(S.genre)) return false;
    if (S.lang === 'cz' && !isCz(i)) return false;
    if (S.lang === 'czsub' && !(i.subs || []).includes('cs')) return false;
    if (S.lang === 'sub' && !(i.subs || []).length) return false;
    if (S.lang && !['cz', 'czsub', 'sub'].includes(S.lang) && i.lang !== S.lang) return false;
    if (S.country && i.c !== S.country) return false;
    if (S.origin === 'cz' && !isCzFilm(i)) return false;
    if (S.origin === 'world' && isCzFilm(i)) return false;
    if (S.len === 's' && !(i.dur < 60)) return false;
    if (S.len === 'm' && !(i.dur >= 60 && i.dur <= 100)) return false;
    if (S.len === 'l' && !(i.dur > 100)) return false;
    if (S.prov && provName(i) !== S.prov) return false;
    if (S.src === 'free' && i.ads) return false;
    if (S.src === 'yt' && i.src !== 'yt') return false;
    if (S.src === 'hd' && !((i.q || 0) >= 720 || i.src === 'yt')) return false;
    if (S.decade && Math.floor((i.y || 0) / 10) * 10 !== +S.decade) return false;
    if (q && !norm(i.t + ' ' + (i.ot || '') + ' ' + (i.dir || '') + ' ' + (i.ser || '')).includes(q)) return false;
    return true;
  });
  const by = {
    cz: (x, y) => (isCz(y) - isCz(x)) || ((y.type === 'film') - (x.type === 'film')) || ((y.y || 0) - (x.y || 0)),
    new: (x, y) => (y.y || 0) - (x.y || 0) || x.t.localeCompare(y.t, 'cs'), old: (x, y) => (x.y || 9999) - (y.y || 9999),
    az: (x, y) => x.t.localeCompare(y.t, 'cs'), long: (x, y) => (y.dur || 0) - (x.dur || 0)
  };
  if (S.type === 'resume') a.sort((x, y) => (pos[y.id].ts || 0) - (pos[x.id].ts || 0)); else a.sort(by[S.sort]);
  shown = a;
}
function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

/* ---------- hlavní obrazovka ---------- */
function renderTabs() {
  const n = $('#tabs'); n.textContent = '';
  TYPES.forEach(([k, label]) => {
    const b = el('button', 'f chip' + (S.type === k ? ' on' : ''), label);
    b.onclick = () => { S.type = k; refresh(); focusFirstCard(); };
    n.appendChild(b);
  });
}
function filterDefs() {
  const pool = CAT.filter(i => S.type === 'all' || S.type === 'resume' || S.type === 'fav' || i.type === S.type);
  const cnt = {}; pool.forEach(i => i.g.forEach(g => cnt[g] = (cnt[g] || 0) + 1));
  const genres = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).map(g => [g, g + ' (' + cnt[g] + ')']);
  const langs = {}; pool.forEach(i => langs[i.lang] = (langs[i.lang] || 0) + 1);
  const ctr = {}; pool.forEach(i => { if (i.c) ctr[i.c] = (ctr[i.c] || 0) + 1; });
  const prv = {}; pool.forEach(i => { const n = provName(i); prv[n] = (prv[n] || 0) + 1; });
  const decs = {}; pool.forEach(i => { if (i.y) decs[Math.floor(i.y / 10) * 10] = 1; });
  return [
    ['origin', 'Původ', [['', 'Vše'], ['cz', 'České a československé'], ['world', 'Zahraniční']]],
    ['genre', 'Žánr', [['', 'Všechny']].concat(genres)],
    ['lang', 'Jazyk', [['', 'Všechny'], ['cz', 'Česky (znění nebo titulky)'], ['czsub', 'S českými titulky'], ['sub', 'S jakýmikoli titulky']]
      .concat(Object.keys(langs).sort((a, b) => langs[b] - langs[a]).map(l => [l, (LANG[l] || l) + ' (' + langs[l] + ')']))],
    ['country', 'Země', [['', 'Všechny']].concat(Object.keys(ctr).sort((a, b) => ctr[b] - ctr[a]).map(c => [c, c + ' (' + ctr[c] + ')']))],
    ['len', 'Délka', [['', 'Jakákoli'], ['s', 'Do 60 minut'], ['m', '60–100 minut'], ['l', 'Přes 100 minut']]],
    ['prov', 'Kanál', [['', 'Všechny']].concat(Object.keys(prv).sort((a, b) => prv[b] - prv[a]).map(c => [c, c + ' (' + prv[c] + ')']))],
    ['decade', 'Období', [['', 'Všechna']].concat(Object.keys(decs).sort().reverse().map(d => [d, d + '–' + (+d + 9)]))],
    ['src', 'Zdroj', [['', 'Všechny'], ['free', 'Jen bez reklam (Internet Archive)'], ['yt', 'Oficiální YouTube kanály'], ['hd', 'HD kvalita (720p+ / YouTube)']]],
    ['sort', 'Řazení', SORTS]
  ];
}
function renderFilters() {
  const n = $('#filters'); n.textContent = '';
  filterDefs().forEach(([key, label, opts]) => {
    const cur = opts.find(o => o[0] === S[key]) || opts[0];
    const b = el('button', 'f chip' + (S[key] && key !== 'sort' ? ' set' : ''));
    b.appendChild(el('small', '', label + ':')); b.appendChild(el('b', '', cur[1].replace(/ \(\d+\)$/, '')));
    b.dataset.key = key;
    b.onclick = () => openMenu(label, opts.map(o => ({ label: o[1], on: o[0] === S[key], act: () => { S[key] = o[0]; refresh(); focusSel('#filters [data-key="' + key + '"]'); } })));
    n.appendChild(b);
  });
  if (FKEYS.some(k => S[k]) || S.q) {
    const r = el('button', 'f chip', '✕ Zrušit filtry');
    r.onclick = () => { FKEYS.forEach(k => S[k] = ''); S.q = ''; $('#search').value = ''; refresh(); focusFirstCard(); };
    n.appendChild(r);
  }
}
function refresh() {
  applyFilters(); renderTabs(); renderFilters();
  $('#count').textContent = shown.length + ' titulů';
  const g = $('#grid'); g.textContent = ''; g.scrollTop = 0; rendered = 0;
  if (!shown.length) g.appendChild(el('div', 'empty', S.type === 'resume' ? 'Zatím nemáte nic rozkoukaného.' : S.type === 'fav' ? 'Zatím nemáte žádné oblíbené tituly.' : 'Tomuto filtru neodpovídá žádný titul.'));
  renderMore(); updateThumb();
}
function thumb(i) {
  const t = el('div', 'thumb');
  t.appendChild(el('div', 'ph', i.t));
  const img = new Image(); img.loading = 'lazy'; img.alt = ''; img.referrerPolicy = 'no-referrer';
  img.onerror = () => img.remove(); img.src = i.poster; t.appendChild(img);
  const b = el('div', 'badges');
  if (i.lang === 'cs' || i.lang === 'sk') b.appendChild(el('span', 'b cz', 'CZ')); else if ((i.subs || []).includes('cs')) b.appendChild(el('span', 'b cz', 'CZ tit.'));
  b.appendChild(el('span', 'b ' + (i.ads ? 'yt' : 'free'), i.ads ? 'YouTube' : 'Bez reklam'));
  if (i.q >= 720) b.appendChild(el('span', 'b q', i.q >= 1080 ? '1080p' : '720p'));
  t.appendChild(b);
  const p = pos[i.id]; if (p && p.d) { const pr = el('div', 'prog'); pr.style.width = Math.min(100, 100 * p.t / p.d) + '%'; t.appendChild(pr); }
  return t;
}
const metaLine = i => [i.y, i.dur ? fmtMin(i.dur) : null, i.g.slice(0, 2).join(', ')].filter(Boolean).join(' · ');
function renderMore() {
  const g = $('#grid'), end = Math.min(shown.length, rendered + 60);
  for (; rendered < end; rendered++) {
    const i = shown[rendered], c = el('button', 'f card');
    c.dataset.id = i.id; c.dataset.idx = rendered;
    c.appendChild(thumb(i));
    const info = el('div', 'cinfo'); info.appendChild(el('div', 'ct', i.t)); info.appendChild(el('div', 'cm', metaLine(i))); c.appendChild(info);
    c.onclick = () => openDetail(i);
    c.onfocus = () => { if (+c.dataset.idx > rendered - 15) renderMore(); };
    g.appendChild(c);
  }
}
$('#grid').addEventListener('scroll', e => { const g = e.target; if (g.scrollTop + g.clientHeight > g.scrollHeight - 600) renderMore(); });
function pageScroll(dir) {   // dir: -1 / +1 = o stránku, -2 = na začátek, +2 = na konec
  const g = $('#grid');
  if (dir === 2) { while (rendered < shown.length) renderMore(); g.scrollTop = g.scrollHeight; }
  else if (dir === -2) g.scrollTop = 0;
  else { g.scrollTop += dir * g.clientHeight * 0.9; if (g.scrollTop + g.clientHeight > g.scrollHeight - 600) renderMore(); }
  const r = g.getBoundingClientRect();
  const c = [...g.querySelectorAll('.card')].find(c => { const b = c.getBoundingClientRect(); return b.top >= r.top - 4 && b.bottom <= r.bottom + 40; });
  const ae = document.activeElement; if (c && !(ae && ae.closest && ae.closest('#rail'))) c.focus({ preventScroll: true });
}
/* vlastní posuvník: poloha podle pořadí titulu v celém seznamu (karty se dokreslují postupně) */
function updateThumb() {
  const g = $('#grid'), bar = $('#sbar'), th = $('#sthumb'); if (!bar.clientHeight) return;
  const cards = g.querySelectorAll('.card'), r = g.getBoundingClientRect(); let idx = 0;
  for (const c of cards) { if (c.getBoundingClientRect().bottom > r.top) { idx = +c.dataset.idx; break; } }
  const atEnd = rendered >= shown.length && g.scrollTop + g.clientHeight >= g.scrollHeight - 4;
  const f = shown.length > 1 ? (atEnd ? 1 : idx / shown.length) : 0;
  th.style.top = (f * (bar.clientHeight - th.offsetHeight)) + 'px';
}
function scrollToFraction(f) {
  f = Math.max(0, Math.min(1, f));
  const g = $('#grid'), target = Math.round(f * (shown.length - 1));
  while (rendered <= target + 20 && rendered < shown.length) renderMore();
  const c = g.querySelector('.card[data-idx="' + target + '"]'); if (!c) return;
  g.scrollTop += c.getBoundingClientRect().top - g.getBoundingClientRect().top - 8;
  if (f >= 1) g.scrollTop = g.scrollHeight;
  updateThumb();
}
(function () {
  const bar = $('#sbar'); let drag = false;
  const at = e => { const r = bar.getBoundingClientRect(), th = $('#sthumb').offsetHeight; scrollToFraction((e.clientY - r.top - th / 2) / Math.max(1, r.height - th)); };
  bar.addEventListener('pointerdown', e => { drag = true; bar.setPointerCapture(e.pointerId); at(e); });
  bar.addEventListener('pointermove', e => { if (drag) at(e); });
  bar.addEventListener('pointerup', () => { drag = false; }); bar.addEventListener('pointercancel', () => { drag = false; });
  $('#grid').addEventListener('scroll', updateThumb); window.addEventListener('resize', updateThumb);
})();
[['#pgTop', -2], ['#pgUp', -1], ['#pgDown', 1], ['#pgEnd', 2]].forEach(([id, d]) => $(id).onclick = () => pageScroll(d));
function focusFirstCard() { const c = $('#grid .card'); (c || $('#tabs .on')).focus(); }
function focusSel(s) { const e = $(s); if (e) e.focus(); }
let searchT;
$('#search').addEventListener('input', e => { clearTimeout(searchT); searchT = setTimeout(() => { S.q = e.target.value; refresh(); }, 250); });
$('#btnSettings').onclick = openSettings;

/* ---------- detail ---------- */
let detailItem = null, lastCardId = null;
function openDetail(i) {
  detailItem = i; lastCardId = i.id;
  const d = $('#detail'); d.textContent = '';
  const sh = el('div', 'sheet'), po = el('div', 'poster'); po.appendChild(thumb(i)); sh.appendChild(po);
  const r = el('div'); r.style.flex = '1'; r.style.minWidth = '0';
  r.appendChild(el('h1', '', i.t));
  if (i.ot) r.appendChild(el('div', 'ot', i.ot));
  r.appendChild(el('div', 'meta', [i.c, i.y, i.dur ? fmtMin(i.dur) : null, i.dir ? 'režie ' + i.dir : null, i.ser ? 'cyklus ' + i.ser : null].filter(Boolean).join(' · ')));
  const tg = el('div', 'tags');
  tg.appendChild(el('span', 'b ' + (i.lang === 'cs' ? 'cz' : 'q'), 'Zvuk: ' + (LANG[i.lang] || i.lang)));
  if ((i.subs || []).length) tg.appendChild(el('span', 'b q', 'Titulky: ' + i.subs.map(l => LANG[l] || l).join(', ')));
  if (i.q) tg.appendChild(el('span', 'b q', i.q + 'p'));
  i.g.forEach(g => tg.appendChild(el('span', 'b', g)));
  r.appendChild(tg);
  if (i.desc) r.appendChild(el('div', 'desc', i.desc));
  r.appendChild(el('div', 'note', 'Zdroj: ' + i.prov));
  if (i.ads) r.appendChild(el('div', 'note w', 'Přehrává se v oficiálním přehrávači YouTube – může zobrazit reklamy YouTube.'));
  const acts = el('div', 'acts'), p = pos[i.id];
  const eps = i.eps || [];
  const resumable = p && p.t > 30 && (!p.d || p.t < p.d - 60);
  if (resumable) acts.appendChild(btn('▶ Pokračovat (' + fmtTime(p.t) + ')', () => play(i, p.ep || 0, p.t), 'pri'));
  acts.appendChild(btn(resumable ? '↺ Od začátku' : '▶ Přehrát', () => play(i, 0, 0), resumable ? '' : 'pri'));
  const fb = btn('', () => { if (fav[i.id]) delete fav[i.id]; else fav[i.id] = Date.now(); store.set('fav', fav); setFav(); });
  const setFav = () => fb.textContent = fav[i.id] ? '★ V oblíbených' : '☆ Do oblíbených'; setFav(); acts.appendChild(fb);
  if (p) acts.appendChild(btn('Odebrat z rozkoukaných', () => { delete pos[i.id]; store.set('pos', pos); openDetail(i); }));
  r.appendChild(acts);
  if (eps.length > 1) { const e = el('div', 'eps'); eps.forEach((x, n) => e.appendChild(btn((n + 1) + '. ' + x.t, () => play(i, n, 0)))); r.appendChild(e); }
  sh.appendChild(r); d.appendChild(sh); d.classList.remove('hidden');
  $('.btn', d).focus();
}
function closeDetail() {
  $('#detail').classList.add('hidden'); detailItem = null;
  const c = lastCardId && document.querySelector('.card[data-id="' + CSS.escape(lastCardId) + '"]'); (c || $('#tabs .on')).focus();
}
function btn(label, fn, cls) { const b = el('button', 'f btn ' + (cls || ''), label); b.onclick = fn; return b; }

/* ---------- nabídky ---------- */
let menuReturn = null;
function openMenu(title, opts, extra) {
  menuReturn = document.activeElement;
  const m = $('#menu'); m.textContent = '';
  const l = el('div', 'list'); l.appendChild(el('h2', '', title));
  if (extra) extra(l);
  opts.forEach(o => { const b = btn(o.label, () => { closeMenu(o.keep); o.act(); }, o.on ? 'on' : ''); l.appendChild(b); });
  m.appendChild(l); m.classList.remove('hidden');
  ($('.btn.on', l) || $('.f', l)).focus();
}
function closeMenu(keepFocus) { $('#menu').classList.add('hidden'); if (!keepFocus && menuReturn && document.contains(menuReturn)) menuReturn.focus(); }
function toast(t) { const n = $('#toast'); n.textContent = t; n.classList.remove('hidden'); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.add('hidden'), 3500); }

function openSettings() {
  openMenu('Nastavení', [
    { label: 'Uložit adresu a načíst katalog', act: async () => { if (NATIVE) Native.setCatalogUrl($('#catUrl') ? $('#catUrl').value.trim() : ''); await loadCatalog(); refresh(); toast('Katalog: ' + S.catInfo); } },
    { label: 'O zdrojích a právech', act: () => openMenu('O zdrojích', [{ label: 'Zavřít', act: () => {} }], l => {
        ['Internet Archive: jen filmy, které Wikidata eviduje jako volné dílo (public domain) – americké, a z ostatních zemí pouze ty, jejichž režisér, scenárista i skladatel zemřeli před více než 70 lety. Přehrávají se přímo, bez reklam.',
         'YouTube: jen oficiální kanály studií, archivů, vysílatelů a licencovaných distributorů (u každého titulu je provozovatel uveden v detailu) v oficiálním vloženém přehrávači. Reklamy YouTube aplikace neblokuje.',
         'Aplikace sama žádná videa neukládá ani nešíří, pouze na ně odkazuje.'].forEach(t => l.appendChild(el('p', '', t))); }) },
    { label: 'Zavřít', act: () => {} }
  ], l => {
    l.appendChild(el('p', '', 'Načtený katalog: ' + S.catInfo));
    l.appendChild(el('p', '', 'Adresa online katalogu (catalog.json). Prázdné = výchozí adresa; když není dostupná, použije se katalog vestavěný v aplikaci.'));
    const inp = el('input', 'f'); inp.id = 'catUrl'; inp.type = 'url'; inp.placeholder = 'https://…/catalog.json'; inp.value = NATIVE ? Native.getCatalogUrl() : ''; l.appendChild(inp);
    if (!NATIVE) l.appendChild(el('p', '', 'Náhled v prohlížeči – adresu lze uložit jen v nainstalované aplikaci.'));
  });
}

/* ---------- přehrávač ---------- */
const V = $('#video');
let P = null;            // aktivní přehrávání: {item, ep, kind:'file'|'yt', yt}
let cues = [], hudT = null, saveT = null, ytReady = null;
const fmtTime = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const fmtMin = m => m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60 ? m % 60 + ' min' : '') : m + ' min';
const A = {  // jednotné ovládání obou typů přehrávače
  time: () => P.kind === 'yt' ? (P.yt && P.yt.getCurrentTime ? P.yt.getCurrentTime() : 0) : V.currentTime,
  dur: () => P.kind === 'yt' ? (P.yt && P.yt.getDuration ? P.yt.getDuration() : 0) : (isFinite(V.duration) ? V.duration : 0),
  paused: () => P.kind === 'yt' ? !(P.yt && P.yt.getPlayerState && [1, 3].includes(P.yt.getPlayerState())) : V.paused,
  play: () => P.kind === 'yt' ? P.yt && P.yt.playVideo && P.yt.playVideo() : V.play().catch(() => {}),
  pause: () => P.kind === 'yt' ? P.yt && P.yt.pauseVideo && P.yt.pauseVideo() : V.pause(),
  seek: t => { t = Math.max(0, Math.min(t, (A.dur() || 1e9) - 1)); if (P.kind === 'yt') { P.yt && P.yt.seekTo && P.yt.seekTo(t, true); } else V.currentTime = t; updateHud(); },
  vol: d => { let v; if (P.kind === 'yt') { if (!P.yt || !P.yt.getVolume) return; P.yt.unMute(); v = Math.max(0, Math.min(100, P.yt.getVolume() + d * 100)); P.yt.setVolume(v); v /= 100; } else { V.muted = false; v = Math.max(0, Math.min(1, V.volume + d)); V.volume = v; } store.set('vol', v); toast('Hlasitost ' + Math.round(v * 100) + ' %'); }
};
function play(item, ep, start) {
  $('#detail').classList.add('hidden'); $('#menu').classList.add('hidden');
  stopPlayback(true);
  P = { item, ep, kind: item.src === 'yt' ? 'yt' : 'file', yt: null, start: start || 0 };
  cues = []; $('#subs').textContent = '';
  $('#player').classList.remove('hidden');
  $('#ptitle').textContent = item.t + ((item.eps || []).length > 1 ? ' – ' + item.eps[ep].t : '');
  $('#pnote').textContent = P.kind === 'yt' ? 'Oficiální přehrávač YouTube. Reklamy YouTube nelze v aplikaci přeskočit dálkovým ovladačem dříve, než to YouTube dovolí.' : '';
  $('#video').classList.toggle('hidden', P.kind !== 'file'); $('#ytwrap').classList.toggle('hidden', P.kind !== 'yt');
  if (NATIVE) Native.keepScreenOn(true);
  buildButtons();
  if (P.kind === 'file') {
    $('#spinner').classList.remove('hidden');
    V.src = item.eps[ep].u; V.volume = store.get('vol', 1); V.playbackRate = 1;
    V.onloadedmetadata = () => { if (P && P.start) V.currentTime = P.start; };
    V.play().catch(() => {});
    const want = store.get('subLang', 'cs'), st = (item.st || []).find(s => s.l === want);
    if (st) loadSubs(st.u, true);
  } else startYT(item.yt, P.start);
  showHud(); focusSel('#pbtns .btn');
  clearInterval(saveT); saveT = setInterval(savePos, 5000);
}
V.addEventListener('waiting', () => $('#spinner').classList.remove('hidden'));
V.addEventListener('playing', () => $('#spinner').classList.add('hidden'));
V.addEventListener('canplay', () => $('#spinner').classList.add('hidden'));
V.addEventListener('timeupdate', () => { updateHud(); drawSubs(); });
V.addEventListener('ended', onEnded);
V.addEventListener('error', () => { if (P && P.kind === 'file' && V.src) { $('#spinner').classList.add('hidden'); toast('Video se nepodařilo načíst. Zkontrolujte připojení, nebo zdroj přestal být dostupný.'); } });
function onEnded() {
  if (!P) return; const it = P.item, n = P.ep + 1;
  if ((it.eps || []).length > n) play(it, n, 0); else { delete pos[it.id]; store.set('pos', pos); closePlayer(); }
}
function savePos() {
  if (!P) return; const t = A.time(), d = A.dur(); if (!d || t < 5) return;
  pos[P.item.id] = { t: Math.floor(t), d: Math.floor(d), ep: P.ep, ts: Date.now() }; store.set('pos', pos);
}
function stopPlayback(silent) {
  clearInterval(saveT);
  if (P) { savePos(); if (P.yt && P.yt.destroy) { try { P.yt.destroy(); } catch (e) {} } }
  V.pause(); V.removeAttribute('src'); V.load();
  $('#ytwrap').innerHTML = '<div id="yt"></div>'; $('#spinner').classList.add('hidden');
  P = null; if (NATIVE && !silent) Native.keepScreenOn(false);
}
function closePlayer() {
  const it = P && P.item; stopPlayback(); $('#player').classList.add('hidden'); $('#player').classList.remove('hudon');
  if (it) { refreshCardProgress(); openDetail(it); }
}
function refreshCardProgress() { if (S.type === 'resume') refresh(); }
/* YouTube IFrame API */
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise((res, rej) => {
    window.onYouTubeIframeAPIReady = () => res();
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytReady = null; rej(); }; document.head.appendChild(s);
  });
  return ytReady;
}
function startYT(id, start) {
  $('#spinner').classList.remove('hidden');
  const mine = P;
  loadYT().then(() => {
    if (P !== mine) return;
    P.yt = new YT.Player('yt', {
      videoId: id, width: '100%', height: '100%',
      playerVars: { autoplay: 1, controls: 1, rel: 0, playsinline: 1, hl: 'cs', cc_lang_pref: 'cs', cc_load_policy: 1, start: Math.floor(start || 0), fs: 0, origin: location.origin },
      events: {
        onReady: e => { $('#spinner').classList.add('hidden'); e.target.playVideo(); },
        onStateChange: e => { if (e.data === 0) onEnded(); updateHud(); },
        onError: e => { $('#spinner').classList.add('hidden'); toast('YouTube video nelze přehrát (kód ' + e.data + '). Může být nedostupné ve vaší zemi nebo odstraněné.'); }
      }
    });
  }).catch(() => { $('#spinner').classList.add('hidden'); toast('Nepodařilo se načíst přehrávač YouTube. Zkontrolujte připojení k internetu.'); });
}
setInterval(() => { if (P && P.kind === 'yt') updateHud(); }, 1000);
/* HUD */
function buildButtons() {
  const n = $('#pbtns'); n.textContent = '';
  const add = (label, fn) => { const b = btn(label, () => { fn(); showHud(); }); n.appendChild(b); return b; };
  const pp = add('⏯ Přehrát / pauza', () => A.paused() ? A.play() : A.pause()); pp.id = 'bPlay';
  add('⏪ −10 s', () => A.seek(A.time() - 10)); add('⏩ +30 s', () => A.seek(A.time() + 30));
  add('🔉 Tišeji', () => A.vol(-0.1)); add('🔊 Hlasitěji', () => A.vol(0.1));
  if (P.kind === 'file') { add('💬 Titulky', subsMenu); add('⏱ Rychlost', speedMenu); }
  else add('💬 Titulky CZ', ytSubs);
  if ((P.item.eps || []).length > P.ep + 1) add('⏭ Další díl', () => play(P.item, P.ep + 1, 0));
  add('✕ Zavřít', closePlayer);
}
function updateHud() {
  if (!P) return; const t = A.time(), d = A.dur();
  $('#barFill').style.width = d ? (100 * t / d) + '%' : '0';
  $('#ptime').textContent = fmtTime(t) + ' / ' + (d ? fmtTime(d) : '--:--') + (A.paused() ? '   ⏸ pozastaveno' : '');
}
function showHud() {
  if (!P) return; $('#player').classList.add('hudon'); updateHud(); clearTimeout(hudT);
  hudT = setTimeout(() => { if (P && !A.paused() && $('#menu').classList.contains('hidden')) $('#player').classList.remove('hudon'); else showHud(); }, 5000);
}
$('#bar').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); A.seek(A.dur() * (e.clientX - r.left) / r.width); });
$('#player').addEventListener('mousemove', showHud); $('#player').addEventListener('touchstart', showHud, { passive: true });
function speedMenu() { openMenu('Rychlost přehrávání', [0.75, 1, 1.25, 1.5, 2].map(r => ({ label: r + '×', on: V.playbackRate === r, act: () => { V.playbackRate = r; } }))); }
function ytSubs() {
  try { P.yt.loadModule('captions'); P.yt.setOption('captions', 'track', { languageCode: 'cs' }); toast('Požádáno o české titulky – zobrazí se, pokud je YouTube k videu nabízí.'); }
  catch (e) { toast('Titulky u tohoto videa nejsou dostupné.'); }
}
/* titulky pro přímé soubory */
function subsMenu() {
  const it = P.item, opts = [{ label: 'Vypnuto', on: !cues.length, act: () => { cues = []; $('#subs').textContent = ''; store.set('subLang', ''); } }];
  (it.st || []).forEach(s => opts.push({ label: 'Titulky: ' + (LANG[s.l] || s.l) + ' – ' + decodeURIComponent(s.u.split('/').pop()), act: () => { store.set('subLang', s.l); loadSubs(s.u); } }));
  opts.push({ label: 'Načíst titulky z adresy výše (.srt / .vtt)', act: () => { const u = ($('#subUrl') || {}).value; if (u) { store.set('subUrl', u.trim()); loadSubs(u.trim()); } } });
  opts.push({ label: 'Zavřít', act: () => {} });
  openMenu('Titulky', opts, l => {
    if (!(it.st || []).length) l.appendChild(el('p', '', 'U tohoto titulu zdroj žádné titulky nenabízí.'));
    l.appendChild(el('p', '', 'Vlastní titulky: vložte adresu souboru .srt nebo .vtt.'));
    const inp = el('input', 'f'); inp.id = 'subUrl'; inp.type = 'url'; inp.placeholder = 'https://…/titulky.srt'; inp.value = store.get('subUrl', ''); l.appendChild(inp);
  });
}
async function loadSubs(url, quiet) {
  try {
    const r = await fetch(NATIVE ? '/proxy?u=' + encodeURIComponent(url) : url); if (!r.ok) throw 0;
    const buf = await r.arrayBuffer(); let txt;
    try { txt = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { txt = new TextDecoder('windows-1250').decode(buf); }
    cues = parseSubs(txt); if (!cues.length) throw 0;
    if (!quiet) toast('Titulky načteny (' + cues.length + ' řádků).');
  } catch (e) { cues = []; if (!quiet) toast('Titulky se nepodařilo načíst.'); }
}
function parseSubs(txt) {
  const out = [], ts = s => { const m = s.trim().match(/(?:(\d+):)?(\d+):(\d+)[.,](\d+)/); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (+('0.' + m[4])) : NaN; };
  txt.replace(/\r/g, '').split(/\n\n+/).forEach(b => {
    const L = b.split('\n'), k = L.findIndex(x => x.includes('-->')); if (k < 0) return;
    const [a, z] = L[k].split('-->'), s = ts(a), e = ts(z.trim().split(' ')[0]);
    const text = L.slice(k + 1).join('\n').replace(/<[^>]+>|\{\\[^}]+\}/g, '').trim();
    if (!isNaN(s) && !isNaN(e) && text) out.push({ s, e, text });
  });
  return out.sort((x, y) => x.s - y.s);
}
function drawSubs() {
  if (!cues.length) return; const t = V.currentTime, c = cues.find(c => t >= c.s && t <= c.e);
  const n = $('#subs'), txt = c ? c.text : ''; if (n.textContent !== txt) n.textContent = txt;
}

/* ---------- ovládání: dálkový ovladač / klávesnice ---------- */
function layer() { return !$('#menu').classList.contains('hidden') ? $('#menu') : !$('#player').classList.contains('hidden') ? $('#player') : !$('#detail').classList.contains('hidden') ? $('#detail') : $('#main'); }
function focusables(root) { return [...root.querySelectorAll('.f')].filter(e => e.offsetParent !== null); }
function move(dir) {
  const root = layer(), cur = document.activeElement, list = focusables(root);
  if (!list.length) return;
  if (!cur || !root.contains(cur) || !cur.classList.contains('f')) { list[0].focus(); return; }
  const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let best = null, bs = 1e12;
  for (const e of list) {
    if (e === cur) continue; const b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
    let main, cross;
    if (dir === 'left') { if (b.right > a.left + 2 && bx >= ax) continue; if (bx >= ax) continue; main = ax - bx; cross = Math.abs(ay - by); }
    else if (dir === 'right') { if (bx <= ax) continue; main = bx - ax; cross = Math.abs(ay - by); }
    else if (dir === 'up') { if (by >= ay - 2) continue; main = ay - by; cross = Math.abs(ax - bx); }
    else { if (by <= ay + 2) continue; main = by - ay; cross = Math.abs(ax - bx); }
    const overlap = (dir === 'left' || dir === 'right') ? (b.bottom > a.top && b.top < a.bottom) : (b.right > a.left && b.left < a.right);
    const score = main + cross * (overlap ? 0.3 : 3);
    if (score < bs) { bs = score; best = e; }
  }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
const DIRS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
let seekRep = 0;
document.addEventListener('keydown', e => {
  const k = e.key, ae = document.activeElement, inInput = ae && ae.tagName === 'INPUT';
  const inPlayer = P && layer() === $('#player');
  if (inPlayer) {
    const hudWas = $('#player').classList.contains('hudon'); showHud();
    if (k === 'MediaPlayPause' || (k === ' ' && !inInput)) { A.paused() ? A.play() : A.pause(); e.preventDefault(); return; }
    if (k === 'MediaPlay') { A.play(); return; } if (k === 'MediaPause') { A.pause(); return; } if (k === 'MediaStop') { closePlayer(); return; }
    if (k === 'MediaFastForward' || k === 'MediaTrackNext') { A.seek(A.time() + 30); return; }
    if (k === 'MediaRewind' || k === 'MediaTrackPrevious') { A.seek(A.time() - 10); return; }
    if (ae && ae.id === 'bar' && k === 'ArrowDown') { focusSel('#bPlay'); e.preventDefault(); return; }
    if (ae && ae.id === 'bar' && (k === 'ArrowLeft' || k === 'ArrowRight')) { seekRep = e.repeat ? seekRep + 1 : 0; const step = Math.min(120, 10 + seekRep * 5); A.seek(A.time() + (k === 'ArrowRight' ? step : -step)); e.preventDefault(); return; }
    if (!hudWas && (k in DIRS || k === 'Enter')) { // první stisk jen zobrazí ovládání; šipky vlevo/vpravo rovnou posouvají
      if (k === 'ArrowLeft') A.seek(A.time() - 10); if (k === 'ArrowRight') A.seek(A.time() + 30);
      if (!ae || !$('#player').contains(ae)) focusSel('#bPlay'); e.preventDefault(); return;
    }
  }
  if (layer() === $('#main') && !inInput && ['PageUp', 'PageDown', 'Home', 'End'].includes(k)) { pageScroll({ PageUp: -1, PageDown: 1, Home: -2, End: 2 }[k]); e.preventDefault(); return; }
  if (k === 'Escape' || k === 'GoBack' || k === 'BrowserBack' || (k === 'Backspace' && !inInput)) { if (window.onBack()) e.preventDefault(); return; }
  if (k in DIRS) {
    if (inInput && (k === 'ArrowLeft' || k === 'ArrowRight') && ae.value) return;
    e.preventDefault(); move(DIRS[k]); return;
  }
  if (k === 'Enter' && ae && ae.id === 'bar') { A.paused() ? A.play() : A.pause(); e.preventDefault(); }
});
/* Zpět: vrací true, pokud aplikace krok zpracovala (jinak nativní část aplikaci ukončí). */
window.onBack = function () {
  if (!$('#menu').classList.contains('hidden')) { closeMenu(); return true; }
  if (!$('#player').classList.contains('hidden')) { closePlayer(); return true; }
  if (!$('#detail').classList.contains('hidden')) { closeDetail(); return true; }
  if (FKEYS.some(k => S[k]) || S.q || S.type !== 'all') { FKEYS.forEach(k => S[k] = ''); S.q = ''; S.type = 'all'; $('#search').value = ''; refresh(); focusFirstCard(); return true; }
  return false;
};
window.onMediaKey = function (name) { document.dispatchEvent(new KeyboardEvent('keydown', { key: name })); };
window.addEventListener('pagehide', savePos);
document.addEventListener('visibilitychange', () => { if (document.hidden && P) { savePos(); A.pause(); } });

loadCatalog().then(() => { refresh(); focusFirstCard(); }).catch(e => { $('#grid').appendChild(el('div', 'empty', 'Katalog se nepodařilo načíst.')); });
