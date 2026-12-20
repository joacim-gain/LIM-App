// LIM Site · Revamp proposal — data mirrors LIM stage project "Amazon" (read 2026-12-20):
// 13 sites with dates, location, organisation, pinned (IsFavorite); shape categories Building / Boundary / Gates / Logistic platform;
// floors with real zone counts; Tet Floor zones with every field (type, status, org, dates, duration, lock, colour, legend no., files, person, description, notes, layer).
// Only the floor-plan image and the Tet Floor activity list are demo stand-ins (the real drawing is client data).
const TODAY = '2026-12-20';
const F = (name, zones) => ({ name, zones });
const SH = (cat, name, floors = [], o = {}) => Object.assign({ cat, name, floors: floors.map(f => F(...f)) }, o);
const SITES = [
  { id: 'admin', name: 'Admin Site', start: '2025-12-01', end: '2028-12-31', loc: '', ll: null, org: '', shapes: [] },
  { id: 'avebida', name: 'Avebida', start: '2026-10-01', end: '2028-12-31', pinned: true, org: '', color: '#FFE71B',
    loc: 'Messeplatz, 4058 Basel, Schweiz', ll: [47.5629, 7.6005],
    shapes: [SH('Logistic platform', 'Shape 1'), SH('Gates', 'Shape 2'), SH('Building', 'Building A', [['Tet Floor', 5], ['OG01', 0]])] },
  { id: 'bridge', name: 'Bridge Skeleton', start: '2021-01-01', end: '2028-12-31', pinned: true, org: 'Wooders Tent',
    loc: 'Arnulfstraße, 80335 München, Deutschland', ll: [48.1426, 11.553],
    shapes: [SH('Building', 'Site Area', [['Storage Room 1', 3], ['Workers Corner', 1]], { storeys: 46, basements: 2 }),
      SH('Building', 'Admin Building Area', [['A flo@R', 1], ['Floor Apex', 0], ['Floor-01042026', 3], ['#Floor', 0], ['Floor-1', 6], ['Floor-2', 3], ['Floor-3(Admin Level)', 7], ['Floor-99', 0], ['SVGZ Floor Plan 1', 2], ['OG01', 39]], { storeys: 21, basements: 4 }),
      SH('Building', 'Bridge Maintenance Building-A', [['Level-1', 1], ['Level 2', 1]]),
      SH('Boundary', 'Boundary for Construction Site'), SH('Gates', 'gatees')] },
  { id: 'collab', name: 'Collab Site', start: '2026-11-15', end: '2027-01-30', loc: '', ll: null, org: '', shapes: [] },
  { id: 'colony', name: 'Colony Site', start: '2026-01-12', end: '2026-01-12', org: 'Wooders Tent', loc: 'Schweiz', ll: [47.4617142, 8.5508599],
    shapes: [SH('Building', 'Building-1', [['1st-Floor', 2]], { storeys: 12 })] },
  { id: 'cricket', name: 'Cricket Stadium', start: '2021-01-01', end: '2027-12-13', org: 'Wooders Tent',
    loc: 'Prater, 1020 Wien, Österreich', ll: [48.2167, 16.3958],
    shapes: [SH('Building', 'ASDF 1', [['WEBp Floor 1', 1], ['SVGZ Floor 2', 2], ['Floor 45', 3], ['Test Floor', 1]], { storeys: 23, basements: 1 }), SH('Gates', 'XCVB 1')] },
  { id: 'green', name: 'Green Road', start: '2022-02-25', end: '2026-01-19', org: 'Wooders Tent',
    loc: 'Quai Perrache, 69002 Lyon, France', ll: [45.7485, 4.826],
    shapes: [SH('Building', 'Maintenance Building', [['Floor 17/8', 2], ['AB4/2', 0], ['Floor 17/9', 0]])] },
  { id: 'hsp', name: 'HSP', start: '2026-10-26', end: '2026-10-26', org: 'Madagascar', loc: 'Bahnhofplatz, 8001 Zürich, Schweiz', ll: [47.3780356, 8.5403767],
    shapes: [SH('Building', 'F5', [['F1', 2]]), SH('Gates', 'R5')] },
  { id: 'playground', name: 'Playground Site', start: '2026-03-26', end: '2028-07-15', org: 'Wooders Tent',
    loc: 'Mercedesstraße, 70372 Stuttgart, Deutschland', ll: [48.7924, 9.2324],
    shapes: [SH('Building', 'Playground Office Building', [['Floor-1', 5], ['Floor A4', 2], ['Test Floor Yt', 9], ['Test Floor JRT', 3], ['JR Floor 1', 1]], { storeys: 21, basements: 3 })] },
  { id: 'siteab', name: 'Site AB', start: '2021-01-01', end: '2028-03-26', org: 'Madagascar', loc: 'Zürich, Schweiz', ll: [47.3768866, 8.541694],
    shapes: [SH('Building', 'Court', [['F45', 2], ['F 56', 7], ['F 34', 3], ['F 89', 1], ['F 001', 1], ['14/9 Floor', 4], ['16/9 Floor', 3], ['16/9-a', 0]], { storeys: 3, basements: 2 })] },
  { id: 'sitedemo', name: 'Site Demo', start: '2021-01-01', end: '2027-12-31', org: 'Wooders Tent', loc: 'Zürich, Schweiz', ll: [47.3792, 8.5446],
    shapes: [SH('Building', 'G9', [['First Floor', 3]]), SH('Boundary', 'KL')] },
  { id: 'test00', name: 'Test Site 00', start: '2026-11-04', end: '2026-11-04', org: 'Wooders Tent', loc: 'Place Kléber, 67000 Strasbourg, France', ll: [48.5834, 7.7459], shapes: [] },
  { id: 'unloading', name: 'Unloading Point Construction', start: '2026-07-29', end: '2026-07-29', org: 'Wooders Tent', loc: 'Innrain, 6020 Innsbruck, Österreich', ll: [47.2627, 11.3846], shapes: [] },
];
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
const ZONES = [
  { id: 'z1', no: 1, name: 'Z003- 1111', type: 'Material Entry', status: 'In Progress', org: 'Abul Khair Abdul Momen Company Limited Corporation', color: '#808080', layer: 'LB',
    shapes: [{ k: 'circle', cx: 300, cy: 420, r: 40 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: { name: '', phone: '', email: '' }, files: [{ n: 'Bild (2).png', t: 'image' }], notes: '', desc: 'csdd asdsadcsdd asdsadcsdd asdsadcsdd asdsadcsdd asdsadcsdd asdsadcsdd asdsadcsdd asd' },
  { id: 'z2', no: 2, name: 'AAAAAA', type: 'Material Entry', status: 'Preparation', org: 'Madagascar', color: '#808080', layer: 'LB',
    shapes: [{ k: 'rect', x: 400, y: 470, w: 46, h: 40 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: { name: 'Peas', phone: '0172•••••05', email: 'peas@yopmail.com' },
    files: [{ n: 'cavman.jpeg', t: 'image', src: 'assets/zone/photo1.jpg' }, { n: 'AI-2.jpg', t: 'image', src: 'assets/zone/photo2.jpg' }, { n: 'llm-part-2-sft-exam-quiz.pdf', t: 'pdf' }, { n: 'llm-part-1-pretraining-exam-quiz.pdf', t: 'pdf' }],
    notes: '', desc: 'ABC SSS SSS QQ' },
  { id: 'z3', no: 3, name: 'aaaaa', type: 'Handover', status: 'In Progress', org: 'Abul Khair Abdul Momen Company Limited Corporation', color: '#808080', layer: 'L5',
    shapes: [{ k: 'circle', cx: 520, cy: 245, r: 40 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: { name: '', phone: '', email: '' }, files: [], notes: '', desc: 'QQQQQQQQQQQQQQQQQQQQ' },
  { id: 'z4', no: 4, name: 'Anlage', type: 'Facility', status: '', org: '', color: '#9E4BFF', layer: 'LB',
    shapes: [{ k: 'rect', x: 520, y: 220, w: 120, h: 190 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: { name: '', phone: '', email: '' }, files: [], notes: '', desc: '' },
  { id: 'z5', no: 5, name: 'Mobile eqp', type: 'Mobile Equipment', status: '', org: '', color: '#C2185B', layer: 'LB',
    shapes: [{ k: 'circle', cx: 215, cy: 270, r: 92 }], start: '2026-10-01', end: '2028-12-31', locked: false,
    person: { name: '', phone: '', email: '' }, files: [{ n: '88b2fd26-2e2f-42c5-9fbc-b242d8fe4448.png', t: 'image' }, { n: 'agentic flow.png', t: 'image' }], notes: '', desc: '' },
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
  A(14, 'Electricity Line', { discipline: 'Cabling', start: '2026-11-16', end: '2027-08-27', progress: 22 }),
  A(15, 'Activity 80', { discipline: 'Cabling', start: '2026-10-20', end: '2026-12-31', progress: 64 }),
  A(16, 'Activity 83', { discipline: 'Cabling', start: '2026-10-21', end: '2027-01-15', progress: 70 }),
  A(17, 'Activity 84', { discipline: 'Cabling', start: '2026-10-21', end: '2027-01-29', progress: 55, zones: ['z2', 'z1'] }),
  A(18, 'Activity 85', { discipline: 'Cabling', start: '2026-10-26', end: '2027-02-12', progress: 40 }),
  A(19, 'Activity 87', { discipline: 'Cabling', start: '2026-11-02', end: '2027-02-26', progress: 30 }),
  A(20, 'Activity 93', { discipline: 'Cabling', start: '2027-01-04', end: '2027-04-30', status: 'Not Started' }),
  A(21, 'Activity 103', { discipline: 'Cabling', start: '2027-02-01', end: '2027-06-30', status: 'Not Started' }),
  A(22, 'Activity 104', { discipline: 'Carpentry', start: '2027-03-01', end: '2027-09-30', status: 'Not Started' }),
  A(23, 'Activity 107', { discipline: 'Carpentry', start: '2027-04-05', end: '2027-10-29', status: 'Not Started' }),
  A(24, 'Weird Activity', { start: '2026-08-03', end: '2029-03-30', progress: 5 }),
  A(25, 'B07_Lüftung Technikzentrale UG01 – Montage Kanalnetz und Brandschutzklappen', { discipline: 'Green', start: '2026-08-20', end: '2027-02-12', progress: 44 }),
  A(26, 'asg agsgag', { start: '2027-05-03', end: '2027-07-30', status: 'Not Started' }),
];
