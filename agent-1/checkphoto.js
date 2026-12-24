/* STEWRD Check a photo. Home is the logbook; a check is four steps (photo, which part, four questions, result).
   Saved data is unchanged: logbook in localStorage 'stewrd_logbook_v1' ({entries:[{id,part,condition,date,note,source,issues,action,model,method,thumb}]}); method says how a photo check was graded, and older checks have none,
   AI keys in 'stewrd_api_key_<provider>', chosen provider in 'stewrd_provider'. */
(function () {
  'use strict';
  var G = window.STEWRD_GRADING; /* the checks, questions and rules: grading.js */
  var $ = function (id) { return document.getElementById(id); };
  var LB_KEY = 'stewrd_logbook_v1';
  var CONDS = ['Good', 'Fair', 'Poor', 'Critical'];
  var SYM = { Good: '●', Fair: '▲', Poor: '■', Critical: '✖' };
  /* who should act, and by when: two short lines in the Who widget */
  var WHO = {
    Good: ['No one yet', 'Keep an eye on it at the next walk round'],
    Fair: ['You or a handyperson', 'Within the year'],
    Poor: ['A tradesperson with heritage experience', 'Within three to six months'],
    Critical: ['A heritage specialist', 'Now. Keep people safe in the meantime']
  };
  /* who and when, except that a possible fall is looked at first, so "no one yet" never sits beside "keep clear" */
  function todo(c, keepClear) {
    if (!keepClear || c === 'Critical') return WHO[c];
    var low = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
    return ['Someone to check nothing can fall', 'Before anyone goes near. Then ' + (c === 'Good' ? low(WHO[c][1]) : low(WHO[c][0]) + ', ' + low(WHO[c][1]))];
  }
  /* shown with Good and Fair only: the other grades already send people to someone */
  var ONE_PHOTO = 'This is from one photo, and it can miss things. If it’s getting worse or you’re worried, ask a professional.';
  function caution(r) { return r.photos > 1 ? ONE_PHOTO.replace('one photo', 'two photos') : ONE_PHOTO; }
  function mild(c) { return c === 'Good' || c === 'Fair'; }
  var DUE_DAYS = 180;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtDate(iso) { return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function pKey(n) { return (n || '').trim().toLowerCase().replace(/\s+/g, ' '); }
  function day(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } /* the date where the person is, not UTC */
  function today() { return day(new Date()); }

  /* each part gets its own encaustic tile, chosen from its name, so it is the same tile every time */
  var SETS = 'kcap', PATS = 'dqsrb';
  function tileId(name) { var h = 0, s = pKey(name); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return SETS[h % 4] + PATS[Math.floor(h / 4) % 5]; }
  function tile(name, style) { return '<svg class="tile" viewBox="0 0 100 100" aria-hidden="true" focusable="false"' + (style ? ' style="' + style + '"' : '') + '><use href="#t-' + tileId(name) + '"/></svg>'; }
  function mark(c, word) { return c && SYM[c] ? '<span class="mark"><i class="' + c + '" aria-hidden="true">' + SYM[c] + '</i>' + (word === false ? '<span class="vh">' + c + '</span>' : c) + '</span>' : ''; }

  /* ---------- logbook data ---------- */
  function lbLoad() { try { var d = JSON.parse(store.get(LB_KEY)); return d && Array.isArray(d.entries) ? d : { entries: [] }; } catch (e) { return { entries: [] }; } }
  function lbSave(d) { if (store.set(LB_KEY, JSON.stringify(d))) return true; toast('Your browser storage is full. Download the logbook, then clear some old photos.'); return false; }
  function parts() {
    var by = Object.create(null); /* no built-in names, so a part can be called anything */
    lbLoad().entries.forEach(function (e) { if (!e || !e.part || !e.date) return; var k = pKey(e.part); (by[k] = by[k] || []).push(e); });
    return Object.keys(by).map(function (k) {
      var list = by[k].sort(function (a, b) { return b.date.localeCompare(a.date); });
      return { name: list[0].part, latest: list[0], prev: list[1] || null, all: list };
    }).sort(function (a, b) { return b.latest.date.localeCompare(a.latest.date); });
  }
  function partFor(name) { var k = pKey(name); var ps = parts(); for (var i = 0; i < ps.length; i++) if (pKey(ps[i].name) === k) return ps[i]; return null; }
  /* photo checks graded in different ways can't show a change: the difference may only be the method */
  function alike(a, b) { return !(a.source === 'photo check' && b.source === 'photo check' && (a.method || '') !== (b.method || '')); }
  function changed(p) { return p.prev && alike(p.prev, p.latest) && p.prev.condition !== p.latest.condition; }
  function unlike(p) { return p.prev && !alike(p.prev, p.latest) && p.prev.condition !== p.latest.condition; } /* a different grade from a different method */
  function daysSince(iso) { return Math.floor((Date.now() - new Date(iso).getTime()) / 864e5); }
  function changeWords(prev, entry) {
    var now = entry.condition;
    if (!prev) return 'First check of this part. Next time, STEWRD will tell you what changed.';
    var d = CONDS.indexOf(now) - CONDS.indexOf(prev.condition);
    var was = 'Was ' + prev.condition + ' on ' + fmtDate(prev.date);
    if (!alike(prev, entry)) return was + ', now ' + now + '. The two were graded in different ways, so this may not be a real change.';
    if (d > 0) return was + ', now ' + now + '. It has got worse.';
    if (d < 0) return was + ', now ' + now + '. It has improved.';
    return was + '. No change in condition.';
  }
  function addEntry(e) {
    var d = lbLoad();
    e.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    e.date = e.date || new Date().toISOString();
    d.entries.push(e);
    if (!lbSave(d)) return false;
    render();
    return true;
  }

  /* ---------- home ---------- */
  function rowHTML(p, sub, end) {
    return '<li><button class="row" type="button" data-part="' + esc(p.name) + '">' + tile(p.name) +
      '<span><span class="nm">' + esc(p.name) + '</span><span class="sub" style="display:block">' + sub + '</span></span><span class="end">' + end + '</span></button></li>';
  }
  function render() {
    var ps = parts();
    var ch = ps.filter(changed), un = ps.filter(unlike).length;
    var changes = [ch.length ? ch.length + ' changed since last time' : '', un ? un + ' can’t be compared with last time' : ''].filter(Boolean).join(', ') || 'Nothing changed since last time';
    var due = ps.filter(function (p) { return daysSince(p.latest.date) >= DUE_DAYS || p.latest.condition === 'Critical'; })
      .sort(function (a, b) { return CONDS.indexOf(b.latest.condition) - CONDS.indexOf(a.latest.condition) || a.latest.date.localeCompare(b.latest.date); });
    var old = ps.filter(function (p) { return daysSince(p.latest.date) >= DUE_DAYS; }).length;

    $('summary').textContent = ps.length
      ? ps.length + (ps.length === 1 ? ' part' : ' parts') + ' logged. ' + changes +
        (old ? ', and ' + old + (old === 1 ? ' has' : ' have') + ' not been looked at for six months.' : '.')
      : 'No parts logged yet. Check a photo, or log something by hand, and each part becomes one tile.';

    var cols = Math.max(3, Math.ceil(Math.sqrt(ps.length * 1.5))), cells = Math.max(cols * 2, Math.ceil(ps.length / cols) * cols);
    var worse = ps.filter(function (p) { return changed(p) && CONDS.indexOf(p.latest.condition) > CONDS.indexOf(p.prev.condition); });
    $('floor').style.setProperty('--cols', cols);
    $('floor').innerHTML = ps.map(function (p) {
      var c = p.latest.condition, pin = c === 'Poor' || c === 'Critical' || changed(p) || (c === 'Fair' && daysSince(p.latest.date) >= DUE_DAYS);
      return '<button class="iso-t' + (worse.indexOf(p) > -1 ? ' lift' : '') + '" type="button" role="listitem" data-part="' + esc(p.name) + '" title="' + esc(p.name) + ': ' + esc(c) + '">' + tile(p.name) +
        (pin ? '<span class="iso-pin ' + esc(c) + '" aria-hidden="true">' + (SYM[c] || '?') + '</span>' : '') + '<span class="vh">' + esc(p.name) + ', ' + esc(c) + (changed(p) ? ', changed' : '') + '</span></button>';
    }).join('') + Array.apply(null, Array(Math.max(0, cells - ps.length))).map(function () { return '<span class="iso-gap" role="presentation"></span>'; }).join('');
    var bad = ps.filter(function (p) { return (p.latest.condition === 'Poor' || p.latest.condition === 'Critical') && worse.indexOf(p) < 0; });
    var fair = ps.filter(function (p) { return p.latest.condition === 'Fair' && worse.indexOf(p) < 0; });
    var steady = ps.length - worse.length - bad.length - fair.length;
    var li = [];
    worse.slice(0, 3).forEach(function (p) { li.push('<li>' + mark(p.latest.condition) + '<span><button class="linkish" type="button" data-part="' + esc(p.name) + '" style="min-height:0;padding:0">' + esc(p.name) + '</button>, worse since the last visit</span></li>'); });
    if (worse.length > 3) li.push('<li>And ' + (worse.length - 3) + ' more got worse</li>');
    if (bad.length) li.push('<li>' + mark(bad.length === 1 ? bad[0].latest.condition : 'Poor') + '<span>' + (bad.length === 1 ? esc(bad[0].name) + (unlike(bad[0]) ? ', needs repair' : ', still needs repair') : bad.length + ' parts still need repair') + '</span></li>');
    if (fair.length) li.push('<li>' + mark('Fair') + '<span>' + (fair.length === 1 ? 'One part to watch' : fair.length + ' parts to watch') + '</span></li>');
    if (un) li.push('<li>' + un + (un === 1 ? ' part' : ' parts') + ' graded a different way, so can’t be compared</li>');
    li.push('<li>' + (steady > 0 ? (li.length ? 'Everything else steady' : 'Everything steady') : (li.length ? '' : 'Nothing logged yet')) + '</li>');
    $('whatChanged').innerHTML = '<p class="k">What changed</p><ul>' + li.filter(function (x) { return x !== '<li></li>'; }).join('') + '</ul>';
    $('floor').closest('.pn').hidden = !ps.length;
    $('changedSec').hidden = !ch.length;
    $('changed').innerHTML = ch.map(function (p) {
      return rowHTML(p, fmtDate(p.latest.date) + (p.latest.note ? '. ' + esc(p.latest.note) : ''), mark(p.prev.condition) + '<span class="arrow" aria-label="now">→</span>' + mark(p.latest.condition));
    }).join('');
    $('dueSec').hidden = !due.length;
    $('due').innerHTML = due.slice(0, 6).map(function (p) { return rowHTML(p, 'Last looked at ' + fmtDate(p.latest.date), mark(p.latest.condition)); }).join('');
    $('lists').hidden = !ch.length && !due.length;
    $('ctAll').textContent = ps.length || ''; $('ctCh').textContent = ch.length || ''; $('ctDue').textContent = due.length || '';
    $('allSec').hidden = !ps.length;
    $('emptySec').hidden = !!ps.length;
    renderAll();
    $('partList').innerHTML = ps.map(function (p) { return '<option value="' + esc(p.name) + '">'; }).join('');
  }
  function renderAll() {
    var q = pKey($('find').value);
    var ps = parts().filter(function (p) { return !q || pKey(p.name).indexOf(q) >= 0; });
    $('all').innerHTML = ps.map(function (p) {
      var n = p.all.length;
      return rowHTML(p, 'Last looked at ' + fmtDate(p.latest.date) + (n > 1 ? '. ' + n + ' checks' : ''), mark(p.latest.condition));
    }).join('') || '<li class="mute" style="padding:16px 4px">No part matches.</li>';
  }

  /* ---------- views ---------- */
  function show(view) {
    if (Date.now() - toastAt > 1200) $('toast').hidden = true;
    run++;
    $('view-home').hidden = view !== 'home';
    $('view-check').hidden = view !== 'check'; document.body.classList.toggle('checking', view === 'check'); if (view !== 'check') { document.body.classList.remove('docked'); if (location.hash === '#check') history.replaceState(null, '', location.pathname + location.search); }
    document.querySelectorAll('[data-nav],[data-navkey]').forEach(function (a) {
      var on = view === 'check' ? a.getAttribute('data-navkey') === 'check' : a.getAttribute('data-nav') === 'home';
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }

  /* ---------- check flow ---------- */
  var STEPS = ['step1', 'step2', 'step3', 'step4'], NAME = 2, ASK = 3, LAST = STEPS.length;
  /* what only someone on site can say; answered before the photo is sent */
  var ASKS = G.QUESTIONS.map(function (q) { return [q.id, q.ask]; });
  $('sq-h').textContent = G.QUESTIONS_TITLE;
  $('asks').innerHTML = ASKS.map(function (q) {
    return '<fieldset class="ask"><legend>' + q[1] + '</legend><div class="seg">' + [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']].map(function (a) {
      return '<input type="radio" name="ask-' + q[0] + '" id="ask-' + q[0] + '-' + a[0] + '" value="' + a[0] + '"/><label for="ask-' + q[0] + '-' + a[0] + '">' + a[1] + '</label>';
    }).join('') + '</div></fieldset>';
  }).join('');
  /* { worse: 'yes' | 'no' | 'unsure', fall: ..., damp: ..., moved: ... }; a question left blank is missing */
  function answers() { var o = {}; document.querySelectorAll('#asks input:checked').forEach(function (i) { o[i.name.slice(4)] = i.value; }); return o; }
  var SHOT_H = $('s1-h').textContent, SHOT_SUB = $('s1-sub').textContent, second = null, first = null; /* first: what the AI saw in the first photo, while a second is wanted */
  /* the photo screen again, for one more photo of the same part; then(file) gets it */
  function askSecond(then) {
    var saw = first;
    setStep(1); first = saw; second = then; $('ck').dataset.dir = 'on';
    var t = G.TEXT.morePhoto, i = t.indexOf('. ');
    $('s1-h').textContent = t.slice(0, i); $('s1-sub').textContent = t.slice(i + 2); $('skipSecond').hidden = false;
    $('ck').dataset.second = ''; $('backBtn').setAttribute('aria-label', 'Back');
  }
  /* run goes up whenever a check is left, so a late answer can't land on another screen */
  var file = null, step = 1, result = null, partName = '', run = 0, next = null; /* next: what the main button does after a check with no grade: 'photo' or 'again' */
  /* what the photo stage shows: 'find' (no photo yet), 'photo', or 'wait' (the AI is looking) */
  function stage(state) {
    $('ck').dataset.stage = state;
    $('previewImg').hidden = state === 'find';
    $('waiting').hidden = state !== 'wait';
    $('changeBtn').hidden = step !== NAME;
  }
  function dockFor(label) { $('mainBtn').textContent = label || ''; $('dock').hidden = !label; document.body.classList.toggle('docked', !!label); }
  function setStep(n) {
    $('ck').dataset.dir = n < step ? 'back' : 'on';
    step = n; next = null; run++;
    if (n < LAST) { result = null; first = null; }
    $('skipSecond').hidden = true; delete $('ck').dataset.second;
    $('ck').dataset.at = n; second = null;
    if (n === 1) { $('s1-h').textContent = SHOT_H; $('s1-sub').textContent = SHOT_SUB; }
    STEPS.forEach(function (id, i) { $(id).hidden = i + 1 !== n; });
    stage(n === 1 ? 'find' : 'photo');
    dockFor(n === NAME ? 'Next' : n === ASK ? 'Check this photo' : '');
    $('moreBtn').hidden = true;
    $('backBtn').setAttribute('aria-label', n === 1 ? 'Close' : 'Back');
    document.querySelectorAll('#stepper li').forEach(function (li, i) {
      li.classList.toggle('done', i + 1 < n);
      if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    var h = $('step' + n).querySelector('h2'); if (h && n !== LAST) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function goBack() { if (second) setStep(ASK); else if (step > 1) setStep(step - 1); else show('home'); }
  function startCheck(name) {
    file = null; result = null; partName = name || '';
    $('part').value = partName; $('context').value = ''; $('noteBox').open = false;
    clearAsks(); askedFor = ''; $('errQ').hidden = true;
    $('err2').hidden = true; $('err3').hidden = true;
    show('check'); setStep(1);
    if (location.hash !== '#check') history.pushState(null, '', '#check');
  }
  function takeFile(f) {
    if (!f) return;
    if (second) { var then = second; second = null; then(f); return; }
    usePhoto(f);
    renderRecent();
    setStep(2);
  }
  function usePhoto(f) {
    file = f;
    var rd = new FileReader();
    rd.onload = function (e) { $('previewImg').src = e.target.result; };
    rd.readAsDataURL(f);
  }
  function renderRecent() {
    var ps = parts().slice(0, 6);
    $('recentWrap').hidden = !ps.length;
    $('partLab').textContent = ps.length ? 'Or a new part' : 'Name the part';
    $('recent').innerHTML = ps.map(function (p, i) {
      return '<input type="radio" name="recentPart" id="rp' + i + '" value="' + esc(p.name) + '"' + (pKey(p.name) === pKey($('part').value) ? ' checked' : '') + '/><label for="rp' + i + '">' + tile(p.name) + '<span class="nm">' + esc(p.name) + '</span>' + mark(p.latest.condition, false) + '</label>';
    }).join('');
    lastHint();
  }
  function chosenPart() { return $('part').value.trim(); }
  function lastHint() {
    var p = partFor(chosenPart());
    $('lastBox').hidden = !p;
    if (p) $('lastBox').innerHTML = '<b>' + esc(p.name) + '</b> was ' + mark(p.latest.condition) + ' on ' + fmtDate(p.latest.date) + '.';
  }

  /* ---------- AI ---------- */
  var META = {
    anthropic: { model: 'claude-opus-5-5', href: 'https://platform.claude.com/', name: 'Claude' },
    openai: { model: 'gpt-6-luna', href: 'https://platform.openai.com/api-keys', name: 'ChatGPT' },
    google: { model: 'gemini-3.8-flash', href: 'https://aistudio.google.com/apikey', name: 'Gemini' },
    grok: { model: 'grok-4.7', href: 'https://console.x.ai/', name: 'Grok' },
    mistral: { model: 'mistral-medium-latest', href: 'https://console.mistral.ai/api-keys', name: 'Mistral' }
  };
  function provider() { return $('provider').value; }
  function keyName(p) { return 'stewrd_api_key_' + (p || provider()); }
  function savedKey() { return (store.get(keyName()) || '').trim(); }
  function keyHint() {
    var m = META[provider()] || META.anthropic;
    $('modelHint').innerHTML = 'Uses ' + esc(m.model) + '. <a href="' + m.href + '" target="_blank" rel="noopener">Get a key</a>';
    var k = savedKey();
    $('apiKey').value = ''; $('apiKey').placeholder = k ? 'Key saved. Paste a new one to replace it' : 'Paste your key';
    $('keyState').textContent = k ? 'A key for ' + m.name + ' is saved in this browser.' : '';
    $('keyForget').hidden = !k;
  }

  var MAX_TOKENS = 16000; /* covers the model's thinking as well as its answer */
  function fail(msg, next) { var e = new Error(msg); e.next = next; return e; }
  function post(url, headers, body, who) {
    headers['Content-Type'] = 'application/json';
    return fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body) })
      .catch(function () { throw fail('STEWRD could not reach ' + who + '. Check your signal, then try again.', 'again'); })
      .then(function (r) { return r.json().catch(function () { if (r.ok) throw fail('The answer from ' + who + ' was cut off. Please try again.', 'again'); return {}; }).then(function (d) { if (!r.ok) { var e = d.error; throw new Error(String((typeof e === 'string' ? e : e && e.message) || d.message || who + ' answered ' + r.status).trim().replace(/[^.!?]$/, '$&.')); } return d; }); });
  }
  /* An answer can come in pieces, with the model's thinking first. Keep only the answer. */
  function words(list) { return (list || []).filter(function (b) { return b && typeof b.text === 'string' && !b.thought && (!b.type || b.type === 'text'); }).map(function (b) { return b.text; }).join(''); }
  function answer(text, why) {
    if (/^(refusal|content_filter|SAFETY|PROHIBITED_CONTENT|BLOCKLIST)$/.test(why)) throw fail('The AI service would not look at this photo. Try another photo, or log it by hand.', 'photo');
    if (/^(max_tokens|length|MAX_TOKENS)$/.test(why)) throw fail('The AI stopped before it finished its answer. Please try again.', 'again');
    return text;
  }
  function chat(url, who, model, key, b64, mime, ctx) {
    /* OpenAI's current models have their own names for the instructions and the answer limit */
    var openai = who === 'ChatGPT', body = { model: model, messages: [{ role: openai ? 'developer' : 'system', content: G.SYSTEM }, { role: 'user', content: [{ type: 'image_url', image_url: { url: 'data:' + mime + ';base64,' + b64 } }, { type: 'text', text: G.prompt(ctx) }] }] };
    body[openai ? 'max_completion_tokens' : 'max_tokens'] = MAX_TOKENS;
    return post(url, { Authorization: 'Bearer ' + key }, body, who)
      .then(function (d) { var c = (d.choices || [])[0] || {}, m = c.message || {}; return answer(typeof m.content === 'string' ? m.content : words(m.content), m.refusal ? 'refusal' : c.finish_reason); });
  }
  var CALL = {
    anthropic: function (b64, mime, key, ctx) {
      return post('https://api.anthropic.com/v1/messages', { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        { model: META.anthropic.model, max_tokens: MAX_TOKENS, system: G.SYSTEM, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: mime, data: b64 } }, { type: 'text', text: G.prompt(ctx) }] }] }, 'Claude')
        .then(function (d) { return answer(words(d.content), d.stop_reason); });
    },
    openai: function (b, m, k, c) { return chat('https://api.openai.com/v1/chat/completions', 'ChatGPT', META.openai.model, k, b, m, c); },
    grok: function (b, m, k, c) { return chat('https://api.x.ai/v1/chat/completions', 'Grok', META.grok.model, k, b, m, c); },
    mistral: function (b, m, k, c) { return chat('https://api.mistral.ai/v1/chat/completions', 'Mistral', META.mistral.model, k, b, m, c); },
    google: function (b64, mime, key, ctx) {
      return post('https://generativelanguage.googleapis.com/v1beta/models/' + META.google.model + ':generateContent?key=' + encodeURIComponent(key), {},
        { systemInstruction: { parts: [{ text: G.SYSTEM }] }, contents: [{ parts: [{ inline_data: { mime_type: mime, data: b64 } }, { text: G.prompt(ctx) }] }], generationConfig: { maxOutputTokens: MAX_TOKENS } }, 'Gemini')
        .then(function (d) { var c = (d.candidates || [])[0] || {}; return answer(words((c.content || {}).parts), d.promptFeedback && d.promptFeedback.blockReason ? 'refusal' : c.finishReason); });
    }
  };
  /* The AI's answers to the checks. The JSON may come wrapped in other words. */
  function readAnswer(raw) {
    var r = null; try { r = G.read(JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1))); } catch (e) {}
    if (!r) throw fail('The AI gave an answer STEWRD could not read. Please try again.', 'again');
    return r;
  }

  /* Redraw the photo before it is sent. The new copy holds only the picture: no location, date or phone details.
     2576px is the most the current Claude models look at. If a photo can't be redrawn, it isn't sent. */
  var SEND_MAX = 2576;
  function cleanCopy(f) {
    return new Promise(function (res, rej) {
      var img = new Image(), url = URL.createObjectURL(f);
      var bad = function () { URL.revokeObjectURL(url); rej(fail('This photo could not be opened, so it was not sent. Try a JPEG or PNG photo.', 'photo')); };
      img.onerror = bad;
      img.onload = function () {
        try {
          var k = Math.min(1, SEND_MAX / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'), x = c.getContext('2d');
          c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
          x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          var d = c.toDataURL('image/jpeg', 0.9);
          if (d.indexOf('data:image/jpeg;base64,') !== 0) return bad();
          URL.revokeObjectURL(url); res(d.split(',')[1]);
        } catch (e) { bad(); }
      };
      img.src = url;
    });
  }

  var askedFor = '';
  function clearAsks() { document.querySelectorAll('#asks input').forEach(function (i) { i.checked = false; }); }
  function toAsks() {
    partName = chosenPart();
    if (!partName) { $('err2').textContent = 'Pick a part, or type its name, so the check can go in your logbook.'; $('err2').hidden = false; $('part').setAttribute('aria-invalid', 'true'); $('part').focus(); return; }
    if (pKey(partName) !== askedFor) { clearAsks(); askedFor = pKey(partName); } /* answers about one part must not grade another */
    $('err2').hidden = true; setStep(ASK);
  }
  function runCheck() {
    var got = answers(), left = ASKS.filter(function (q) { return !got[q[0]]; });
    if (left.length) { $('errQ').textContent = 'Answer all four. “Not sure” is fine.'; $('errQ').hidden = false; $('ask-' + left[0][0] + '-yes').focus(); return; }
    $('errQ').hidden = true;
    if (!savedKey()) { openSheet('key'); return; }
    if (navigator.onLine === false) {
      /* during a second photo, stay here so what the first one showed is kept */
      if (step !== ASK) { setStep(LAST); noGrade(fail('You are offline, so the AI cannot look at the photo now. Try again when you have signal, or log it by hand.', 'again'), partName); return; }
      $('errQ').innerHTML = 'You are offline, so the AI cannot look at the photo now. <button type="button" class="linkish" id="offLog">Log it by hand instead</button>, or try again when you have signal.';
      $('errQ').hidden = false; $('offLog').onclick = function () { openSheet('log', partName); }; return;
    }
    setStep(LAST); stage('wait');
    $('result').hidden = true; $('err3').hidden = true; $('waiting').focus({ preventScroll: true });
    var mine = run;
    var prov = provider(), ctx = $('context').value.trim(), part = partName;
    cleanCopy(file).then(function (b64) { return (CALL[prov] || CALL.anthropic)(b64, 'image/jpeg', savedKey(), ctx); })
      .then(function (raw) {
        if (mine !== run) return;
        var two = !!first;
        first = G.combine(first, readAnswer(raw));
        finish(first, got, two ? 2 : 1, { model_used: prov + '/' + (META[prov] || META.anthropic).model, part: part, photos: two ? 2 : 1 });
      })
      .catch(function (err) { if (mine === run) noGrade(err, part); });
  }
  function noGrade(err, part) {
    stage('photo'); $('result').hidden = true;
    next = err.next || 'again';
    dockFor(next === 'photo' ? 'Try another photo' : 'Try again');
    /* only an error from the AI service itself can be about the key */
    $('err3').innerHTML = esc(err.message).replace('log it by hand', '<button type="button" class="linkish" id="handLog">log it by hand</button>') +
      (err.next ? '' : ' Try again, or <button type="button" class="linkish" id="fixKey">check your AI key</button>.');
    $('err3').hidden = false;
    if ($('handLog')) $('handLog').onclick = function () { openSheet('log', part); };
    if ($('fixKey')) $('fixKey').onclick = function () { openSheet('key'); };
  }
  /* The rules turn what the AI saw and what the person said into a grade, a second photo, or an honest "can't tell" */
  function finish(saw, got, photos, about) {
    var g = G.grade(saw, got, photos);
    if (g.status === 'more_photo') {
      askSecond(function (f) { usePhoto(f); runCheck(); });
      $('skipSecond').onclick = function () { setStep(LAST); try { finish(saw, got, 2, about); } catch (e) { noGrade(e, about.part); } };
      return;
    }
    if (g.status === 'cant_tell') throw fail(G.TEXT.cantTell + (g.keepClear ? ' ' + G.TEXT.keepClear : ''), 'photo');
    result = { part: about.part, photos: about.photos, condition: g.condition, reason: g.reason, summary: saw.summary, detected_issues: saw.seen,
      suggested_action: todo(g.condition, g.keepClear).join('. ') + '.', unchecked: g.unchecked, keep_clear: g.keepClear, closer_photo: g.closerPhoto,
      checks: saw.checks, answers: got, method: G.METHOD, model_used: about.model_used, captured_at: new Date().toISOString() };
    showResult(result);
  }
  function showResult(r) {
    var p = partFor(r.part);
    stage('photo'); $('result').hidden = false; $('moreBtn').hidden = false;
    $('resPart').textContent = r.part;
    $('resGrade').innerHTML = mark(r.condition);
    $('resScale').innerHTML = CONDS.map(function (c) { return '<i' + (c === r.condition ? ' class="' + c + '"' : '') + '></i>'; }).join('');
    $('err3').hidden = true;
    $('s3-h').textContent = r.reason;
    var now = { condition: r.condition, source: 'photo check', method: r.method }, like = !p || alike(p.latest, now);
    var d = p ? CONDS.indexOf(r.condition) - CONDS.indexOf(p.latest.condition) : 0;
    $('changeNow').textContent = !p ? 'First check' : !like ? 'Can’t compare' : d > 0 ? 'Got worse' : d < 0 ? 'Improved' : 'No change';
    $('changeSub').textContent = p ? 'Was ' + p.latest.condition + ', ' + fmtDate(p.latest.date) + (like ? '' : '. Graded a different way') : 'Next time you’ll see what changed';
    var who = todo(r.condition, r.keep_clear); $('who').textContent = who[0]; $('when').textContent = who[1];
    $('keepClear').hidden = !r.keep_clear;
    var un = r.unchecked || []; $('unchecked').hidden = !un.length;
    $('uncheckedList').innerHTML = un.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('');
    $('closer').textContent = G.TEXT.morePhoto; $('closer').hidden = !r.closer_photo;
    $('onePhoto').textContent = caution(r); $('onePhoto').hidden = !mild(r.condition);
    $('issues').innerHTML = (r.detected_issues || []).map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('');
    $('reasoning').textContent = r.summary;
    $('model').textContent = 'Checked by ' + r.model_used + ' on ' + fmtDate(r.captured_at) + '.';
    $('reportText').value = reportText(r);
    dockFor('Save to logbook');
    var h = $('s3-h'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
  }
  function reportText(r) {
    var cap = new Date(r.captured_at), div = '─'.repeat(46);
    var L = ['STEWRD: Check a photo', div, 'Part:        ' + r.part, 'Condition:   ' + r.condition, '', r.reason, ''];
    if (r.summary) L.push(r.summary, '');
    if (r.detected_issues.length) { L.push('What the AI saw:'); r.detected_issues.forEach(function (i) { L.push('  • ' + i); }); L.push(''); }
    L.push('What to do next:', '  ' + r.suggested_action, '');
    if (r.keep_clear) L.push(G.TEXT.keepClear, '');
    if (r.unchecked.length) L.push('Couldn’t check: ' + r.unchecked.join(', '), '');
    if (r.closer_photo) L.push(G.TEXT.morePhoto, '');
    if (mild(r.condition)) L.push(caution(r), '');
    L.push('Model:    ' + r.model_used, 'Assessed: ' + cap.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + cap.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
    return L.join('\n');
  }
  function thumb() {
    var img = $('previewImg'); if (!img || !img.naturalWidth) return '';
    try { var c = document.createElement('canvas'), s = 96, k = Math.max(s / img.naturalWidth, s / img.naturalHeight); c.width = s; c.height = s;
      var w = img.naturalWidth * k, h = img.naturalHeight * k; c.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h); return c.toDataURL('image/jpeg', 0.7); } catch (e) { return ''; }
  }
  function saveResult() {
    if (!result) return;
    /* the next step carries the warning and the gaps, so whoever opens the record later sees them too */
    var act = [result.suggested_action]; if (result.keep_clear) act.push(G.TEXT.keepClear); if (result.unchecked.length) act.push('Couldn’t check: ' + result.unchecked.join(', ') + '.');
    var prev = partFor(result.part);
    var ok = addEntry({ part: result.part, condition: result.condition, note: $('context').value.trim() || result.reason, source: 'photo check',
      issues: result.detected_issues || [], action: act.join(' '), model: result.model_used || '', method: result.method, thumb: thumb() });
    if (ok) { show('home'); toast('Saved to your logbook. ' + changeWords(prev && prev.latest, { condition: result.condition, source: 'photo check', method: result.method })); result = null; }
  }

  /* ---------- downloads ---------- */
  function download(name, type, text) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function exportCSV() {
    /* a leading ' stops a spreadsheet reading a note such as "- loose tile" as a sum */
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"'; };
    var rows = [['Part', 'Condition', 'Date', 'Source', 'Note', 'Issues', 'Suggested action']].concat(
      lbLoad().entries.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).map(function (e) { return [e.part, e.condition, day(new Date(e.date)), e.source, e.note, (e.issues || []).join('; '), e.action]; }));
    download('stewrd-logbook-' + today() + '.csv', 'text/csv', '\ufeff' + rows.map(function (r) { return r.map(q).join(','); }).join('\n'));
  }
  function exportJSON() { download('stewrd-logbook-' + today() + '.json', 'application/json', JSON.stringify(lbLoad(), null, 2)); }

  /* ---------- sheets ---------- */
  var opener = null, openId = null;
  function openSheet(id, part) {
    closeSheet(true);
    opener = document.activeElement; openId = id;
    if (id === 'history') fillHistory(part);
    if (id === 'log') { $('mPart').value = part || ''; $('mNote').value = ''; $('mErr').hidden = true; document.querySelectorAll('input[name="mCond"]').forEach(function (r) { r.checked = false; }); mHint(); }
    if (id === 'key') keyHint();
    $('scrim').hidden = false; $('sheet-' + id).hidden = false;
    var f = $('sheet-' + id).querySelector(id === 'log' ? '#mPart' : (id === 'key' ? '#apiKey' : '.sheet-close'));
    if (f) f.focus();
  }
  function closeSheet(silent) {
    if (!openId) return;
    $('sheet-' + openId).hidden = true; $('scrim').hidden = true; openId = null;
    if (!silent && opener && opener.focus) opener.focus();
  }
  function fillHistory(name) {
    var p = partFor(name); if (!p) return;
    $('histTile').innerHTML = tile(p.name, 'width:72px;height:72px;border-radius:8px');
    $('hist-h').textContent = p.name;
    $('histNow').innerHTML = mark(p.latest.condition) + ' <span class="mute">since ' + fmtDate(p.latest.date) + '</span>';
    $('histList').innerHTML = p.all.map(function (e) {
      var bits = [];
      if (e.note) bits.push('<p style="margin-top:6px">' + esc(e.note) + '</p>');
      if (e.action) bits.push('<p class="mute" style="margin-top:4px">Next step: ' + esc(e.action) + '</p>');
      bits.push('<p class="mute" style="margin-top:4px;font-size:16px">' + (e.source === 'manual' ? 'Logged by hand' : 'Photo check') + '</p>');
      return '<div class="when"><time datetime="' + esc(e.date) + '">' + fmtDate(e.date) + '</time><div>' + mark(e.condition) + bits.join('') + (e.thumb ? '<img class="thumb" src="' + e.thumb + '" alt="Photo from this check"/>' : '') + '</div></div>';
    }).join('');
    $('histCheck').onclick = function () { closeSheet(true); startCheck(p.name); };
    $('histLog').onclick = function () { openSheet('log', p.name); };
  }
  function mHint() { var p = partFor($('mPart').value); $('mHint').textContent = p ? 'Last looked at ' + fmtDate(p.latest.date) + ': ' + p.latest.condition + '.' : ''; }

  var toastT = 0, toastAt = 0;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 4000); toastAt = Date.now(); }

  /* ---------- wire up ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-go],[data-open],[data-close],[data-part],[data-step],[data-nav]');
    if (!t) return;
    if (t.hasAttribute('data-nav')) {
      ev.preventDefault(); show('home');
      var id = t.getAttribute('data-nav'), el = id !== 'home' && $(id);
      if (el && !el.hidden) el.scrollIntoView({ block: 'start' });
      else if (el) toast(id === 'changedSec' ? 'Nothing has changed since last time.' : id === 'dueSec' ? 'Nothing is due for a look.' : 'Nothing logged yet.');
      return;
    }
    if (t.hasAttribute('data-close')) { closeSheet(); return; }
    if (t.hasAttribute('data-go')) { startCheck(); return; }
    if (t.hasAttribute('data-open')) { openSheet(t.getAttribute('data-open')); return; }
    if (t.hasAttribute('data-step')) { setStep(+t.getAttribute('data-step')); return; }
    if (t.hasAttribute('data-part')) { openSheet('history', t.getAttribute('data-part')); }
  });
  $('scrim').addEventListener('click', function () { closeSheet(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeSheet(); });
  ['camIn', 'fileIn'].forEach(function (id) { $(id).addEventListener('change', function () { takeFile(this.files[0]); this.value = ''; }); });
  var dz = $('dropZone');
  dz.addEventListener('dragover', function (e) { e.preventDefault(); if (step === 1) dz.classList.add('over'); });
  dz.addEventListener('dragleave', function () { dz.classList.remove('over'); });
  dz.addEventListener('drop', function (e) { e.preventDefault(); dz.classList.remove('over'); if (step === 1) takeFile(e.dataTransfer.files[0]); });
  $('recent').addEventListener('change', function (e) { if (e.target.name === 'recentPart') { $('part').value = e.target.value; lastHint(); } });
  $('asks').addEventListener('change', function () { $('errQ').hidden = true; });
  $('part').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); toAsks(); } });
  $('part').addEventListener('input', function () { $('err2').hidden = true; $('part').removeAttribute('aria-invalid'); document.querySelectorAll('input[name="recentPart"]').forEach(function (r) { r.checked = pKey(r.value) === pKey($('part').value); }); lastHint(); });
  $('mainBtn').addEventListener('click', function () { if (step === NAME) toAsks(); else if (step === ASK) runCheck(); else if (next === 'photo') startCheck(partName); else if (next) runCheck(); else if (step === LAST) saveResult(); });
  $('backBtn').addEventListener('click', goBack);
  $('againBtn').addEventListener('click', function () { closeSheet(true); startCheck(); });
  $('copyBtn').addEventListener('click', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText($('reportText').value).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy as text'; }, 1800); }); });
  $('saveJsonBtn').addEventListener('click', function () { if (result) download('stewrd-condition-' + today() + '.json', 'application/json', JSON.stringify(result, null, 2)); });
  ['csvBtn', 'csvBtn2'].forEach(function (id) { $(id).addEventListener('click', exportCSV); });
  ['jsonBtn', 'jsonBtn2'].forEach(function (id) { $(id).addEventListener('click', exportJSON); });
  $('find').addEventListener('input', renderAll);
  $('clearBtn').addEventListener('click', function () {
    var b = this;
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Select again to clear everything'; setTimeout(function () { b.dataset.armed = ''; b.textContent = 'Clear logbook'; }, 4000); return; }
    store.del(LB_KEY); b.dataset.armed = ''; b.textContent = 'Clear logbook'; render(); toast('Logbook cleared.');
  });
  $('mPart').addEventListener('input', mHint);
  $('logForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var part = $('mPart').value.trim(), sel = document.querySelector('input[name="mCond"]:checked');
    if (!part || !sel) { $('mErr').textContent = 'Add the name of the part and pick how it is.'; $('mErr').hidden = false; return; }
    var prev = partFor(part);
    if (addEntry({ part: part, condition: sel.value, note: $('mNote').value.trim(), source: 'manual' })) { closeSheet(); show('home'); toast('Logged. ' + changeWords(prev && prev.latest, { condition: sel.value, source: 'manual' })); }
  });
  $('provider').addEventListener('change', function () { store.set('stewrd_provider', provider()); keyHint(); });
  $('keySave').addEventListener('click', function () {
    var k = $('apiKey').value.trim();
    if (k.length > 8) store.set(keyName(), k);
    if (!savedKey()) { $('keyState').textContent = 'Paste a key first.'; $('apiKey').focus(); return; }
    closeSheet(true);
    if (!$('view-check').hidden && (step === ASK || next === 'again') && file) runCheck(); else toast('Key saved in this browser.');
  });
  $('keyToLog').addEventListener('click', function () { var pn = $('part') ? $('part').value.trim() : ''; openSheet('log', pn); });
  $('keyForget').addEventListener('click', function () { store.del(keyName()); keyHint(); toast('Key removed from this browser.'); });

  /* the phone's Back closes an open sheet, then goes back one step, then leaves the check. #check opens one */
  window.addEventListener('popstate', function () {
    var inCheck = !$('view-check').hidden;
    if (location.hash === '#check') { if (!inCheck) startCheck(); return; }
    if (!inCheck) return;
    if (openId || step > 1 || second) { history.pushState(null, '', '#check'); if (openId) closeSheet(); else goBack(); }
    else show('home');
  });
  /* on a phone, a sheet can be pulled down to close it */
  document.querySelectorAll('.sheet').forEach(function (sh) {
    var g = document.createElement('span'), y0 = null, dy = 0; g.className = 'grab'; g.setAttribute('aria-hidden', 'true'); sh.insertBefore(g, sh.firstChild);
    g.addEventListener('pointerdown', function (e) { y0 = e.clientY; dy = 0; g.setPointerCapture(e.pointerId); sh.style.transition = 'none'; });
    g.addEventListener('pointermove', function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); sh.style.transform = 'translateY(' + dy + 'px)'; });
    ['pointerup', 'pointercancel'].forEach(function (t) { g.addEventListener(t, function () { if (y0 === null) return; y0 = null; sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) closeSheet(); }); });
  });
  /* the glass bar re-reads what is behind it once the photo has finished changing size */
  $('dropZone').addEventListener('transitionend', function () { window.dispatchEvent(new Event('resize')); });
  /* keep Tab inside an open sheet */
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Tab' || !openId) return;
    var f = Array.prototype.filter.call($('sheet-' + openId).querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'), function (el) { return el.offsetParent !== null; });
    if (!f.length) return; var a = f[0], z = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
  });
  var sp = store.get('stewrd_provider'); if (sp && META[sp]) $('provider').value = sp;
  render();
  if (location.hash === '#check') startCheck();
})();
