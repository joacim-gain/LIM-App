// Shared shell: left nav, top bar, version ribbon, toast, menu helpers.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pl = (n, w) => `${n} ${n === 1 ? w : w.endsWith('y') && !/[aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's'}`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// GitHub Pages lets browsers keep a page for 10 minutes: on opening, ask the server for the newest one and reload once if this copy is old
async function freshen() {
  const v = t => (t.match(/shell\.js\?v=(\d+)/) || [])[1], mine = v($('script[src*="shell.js"]')?.src || '');
  try {
    const now = v(await (await fetch(location.href.split('#')[0], { cache: 'reload' })).text());
    if (now && mine && +now > +mine && sessionStorage.getItem('fresh') !== location.pathname + now) { sessionStorage.setItem('fresh', location.pathname + now); location.reload(); }
  } catch { /* offline: keep this copy */ }
}
function shell(page) {
  freshen();
  const nav = [['planning', 'Planning'], ['sites', 'Sites'], ['analysis', 'Analysis'], ['project', 'Project'], ['team', 'Team'], ['admin', 'Administrator'], ['upload', 'File Upload'], ['dms', 'DMS']];
  $('#sidenav').innerHTML = `<div class="sn-logo"><img src="assets/nav/lim-mark.svg" alt="LIM"></div><div class="sn-items">${
    nav.map(([k, t]) => `<a class="sn-item${k === 'sites' ? ' active' : ''}" title="${t}" href="${k === 'sites' ? (page.startsWith('v2') ? 'v2-sites.html' : 'a01-option-1.html') : '#'}"><img src="assets/nav/${k}.svg" alt=""></a>`).join('')}</div>`;
  $('#appbar').innerHTML = `<div class="ab-project">Viewing Project :<button class="ab-pick">Amazon<img src="assets/nav/caret-project.svg" alt=""></button></div>
    <div class="ab-right"><button class="ab-lang">EN<img src="assets/nav/caret-lang.svg" alt=""></button><div class="ab-user"><img src="assets/nav/avatar.png" alt=""></div></div>`;
  // one entry per version: each version is one flow, Sites → Floor
  const pages = [['index.html', 'Overview', ['index.html']], ['a01-option-1.html', 'Version 01', ['a01-option-1.html', 'v1-floor.html']], ['v2-sites.html', 'Version 02', ['v2-sites.html', 'v2-floor.html']]];
  // slim ribbon above the app window, same place on every page
  const p = document.createElement('nav'); p.className = 'ribbon'; p.setAttribute('aria-label', 'Proposal versions');
  p.innerHTML = pages.map(([h, t, g]) => `<a href="${h}"${g.includes(page) ? ' class="on" aria-current="page"' : ''}>${t}</a>`).join('');
  document.body.prepend(p);
}

let toastT;
function toast(msg, icon = 'check_circle', action) {
  $('.toast')?.remove(); clearTimeout(toastT);
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span class="ms">${icon}</span>${esc(msg)}${action ? `<button>${action[0]}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { action[1](); t.remove(); };
  document.body.appendChild(t); toastT = setTimeout(() => t.remove(), 3500);
}

let menuEl = null, menuFor = null;
function openMenu(anchor, items, align = 'left') {
  const again = menuEl && menuFor === anchor; closeMenu(); if (again) return; // second click on the same button closes it
  const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = items.map((it, i) => it === '-' ? '<div class="msep"></div>' :
    `<button class="mi${it.danger ? ' danger' : ''}${it.cur ? ' cur' : ''}" data-i="${i}">${it.icon ? `<span class="ms">${it.icon}</span>` : ''}${esc(it.label)}${it.kbd ? `<kbd>${it.kbd}</kbd>` : ''}</button>`).join('');
  document.body.appendChild(m); menuFor = anchor;
  const r = anchor.getBoundingClientRect();
  if (anchor.classList.contains('dropb')) { anchor.classList.add('open'); m.classList.add('dropm'); m.style.width = r.width + 'px'; }
  let x = align === 'right' ? r.right - m.offsetWidth : r.left, y = r.bottom + 4;
  const below = innerHeight - 8 - y, above = r.top - 12; // opens where it fits; a long list scrolls inside
  if (m.offsetHeight > below) { const up = above > below; m.style.maxHeight = Math.max(80, up ? above : below) + 'px'; if (up) y = r.top - m.offsetHeight - 4; }
  m.style.left = Math.max(8, x) + 'px'; m.style.top = y + 'px';
  m.onclick = e => { const b = e.target.closest('.mi'); if (!b) return; const it = items[+b.dataset.i]; closeMenu(); it.do?.(); };
  menuEl = m; setTimeout(() => addEventListener('mousedown', outside), 0);
}
function outside(e) { if (menuEl && !menuEl.contains(e.target) && !menuFor?.contains(e.target)) closeMenu(); }
function closeMenu() { menuEl?.remove(); menuFor?.classList.remove('open'); menuEl = menuFor = null; removeEventListener('mousedown', outside); }

// Live map controls, the same on every map (stage: Open Street Map | Google Map · search · Map | Satellite · fit · zoom).
// Demo note: both providers draw OSM / Esri tiles here; the real app uses its Google key for Google Map.
function mapKit(m, host, o = {}) {
  const URL_ = { map: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', sat: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}' };
  const st = { prov: 'osm', lay: 'map', tl: null, q: false };
  const k = document.createElement('div'); k.className = 'mk' + (o.compact ? ' compact' : ''); host.appendChild(k);
  ['click', 'dblclick', 'mousedown', 'wheel'].forEach(ev => k.addEventListener(ev, e => { if (e.target !== k) e.stopPropagation(); }));
  const tiles = () => { st.tl?.remove(); st.tl = L.tileLayer(URL_[st.lay], { maxZoom: 19, attribution: st.lay === 'sat' ? '© Esri' : '© OpenStreetMap' }).addTo(m); st.tl.bringToBack(); };
  const draw = () => {
    k.innerHTML = `<div class="mk-tl"><div class="mk-seg"><button data-p="osm" class="${st.prov === 'osm' ? 'on' : ''}" title="Open Street Map"><span class="ms">public</span><span class="t">Open Street Map</span></button><button data-p="google" class="${st.prov === 'google' ? 'on' : ''}" title="Google Map"><span class="ms g">location_on</span><span class="t">Google Map</span></button></div>
      <div class="mk-srch${st.q ? ' open' : ''}"><button class="mk-b" data-q title="Search address"><span class="ms">search</span></button>${st.q ? '<input placeholder="Search in CH, DE, AT, FR" autocomplete="off">' : ''}</div></div>
      <div class="mk-seg mk-tr"><button data-l="map" class="${st.lay === 'map' ? 'on' : ''}">Map</button><button data-l="sat" class="${st.lay === 'sat' ? 'on' : ''}">Satellite</button></div>
      <div class="mk-br"><button class="mk-b" data-fit title="${o.fitLabel || 'Fit to sites'}"><span class="ms">fit_screen</span></button><div class="mk-z"><button data-zi title="Zoom in"><span class="ms">add</span></button><button data-zo title="Zoom out"><span class="ms">remove</span></button></div></div>`;
    const inp = k.querySelector('input');
    if (inp) { inp.focus(); inp.onkeydown = e => {
      if (e.key === 'Escape') { st.q = false; draw(); }
      if (e.key !== 'Enter' || !inp.value.trim()) return;
      const q = inp.value.trim().toLowerCase(), hit = SITES.find(s => s.ll && (s.name.toLowerCase().includes(q) || (s.loc || '').toLowerCase().includes(q)));
      if (hit) { m.setView(hit.ll, 15); o.onFound?.(hit); } else toast(`Address search for “${inp.value.trim()}” in Switzerland, Germany, Austria and France only`, 'search');
    }; }
  };
  k.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) { st.prov = b.dataset.p; if (st.prov === 'google') toast('Google Map provider (as live; demo shows the same tiles)', 'map'); draw(); }
    else if (b.dataset.l) { st.lay = b.dataset.l; tiles(); draw(); }
    else if ('q' in b.dataset) { st.q = !st.q; draw(); }
    else if ('fit' in b.dataset) o.fit ? o.fit() : null;
    else if ('zi' in b.dataset) m.zoomIn(); else if ('zo' in b.dataset) m.zoomOut();
  };
  m.setMaxBounds(L.latLngBounds(SITE_REGION).pad(0.05)); m.setMinZoom(4); // only CH, DE, AT, FR
  // narrow map: icon-only providers so the two top groups never overlap
  new ResizeObserver(() => k.classList.toggle('compact', !!o.compact || host.clientWidth < 640)).observe(host);
  tiles(); draw();
  return st;
}

// ---------- floor workspace: what the live app's right icon rail opens (checked on stage 22.12.2026), shared by V1 and V2 ----------
const FLOOR_RAIL = [['overview', 'chrome_reader_mode', 'Project Overview'], ['shapes', 'format_shapes', 'Drawing Tool'], ['acts', 'link', 'Link Activity'], ['layers', 'layers', 'Layer Manager'],
  ['filter', 'filter_alt', 'Zone Type'], ['time', 'access_time', 'Time Line'], ['note', 'note_add', 'Floor Note']];
// drawing tool icons as in the live toolbar, one set for V1 and V2
const DICON = (p => ({
  arrow: p('<path d="M2 12h19M17 8l4.5 4-4.5 4"/>'),
  poly: p('<path d="M5 10.4 10.6 5M14.4 4.1l3.8 1M19.4 8l-3 9.6M13.8 18.6 5 13"/><circle cx="3.6" cy="11.8" r="2"/><circle cx="12.4" cy="3.6" r="2"/><circle cx="20.2" cy="5.9" r="2"/><circle cx="15.6" cy="19.8" r="2"/>', 1.5),
  circle: p('<circle cx="12" cy="12" r="9"/>', 2),
  rect: p('<rect x="3.5" y="3.5" width="17" height="17"/>', 2) }))((d, w = 1.75) => `<svg class="dic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}">${d}</svg>`);
// dark tooltip under any element with data-tipb
let tipB;
addEventListener('mouseover', e => { const b = e.target.closest?.('[data-tipb]'); tipB?.remove(); if (!b) return; const q = b.getBoundingClientRect(); tipB = document.createElement('div'); tipB.className = 'tipb'; tipB.textContent = b.dataset.tipb; document.body.append(tipB);
  tipB.style.left = Math.max(8, q.left + q.width / 2 - tipB.offsetWidth / 2) + 'px'; tipB.style.top = q.bottom + 8 + 'px'; });
addEventListener('pointerdown', () => tipB?.remove());
// only ONE icon is highlighted: the last one clicked that is still open, else the open panel, else drawing, else time line.
// Link Activity = the Link activities tab. Drawing bar / linking / time line still on in the background, an active filter and saved notes only get the small dot.
function railMark(on, last, used, panels = ['overview', 'layers', 'filter', 'note', 'acts']) {
  const act = last && on[last] ? last : [...panels, 'shapes', 'time'].find(k => on[k]);
  $$('#rail [data-p]').forEach(b => { const k = b.dataset.p; b.classList.toggle('on', k === act); b.setAttribute('aria-pressed', !!on[k]); b.classList.toggle('flt', !!used[k] || (k !== act && !!on[k] && ['shapes', 'time', 'acts'].includes(k))); });
}
const railHtml = () => FLOOR_RAIL.map(([k, i, t]) => `<button data-p="${k}" title="${t}" aria-label="${t}"><span class="ms">${i}</span><i class="bdg"></i></button>`).join('');

// Time Line = a bottom bar with a slider and Settings (date basis + step). tl = { on, basis, step, at, from, to, open }
const newTl = () => ({ on: false, basis: 'zone', step: 'week', at: TODAY, from: TODAY, to: TODAY, open: false });
const isoD = x => x.toISOString().slice(0, 10), utcD = d => new Date(d + 'T00:00:00Z'), plusD = (d, n) => { const x = utcD(d); x.setUTCDate(x.getUTCDate() + n); return isoD(x); };
function weekOf(d) {
  const x = utcD(d); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); const start = isoD(x);
  const t = utcD(plusD(start, 3)), y = t.getUTCFullYear(), w = 1 + Math.floor((t - Date.UTC(y, 0, 1)) / 6048e5);
  return { start, end: plusD(start, 6), label: `Week ${w}/${y}` };
}
function tlStep(step, d) {
  if (step === 'week') return weekOf(d);
  if (step === 'day') return { start: d, end: d, label: 'Day' };
  const x = utcD(d), y = x.getUTCFullYear(), q = Math.floor(x.getUTCMonth() / 3);
  return { start: isoD(new Date(Date.UTC(y, q * 3, 1))), end: isoD(new Date(Date.UTC(y, q * 3 + 3, 0))), label: `Quarter ${q + 1}/${y}` };
}
const tlPeriod = tl => !tl.on ? null : tl.step === 'custom' ? { start: tl.from, end: tl.to, label: 'Custom' } : tlStep(tl.step, tl.at);
const tlText = p => p.label + ' (' + (p.start === p.end ? fmt(p.start) : fmt(p.start) + ' - ' + fmt(p.end)) + ')';
const tlActive = (z, tl, acts) => { const p = tlPeriod(tl); if (!p) return true; const hit = o => o.start <= p.end && o.end >= p.start; return tl.basis === 'activity' ? acts.some(a => a.zones.includes(z.id) && hit(a)) : hit(z); };
function timeBar(host, tl, zs, changed, o = {}) { // o.sites: Sites screen, only the step can be set (as live)
  host.hidden = !tl.on; if (!tl.on) { host.innerHTML = ''; return; }
  const ds = [...zs.map(z => z.start), ...zs.map(z => z.end), TODAY].sort(), L = [];
  if (tl.step !== 'custom') for (let p = tlStep(tl.step, ds[0]); p.start <= ds[ds.length - 1]; p = tlStep(tl.step, plusD(p.end, 1))) L.push(p);
  // a new step can start before the first or after the last period: move the date onto the slider, so list and slider always agree
  if (L.length && !L.some(p => p.start === tlPeriod(tl).start)) tl.at = (tl.at < L[0].start ? L[0] : L[L.length - 1]).start;
  const cur = tlPeriod(tl); let v = Math.max(0, L.findIndex(p => p.start === cur.start));
  const opt = (list, val) => list.map(([k, t]) => `<option value="${k}"${k === val ? ' selected' : ''}>${t}</option>`).join('');
  host.innerHTML = (tl.step === 'custom'
    ? `<label class="tb-c">From <input type="date" class="inp" data-from value="${tl.from}"></label><label class="tb-c">To <input type="date" class="inp" data-to value="${tl.to}"></label><span class="sp"></span>`
    : `<div class="tb-s"><span class="tb-l"></span><input type="range" min="0" max="${L.length - 1}" value="${v}" aria-label="Time Line"></div><small class="tb-e">${L[L.length - 1].label}</small>`)
    + `<button class="tbtn" data-set aria-expanded="${tl.open}">Settings</button>${tl.open ? `<div class="tb-p"><b>Timeline view</b>${o.sites ? '' : `<label>Dates<select class="inp" data-basis>${opt([['zone', 'Zone date'], ['activity', 'Activity date']], tl.basis)}</select></label>`}
      <label>Step<select class="inp" data-step>${opt([['quarter', 'Quarterly'], ['week', 'Weekly'], ['day', 'Daily'], ['custom', 'Custom']], tl.step)}</select></label></div>` : ''}`;
  const q = s => host.querySelector(s), label = () => { const l = q('.tb-l'); if (!l) return; l.textContent = q('.tb-s').clientWidth < 300 ? L[v].label : tlText(L[v]); const f = L.length > 1 ? v / (L.length - 1) : 0; l.style.left = f * 100 + '%'; l.style.transform = `translateX(${-f * 100}%)`; };
  label();
  if (q('[type=range]')) q('[type=range]').oninput = e => { v = +e.target.value; tl.at = L[v].start; label(); changed(); };
  const redo = () => { timeBar(host, tl, zs, changed, o); changed(); };
  q('[data-set]').onclick = () => { tl.open = !tl.open; timeBar(host, tl, zs, changed, o); };
  q('[data-basis]') && (q('[data-basis]').onchange = e => { tl.basis = e.target.value; changed(); });
  q('[data-step]') && (q('[data-step]').onchange = e => { const p = tlPeriod(tl); tl.step = e.target.value; if (tl.step === 'custom') { tl.from = p.start; tl.to = p.end; } else if (cur.label === 'Custom') tl.at = tl.from; redo(); });
  q('[data-from]') && (q('[data-from]').onchange = e => { if (e.target.value) { tl.from = e.target.value; if (tl.to < tl.from) tl.to = tl.from; redo(); } });
  q('[data-to]') && (q('[data-to]').onchange = e => { if (e.target.value) { tl.to = e.target.value; if (tl.to < tl.from) tl.from = tl.to; redo(); } });
  q('.tb-e') && (q('.tb-e').hidden = host.clientWidth < 640); label();
}

// Zone Type: types with their zones below; ticking shows only what is ticked, nothing ticked = all zones. set = Set of zone ids and 't:Type' keys, or null
function typePanel(host, zs, set, changed) {
  const T = set ? new Set(set) : new Set(), of = t => zs.filter(z => z.type === t), all = [...ZTYPES.map(t => 't:' + t), ...zs.map(z => z.id)];
  const cb = (on, mix) => `<span class="cb${on ? ' on' : mix ? ' mix' : ''}"></span>`;
  const draw = () => { const n = all.filter(k => T.has(k)).length;
    host.innerHTML = `<button class="ty" data-k="*">${cb(n === all.length, n)}<b>Select all</b></button>` + ZTYPES.map(t => { const k = of(t), on = T.has('t:' + t);
      return `<button class="ty" data-k="t:${esc(t)}">${cb(on, k.some(z => T.has(z.id)))}<span>${esc(t)}</span></button>` + k.map(z => `<button class="ty sub" data-k="${z.id}">${cb(T.has(z.id))}<span class="ell">${esc(z.name || 'Untitled zone')}</span></button>`).join(''); }).join(''); };
  host.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    if (k === '*') { const full = all.every(x => T.has(x)); all.forEach(x => full ? T.delete(x) : T.add(x)); }
    else if (k.startsWith('t:')) { const on = !T.has(k); [k, ...of(k.slice(2)).map(z => z.id)].forEach(x => on ? T.add(x) : T.delete(x)); }
    else { T.has(k) ? T.delete(k) : T.add(k); const t = zs.find(z => z.id === k).type; of(t).every(z => T.has(z.id)) ? T.add('t:' + t) : T.delete('t:' + t); }
    draw(); changed(T.size ? new Set(T) : null); };
  draw();
}

// Layer Manager: selected layer + delete, add buttons, one card per layer (rename, opacity, highlight, lock, show/hide, drag to reorder)
// c = { layers, active, hl, count(l), pick(l), highlight(id), live(), done(), add(kind), del(l) }
// drag with mouse, pen or finger. Call on pointerdown. o = { label, icon, move(e), drop(e), end() }; a press without movement stays a normal click
function pointerDrag(e, o) {
  if (e.button) return; const x0 = e.clientX, y0 = e.clientY, id = e.pointerId; let g = null;
  const off = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', no, true); removeEventListener('keydown', key, true);
    if (g) { g.remove(); document.body.classList.remove('dnd'); } };
  const mv = ev => { if (ev.pointerId !== id) return;
    if (!g) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return; getSelection()?.removeAllRanges(); document.body.classList.add('dnd');
      g = document.createElement('div'); g.className = 'dragghost'; g.innerHTML = `<span class="ms s16">${o.icon}</span>${esc(o.label)}`; document.body.appendChild(g); }
    ev.preventDefault(); g.style.left = ev.clientX + 14 + 'px'; g.style.top = ev.clientY + 10 + 'px'; o.move(ev); };
  const up = ev => { if (ev.pointerId !== id) return; const was = !!g; off(); if (!was) return;
    const eat = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 0); // the drop is not a click
    o.drop(ev); o.end?.(); };
  const no = () => { const was = !!g; off(); if (was) o.end?.(); }, key = k => { if (k.key === 'Escape' && g) { k.stopPropagation(); no(); } };
  addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', no, true); addEventListener('keydown', key, true);
}
// zones in drawing order: the layer on top of the list is drawn last, so it lies over the others
const byLayer = (zs, layers) => { const p = id => layers.findIndex(l => l.id === id); return zs.map((z, i) => [z, i]).sort((a, b) => p(b[0].layer) - p(a[0].layer) || a[1] - b[1]).map(x => x[0]); };
function layerPanel(host, c) {
  const act = c.layers.find(l => l.id === c.active) || c.layers[0], ic = l => l.kind === 'image' ? 'image' : 'category';
  host.innerHTML = `<div class="lm-a"><span class="ms s18">${ic(act)}</span><b class="ell">${esc(act.name)}</b><button class="ibtn" data-del title="${act.base ? 'A base layer can’t be deleted' : 'Delete layer'}"${act.base ? ' disabled' : ''}><span class="ms s18">delete</span></button></div>
    <div class="lm-n"><button class="obtn" data-add="shape"><span class="ms s18">add</span>Shape layer</button><button class="obtn" data-add="image"><span class="ms s18">add</span>Image layer</button></div>
    ${c.layers.map(l => `<div class="lm${l.id === act.id ? ' on' : ''}${l.base ? ' base' : ''}" data-l="${l.id}"><span class="ms gr" title="Drag to reorder">drag_indicator</span>
      <div class="lm-b"><div class="lm-t">${l.base ? '<i>BASE</i>' : ''}<b class="ell" title="${esc(l.name)}">${esc(l.name)}</b>${l.base ? '' : '<button data-ren title="Rename layer"><span class="ms s16">edit</span></button>'}<span class="sp"></span><span class="ms s16" title="${l.kind === 'image' ? 'Image layer' : 'Shape layer · ' + pl(c.count(l), 'zone')}">${ic(l)}</span></div>
      <div class="lm-c"><span class="ms s16" title="Transparency / Opacity">opacity</span><input type="range" min="0" max="100" value="${l.opacity}" aria-label="Opacity of ${esc(l.name)}"><small>${l.opacity}%</small>
        <button data-hl class="${c.hl === l.id ? 'on' : ''}" title="Highlight Layer"><span class="ms s16">highlight</span></button><button data-lk class="${l.locked ? 'on' : ''}" title="${l.locked ? 'Unlock' : 'Lock'} layer"${l.base ? ' disabled' : ''}><span class="ms s16">${l.locked ? 'lock' : 'lock_open'}</span></button>
        <button data-vi title="${l.visible ? 'Hide' : 'Show'} layer"><span class="ms s16">${l.visible ? 'visibility' : 'visibility_off'}</span></button></div></div></div>`).join('')}`;
  host.querySelector('[data-del]').onclick = () => c.count(act) ? toast(`Move or delete the ${pl(c.count(act), 'zone')} on “${act.name}” first`, 'info') : c.del(act);
  $$('[data-add]', host).forEach(b => b.onclick = () => c.add(b.dataset.add));
  $$('.lm', host).forEach(r => { const l = c.layers.find(x => x.id === r.dataset.l), on = (s, f) => { const b = r.querySelector(s); if (b) b.onclick = e => { e.stopPropagation(); f(b); }; };
    r.onclick = e => { if (!e.target.closest('input')) c.pick(l); };
    on('[data-hl]', () => c.highlight(c.hl === l.id ? null : l.id)); on('[data-lk]', () => { l.locked = !l.locked; c.done(); }); on('[data-vi]', () => { l.visible = !l.visible; c.done(); });
    on('[data-ren]', () => { const b = r.querySelector('.lm-t b'), i = document.createElement('input'); i.className = 'inp'; i.value = l.name; i.maxLength = 50; b.replaceWith(i); i.focus(); i.select();
      let end = false; const fin = ok => { if (end) return; end = true; const v = i.value.trim(); if (ok && v) l.name = v; c.done(); };
      i.onclick = e => e.stopPropagation(); i.onblur = () => fin(true); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); }; });
    const g = r.querySelector('[type=range]'); g.oninput = () => { l.opacity = +g.value; r.querySelector('small').textContent = g.value + '%'; c.live(); }; g.onchange = () => c.done();
    r.onpointerdown = e => { const grip = e.target.closest('.gr'); if (e.target.closest('button,input') || (e.pointerType === 'touch' && !grip)) return; let to = null; // to = [layer, below it?]
      const clear = () => $$('.lm', host).forEach(x => x.classList.remove('mv', 'ta', 'tb'));
      pointerDrag(e, { label: l.name, icon: ic(l),
        move: ev => { clear(); r.classList.add('mv'); const sc = host.scrollHeight > host.clientHeight ? host : host.parentElement, b = sc.getBoundingClientRect(); if (ev.clientY < b.top + 24) sc.scrollTop -= 10; else if (ev.clientY > b.bottom - 24) sc.scrollTop += 10;
          const o = $$('.lm', host).map(x => [x, x.getBoundingClientRect()]).reduce((m, x) => { const d = Math.abs(ev.clientY - (x[1].top + x[1].bottom) / 2); return !m || d < m[0] ? [d, ...x] : m; }, null), h = host.getBoundingClientRect();
          to = null; if (ev.clientX < h.left - 40 || ev.clientX > h.right + 40 || o[1] === r) return; const below = ev.clientY > (o[2].top + o[2].bottom) / 2; to = [c.layers.find(x => x.id === o[1].dataset.l), below]; o[1].classList.add(below ? 'tb' : 'ta'); },
        drop: () => { if (!to) return; const a = c.layers, was = a.map(x => x.id).join(); a.splice(a.indexOf(l), 1); a.splice(a.indexOf(to[0]) + (to[1] ? 1 : 0), 0, l); if (a.map(x => x.id).join() !== was) c.done(); },
        end: clear }); }; });
}

// Floor Note: "+ Add note" opens a card with title, text (250), photos, Save. notes = [{ title, text, photos }]
let noteDraft = null;
function notePanel(host, notes, changed) {
  const card = (n, k) => `<div class="nt" data-n="${k}"><div class="nt-h"><input class="inp" data-t maxlength="50" placeholder="Title" value="${esc(n.title)}"><button class="ibtn" data-x title="Delete note"><span class="ms s18">delete</span></button></div>
    <textarea class="inp" data-b maxlength="250" placeholder="Write here...">${esc(n.text)}</textarea><small>${n.text.length} / 250</small>${n.photos.length ? `<div class="nt-p">${n.photos.map(p => `<i style="background-image:url(${p})"></i>`).join('')}</div>` : ''}
    <div class="nt-f"><button class="tbtn" data-ph><span class="ms s18">add_a_photo</span>Add photos</button><span class="sp"></span><button class="tbtn" data-s disabled>Save</button></div></div>`;
  host.innerHTML = `<button class="tbtn nt-a"><span class="ms s18">add</span>Add note</button>${noteDraft ? card(noteDraft, 'new') : ''}${notes.map((n, i) => card(n, i)).join('')}`;
  host.querySelector('.nt-a').onclick = () => { noteDraft ??= { title: '', text: '', photos: [] }; notePanel(host, notes, changed); host.querySelector('[data-t]').focus(); };
  $$('.nt', host).forEach(c => { const isNew = c.dataset.n === 'new', src = isNew ? noteDraft : notes[+c.dataset.n], q = s => c.querySelector(s), v = structuredClone(src);
    const chk = () => { if (isNew) Object.assign(noteDraft, v); q('[data-s]').disabled = !(v.title.trim() || v.text.trim()) || (!isNew && JSON.stringify(v) === JSON.stringify(src)); };
    q('[data-t]').oninput = e => { v.title = e.target.value; chk(); }; q('[data-b]').oninput = e => { v.text = e.target.value; q('small').textContent = v.text.length + ' / 250'; chk(); };
    q('[data-ph]').onclick = () => { v.photos.push(`assets/zone/photo${1 + v.photos.length % 2}.jpg`); let b = q('.nt-p'); if (!b) { b = document.createElement('div'); b.className = 'nt-p'; q('.nt-f').before(b); } b.insertAdjacentHTML('beforeend', `<i style="background-image:url(${v.photos[v.photos.length - 1]})"></i>`); chk(); };
    q('[data-x]').onclick = () => { if (isNew) { noteDraft = null; return notePanel(host, notes, changed); } changed(notes.filter(n => n !== src), 'Note deleted'); };
    q('[data-s]').onclick = () => { if (isNew) { noteDraft = null; changed([v, ...notes], 'Note added'); } else changed(notes.map(n => n === src ? v : n), 'Note saved'); };
    chk(); });
}

// sliders: tell the CSS how far each one is filled (when added to the page and while it moves)
const fillRange = i => i.style.setProperty('--p', ((i.value - (i.min || 0)) / ((i.max || 100) - (i.min || 0) || 1)) * 100 + '%');
addEventListener('input', e => { if (e.target.type === 'range') fillRange(e.target); }, true);
document.querySelectorAll('input[type=range]').forEach(fillRange);
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches('input[type=range]')) fillRange(n); n.querySelectorAll('input[type=range]').forEach(fillRange); } }))).observe(document.documentElement, { childList: true, subtree: true });
