/* LIM DMS · demo data: data() copied unchanged from the reference
   AmLog/References/Design - DMS – Documents with Imports (proposed).html */
function buildData() {
    const siteImports = [
      { id: 'z1', floor: 'OG2', name: 'DC30_OG02_lagerzonen.json', ext: 'JSON', ft: 'json', tone: 'ok', tag: 'Imported', summary: '24 zones', by: 'Johannes Römpp', on: '30.11.2026 13:06', size: '58 KB', latest: true,
        facts: [['Zones in file', '24'], ['Zones created', '3'], ['Zones updated', '21'], ['Zones not imported', '0']] },
      { id: 'z4', floor: 'OG2', name: 'DC30_OG02_zones.json', ext: 'JSON', ft: 'json', tone: 'ok', tag: 'Imported', summary: '21 zones', by: 'Syed Hassan', on: '18.11.2026 10:24', size: '51 KB',
        facts: [['Zones in file', '21'], ['Zones created', '21'], ['Zones updated', '0'], ['Zones not imported', '0']] },
      { id: 'z2', floor: 'OG3', name: 'DC30_OG03_lagerzonen.json', ext: 'JSON', ft: 'json', tone: 'ok', tag: 'Imported', summary: '19 zones', by: 'Johannes Römpp', on: '30.11.2026 13:06', size: '47 KB', latest: true,
        facts: [['Zones in file', '19'], ['Zones created', '19'], ['Zones updated', '0'], ['Zones not imported', '0']] },
      { id: 'z3', floor: 'OG1', name: 'DC30_OG01_lagerzonen.json', ext: 'JSON', ft: 'json', tone: 'warn', tag: 'Imported with faulty rows', summary: '30 of 32 zones', by: 'Johannes Römpp', on: '30.11.2026 13:06', size: '66 KB', latest: true,
        facts: [['Zones in file', '32'], ['Zones created', '4'], ['Zones updated', '26'], ['Zones not imported', '2']] },
      { id: 'z5', floor: 'DA01', name: 'DC30_DA01_zones.json', ext: 'JSON', ft: 'json', tone: 'ok', tag: 'Imported', summary: '8 zones', by: 'Syed Hassan', on: '18.11.2026 10:21', size: '19 KB', latest: true,
        facts: [['Zones in file', '8'], ['Zones created', '8'], ['Zones updated', '0'], ['Zones not imported', '0']] }
    ];
    const floorNames = ['DA01', 'EG', 'OG1', 'OG2', 'OG3'];
    const up = (id, name, ext, ft, by, on, size) => ({ id: id, uploaded: true, name: name, ext: ext, ft: ft, tone: 'neutral', tag: 'Uploaded', summary: 'Uploaded file', by: by, on: on, size: size, facts: [['Type', 'Uploaded file'], ['Rename / remove', 'Allowed for the uploader']] });
    const demoUploads = {
      rz31: [up('u1', 'RZ31_Baustelleneinrichtungsplan.pdf', 'PDF', 'pdf', 'Syed Hassan', '26.11.2026 15:40', '4.2 MB'), up('u2', 'RZ31_Fassade_Nord.jpg', 'JPG', 'jpg', 'Johannes Römpp', '21.11.2026 09:12', '3.6 MB')],
      'fl-OG1': [up('u3', 'OG1_Fotodoku_KW48.jpg', 'JPG', 'jpg', 'Johannes Römpp', '27.11.2026 11:05', '2.8 MB')],
      'fl-OG2': [up('u4', 'OG2_Brandschutzplan.pdf', 'PDF', 'pdf', 'Syed Hassan', '19.11.2026 14:22', '1.9 MB')]
    };
    const plans = ['OG1', 'OG2', 'OG3'].map((f, i) => ({ id: 'p' + f, floor: f, fixed: true, plan: true, name: 'DC30_OG0' + (i + 1) + '_A4_Lagerzonen.svg', ext: 'SVG', ft: 'svg', tone: 'neutral', tag: 'Floor plan', summary: 'Base layer of ' + f, by: 'Johannes Römpp', on: '30.11.2026 13:00', size: ['2.9 MB', '2.7 MB', '3.1 MB'][i], facts: [['Used as', 'Base layer'], ['Floor', f], ['Rename / remove', 'Not allowed (floor file)']] }));
    const out = {
      imports: {
        title: 'Imports', parent: 'root', isSystem: true, canAdd: false, hasInfo: true, hasFolders: true, hasFiles: false,
        crumbs: ['Documents', 'Imports'], path: 'Imports',
        info: 'System folder for the whole project. Every successful Excel schedule import is stored here automatically.',
        folders: [{ id: 'schedule', name: 'Schedule imports', meta: '4 files' }],
        items: []
      },
      schedule: {
        title: 'Schedule imports', parent: 'imports', isSystem: true, canAdd: false, hasInfo: true, hasFolders: false, hasFiles: true,
        crumbs: ['Documents', 'Imports', 'Schedule imports'], path: 'Imports › Schedule imports',
        colStatus: 'Status', colBy: 'Imported by', colOn: 'Imported on', factsTitle: 'Import summary', sortNote: 'Newest first',
        info: 'Excel files from Planning › Import activities are saved here after a successful import. Failed imports are not stored. A re-import adds a new file and never overwrites an earlier one. Files can be renamed but not removed.',
        items: [
          { id: 's1', imported: true, name: 'DC30_Terminplan_Rev07.xlsx', ext: 'XLS', ft: 'xls', tone: 'ok', tag: 'Imported', summary: '412 rows imported · 0 faulty', by: 'Johannes Römpp', on: '28.11.2026 14:32', size: '1.8 MB', latest: true,
            facts: [['Sheet', 'Terminplan'], ['Rows in file', '412'], ['New activities', '14'], ['Updated activities', '398'], ['Faulty rows (not imported)', '0']] },
          { id: 's2', imported: true, name: 'DC30_Terminplan_Rev06.xlsx', ext: 'XLS', ft: 'xls', tone: 'warn', tag: 'Imported with faulty rows', summary: '398 rows imported · 6 faulty', by: 'Johannes Römpp', on: '14.11.2026 09:05', size: '1.7 MB',
            facts: [['Sheet', 'Terminplan'], ['Rows in file', '404'], ['New activities', '27'], ['Updated activities', '371'], ['Faulty rows (not imported)', '6']] },
          { id: 's3', imported: true, name: 'DC30_Terminplan_Rev05.xlsx', ext: 'XLS', ft: 'xls', tone: 'ok', tag: 'Imported', summary: '371 rows imported · 0 faulty', by: 'Syed Hassan', on: '30.10.2026 17:20', size: '1.6 MB',
            facts: [['Sheet', 'Terminplan'], ['Rows in file', '371'], ['New activities', '16'], ['Updated activities', '355'], ['Faulty rows (not imported)', '0']] },
          { id: 's4', imported: true, name: 'DC30_Terminplan_Baseline.xlsx', ext: 'XLS', ft: 'xls', tone: 'ok', tag: 'Imported', summary: '355 rows imported · 0 faulty', by: 'Johannes Römpp', on: '02.10.2026 11:10', size: '1.4 MB',
            facts: [['Sheet', 'Baseline'], ['Rows in file', '355'], ['New activities', '355'], ['Updated activities', '0'], ['Faulty rows (not imported)', '0']] }
        ]
      },
      rz31: {
        title: 'RZ31', parent: 'dc30', isBuilding: true, canAdd: true, hasFolders: true, hasFiles: true,
        crumbs: ['Documents', 'DC30', 'RZ31'], path: 'DC30 › RZ31',
        colStatus: 'Type', colBy: 'Created by', colOn: 'Created on', factsTitle: 'Details', sortNote: '',
        hasInfo: true,
        info: 'Floor plans and zone imports are stored in their floor folders. This building folder only keeps files that users upload here.',
        emptyTitle: 'No files uploaded to RZ31', emptyText: 'Use New to upload files for the building. Floor plans and zone imports live in the floor folders above.',
        folders: floorNames.map((f) => { const n = siteImports.filter((z) => z.floor === f).length; const p = plans.filter((x) => x.floor === f).length; const parts = []; if (p) parts.push('Floor plan'); if (n) parts.push(n + (n === 1 ? ' zone import' : ' zone imports')); return { id: 'fl-' + f, name: f, meta: parts.length ? parts.join(' · ') : 'Empty' }; }),
        items: demoUploads.rz31
      },
      root: {
        title: 'Documents', parent: null, canAdd: true, hasInfo: false, hasFolders: true, hasFiles: false,
        crumbs: ['Documents'], path: 'Documents',
        folders: [{ id: 'imports', name: 'Imports', meta: 'System folder' }, { id: 'dc30', name: 'DC30', meta: 'Site' }],
        items: []
      },
      dc30: {
        title: 'DC30', parent: 'root', canAdd: true, hasInfo: false, hasFolders: true, hasFiles: true,
        crumbs: ['Documents', 'DC30'], path: 'DC30',
        colStatus: 'Type / status', colBy: 'Added by', colOn: 'Added on', factsTitle: 'Details', sortNote: 'Newest first',
        emptyTitle: 'No files uploaded to DC30', emptyText: 'Use New to upload files for the site.',
        folders: [{ id: 'rz31', name: 'RZ31', meta: 'Building · 5 floors' }, { id: 'b-RZ32', name: 'RZ32', meta: 'Building' }, { id: 'b-RZ33', name: 'RZ33', meta: 'Building' }, { id: 'b-VW', name: 'VW', meta: 'Building' }],
        items: [up('u5', 'DC30_Lageplan_Gesamt.pdf', 'PDF', 'pdf', 'Johannes Römpp', '10.11.2026 08:45', '5.4 MB')]
      }
    };
    ['RZ32', 'RZ33', 'VW'].forEach((b) => {
      out['b-' + b] = {
        title: b, parent: 'dc30', isBuilding: true, canAdd: true, hasInfo: false, hasFolders: false, hasFiles: true,
        crumbs: ['Documents', 'DC30', b], path: 'DC30 › ' + b,
        colStatus: 'Type / status', colBy: 'Added by', colOn: 'Added on', factsTitle: 'Details', sortNote: '',
        emptyTitle: 'No files in ' + b + ' yet', emptyText: 'Floors and files for this building are not filled in for this prototype. Use New to try an upload.',
        items: []
      };
    });
    floorNames.forEach((f) => {
      out['fl-' + f] = {
        title: f, parent: 'rz31', isFloor: true, canAdd: true, hasInfo: true, hasFolders: false, hasFiles: true,
        crumbs: ['Documents', 'DC30', 'RZ31', f], path: 'DC30 › RZ31 › ' + f,
        colStatus: 'Type / status', colBy: 'Added by', colOn: 'Added on', factsTitle: 'Details', sortNote: 'Floor plan first, then newest import',
        emptyTitle: 'No files for ' + f + ' yet', emptyText: 'The floor plan and zone JSON files imported for this floor will appear here.',
        info: 'Everything for this floor is stored here: its floor plan and every zone JSON file imported for it. Only successful imports are saved; "Latest" marks the file currently applied. Import files can be renamed but not removed.',
        items: plans.filter((x) => x.floor === f).concat(siteImports.filter((z) => z.floor === f).map((z) => Object.assign({ imported: true }, z)), demoUploads['fl-' + f] || [])
      };
    });
    return out;
  }
