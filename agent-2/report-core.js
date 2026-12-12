/* STEWRD Fill in a condition report: data, storage, saved reports, entries, camera and exports.
   Kept from the earlier version so saved reports keep working (localStorage keys hcl_v2_*).
   The screens are drawn by report.js, which replaces the rendering functions below. */
'use strict';

/* ═══════════════════════════════════════════════════
   SECTION DEFINITIONS
═══════════════════════════════════════════════════ */
const SECTIONS = [
  {
    id: 1, title: 'Property Details', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg>',
    type: 'form', desc: 'Basic property and inspection information',
    fields: [
      { key: 'address',          label: 'Property Address',       type: 'textarea',  span: 2, req: true },
      { key: 'date',             label: 'Inspection Date',        type: 'date',      req: true },
      { key: 'inspector',        label: 'Inspector Name',         type: 'text',      req: true },
      { key: 'client',           label: 'Client / Owner',         type: 'text' },
      { key: 'buildingType',     label: 'Building Type',          type: 'select',    options: ['—', 'Residential', 'Commercial', 'Industrial', 'Institutional', 'Religious', 'Other'] },
      { key: 'heritageOverlay',  label: 'Heritage Overlay / HO',  type: 'text',      placeholder: 'e.g. HO102' },
      { key: 'constructionYear', label: 'Year Built (approx.)',    type: 'text',      placeholder: 'e.g. 1920' },
      { key: 'storeys',          label: 'No. of Storeys',         type: 'number',    placeholder: '2' },
      { key: 'occupancy',        label: 'Current Occupancy',      type: 'select',    options: ['—', 'Owner-occupied', 'Tenanted', 'Vacant', 'Commercial use', 'Mixed use'] },
      { key: 'constructionType', label: 'Primary Construction',   type: 'text',      placeholder: 'e.g. Brick, Timber frame' },
      { key: 'roofType',         label: 'Roof Type',              type: 'text',      placeholder: 'e.g. Terracotta tile, Corrugated iron' },
      { key: 'notes',            label: 'General Notes',          type: 'textarea',  span: 2 },
    ]
  },
  {
    id: 2, title: 'Electrical', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9.5-12H13L13 2z"/></svg>',
    type: 'form+condition', desc: 'Electrical systems condition and notes',
    condKey: 'overallCondition',
    fields: [
      { key: 'rcdPresent',      label: 'RCD / Safety Switch',     type: 'radio', options: ['Yes', 'No', 'Unknown'] },
      { key: 'meterboard',      label: 'Meterboard Condition',    type: 'text', placeholder: 'e.g. Original fuse board, modern CB panel' },
      { key: 'wiringType',      label: 'Wiring Type',             type: 'text', placeholder: 'e.g. Cloth-sheathed, TPS, conduit' },
      { key: 'lastTestDate',    label: 'Last Electrical Test',    type: 'text', placeholder: 'e.g. 2022 or Unknown' },
      { key: 'externalServices',label: 'External Services',       type: 'text', placeholder: 'Overhead / underground' },
      { key: 'notes',           label: 'Notes & Observations',    type: 'textarea', span: 2 },
    ]
  },
  {
    id: 3, title: 'Plumbing', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c0 0-7 8-7 13a7 7 0 0014 0c0-5-7-13-7-13z"/></svg>',
    type: 'form+condition', desc: 'Plumbing and drainage systems',
    condKey: 'overallCondition',
    fields: [
      { key: 'waterPressure',   label: 'Water Pressure',          type: 'radio', options: ['Good', 'Low', 'Inconsistent', 'Unknown'] },
      { key: 'mainMaterial',    label: 'Pipe Material',           type: 'text', placeholder: 'e.g. Copper, galvanised, PVC' },
      { key: 'hotWaterSystem',  label: 'Hot Water System',        type: 'text', placeholder: 'e.g. Gas storage, electric, solar' },
      { key: 'drainageType',    label: 'Drainage',                type: 'text', placeholder: 'e.g. Sewer, septic' },
      { key: 'visibleLeaks',    label: 'Visible Leaks / Stains',  type: 'radio', options: ['Yes', 'No'] },
      { key: 'notes',           label: 'Notes & Observations',    type: 'textarea', span: 2 },
    ]
  },
  {
    id: 4, title: 'Moisture & Ventilation', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c0 0-6 7-6 12a6 6 0 0012 0c0-5-6-12-6-12z"/><path d="M9 14c0 1.66 1.34 3 3 3"/></svg>',
    type: 'form+condition', desc: 'Dampness, condensation and ventilation assessment',
    condKey: 'overallCondition',
    fields: [
      { key: 'dampnessPresent', label: 'Dampness Present',        type: 'radio', options: ['Yes', 'No', 'Suspected'] },
      { key: 'dampnessType',    label: 'Type of Dampness',        type: 'text', placeholder: 'e.g. Rising damp, condensation, penetrating' },
      { key: 'ventilationType', label: 'Ventilation Type',        type: 'text', placeholder: 'e.g. Natural, mechanical, passive' },
      { key: 'subfloorVent',    label: 'Sub-floor Ventilation',   type: 'radio', options: ['Adequate', 'Inadequate', 'N/A'] },
      { key: 'mouldPresent',    label: 'Mould Present',           type: 'radio', options: ['Yes', 'No'] },
      { key: 'notes',           label: 'Notes & Observations',    type: 'textarea', span: 2 },
    ]
  },
  {
    id: 5, title: 'Hazardous Materials', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    type: 'form+condition', desc: 'Identification of hazardous materials on site',
    condKey: 'riskLevel',
    condOptions: ['Low', 'Medium', 'High', 'Critical'],
    condLabel: 'Overall Risk Level',
    fields: [
      { key: 'asbestos',        label: 'Asbestos / ACM',          type: 'radio', options: ['Present', 'Suspected', 'Not identified', 'Unknown'] },
      { key: 'asbestosNotes',   label: 'Asbestos Notes',          type: 'text', placeholder: 'Location, condition, type if known' },
      { key: 'leadPaint',       label: 'Lead Paint',              type: 'radio', options: ['Present', 'Suspected', 'Not identified', 'Unknown'] },
      { key: 'leadNotes',       label: 'Lead Paint Notes',        type: 'text', placeholder: 'Locations, condition' },
      { key: 'otherHazards',    label: 'Other Hazardous Materials', type: 'text', placeholder: 'e.g. Urea formaldehyde foam, chemical storage' },
      { key: 'remediationReq',  label: 'Remediation Required',    type: 'radio', options: ['Yes — urgent', 'Yes — planned', 'No', 'Further assessment needed'] },
      { key: 'notes',           label: 'Notes & Observations',    type: 'textarea', span: 2 },
    ]
  },
  {
    id: 6, title: 'Structural', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M3 18h18M5 18V8M9 18V8M15 18V8M19 18V8M3 8l9-4 9 4"/></svg>',
    type: 'form+condition', desc: 'Structural integrity and movement assessment',
    condKey: 'overallCondition',
    fields: [
      { key: 'foundationType',  label: 'Foundation Type',         type: 'text', placeholder: 'e.g. Bluestone, concrete slab, stumps' },
      { key: 'foundationCond',  label: 'Foundation Condition',    type: 'radio', options: ['Good', 'Fair', 'Poor', 'Critical'] },
      { key: 'wallConstruction',label: 'Wall Construction',       type: 'text', placeholder: 'e.g. Double brick, timber stud, rendered' },
      { key: 'cracksPresent',   label: 'Cracking Present',        type: 'radio', options: ['None', 'Minor', 'Moderate', 'Significant'] },
      { key: 'crackNotes',      label: 'Crack Description',       type: 'text', placeholder: 'Location, type, width if known' },
      { key: 'movement',        label: 'Evidence of Movement',    type: 'radio', options: ['None', 'Historic / Stable', 'Active'] },
      { key: 'floorCondition',  label: 'Floor Structure',         type: 'radio', options: ['Good', 'Fair', 'Poor', 'Critical', 'N/A'] },
      { key: 'roofStructure',   label: 'Roof Structure',          type: 'radio', options: ['Good', 'Fair', 'Poor', 'Critical'] },
      { key: 'notes',           label: 'Notes & Observations',    type: 'textarea', span: 2 },
    ]
  },
  {
    id: 7, title: 'Exterior Elements', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    type: 'complex', desc: 'Grouped assessment of roof, elevations and external fabric',
    refPrefix: 'EE', locationLabel: 'Location / Element',
    locationPlaceholder: 'e.g. North Elevation, Roof, East Chimney',
  },
  {
    id: 8, title: 'Interior Spaces', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    type: 'complex', desc: 'Room-by-room interior assessment',
    refPrefix: 'RM', locationLabel: 'Room / Space',
    locationPlaceholder: 'e.g. Main Bedroom, Kitchen, Hallway',
  },
  {
    id: 9, title: 'Defects & Repairs', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    type: 'defects', desc: 'Prioritised defect register with repair recommendations',
    refPrefix: 'D', locationLabel: 'Building Element',
    locationPlaceholder: 'e.g. Roof, South Wall, Window 03',
  },
  {
    id: 10, title: 'Overall Summary', icon: '<svg class="sec-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>',
    type: 'summary', desc: 'Final condition overview and recommendations',
    condKey: 'overallCondition',
    fields: [
      { key: 'overallNotes',    label: 'Summary of Findings',     type: 'textarea', span: 2 },
      { key: 'recommendations', label: 'Recommendations',         type: 'textarea', span: 2 },
      { key: 'urgentWorks',     label: 'Urgent Works Required',   type: 'textarea', span: 2 },
      { key: 'nextInspection',  label: 'Recommended Next Inspection', type: 'text', placeholder: 'e.g. 12 months, 5 years' },
      { key: 'reportedBy',      label: 'Report Prepared By',      type: 'text' },
      { key: 'reportDate',      label: 'Report Date',             type: 'date' },
    ]
  },
];

const CONDITIONS = ['Good', 'Fair', 'Poor', 'Critical', 'N/A'];
const PRIORITIES  = ['Urgent', 'Important', 'Routine'];

/* ═══════════════════════════════════════════════════
   DATA LAYER
═══════════════════════════════════════════════════ */
let formData    = {};   // { sectionId: { fieldKey: value, ... } }
let complexData = { 7: [], 8: [], 9: [] };
let photoData   = {};   // { entryId: [dataURL, ...] }
let sessions    = {};   // { name: { formData, complexData, photoData, savedAt } }
let currentSessionName = 'Untitled Assessment';

let autoSaveTimer   = null;
let confirmCallback = null;
let currentSection  = 1;

// Drawer state
let drawerSection   = null;
let drawerEditIndex = null;   // null = new, number = editing
let drawerPhotos    = [];     // photos staged in current drawer

// Camera state
let cameraStream    = null;
let cameraFacingMode = 'environment';

/* ── Persistence keys ─────────────────────────── */
const LS_FORM    = 'hcl_v2_formData';
const LS_COMPLEX = 'hcl_v2_complexData';
const LS_PHOTOS  = 'hcl_v2_photoData';
const LS_SESS    = 'hcl_v2_sessions';
const LS_CURSESS = 'hcl_v2_currentSession';

function saveAll() {
  try {
    localStorage.setItem(LS_FORM,    JSON.stringify(formData));
    localStorage.setItem(LS_COMPLEX, JSON.stringify(complexData));
    localStorage.setItem(LS_PHOTOS,  JSON.stringify(photoData));
    localStorage.setItem(LS_CURSESS, currentSessionName);
    showSaveIndicator();
    debouncedAutoSave();
  } catch(e) {
    const si = document.getElementById('saveIndicator'); if (si) { si.hidden = false; si.textContent = 'Not saved: this device is full'; si.classList.remove('ok'); }
    if (typeof showToast === 'function' && !saveAll.warned) { saveAll.warned = true; showToast('This device has run out of room, so changes aren’t being saved. Download a Full copy (JSON) now, then delete a few photos or old reports.'); }
  }
}

function loadAll() {
  try {
    const fd = localStorage.getItem(LS_FORM);
    const cd = localStorage.getItem(LS_COMPLEX);
    const pd = localStorage.getItem(LS_PHOTOS);
    const sn = localStorage.getItem(LS_CURSESS);
    if (fd) formData    = JSON.parse(fd);
    if (cd) complexData = { ...{ 7:[], 8:[], 9:[] }, ...JSON.parse(cd) };
    if (pd) photoData   = JSON.parse(pd);
    if (sn) currentSessionName = sn;
    sessions = JSON.parse(localStorage.getItem(LS_SESS) || '{}');
  } catch(e) { console.warn('Storage read failed', e); }
}

function debouncedAutoSave() {
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => persistCurrentSession(), 1200);
}

function persistCurrentSession() {
  if (currentSessionName === 'Untitled Assessment') return;
  sessions[currentSessionName] = {
    formData: JSON.parse(JSON.stringify(formData)),
    complexData: JSON.parse(JSON.stringify(complexData)),
    photoData: JSON.parse(JSON.stringify(photoData)),
    savedAt: new Date().toISOString(),
  };
  try { localStorage.setItem(LS_SESS, JSON.stringify(sessions)); } catch(e) { if (typeof showToast === 'function') showToast('This device has run out of room, so the report list isn’t being saved. Download a Full copy (JSON) now.'); }
}

/* ── Field access helpers ─────────────────────── */
function getField(sectionId, key) {
  return (formData[sectionId] || {})[key] || '';
}
function setField(sectionId, key, value) {
  if (!formData[sectionId]) formData[sectionId] = {};
  formData[sectionId][key] = value;
  saveAll();
  updateNav();
}

/* ─────────────────────────────────────────────────
   SAVE INDICATOR
───────────────────────────────────────────────── */
function showSaveIndicator() {
  const el = document.getElementById('saveIndicator');
  if (!el) return;
  const t = new Date();
  const hh = t.getHours().toString().padStart(2,'0');
  const mm = t.getMinutes().toString().padStart(2,'0');
  el.textContent = `Saved ${hh}:${mm}`;
  el.classList.add('saved');
  setTimeout(() => { el.classList.remove('saved'); }, 3000);
}

/* ═══════════════════════════════════════════════════
   SESSION MANAGEMENT
═══════════════════════════════════════════════════ */
function openSessionModal() {
  renderSessionList();
  document.getElementById('sessionModal').classList.add('open');
}
function closeSessionModal() {
  document.getElementById('sessionModal').classList.remove('open');
}

function renderSessionList() {
  const wrap = document.getElementById('sessionListWrap');
  const names = Object.keys(sessions).sort((a, b) => {
    return new Date(sessions[b].savedAt) - new Date(sessions[a].savedAt);
  });
  if (!names.length) {
    wrap.innerHTML = '<div style="padding:20px;text-align:center;color:var(--color-muted);font-size:14px;">No saved assessments yet.</div>';
    return;
  }
  wrap.innerHTML = names.map(name => {
    const d = new Date(sessions[name].savedAt);
    const dateStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    const isCurrent = name === currentSessionName ? ' (current)' : '';
    return `<div class="sess-item">
      <div class="sess-item-info" onclick="loadSession('${esc(name)}')">
        <div class="sess-item-name">${esc(name)}${isCurrent}</div>
        <div class="sess-item-date">${dateStr}</div>
      </div>
      <button class="btn-sess-del" onclick="deleteSessionConfirm('${esc(name)}')" title="Delete"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg></button>
    </div>`;
  }).join('');
}

function loadSession(name) {
  const s = sessions[name];
  if (!s) return;
  formData    = JSON.parse(JSON.stringify(s.formData || {}));
  complexData = { ...{ 7:[], 8:[], 9:[] }, ...JSON.parse(JSON.stringify(s.complexData || {})) };
  photoData   = JSON.parse(JSON.stringify(s.photoData || {}));
  currentSessionName = name;
  saveAll();
  closeSessionModal();
  renderSection(currentSection);
  updateNav();
  updateSessionLabels();
  showToast(`Loaded: ${name}`, 'success');
}

function newSession() {
  showConfirm(
    'New Assessment',
    'Start a new assessment? Unsaved changes will be lost.',
    () => {
      formData    = {};
      complexData = { 7:[], 8:[], 9:[] };
      photoData   = {};
      currentSessionName = 'Untitled Assessment';
      saveAll();
      closeSessionModal();
      renderSection(1);
      updateNav();
      updateSessionLabels();
    },
    'Start New'
  );
}

function saveSessionAs() {
  const name = prompt('Save assessment as:', currentSessionName === 'Untitled Assessment' ? '' : currentSessionName);
  if (!name || !name.trim()) return;
  currentSessionName = name.trim();
  persistCurrentSession();
  saveAll();
  updateSessionLabels();
  closeSessionModal();
  showToast(`Saved: ${currentSessionName}`, 'success');
}

function deleteSessionConfirm(name) {
  showConfirm('Delete Assessment', `Delete "${name}"? This cannot be undone.`, () => {
    delete sessions[name];
    try { localStorage.setItem(LS_SESS, JSON.stringify(sessions)); } catch(e) { if (typeof showToast === 'function') showToast('This device has run out of room, so the report list isn’t being saved. Download a Full copy (JSON) now.'); }
    renderSessionList();
  });
}

function updateSessionLabels() {
  const els = ['sidebarSessionName', 'topbarSessionName'];
  els.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = currentSessionName;
  });
}

/* ═══════════════════════════════════════════════════
   NAV — sidebar + pill strip
═══════════════════════════════════════════════════ */
function updateNav() {
  renderSidebarNav();
  renderPillStrip();
}

function renderSidebarNav() {
  const nav = document.getElementById('sidebarNav');
  if (!nav) return;
  nav.innerHTML = SECTIONS.map(s => {
    const hasData   = sectionHasData(s.id);
    const isActive  = s.id === currentSection;
    const rating    = getConditionForSection(s);
    const cls = [
      'nav-item',
      isActive  ? 'active'   : '',
      hasData   ? 'has-data' : '',
    ].filter(Boolean).join(' ');

    const ratingHtml = rating ?
      `<span class="nav-rating-badge cond-badge ${rating.toLowerCase()}">${rating}</span>` : '';

    return `<div class="${cls}" onclick="showSection(${s.id})">
      <div class="nav-num">${s.id}</div>
      <div class="nav-item-text">${s.title}</div>
      ${ratingHtml}
    </div>`;
  }).join('');
}

function renderPillStrip() {
  const strip = document.getElementById('pillStrip');
  if (!strip) return;
  strip.innerHTML = SECTIONS.map(s => {
    const hasData  = sectionHasData(s.id);
    const isActive = s.id === currentSection;
    const cls = ['pill', isActive ? 'active' : '', hasData ? 'has-data' : ''].filter(Boolean).join(' ');
    const dot = hasData ? '<span class="pill-dot"></span>' : '';
    return `<button class="${cls}" onclick="showSection(${s.id})">${dot}${s.id}. ${s.title}</button>`;
  }).join('');

  // Scroll active pill into view
  setTimeout(() => {
    const active = strip.querySelector('.pill.active');
    if (active) active.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, 50);
}

function sectionHasData(id) {
  const fd = formData[id];
  if (fd && Object.values(fd).some(v => v && v !== '' && v !== '—')) return true;
  const cd = complexData[id];
  if (cd && cd.length > 0) return true;
  return false;
}

function getConditionForSection(sec) {
  if (sec.condKey) return (formData[sec.id] || {})[sec.condKey] || null;
  return null;
}

/* ═══════════════════════════════════════════════════
   SECTION RENDERING
═══════════════════════════════════════════════════ */
function showSection(id) {
  currentSection = id;
  renderSection(id);
  updateNav();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderSection(id) {
  const sec = SECTIONS.find(s => s.id === id);
  if (!sec) return;
  const main = document.getElementById('mainContent');

  // Demo banner — shown only when demo data is loaded
  const isDemoBanner = currentSessionName === 'Thornton Cottage — Demo';
  const demoBannerHtml = isDemoBanner ? `
    <div class="demo-banner" id="demoBanner">
      <div class="demo-banner-left">
        <span class="demo-badge">Demo</span>
        <div class="demo-banner-text">
          <strong>Thornton Cottage, Ballarat VIC</strong><br>
          <span>Sample assessment: STEWRD, Fill in a condition report</span>
        </div>
      </div>
      <button class="btn-demo-dismiss" onclick="dismissDemo()">Clear Demo</button>
    </div>` : '';

  let html = demoBannerHtml + `<div class="section-hdr">
    <div class="sec-eyebrow">Section ${sec.id} of ${SECTIONS.length}</div>
    <h2>${sec.icon} ${sec.title}</h2>
    <p>${sec.desc}</p>
  </div>`;

  if (sec.type === 'form') {
    html += renderFormSection(sec);
  } else if (sec.type === 'form+condition') {
    html += renderFormConditionSection(sec);
  } else if (sec.type === 'complex') {
    html += renderComplexSection(sec);
  } else if (sec.type === 'defects') {
    html += renderDefectsSection(sec);
  } else if (sec.type === 'summary') {
    html += renderSummarySection(sec);
  }

  html += renderNavFooter(id);
  main.innerHTML = html;
  bindFormListeners(sec);
}

/* ── Simple form ─────────────────────────────── */
function renderFormSection(sec) {
  return `<div class="card">
    <div class="form-grid">${sec.fields.map(f => renderField(sec.id, f)).join('')}</div>
  </div>`;
}

/* ── Form + Condition Rating ──────────────────── */
function renderFormConditionSection(sec) {
  const currentCond = getField(sec.id, sec.condKey || 'overallCondition');
  const opts = sec.condOptions || CONDITIONS;
  const condLabel = sec.condLabel || 'Overall Condition';
  return `<div class="card">
    <div class="card-title">Section ${sec.id} of ${SECTIONS.length}</div>
    <div class="condition-group">
      <div class="condition-label">${condLabel}</div>
      <div class="condition-pills" id="condPills_${sec.id}">
        ${opts.map(c => {
          const key = c.toLowerCase().replace(/[^a-z]/g, '');
          const selCls = currentCond === c ? `sel-${key}` : '';
          return `<button class="cond-pill ${selCls}" data-cond="${c}" data-section="${sec.id}">${c}</button>`;
        }).join('')}
      </div>
    </div>
    <div class="form-grid">${sec.fields.map(f => renderField(sec.id, f)).join('')}</div>
  </div>`;
}

/* ── Complex (exterior / interior) ──────────── */
function renderComplexSection(sec) {
  const entries = complexData[sec.id] || [];
  return `<div class="entries-card" id="entriesCard_${sec.id}">
    <div class="entries-head">
      <div class="entries-head-left">
        <div class="entries-head-title">${sec.title}</div>
        <span class="entries-count-badge" id="count_${sec.id}">${entries.length}</span>
      </div>
      <button class="btn-add" onclick="openDrawer(${sec.id})">+ Add Entry</button>
    </div>
    <div id="entriesList_${sec.id}">${renderEntryList(sec.id, entries)}</div>
  </div>`;
}

/* ── Defects ────────────────────────────────── */
function renderDefectsSection(sec) {
  const entries = complexData[9] || [];
  const totalCost = entries.reduce((sum, e) => sum + (parseFloat(e.estimatedCost) || 0), 0);
  const costHtml = totalCost > 0 ?
    `<div class="entries-cost-footer">
      <div class="cost-footer-label">Estimated Total Repair Cost</div>
      <div class="cost-footer-value">$${totalCost.toLocaleString()}</div>
    </div>` : '';

  return `<div class="entries-card">
    <div class="entries-head">
      <div class="entries-head-left">
        <div class="entries-head-title">Defect Register</div>
        <span class="entries-count-badge" id="count_9">${entries.length}</span>
      </div>
      <button class="btn-add" onclick="openDrawer(9)">+ Add Defect</button>
    </div>
    <div id="entriesList_9">${renderDefectList(entries)}</div>
    ${costHtml}
  </div>`;
}

/* ── Summary ────────────────────────────────── */
function renderSummarySection(sec) {
  const allEntries = [
    ...(complexData[7] || []),
    ...(complexData[8] || []),
    ...(complexData[9] || []),
  ];
  const defects    = complexData[9] || [];
  const totalCost  = defects.reduce((sum, e) => sum + (parseFloat(e.estimatedCost) || 0), 0);
  const urgentCount = defects.filter(d => d.priority === 'Urgent').length;

  // Condition summary across form sections
  const condCounts = {};
  [2,3,4,5,6].forEach(id => {
    const c = getField(id, 'overallCondition') || getField(id, 'riskLevel');
    if (c) condCounts[c] = (condCounts[c] || 0) + 1;
  });

  const currentCond = getField(10, 'overallCondition');

  return `
  <div class="card">
    <div class="card-title">Assessment Overview</div>
    <div class="summary-stats">
      <div class="stat-box">
        <div class="stat-value">${allEntries.length}</div>
        <div class="stat-label">Total Entries</div>
      </div>
      <div class="stat-box">
        <div class="stat-value" style="color:var(--cond-crit-fg)">${urgentCount}</div>
        <div class="stat-label">Urgent Defects</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${totalCost > 0 ? '$' + totalCost.toLocaleString() : '—'}</div>
        <div class="stat-label">Est. Repair Cost</div>
      </div>
    </div>
    <div class="condition-group">
      <div class="condition-label">Overall Property Condition</div>
      <div class="condition-pills" id="condPills_10">
        ${CONDITIONS.map(c => {
          const key = c.toLowerCase().replace(/[^a-z]/g, '');
          const selCls = currentCond === c ? `sel-${key}` : '';
          return `<button class="cond-pill ${selCls}" data-cond="${c}" data-section="10">${c}</button>`;
        }).join('')}
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-title">Final Notes</div>
    <div class="form-grid">${sec.fields.map(f => renderField(10, f)).join('')}</div>
  </div>`;
}

/* ── Field renderer ────────────────────────── */
function renderField(sectionId, f) {
  const val  = getField(sectionId, f.key);
  const span = f.span === 2 ? 'col-span-2' : '';
  let inputHtml = '';

  if (f.type === 'text' || f.type === 'number' || f.type === 'date') {
    inputHtml = `<input class="field-input" type="${f.type}"
      id="f_${sectionId}_${f.key}"
      data-section="${sectionId}" data-key="${f.key}"
      value="${esc(val)}"
      placeholder="${esc(f.placeholder || '')}"
      oninput="handleFieldInput(this)">`;
  } else if (f.type === 'textarea') {
    inputHtml = `<textarea class="field-textarea"
      id="f_${sectionId}_${f.key}"
      data-section="${sectionId}" data-key="${f.key}"
      placeholder="${esc(f.placeholder || '')}"
      oninput="handleFieldInput(this)">${esc(val)}</textarea>`;
  } else if (f.type === 'select') {
    const opts = (f.options || []).map(o =>
      `<option value="${esc(o)}" ${val === o ? 'selected' : ''}>${esc(o)}</option>`
    ).join('');
    inputHtml = `<select class="field-select"
      id="f_${sectionId}_${f.key}"
      data-section="${sectionId}" data-key="${f.key}"
      onchange="handleFieldInput(this)">${opts}</select>`;
  } else if (f.type === 'radio') {
    const opts = (f.options || []).map(o =>
      `<label class="radio-item">
        <input type="radio" name="r_${sectionId}_${f.key}" value="${esc(o)}"
          data-section="${sectionId}" data-key="${f.key}"
          ${val === o ? 'checked' : ''}
          onchange="handleFieldInput(this)">
        <label>${esc(o)}</label>
      </label>`
    ).join('');
    inputHtml = `<div class="radio-row">${opts}</div>`;
  }

  const reqStar = f.req ? '<span class="req">*</span>' : '';
  return `<div class="field ${span}">
    <div class="field-label">${esc(f.label)}${reqStar}</div>
    ${inputHtml}
  </div>`;
}

/* ── Entry list renderers ───────────────────── */
function renderEntryList(secId, entries) {
  if (!entries.length) return emptyState('No entries yet', 'Tap "+ Add Entry" to document this area.');
  return entries.map((e, i) => renderEntryRow(secId, e, i)).join('');
}

function renderEntryRow(secId, e, i) {
  const condKey = e.condition ? e.condition.toLowerCase().replace(/[^a-z]/g, '') : '';
  const condBadge = e.condition ? `<span class="cond-badge ${condKey}">${e.condition}</span>` : '';
  const photos = (photoData[e.id] || []);
  const photoHtml = photos.length > 0 ? `<div class="entry-photo-strip">
    ${photos.slice(0,3).map(p => `<img class="entry-photo-thumb" src="${p}" onclick="openLightbox('${p}')" alt="photo">`).join('')}
    ${photos.length > 3 ? `<div class="entry-photo-more">+${photos.length - 3}</div>` : ''}
  </div>` : '';

  return `<div class="entry-row" id="erow_${e.id}">
    <div class="entry-ref-tag">${e.ref}</div>
    <div class="entry-body">
      <div class="entry-location">${esc(e.location)}</div>
      ${e.notes ? `<div class="entry-notes-text">${esc(e.notes)}</div>` : ''}
      <div class="entry-tags">${condBadge}</div>
      ${photoHtml}
    </div>
    <div class="entry-actions">
      <button class="btn-icon" onclick="editEntry(${secId}, ${i})" title="Edit">✏</button>
      <button class="btn-icon del" onclick="deleteEntry(${secId}, ${i})" title="Delete"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg></button>
    </div>
  </div>`;
}

function renderDefectList(entries) {
  if (!entries.length) return emptyState('No defects recorded', 'Tap "+ Add Defect" to log a defect.');
  return entries.map((e, i) => renderDefectRow(e, i)).join('');
}

function renderDefectRow(e, i) {
  const condKey  = e.condition ? e.condition.toLowerCase().replace(/[^a-z]/g, '') : '';
  const prioKey  = e.priority  ? e.priority.toLowerCase()  : '';
  const condBadge = e.condition ? `<span class="cond-badge ${condKey}">${e.condition}</span>` : '';
  const prioBadge = e.priority  ? `<span class="prio-badge ${prioKey}">${e.priority}</span>`  : '';
  const costTxt   = e.estimatedCost ? `<span style="font-size:11px;color:var(--color-muted)">Est. $${parseFloat(e.estimatedCost).toLocaleString()}</span>` : '';
  const photos    = (photoData[e.id] || []);
  const photoHtml = photos.length > 0 ? `<div class="entry-photo-strip">
    ${photos.slice(0,3).map(p => `<img class="entry-photo-thumb" src="${p}" onclick="openLightbox('${p}')" alt="photo">`).join('')}
    ${photos.length > 3 ? `<div class="entry-photo-more">+${photos.length - 3}</div>` : ''}
  </div>` : '';

  return `<div class="entry-row" id="erow_${e.id}">
    <div class="entry-ref-tag">${e.ref}</div>
    <div class="entry-body">
      <div class="entry-location">${esc(e.location)}</div>
      ${e.notes ? `<div class="entry-notes-text">${esc(e.notes)}</div>` : ''}
      ${e.suggestedWork ? `<div class="entry-notes-text" style="font-style:italic;margin-top:3px">→ ${esc(e.suggestedWork)}</div>` : ''}
      <div class="entry-tags">${condBadge}${prioBadge}${costTxt}</div>
      ${photoHtml}
    </div>
    <div class="entry-actions">
      <button class="btn-icon" onclick="editEntry(9, ${i})" title="Edit">✏</button>
      <button class="btn-icon del" onclick="deleteEntry(9, ${i})" title="Delete"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg></button>
    </div>
  </div>`;
}

function emptyState(title, sub) {
  return `<div class="entries-empty">
    <div class="entries-empty-icon"><svg class="sec-icon" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg></div>
    <p><strong>${title}</strong></p>
    <p style="margin-top:4px;font-size:13px;">${sub}</p>
  </div>`;
}

/* ── Nav footer ─────────────────────────────── */
function renderNavFooter(id) {
  const prev = id > 1;
  const next = id < SECTIONS.length;
  return `<div class="sec-nav-footer">
    <button class="btn-nav-step" onclick="showSection(${id - 1})" ${!prev ? 'disabled' : ''}>← Previous</button>
    <div class="nav-progress-text">${id} / ${SECTIONS.length}</div>
    <button class="btn-nav-step fwd" onclick="showSection(${id + 1})" ${!next ? 'disabled' : ''}>${next ? 'Next →' : 'Done ✓'}</button>
  </div>`;
}

/* ═══════════════════════════════════════════════════
   FIELD INPUT BINDING
═══════════════════════════════════════════════════ */
function bindFormListeners(sec) {
  // Condition pills
  document.querySelectorAll('.cond-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid  = parseInt(btn.dataset.section);
      const cond = btn.dataset.cond;
      const key  = sec.condKey || 'overallCondition';
      setField(sid, key, cond);

      // Update pill appearances
      const container = btn.closest('.condition-pills');
      container.querySelectorAll('.cond-pill').forEach(b => {
        b.className = 'cond-pill';
        if (b.dataset.cond === cond) {
          b.classList.add('sel-' + cond.toLowerCase().replace(/[^a-z]/g, ''));
        }
      });
      updateNav();
    });
  });
}

function handleFieldInput(el) {
  const sid = parseInt(el.dataset.section);
  const key = el.dataset.key;
  setField(sid, key, el.value);
}

/* ═══════════════════════════════════════════════════
   ENTRY DRAWER
═══════════════════════════════════════════════════ */
function nextRef(secId) {
  const entries = complexData[secId] || [];
  const sec     = SECTIONS.find(s => s.id === secId);
  const prefix  = sec.refPrefix || 'X';
  const nums    = entries
    .map(e => parseInt((e.ref || '').replace(/\D/g, '')) || 0)
    .filter(n => !isNaN(n));
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  return `${prefix}-${String(next).padStart(2, '0')}`;
}

function openDrawer(secId, editIndex = null) {
  drawerSection   = secId;
  drawerEditIndex = editIndex;
  drawerPhotos    = [];

  const sec = SECTIONS.find(s => s.id === secId);
  const isEdit = editIndex !== null;
  const entry  = isEdit ? (complexData[secId] || [])[editIndex] : null;

  document.getElementById('drawerTitle').textContent =
    isEdit ? `Edit Entry — ${entry.ref}` : `Add ${sec.title} Entry`;

  if (isEdit && entry && photoData[entry.id]) {
    drawerPhotos = [...photoData[entry.id]];
  }

  const ref = isEdit ? entry.ref : nextRef(secId);
  const isDefect = secId === 9;

  const locationLabel = sec.locationLabel || 'Location';
  const locationPH    = sec.locationPlaceholder || '';
  const loc   = isEdit ? (entry.location || '') : '';
  const notes = isEdit ? (entry.notes || '')    : '';
  const cond  = isEdit ? (entry.condition || '') : '';

  // Priority & cost for defects
  const prio     = isEdit ? (entry.priority || '') : '';
  const sugWork  = isEdit ? (entry.suggestedWork || '') : '';
  const estCost  = isEdit ? (entry.estimatedCost || '') : '';

  let html = `
    <div class="drawer-ref-hint">Auto-assigned reference</div>
    <div class="drawer-ref-display" id="drawerRefDisplay">${ref}</div>

    <div class="form-grid cols-1" style="margin-bottom:16px;">
      <div class="field">
        <div class="field-label">${locationLabel} <span class="req">*</span></div>
        <input class="field-input" id="d_location" value="${esc(loc)}" placeholder="${esc(locationPH)}">
      </div>
    </div>

    <div class="condition-group">
      <div class="condition-label">Condition Rating</div>
      <div class="condition-pills" id="drawerCondPills">
        ${CONDITIONS.map(c => {
          const key = c.toLowerCase().replace(/[^a-z]/g, '');
          const sel = cond === c ? `sel-${key}` : '';
          return `<button class="cond-pill ${sel}" data-cond="${c}" onclick="selectDrawerCond(this)">${c}</button>`;
        }).join('')}
      </div>
    </div>

    <div class="form-grid cols-1" style="margin-bottom:16px;">
      <div class="field">
        <div class="field-label">Notes / Observations</div>
        <textarea class="field-textarea" id="d_notes" placeholder="Describe findings…">${esc(notes)}</textarea>
      </div>
    </div>`;

  if (isDefect) {
    const prioOpts = PRIORITIES.map(p =>
      `<button class="cond-pill ${prio === p ? 'sel-' + p.toLowerCase() : ''}"
        data-prio="${p}" onclick="selectDrawerPrio(this)">${p}</button>`
    ).join('');

    html += `
    <div class="condition-group">
      <div class="condition-label">Priority</div>
      <div class="condition-pills" id="drawerPrioPills">${prioOpts}</div>
    </div>
    <div class="form-grid cols-1" style="margin-bottom:16px;">
      <div class="field">
        <div class="field-label">Suggested Works / Repairs</div>
        <textarea class="field-textarea" id="d_sugWork" placeholder="Describe recommended repair works…">${esc(sugWork)}</textarea>
      </div>
    </div>
    <div class="form-grid cols-1" style="margin-bottom:16px;">
      <div class="field">
        <div class="field-label">Estimated Cost (AUD)</div>
        <div class="cost-wrap">
          <input class="field-input" type="number" id="d_cost" value="${esc(estCost)}" placeholder="0">
        </div>
      </div>
    </div>`;
  }

  html += `
    <div class="camera-zone">
      <div class="field-label">Photos</div>
      <div class="camera-btns">
        <button class="btn-cam" onclick="openCamera()">📷 Take Photo</button>
        <button class="btn-cam" onclick="openGallery()">🖼 From Gallery</button>
      </div>
      <div class="photo-strip-preview" id="drawerPhotoStrip"></div>
    </div>`;

  document.getElementById('drawerBody').innerHTML = html;
  renderDrawerPhotos();

  document.getElementById('drawerOverlay').classList.add('on');
  document.getElementById('entryDrawer').classList.add('open');
}

function selectDrawerCond(btn) {
  document.querySelectorAll('#drawerCondPills .cond-pill').forEach(b => {
    b.className = 'cond-pill';
  });
  const key = btn.dataset.cond.toLowerCase().replace(/[^a-z]/g, '');
  btn.classList.add(`sel-${key}`);
}

function selectDrawerPrio(btn) {
  document.querySelectorAll('#drawerPrioPills .cond-pill').forEach(b => {
    b.className = 'cond-pill';
  });
  btn.classList.add('sel-' + btn.dataset.prio.toLowerCase());
}

function closeDrawer() {
  document.getElementById('drawerOverlay').classList.remove('on');
  document.getElementById('entryDrawer').classList.remove('open');
  drawerSection   = null;
  drawerEditIndex = null;
  drawerPhotos    = [];
}

function saveDrawerEntry() {
  const loc   = (document.getElementById('d_location')?.value || '').trim();
  const notes = (document.getElementById('d_notes')?.value     || '').trim();

  if (!loc) { showToast('Location is required.', 'warn'); return; }

  const condBtn = document.querySelector('#drawerCondPills .cond-pill[class*="sel-"]');
  const cond    = condBtn ? condBtn.dataset.cond : '';

  const secId = drawerSection;
  const isNew = drawerEditIndex === null;
  const isDefect = secId === 9;

  // Build entry object
  const entry = {
    ref: isNew ? nextRef(secId) : (complexData[secId] || [])[drawerEditIndex].ref,
    id:  isNew ? genId()        : (complexData[secId] || [])[drawerEditIndex].id,
    location: loc,
    notes,
    condition: cond,
  };

  // Carry over the id if editing (to preserve photos link)
  if (!isNew) {
    entry.id = (complexData[secId] || [])[drawerEditIndex].id;
  }

  if (isDefect) {
    const prioBtn = document.querySelector('#drawerPrioPills .cond-pill[class*="sel-"]');
    entry.priority      = prioBtn ? prioBtn.dataset.prio : '';
    entry.suggestedWork = (document.getElementById('d_sugWork')?.value || '').trim();
    entry.estimatedCost = document.getElementById('d_cost')?.value || '';
  }

  // Save photos
  if (drawerPhotos.length > 0) {
    photoData[entry.id] = [...drawerPhotos];
  } else if (isNew) {
    // no photos
  } else {
    // editing, if they cleared all photos
    if (drawerPhotos.length === 0 && photoData[entry.id]) {
      delete photoData[entry.id];
    }
  }

  if (isNew) {
    if (!complexData[secId]) complexData[secId] = [];
    complexData[secId].push(entry);
  } else {
    complexData[secId][drawerEditIndex] = entry;
  }

  saveAll();
  closeDrawer();

  // Re-render section in-place
  renderSection(currentSection);
  updateNav();

  showToast(isNew ? `Entry ${entry.ref} added ✓` : `Entry ${entry.ref} updated ✓`, 'success');

  // Flash new row
  if (isNew) {
    setTimeout(() => {
      const row = document.getElementById(`erow_${entry.id}`);
      if (row) {
        row.classList.add('flash-new');
        setTimeout(() => row.classList.remove('flash-new'), 2000);
        row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 100);
  }
}

function editEntry(secId, index) {
  openDrawer(secId, index);
}

function deleteEntry(secId, index) {
  const entry = (complexData[secId] || [])[index];
  if (!entry) return;
  showConfirm('Delete Entry', `Delete entry ${entry.ref}? This cannot be undone.`, () => {
    delete photoData[entry.id];
    complexData[secId].splice(index, 1);
    saveAll();
    renderSection(currentSection);
    updateNav();
    showToast('Entry deleted.', 'warn');
  });
}

/* ═══════════════════════════════════════════════════
   CAMERA
═══════════════════════════════════════════════════ */
function openCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    openGallery();
    return;
  }
  const constraints = { video: { facingMode: cameraFacingMode }, audio: false };
  navigator.mediaDevices.getUserMedia(constraints)
    .then(stream => {
      cameraStream = stream;
      const video = document.getElementById('cameraVideo');
      video.srcObject = stream;
      document.getElementById('cameraModal').classList.add('open');
    })
    .catch(() => {
      showToast('Camera unavailable — opening gallery.', 'warn');
      openGallery();
    });
}

function closeCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
  document.getElementById('cameraModal').classList.remove('open');
}

function capturePhoto() {
  const video  = document.getElementById('cameraVideo');
  const canvas = document.getElementById('cameraCanvas');
  canvas.width  = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  const dataURL = canvas.toDataURL('image/jpeg', 0.8);
  drawerPhotos.push(dataURL);
  renderDrawerPhotos();
  closeCamera();
}

function switchCamera() {
  cameraFacingMode = cameraFacingMode === 'environment' ? 'user' : 'environment';
  closeCamera();
  setTimeout(openCamera, 300);
}

function openGallery() {
  const input = document.getElementById('filePhotoInput');
  input.onchange = (e) => {
    const files = Array.from(e.target.files);
    let loaded = 0;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        drawerPhotos.push(ev.target.result);
        loaded++;
        if (loaded === files.length) renderDrawerPhotos();
      };
      reader.readAsDataURL(file);
    });
    input.value = '';
  };
  input.click();
}

function renderDrawerPhotos() {
  const strip = document.getElementById('drawerPhotoStrip');
  if (!strip) return;
  strip.innerHTML = drawerPhotos.map((p, i) =>
    `<div class="photo-thumb-wrap">
      <img class="photo-thumb" src="${p}" alt="photo ${i+1}">
      <button class="photo-remove-btn" onclick="removeDrawerPhoto(${i})">✕</button>
    </div>`
  ).join('');
}

function removeDrawerPhoto(i) {
  drawerPhotos.splice(i, 1);
  renderDrawerPhotos();
}

/* ═══════════════════════════════════════════════════
   EXPORT FUNCTIONS
═══════════════════════════════════════════════════ */
function openExportModal()  { document.getElementById('exportModal').classList.add('open'); }
function closeExportModal() { document.getElementById('exportModal').classList.remove('open'); }

function exportJSON() {
  const data = {
    exportDate: new Date().toISOString(),
    sessionName: currentSessionName,
    formData, complexData,
    photoData: Object.fromEntries(
      Object.entries(photoData).map(([k, v]) => [k, v.length + ' photos'])
    ),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `stewrd-report-${datestamp()}.json`);
}

function exportCSV() {
  const rows = [['Section', 'Ref', 'Location', 'Condition', 'Priority', 'Notes', 'Suggested Work', 'Est. Cost', 'Photos']];
  [7, 8, 9].forEach(id => {
    const sec = SECTIONS.find(s => s.id === id);
    (complexData[id] || []).forEach(e => {
      rows.push([
        sec.title, e.ref, e.location, e.condition || '',
        e.priority || '', e.notes || '', e.suggestedWork || '',
        e.estimatedCost || '', (photoData[e.id] || []).length,
      ]);
    });
  });
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  downloadBlob(blob, `stewrd-report-entries-${datestamp()}.csv`);
}

/* reportHtml(): the printable report, drawn by report.js in the new design. */

function exportWord() {
  const blob = new Blob([reportHtml()], { type: 'text/html' });
  downloadBlob(blob, `stewrd-report-${datestamp()}.html`);
  showToast('Report downloaded. It opens in Word or any browser.', 'success');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function datestamp() {
  return new Date().toISOString().slice(0, 10);
}

/* ═══════════════════════════════════════════════════
   CONFIRM MODAL
═══════════════════════════════════════════════════ */
function showConfirm(title, msg, onOk, okLabel = 'Delete') {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMsg').textContent   = msg;
  document.getElementById('confirmOkBtn').textContent = okLabel;
  document.getElementById('confirmOkBtn').className   =
    'btn-modal-ok' + (okLabel === 'Delete' ? '' : ' safe');
  confirmCallback = onOk;
  document.getElementById('confirmModal').classList.add('open');
}

function resolveConfirm(ok) {
  document.getElementById('confirmModal').classList.remove('open');
  if (ok && confirmCallback) confirmCallback();
  confirmCallback = null;
}

/* ═══════════════════════════════════════════════════
   LIGHTBOX
═══════════════════════════════════════════════════ */
function openLightbox(src) {
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightboxModal').classList.add('open');
}
function closeLightbox() {
  document.getElementById('lightboxModal').classList.remove('open');
}

/* ═══════════════════════════════════════════════════
   TOAST
═══════════════════════════════════════════════════ */
let toastTimer = null;
function showToast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className   = `toast ${type}`;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add('show'));
  });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* ═══════════════════════════════════════════════════
   UTILITIES
═══════════════════════════════════════════════════ */
function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ═══════════════════════════════════════════════════
   SAMPLE / DEMO DATA
   Property: Thornton Cottage — heritage-listed Victorian
   worker's cottage, Ballarat VIC. Managed by a small
   community trust, no dedicated conservation staff.
═══════════════════════════════════════════════════ */
const SAMPLE_FORM_DATA = {
  1: {
    address:          '14 Elm Street, Ballarat VIC 3350',
    date:             '2026-04-23',
    inspector:        'Sarah Chen',
    client:           'Ballarat Community Heritage Trust',
    buildingType:     'Residential',
    heritageOverlay:  'HO47',
    constructionYear: '1892',
    storeys:          '1',
    occupancy:        'Tenanted',
    constructionType: 'Double brick, bluestone foundations',
    roofType:         'Terracotta tile (original)',
    notes:            'Victorian worker\'s cottage, one of three remaining on Elm Street. Heritage Overlay requires heritage permit for external changes. Property is tenanted; tenant has been cooperative with access.',
  },
  2: {
    overallCondition: 'Poor',
    rcdPresent:       'No',
    meterboard:       'Original porcelain fuse board — no circuit breakers',
    wiringType:       'Cloth-sheathed rubber wiring, some conduit at rear extension',
    lastTestDate:     'Unknown — no records available',
    externalServices: 'Overhead connection from street',
    notes:            'Cloth wiring is a fire risk. No RCD protection. Board is original to the 1950s rewire. Urgent safety concern — licensed electrician required before any other works.',
  },
  3: {
    overallCondition: 'Fair',
    waterPressure:    'Low',
    mainMaterial:     'Galvanised iron (mains), copper (internal partial re-pipe)',
    hotWaterSystem:   'Gas storage, approx 15 years old',
    drainageType:     'Council sewer',
    visibleLeaks:     'Yes',
    notes:            'Slow drip at kitchen waste trap and under bathroom vanity. Galvanised mains likely restricting flow. Hot water service approaching end of life. Recommend plumber assessment.',
  },
  4: {
    overallCondition: 'Poor',
    dampnessPresent:  'Yes',
    dampnessType:     'Rising damp in north and west walls; penetrating damp at chimney breast in main bedroom',
    ventilationType:  'Natural cross-ventilation — sash windows',
    subfloorVent:     'Inadequate',
    mouldPresent:     'Yes',
    notes:            'White salt efflorescence visible on lower 400mm of north wall (internal). Sub-floor has been blocked on west side — vents partially obscured by garden bed. Mould present in bathroom and rear bedroom. Significant issue for heritage fabric.',
  },
  5: {
    riskLevel:      'High',
    asbestos:       'Suspected',
    asbestosNotes:  'Ceiling lining in rear kitchen addition (c.1960s) — flat sheet consistent with fibrous cement. Not sampled. Treat as ACM until tested.',
    leadPaint:      'Present',
    leadNotes:      'XRF reading confirmed lead in external window sills and front door surround. Multiple paint layers — intact but friable at edges of south window.',
    otherHazards:   'Sub-floor soil contamination possible — previous coal storage under front room (confirmed by tenant).',
    remediationReq: 'Yes — planned',
    notes:          'ACM sampling required before any ceiling works. Lead paint management plan needed for any exterior repainting. Inform occupants of lead dust risk during maintenance.',
  },
  6: {
    overallCondition: 'Fair',
    foundationType:   'Bluestone strip footing',
    foundationCond:   'Fair',
    wallConstruction: 'Double brick (Flemish bond) — lime mortar',
    cracksPresent:    'Moderate',
    crackNotes:       'Stepped cracking in east gable above window opening — approx 3mm width at widest. Hairline cracks at corners of rear extension junction (different movement behaviour).',
    movement:         'Historic / Stable',
    floorCondition:   'Fair',
    roofStructure:    'Fair',
    notes:            'East gable cracking appears historic and stable — no fresh mortar dust, no differential movement observed. Monitor annually. Rear extension has minor active cracking at junction — differential settlement expected given different foundation depth.',
  },
  10: {
    overallCondition: 'Fair',
    overallNotes:     'Thornton Cottage retains high heritage integrity and the majority of its original fabric. Key concerns are the electrical system (urgent safety), rising damp (ongoing heritage fabric damage), and the chimney (structural deterioration). The building is weathertight overall but several areas require intervention within 12 months.',
    recommendations:  '1. Immediately engage licensed electrician — replace fuse board, install RCDs, assess cloth wiring.\n2. Commission damp investigation and remediation report.\n3. Engage mason for chimney cap replacement and repointing.\n4. Have ACM ceiling lining sampled and managed.\n5. Clear sub-floor vents — can be done by handyperson.',
    urgentWorks:      'Electrical system — fire and safety risk. Chimney cap — structural failure and water ingress risk.',
    nextInspection:   '12 months (or following completion of electrical works)',
    reportedBy:       'Sarah Chen',
    reportDate:       '2026-04-23',
  },
};

const SAMPLE_COMPLEX_DATA = {
  7: [
    { id: 'demo_ee1', ref: 'EE-01', location: 'North Elevation',         condition: 'Fair',     notes: 'Original face brick — lime mortar joints eroded 10–15mm in lower courses. Moss growth along base. No structural cracking. Repointing required within 2 years.' },
    { id: 'demo_ee2', ref: 'EE-02', location: 'South Elevation (Front)', condition: 'Good',     notes: 'Well-maintained facade. Original sash windows intact with intact glazing bars. Some paint failure on sill of eastern window — lead paint, treat with care. Timber in good structural condition.' },
    { id: 'demo_ee3', ref: 'EE-03', location: 'Roof — Main Terracotta',  condition: 'Fair',     notes: 'Approx 11 cracked or slipped tiles visible from ground — concentrated at ridge and north slope. Ridge capping mortar cracked and lifting in 3 sections. Gutters blocked with leaf litter — overflow staining visible on east fascia.' },
    { id: 'demo_ee4', ref: 'EE-04', location: 'South Chimney',           condition: 'Critical', notes: 'Chimney cap missing — open flue. Significant mortar loss in top 400mm of stack. Two bricks dislodged and resting at an angle — structural failure risk. Lead flashing intact but lifting at edges. Urgent intervention required.' },
    { id: 'demo_ee5', ref: 'EE-05', location: 'Timber Veranda',          condition: 'Fair',     notes: 'Two of four veranda posts show base rot — eastern post most severe (probe depth approx 25mm). Fascia boards and brackets intact. Original cast iron lacework present — one section loose. Painted surface in fair condition.' },
    { id: 'demo_ee6', ref: 'EE-06', location: 'Sub-floor / Footings',    condition: 'Fair',     notes: 'Bluestone footings visible under west elevation — intact, no significant spalling. Sub-floor vents partially blocked on west side by garden bed. Evidence of past damp treatment (bitumen painted on lower course).' },
  ],
  8: [
    { id: 'demo_rm1', ref: 'RM-01', location: 'Front Parlour',   condition: 'Good', notes: 'Original Baltic pine floorboards in very good condition — recently polished. Ornate plaster ceiling rose intact. Marble fireplace (non-operational). Walls freshly painted. Heritage joinery intact — sash windows, skirtings, architraves.' },
    { id: 'demo_rm2', ref: 'RM-02', location: 'Main Bedroom',    condition: 'Fair', notes: 'Hairline plaster cracks around window opening on east wall — consistent with EE gable cracking above. Chimney breast has damp patch approx 400 × 600mm — associated with missing chimney cap. Timber floorboards cupped near window — old damp event. Heritage joinery intact.' },
    { id: 'demo_rm3', ref: 'RM-03', location: 'Rear Bedroom',    condition: 'Fair', notes: 'Mould growth on south wall (external corner) — condensation issue. Lino floor covering over original boards. Sash window operational but rope broken — held open with timber off-cut. No heritage fabric loss identified beyond decoration.' },
    { id: 'demo_rm4', ref: 'RM-04', location: 'Kitchen (original)', condition: 'Fair', notes: 'Original pressed metal ceiling — intact but some sections loose and rattling. Freestanding Kooka stove present (non-functional, heritage significance). Timber joinery in fair condition. Evidence of previous water ingress at north wall.' },
    { id: 'demo_rm5', ref: 'RM-05', location: 'Rear Kitchen Addition', condition: 'Poor', notes: 'c.1960s addition. Suspected ACM ceiling lining — not disturbed. Substandard construction visible — lightweight timber framing, no insulation. Significant damp at north-west corner (penetrating damp through addition wall junction). Not heritage significant — future removal could be considered.' },
    { id: 'demo_rm6', ref: 'RM-06', location: 'Bathroom',        condition: 'Poor', notes: 'Shower recess has failed waterproofing — water damage to adjacent wall framing. Black mould growth at ceiling level and around shower. Original cast iron bath present (heritage value). Vanity unit modern. Slow drain. Requires urgent attention to prevent structural damage to framing.' },
  ],
  9: [
    { id: 'demo_d1', ref: 'D-01', location: 'South Chimney',         condition: 'Critical', priority: 'Urgent',    suggestedWork: 'Engage heritage mason immediately. Replace chimney cap (terracotta or matching material). Repoint top 600mm of stack using lime mortar matching existing. Re-bed loose bricks. Check lead flashing and re-dress. Scaffold required.',               estimatedCost: '3500', notes: 'Two loose bricks at top of stack — structural failure risk if not addressed before winter. Active water ingress through open flue causing damp to main bedroom chimney breast.' },
    { id: 'demo_d2', ref: 'D-02', location: 'Electrical System',      condition: 'Critical', priority: 'Urgent',    suggestedWork: 'Licensed electrician to replace fuse board with modern switchboard, install RCDs on all circuits, test and report on cloth wiring condition. Cloth wiring likely requires full replacement. Building permit may be required.',                         estimatedCost: '4200', notes: 'No RCD protection. Cloth-sheathed wiring is a fire and electrocution risk. This is a safety priority — should be actioned before any other works.' },
    { id: 'demo_d3', ref: 'D-03', location: 'Rising Damp — N & W Walls', condition: 'Poor', priority: 'Important', suggestedWork: 'Commission specialist damp investigation (rising damp surveyor). Clear sub-floor vents on west elevation. Investigate drainage at north boundary. Avoid cement-based renders — specify breathable lime treatments if intervention required.',         estimatedCost: '1800', notes: 'Salt efflorescence damaging original lime plaster and brick face. If untreated, will cause accelerating heritage fabric loss. Clear sub-floor vents as immediate low-cost action.' },
    { id: 'demo_d4', ref: 'D-04', location: 'Roof — Tiles & Ridge',   condition: 'Poor',     priority: 'Important', suggestedWork: 'Licensed roofer to replace cracked tiles (salvaged matching terracotta if possible). Re-bed and point ridge capping using appropriate mortar. Clear all gutters and check downpipe connections. Inspect roof sarking condition while accessible.', estimatedCost: '2800', notes: '11 cracked or slipped tiles visible from ground. Ridge capping lifting in three sections. Risk of water ingress — particularly over kitchen.' },
    { id: 'demo_d5', ref: 'D-05', location: 'Bathroom Waterproofing', condition: 'Poor',     priority: 'Important', suggestedWork: 'Strip shower recess. Inspect and replace any damaged framing. Apply compliant waterproofing membrane and re-tile. Retain cast iron bath and original connections if possible. Treat mould in ceiling before enclosing.',                           estimatedCost: '5500', notes: 'Shower waterproofing has failed — water penetrating wall framing. If not addressed, structural timber damage will escalate costs significantly.' },
    { id: 'demo_d6', ref: 'D-06', location: 'Veranda Posts (east)',   condition: 'Fair',     priority: 'Important', suggestedWork: 'Engage carpenter to assess extent of rot in east posts. If localised, splice repair with matching timber species (hardwood, painted). If severe, full replacement with matching profile. Maintain cast iron lacework during works.',              estimatedCost: '1200', notes: 'Base rot in two posts — east most severe. Early intervention will prevent the need for full post replacement and protect the lacework above.' },
    { id: 'demo_d7', ref: 'D-07', location: 'North Wall Repointing',  condition: 'Fair',     priority: 'Routine',   suggestedWork: 'Heritage mason to rake out and repoint eroded joints in lower courses using NHL 3.5 lime mortar matching the original in colour and texture. Do not use Portland cement — will cause brick damage. Treat moss before repointing.',                estimatedCost: '2200', notes: 'Eroded joints allowing moisture penetration. Not urgent but should be programmed within 2 years to prevent escalation to brick face damage.' },
    { id: 'demo_d8', ref: 'D-08', location: 'Sub-floor Ventilation',  condition: 'Fair',     priority: 'Routine',   suggestedWork: 'Clear garden bed material from sub-floor vents on west elevation. Ensure minimum 50mm clearance. Check all vents around perimeter and clear any blockages. Owner/handyperson can complete this task — no specialist required.',                 estimatedCost: '0',    notes: 'Blocked vents contributing to rising damp conditions. Low-cost, high-impact action that owner can complete immediately.' },
  ],
};

function loadSampleData() {
  showConfirm(
    'Load Demo Assessment',
    'This will replace your current data with a sample heritage property assessment (Thornton Cottage, Ballarat VIC). Continue?',
    () => {
      formData    = JSON.parse(JSON.stringify(SAMPLE_FORM_DATA));
      complexData = JSON.parse(JSON.stringify(SAMPLE_COMPLEX_DATA));
      photoData   = {};
      currentSessionName = 'Thornton Cottage — Demo';
      saveAll();
      updateSessionLabels();
      updateNav();
      showSection(1);
      showToast('Demo assessment loaded ✓', 'success');
    },
    'Load Demo'
  );
}

function dismissDemo() {
  showConfirm(
    'Clear Demo Data',
    'Start a blank assessment? The demo data will be cleared.',
    () => {
      formData    = {};
      complexData = { 7: [], 8: [], 9: [] };
      photoData   = {};
      currentSessionName = 'Untitled Assessment';
      saveAll();
      updateSessionLabels();
      updateNav();
      showSection(1);
    },
    'Clear'
  );
}

/* ═══════════════════════════════════════════════════
   PWA SERVICE WORKER
═══════════════════════════════════════════════════ */
function registerServiceWorker() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

/* ═══════════════════════════════════════════════════
   PWA MANIFEST (injected as link tag)
═══════════════════════════════════════════════════ */
function injectManifest() {
  const manifest = {
    name: 'STEWRD: Fill in a condition report',
    short_name: 'STEWRD report',
    description: 'Walk round a heritage place one part at a time and finish with a condition report. Works offline.',
    start_url: location.pathname,
    display: 'standalone',
    background_color: '#F5F0E6',
    theme_color: '#1E1B18',
    icons: [ { src: new URL('../assets/stewrd-mark.svg', location.href).href, sizes: 'any', type: 'image/svg+xml' } ]
  };
  const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
  const link = document.createElement('link');
  link.rel  = 'manifest';
  link.href = URL.createObjectURL(blob);
  document.head.appendChild(link);
}

