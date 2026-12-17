/* LIM · Documents (DMS). Behaviour ported 1:1 from the reference HTML (its renderVals); data from dms-data.js (its data(), unchanged).
   Rendering follows the LIM Figma DMS page + Amlog DS (see dms.css). */
const ALL = buildData();
const S = { folder: 'root', q: '', view: 'list', sel: null, panel: true, editing: null, editVal: '', open: { dc30: true, rz31: true, 'fl-OG1': true }, favs: {}, names: {}, removed: {}, uploads: {}, upCount: 0, newFolders: {}, custom: {}, picked: {}, folderName: '', lang: 'EN' };

/* Structure requested for LIM: no "Imports" wrapper; "Schedule imports" sits at the top level next to the sites. */
ALL.root.folders = ALL.root.folders.map((f) => f.id === 'imports' ? { id: 'schedule', name: 'Schedule imports', meta: 'System folder' } : f);
Object.assign(ALL.schedule, { parent: 'root', crumbs: ['Documents', 'Schedule imports'], path: 'Schedule imports' });
delete ALL.imports;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ts = (d) => { const m = /(\d+)\.(\d+)\.(\d+) (\d+):(\d+)/.exec(d) || []; return Number((m[3] || 0) + (m[2] || '').padStart(2, '0') + (m[1] || '').padStart(2, '0') + (m[4] || '').padStart(2, '0') + (m[5] || '').padStart(2, '0')); };
const splitExt = (n) => { const i = n.lastIndexOf('.'); return i > 0 ? [n.slice(0, i), n.slice(i)] : [n, '']; };
const initials = (n) => n.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
const nameOf = (it) => S.names[it.id] || it.name;
/* Site › Building › Floor come from the project: a site takes uploads only, buildings, floors and user folders also take new folders */
const canAddFolder = (b) => !!(b.isBuilding || b.isFloor || (b.parent && !ALL[S.folder]));
const canRename = (it) => (!!it.imported || !!it.uploaded) && !it.fixed;
const isFav = (id) => !!S.favs[id];
const favFirst = (list, idOf) => list.map((x, i) => ({ x, i })).sort((a, b) => (isFav(idOf(b.x)) - isFav(idOf(a.x))) || (a.i - b.i)).map((o) => o.x);
const LM = { 'Documents': 'root', 'Schedule imports': 'schedule', 'DC30': 'dc30', 'RZ31': 'rz31', 'RZ32': 'b-RZ32', 'RZ33': 'b-RZ33', 'VW': 'b-VW', 'DA01': 'fl-DA01', 'EG': 'fl-EG', 'OG1': 'fl-OG1', 'OG2': 'fl-OG2', 'OG3': 'fl-OG3' };
const POOL = { a: ['Fotodoku_Baustelle.jpg', 'JPG', 'jpg', '2.4 MB'], b: ['Protokoll_Baubesprechung_KW49.pdf', 'PDF', 'pdf', '0.8 MB'], c: ['Logistikplan_Entwurf.pdf', 'PDF', 'pdf', '1.3 MB'] };
const TONE = { ok: 'success', warn: 'warning', neutral: '' };

/* ---------- state of the open folder (reference renderVals) ---------- */
function view() {
  const key = S.folder, base0 = ALL[key] || S.custom[key];
  const extra = (S.newFolders[key] || []).map((f) => ({ id: f.id, name: f.name, meta: 'Empty' }));
  const base = extra.length ? Object.assign({}, base0, { hasFolders: true, folders: extra.concat(base0.folders || []) }) : base0;
  const ql = S.q.trim().toLowerCase();
  const merged = (S.uploads[key] || []).concat(base.items).filter((it) => !S.removed[it.id])
    .filter((it) => !ql || it.name.toLowerCase().includes(ql) || (S.names[it.id] || '').toLowerCase().includes(ql));
  const items = merged.filter((it) => it.plan).concat(merged.filter((it) => !it.plan).sort((a, b) => ts(b.on) - ts(a.on)));
  const folders = base.hasFolders ? favFirst(base.folders || [], (f) => f.id).filter((f) => !ql || f.name.toLowerCase().includes(ql)) : [];
  return { key, base, ql, rows: favFirst(items, (it) => it.id), items, folders, empty: items.length === 0 };
}
const itemById = (id) => view().items.find((it) => it.id === id);

/* ---------- small renderers ---------- */
const chip = (it) => `<span class="chip ${TONE[it.tone]}">${esc(it.tag)}</span>`;
const bigIcon = (ext) => `<span class="bigf"><img src="../assets/dms/file-big.svg" alt=""><b>${esc(ext)}</b></span>`;
const favBtn = (id, label) => `<button class="ib fav${isFav(id) ? ' on' : ''}" data-fav="${esc(id)}" data-label="${esc(label)}" title="${isFav(id) ? 'Remove ' + esc(label) + ' from favourites' : 'Add ' + esc(label) + ' to favourites'}" aria-pressed="${isFav(id)}"><span class="ms">${isFav(id) ? 'favorite' : 'favorite_border'}</span></button>`;
const moreBtn = (id) => `<button class="ib" data-more="${esc(id)}" title="More actions"><img src="../assets/dms/more.svg" alt=""></button>`;

/* ---------- container header: breadcrumb + title left; search, view switch, New right ---------- */
function renderHead(v) {
  const b = v.base, last = b.crumbs.length - 1;
  $('pgTitle').textContent = b.title;
  $('pgChip').innerHTML = b.isSystem ? '<span class="chip">System folder</span>' : '';
  $('vList').classList.toggle('on', S.view === 'list'); $('vList').setAttribute('aria-pressed', S.view === 'list');
  $('vGrid').classList.toggle('on', S.view === 'grid'); $('vGrid').setAttribute('aria-pressed', S.view === 'grid');
  $('crumbs').hidden = last === 0;
  $('crumbs').innerHTML = b.crumbs.map((l, i) => {
    const t = (b.crumbIds && b.crumbIds[i]) || LM[l];
    return (i ? '<span class="ms">chevron_right</span>' : '') + (i === last ? `<span class="cur">${esc(l)}</span>` : `<a data-go="${esc(t || '')}">${esc(l)}</a>`);
  }).join('');
  const tip = b.isBuilding ? 'Go to building' : b.isFloor ? 'Go to floor' : '';
  $('siteLink').innerHTML = tip ? `<button class="ib tip" data-site data-tip="${tip}" aria-label="${tip}"><span class="mo">open_in_new</span></button>` : '';
  if ($('q').value !== S.q) $('q').value = S.q;
  $('newBtn').hidden = !b.canAdd;
  $('langLbl').textContent = S.lang;
}

/* ---------- tree: Schedule imports, then Site › Building › Floor (from the project) › user folders.
   Arrows expand / collapse; the row opens the folder. Every level indents by the same step. ---------- */
const nodeOf = (id) => ALL[id] || S.custom[id];
const childIds = (id) => favFirst((S.newFolders[id] || []).map((f) => f.id).concat(((nodeOf(id) || {}).folders || []).map((f) => f.id)).filter((k) => nodeOf(k)), (k) => k);
const expandable = (id) => childIds(id).length > 0;
function renderTree() {
  const row = (id) => {
    const n = nodeOf(id), kids = childIds(id), open = !!S.open[id] && kids.length > 0, can = expandable(id);
    const icon = id === 'dc30' ? 'layers' : n.isBuilding ? 'apartment' : 'folder';
    const kind = id === 'dc30' ? 'Site' : n.isBuilding ? 'Building' : '';
    const cnt = id === 'schedule' ? ALL.schedule.items.length : (n.isFloor ? n.items.length : 0);
    let h = `<button class="tn${S.folder === id ? ' on' : ''}" data-go="${esc(id)}">
      <span class="ms chev${can ? '' : ' none'}" ${can ? `data-tw="${esc(id)}" role="button" aria-label="${open ? 'Collapse' : 'Expand'} ${esc(n.title)}"` : ''}>${open ? 'expand_more' : 'chevron_right'}</span>
      <span class="mo fi">${icon}</span><span class="nm ell">${esc(n.title)}</span>${kind ? `<span class="kind">${kind}</span>` : ''}${isFav(id) ? '<span class="ms tfav" title="Favourite">favorite</span>' : ''}
      <span class="end">${id === 'schedule' ? '<span class="chip warning">New</span>' : ''}${cnt ? `<span class="cnt">${cnt}</span>` : ''}</span></button>`;
    if (open) h += `<div class="kids">${kids.map(row).join('')}</div>`;
    return h;
  };
  $('tree').innerHTML = row('schedule') + '<div class="t-sep"></div>' + row('dc30');
  $('tAll').textContent = Object.values(S.open).some(Boolean) ? 'Collapse all' : 'Expand all';
}
function expandAll() { const walk = (id) => { if (childIds(id).length) { S.open[id] = true; childIds(id).forEach(walk); } }; walk('dc30'); }
function revealInTree(id) { let n = nodeOf(id); while (n && n.parent) { S.open[n.parent] = true; n = nodeOf(n.parent); } }

/* ---------- contents ---------- */
function emptyBlock(v) {
  const b = v.base;
  const title = v.ql ? 'No results for "' + S.q.trim() + '"' : b.emptyTitle;
  const text = v.ql ? 'Nothing in ' + b.title + ' matches your search. Search looks only inside the current folder.' : b.emptyText;
  return `<div class="empty-row"><span class="ms">description</span><b>${esc(title)}</b>${esc(text)}</div>`;
}
function renderList(v) {
  const b = v.base;
  let h = b.hasInfo ? `<div class="notice"><span class="ms">info_outline</span><span>${esc(b.info)}</span></div>` : '';
  if (S.view === 'list') {
    if (v.folders.length || (b.hasFiles && !v.empty)) {
      const cols = b.hasFiles ? [b.colStatus, b.colBy, b.colOn] : ['Type'];
      h += `<table><colgroup><col>${b.hasFiles ? '<col style="width:240px"><col style="width:190px"><col style="width:150px">' : '<col style="width:210px">'}<col style="width:88px"></colgroup>
        <tr><th>Name</th>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}<th></th></tr>`;
      h += v.folders.map((f) => `<tr class="r" data-go="${esc(f.id)}"><td><div class="nm"><img src="../assets/dms/folder.svg" alt=""><span class="nm-t"><span class="ell">${esc(f.name)}</span><span class="nm-2 ell">${esc(f.meta)}</span></span></div></td>
        <td>Folder</td>${b.hasFiles ? '<td></td><td></td>' : ''}<td class="act">${favBtn(f.id, f.name)}</td></tr>`).join('');
      if (b.hasFiles) h += v.rows.map((it) => fileRow(it, b)).join('');
      h += '</table>';
    }
    if (b.hasFiles && v.empty) h += emptyBlock(v);
  } else {
    h += '<div class="grid">';
    if (v.folders.length) h += `<div class="cap">Folders</div><div class="g-wrap">${v.folders.map((f) => `<div class="g-fold" data-go="${esc(f.id)}"><img src="../assets/dms/folder.svg" alt=""><span class="g-t"><span class="ell">${esc(f.name)}</span><small class="ell">${esc(f.meta)}</small></span>${favBtn(f.id, f.name)}</div>`).join('')}</div>`;
    if (b.hasFiles) {
      h += '<div class="cap">Files</div>';
      h += v.empty ? emptyBlock(v) : `<div class="g-wrap">${v.rows.map((it) => `<div class="g-file${S.sel === it.id ? ' sel' : ''}" data-sel="${esc(it.id)}">
        <div class="g-th">${bigIcon(it.ext)}${it.imported ? chip(it) : ''}</div>
        <div class="g-ft"><span class="g-t"><span class="ell" title="${esc(nameOf(it))}">${esc(nameOf(it))}</span><small>${esc(it.on)}</small></span>${favBtn(it.id, nameOf(it))}${moreBtn(it.id)}</div></div>`).join('')}</div>`;
    }
    h += '</div>';
  }
  $('list').innerHTML = h;
  const ri = $('renIn');
  if (ri && document.activeElement !== ri) { ri.focus(); ri.setSelectionRange(ri.value.length, ri.value.length); }
}
function fileRow(it, b) {
  const nm = nameOf(it);
  if (S.editing === it.id) {
    const bad = S.editVal.trim().length < 1 || S.editVal.trim().length > 50;
    return `<tr class="r editing"><td colspan="5"><div class="ren"><img src="../assets/dms/file-doc.svg" alt="">
      <label class="field"><input id="renIn" maxlength="50" value="${esc(S.editVal)}" aria-label="New file name"><span class="sfx">${esc(splitExt(nm)[1])}</span></label>
      <button class="btn primary" id="renSave" ${bad ? 'disabled' : ''}>Save</button><button class="btn text" id="renCancel">Cancel</button></div></td></tr>`;
  }
  return `<tr class="r${S.sel === it.id ? ' sel' : ''}" data-sel="${esc(it.id)}">
    <td><div class="nm"><img src="../assets/dms/file-doc.svg" alt=""><span class="nm-t"><span class="nm-1"><span class="ell" title="${esc(nm)}">${esc(nm)}</span>${it.latest ? '<span class="chip sm outlined">Latest</span>' : ''}</span><span class="nm-2 ell">${esc(it.summary)}</span></span></div></td>
    <td>${chip(it)}</td>
    <td><span class="who"><span class="av">${initials(it.by)}</span><span class="ell">${esc(it.by)}</span></span></td>
    <td>${esc(it.on)}</td>
    <td class="act">${favBtn(it.id, nm)}${moreBtn(it.id)}</td></tr>`;
}

/* ---------- details (reference drawer, in the Figma info panel) ---------- */
function renderPanel(v) {
  const it = S.sel && v.items.find((x) => x.id === S.sel);
  const card = document.querySelector('.box');
  const open = !!it && S.panel;
  $('panel').hidden = !open;
  card.classList.toggle('has-panel', open);
  if (!open) return;
  const b = v.base, nm = nameOf(it);
  const fileFacts = [[b.colBy, it.by], [b.colOn, it.on], ['Size', it.size], ['Location', b.path]];
  if (S.names[it.id]) fileFacts.unshift(['Original file name', it.name]);
  const kv = (p) => `<div class="pn-kv"><span>${esc(p[0])}</span><b>${esc(p[1])}</b></div>`;
  $('panel').innerHTML = `<div class="pn-b sb">
    <div class="pn-t"><h3>${esc(nm)}</h3><button class="pn-x" data-close title="Close details"><img src="../assets/dms/close.svg" alt=""></button></div>
    <div class="pn-chip">${chip(it)}</div>
    <div class="pn-ic">${bigIcon(it.ext)}</div>
    <div class="pn-sec">${esc(b.factsTitle)}</div>${(it.facts || []).map(kv).join('')}
    <div class="pn-sec">File</div>${fileFacts.map(kv).join('')}</div>
    <div class="pn-f">${canRename(it) ? `<button class="btn text" data-rename="${esc(it.id)}">Rename</button>` : ''}<button class="btn primary" data-dl="${esc(it.id)}"><span class="ms">download</span>Download</button></div>`;
}

function render() { const v = view(); renderHead(v); renderTree(); renderList(v); renderPanel(v); }
function go(f) { if (!f || !nodeOf(f)) return; Object.assign(S, { q: '', folder: f, sel: null, editing: null, view: 'list' }); revealInTree(f); closeLayer(); render(); }

/* ---------- menu, dialog, snackbar ---------- */
function closeLayer() { $('layer').innerHTML = ''; }
function menu(anchor, html, left) {
  closeLayer();
  const r = anchor.getBoundingClientRect(), m = document.createElement('div');
  m.className = 'menu'; m.setAttribute('role', 'menu'); m.innerHTML = html; $('layer').appendChild(m);
  let y = r.bottom + 4; if (y + m.offsetHeight > innerHeight - 8) y = r.top - m.offsetHeight - 4;
  m.style.left = Math.max(8, left ? r.left : r.right - m.offsetWidth) + 'px'; m.style.top = y + 'px';
}
function dialog(title, body, foot) {
  closeLayer();
  const s = document.createElement('div'); s.className = 'scrim';
  s.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="dlg-h"><h2>${esc(title)}</h2><button class="ib" data-dclose title="Close"><span class="ms">close</span></button></div>${body}<div class="dlg-f">${foot}</div></div>`;
  $('layer').appendChild(s);
}
let snackT;
function toast(msg) {
  clearTimeout(snackT);
  $('snack').innerHTML = `<div class="snk">${esc(msg)}</div>`;
  snackT = setTimeout(() => { $('snack').innerHTML = ''; }, 4000);
}

/* new folder (reference rules) */
function folderDialog() {
  S.folderName = '';
  const b = view().base;
  dialog('New folder in ' + b.title, `<label class="lbl" for="fName">Folder name</label><div class="field" id="fField"><input id="fName" maxlength="50" placeholder="e.g. Site photos"></div><div class="hint" id="fHint">2–50 characters.</div>`,
    '<button class="btn text" data-dclose>Cancel</button><button class="btn primary" id="fOk" disabled>Create folder</button>');
  $('fName').focus();
}
function folderCheck() {
  const n = S.folderName.trim(), base = view().base;
  const dup = (base.folders || []).some((f) => f.name.toLowerCase() === n.toLowerCase());
  $('fOk').disabled = n.length < 2 || n.length > 50 || dup;
  $('fHint').textContent = dup ? 'A folder with this name already exists here.' : '2–50 characters.';
  $('fHint').classList.toggle('err', dup); $('fField').classList.toggle('err', dup);
}
function addFolder(key, n, id) {
  const base = ALL[key] || S.custom[key];
  S.newFolders[key] = [{ id, name: n }].concat(S.newFolders[key] || []);
  S.custom[id] = { title: n, parent: key, canAdd: true, hasInfo: false, hasFolders: false, hasFiles: true, crumbIds: (base.crumbIds || base.crumbs.map((l) => LM[l])).concat([id]), crumbs: base.crumbs.concat([n]), path: base.path + ' › ' + n, colStatus: 'Type / status', colBy: 'Added by', colOn: 'Added on', factsTitle: 'Details', emptyTitle: 'This folder is empty', emptyText: 'Use New › Upload files to add files here.', items: [] };
}
function createFolder() {
  const n = S.folderName.trim(), key = S.folder;
  addFolder(key, n, 'nf-' + Date.now());
  S.open[key] = true; closeLayer(); render(); toast('Folder "' + n + '" created');
}

/* upload (reference: three demo files, a + b picked) */
function uploadDialog() {
  const n = Object.values(S.picked).filter(Boolean).length;
  dialog('Upload files to ' + view().base.title, `<div class="dz"><span class="ms">cloud_upload</span>Drag and drop files here, or browse<small>Up to 20 files, 10 MB each. .exe files are not allowed.</small></div>
    <div class="sub">Selected files (demo)</div>${Object.keys(POOL).map((k) => `<button class="pick${S.picked[k] ? ' on' : ''}" data-pick="${k}" aria-pressed="${!!S.picked[k]}"><span class="cbx"><i></i></span><span class="ext">${POOL[k][1]}</span><span class="ell">${esc(POOL[k][0])}</span><small>${POOL[k][3]}</small></button>`).join('')}`,
    `<button class="btn text" data-dclose>Cancel</button><button class="btn primary" id="upOk" ${n ? '' : 'disabled'}>${n ? 'Upload ' + n + (n === 1 ? ' file' : ' files') : 'Upload'}</button>`);
}
function doUpload() {
  const d = new Date(), stamp = '02.12.2026 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), key = S.folder, added = [];
  Object.keys(POOL).forEach((k) => { if (!S.picked[k]) return; const p = POOL[k]; added.push({ id: 'new' + (S.upCount++), uploaded: true, name: p[0], ext: p[1], ft: p[2], tone: 'neutral', tag: 'Uploaded', summary: 'Uploaded file', by: 'Narmeen Beg', on: stamp, size: p[3], facts: [['Type', 'Uploaded file'], ['Rename / remove', 'Allowed for the uploader']] }); });
  S.uploads[key] = added.concat(S.uploads[key] || []); S.view = 'list';
  closeLayer(); render(); toast(added.length + (added.length === 1 ? ' file' : ' files') + ' uploaded to ' + view().base.title);
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const c = (s) => e.target.closest(s); let el;
  if (c('[data-dclose]') || e.target.classList.contains('scrim')) return closeLayer();
  if ((el = c('[data-pick]'))) { S.picked[el.dataset.pick] = !S.picked[el.dataset.pick]; return uploadDialog(); }
  if (c('#upOk')) return doUpload();
  if (c('#fOk')) return createFolder();
  if (c('[data-rail]')) return toast('Other LIM modules are outside this DMS prototype');
  if (c('#projBtn')) return menu(c('#projBtn'), '<button class="mi selected" data-x>DC30<span class="ms">check</span></button><button class="mi" data-other>All projects…</button>', true);
  if (c('[data-other]')) { closeLayer(); return toast('Switching projects is not part of this prototype'); }
  if (c('#langBtn')) return menu(c('#langBtn'), `<button class="mi${S.lang === 'EN' ? ' selected' : ''}" data-lang="EN">English</button><button class="mi${S.lang === 'DE' ? ' selected' : ''}" data-lang="DE">Deutsch</button>`);
  if ((el = c('[data-lang]'))) { S.lang = el.dataset.lang; closeLayer(); render(); if (S.lang === 'DE') toast('Language set to Deutsch (labels stay English in this prototype)'); return; }
  if (c('[data-x]')) return closeLayer();
  if (c('#newBtn')) return menu(c('#newBtn'), '<button class="mi" data-new="up"><span class="ms">file_upload</span>Upload files</button>' + (canAddFolder(view().base) ? '<button class="mi" data-new="nf"><span class="ms">create_new_folder</span>New folder</button>' : ''));
  if ((el = c('[data-new]'))) { if (el.dataset.new === 'up') { S.picked = { a: true, b: true, c: false }; uploadDialog(); } else folderDialog(); return; }
  if ((el = c('[data-fav]'))) {
    const id = el.dataset.fav, on = !S.favs[id];
    if (on) S.favs[id] = true; else delete S.favs[id];
    closeLayer(); render(); return toast(on ? el.dataset.label + ' added to favourites' : el.dataset.label + ' removed from favourites');
  }
  if ((el = c('[data-more]'))) {
    const it = itemById(el.dataset.more);
    return menu(el, (canRename(it) ? `<button class="mi" data-rename="${esc(it.id)}">Rename</button>` : '') + `<button class="mi" data-dl="${esc(it.id)}">Download</button><button class="mi" data-show="${esc(it.id)}">Show details</button>` + (it.uploaded ? `<button class="mi" data-rm="${esc(it.id)}">Remove</button>` : ''));
  }
  if ((el = c('[data-rename]'))) { const it = itemById(el.dataset.rename); Object.assign(S, { editing: it.id, editVal: splitExt(nameOf(it))[0], view: 'list', sel: null }); closeLayer(); return render(); }
  if ((el = c('[data-dl]'))) { closeLayer(); return toast('Downloading ' + nameOf(itemById(el.dataset.dl))); }
  if ((el = c('[data-show]'))) { Object.assign(S, { sel: el.dataset.show, panel: true }); closeLayer(); return render(); }
  if ((el = c('[data-rm]'))) { S.removed[el.dataset.rm] = true; S.sel = null; closeLayer(); render(); return toast('File removed'); }
  if (c('#renSave')) { const it = itemById(S.editing); S.names[it.id] = S.editVal.trim() + splitExt(nameOf(it))[1]; S.editing = null; render(); return toast('File renamed'); }
  if (c('#renCancel')) { S.editing = null; return render(); }
  if (c('[data-close]')) { S.sel = null; return render(); }
  if (c('[data-site]')) return toast('Opens ' + view().base.title + ' in the Site module (outside this prototype)');
  if ((el = c('[data-view]'))) { S.view = el.dataset.view; if (S.view === 'grid') S.editing = null; return render(); }
  if (c('#tAll')) { if (Object.values(S.open).some(Boolean)) S.open = {}; else expandAll(); return renderTree(); }
  if ((el = c('[data-tw]'))) { const k = el.dataset.tw; S.open[k] = !S.open[k]; return renderTree(); }
  if ((el = c('[data-go]'))) return go(el.dataset.go);
  if ((el = c('[data-sel]'))) { Object.assign(S, { sel: el.dataset.sel, panel: true }); closeLayer(); return render(); }
  if (!c('.menu')) closeLayer();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { S.q = e.target.value; S.sel = null; closeLayer(); const v = view(); renderList(v); renderPanel(v); renderHead(v); }
  else if (e.target.id === 'renIn') { S.editVal = e.target.value; $('renSave').disabled = S.editVal.trim().length < 1 || S.editVal.trim().length > 50; }
  else if (e.target.id === 'fName') { S.folderName = e.target.value; folderCheck(); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'renIn' && !$('renSave').disabled) $('renSave').click();
  if (e.key === 'Enter' && e.target.id === 'fName' && !$('fOk').disabled) $('fOk').click();
  if (e.key === 'Escape' && $('layer').innerHTML) closeLayer();
});

/* demo: user folders under three floors */
[['fl-OG1', 'Baustellenfotos'], ['fl-OG1', 'Protokolle'], ['fl-OG2', 'Lieferscheine'], ['fl-OG3', 'Baustellenfotos']].forEach(([k, n], i) => addFolder(k, n, 'df-' + i));
render();
