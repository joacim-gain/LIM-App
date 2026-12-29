/* LIM Site · Revamp — Analysis page. Everything is counted from fields the Site pages already load: site dates, zone type / status / organisation / dates
   and the dates of linked activities. No new fields, no history, no scores. Every number opens the zones behind it; a zone opens on its floor plan. */
const AN = { site: '', list: null, types: false, ...JSON.parse(sessionStorage.getItem('an') || '{}') }; // kept while you look at a floor and come back
const anKeep = () => sessionStorage.setItem('an', JSON.stringify(AN));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const anDay = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
let anZ; // one flat list: zone + where it is + first start / last end of its linked activities
const anAll = () => anZ ||= SITES.flatMap(s => buildings(s).flatMap(b => b.floors.flatMap(f => { const d = floorData(s.id, b.name, f.name);
  return d.zones.map(z => { const a = d.acts.filter(x => x.zones.includes(z.id)); return { s, b, f, z, a, from: a.map(x => x.start).sort()[0], to: a.map(x => x.end).sort().pop() }; }); })));
const isOpen = x => x.z.end >= TODAY && x.s.end >= TODAY; // zone and site not over yet
// things a planner can act on. why = what to show under a zone in the list
const CHECKS = [
  { id: 'over', icon: 'event_busy', t: 'Site finished, zone still open', d: 'Status is still In Progress or Preparation', f: x => x.s.end < TODAY && x.z.status, why: x => `${x.z.status} · site ended ${fmt(x.s.end)}` },
  { id: 'done', icon: 'task_alt', t: 'Work completed, zone still in progress', d: 'All linked activities are completed. The area could be freed', f: x => isOpen(x) && x.z.status === 'In Progress' && x.a.length && x.a.every(a => a.status === 'Completed'), why: x => `Work completed · booked until ${fmt(x.z.end)}` },
  { id: 'long', icon: 'update', t: 'Work runs longer than the zone', d: 'A linked activity ends after the zone does', f: x => isOpen(x) && x.to > x.z.end, why: x => `Zone ends ${fmt(x.z.end)} · work ends ${fmt(x.to)}` },
  { id: 'prep', icon: 'hourglass_empty', t: 'Started, still in Preparation', d: 'The start date has passed', f: x => isOpen(x) && x.z.status === 'Preparation' && x.z.start <= TODAY, why: x => `Started ${fmt(x.z.start)}` },
  { id: 'org', icon: 'group_off', t: 'No organisation', d: 'Nobody is set for the zone', f: x => isOpen(x) && !x.z.org, why: x => x.z.type },
  { id: 'link', icon: 'link_off', t: 'No linked activity', d: 'The zone is not connected to the planning', f: x => isOpen(x) && !x.a.length, why: x => x.z.type },
];
const anBad = x => CHECKS.some(c => c.f(x));
const anCount = (l, k) => { const m = new Map(); l.forEach(x => { const v = k(x); m.set(v, [...(m.get(v) || []), x]); }); return [...m].sort((a, b) => b[1].length - a[1].length || String(a[0]).localeCompare(b[0])); };

function analysis(host, go) {
  const p = tlPeriod(STL), sites = SITES.filter(s => tlActive(s, STL, [])); // the Time Line icon narrows this page too
  if (AN.site && !sites.some(s => s.id === AN.site)) AN.site = '';
  const all = anAll().filter(x => sites.includes(x.s) && (!p || (x.z.start <= p.end && x.z.end >= p.start))), l = all.filter(x => !AN.site || x.s.id === AN.site), here = sites.filter(s => !AN.site || s.id === AN.site);
  const sets = {}, key = (k, title, items, why) => { sets[k] = { title, items, why }; return `data-l="${esc(k)}"`; }; // what each number opens
  const running = here.filter(s => siteStatus(s) === 'active').length, now = l.filter(x => isOpen(x) && x.z.start <= TODAY), soon = l.filter(x => isOpen(x) && x.to >= TODAY && x.to <= anDay(TODAY, 30)), bad = l.filter(anBad);
  const tile = (n, of, t, k) => `<${k ? 'button' : 'div'} class="an-t" ${k || ''}${k && !n ? ' disabled' : ''}><span>${t}</span><b>${n}${of === '' ? '' : `<small> of ${of}</small>`}</b>${k && n ? '<i class="ms">chevron_right</i>' : ''}</${k ? 'button' : 'div'}>`;
  const none = t => `<div class="an-0">${t}</div>`, card = (cls, t, d, body, end = '') => `<section class="an-c ${cls}"><header><div><h3>${t}</h3><p>${d}</p></div>${end}</header>${body}</section>`;
  // 1 · to check
  const ch = CHECKS.map(c => [c, l.filter(c.f)]).filter(c => c[1].length);
  const checks = ch.map(([c, i]) => `<button class="an-k" ${key('c-' + c.id, c.t, i, c.why)}><span class="ms">${c.icon}</span><span><b>${c.t}</b><small>${c.d}</small></span><strong>${i.length}</strong><span class="ms">chevron_right</span></button>`).join('') || none('Nothing to check here.');
  // 2 · next six months: each zone counted once per colour
  const y0 = +TODAY.slice(0, 4), m0 = +TODAY.slice(5, 7) - 1, months = [...Array(6)].map((_, i) => { const m = (m0 + i) % 12, y = y0 + Math.floor((m0 + i) / 12); return { m, y, k: `${y}-${String(m + 1).padStart(2, '0')}` }; });
  const live = l.filter(isOpen), col = months.map(m => ({ ...m, st: live.filter(x => x.from > TODAY && x.from.startsWith(m.k)), en: live.filter(x => x.to >= TODAY && x.to.startsWith(m.k)) })), mx = Math.max(1, ...col.flatMap(c => [c.st.length, c.en.length]));
  const bar = (c, k, t, w) => { const i = c[k], q = `${t} · ${MONL[c.m]} ${c.y}`; return `<button class="an-b ${k}" ${key(k + c.k, q, i, x => `${w} ${fmt(k === 'st' ? x.from : x.to)}`)} ${i.length ? '' : 'disabled '}data-tipb="${pl(i.length, 'zone')}: ${t.toLowerCase()} in ${MONL[c.m]}" aria-label="${q}: ${pl(i.length, 'zone')}"><em>${i.length || ''}</em><i style="height:${i.length / mx * 100}%"></i></button>`; };
  const ahead = col.some(c => c.st.length || c.en.length) ? `<div class="an-m">${col.map((c, i) => `<div><div class="an-bs">${bar(c, 'st', 'Work starts', 'Starts')}${bar(c, 'en', 'Work ends', 'Ends')}</div><span>${MON[c.m]}<small>${!i || !c.m ? c.y : '&nbsp;'}</small></span></div>`).join('')}</div>` : none('No linked activity starts or ends in the next six months.');
  // 3 · sites side by side
  const a0 = Math.min(...sites.map(s => +s.start.slice(0, 4))), a1 = Math.max(...sites.map(s => +s.end.slice(0, 4))) + 1, T0 = Date.parse(a0 + '-01-01'), T1 = Date.parse(a1 + '-01-01'), pos = d => (Date.parse(d) - T0) / (T1 - T0) * 100;
  const yrs = [...Array(Math.max(0, a1 - a0))].map((_, i) => a0 + i), step = Math.ceil(yrs.length / 5);
  const table = sites.length ? `<div class="an-tw"><table class="an-s"><thead><tr><th>Site</th><th class="ax"><div>${yrs.filter((y, i) => i % step === 0).map(y => `<span style="left:${pos(y + '-01-01')}%">${y}</span>`).join('')}</div></th><th class="n">Time passed</th><th class="n">Zones</th><th class="n">In progress</th><th class="n">To check</th></tr></thead><tbody>${sites.map(s => {
    const z = all.filter(x => x.s === s), g = z.filter(x => x.z.status === 'In Progress'), b = z.filter(anBad), w = Math.max(0, Math.min(1, (Date.parse(TODAY) - Date.parse(s.start)) / (Date.parse(s.end) - Date.parse(s.start)))), st = siteStatus(s), num = (k, t, i, y) => i.length ? `<button class="an-n" ${key(k + s.id, `${t} · ${s.name}`, i, y)}>${i.length}</button>` : '<span class="muted">0</span>';
    return `<tr class="${AN.site === s.id ? 'on' : ''}"><td><button class="an-sn" data-site="${s.id}" aria-pressed="${AN.site === s.id}" title="${AN.site === s.id ? 'Show all sites' : 'Show only this site'}"><b>${esc(s.name)}</b><small><i class="dot st-${st}"></i>${STATUS_LBL[st]}</small></button></td>
      <td class="ax"><div data-tipb="${fmt(s.start)} – ${fmt(s.end)}"><i class="now" style="left:${pos(TODAY)}%"></i><span class="tr" style="left:${pos(s.start)}%;width:${pos(s.end) - pos(s.start)}%"><i style="width:${w * 100}%"></i></span></div></td>
      <td class="n">${Math.round(w * 100)}%</td><td class="n">${num('z', 'Zones', z, x => x.z.type)}</td><td class="n">${num('g', 'Zones in progress', g, x => x.z.type)}</td><td class="n">${num('b', 'To check', b, x => CHECKS.filter(c => c.f(x)).map(c => c.t).join(' · '))}</td></tr>`; }).join('')}</tbody></table></div>` : none('No sites in this period.');
  // 4–6 · ranked bars
  const rows = (k, list, name, why, sub) => { const m = Math.max(1, ...list.map(r => r[1].length)); return list.map(([v, i]) => `<button class="an-r${v ? '' : ' nil'}" title="${esc(name(v, i))}${sub ? ' · ' + esc(sub(i[0])) : ''}" ${key(k + v, name(v, i), i, why)}><span class="ell">${esc(name(v, i))}${sub ? `<small> ${esc(sub(i[0]))}</small>` : ''}</span><span class="g"><i style="width:${i.length / m * 100}%"></i></span><em>${i.length}</em></button>`).join('') || none('No zones here yet.'); };
  const cur = here.length === 1 ? l : live, left = here.length > 1 && here.some(s => siteStatus(s) === 'done') ? ' · without finished sites' : ''; // so these agree with To check
  const floors = anCount(cur, x => `${x.s.id}|${x.b.name}|${x.f.name}`).slice(0, 7), types = anCount(cur, x => x.z.type), orgs = anCount(cur, x => x.z.org).sort((a, b) => !a[0] - !b[0]);
  const byType = x => x.z.status || 'No status', y = host.querySelector('.an')?.scrollTop || 0;
  host.innerHTML = `<div class="an"><div class="an-in">
    <div class="an-f"><span>Site</span>${dropb('anSite', AN.site ? SITES.find(s => s.id === AN.site).name : 'All sites', 'Site')}<span class="muted">${p ? esc(tlText(p)) : 'As on ' + fmt(TODAY)}</span><span class="sp"></span><button class="obtn" id="anX"${l.length ? '' : ' disabled'}><span class="ms s18">file_download</span>Export zones</button></div>
    <div class="an-ts">${tile(running, here.length, 'Sites running')}${tile(now.length, l.length, 'Zones in use today', key('now', 'Zones in use today', now, x => x.z.type))}${tile(soon.length, '', 'Work ends in the next 30 days', key('soon', 'Work ends in the next 30 days', soon, x => `Work ends ${fmt(x.to)}`))}${tile(bad.length, l.length, 'Zones to check', key('bad', 'Zones to check', bad, x => CHECKS.filter(c => c.f(x)).map(c => c.t).join(' · ')))}</div>
    <div class="an-g a">${card('', 'To check', 'A zone can be in more than one line', `<div class="an-ks">${checks}</div>`)}${card('ah', 'Next six months', 'Zones where the first linked activity starts or the last one ends', ahead, '<div class="an-lg"><span><i class="st"></i>Work starts</span><span><i class="en"></i>Work ends</span></div>')}</div>
    ${card('', 'Sites side by side', 'Click a site to see only its numbers', table, `<div class="an-lg ti"><span><i class="en"></i>Time passed</span><span><i class="rest"></i>Remaining</span><span><i class="td"></i>Today</span></div>`)}
    <div class="an-g b">${card('', 'Fullest floors', 'Zones on the floor' + left, rows('f', floors, (v, i) => i[0].f.name, byType, x => `${x.b.name}${AN.site ? '' : ' · ' + x.s.name}`))}${card('', 'What zones are used for', 'Zones per type' + left, rows('t', AN.types ? types : types.slice(0, 7), v => v, byType), types.length > 7 ? `<button class="tbtn" id="anT">${AN.types ? 'Show less' : `All ${types.length}`}</button>` : '')}${card('', 'Who uses the space', 'Zones per organisation' + left, rows('o', orgs, v => v || 'No organisation', x => x.z.type))}</div>
  </div></div><aside class="an-side" hidden></aside>`;
  const box = host.querySelector('.an'), side = host.querySelector('.an-side'); box.scrollTop = y;
  const again = () => analysis(host, go), pick = id => { AN.site = id; AN.list = null; again(); };
  // the zones behind a number, grouped by floor
  const list = k => {
    const d = sets[k]; AN.list = d ? k : null; anKeep(); side.hidden = !d; host.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === AN.list)); if (!d) return;
    side.innerHTML = `<div class="an-sh"><div><b>${esc(d.title)}</b><small>${pl(d.items.length, 'zone')} · click one to open its floor plan</small></div><button class="ibtn" title="Close" aria-label="Close"><span class="ms">close</span></button></div>
      <div class="an-sb">${anCount(d.items, x => `${x.s.name} › ${x.b.name} › ${x.f.name}`).map(([g, i]) => `<h5>${esc(g)}</h5>` + i.map(x => `<button data-i="${d.items.indexOf(x)}"><span class="no" style="background:${x.z.color}">${x.z.no}</span><span><b class="ell">${esc(x.z.name)}</b><small>${esc(d.why(x))}</small></span><span class="ms">chevron_right</span></button>`).join('')).join('')}</div>`;
    side.querySelector('.ibtn').onclick = () => list(null);
    side.querySelector('.an-sb').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const x = d.items[+b.dataset.i]; go(x.s.id, x.b.name, x.f.name, x.z.id); } };
  };
  box.onclick = e => { const b = e.target.closest('[data-l]'), s = e.target.closest('[data-site]'); if (b) list(AN.list === b.dataset.l ? null : b.dataset.l); else if (s) pick(AN.site === s.dataset.site ? '' : s.dataset.site); };
  host.onkeydown = e => { if (e.key === 'Escape' && AN.list) { e.stopPropagation(); list(null); } };
  host.querySelector('#anSite').onclick = e => dropMenu(e.currentTarget, [['All sites', !AN.site, () => pick('')], ...sites.map(s => [s.name, AN.site === s.id, () => pick(s.id)])]);
  const t = host.querySelector('#anT'); if (t) t.onclick = () => { AN.types = !AN.types; again(); };
  // the same rows as a spreadsheet, made in the browser
  host.querySelector('#anX').onclick = () => {
    const q = v => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`, head = ['Site', 'Building', 'Floor', 'No.', 'Zone', 'Type', 'Status', 'Organisation', 'Start', 'End', 'Linked activities', 'To check'];
    const csv = [head, ...l.map(x => [x.s.name, x.b.name, x.f.name, x.z.no, x.z.name, x.z.type, x.z.status, x.z.org, fmt(x.z.start), fmt(x.z.end), x.a.map(a => a.name).join(', '), CHECKS.filter(c => c.f(x)).map(c => c.t).join(', ')])].map(r => r.map(q).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = `Zones ${AN.site ? here[0].name : 'all sites'}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast(`${pl(l.length, 'zone')} exported`, 'file_download');
  };
  AN.list ? list(AN.list) : anKeep();
}

/* V1: the same checks, cut down for the side panel. The map stays the overview; the panel answers "where should I look, and at what?"
   All sites → one site (same selection as the map) → the zones behind a number → the floor plan.
   o = { site, list, pick(id), show(listKey), floor(siteId, building, floor, zoneId) } */
function analysisPanel(host, o) {
  const p = tlPeriod(STL), sites = SITES.filter(s => tlActive(s, STL, [])), site = sites.find(s => s.id === o.site);
  const all = anAll().filter(x => sites.includes(x.s) && (!p || (x.z.start <= p.end && x.z.end >= p.start))), l = site ? all.filter(x => x.s === site) : all;
  const open = l.filter(isOpen), bad = l.filter(anBad), whyBad = x => CHECKS.filter(c => c.f(x)).map(c => c.t).join(' · ');
  const sets = { now: ['Zones in use today', open.filter(x => x.z.start <= TODAY), x => x.z.type], soon: ['Work ends in the next 30 days', open.filter(x => x.to >= TODAY && x.to <= anDay(TODAY, 30)), x => `Work ends ${fmt(x.to)}`], bad: ['Zones to check', bad, whyBad] };
  CHECKS.forEach(c => sets[c.id] = [c.t, l.filter(c.f), c.why]);
  const d = sets[o.list];
  if (d && d[1].length) {
    host.innerHTML = `<div class="ap"><div class="ap-h"><button class="ibtn" title="Back" aria-label="Back to analysis"><span class="ms">arrow_back</span></button><div><b>${d[0]}</b><small>${site ? esc(site.name) + ' · ' : ''}${pl(d[1].length, 'zone')}</small></div></div>
      <div class="ap-z">${anCount(d[1], x => (site ? '' : x.s.name + ' › ') + `${x.b.name} › ${x.f.name}`).map(([g, i]) => `<h5>${esc(g)}</h5>` + i.map(x => `<button data-i="${d[1].indexOf(x)}" title="Open on the floor plan"><i style="background:${x.z.color}">${x.z.no}</i><span><b class="ell">${esc(x.z.name)}</b><small>${esc(d[2](x))}</small></span><span class="ms">chevron_right</span></button>`).join('')).join('')}</div></div>`;
    host.querySelector('.ibtn').onclick = () => o.show('');
    host.querySelector('.ap-z').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const x = d[1][+b.dataset.i]; o.floor(x.s.id, x.b.name, x.f.name, x.z.id); } };
    return;
  }
  const num = (k, t) => { const n = sets[k][1].length; return `<button data-l="${k}"${n ? '' : ' disabled'}><b>${n}</b><span>${t}</span></button>`; };
  const checks = CHECKS.filter(c => sets[c.id][1].length).map(c => `<button class="ap-k" data-l="${c.id}" title="${c.d}"><span class="ms">${c.icon}</span><span>${c.t}</span><b>${sets[c.id][1].length}</b><span class="ms">chevron_right</span></button>`).join('');
  // where to look: sites first, then the floors of the chosen site
  const rows = site ? anCount(l, x => x.b.name + '|' + x.f.name).map(([k, i]) => ({ k, t: i[0].f.name, sub: i[0].b.name, n: i.filter(anBad).length, of: i.length })) : sites.map(s => { const i = all.filter(x => x.s === s); return { k: s.id, t: s.name, n: i.filter(anBad).length, of: i.length }; });
  rows.sort((a, b) => b.n - a.n); const show = rows.filter(r => r.n), top = site ? show.slice(0, 6) : show, mx = Math.max(1, ...show.map(r => r.n));
  host.innerHTML = `<div class="ap"><div class="ap-s">${dropb('apSite', site ? site.name : 'All sites', 'Site')}</div><div class="ap-b">
    ${l.length ? `<div class="ap-n">${num('now', 'Zones in use today')}${num('soon', 'Work ends in 30 days')}${num('bad', 'Zones to check')}</div>
    <h4>What to check</h4>${checks || '<p>Nothing to check here.</p>'}
    ${top.length ? `<h4>Where to check<small>${site ? 'Floors' : 'Sites'}, zones to check of all zones</small></h4>${top.map(r => `<button class="ap-r" data-w="${esc(r.k)}" title="${site ? 'Open floor plan' : 'Show this site on the map'}"><span class="ell">${esc(r.t)}${r.sub ? `<small> ${esc(r.sub)}</small>` : ''}</span><span class="g"><i style="width:${r.n / mx * 100}%"></i></span><em>${r.n}<small> of ${r.of}</small></em></button>`).join('')}` : ''}` : `<div class="ap-0">${site ? 'No zones here yet.' : 'No zones in this period.'}</div>`}
  </div></div>`;
  host.querySelector('#apSite').onclick = e => dropMenu(e.currentTarget, [['All sites', !site, () => o.pick('')], ...sites.map(s => [s.name, site === s, () => o.pick(s.id)])]);
  host.querySelector('.ap-b').onclick = e => { const b = e.target.closest('[data-l]'), w = e.target.closest('[data-w]'); if (b) o.show(b.dataset.l); else if (w) site ? o.floor(site.id, ...w.dataset.w.split('|')) : o.pick(w.dataset.w); };
}
