/* STEWRD Fill in a condition report: the screens.
   report-core.js keeps the data, saved reports, entries, camera and exports unchanged (hcl_v2_* keys).
   This file replaces how they are drawn: a list of your reports, then one part per screen,
   a strip of ten tiles to move around, and a summary with ways to share. */
'use strict';

const SYMS = { Good: '●', Fair: '▲', Poor: '■', Critical: '✖' };
const RISK = { Low: 'Good', Medium: 'Fair', High: 'Poor', Critical: 'Critical' };
const SAMPLE_NAME = 'Sample report (Thornton Cottage)';
const OLD_SAMPLE = 'Thornton Cottage — Demo';
const UNTITLED = 'Untitled Assessment';
const SECTION_TILES = ['kd', 'cq', 'as', 'pr', 'kb', 'cd', 'aq', 'ps', 'kr', 'cb'];

const COPY = {
  1: { title: 'Property details', short: 'Property', lede: 'Where the place is, when you visited and who looks after it. Fill in what you know; you can come back to it.' },
  2: { title: 'Electrical', short: 'Electrical', lede: 'Switchboard, wiring and safety switch. Look, don’t touch: leave testing to a licensed electrician.', q: 'How are the electrics overall?' },
  3: { title: 'Plumbing', short: 'Plumbing', lede: 'Water supply, hot water and drains. Look for drips, stains and slow drains.', q: 'How is the plumbing overall?' },
  4: { title: 'Moisture and ventilation', short: 'Moisture', lede: 'Damp, mould and air flow. Look low on walls, under floors and in wet rooms.', q: 'How are moisture and ventilation overall?' },
  5: { title: 'Hazardous materials', short: 'Hazards', lede: 'Asbestos, lead paint and anything else that could harm people working here. If you’re not sure, say so. Don’t disturb it to find out.', q: 'How high is the risk overall?' },
  6: { title: 'Structure', short: 'Structure', lede: 'Foundations, walls, floors and roof frame. Look for cracks, sagging and doors that stick.', q: 'How is the structure overall?' },
  7: { title: 'Outside, part by part', short: 'Outside', lede: 'Add each part of the outside as you walk round: roof, walls, windows, verandah.', noun: 'part', add: 'Add an outside part', where: 'Which part?', ph: 'For example, north wall, roof, front verandah' },
  8: { title: 'Inside, room by room', short: 'Inside', lede: 'Add each room as you walk through it.', noun: 'room', add: 'Add a room', where: 'Which room?', ph: 'For example, kitchen, main hall' },
  9: { title: 'Defects and repairs', short: 'Defects', lede: 'List what needs fixing, how soon, and roughly what it might cost.', noun: 'defect', add: 'Add a defect', where: 'Where is it?', ph: 'For example, roof, south wall, window 3' },
  10: { title: 'The place, at a glance', short: 'Summary', lede: '' },
};

const LABELS = {
  '1.address': 'Address of the place', '1.date': 'Date of your visit', '1.inspector': 'Your name', '1.client': 'Owner or custodian',
  '1.buildingType': 'What kind of place is it?', '1.heritageOverlay': 'Heritage listing or overlay', '1.constructionYear': 'Roughly when was it built?',
  '1.storeys': 'How many storeys?', '1.occupancy': 'Who uses it now?', '1.constructionType': 'What is it built of?', '1.roofType': 'What is the roof made of?',
  '1.notes': 'Anything else about the place',
  '2.rcdPresent': 'Is there a safety switch (RCD)?', '2.meterboard': 'Switchboard', '2.wiringType': 'Wiring', '2.lastTestDate': 'When was it last tested?', '2.externalServices': 'Power comes in',
  '3.waterPressure': 'Water pressure', '3.mainMaterial': 'Pipes', '3.hotWaterSystem': 'Hot water', '3.drainageType': 'Drains go to', '3.visibleLeaks': 'Any leaks or water stains?',
  '4.dampnessPresent': 'Any damp?', '4.dampnessType': 'What kind of damp?', '4.ventilationType': 'How does air move through?', '4.subfloorVent': 'Air under the floor', '4.mouldPresent': 'Any mould?',
  '5.asbestos': 'Asbestos', '5.asbestosNotes': 'Where, and what state is it in?', '5.leadPaint': 'Lead paint', '5.leadNotes': 'Where is the lead paint?', '5.otherHazards': 'Anything else hazardous?', '5.remediationReq': 'Does it need dealing with?',
  '6.foundationType': 'Foundations', '6.foundationCond': 'How are the foundations?', '6.wallConstruction': 'Walls', '6.cracksPresent': 'Any cracking?', '6.crackNotes': 'Describe the cracks',
  '6.movement': 'Any sign of movement?', '6.floorCondition': 'How is the floor structure?', '6.roofStructure': 'How is the roof frame?',
  '10.overallNotes': 'What you found', '10.recommendations': 'What should happen next', '10.urgentWorks': 'Urgent works', '10.nextInspection': 'Next visit due', '10.reportedBy': 'Report prepared by', '10.reportDate': 'Report date',
};
const HINTS = {
  '1.address': 'Street address, or how to find it.', '2.lastTestDate': 'A year is fine, or say you don’t know.', '6.crackNotes': 'Where, which way they run, and how wide if you can tell.',
  '10.overallNotes': 'A few plain sentences someone new could act on.', '10.urgentWorks': 'Anything unsafe, or getting worse fast.',
};
const GRADE_WORDS = { Good: 'Sound, needs only routine care', Fair: 'Some wear, keep an eye on it', Poor: 'Damaged, needs repair', Critical: 'Unsafe or failing now', 'N/A': 'Not part of this place' };
const RISK_WORDS = { Low: 'Nothing found, or well managed', Medium: 'Present but stable', High: 'Needs managing before any work', Critical: 'A danger now' };
const PRIO_WORDS = { Urgent: 'Act now', Important: 'Plan it this year', Routine: 'Fold into upkeep' };

/* ---------- small helpers ---------- */
const $ = (id) => document.getElementById(id);
function pKey(n) { return (n || '').trim().toLowerCase().replace(/\s+/g, ' '); }
function tileId(name) { let h = 0; const s = pKey(name); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return 'kcap'[h % 4] + 'dqsrb'[Math.floor(h / 4) % 5]; }
function tileSvg(id, style) { return `<svg class="tile" viewBox="0 0 100 100" aria-hidden="true" focusable="false"${style ? ` style="${style}"` : ''}><use href="#t-${id}"/></svg>`; }
function gradeOf(c) { return RISK[c] || (SYMS[c] ? c : null); }
function markHtml(c, word, risk) {
  if (!c) return '<span class="mark"><i class="none" aria-hidden="true">?</i>Not rated</span>';
  if (c === 'N/A') return '<span class="mark"><i class="none" aria-hidden="true">–</i>Not applicable</span>';
  const g = gradeOf(c); const label = (risk || (RISK[c] && c !== 'Critical')) ? `${c} risk` : c;
  return `<span class="mark"><i class="${g}" aria-hidden="true">${SYMS[g]}</i>${word === false ? `<span class="vh">${label}</span>` : label}</span>`;
}
function sentence(l) {
  return l.split(' ').map((w, i) => (i === 0 || /^[A-Z/]{2,4}$/.test(w) || /^\(?[A-Z]{2,}/.test(w)) ? w : w.toLowerCase()).join(' ');
}
function optLabel(o) { return String(o).replace(' — ', ', ').replace('—', 'Not chosen'); }
function shownName(n) { return n === OLD_SAMPLE ? SAMPLE_NAME : (n === UNTITLED ? 'Untitled report' : n); }
function niceDate(iso) { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }); }
function hasDataIn(fd, cd, id) {
  const f = (fd || {})[id];
  if (f && Object.values(f).some(v => v && v !== '' && v !== '—')) return true;
  return !!((cd || {})[id] || []).length;
}
function doneCount(fd, cd) { let n = 0; for (let i = 1; i <= 10; i++) if (hasDataIn(fd, cd, i)) n++; return n; }
function workingHasData() { return doneCount(formData, complexData) > 0; }
function isSample() { return currentSessionName === SAMPLE_NAME || currentSessionName === OLD_SAMPLE; }

/* ---------- storage hooks (same keys, safer naming) ---------- */
function persistCurrentSession() {
  if (currentSessionName === UNTITLED || isSample()) return;
  sessions[currentSessionName] = {
    formData: JSON.parse(JSON.stringify(formData)),
    complexData: JSON.parse(JSON.stringify(complexData)),
    photoData: JSON.parse(JSON.stringify(photoData)),
    savedAt: new Date().toISOString(),
  };
  try { localStorage.setItem(LS_SESS, JSON.stringify(sessions)); } catch (e) { showToast('This device is out of room. Download a copy of the report to keep it safe.'); }
}
/* Keep whatever is open before switching to something else, so nothing is lost. */
function stashWorking() {
  if (isSample() || !workingHasData()) return;
  if (currentSessionName === UNTITLED) {
    const t = new Date();
    currentSessionName = `Untitled report, ${niceDate(t)} ${t.toTimeString().slice(0, 5)}`;
  }
  persistCurrentSession();
}
function setWorking(name, fd, cd, pd) {
  formData = JSON.parse(JSON.stringify(fd || {}));
  complexData = { 7: [], 8: [], 9: [], ...JSON.parse(JSON.stringify(cd || {})) };
  photoData = JSON.parse(JSON.stringify(pd || {}));
  currentSessionName = name;
  saveAll();
  persistCurrentSession();
}

function showSaveIndicator() {
  const t = new Date().toTimeString().slice(0, 5);
  const note = $('dockNote'); if (note) note.textContent = isSample() ? 'The sample is not saved' : `Saved on this device at ${t}`;
}
function updateSessionLabels() { const el = $('topName'); if (el) el.textContent = shownName(currentSessionName); document.title = `${shownName(currentSessionName)} | STEWRD`; }

/* ---------- routing: #part-N opens a part, anything else the list ---------- */
function route() {
  if (Date.now() - (showToast.at || 0) > 1200) $('toast').hidden = true;
  const m = /^#part-(\d+)$/.exec(location.hash);
  const id = m ? Math.min(10, Math.max(1, parseInt(m[1], 10))) : 0;
  if (id) { currentSection = id; showReport(); } else showStart();
}
function showSection(id) {
  if (location.hash === `#part-${id}`) route(); else location.hash = `part-${id}`;
}
function goStart() { if (location.hash && location.hash !== '#reports') location.hash = 'reports'; else route(); }

/* ---------- start: your reports ---------- */
function cycleHtml(on) {
  const items = [['N', 'Notice', 'Walk round'], ['R', 'Record', 'Log something'], ['R', 'Read', 'What changed'], ['T', 'Tend', 'Plan the work']];
  return '<ol class="cycle" aria-label="Where this sits in the care cycle">' + items.map(([l, w, v], i) =>
    `<li class="${on.includes(i) ? 'on' : ''}"><b><span>${l}</span></b>${w} <em>${v}</em></li>`).join('') + '</ol>';
}
function miniStrip(fd, cd) {
  return '<span class="pstrip" aria-hidden="true">' + SECTION_TILES.map((t, i) => hasDataIn(fd, cd, i + 1)
    ? tileSvg(t) : '<span class="pstrip-empty"></span>').join('') + '</span>';
}
function reportRow(name, s, current) {
  const n = doneCount(s.formData, s.complexData);
  const state = n === 10 ? 'All ten parts filled in' : `${n} of 10 parts filled in`;
  const when = current ? 'Open now' : (s.savedAt ? `Edited ${niceDate(s.savedAt)}` : '');
  const del = current && (currentSessionName === UNTITLED || isSample()) ? '' :
    `<button class="linkish del" type="button" data-del="${esc(name)}" aria-label="Delete ${esc(shownName(name))}">Delete</button>`;
  return `<li class="rep"><button class="row" type="button" data-open="${esc(name)}" style="grid-template-columns:minmax(0,1fr) auto">
    <span><span class="nm">${esc(shownName(name))}</span><span class="sub" style="display:block">${state}.${when ? ' ' + when + '.' : ''}</span></span>
    <span class="end">${miniStrip(s.formData, s.complexData)}</span></button>${del}</li>`;
}
function railStart(count) {
  return `<p class="grp">Reports</p>
  <a href="#reports" aria-current="page">${tileSvg('kd')}<span class="nm">Your reports</span><span class="ct">${count || ''}</span></a>
  <button type="button" data-act="new">${tileSvg('cq')}<span class="nm">Start a new report</span></button>
  <button type="button" data-act="sample">${tileSvg('as')}<span class="nm">Open the sample</span></button>
  <button type="button" data-act="import">${tileSvg('pr')}<span class="nm">Bring in a file</span></button>`;
}
function bindActs(root) {
  root.querySelectorAll('[data-act]').forEach(b => b.onclick = () => ({ new: openNameSheet, sample: loadSampleData, import: () => $('importInput').click(), reports: goStart, share: openExportModal })[b.dataset.act]());
}
function showStart() {
  $('view-start').hidden = false; $('view-report').hidden = true; $('dock').hidden = true; document.body.classList.remove('docked');
  $('topExport').hidden = true; $('topReports').hidden = true; $('topBack').hidden = false; $('saveIndicator').hidden = true;
  $('topName').textContent = 'Fill in a condition report'; document.title = 'Fill in a condition report | STEWRD';
  const names = Object.keys(sessions).filter(n => n !== currentSessionName)
    .sort((a, b) => new Date(sessions[b].savedAt) - new Date(sessions[a].savedAt));
  let rows = '';
  const count = names.length + (workingHasData() ? 1 : 0);
  if (workingHasData()) rows += reportRow(currentSessionName, { formData, complexData }, true);
  rows += names.map(n => reportRow(n, sessions[n], false)).join('');
  if (!rows) rows = '<li class="empty-li" style="padding:8px 0"><p><b>No reports yet.</b> Start one on your next walk round. You can stop and pick it up again any time.</p><div class="actions" style="margin-top:14px"><button class="btn solid" type="button" data-act="new">Start a new report</button><button class="btn line" type="button" data-act="sample">Open the sample</button></div></li>';
  $('rail').innerHTML = railStart(count);
  $('tabs').innerHTML = `<a href="#reports" aria-current="page">${tileSvg('kd')}Reports</a><button type="button" data-act="new">${tileSvg('cq')}New</button><button type="button" data-act="sample">${tileSvg('as')}Sample</button><button type="button" data-act="import">${tileSvg('pr')}Bring in</button>`;
  $('view-start').innerHTML = `<header class="ph"><div class="ph-row"><div class="ph-t"><span class="ph-tile">${tileSvg('kd')}</span><div><h1 tabindex="-1">Condition reports</h1>
    <p class="ph-sub">Walk round the place with this open: ten short parts, one at a time. Works with no signal.</p></div></div>
    <div class="ph-act tabbed"><button class="btn solid" type="button" data-act="new">Start a new report</button><button class="btn line" type="button" data-act="sample">Open the sample</button></div></div>
    ${cycleHtml([0, 1])}</header>
  <div class="grid">
  <section class="pn c8" aria-labelledby="yr-h" style="align-self:start"><div class="pn-h"><h2 id="yr-h">Your reports</h2><span class="pn-side"><span class="ok">Saved on this device</span></span></div>
  <div class="pn-b"><ul class="list">${rows}</ul></div></section>
  <section class="pn c4" aria-labelledby="tp-h" style="align-self:start"><div class="pn-h"><h2 id="tp-h">The ten parts</h2></div><div class="pn-b">
  <ol class="mini">${SECTION_TILES.map((t, i) => `<li class="ro">${tileSvg(t)}<span>${i + 1}. ${COPY[i + 1].title}</span></li>`).join('')}</ol>
  <p class="mute" style="margin-top:10px;font-size:15px">Every report walks through these ten parts in order.</p>
  <div class="actions" style="margin-top:14px"><button class="btn line" type="button" data-act="import">Bring in a saved file</button></div>
  <p class="mute" style="margin-top:8px;font-size:15px">A Full copy (JSON) from this device or another. Photos stay on the device they were taken on.</p></div></section>
  </div>`;
  bindActs($('view-start')); bindActs($('rail')); bindActs($('tabs'));
  $('view-start').querySelectorAll('[data-open]').forEach(b => b.onclick = () => openReport(b.dataset.open));
  $('view-start').querySelectorAll('[data-del]').forEach(b => b.onclick = () => deleteSessionConfirm(b.dataset.del));
}
function firstOpenPart() { for (let i = 1; i <= 10; i++) if (!hasDataIn(formData, complexData, i)) return i; return 10; }
function openReport(name) {
  if (name !== currentSessionName) {
    const s = sessions[name]; if (!s) return;
    stashWorking();
    setWorking(name, s.formData, s.complexData, s.photoData);
  }
  showSection(firstOpenPart());
}
function loadSession(name) { openReport(name); }
function openSessionModal() { goStart(); }
function renderSessionList() { if (!$('view-start').hidden) showStart(); }
function deleteSessionConfirm(name) {
  showConfirm(`Delete ${shownName(name)}?`, 'It will be removed from this device. If you want to keep it, download a full copy first.', () => {
    delete sessions[name];
    try { localStorage.setItem(LS_SESS, JSON.stringify(sessions)); } catch (e) { }
    if (name === currentSessionName) { currentSessionName = UNTITLED; formData = {}; complexData = { 7: [], 8: [], 9: [] }; photoData = {}; saveAll(); }
    showStart(); showToast('Report deleted.');
  });
}

/* name a new report */
let lastFocus = null;
function openNameSheet() {
  lastFocus = document.activeElement;
  $('nameErr').hidden = true; $('nameIn').value = '';
  $('nameScrim').hidden = false; $('nameSheet').hidden = false;
  setTimeout(() => $('nameIn').focus(), 30);
}
function closeNameSheet() { $('nameScrim').hidden = true; $('nameSheet').hidden = true; if (lastFocus) lastFocus.focus(); }
function newSession() { openNameSheet(); }
function saveSessionAs() { openNameSheet(); }
function startNamed(e) {
  e.preventDefault();
  const name = $('nameIn').value.trim();
  const err = $('nameErr');
  if (!name) { err.textContent = 'Give the report a name, so you can find it again.'; err.hidden = false; $('nameIn').focus(); return; }
  if (sessions[name] || name === UNTITLED || name === SAMPLE_NAME) { err.textContent = 'There is already a report with that name. Try adding the date.'; err.hidden = false; $('nameIn').focus(); return; }
  stashWorking();
  setWorking(name, {}, {}, {});
  $('nameScrim').hidden = true; $('nameSheet').hidden = true;
  showSection(1);
  showToast(`${name} started. It saves on this device as you go.`);
}

function loadSampleData() {
  stashWorking();
  setWorking(SAMPLE_NAME, SAMPLE_FORM_DATA, SAMPLE_COMPLEX_DATA, {});
  showSection(1);
  showToast('This is the sample. Change anything: it isn\u2019t saved.');
}
function dismissDemo() { goStart(); }

/* bring in a saved file */
function importFile(file) {
  const r = new FileReader();
  r.onload = () => {
    let d; try { d = JSON.parse(r.result); } catch (e) { d = null; }
    if (!d || typeof d.formData !== 'object' || typeof d.complexData !== 'object') { showToast('That file isn’t a STEWRD report. Choose a file made with Full copy (JSON).'); return; }
    let name = shownName(d.sessionName || 'Report from a file');
    if (name === 'Untitled report' || name === SAMPLE_NAME) name = `${name}, from a file`;
    const base = name; let i = 2; while (sessions[name] || name === currentSessionName) name = `${base} (${i++})`;
    const pd = {}; Object.entries(d.photoData || {}).forEach(([k, v]) => { if (Array.isArray(v)) pd[k] = v; });
    stashWorking();
    setWorking(name, d.formData, d.complexData, pd);
    showStart(); showToast(`Brought in ${name}.`);
  };
  r.onerror = () => showToast('That file could not be read. Try downloading it again.');
  r.readAsText(file);
}

/* ---------- a part of the report ---------- */
function updateNav() { renderStrip(); }
function renderSidebarNav() { }
function renderPillStrip() { renderStrip(); }
function renderStrip() {
  const el = $('strip'); if (!el) return;
  el.innerHTML = SECTIONS.map((s, i) => {
    const done = sectionHasData(s.id);
    const c = getConditionForSection(s); const g = gradeOf(c);
    const gm = g ? `<span class="gm mark"><i class="${g}" aria-hidden="true">${SYMS[g]}</i></span>` : '';
    const state = done ? (c ? `, ${s.id === 5 ? c + ' risk' : c}` : ', filled in') : ', not started';
    return `<a href="#part-${s.id}"${s.id === currentSection ? ' aria-current="step"' : ''}>${done ? tileSvg(SECTION_TILES[i]) : `<span class="empty" aria-hidden="true">${s.id}</span>`}${gm}<span class="lbl">${COPY[s.id].short}<span class="vh">${state}</span></span></a>`;
  }).join('');
  const cur = el.querySelector('[aria-current]');
  if (cur && el.scrollWidth > el.clientWidth) el.scrollLeft = cur.offsetLeft - el.clientWidth / 2 + cur.offsetWidth / 2;
  const n = doneCount(formData, complexData);
  $('rail').innerHTML = `<a href="#reports">${tileSvg('kd')}<span class="nm">Your reports</span></a>
    <p class="grp">${esc(shownName(currentSessionName))}: ${n} of 10</p>` + SECTIONS.map((s, i) => {
    const done = sectionHasData(s.id); const c = getConditionForSection(s); const g = gradeOf(c);
    const state = done ? (c ? `, ${s.id === 5 ? c + ' risk' : c}` : ', filled in') : ', not started';
    return `<a href="#part-${s.id}"${s.id === currentSection ? ' aria-current="step"' : ''}>${done ? tileSvg(SECTION_TILES[i]) : `<span class="num" aria-hidden="true">${s.id}</span>`}<span class="nm">${COPY[s.id].short}</span><span class="vh">${state}</span>${g ? `<span class="mark"><i class="${g}" aria-hidden="true">${SYMS[g]}</i></span>` : ''}</a>`;
  }).join('') + `<p class="grp">Share</p><button type="button" data-act="share">${tileSvg('cb')}<span class="nm">Share the report</span></button>`;
  bindActs($('rail'));
}
function showReport() {
  $('view-start').hidden = true; $('view-report').hidden = false; $('dock').hidden = false; document.body.classList.add('docked'); $('tabs').innerHTML = '';
  $('topExport').hidden = false; $('topReports').hidden = false; $('topBack').hidden = true; $('saveIndicator').hidden = false;
  $('saveIndicator').textContent = isSample() ? 'Sample, not saved' : 'Saved on this device';
  updateSessionLabels();
  renderSection(currentSection);
  renderStrip();
  const pt = document.querySelector('#mainContent > .part'); if (pt) pt.classList.add('view-in');
  window.scrollTo(0, 0);
  const h = document.querySelector('#mainContent h1'); if (h) h.focus({ preventScroll: true });
}

function gradePicker(name, opts, val, words, legend, big) {
  const na = opts.length === 5 ? ' na' : '';
  return `<fieldset class="field gp"><legend class="lab"${big ? ' style="font-size:20px"' : ''}>${legend}</legend><div class="grade${na}">` + opts.map((o, i) => {
    const id = `${name}_${i}`;
    return `<input type="radio" name="${name}" id="${id}" value="${esc(o)}"${val === o ? ' checked' : ''}><label for="${id}">${o === 'N/A' ? '<span class="mark"><i class="none" aria-hidden="true">–</i>N/A</span>' : markHtml(o, true, words === RISK_WORDS)}<small>${words[o] || ''}</small></label>`;
  }).join('') + '</div></fieldset>';
}
function fieldHtml(sid, f) {
  const val = getField(sid, f.key), key = `${sid}.${f.key}`, id = `f_${sid}_${f.key}`;
  const label = LABELS[key] || sentence(f.label);
  const hint = HINTS[key] ? `<p class="hint">${HINTS[key]}</p>` : '';
  const ph = f.placeholder ? ` placeholder="${esc(f.placeholder.replace(/^e\.g\. ?/, 'For example, '))}"` : '';
  const data = `data-section="${sid}" data-key="${f.key}"`;
  if (f.type === 'radio') {
    return `<fieldset class="field"><legend class="lab">${label}</legend>${hint}<div class="choices">` + f.options.map((o, i) =>
      `<input type="radio" name="r_${sid}_${f.key}" id="${id}_${i}" value="${esc(o)}" ${data}${val === o ? ' checked' : ''}><label for="${id}_${i}">${esc(optLabel(o))}</label>`).join('') + '</div></fieldset>';
  }
  let input;
  if (f.type === 'textarea') input = `<textarea class="in" id="${id}" ${data}${ph}>${esc(val)}</textarea>`;
  else if (f.type === 'select') input = `<select class="in" id="${id}" ${data}>` + f.options.map(o => `<option value="${esc(o)}"${val === o ? ' selected' : ''}>${esc(optLabel(o))}</option>`).join('') + '</select>';
  else input = `<input class="in" type="${f.type}" id="${id}" ${data} value="${esc(val)}"${ph}${f.type === 'number' ? ' inputmode="numeric"' : ''}>`;
  return `<div class="field"><label class="lab" for="${id}">${label}${f.req ? '' : ''}</label>${hint}${input}</div>`;
}
function fieldsHtml(sec, skip) {
  let out = '', pair = [];
  const flush = () => { if (pair.length) { out += pair.length > 1 ? `<div class="grid2">${pair.join('')}</div>` : pair[0]; pair = []; } };
  sec.fields.forEach(f => {
    if (skip && skip.includes(f.key)) return;
    const short = ['text', 'number', 'date', 'select'].includes(f.type) && f.span !== 2;
    if (short) { pair.push(fieldHtml(sec.id, f)); if (pair.length === 2) flush(); }
    else { flush(); out += fieldHtml(sec.id, f).replace('<label class="lab"', f.key === 'notes' ? '<label class="lab"' : '<label class="lab"'); }
  });
  flush();
  return out.replace(/(<(?:label|legend) class="lab"[^>]*>)(Notes &amp; observations|Notes & observations)/g, '$1What did you notice?');
}
function entryRow(secId, e, i) {
  const photos = (photoData[e.id] || []).length;
  let sub = e.ref;
  if (secId === 9) {
    if (e.priority) sub += `. ${e.priority}: ${PRIO_WORDS[e.priority] ? PRIO_WORDS[e.priority].toLowerCase() : ''}`;
    if (e.estimatedCost && parseFloat(e.estimatedCost) > 0) sub += `. About $${parseFloat(e.estimatedCost).toLocaleString('en-AU')}`;
  }
  if (photos) sub += `. ${photos} photo${photos > 1 ? 's' : ''}`;
  const note = e.notes ? `<span class="sub note-line">${esc(e.notes)}</span>` : '';
  return `<li><button class="row" type="button" data-edit="${i}">${tileSvg(tileId(e.location))}<span><span class="nm">${esc(e.location)}</span><span class="sub" style="display:block">${esc(sub)}.</span>${note}</span><span class="end">${markHtml(e.condition || '')}</span></button></li>`;
}
function renderSection(id) {
  const sec = SECTIONS.find(s => s.id === id); if (!sec) return;
  const c = COPY[id];
  let html = `<div class="part"><header class="ph"><div class="crumbs"><a href="#reports">Your reports</a><span aria-hidden="true">/</span><span>${esc(shownName(currentSessionName))}</span><span aria-hidden="true">/</span><span>Part ${id} of 10</span></div><div class="ph-row"><div class="ph-t"><span class="ph-tile">${tileSvg(SECTION_TILES[id - 1])}</span><div><h1 tabindex="-1">${c.title}</h1>${sec.type === 'summary' ? '' : `<p class="ph-sub">${c.lede}</p>`}</div></div></div></header>`;
  if (isSample() && id === 1) html += `<p class="callout" style="margin-bottom:8px">You’re looking at the sample, a filled-in report for a Victorian cottage. Change anything: it isn’t saved. <button class="linkish" type="button" data-go-start>Back to your reports</button></p>`;
  if (sec.type === 'summary') { html += summaryHtml(sec); }
  else {
    html += '<section class="pn"><div class="pn-b">';
    if (sec.type === 'form') html += fieldsHtml(sec);
    if (sec.type === 'form+condition') {
      const opts = sec.condOptions || CONDITIONS;
      html += gradePicker(`cond_${id}`, opts, getField(id, sec.condKey), sec.condOptions ? RISK_WORDS : GRADE_WORDS, c.q, true);
      html += fieldsHtml(sec);
    }
    if (sec.type === 'complex' || sec.type === 'defects') {
      const list = complexData[id] || [];
      const count = list.length ? `${list.length} so far.` : '';
      html = html.replace(/<section class="pn"><div class="pn-b">$/, `<section class="pn"><div class="pn-h"><h2>${list.length ? `${list.length} ${c.noun}${list.length > 1 ? 's' : ''} so far` : 'Nothing added yet'}</h2><span class="pn-side"><button class="btn line" type="button" data-add="${id}">+ ${c.add}</button></span></div><div class="pn-b">`);
      html += list.length ? `<ul class="list">${list.map((e, i) => entryRow(id, e, i)).join('')}</ul>`
        : `<div class="callout"><p> Tap ${c.add.toLowerCase()} for each ${c.noun} you look at. A photo helps the next person see what you saw.</p></div>`;
      if (id === 9) {
        const total = list.reduce((s, e) => s + (parseFloat(e.estimatedCost) || 0), 0);
        if (total > 0) html += `<p class="total">Rough total of the costs: <b>$${total.toLocaleString('en-AU')}</b></p>`;
      }
    }
    html += '</div></section>';
  }
  html += '</div>';
  const main = $('mainContent');
  main.innerHTML = html;
  bindPart(sec);
  renderDock(id);
}
function bindPart(sec) {
  const main = $('mainContent');
  main.querySelectorAll('input[data-key], textarea[data-key]').forEach(el => el.addEventListener(el.type === 'radio' ? 'change' : 'input', () => handleFieldInput(el)));
  main.querySelectorAll('select[data-key]').forEach(el => el.addEventListener('change', () => handleFieldInput(el)));
  main.querySelectorAll(`input[name^="cond_"]`).forEach(el => el.addEventListener('change', () => {
    const sid = parseInt(el.name.slice(5), 10); const s = SECTIONS.find(x => x.id === sid);
    setField(sid, s.condKey || 'overallCondition', el.value);
    if (sid === 10) renderGlance();
  }));
  main.querySelectorAll('[data-add]').forEach(b => b.onclick = () => openDrawer(parseInt(b.dataset.add, 10)));
  main.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openDrawer(sec.id, parseInt(b.dataset.edit, 10)));
  main.querySelectorAll('[data-go-start]').forEach(b => b.onclick = goStart);
  main.querySelectorAll('[data-share]').forEach(b => b.onclick = () => share(b.dataset.share));
}
function renderDock(id) {
  const prev = $('prevBtn'), next = $('nextBtn');
  prev.textContent = id > 1 ? 'Back' : 'Your reports';
  prev.onclick = () => id > 1 ? showSection(id - 1) : goStart();
  if (id < 10) { next.textContent = `Next: ${COPY[id + 1].short}`; next.onclick = () => showSection(id + 1); }
  else { next.textContent = 'Share the report'; next.onclick = openExportModal; }
  showSaveIndicator();
}

/* ---------- summary ---------- */
function placeParts() {
  const parts = [];
  [2, 3, 4, 5, 6].forEach(id => { const s = SECTIONS.find(x => x.id === id); const c = getField(id, s.condKey); if (c && c !== 'N/A') parts.push({ name: COPY[id].title, c, tile: SECTION_TILES[id - 1] }); });
  [7, 8].forEach(id => (complexData[id] || []).forEach(e => { if (e.condition && e.condition !== 'N/A') parts.push({ name: e.location, c: e.condition, tile: tileId(e.location) }); }));
  return parts;
}
function glanceText() {
  const parts = placeParts();
  if (!parts.length) return 'Nothing rated yet. As you rate each part, it joins the place’s mosaic here.';
  const bad = parts.filter(p => ['Poor', 'Critical'].includes(gradeOf(p.c))).length;
  const defects = complexData[9] || []; const urgent = defects.filter(d => d.priority === 'Urgent').length;
  let t = `${parts.length} part${parts.length > 1 ? 's' : ''} rated. `;
  t += bad ? `${bad} need${bad > 1 ? '' : 's'} repair or attention now. ` : 'None needs repair right now. ';
  if (defects.length) t += `${defects.length} defect${defects.length > 1 ? 's are' : ' is'} on the list${urgent ? `, ${urgent} of them urgent` : ''}.`;
  return t.trim();
}
function glanceHtml() {
  const parts = placeParts();
  const counts = ['Good', 'Fair', 'Poor', 'Critical'].map(g => [g, parts.filter(p => gradeOf(p.c) === g).length]);
  const tiles = parts.map(p => { const g = gradeOf(p.c); return `<span class="t" title="${esc(p.name)}: ${esc(p.c)}">${tileSvg(p.tile)}<span class="gm ${g}" aria-hidden="true">${SYMS[g]}</span><span class="vh">${esc(p.name)}, ${esc(p.c)}</span></span>`; }).join('');
  return `<p>${glanceText()}</p>
    ${parts.length ? `<ul class="counts">${counts.map(([g, n]) => `<li>${markHtml(g)} <span class="mute">${n}</span></li>`).join('')}</ul>
    <div class="mosaic" style="--ts:44px;margin-top:14px">${tiles}</div><p class="mute" style="margin-top:10px;font-size:16px">One tile for each part you rated, with its condition on the corner.</p>` : ''}`;
}
function renderGlance() { const g = $('glance'); if (g) g.innerHTML = glanceHtml(); }
function summaryHtml(sec) {
  const shares = [
    ['print', 'Print, or save as PDF', 'A clean report with every part, ready to print', 'Print'],
    ['word', 'Word document', 'Tables you can edit, opens in Word or any browser', 'Download'],
    ['csv', 'Spreadsheet (CSV)', 'Outside parts, rooms and defects, one per row', 'Download'],
    ['json', 'Full copy (JSON)', 'To keep, or to open on another device', 'Download'],
  ];
  return `<section class="pn"><div class="pn-h"><h2>Every part rated</h2></div><div class="pn-b" id="glance">${glanceHtml()}</div></section>
    <section class="pn"><div class="pn-h"><h2>Your summary</h2></div><div class="pn-b">
    ${gradePicker('cond_10', CONDITIONS.filter(c => c !== 'N/A'), getField(10, 'overallCondition'), GRADE_WORDS, 'Overall, the place is', true)}
    ${fieldsHtml(sec)}</div></section>
    <section class="pn" id="share"><div class="pn-h"><h2>Share the report</h2><span class="pn-side">Stays on this device until you download it</span></div><div class="pn-b">
    <ul class="list share">${shares.map(([k, n, s, a]) => `<li><button class="row" type="button" data-share="${k}" style="grid-template-columns:minmax(0,1fr) auto"><span><span class="nm">${n}</span><span class="sub" style="display:block">${s}</span></span><span class="end act">${a}</span></button></li>`).join('')}</ul></div></section>`;
}
function share(kind) {
  if (kind === 'print') {
    const w = window.open('', '_blank');
    if (!w) { showToast('Your browser blocked the print window. Try Word document instead, then print that.'); return; }
    w.document.open(); w.document.write(reportHtml()); w.document.close();
    setTimeout(() => { try { w.focus(); w.print(); } catch (e) { } }, 400);
  }
  if (kind === 'word') exportWord();
  if (kind === 'csv') { exportCSV(); showToast('Spreadsheet downloaded.'); }
  if (kind === 'json') { exportJSON(); showToast('Full copy downloaded. Bring it in on any device from Your reports.'); }
  closeExportModal();
}
function openExportModal() {
  $('shareList').innerHTML = [['print', 'Print, or save as PDF'], ['word', 'Word document'], ['csv', 'Spreadsheet (CSV)'], ['json', 'Full copy (JSON)']]
    .map(([k, n]) => `<li><button class="row" type="button" data-share="${k}" style="grid-template-columns:minmax(0,1fr) auto"><span class="nm">${n}</span><span class="end act">${k === 'print' ? 'Print' : 'Download'}</span></button></li>`).join('');
  $('shareList').querySelectorAll('[data-share]').forEach(b => b.onclick = () => share(b.dataset.share));
  lastFocus = document.activeElement;
  $('exportScrim').hidden = false; $('exportModal').hidden = false;
  setTimeout(() => $('exportModal').querySelector('.sheet-close').focus(), 30);
}
function closeExportModal() {
  if ($('exportModal').hidden) return;
  $('exportScrim').hidden = true; $('exportModal').hidden = true; if (lastFocus) lastFocus.focus();
}

/* ---------- entry sheet (rooms, outside parts, defects) ---------- */
function openDrawer(secId, editIndex = null) {
  drawerSection = secId; drawerEditIndex = editIndex; drawerPhotos = [];
  const c = COPY[secId], isEdit = editIndex !== null;
  const e = isEdit ? (complexData[secId] || [])[editIndex] : {};
  if (isEdit && photoData[e.id]) drawerPhotos = [...photoData[e.id]];
  $('drawerKicker').textContent = `${c.title}, ${isEdit ? e.ref : nextRef(secId)}`;
  $('drawerTitle').textContent = isEdit ? `Edit ${e.location}` : c.add;
  $('drawerSaveBtn').textContent = isEdit ? 'Save changes' : `Save ${c.noun}`;
  let h = `<div class="field"><label class="lab" for="d_location">${c.where}</label><input class="in" id="d_location" value="${esc(e.location || '')}" placeholder="${esc(c.ph)}" autocomplete="off"></div>
    ${gradePicker('dCond', CONDITIONS, e.condition || '', GRADE_WORDS, secId === 8 ? 'How is it?' : 'What condition is it in?').replace('class="grade na"', 'class="grade two"')}
    <div class="field"><label class="lab" for="d_notes">What did you notice?</label><textarea class="in" id="d_notes" placeholder="What you saw, where, and how big">${esc(e.notes || '')}</textarea></div>`;
  if (secId === 9) {
    h += `<fieldset class="field"><legend class="lab">How soon?</legend><div class="choices">${PRIORITIES.map((p, i) =>
      `<input type="radio" name="dPrio" id="dPrio_${i}" value="${p}"${e.priority === p ? ' checked' : ''}><label for="dPrio_${i}">${p}<span class="mute" style="font-weight:400">, ${PRIO_WORDS[p].toLowerCase()}</span></label>`).join('')}</div></fieldset>
      <div class="field"><label class="lab" for="d_sugWork">What work would fix it?</label><textarea class="in" id="d_sugWork" placeholder="The repair, and who should do it">${esc(e.suggestedWork || '')}</textarea></div>
      <div class="field"><label class="lab" for="d_cost">Rough cost (AUD)</label><p class="hint">A guess is fine. Leave it blank if you don’t know.</p><input class="in" type="number" inputmode="numeric" id="d_cost" value="${esc(e.estimatedCost || '')}" placeholder="0" style="max-width:220px"></div>`;
  }
  h += `<div class="field"><span class="lab">Photos</span><div class="actions"><button class="btn line" type="button" onclick="openCamera()">Take a photo</button><button class="btn line" type="button" onclick="openGallery()">Choose from this device</button></div><div class="photos" id="drawerPhotoStrip"></div></div>`;
  if (isEdit) h += `<p style="margin-top:22px"><button class="linkish del" type="button" id="drawerDelete">Delete this ${c.noun}</button></p>`;
  $('drawerBody').innerHTML = h;
  renderDrawerPhotos();
  if (isEdit) $('drawerDelete').onclick = () => { const i = drawerEditIndex, s = drawerSection; closeDrawer(); deleteEntry(s, i); };
  lastFocus = document.activeElement;
  $('drawerOverlay').hidden = false; $('entryDrawer').hidden = false;
  setTimeout(() => $('d_location').focus(), 30);
}
function closeDrawer() {
  $('drawerOverlay').hidden = true; $('entryDrawer').hidden = true;
  drawerSection = null; drawerEditIndex = null; drawerPhotos = [];
  if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
}
function renderDrawerPhotos() {
  const strip = $('drawerPhotoStrip'); if (!strip) return;
  strip.innerHTML = drawerPhotos.map((p, i) => `<span class="ph"><img src="${p}" alt="Photo ${i + 1}"><button type="button" onclick="removeDrawerPhoto(${i})" aria-label="Remove photo ${i + 1}">✕</button></span>`).join('');
}
function saveDrawerEntry() {
  const loc = ($('d_location').value || '').trim();
  if (!loc) { showToast(`Say ${COPY[drawerSection].where.toLowerCase().replace('?', '')} first.`); $('d_location').focus(); return; }
  const secId = drawerSection, isNew = drawerEditIndex === null;
  const old = isNew ? null : complexData[secId][drawerEditIndex];
  const cond = document.querySelector('input[name="dCond"]:checked');
  const entry = { ref: isNew ? nextRef(secId) : old.ref, id: isNew ? genId() : old.id, location: loc, notes: ($('d_notes').value || '').trim(), condition: cond ? cond.value : '' };
  if (secId === 9) {
    const pr = document.querySelector('input[name="dPrio"]:checked');
    entry.priority = pr ? pr.value : '';
    entry.suggestedWork = ($('d_sugWork').value || '').trim();
    entry.estimatedCost = $('d_cost').value || '';
  }
  if (drawerPhotos.length) photoData[entry.id] = [...drawerPhotos]; else delete photoData[entry.id];
  if (isNew) { (complexData[secId] = complexData[secId] || []).push(entry); } else complexData[secId][drawerEditIndex] = entry;
  saveAll();
  const noun = COPY[secId].noun;
  closeDrawer();
  renderSection(currentSection); renderStrip();
  showToast(isNew ? `${loc} added.` : `${loc} saved.`);
}
function selectDrawerCond() { }
function selectDrawerPrio() { }

/* ---------- confirm, toast, camera, lightbox ---------- */
function showConfirm(title, msg, onOk, okLabel = 'Delete') {
  $('confirmTitle').textContent = title; $('confirmMsg').textContent = msg; $('confirmOkBtn').textContent = okLabel;
  confirmCallback = onOk; lastFocus = document.activeElement;
  $('confirmModal').classList.add('open');
  setTimeout(() => $('confirmOkBtn').focus(), 30);
}
let toastT = null;
function showToast(msg) {
  const el = $('toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3600); showToast.at = Date.now();
}

/* ---------- the printable report (Print, and the Word document) ---------- */
function reportHtml() {
  const v = (x) => (x && x !== '—') ? esc(x).replace(/\n/g, '<br>') : '<span class="no">Not recorded</span>';
  const g = (c, risk) => {
    if (!c) return '<span class="no">Not rated</span>';
    if (c === 'N/A') return 'Not applicable';
    const k = gradeOf(c);
    return `<span class="g ${k}">${SYMS[k]}</span> ${esc(c)}${risk ? ' risk' : ''}`;
  };
  const p = formData[1] || {}, sum = formData[10] || {};
  let h = `<!DOCTYPE html><html lang="en-AU"><head><meta charset="UTF-8"><title>${esc(shownName(currentSessionName))}: condition report</title>
  <link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">
  <style>
  body{font:16px/1.5 "Atkinson Hyperlegible",Arial,sans-serif;color:#23201C;background:#fff;max-width:820px;margin:32px auto;padding:0 24px}
  h1{font-size:34px;line-height:1.1;margin:0 0 6px} h2{font-size:22px;margin:34px 0 10px;padding-top:14px;border-top:2px solid #23201C}
  .meta{color:#5A534A;margin:0 0 4px} table{width:100%;border-collapse:collapse;margin-top:8px}
  th,td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid #D9D1C3} th{font-weight:700;background:#F5F0E6}
  td.k{width:38%;color:#5A534A}
  .g{display:inline-block;width:18px;height:18px;border-radius:4px;text-align:center;font-size:11px;line-height:18px;color:#23201C}
  .g.Good{background:#8DAE8E}.g.Fair{background:#D2AE5E}.g.Poor{background:#C27650}.g.Critical{background:#6B3F4B;color:#F5F0E6}
  .no{color:#7A7166} .foot{margin-top:40px;color:#5A534A;font-size:13px;border-top:1px solid #D9D1C3;padding-top:10px}
  @media print{body{margin:0;max-width:none} h2{break-after:avoid} tr{break-inside:avoid}}
  </style></head><body>
  <h1>Condition report: ${esc(shownName(currentSessionName))}</h1>
  <p class="meta">${p.address ? esc(p.address).replace(/\n/g, ', ') : ''}</p>
  <p class="meta">Visited ${p.date ? esc(niceDate(p.date)) : 'on a date not recorded'}${p.inspector ? ` by ${esc(p.inspector)}` : ''}${p.client ? `, for ${esc(p.client)}` : ''}.</p>`;
  h += `<h2>Summary</h2><table>
    <tr><td class="k">Overall, the place is</td><td>${g(sum.overallCondition)}</td></tr>
    <tr><td class="k">What was found</td><td>${v(sum.overallNotes)}</td></tr>
    <tr><td class="k">What should happen next</td><td>${v(sum.recommendations)}</td></tr>
    <tr><td class="k">Urgent works</td><td>${v(sum.urgentWorks)}</td></tr>
    <tr><td class="k">Next visit due</td><td>${v(sum.nextInspection)}</td></tr></table>`;
  [1, 2, 3, 4, 5, 6].forEach(id => {
    const sec = SECTIONS.find(s => s.id === id), fd = formData[id] || {};
    h += `<h2>${COPY[id].title}</h2><table>`;
    if (sec.condKey) h += `<tr><td class="k">${esc(COPY[id].q.replace('?', ''))}</td><td>${g(fd[sec.condKey], id === 5)}</td></tr>`;
    sec.fields.forEach(f => {
      let label = LABELS[`${id}.${f.key}`] || sentence(f.label);
      if (f.key === 'notes') label = id === 1 ? label : 'What was noticed'; if (id === 1 && f.key === 'inspector') label = 'Visited by'; if (id === 1 && f.key === 'date') label = 'Date of the visit';
      const raw = fd[f.key] || '';
      h += `<tr><td class="k">${esc(label)}</td><td>${v((f.type === 'radio' || f.type === 'select') && raw ? optLabel(raw) : raw)}</td></tr>`;
    });
    h += '</table>';
  });
  [7, 8, 9].forEach(id => {
    const list = complexData[id] || [];
    h += `<h2>${COPY[id].title}</h2>`;
    if (!list.length) { h += '<p class="no">Nothing recorded.</p>'; return; }
    h += `<table><tr><th>Ref</th><th>${id === 8 ? 'Room' : id === 9 ? 'Where' : 'Part'}</th><th>Condition</th>${id === 9 ? '<th>How soon</th><th>Work to fix it</th><th>Rough cost</th>' : ''}<th>Notes</th></tr>`;
    list.forEach(e => {
      const n = (photoData[e.id] || []).length;
      const cost = e.estimatedCost && parseFloat(e.estimatedCost) > 0 ? '$' + parseFloat(e.estimatedCost).toLocaleString('en-AU') : '<span class="no">None given</span>';
      h += `<tr><td>${esc(e.ref)}</td><td>${esc(e.location)}</td><td>${g(e.condition)}</td>${id === 9 ? `<td>${v(e.priority)}</td><td>${v(e.suggestedWork)}</td><td>${cost}</td>` : ''}<td>${v(e.notes)}${n ? `<br><span class="no">${n} photo${n > 1 ? 's' : ''} kept on the device</span>` : ''}</td></tr>`;
    });
    h += '</table>';
    if (id === 9) { const t = list.reduce((s, e) => s + (parseFloat(e.estimatedCost) || 0), 0); if (t > 0) h += `<p><b>Rough total:</b> $${t.toLocaleString('en-AU')}</p>`; }
  });
  h += `<p class="foot">Made with STEWRD, Fill in a condition report (mightytonylun.github.io/stewrd). Preliminary suggestions, not professional advice. For significant fabric, safety or structural concerns, ask a qualified heritage practitioner.${sum.reportedBy ? ` Prepared by ${esc(sum.reportedBy)}${sum.reportDate ? `, ${esc(niceDate(sum.reportDate))}` : ''}.` : ''}</p></body></html>`;
  return h;
}

/* ---------- start ---------- */
document.addEventListener('DOMContentLoaded', () => {
  loadAll();
  if (currentSessionName === OLD_SAMPLE) currentSessionName = SAMPLE_NAME;
  injectManifest();
  registerServiceWorker();
  $('topReports').onclick = goStart;
  $('topExport').onclick = openExportModal;
  $('nameForm').addEventListener('submit', startNamed);
  document.querySelectorAll('[data-close-name]').forEach(b => b.onclick = closeNameSheet);
  $('nameScrim').onclick = closeNameSheet;
  $('exportScrim').onclick = closeExportModal;
  $('drawerOverlay').onclick = closeDrawer;
  $('importInput').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) importFile(f); e.target.value = ''; });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('confirmModal').classList.contains('open')) resolveConfirm(false);
    else if (!$('entryDrawer').hidden) closeDrawer();
    else if (!$('nameSheet').hidden) closeNameSheet();
    else if (!$('exportModal').hidden) closeExportModal();
    else if ($('lightboxModal').classList.contains('open')) closeLightbox();
  });
  /* keep Tab inside whichever dialog is open */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const box = $('confirmModal').classList.contains('open') ? $('confirmModal') : ['entryDrawer', 'nameSheet', 'exportModal'].map($).find(el => !el.hidden);
    if (!box) return;
    const f = [...box.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el => el.offsetParent !== null);
    if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  window.addEventListener('hashchange', route);
  route();
});
