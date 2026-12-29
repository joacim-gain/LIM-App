/* Link activity drawer = live: zone header · Details | Link activity · toolbar · list + timeline · Reset / Save.
   One drawer for both floor workspaces, so V1 and V2 link activities in exactly the same way. */
const lkDays = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
// tabs shared by the Details panel and the Link activity panel (live: Baustelle | Verknüpfung Aktivität n)
// one width for the right panel, whatever tab or tool is open; only dragging its edge changes it (double-click: back to 360)
const panelW = { key: 'lim-panel-w', now: 0, apply() { this.now = Math.max(296, Math.min(innerWidth - 420, +localStorage.getItem(this.key) || 360)); document.documentElement.style.setProperty('--pw', this.now + 'px'); },
  set(w) { w ? localStorage.setItem(this.key, Math.round(w)) : localStorage.removeItem(this.key); this.apply(); },
  handle(h, done) { h.onpointerdown = e => { e.preventDefault(); const p = h.classList.contains('ins-rz') ? h.nextElementSibling : h.parentElement, x0 = e.clientX, w0 = p.offsetWidth; h.setPointerCapture(e.pointerId); h.classList.add('on'); document.body.classList.add('rzing');
      h.onpointermove = ev => { this.set(Math.max(296, Math.min(innerWidth - 420, w0 + x0 - ev.clientX))); };
      h.onpointerup = h.onpointercancel = () => { h.onpointermove = h.onpointerup = h.onpointercancel = null; h.classList.remove('on'); document.body.classList.remove('rzing'); done(); }; };
    h.ondblclick = () => { this.set(0); done(); }; } };
panelW.apply(); addEventListener('resize', () => panelW.apply());
// Discard / Save: sticky at the bottom of the panel, same look as Reset / Save in Link activity. The top bar only says Saved or Unsaved.
const saveFoot = '<button class="rs" id="discard">Discard</button><button class="sv" id="save">Save</button>';
const saveNote = dirty => dirty ? '<button class="unsaved" id="unsaved" title="Show Discard and Save"><i></i><span>Unsaved</span></button>' : '<span class="saved"><span class="ms">check_circle</span>Saved</span>';
const zdTabs = (z, on, n) => `<button class="${on === 'details' ? 'on' : ''}" data-zt="props">Details</button><button class="${on === 'link' ? 'on' : ''}" data-zt="acts">Link activity${z ? `<span class="bdg">${n}</span>` : ''}</button>`;
// one activity: [header, body]
function actHtml(a, z, c) {
  const par = c.acts.find(x => x.id === a.parent), sec = c.sec;
  return [`<button class="ibtn" id="aBack" title="Back to the activity list"><span class="ms s18">arrow_back</span></button><span class="t"><b class="ell">${esc(a.name)}</b><small>Activity · ${a.status}</small></span>`,
    sec('aLink', 'Linked zones', `<div class="chiprow">${a.zones.map(id => { const q = c.zone(id); return q ? `<span class="zchip"><span class="no" style="background:${q.color}">${q.no}</span>${esc(q.name)}<button data-unlink="${id}" title="Unlink"><span class="ms">close</span></button></span>` : ''; }).join('') || '<span class="muted">Not linked to a zone on this floor</span>'}</div>
        ${z ? `<button class="obtn" id="aToggle"><span class="ms s18">${a.zones.includes(z.id) ? 'link_off' : 'link'}</span>${a.zones.includes(z.id) ? 'Unlink from' : 'Link to'} “${esc(z.name)}”</button>` : ''}
        <div class="infol"><span class="ms">drag_indicator</span>Tip: drag the activity from the list onto any zone.</div>`, a.zones.length)
      + sec('aInfo', 'Task info', `<dl class="kv"><dt>Start</dt><dd>${fmt(a.start)}</dd><dt>End</dt><dd>${fmt(a.end)}</dd><dt>Duration</dt><dd>${lkDays(a.start, a.end) + 1} days</dd><dt>Progress</dt><dd>${a.progress}%</dd><dt>Status</dt><dd>${a.status}</dd>
        <dt>Organisation</dt><dd>${esc(a.org || '—')}</dd><dt>Discipline</dt><dd>${esc(a.discipline || '—')}</dd>${par ? `<dt>Parent</dt><dd>${esc(par.name)}</dd>` : ''}</dl>`)
      + sec('aLoc', 'Location', `<dl class="kv"><dt>Site</dt><dd>${esc(c.site.name)}</dd><dt>Building</dt><dd>${esc(c.bld?.name || '')}</dd><dt>Floor</dt><dd>${esc(c.floor.name)}</dd></dl>`)
      + `<div style="padding:12px"><button class="tbtn"><span class="ms s18">open_in_new</span>Jump to activity in Planning</button></div>`];
}
/* c = { S (sel, actSel, filters), acts(), zone(id), place() → { site, floor }, dirty(), save(), discard(), undo(), change(fn), can(), tab('props' | 'acts'), pick(activity id),
         shape: selector of a zone on the plan, drop: selector of drop targets, key: dataset key with the zone id } */
function linkDrawer(c) {
const S = c.S, zone = c.zone, days = lkDays, addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
let acts = [], SITE, FLOOR; const load = () => { acts = c.acts(); ({ site: SITE, floor: FLOOR } = c.place()); };
document.addEventListener('click', e => { const t = e.target.closest('[data-zt]'); if (t && !t.classList.contains('on')) c.tab(t.dataset.zt); });
const ORIGIN = '2026-01-01', END = '2029-06-30';
const PX = { year: .5, quarter: 1.6, month: 14, week: 30 };
const SCALES = [['year', 'Yearly'], ['quarter', 'Quarterly'], ['month', 'Monthly'], ['week', 'Weekly'], ['project', 'Project duration']];
const LCOLS = [['discipline', 'Discipline'], ['org', 'Company'], ['zones', 'Zones']];
const pxd = () => S.scale === 'project' ? Math.max(.2, (($('#dkb')?.clientWidth || 600) - lw() - 8) / days(ORIGIN, END)) : PX[S.scale];
const xOf = d => days(ORIGIN, d) * pxd();
const lw = () => 280 + S.cols.size * 96;
const toggleLink = (aid, zid) => { const a = acts.find(x => x.id === aid); c.change(() => { a.zones = a.zones.includes(zid) ? a.zones.filter(x => x !== zid) : [...a.zones, zid]; }); };
const DEF = 'lim-link-default', LEG = [['In progress', '#6E9FE8'], ['Completed', '#81C784'], ['Not started', '#BEBEC2'], ['Today', '#D82034']];
try { const d = JSON.parse(localStorage.getItem(DEF)); if (d) Object.assign(S, d, { cols: new Set(d.cols) }); } catch (_) {}
/* Ribbon, as agreed for the LIM Site activity panel. It only folds as much as the width needs, and opens again in the reverse order:
   File → Fit timeline → Column → Group → Sort → Time, one by one, into Others. Labels always stay (regular ribbon, not the compact one) */
const FOLD = ['file', 'fit', 'column', 'group', 'sort', 'time'];
const G = k => $(`#dktb [data-g="${k}"]`), under = id => $('#' + id).closest('.g').hidden ? $('#tbMore') : $('#' + id);
function fitRib() {
  const r = $('#dktb'); if (!r.offsetWidth || !r.children.length) return;
  $$('#dktb .g').forEach(g => { g.hidden = false; });
  for (const k of FOLD) { if (r.scrollWidth <= r.clientWidth) break; G(k).hidden = true; }
}
new ResizeObserver(fitRib).observe($('#dktb'));
function dock() {
  load(); const z = zone(S.sel), dirty = c.dirty();
  $('#dkh').innerHTML = z ? `<span class="no" style="width:22px;height:22px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:11px;font-weight:700;background:${z.color}">${z.no}</span><h2 class="ell" style="margin-left:6px">${esc(z.name || 'Untitled zone')}</h2>
      <button class="ibtn" data-close title="Close"><span class="ms s18">close</span></button>`
    : `<h2>Link activity</h2><button class="ibtn" data-close title="Close"><span class="ms s18">close</span></button>`;
  $('#dktabs').hidden = !z; $('#dktabs').innerHTML = z ? zdTabs(z, 'link', acts.filter(a => a.zones.includes(z.id)).length) : '';
  const nf = (S.aflt.within ? 1 : 0) + (S.aflt.notlinked ? 1 : 0) + (S.aq ? 1 : 0);
  const B = (g, id, ic, lb, o = {}) => `<div class="g" data-g="${g}"><i class="dv"></i><button id="${id}"${o.on ? ' class="on"' : ''}${o.dis ? ' disabled' : ''} title="${o.tip || lb}" aria-label="${o.tip || lb}"><span class="ms">${ic}</span><span class="lb">${lb}${o.dd ? '<span class="ms">arrow_drop_down</span>' : ''}</span>${o.cnt ? `<i class="cnt">${o.cnt}</i>` : ''}</button></div>`;
  $('#dktb').innerHTML = B('find', 'tbS', 'search', 'Search', { on: S.srch || nf, cnt: nf || '' }) + B('time', 'tbScale', 'date_range', SCALES.find(x => x[0] === S.scale)[1], { dd: 1, tip: 'Time period' })
    + B('sort', 'tbSort', 'sort', 'Sort by', { dd: 1, on: S.sortBy !== 'tree' }) + B('group', 'tbGroup', 'group_work', 'Group', { dd: 1, on: S.group !== 'none' }) + B('column', 'tbCol', 'view_week', 'Column', { dd: 1, on: S.cols.size }) + B('view', 'tbView', 'visibility', 'View', { dd: 1 })
    + B('fit', 'tbFit', 'aspect_ratio', 'Fit timeline', { dis: !z, tip: z ? 'Fit timeline: show the zone dates' : 'Select a zone first' }) + B('file', 'tbFile', 'import_export', 'File', { dd: 1 }) + B('others', 'tbMore', 'more_horiz', 'Others', { dd: 1 });
  fitRib();
  $('#dkf').innerHTML = `<button class="rs" id="dkReset"${dirty ? '' : ' disabled'}>Reset</button><button class="sv" id="dkSave"${dirty ? '' : ' disabled'}>Save</button>`;
  $('#dkReset').onclick = () => c.discard(); $('#dkSave').onclick = () => c.save();
  $('#tbS').onclick = () => { S.srch = !S.srch; dock(); if (S.srch) setTimeout(() => $('#aq')?.focus(), 0); };
  const radio = (cur, list, set) => list.map(([k, t]) => ({ label: t, icon: cur === k ? 'check' : '', do: () => { set(k); dock(); scrollToday(); } }));
  $('#tbScale').onclick = () => openMenu(under('tbScale'), radio(S.scale, SCALES, k => S.scale = k));
  $('#tbSort').onclick = () => openMenu(under('tbSort'), radio(S.sortBy, [['tree', 'Planning order'], ['name', 'Name A–Z'], ['start', 'Start date'], ['end', 'End date']], k => S.sortBy = k));
  $('#tbGroup').onclick = () => openMenu(under('tbGroup'), radio(S.group, [['none', 'No group (activity tree)'], ['discipline', 'Discipline'], ['org', 'Company'], ['status', 'Status']], k => S.group = k));
  $('#tbCol').onclick = () => openMenu(under('tbCol'), LCOLS.map(([k, t]) => ({ label: t, icon: S.cols.has(k) ? 'check_box' : 'check_box_outline_blank', do: () => { S.cols.has(k) ? S.cols.delete(k) : S.cols.add(k); dock(); } })));
  $('#tbView').onclick = () => openMenu(under('tbView'), radio(S.view, [['both', 'List and timeline'], ['list', 'List only']], k => S.view = k));
  $('#tbFit').onclick = () => { if (!z) return; const W = $('#dkb').clientWidth - lw() - 24, d = days(z.start, z.end) + 1, best = SCALES.map(x => x[0]).filter(k => PX[k]).sort((a, b) => PX[b] - PX[a]).find(k => d * PX[k] <= W) || 'year'; S.scale = best; dock(); scrollToday(); };
  $('#tbFile').onclick = () => openMenu(under('tbFile'), [{ label: 'Export Excel', icon: 'table_view', do: () => toast('Excel export downloads (as live)', 'file_download') }, { label: 'Export PDF', icon: 'picture_as_pdf', do: () => toast('PDF export downloads (as live)', 'file_download') }]);
  // Others: first the tools that moved off the ribbon, in ribbon order
  $('#tbMore').onclick = e => { const T = { time: ['date_range', 'Time period: ' + SCALES.find(x => x[0] === S.scale)[1], 'tbScale'], sort: ['sort', 'Sort by', 'tbSort'], group: ['group_work', 'Group', 'tbGroup'], column: ['view_week', 'Column', 'tbCol'], fit: ['aspect_ratio', 'Fit timeline', 'tbFit'], file: ['import_export', 'File', 'tbFile'] };
    const moved = Object.keys(T).filter(k => G(k).hidden).map(k => ({ label: T[k][1], icon: T[k][0], do: () => k === 'fit' && !z ? toast('Select a zone first', 'info') : $('#' + T[k][2]).click() }));
    openMenu(e.currentTarget, [...moved, ...(moved.length ? ['-'] : []),
    { label: 'Only within zone dates', icon: S.aflt.within ? 'check_box' : 'check_box_outline_blank', do: () => { if (!z) return toast('Select a zone first', 'info'); S.aflt.within = !S.aflt.within; dock(); } },
    { label: 'Only not linked to any zone', icon: S.aflt.notlinked ? 'check_box' : 'check_box_outline_blank', do: () => { S.aflt.notlinked = !S.aflt.notlinked; dock(); } }, '-',
    { label: 'Set as default', icon: 'lock_outline', do: () => { localStorage.setItem(DEF, JSON.stringify({ scale: S.scale, sortBy: S.sortBy, group: S.group, view: S.view, cols: [...S.cols] })); toast('This view opens by default now', 'lock_outline'); } },
    { label: 'Refresh', icon: 'sync', do: () => toast('Activities refreshed from Planning', 'sync') }, { label: 'Last updated on: ' + fmt(TODAY), icon: 'info' }, '-',
    { label: 'Legends', icon: 'legend_toggle', do: () => { openMenu($('#tbMore'), LEG.map(([l]) => ({ label: l, icon: 'square' })), 'right'); $$('.menu .mi .ms').forEach((m, i) => m.style.color = LEG[i][1]); } }], 'right'); };
  gantt();
}
function gantt() {
  load();
  const z = zone(S.sel), q = S.aq.trim().toLowerCase(), list = S.view === 'list', W = list ? 0 : xOf(END), L = lw();
  const kids = id => acts.filter(a => a.parent === id);
  const pass = a => (!q || a.name.toLowerCase().includes(q)) && (!S.aflt.notlinked || !a.zones.length) && (!S.aflt.within || !z || (a.start <= z.end && a.end >= z.start));
  const passT = a => pass(a) || kids(a.id).some(passT);
  const srt = arr => S.sortBy === 'name' ? arr.sort((a, b) => a.name.localeCompare(b.name)) : S.sortBy === 'start' ? arr.sort((a, b) => a.start.localeCompare(b.start)) : S.sortBy === 'end' ? arr.sort((a, b) => a.end.localeCompare(b.end)) : arr;
  const xc = a => [...S.cols].map(k => `<span class="xc" title="${esc(k === 'zones' ? a.zones.map(id => zone(id)?.name).join(', ') : a[k] || '')}">${k === 'zones' ? (a.zones.map(id => zone(id)?.no).filter(Boolean).join(', ') || '—') : esc(a[k] || '—')}</span>`).join('');
  const row = (a, depth, tree) => {
    const on = z && a.zones.includes(z.id), oth = a.zones.filter(x => !z || x !== z.id), hasK = tree && kids(a.id).length, cl = S.closed.has(a.id);
    const st = a.status === 'Completed' ? 'st-done' : a.status === 'Not Started' ? 'st-ns' : 'st-ip', out = z && (a.end < z.start || a.start > z.end);
    return `<div class="gr${on ? ' on' : ''}${S.actSel === a.id ? ' sel' : ''}" data-a="${a.id}" title="${c.can() ? 'Drag onto any zone on the plan to link' : ''}">
      <div class="lcol" style="width:${L}px"><span class="cbc">${z ? `<span class="cb${on ? ' on' : ''}" data-cb></span>` : ''}</span>
        <span class="nm${hasK ? ' par' : ''}"><span style="width:${depth * 16}px;flex:none"></span><span class="tw${cl ? ' closed' : ''}" ${hasK ? 'data-tw' : ''}>${hasK ? '<span class="ms">expand_more</span>' : ''}</span><b class="ell" style="font-weight:400" title="${esc(a.name)}">${esc(a.name)}</b>
        ${oth.length && !S.cols.has('zones') ? `<span class="oz" title="Also linked to ${oth.map(id => zone(id)?.name).join(', ')}"><span class="ms">link</span>${oth.map(id => zone(id)?.no).join(', ')}</span>` : ''}</span>${xc(a)}</div>
      ${list ? '' : `<div class="tr" style="width:${W}px"><div class="bar ${st}${out ? ' out' : ''}" style="left:${xOf(a.start)}px;width:${Math.max(4, xOf(a.end) - xOf(a.start))}px" title="${esc(a.name)} · ${fmt(a.start)} – ${fmt(a.end)} · ${a.progress}%"><i style="width:${a.progress}%"></i><span>${a.progress}%</span></div></div>`}</div>`;
  };
  const treeRows = (parent, depth) => srt(acts.filter(a => a.parent === parent && passT(a))).map(a => row(a, depth, true) + (S.closed.has(a.id) ? '' : treeRows(a.id, depth + 1))).join('');
  const secH = (id, t, n) => `<div class="gsec${S.closed.has(id) ? ' closed' : ''}" data-sec="${id}"><div class="lcol" style="width:${L}px"><span class="ms">expand_more</span>${t}<span class="n">${n}</span></div>${list ? '' : `<div style="width:${W}px"></div>`}</div>`;
  let body = '';
  const lk = z ? srt(acts.filter(a => a.zones.includes(z.id) && pass(a))) : [];
  if (z) body += secH('s-linked', 'Linked to this zone', lk.length) + (S.closed.has('s-linked') ? '' : lk.map(a => row(a, 0, false)).join(''));
  const other = acts.filter(a => pass(a) && (!z || !a.zones.includes(z.id)));
  if (S.group === 'none') body += secH('s-all', z ? 'Other activities' : 'All activities', other.length) + (S.closed.has('s-all') ? '' : treeRows(null, 0));
  else { const key = S.group; const groups = [...new Set(acts.filter(pass).map(a => a[key] || '—'))].sort();
    body += groups.map(g => { const r = srt(acts.filter(a => pass(a) && (a[key] || '—') === g)); return secH('g-' + g, esc(g), r.length) + (S.closed.has('g-' + g) ? '' : r.map(a => row(a, 0, false)).join('')); }).join(''); }
  // timeline header: top = month (or year), bottom = days (or months)
  let top = '', bot = '';
  if (!list) {
    const fine = pxd() >= 8, mid = pxd() >= 1.2;
    let d = new Date(ORIGIN + 'T00:00:00Z');
    while (d.toISOString().slice(0, 10) < END) {
      const s0 = d.toISOString().slice(0, 10), n = new Date(d); n.setUTCMonth(n.getUTCMonth() + 1); const e0 = n.toISOString().slice(0, 10), x0 = xOf(s0), w0 = xOf(e0) - x0;
      if (fine) { top += `<div class="m" style="left:${x0}px;width:${w0}px">${d.toLocaleString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</div>`;
        for (let k = 0, dd = new Date(d); dd < n; k++, dd.setUTCDate(dd.getUTCDate() + 1)) bot += `<div class="d" style="left:${x0 + k * pxd()}px;width:${pxd()}px">${dd.getUTCDate()}</div>`; }
      else { if (d.getUTCMonth() === 0 || s0 === ORIGIN) { const ny = new Date(Date.UTC(d.getUTCFullYear() + 1, 0, 1)).toISOString().slice(0, 10); top += `<div class="m" style="left:${x0}px;width:${xOf(ny < END ? ny : END) - x0}px">${d.getUTCFullYear()}</div>`; }
        bot += `<div class="d" style="left:${x0}px;width:${w0}px">${mid ? d.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) : d.toLocaleString('en', { month: 'narrow', timeZone: 'UTC' })}</div>`; }
      d = n; }
  }
  const vis = [...lk, ...other].filter(Boolean), nOn = z ? vis.filter(a => a.zones.includes(z.id)).length : 0;
  const hcb = z ? `<span class="cb${nOn && nOn === vis.length ? ' on' : nOn ? ' mix' : ''}" data-all title="Link / unlink all shown"></span>` : '';
  $('#dkb').innerHTML = `<div class="gt" style="width:${L + W}px"><div class="g-head"><div class="lcol" style="width:${L}px"><span class="cbc">${hcb}</span>Activity${[...S.cols].map(k => `<span class="xc">${LCOLS.find(c => c[0] === k)[1]}</span>`).join('')}</div>${list ? '' : `<div class="tl-h" style="width:${W}px">${top}${bot}</div>`}</div>
    ${body || '<div class="dk-empty">No activity matches.</div>'}
    ${!list && z ? `<div class="zband" style="left:${L + xOf(z.start)}px;width:${xOf(addDays(z.end, 1)) - xOf(z.start)}px"></div>` : ''}${list ? '' : `<div class="today" style="left:${L + xOf(TODAY)}px" title="Today"></div>`}</div>`;
  const sk = (S.sel || '') + S.scale + S.view + S.pane; if (S._sk !== sk) { S._sk = sk; requestAnimationFrame(scrollToday); }
  if (S.srch) { const p = document.createElement('div'); p.className = 'zd-srch'; p.innerHTML = `<span class="ms s18" style="color:var(--t3)">search</span><span class="chip">${esc(SITE.name)}<span class="ms">close</span></span><span class="chip">${esc(FLOOR.name)}<span class="ms">close</span></span>
      <input id="aq" placeholder="Search in the visible activities" value="${esc(S.aq)}"><button class="ibtn" id="aqx" title="Clear"><span class="ms s18">close</span></button>`;
    $('#dkb').appendChild(p); $('#aq').oninput = e => { S.aq = e.target.value; const c = e.target.selectionStart; gantt(); const i = $('#aq'); i.focus(); i.setSelectionRange(c, c); };
    $('#aqx').onclick = () => { S.aq = ''; S.srch = false; dock(); }; }
}
function scrollToday() { const b = $('#dkb'); if (b && S.view !== 'list') b.scrollLeft = Math.max(0, xOf(zone(S.sel)?.start || TODAY) - 40); }
$('#dkb').addEventListener('click', e => {
  if (e.target.closest('[data-all]')) { const z = zone(S.sel); if (!z) return; if (!c.can()) c.tab('acts'); const vis = $$('#dkb .gr').map(r => acts.find(a => a.id === +r.dataset.a)); const all = vis.every(a => a.zones.includes(z.id));
    return c.change(() => vis.forEach(a => { a.zones = all ? a.zones.filter(x => x !== z.id) : [...new Set([...a.zones, z.id])]; })); }
  const sh = e.target.closest('.gsec'); if (sh) { const id = sh.dataset.sec; S.closed.has(id) ? S.closed.delete(id) : S.closed.add(id); return gantt(); }
  const r = e.target.closest('[data-a]'); if (!r) return; const id = +r.dataset.a;
  if (e.target.closest('[data-tw]')) { S.closed.has(id) ? S.closed.delete(id) : S.closed.add(id); return gantt(); }
  if (e.target.closest('[data-cb]')) { if (!c.can()) { c.tab('acts'); toast('Switched to Link activities', 'link'); } return toggleLink(id, S.sel); }
  c.pick(id);
});
$('#dkb').addEventListener('mouseover', e => { const r = e.target.closest('[data-a]'); const a = r && acts.find(x => x.id === +r.dataset.a);
  $$(c.shape).forEach(g => g.classList.toggle('hl', !!a && a.zones.includes(g.dataset[c.key]) && g.dataset[c.key] !== S.sel)); });
$('#dkb').addEventListener('mouseleave', () => $$(c.shape + '.hl').forEach(g => g.classList.remove('hl')));
// drag an activity onto a zone (canvas or zone list) to link
$('#dkb').addEventListener('pointerdown', e => { const r = e.target.closest('[data-a]'); if (!r || !c.can() || e.target.closest('[data-cb],[data-tw],input,button')) return;
  load(); const id = +r.dataset.a, a0 = acts.find(x => x.id === id), at = ev => document.elementFromPoint(ev.clientX, ev.clientY)?.closest(c.drop), clear = () => $$('.drop').forEach(x => x.classList.remove('drop'));
  pointerDrag(e, { label: a0.name, icon: 'link', end: clear,
    move: ev => { const g = at(ev); clear(); if (g) $$(c.drop).filter(x => x.dataset[c.key] === g.dataset[c.key]).forEach(x => x.classList.add('drop')); },
    drop: ev => { const g = at(ev); if (!g) return; load(); const z = zone(g.dataset[c.key]), a = acts.find(x => x.id === id); if (!z || !a) return;
      if (a.zones.includes(z.id)) return toast(`Already linked to ${z.name}`, 'info');
      c.change(() => { a.zones = [...a.zones, z.id]; }); toast(`“${a.name}” linked to ${z.name}`, 'link', ['Undo', c.undo]); } }); });
return { dock, gantt };
}
const linkState = () => ({ actSel: null, aq: '', aflt: { within: false, notlinked: false }, group: 'none', scale: 'month', sortBy: 'tree', cols: new Set(), view: 'both', srch: false, closed: new Set(), secClosed: new Set(['aLoc']) });
// Photos & documents of a zone: thumbnails, documents, add and remove; the same in both floors
const zoneFiles = (z, edit) => { const L = z.files.map((f, i) => [f, i]);
  return `<div class="thumbs">${L.filter(([f]) => f.t === 'image').map(([f, i]) => `<div class="th" title="${esc(f.n)}" style="${f.src ? `background-image:url(${f.src})` : ''}">${f.src ? '' : esc(f.n.slice(0, 14))}${edit ? `<button class="x" data-rmf="${i}" title="Remove"><span class="ms">close</span></button>` : ''}</div>`).join('')}</div>
    ${L.filter(([f]) => f.t !== 'image').map(([f, i]) => `<div class="file"><span class="ms">picture_as_pdf</span><span class="n ell">${esc(f.n)}</span>${edit ? `<button class="del" data-rmf="${i}" title="Remove"><span class="ms s18">delete</span></button>` : ''}</div>`).join('')}
    ${edit ? '<div class="g2"><button class="addl" data-addf="image"><span class="ms">add_a_photo</span>Add photos</button><button class="addl" data-addf="pdf"><span class="ms">attach_file</span>Add documents</button></div>' : (L.length ? '' : '<span class="muted">No files</span>')}`; };
// change(fn): fn gets the list of files and changes it
function bindFiles(root, change) {
  root.querySelectorAll('[data-rmf]').forEach(b => b.onclick = () => change(F => { F.splice(+b.dataset.rmf, 1); }));
  root.querySelectorAll('[data-addf]').forEach(b => b.onclick = () => change(F => { const img = b.dataset.addf === 'image'; let n = F.length + 1; const nm = () => img ? `photo-${n}.jpg` : `document-${n}.pdf`; while (F.some(f => f.n === nm())) n++;
    F.push(img ? { n: nm(), t: 'image', src: `assets/zone/photo${1 + n % 2}.jpg` } : { n: nm(), t: 'pdf' }); }));
}
const roTxt = v => `<div class="ro${v ? '' : ' empty'}">${v ? esc(v) : '—'}</div>`;
// zone details, read-only: what you see first in both floors; the top tabs switch to editing and linking. c = { sec, layer name, warn }
function zoneView(z, lk, c) {
  const fl = z.files.length;
  const actRange = lk.length ? [lk.reduce((m, x) => x.start < m ? x.start : m, '9999'), lk.reduce((m, x) => x.end > m ? x.end : m, '0000')] : null;
  return `<div class="sec-b" style="padding-top:14px"><dl class="kv" style="grid-template-columns:96px 1fr;font-size:13px;gap:10px 12px">
          <dt>Dates</dt><dd>${fmt(z.start)} – ${fmt(z.end)}<br><small class="muted">${lkDays(z.start, z.end) + 1} days${z.locked ? ' · locked' : ''}</small></dd>
          <dt>Status</dt><dd>${esc(z.status || '—')}</dd><dt>Organisation</dt><dd>${esc(z.org || '—')}</dd><dt>Layer</dt><dd>${esc(c.layer || '—')}</dd>
          <dt>Activities</dt><dd>${lk.length ? `${pl(lk.length, 'linked activity').replace('activitys', 'activities')}<br><small class="muted">${fmt(actRange[0])} – ${fmt(actRange[1])}</small>` : '<span class="muted">None yet</span>'}</dd></dl>
          ${c.warn || ''}</div>`
        + c.sec('zPerson', 'Responsible person', `<dl class="kv"><dt>Name</dt><dd>${esc(z.person.name || '—')}</dd><dt>Phone</dt><dd>${esc(z.person.phone || '—')}</dd><dt>Email</dt><dd>${esc(z.person.email || '—')}</dd></dl>`, z.person.name || '—')
        + c.sec('zFiles', 'Photos & documents', zoneFiles(z, false), fl || '—')
        + c.sec('zDesc', 'Description', roTxt(z.desc), z.desc ? '' : '—') + c.sec('zNotes', 'Notes', roTxt(z.notes), z.notes ? '' : '—');
}
