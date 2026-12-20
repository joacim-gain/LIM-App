// LIM Site · Revamp proposal — data mirrors LIM stage project "Amazon" (read 2026-12-20):
// Fields follow stage (dates, location, organisation, pinned, shape categories Building / Gates / Logistic platform / Boundary, zone fields:
// type, status, org, dates, lock, colour, legend no., files, person, description, notes, layer). Amounts are realistic per user (2026-12-21):
// fewer sites, more buildings, floors and zones. Names of test data on stage were replaced with realistic ones.
const TODAY = '2026-12-20';
const F = (name, zones) => ({ name, zones });
const SH = (cat, name, floors = [], o = {}) => Object.assign({ cat, name, floors: floors.map(f => F(...f)) }, o);
const SITES = [
  { id: 'avebida', name: 'Avebida', start: '2026-10-01', end: '2028-12-31', pinned: true, org: 'Madagascar', color: '#FFE71B',
    loc: 'Messeplatz, 4058 Basel, Schweiz', ll: [47.5629, 7.6005],
    shapes: [SH('Building', 'Building A', [['Roof', 3], ['OG04', 6], ['OG03', 7], ['OG02', 9], ['OG01', 10], ['EG', 14], ['UG01', 8]], { storeys: 5, basements: 1 }),
      SH('Building', 'Building B', [['OG03', 5], ['OG02', 8], ['OG01', 9], ['EG', 11], ['UG01', 6]], { storeys: 4, basements: 1 }),
      SH('Building', 'Parking garage', [['UG01', 5], ['UG02', 4]], { storeys: 0, basements: 2 }),
      SH('Gates', 'Gate North'), SH('Gates', 'Gate South'), SH('Logistic platform', 'Crane platform'), SH('Logistic platform', 'Material yard'), SH('Boundary', 'Site boundary')] },
  { id: 'bridge', name: 'Bridge Skeleton', start: '2021-01-01', end: '2028-12-31', pinned: true, org: 'Wooders Tent',
    loc: 'Arnulfstraße, 80335 München, Deutschland', ll: [48.1426, 11.553],
    shapes: [SH('Building', 'Tower North', [['OG08', 4], ['OG07', 5], ['OG06', 6], ['OG05', 6], ['OG04', 7], ['OG03', 8], ['OG02', 8], ['OG01', 9], ['EG', 12], ['UG01', 7], ['UG02', 5]], { storeys: 8, basements: 2 }),
      SH('Building', 'Tower South', [['OG05', 4], ['OG04', 5], ['OG03', 6], ['OG02', 7], ['OG01', 8], ['EG', 10], ['UG01', 6]], { storeys: 5, basements: 1 }),
      SH('Building', 'Podium', [['OG01', 6], ['EG', 9]], { storeys: 1 }),
      SH('Gates', 'Gate A · Arnulfstraße'), SH('Gates', 'Gate B · Service road'), SH('Gates', 'Gate C · Rail side'), SH('Logistic platform', 'Tower crane TC-2'), SH('Boundary', 'Construction site boundary')] },
  { id: 'cricket', name: 'Cricket Stadium', start: '2021-01-01', end: '2027-12-13', org: 'Wooders Tent',
    loc: 'Prater, 1020 Wien, Österreich', ll: [48.2167, 16.3958],
    shapes: [SH('Building', 'Main Stand', [['Level 3', 5], ['Level 2', 8], ['Level 1', 10], ['Level 0', 12]], { storeys: 3 }),
      SH('Building', 'East Stand', [['Level 2', 4], ['Level 1', 6], ['Level 0', 8]], { storeys: 2 }),
      SH('Building', 'Hospitality', [['OG01', 5], ['EG', 7]], { storeys: 1 }),
      SH('Gates', 'Gate 1'), SH('Gates', 'Gate 2'), SH('Gates', 'Gate 3'), SH('Gates', 'Gate 4'), SH('Logistic platform', 'Pitch-side laydown')] },
  { id: 'playground', name: 'Playground Site', start: '2026-03-26', end: '2028-07-15', org: 'Swan Inc.',
    loc: 'Mercedesstraße, 70372 Stuttgart, Deutschland', ll: [48.7924, 9.2324],
    shapes: [SH('Building', 'Office Building', [['OG04', 4], ['OG03', 6], ['OG02', 6], ['OG01', 7], ['EG', 9], ['UG01', 5]], { storeys: 4, basements: 1 }),
      SH('Building', 'Workshop Hall', [['Mezzanine', 4], ['EG', 8]], { storeys: 1 }),
      SH('Gates', 'Main gate'), SH('Logistic platform', 'Container yard')] },
  { id: 'green', name: 'Green Road', start: '2022-02-25', end: '2026-01-19', org: 'Wooders Tent',
    loc: 'Quai Perrache, 69002 Lyon, France', ll: [45.7485, 4.826],
    shapes: [SH('Building', 'Maintenance Building', [['OG02', 4], ['OG01', 6], ['EG', 7]], { storeys: 2 }), SH('Gates', 'Quai gate')] },
  { id: 'collab', name: 'Collab Site', start: '2027-03-01', end: '2029-06-30', loc: '', ll: null, org: 'Administrative Org',
    shapes: [SH('Building', 'Building 1', [['OG01', 0], ['EG', 0]], { storeys: 1 })] },
];
// the floor with the full drawing, zones and activity links (every other floor gets generated zones)
const HERO = { site: 'avebida', b: 'Building A', f: 'EG' };
// Sites can only be in Switzerland, Germany, Austria and France: maps stay inside this region, address search only looks there.
const SITE_COUNTRIES = ['Switzerland', 'Germany', 'Austria', 'France'];
const SITE_REGION = [[41.2, -5.6], [55.2, 17.3]]; // SW, NE corners around FR + DE + CH + AT
// shape categories as in the live list (BUILDING / GATES / LOGISTIC PLATFORM) + Boundary (exists in data)
const CATS = [
  { id: 'Building', label: 'Buildings', one: 'building', icon: 'apartment' },
  { id: 'Gates', label: 'Gates', one: 'gate', icon: 'door_sliding' },
  { id: 'Logistic platform', label: 'Logistic platforms', one: 'logistic platform', icon: 'widgets' },
  { id: 'Boundary', label: 'Boundaries', one: 'boundary', icon: 'crop_free' },
];
const buildings = s => s.shapes.filter(x => x.cat === 'Building');
function siteStatus(s) { return s.end < TODAY ? 'done' : s.start > TODAY ? 'upcoming' : 'active'; }
const STATUS_LBL = { active: 'Running', upcoming: 'Upcoming', done: 'Finished' };
function siteCounts(s) {
  const b = buildings(s);
  return { buildings: b.length, floors: b.reduce((n, x) => n + x.floors.length, 0), zones: b.reduce((n, x) => n + x.floors.reduce((m, f) => m + f.zones, 0), 0), areas: s.shapes.length - b.length };
}
const fmt = d => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4) : '–';

// ---------- floor: Avebida › Building A › Tet Floor ----------
// zone types = live "Zonentyp" filter list (EN labels; DE in brackets in the live app)
const ZTYPES = ['Material Entry', 'Storage Area', 'Handover', 'Work Area', 'Logistics', 'Pre-assembly', 'Equipment', 'Disposal', 'Escape Route',
  'Transport Route', 'Restricted Zone', 'Safety', 'Work Zones linked to Schedule', 'Paths', 'Point Area', 'Facility', 'Mobile Equipment', 'Construction Section'];
const ZSTATUS = ['Preparation', 'In Progress'];          // values seen on stage (DE: Avor, In Arbeit)
const ORGS = ['Madagascar', 'Administrative Org', 'Temporary Vendor-2', 'Swan Inc.', 'Abul Khair Abdul Momen Company Limited Corporation'];
// floor layers = live Layer Manager (image layers + shape layers; base layers locked)
const LAYERS = [
  { id: 'L5', name: 'Shape Layer 3', kind: 'shape', locked: false, visible: true, opacity: 100 },
  { id: 'L4', name: 'Shape Layer 2', kind: 'shape', locked: true, visible: true, opacity: 100 },
  { id: 'L3', name: 'Shape Layer 1', kind: 'shape', locked: true, visible: true, opacity: 100 },
  { id: 'L2', name: 'A4_Apparate_050_EG00_GES_F10_Z10_Einbringung_cut.png', kind: 'image', locked: false, visible: true, opacity: 100 },
  { id: 'L1', name: 'A4_050_EG00_GES_F10_Z10_Einbringung_zonen3.png', kind: 'image', locked: true, visible: true, opacity: 100 },
  { id: 'LB', name: 'Base Shape Layer', kind: 'shape', base: true, locked: true, visible: true, opacity: 100 },
  { id: 'L0', name: 'A4_050_EG00_GES_F10_Z10_Einbringung_small.png', kind: 'image', base: true, locked: true, visible: true, opacity: 100 },
];
// shapes in floor-plan pixels (demo plan 702 × 696); shape kind, colour, legend no. and every field as on stage
const NOP = () => ({ name: '', phone: '', email: '' });
const ZONES = [
  { id: 'z1', no: 1, name: 'Material entry north', type: 'Material Entry', status: 'In Progress', org: 'Abul Khair Abdul Momen Company Limited Corporation', color: '#808080', layer: 'LB',
    shapes: [{ k: 'circle', cx: 300, cy: 420, r: 40 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: NOP(), files: [{ n: 'Entry plan north.png', t: 'image' }], notes: '', desc: 'Deliveries for the north wing. Trucks up to 18 t, unloading 07:00–16:00.' },
  { id: 'z2', no: 2, name: 'Material entry gate 2', type: 'Material Entry', status: 'Preparation', org: 'Madagascar', color: '#808080', layer: 'LB',
    shapes: [{ k: 'rect', x: 400, y: 470, w: 46, h: 40 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: { name: 'Site logistics lead', phone: '0172•••••05', email: 'logistics@•••••.ch' },
    files: [{ n: 'Gate 2 photo 1.jpeg', t: 'image', src: 'assets/zone/photo1.jpg' }, { n: 'Gate 2 photo 2.jpg', t: 'image', src: 'assets/zone/photo2.jpg' }, { n: 'Delivery rules.pdf', t: 'pdf' }, { n: 'Traffic plan.pdf', t: 'pdf' }],
    notes: '', desc: 'Second entry for bulky material. Book a slot one day ahead.' },
  { id: 'z3', no: 3, name: 'Handover lobby', type: 'Handover', status: 'In Progress', org: 'Abul Khair Abdul Momen Company Limited Corporation', color: '#808080', layer: 'L5',
    shapes: [{ k: 'circle', cx: 520, cy: 245, r: 40 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: NOP(), files: [], notes: '', desc: 'Lobby finished and handed over to fit-out.' },
  { id: 'z4', no: 4, name: 'Plant room', type: 'Facility', status: 'In Progress', org: 'Swan Inc.', color: '#9E4BFF', layer: 'LB',
    shapes: [{ k: 'rect', x: 520, y: 220, w: 120, h: 190 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: NOP(), files: [], notes: '', desc: 'Ventilation and heating plant.' },
  { id: 'z5', no: 5, name: 'Mobile crane MK-1', type: 'Mobile Equipment', status: '', org: '', color: '#C2185B', layer: 'LB',
    shapes: [{ k: 'circle', cx: 215, cy: 270, r: 92 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: NOP(), files: [{ n: 'Crane radius.png', t: 'image' }, { n: 'Lifting plan.png', t: 'image' }], notes: '', desc: 'Swing radius of the mobile crane. Keep clear while lifting.' },
  { id: 'z6', no: 6, name: 'Storage area A', type: 'Storage Area', status: 'In Progress', org: 'Madagascar', color: '#4295FF', layer: 'L5',
    shapes: [{ k: 'rect', x: 160, y: 470, w: 90, h: 60 }], start: '2026-11-02', end: '2027-09-30', locked: false, person: NOP(), files: [], notes: '', desc: 'Dry storage for drywall and insulation.' },
  { id: 'z7', no: 7, name: 'Pre-assembly bay', type: 'Pre-assembly', status: 'Preparation', org: 'Temporary Vendor-2', color: '#E08A00', layer: 'L5',
    shapes: [{ k: 'rect', x: 460, y: 430, w: 60, h: 90 }], start: '2027-01-11', end: '2027-08-27', locked: false, person: NOP(), files: [], notes: '', desc: '' },
  { id: 'z8', no: 8, name: 'Waste containers', type: 'Disposal', status: 'In Progress', org: 'Administrative Org', color: '#2E7D32', layer: 'L5',
    shapes: [{ k: 'rect', x: 540, y: 440, w: 90, h: 70 }], start: '2026-10-01', end: '2028-12-31', locked: true, person: NOP(), files: [], notes: 'Emptied Tue and Fri.', desc: 'Four containers: mixed, wood, metal, mineral.' },
  { id: 'z9', no: 9, name: 'Escape route east', type: 'Escape Route', status: '', org: '', color: '#D82034', layer: 'L4',
    shapes: [{ k: 'rect', x: 300, y: 180, w: 160, h: 24 }], start: '2026-10-01', end: '2028-12-31', locked: true, person: NOP(), files: [], notes: '', desc: 'Keep free at all times.' },
  { id: 'z10', no: 10, name: 'Transport route west', type: 'Transport Route', status: '', org: '', color: '#00897B', layer: 'L4',
    shapes: [{ k: 'rect', x: 170, y: 375, w: 26, h: 90 }], start: '2026-10-01', end: '2028-12-31', locked: false, person: NOP(), files: [], notes: '', desc: '' },
  { id: 'z11', no: 11, name: 'Scaffolding zone', type: 'Restricted Zone', status: 'In Progress', org: 'Temporary Vendor-2', color: '#D82034', layer: 'L5',
    shapes: [{ k: 'circle', cx: 400, cy: 330, r: 34 }], start: '2026-12-01', end: '2027-05-28', locked: false, person: NOP(), files: [], notes: '', desc: 'No entry without harness.' },
  { id: 'z12', no: 12, name: 'Work area core B', type: 'Work Area', status: 'In Progress', org: 'Madagascar', color: '#4295FF', layer: 'L5',
    shapes: [{ k: 'rect', x: 360, y: 520, w: 70, h: 40 }], start: '2026-11-16', end: '2027-06-30', locked: false, person: NOP(), files: [], notes: '', desc: '' },
  { id: 'z13', no: 13, name: 'Delivery bay', type: 'Logistics', status: 'Preparation', org: 'Swan Inc.', color: '#E08A00', layer: 'L5',
    shapes: [{ k: 'rect', x: 560, y: 530, w: 80, h: 40 }], start: '2027-02-01', end: '2028-03-31', locked: false, person: NOP(), files: [], notes: '', desc: '' },
  { id: 'z14', no: 14, name: 'First aid point', type: 'Safety', status: '', org: '', color: '#2E7D32', layer: 'L4',
    shapes: [{ k: 'circle', cx: 450, cy: 250, r: 26 }], start: '2026-10-01', end: '2028-12-31', locked: true, person: NOP(), files: [], notes: '', desc: 'First aid kit, eye shower and defibrillator.' },
];
const FLOOR_NOTE = '';

// activities — names/disciplines/orgs follow the stage Planning list for "Amazon" (Activity 80…107, Local Court for Madagascar, Relief Center, …);
// dates and links are demo values. AAAAAA has 1 linked activity on stage ("All In One Activity"), as here.
const A = (id, name, o) => Object.assign({ id, name, parent: null, org: '', discipline: '', status: 'In Progress', progress: 0, zones: [] }, o);
const ACTS = [
  A(1, 'All In One Activity', { org: 'Madagascar', discipline: 'Green', start: '2026-10-05', end: '2027-06-30', progress: 35, zones: ['z2'] }),
  A(2, 'Activity-1', { org: 'Madagascar', discipline: 'Green', start: '2026-11-02', end: '2027-03-31', progress: 10 }),
  A(3, 'Activity-2', { discipline: 'Yellow', start: '2026-09-01', end: '2027-11-30', progress: 100, status: 'Completed', zones: ['z1'] }),
  A(4, 'Local Court for Madagascar', { org: 'Madagascar', discipline: 'Yellow', start: '2026-06-01', end: '2028-06-30', progress: 42 }),
  A(5, 'Court A', { parent: 4, org: 'Madagascar', discipline: 'Yellow', start: '2026-10-12', end: '2027-12-31', progress: 60, zones: ['z3'] }),
  A(6, 'Court B fit-out', { parent: 4, org: 'Madagascar', discipline: 'Green', start: '2027-02-01', end: '2028-05-31', status: 'Not Started' }),
  A(7, 'Highlighter Tower', { org: 'Madagascar', discipline: 'Green', start: '2026-01-15', end: '2028-03-31', progress: 79 }),
  A(8, 'Tower 2', { parent: 7, discipline: 'Green', start: '2026-03-26', end: '2028-07-15', progress: 26 }),
  A(9, 'Level 2 fit-out', { parent: 8, discipline: 'Green', start: '2026-09-01', end: '2027-09-30', progress: 12 }),
  A(10, 'Electrical', { parent: 9, discipline: 'Cabling', start: '2026-09-15', end: '2027-04-30', progress: 8, zones: ['z4'] }),
  A(11, 'Light fitting', { parent: 10, discipline: 'Cabling', start: '2026-12-01', end: '2027-02-20', status: 'Not Started' }),
  A(12, 'Relief Center', { org: 'Madagascar', discipline: 'Green', start: '2022-02-25', end: '2026-01-19', progress: 100, status: 'Completed' }),
  A(13, 'Chocolate supply', { org: 'Swan Inc.', discipline: 'Chocolate', start: '2026-12-07', end: '2027-04-11', progress: 15, zones: ['z5'] }),
  A(14, 'Electricity Line', { discipline: 'Cabling', start: '2026-11-16', end: '2027-08-27', progress: 22, zones: ['z12'] }),
  A(15, 'Activity 80', { discipline: 'Cabling', start: '2026-10-20', end: '2026-12-31', progress: 64, zones: ['z6'] }),
  A(16, 'Activity 83', { discipline: 'Cabling', start: '2026-10-21', end: '2027-01-15', progress: 70, zones: ['z8'] }),
  A(17, 'Activity 84', { discipline: 'Cabling', start: '2026-10-21', end: '2027-01-29', progress: 55, zones: ['z2', 'z1'] }),
  A(18, 'Activity 85', { discipline: 'Cabling', start: '2026-10-26', end: '2027-02-12', progress: 40 }),
  A(19, 'Activity 87', { discipline: 'Cabling', start: '2026-11-02', end: '2027-02-26', progress: 30 }),
  A(20, 'Activity 93', { discipline: 'Cabling', start: '2027-01-04', end: '2027-04-30', status: 'Not Started' }),
  A(21, 'Activity 103', { discipline: 'Cabling', start: '2027-02-01', end: '2027-06-30', status: 'Not Started' }),
  A(22, 'Activity 104', { discipline: 'Carpentry', start: '2027-03-01', end: '2027-09-30', status: 'Not Started', zones: ['z7'] }),
  A(23, 'Activity 107', { discipline: 'Carpentry', start: '2027-04-05', end: '2027-10-29', status: 'Not Started', zones: ['z13'] }),
  A(24, 'Scaffolding east facade', { discipline: 'Carpentry', start: '2026-08-03', end: '2029-03-30', progress: 5, zones: ['z11'] }),
  A(25, 'B07_Lüftung Technikzentrale UG01 – Montage Kanalnetz und Brandschutzklappen', { discipline: 'Green', start: '2026-08-20', end: '2027-02-12', progress: 44, zones: ['z4'] }),
  A(26, 'Final cleaning', { start: '2027-05-03', end: '2027-07-30', status: 'Not Started' }),
];

// ---------- every floor has zones: the hero floor is hand-made, others are generated (same plan image in the demo) ----------
const isHero = (sid, b, f) => sid === HERO.site && b === HERO.b && f === HERO.f;
const ZNAMES = { 'Material Entry': 'Material entry', 'Storage Area': 'Storage area', Handover: 'Handover area', 'Work Area': 'Work area', Logistics: 'Logistics area',
  'Pre-assembly': 'Pre-assembly', Equipment: 'Equipment area', Disposal: 'Waste containers', 'Escape Route': 'Escape route', 'Transport Route': 'Transport route',
  'Restricted Zone': 'Restricted zone', Safety: 'Safety point', Facility: 'Technical room', 'Mobile Equipment': 'Mobile crane', 'Construction Section': 'Section' };
const ZCOL = { 'Material Entry': '#808080', 'Storage Area': '#4295FF', Handover: '#808080', 'Work Area': '#4295FF', Logistics: '#E08A00', 'Pre-assembly': '#E08A00', Equipment: '#9E4BFF',
  Disposal: '#2E7D32', 'Escape Route': '#D82034', 'Transport Route': '#00897B', 'Restricted Zone': '#D82034', Safety: '#2E7D32', Facility: '#9E4BFF', 'Mobile Equipment': '#C2185B', 'Construction Section': '#4295FF' };
function seeded(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
const FDATA = {};
function floorData(sid, b, f) {
  const key = sid + '|' + b + '|' + f; if (FDATA[key]) return FDATA[key];
  if (isHero(sid, b, f)) return FDATA[key] = { hero: true, zones: ZONES, acts: ACTS };
  const site = SITES.find(s => s.id === sid), fl = site && buildings(site).find(x => x.name === b)?.floors.find(x => x.name === f), n = fl ? fl.zones : 0;
  const R = seeded(key), pick = a => a[Math.floor(R() * a.length)], types = Object.keys(ZNAMES), used = {};
  // 4 × 4 grid inside the drawing (plan 702 × 696), one zone per cell, shuffled
  const cells = [...Array(16).keys()].sort(() => R() - .5), zones = [];
  for (let i = 0; i < Math.min(n, 16); i++) {
    const c = cells[i], cx = 150 + (c % 4) * 125, cy = 160 + Math.floor(c / 4) * 102, t = pick(types); used[t] = (used[t] || 0) + 1;
    const shp = R() < .4 ? { k: 'circle', cx: cx + 60, cy: cy + 48, r: 26 + Math.round(R() * 16) } : { k: 'rect', x: cx + 8 + Math.round(R() * 12), y: cy + 8 + Math.round(R() * 10), w: 70 + Math.round(R() * 30), h: 40 + Math.round(R() * 34) };
    const st = site.start > '2026-10-01' ? site.start : '2026-10-01', en = site.end;
    zones.push({ id: 'z' + (i + 1), no: i + 1, name: ZNAMES[t], k: used[t], type: t,
      status: pick(['In Progress', 'Preparation', '', 'In Progress']), org: pick(['', ...ORGS.slice(0, 4)]), color: ZCOL[t], layer: 'LB', shapes: [shp],
      start: st < en ? st : site.start, end: en, locked: R() < .15, person: NOP(), files: [], notes: '', desc: '' });
  }
  zones.forEach(z => { if (used[z.type] > 1) z.name += ' ' + String.fromCharCode(64 + z.k); delete z.k; }); // letters only when a type repeats
  const acts = structuredClone(ACTS); acts.forEach(a => a.zones = []);
  zones.forEach(z => { const k = 1 + Math.floor(R() * 2); for (let j = 0; j < k; j++) { const a = pick(acts); if (!a.zones.includes(z.id)) a.zones.push(z.id); } });
  return FDATA[key] = { hero: false, zones, acts };
}
