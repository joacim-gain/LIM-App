// Shared shell: left nav, top bar, proposal switcher, toast, menu helpers.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pl = (n, w) => `${n} ${n === 1 ? w : w.endsWith('y') && !/[aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's'}`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function shell(page) {
  const nav = [['planning', 'Planning'], ['sites', 'Sites'], ['analysis', 'Analysis'], ['project', 'Project'], ['team', 'Team'], ['admin', 'Administrator'], ['upload', 'File Upload'], ['dms', 'DMS']];
  $('#sidenav').innerHTML = `<div class="sn-logo"><img src="assets/nav/lim-mark.svg" alt="LIM"></div><div class="sn-items">${
    nav.map(([k, t]) => `<a class="sn-item${k === 'sites' ? ' active' : ''}" title="${t}" href="${k === 'sites' ? (page.startsWith('v2') ? 'v2-sites.html' : 'a01-option-1.html') : '#'}"><img src="assets/nav/${k}.svg" alt=""></a>`).join('')}</div>`;
  $('#appbar').innerHTML = `<div class="ab-project">Viewing Project :<button class="ab-pick">Amazon<img src="assets/nav/caret-project.svg" alt=""></button></div>
    <div class="ab-right"><button class="ab-lang">EN<img src="assets/nav/caret-lang.svg" alt=""></button><div class="ab-user"><img src="assets/nav/avatar.png" alt=""></div></div>`;
  // one entry per version: each version is one flow, Sites → Floor
  const pages = [['index.html', 'Overview', ['index.html']], ['a01-option-1.html', 'Version 1', ['a01-option-1.html', 'a02-workspace.html']], ['v2-sites.html', 'Version 2', ['v2-sites.html', 'v2-studio.html']]];
  const step = { 'a01-option-1.html': 'Sites', 'a02-workspace.html': 'Floor', 'v2-sites.html': 'Sites', 'v2-studio.html': 'Floor' }[page];
  const p = document.createElement('div'); p.className = 'prop';
  p.innerHTML = `<span class="tag">Proposal<b></b></span>${pages.map(([h, t, g]) => `<a href="${h}" class="${g.includes(page) ? 'on' : ''}">${t}${g.includes(page) && step ? `<small style="opacity:.75;font-weight:400"> · ${step}</small>` : ''}</a>`).join('')}<button class="x" title="Hide / show"><span class="ms s18">unfold_less</span></button>`;
  p.querySelector('.x').onclick = () => p.classList.toggle('min');
  document.body.appendChild(p);
}

let toastT;
function toast(msg, icon = 'check_circle', action) {
  $('.toast')?.remove(); clearTimeout(toastT);
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span class="ms">${icon}</span>${esc(msg)}${action ? `<button>${action[0]}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { action[1](); t.remove(); };
  document.body.appendChild(t); toastT = setTimeout(() => t.remove(), 3500);
}

let menuEl = null;
function openMenu(anchor, items, align = 'left') {
  closeMenu();
  const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = items.map((it, i) => it === '-' ? '<div class="msep"></div>' :
    `<button class="mi${it.danger ? ' danger' : ''}" data-i="${i}">${it.icon ? `<span class="ms">${it.icon}</span>` : ''}${esc(it.label)}${it.kbd ? `<kbd>${it.kbd}</kbd>` : ''}</button>`).join('');
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  let x = align === 'right' ? r.right - m.offsetWidth : r.left, y = r.bottom + 4;
  if (y + m.offsetHeight > innerHeight - 8) y = r.top - m.offsetHeight - 4;
  m.style.left = Math.max(8, x) + 'px'; m.style.top = y + 'px';
  m.onclick = e => { const b = e.target.closest('.mi'); if (!b) return; const it = items[+b.dataset.i]; closeMenu(); it.do?.(); };
  menuEl = m; setTimeout(() => addEventListener('mousedown', outside), 0);
}
function outside(e) { if (menuEl && !menuEl.contains(e.target)) closeMenu(); }
function closeMenu() { menuEl?.remove(); menuEl = null; removeEventListener('mousedown', outside); }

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

// ---------- floor workspace rail: the same six icons, in the same order, as the live app ----------
const FLOOR_RAIL = [['overview', 'chrome_reader_mode', 'Project overview'], ['shapes', 'format_shapes', 'Drawing tools'], ['layers', 'layers', 'Layer manager'],
  ['filter', 'filter_alt', 'Zone type'], ['time', 'access_time', 'Time line'], ['note', 'note_add', 'Floor note']];
const railHtml = () => FLOOR_RAIL.map(([k, i, t]) => `<button data-p="${k}" title="${t}" aria-label="${t}"><span class="ms">${i}</span><i class="bdg"></i></button>`).join('');
function weekOf(d) {
  const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7);
  const iso = q => q.toISOString().slice(0, 10), e = new Date(x); e.setUTCDate(e.getUTCDate() + 6);
  const t = new Date(x); t.setUTCDate(t.getUTCDate() + 3); const y = t.getUTCFullYear(), w = 1 + Math.floor((t - Date.UTC(y, 0, 1)) / 6048e5);
  return { start: iso(x), end: iso(e), label: `Week ${w}/${y}` };
}
const inWeek = (z, w) => !w || (z.start <= w.end && z.end >= w.start);
// Time line panel: pick a week, zones not active in it fade. week = current value or null, set(week) redraws the page around the panel.
function timePanel(host, zs, week, set, pick) {
  const z0 = weekOf(zs.length ? zs.map(z => z.start).sort()[0] : TODAY).start, z1 = zs.length ? zs.map(z => z.end).sort().pop() : z0;
  const total = Math.max(1, Math.round((new Date(z1) - new Date(z0)) / 6048e5)), at = d => Math.max(0, Math.min(total, Math.floor((new Date(d) - new Date(z0)) / 6048e5)));
  const wkAt = v => { const d = new Date(z0 + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + v * 7); return weekOf(d.toISOString().slice(0, 10)); };
  let v = at(week ? week.start : TODAY);
  host.innerHTML = `<div class="tlp"><label class="tl-sw"><span class="sw"></span><span><b>Show one week only</b><small>Zones not active that week fade on the plan.</small></span></label>
    <div class="tl-w"><b></b><span></span></div><input type="range" min="0" max="${total}" value="${v}" aria-label="Week">
    <div class="tl-e"><small>${wkAt(0).label}</small><button class="tbtn" data-now>This week</button><small>${wkAt(total).label}</small></div></div><div class="tl-h"></div><div class="tl-l"></div>`;
  const q = s => host.querySelector(s);
  const paint = () => { const w = wkAt(v), on = zs.filter(z => inWeek(z, w)); q('.sw').classList.toggle('on', !!week); q('.tl-w b').textContent = w.label; q('.tl-w span').textContent = `${fmt(w.start)} – ${fmt(w.end)}`;
    q('.tl-h').innerHTML = `Active that week <span>${on.length} of ${zs.length}</span>`;
    q('.tl-l').innerHTML = on.map(z => `<button data-tz="${z.id}"><i style="background:${z.color}">${z.no}</i><span><b>${esc(z.name || 'Untitled zone')}</b><small>${fmt(z.start)} – ${fmt(z.end)}</small></span></button>`).join('') || '<div class="muted" style="padding:8px 16px">No zone is active in this week.</div>'; };
  const apply = on => { week = on ? wkAt(v) : null; paint(); set(week); };
  q('input').oninput = e => { v = +e.target.value; apply(true); };
  q('[data-now]').onclick = () => { v = at(TODAY); q('input').value = v; apply(true); };
  q('.tl-sw').onclick = e => { e.preventDefault(); apply(!week); };
  q('.tl-l').onclick = e => { const b = e.target.closest('[data-tz]'); if (b) pick(b.dataset.tz); };
  paint();
}
