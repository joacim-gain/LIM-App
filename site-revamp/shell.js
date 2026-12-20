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
