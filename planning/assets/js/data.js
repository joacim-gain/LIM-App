/* Demo data — taken from the live LIM app recording (project "Amazon").
   Names, organizations, floors, sites, dates and progress come from the recording.
   Where the recording only showed a truncated value ("Furniture Migra…"), the
   value is completed here and marked with  // completed  so it can be swapped for API data. */
window.LIM_DATA = (function () {
  // Today = the viewer's current date (olive line). Last updated = when the planning data was last
  // updated (red line, "Last updated on: 27.10.2026" in the live app).
  const now = new Date();
  const TODAY = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  // cat: row category from the legend → criticalDate | volNormal | volCritical | other (lavender rows in the live app)
  const A = (id, name, o) => Object.assign({
    id, name, parent: null, org: 'Not Available', discipline: '', floors: [], site: '', building: '', zones: [], phase: '', subPhase: '',
    start: '', end: '', prevStart: '', prevEnd: '', progress: 0, cat: '', volumeActual: 0, staff: 0, logisticPath: '', logisticCategory: '',
    clientName: '', status: 'In Progress', material: '', data: ['', '', '', '', ''], outline: '', criticalDate: '', criticalReason: '', constructionLevel: '', notes: [],
  }, o);

  const ACTIVITIES = [
    A('a1', 'Activity-1', { floors: ['Floor-1', 'Floor-2'], site: 'Bridge Skeleton', start: '2026-10-07', end: '2027-12-12', progress: 5 }),
    A('a2', 'Activity-2', { floors: ['Floor-01042026'], site: 'Admin Site', start: '2026-01-28', end: '2026-11-04', progress: 97, cat: 'criticalDate', criticalDate: '2026-11-04' }),
    A('a3', 'Date Activity', { floors: ['Floor-1', 'Floor-2', 'Floor-01042026', 'F 89', '16/9 Floor', '14/9 Floor'], site: 'Bridge Skeleton', building: 'Admin Building Area, Court', zones: ['SD1', 'tyy'],
      start: '2023-08-24', end: '2028-03-26', prevStart: '2024-01-28', prevEnd: '2028-03-26', progress: 69, criticalDate: '2026-01-15' }),
    A('a4', 'Wood Cutting', { floors: ['Level-1', 'Floor-1'], site: 'Bridge Skeleton', start: '2021-01-01', end: '2026-01-17', progress: 100 }),
    A('a5', 'Furniture Migration' /* completed */, { org: 'Wooders Team' /* completed */, floors: ['Level-1', 'Storage'], site: 'Bridge Skeleton', start: '2026-01-01', end: '2027-11-30', progress: 43 }),
    A('a6', 'Blah Activity', { org: 'Madagascar', floors: ['Floor-1', 'Floor-2'], site: 'Admin Site', start: '2026-02-01', end: '2026-12-31', progress: 80 }),
    A('a61', 'Sub of Blah', { parent: 'a6', org: 'Madagascar', site: 'Bridge Skeleton', start: '2026-01-25', end: '2026-12-24', progress: 82 }),
    A('a7', 'Tree House Activity' /* completed */, { floors: ['Level-1', 'Storage'], site: 'Bridge Skeleton', start: '2026-10-07', end: '2027-03-05', progress: 13 }),
    A('a71', 'Roof top Improvement' /* completed */, { parent: 'a7', floors: ['16/9 Floor'], site: 'Bridge Skeleton', start: '2026-02-01', end: '2026-06-30', progress: 100 }),
    A('a72', 'Wooden window' /* completed */, { parent: 'a7', org: 'Madagascar', floors: ['Floor-1', '14/9 Floor'], site: 'Bridge Skeleton', start: '2026-01-29', end: '2027-10-19', progress: 43, cat: 'volNormal' }),
    A('a8', 'Local Court for Madagascar' /* completed */, { org: 'Madagascar', floors: ['F45'], site: 'Site AB', start: '2021-06-03', end: '2022-12-13', progress: 100, cat: 'criticalDate', criticalDate: '2022-12-13' }),
    A('a81', 'Court A', { parent: 'a8', org: 'Madagascar', floors: ['F45'], site: 'Site AB', start: '2025-01-31', end: '2027-12-31', progress: 60, cat: 'criticalDate', criticalDate: '2027-12-31' }),
    A('a9', 'District Court Office' /* completed */, { org: 'Madagascar', floors: ['F45'], site: 'Site AB', start: '2024-05-21', end: '2027-10-06', progress: 72, cat: 'volNormal' }),
    A('a10', 'Door Build for Tower' /* completed */, { org: 'Madagascar', floors: ['Level-1', 'Floor-1'], site: 'Bridge Skeleton', start: '2023-01-16', end: '2023-06-15', progress: 100, cat: 'volNormal' }),
    A('a11', 'Relief Center', { org: 'Madagascar', floors: ['Floor-3(A)'], site: 'Bridge Skeleton', start: '2022-02-25', end: '2026-01-19', progress: 100, cat: 'volNormal' }),
    A('a12', 'Chocolate supply' /* completed */, { org: 'Swan Inc.', floors: ['Level-1', 'Floor-1'], site: 'Bridge Skeleton', start: '2023-01-05', end: '2025-04-11', progress: 100 }),
    A('a13', 'Highlighter Tower' /* completed */, { org: 'Madagascar', start: '2024-06-18', end: '2027-06-13', progress: 79, cat: 'volNormal' }),
    A('a131', 'Tower 2', { parent: 'a13', floors: ['Floor-1'], site: 'Playground' /* completed */, start: '2026-03-26', end: '2028-07-15', progress: 26 }),
    A('a80', 'Activity 80', { floors: ['Storage'], site: 'Bridge Skeleton', start: '2026-10-20', end: '2026-11-03', progress: 36, cat: 'other' }),
    A('a81b', 'Activity 81', { site: 'Admin Site', start: '2026-10-21', end: '2026-11-04', progress: 38, cat: 'other' }),
    A('a82', 'Activity 82', { site: 'Admin Site', start: '2026-10-21', end: '2026-11-04', progress: 38, cat: 'other' }),
    A('a83', 'Activity 83', { site: 'Admin Site', start: '2026-10-21', end: '2026-11-04', progress: 38, cat: 'other' }),
    A('a84', 'Activity 84', { floors: ['Storage'], site: 'Admin Site', start: '2026-10-21', end: '2026-11-04', progress: 38, cat: 'other' }),
    // more sample activities (2026-12-17) so the list scrolls and the count bar can be checked
    A('a90', 'Warehouse Block C', { org: 'Swan Inc.', discipline: 'Logistics', floors: ['Level-1', 'Level-2'], site: 'Bridge Skeleton', start: '2026-04-01', end: '2027-03-31', progress: 42, cat: 'volNormal' }),
    A('a901', 'Racking Install', { parent: 'a90', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-04-01', end: '2026-08-30', progress: 90 }),
    A('a902', 'Loading Dock', { parent: 'a90', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-06-15', end: '2026-12-20', progress: 55 }),
    A('a903', 'Fire Protection', { parent: 'a90', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-09-01', end: '2027-03-31', progress: 10 }),
    A('a9021', 'Dock Levellers', { parent: 'a902', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-06-15', end: '2026-07-20', progress: 100 }),
    A('a9022', 'Dock Shelters', { parent: 'a902', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-07-01', end: '2026-08-10', progress: 100 }),
    A('a9023', 'Canopy Steel', { parent: 'a902', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-07-10', end: '2026-09-05', progress: 85 }),
    A('a9024', 'Apron Slab', { parent: 'a902', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-08-01', end: '2026-09-30', progress: 70 }),
    A('a9025', 'Dock Lighting', { parent: 'a902', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-09-01', end: '2026-10-15', progress: 60 }),
    A('a9026', 'Bollards & Guards', { parent: 'a902', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-09-15', end: '2026-10-30', progress: 45 }),
    A('a9027', 'Door Controls', { parent: 'a902', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-10-01', end: '2026-11-30', progress: 30 }),
    A('a9028', 'Dock Handover', { parent: 'a902', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-12-01', end: '2026-12-20', progress: 0 }),
    A('a90231', 'Columns', { parent: 'a9023', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-07-10', end: '2026-08-01', progress: 100 }),
    A('a90232', 'Roof Beams', { parent: 'a9023', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-08-01', end: '2026-08-20', progress: 90 }),
    A('a90233', 'Cladding', { parent: 'a9023', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-08-15', end: '2026-09-05', progress: 60 }),
    A('a902311', 'Base Plates', { parent: 'a90231', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-07-10', end: '2026-07-20', progress: 100 }),
    A('a902312', 'Column Erection', { parent: 'a90231', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-07-18', end: '2026-07-28', progress: 100 }),
    A('a902313', 'Bolting & Grout', { parent: 'a90231', org: 'Swan Inc.', floors: ['Level-1'], site: 'Bridge Skeleton', start: '2026-07-25', end: '2026-08-01', progress: 100 }),
    A('a9031', 'Sprinkler Zone A', { parent: 'a903', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-10-01', end: '2027-01-31', progress: 35 }),
    A('a9032', 'Sprinkler Zone B', { parent: 'a903', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-12-01', end: '2027-03-15', progress: 5 }),
    A('a90311', 'Riser 1', { parent: 'a9031', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-10-01', end: '2026-12-15', progress: 70 }),
    A('a90312', 'Riser 2', { parent: 'a9031', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-11-15', end: '2027-01-31', progress: 20 }),
    A('a903111', 'Main Pipe', { parent: 'a90311', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-10-01', end: '2026-10-31', progress: 100 }),
    A('a903112', 'Branch Lines', { parent: 'a90311', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-11-01', end: '2026-12-05', progress: 80 }),
    A('a903113', 'Sprinkler Heads', { parent: 'a90311', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-11-20', end: '2026-12-15', progress: 40 }),
    A('a903114', 'Pressure Test', { parent: 'a90311', org: 'Swan Inc.', floors: ['Level-2'], site: 'Bridge Skeleton', start: '2026-12-10', end: '2026-12-15', progress: 0 }),
    A('a91', 'Facade Glazing', { org: 'Wooders Teak', discipline: 'Facade', floors: ['Floor-1', 'Floor-2'], site: 'Admin Site', start: '2026-05-10', end: '2027-01-25', progress: 33 }),
    A('a92', 'HVAC Ducting', { org: 'Madagascar', discipline: 'Mechanical', floors: ['Floor-3(A)'], site: 'Site AB', start: '2026-07-01', end: '2027-02-28', progress: 24, cat: 'criticalDate', criticalDate: '2027-02-28' }),
    A('a93', 'Electrical Rough-in', { org: 'Madagascar', discipline: 'Electrical', floors: ['Floor-1'], site: 'Site AB', start: '2026-08-12', end: '2026-12-30', progress: 61 }),
    A('a94', 'Plumbing Risers', { org: 'Not Available', discipline: 'Plumbing', floors: ['Level-1', 'Floor-2'], site: 'Bridge Skeleton', start: '2026-03-02', end: '2026-10-30', progress: 100 }),
    A('a95', 'Elevator Shaft', { org: 'Swan Inc.', discipline: 'Structural', floors: ['F45'], site: 'Site AB', start: '2026-01-15', end: '2027-06-30', progress: 47, cat: 'volCritical' }),
    A('a96', 'Roof Waterproofing', { org: 'Wooders Teak', discipline: 'Roofing', floors: ['Roof'], site: 'Admin Site', start: '2026-10-05', end: '2027-01-15', progress: 18 }),
    A('a97', 'Interior Partitions', { org: 'Madagascar', discipline: 'Interior', floors: ['Floor-2'], site: 'Admin Site', start: '2026-11-01', end: '2027-04-30', progress: 6, cat: 'other' }),
    A('a98', 'Site Fencing', { org: 'Not Available', discipline: 'Civil', site: 'Playground', start: '2026-02-01', end: '2026-03-15', progress: 100 }),
    A('a99', 'Landscaping', { org: 'Swan Inc.', discipline: 'Civil', site: 'Playground', start: '2027-02-01', end: '2027-06-30', progress: 0 }),
    A('a100', 'Commissioning', { org: 'Madagascar', discipline: 'Mechanical', floors: ['Floor-1', 'Floor-2', 'Floor-3(A)'], site: 'Site AB', start: '2027-03-01', end: '2027-07-31', progress: 0, cat: 'criticalDate', criticalDate: '2027-07-31' }),
  ];

  // Finish-to-start dependencies (predecessor → successor), as drawn in the live app
  const DEPS = [
    ['a4', 'a3'], ['a3', 'a1'], ['a4', 'a5'], ['a5', 'a6'], ['a6', 'a7'], ['a3', 'a2'],
    ['a8', 'a9'], ['a9', 'a10'], ['a11', 'a13'], ['a12', 'a13'], ['a3', 'a80'],
  ];

  // Assign Zone panel: site → building → floor → zones (values from the live app)
  const ZONES = {
    sites: ['Bridge Skeleton', 'Site AB'],
    buildings: ['Admin Building Area', 'Court'],
    floors: {
      'Floor-1': ['Bedroom Zone Shape', 'Bedroom Zone Shape(1)', 'Bedroom Zone Shape(1)(1)', 'Kitchen Cabinet', 'Lobby'],
      'Floor-2': ['Bedroom Zone Shape', 'Bedroom Zone Shape(1)', 'Bedroom Zone Shape(1)(1)'],
      'Floor-01042026': ['SD1', 'tyy'],
      'F 89': [], '14/9 Floor': [], '16/9 Floor': [],
    },
  };

  const PROJECTS = ['Amazon', 'Site_Roche', 'pRed Basel']; // project switcher; only "Amazon" has demo data

  return { TODAY, ACTIVITIES, DEPS, ZONES, PROJECTS, LAST_UPDATED: '2026-10-27' };
})();
