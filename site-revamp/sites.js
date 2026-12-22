/* LIM Site · Revamp — Sites screen features copied from the live app (checked on stage 22.12.2026), shared by V1 and V2:
   Group by (Name / Phase / Organization), icon rail (Time Line, map layers), New Site form, Site details. */
const PHASES = { 'Prep Phase': ['avebida', 'bridge', 'cricket'], 'Sub Prep Phase': ['playground', 'collab'], 'Post Phase': ['green'] };
const FBY = [['name', 'Name'], ['phase', 'Phase'], ['org', 'Organization']];
const FB = { by: 'name', phase: 'Prep Phase', org: 'Wooders Tent' }, STL = newTl();
const siteOrgs = () => [...new Set([...SITES.map(s => s.org), ...ORGS])].filter(Boolean).sort();
const siteShown = s => tlActive(s, STL, []) && (FB.by === 'phase' ? PHASES[FB.phase].includes(s.id) : FB.by === 'org' ? s.org === FB.org : true);
const byLabel = () => FBY.find(x => x[0] === FB.by)[1];
// dropdown as live: text + arrow on an underline, the list opens right under it at the same width
const dropb = (id, v, label) => `<button class="dropb" id="${id}" aria-haspopup="listbox" aria-label="${label}"><span class="ell">${esc(v)}</span><span class="ms">expand_more</span></button>`;
const dropMenu = (btn, items) => openMenu(btn, items.map(([t, cur, go]) => ({ label: t, cur, do: go })));
const byRow = () => `<span class="gl">Group by</span>${dropb('byBtn', byLabel(), 'Group by')}`;
const byMenu = (btn, changed) => dropMenu(btn, FBY.map(([k, t]) => [t, FB.by === k, () => { FB.by = k; changed(); }]));
// line above the list: chosen period, second dropdown for Phase / Organization, number of sites
function modeBar(host, n, changed) {
  const p = tlPeriod(STL), l = FB.by === 'phase' ? Object.keys(PHASES) : siteOrgs();
  host.innerHTML = (p ? `<div class="sx-p">Showing timeline for: <b>${esc(tlText(p))}</b></div>` : '')
    + (FB.by === 'name' ? '' : `${dropb('byVal', FB[FB.by], byLabel())}<div class="sx-n">Active sites: ${n}<br>Sites as on ${fmt(TODAY)}</div>`);
  host.hidden = !host.innerHTML;
  const b = host.querySelector('.dropb'); if (b) b.onclick = () => dropMenu(b, l.map(x => [x, x === FB[FB.by], () => { FB[FB.by] = x; changed(); }]));
}
const POI = [['directions_bus', 'Public space', ['Traffic lights', 'Parking', 'Public transport']],
  ['account_balance', 'Facilities', ['Banks', 'Café', 'Academic', 'Health care', 'Embassy', 'Accommodation', 'Shopping', 'Public safety', 'Postal services', 'Public buildings']],
  ['nature_people', 'Green space', ['Trees', 'Protected (extent)', 'As per tree protection law (BSchG)', 'Protected (replacement planting)']]];
const poiOn = new Set();
// tree: sites › areas › floors, all closed at first as live
function siteTree(host, cur, c) {
  const op = new Set(cur ? [cur] : []);
  const row = (lvl, key, name, kids, attr) => `<div class="sx-t l${lvl}${key === cur ? ' on' : ''}" ${attr}>${kids ? `<button class="ms${op.has(key) ? ' o' : ''}" data-tg="${esc(key)}" aria-label="Open or close ${esc(name)}">chevron_right</button>` : '<i></i>'}<span class="ell">${esc(name)}</span></div>`;
  const draw = () => { host.innerHTML = SITES.map(s => row(0, s.id, s.name, s.shapes.length, `data-s="${s.id}"`) + (op.has(s.id) ? s.shapes.map(b => { const k = s.id + '|' + b.name;
    return row(1, k, b.name, b.floors.length, `data-s="${s.id}" data-b="${esc(b.name)}"`) + (op.has(k) ? b.floors.map(f => row(2, k + '|' + f.name, f.name, 0, `data-s="${s.id}" data-b="${esc(b.name)}" data-f="${esc(f.name)}"`)).join('') : ''); }).join('') : '')).join(''); };
  host.onclick = e => { const t = e.target.closest('[data-tg]'); if (t) { const k = t.dataset.tg; op.has(k) ? op.delete(k) : op.add(k); return draw(); }
    const r = e.target.closest('.sx-t'); if (!r) return; const d = r.dataset; d.f ? c.floor(d.s, d.b, d.f) : c.site(d.s, d.b); };
  draw();
}
// right icon rail. c = { rail, side, bar, changed() }. Project Overview lives only in the floor workspaces
function siteRail(c) {
  let open = null, last = null; c.bar.style.zIndex = 710; // Settings popup opens above an open side panel
  c.rail.innerHTML = [['time', 'access_time', 'Time Line'], ['layers', 'layers', 'Map layers']]
    .map(([k, i, t]) => `<button class="ibtn" data-side="${k}" title="${t}" aria-label="${t}"><span class="ms">${i}</span><i></i></button>`).join('');
  const time = () => { timeBar(c.bar, STL, SITES, c.changed, { sites: true }); c.side.style.bottom = STL.on ? '56px' : 0; }; // the bar and its Settings stay reachable beside an open panel
  const mark = () => $$('[data-side]', c.rail).forEach(b => { const k = b.dataset.side, on = k === 'time' ? STL.on : k === open; // only one icon lit at a time
    b.classList.toggle('on', on && k === last); b.classList.toggle('used', (on && k !== last) || (k === 'layers' && poiOn.size > 0 && k !== open)); });
  const panel = () => {
    c.side.hidden = !open; if (!open) return;
    c.side.innerHTML = `<div class="sx-h">Map layers<span class="sp"></span><button class="ibtn" data-x title="Close"><span class="ms s18">close</span></button></div><div class="sx-b"></div>`;
    c.side.querySelector('[data-x]').onclick = () => { open = null; last = STL.on ? 'time' : null; panel(); mark(); };
    const b = c.side.querySelector('.sx-b');
    b.innerHTML = POI.map(([i, g, l]) => `<div class="sx-g"><span class="ms s18">${i}</span>${g}</div>` + l.map(x => `<button class="sx-l" data-k="${esc(x)}"><span class="cb${poiOn.has(x) ? ' on' : ''}"></span>${esc(x)}</button>`).join('')).join('');
    b.onclick = e => { const r = e.target.closest('[data-k]'); if (!r) return; const k = r.dataset.k; poiOn.has(k) ? poiOn.delete(k) : poiOn.add(k); r.firstChild.classList.toggle('on', poiOn.has(k)); };
  };
  c.rail.onclick = e => { const b = e.target.closest('[data-side]'); if (!b) return; const k = b.dataset.side;
    if (k === 'time') { STL.on = !STL.on; if (!STL.on) STL.open = false; last = STL.on ? 'time' : open; time(); c.changed(); }
    else { open = open === k ? null : k; last = open || (STL.on ? 'time' : null); panel(); }
    mark(); };
  time(); mark();
}
// New Site: same fields as live; address suggestions stay inside CH, DE, AT, FR
const ADDR = [['Bundesplatz 3, 3011 Bern, Schweiz', [46.9466, 7.4442]], ['Rue du Mont-Blanc, 1201 Genève, Schweiz', [46.2090, 6.1450]], ['Jungfernstieg, 20354 Hamburg, Deutschland', [53.5534, 9.9930]],
  ['Domplatz, 50667 Köln, Deutschland', [50.9413, 6.9583]], ['Mirabellplatz, 5020 Salzburg, Österreich', [47.8063, 13.0425]], ['Rue de Rivoli, 75001 Paris, France', [48.8606, 2.3376]]];
const uom = (l, k, u) => `<label>${l} (${u})<input class="sx-i" type="number" min="0" data-k="${k}"></label>`;
function siteForm(host, done) {
  host.hidden = false;
  host.innerHTML = `<div class="sx-h"><button class="ibtn" data-x title="Back"><span class="ms">chevron_left</span></button>New Site</div>
    <form class="sx-f"><label>Site name *<input class="sx-i" data-k="name" maxlength="100" autocomplete="off"></label>
    <label>Address *<input class="sx-i" data-k="loc" list="sxA" autocomplete="off" placeholder="Switzerland, Germany, Austria or France"></label><datalist id="sxA">${ADDR.map(a => `<option value="${esc(a[0])}">`).join('')}</datalist>
    <label class="sx-c"><input type="checkbox" data-k="prot">This site is protected</label>
    <label>Organization *<select class="sx-i" data-k="org"><option value=""></option>${siteOrgs().map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
    ${uom('Construction volume', 'vol', 'm³')}${uom('Building area', 'area', 'm²')}${uom('Building height', 'height', 'm')}<button type="submit" hidden></button></form>
    <div class="sx-ft"><button class="tbtn" data-x>Cancel</button><button class="pbtn" data-ok disabled>Save</button></div>`;
  const v = k => { const i = host.querySelector(`[data-k=${k}]`); return i.type === 'checkbox' ? i.checked : i.value.trim(); }, ok = host.querySelector('[data-ok]');
  const close = () => { host.hidden = true; host.innerHTML = ''; }, save = () => {
    if (ok.disabled) return;
    const hit = ADDR.find(a => a[0] === v('loc')), s = { id: 's' + Date.now(), name: v('name'), loc: v('loc'), ll: hit ? hit[1] : null, org: v('org'), prot: v('prot'), vol: v('vol'), area: v('area'), height: v('height'), start: TODAY, end: TODAY, shapes: [] };
    SITES.push(s); close(); toast(`${s.name} added`); done(s); };
  host.oninput = () => ok.disabled = !(v('name') && v('loc') && v('org'));
  host.querySelector('form').onsubmit = e => { e.preventDefault(); save(); };
  $$('[data-x]', host).forEach(b => b.onclick = close); ok.onclick = save;
  host.querySelector('[data-k=name]').focus();
}
// Site details: Site | Building tabs, Back, information blocks. c = { changed(), areas(s) }; with c.host it fills a floor tab instead (no tabs / Back), c.tree adds Project Overview
function siteDetails(s, c) {
  $('.sx-d')?.remove();
  const el = document.createElement('section'); el.className = 'sx-d'; (c.host || $('.body')).appendChild(el);
  let ed = null;
  const close = () => el.remove();
  const sec = (ic, t, body, e) => `<div class="sx-s"><span class="ms">${ic}</span><div class="sp"><h3>${t}${e && ed !== e ? `<button class="ibtn" data-e="${e}" title="Edit"><span class="ms s18">edit</span></button>` : ''}</h3>${body}</div></div>`;
  const btns = '<div class="sx-eb"><button class="tbtn" data-no>Cancel</button><button class="pbtn" data-sv>Save</button></div>';
  const draw = () => {
    const f = (l, k, t = 'text') => `<label>${l}<input class="sx-i" type="${t}" data-k="${k}" value="${esc(s[k])}"></label>`;
    el.innerHTML = `${c.host ? '' : '<div class="tabs"><button class="dtab on">Site</button><button class="dtab" data-ar>Building</button></div><div class="sx-bk"><button class="tbtn" data-x><span class="ms s18">chevron_left</span>Back</button></div>'}
      <div class="sx-dc"><div class="sx-dl">${sec('info', 'Basic information', ed === 'info'
        ? `<div class="sx-f">${f('Name', 'name')}${f('Location', 'loc')}<label>Organization<select class="sx-i" data-k="org">${siteOrgs().map(o => `<option${o === s.org ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>${f('Start', 'start', 'date')}${f('End', 'end', 'date')}${btns}</div>`
        : `<dl><dt>Name</dt><dd>${esc(s.name)}</dd><dt>Location</dt><dd>${esc(s.loc) || 'No location set'}</dd><dt>Organization</dt><dd>${esc(s.org) || '–'}</dd><dt>Schedule</dt><dd>${fmt(s.start)} – ${fmt(s.end)}</dd></dl>`, 'info')}
      ${sec('assignment', 'Site description', ed === 'desc' ? `<div class="sx-f"><textarea class="sx-i" data-k="desc" rows="4">${esc(s.desc)}</textarea>${btns}</div>` : `<p>${esc(s.desc) || 'No description added yet'}</p>`, 'desc')}
      ${sec('group', 'Dependencies', '<p>No dependencies added yet</p>', 'dep')}
      ${sec('person', 'Contacts', '<button class="tbtn" data-t="New contact form opens here"><span class="ms s18">add_circle</span>Add new contact</button>')}
      ${sec('description', 'Files', '<button class="tbtn" data-t="File picker opens here"><span class="ms s18">note_add</span>Add files</button>')}</div>
      ${c.tree ? '<aside class="sx-dr"><div class="sx-h">Project Overview</div><div class="sx-b"></div></aside>' : ''}</div>`;
    if (c.tree) siteTree(el.querySelector('aside .sx-b'), s.id, { site: id => siteDetails(SITES.find(x => x.id === id), c), floor: c.floor });
    if (!c.host) { $('[data-x]', el).onclick = close; $('[data-ar]', el).onclick = () => { close(); c.areas(s); }; }
    $$('[data-t]', el).forEach(b => b.onclick = () => toast(b.dataset.t, 'info'));
    $$('[data-e]', el).forEach(b => b.onclick = () => { if (b.dataset.e === 'dep') return toast('Dependencies form opens here', 'edit'); ed = b.dataset.e; draw(); });
    if (!ed) return;
    $('[data-no]', el).onclick = () => { ed = null; draw(); };
    $('[data-sv]', el).onclick = () => { const o = {}; $$('.sx-dl [data-k]', el).forEach(i => o[i.dataset.k] = i.value.trim());
      if (ed === 'info' && !o.name) return toast('The site needs a name', 'error'); if (o.start && o.end && o.end < o.start) return toast('The end date is before the start date', 'error');
      if (o.loc !== undefined && o.loc !== s.loc) o.ll = (ADDR.find(a => a[0] === o.loc) || [])[1] || s.ll;
      Object.assign(s, o); ed = null; draw(); c.changed(); toast('Site saved'); };
  };
  draw();
}
const noReport = '<div class="sx-nr">No report found</div>';
