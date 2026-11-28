// ===== Automations manager: rules, folders, No response time, synonyms =====
(function () {
  'use strict';
  var L = window.hubLib, K = function () { return window.hubKit; }, R = function () { return window.hubRules; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var STAGES = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  var PLANS = ['Free', 'Starter', 'Professional'], BILL = ['Monthly', 'Biannual', 'Annual'], DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MODES = [['similar', 'Similar meaning (typos, endings, synonyms)'], ['contains', 'Contains the text'], ['words', 'All these words, any order'], ['exact', 'Exact phrase'], ['starts', 'Starts with'], ['regex', 'Regex (advanced)']];
  var api = null, tab = 'rules', W = null, testOut = null;
  var CSS = '.au-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.au-tabs button{border:1px solid var(--border);background:var(--bar);color:var(--text);border-radius:99px;padding:7px 14px;font:inherit;font-size:.8rem;cursor:pointer}.au-tabs button.on{background:var(--accent);color:var(--on-t,#fff);border-color:var(--accent)}' +
    '.au-q{border:1px solid var(--border);border-radius:14px;padding:10px 12px;margin-bottom:12px;background:rgba(var(--accent-rgb),.05)}.au-q summary{cursor:pointer}.au-qs{font-size:.84rem;opacity:.9;margin:8px 0}.au-ip{border:1px dashed var(--border);border-radius:12px;padding:10px;margin:-4px 0 10px}' +
    '.au-card{border:1px solid var(--border);background:var(--bar);border-radius:14px;padding:12px 14px;margin-bottom:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-left:4px solid var(--fc,var(--accent))}.au-card .m{flex:1;min-width:160px}.au-card b{display:block}.au-card i{font-style:normal;font-size:.76rem;opacity:.7}' +
    '.au-btn{border:1px solid var(--border);background:var(--bar);color:var(--text);border-radius:10px;padding:7px 12px;font:inherit;font-size:.78rem;cursor:pointer}.au-btn.p{background:var(--accent);color:var(--on-t,#fff);border-color:var(--accent)}.au-btn.d{color:#e5484d}' +
    '.au-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:10px}.au-f label{display:flex;flex-direction:column;gap:4px;font-size:.72rem;opacity:.95;min-width:0}.au-f input,.au-f select,.au-f textarea{font:inherit;font-size:.85rem;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);min-width:0;width:100%}' +
    '.au-h{font-size:.7rem;text-transform:uppercase;letter-spacing:.08em;opacity:.65;margin:14px 0 6px}.au-chips{display:flex;gap:6px;flex-wrap:wrap}.au-chips label{flex-direction:row;align-items:center;gap:6px;border:1px solid var(--border);border-radius:99px;padding:5px 11px;font-size:.76rem;cursor:pointer;background:var(--bar)}.au-chips input{width:auto}.au-chips label.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent)}' +
    '.au-ph{display:grid;grid-template-columns:1.4fr 1.6fr auto auto;gap:8px;align-items:end;margin-bottom:8px}.au-ph label{display:flex;flex-direction:column;gap:4px;font-size:.72rem;min-width:0}.au-ph input,.au-ph select{font:inherit;font-size:.85rem;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);min-width:0;width:100%}' +
    '.au-t{border:1px dashed var(--border);border-radius:12px;padding:10px;margin-top:10px;font-size:.8rem}.au-t div{padding:4px 0;border-bottom:1px solid var(--border)}.au-t mark{background:color-mix(in srgb,var(--accent) 30%,transparent);color:inherit;border-radius:4px;padding:0 3px}.au-sw{display:flex;gap:6px;flex-wrap:wrap}.au-sw button{width:26px;height:26px;border-radius:50%;border:2px solid transparent;cursor:pointer}.au-sw button.on{border-color:var(--text)}' +
    '@media(max-width:640px){.au-ph{grid-template-columns:1fr 1fr}.au-ph>*:nth-child(3),.au-ph>*:nth-child(4){grid-column:auto}}';
  function css() { if (!document.getElementById('auStyle')) { var s = document.createElement('style'); s.id = 'auStyle'; s.textContent = CSS; document.head.appendChild(s); } }
  function fmtWhen(ts) { return ts ? new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'never'; }
  function folderOpts(sel) { return '<option value="">No folder (All tasks)</option>' + R().folders().map(function (f) { return '<option value="' + esc(f.id) + '"' + (f.id === sel ? ' selected' : '') + '>' + esc(f.name) + '</option>'; }).join(''); }
  function chips(name, all, cur) { return '<div class="au-chips">' + all.map(function (x, i) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x, on = (cur || []).indexOf(v) >= 0; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" data-c="' + name + '" value="' + esc(v) + '"' + (on ? ' checked' : '') + '>' + esc(l) + '</label>'; }).join('') + '</div>'; }

  function open(t) { css(); tab = t || tab; W = null; if (api && api.el.parentNode) api.close(); api = K().popup({ title: 'Automations', sub: 'Rules add tasks to folders by themselves', wide: true, html: '<div id="auBody"></div>' }); api.pop.addEventListener('click', onClick); api.pop.addEventListener('input', onInput); api.pop.addEventListener('change', onInput); draw(); }
  function draw() {
    var b = api.body.querySelector('#auBody'); if (!b) return;
    var tabs = [['studio', 'Studio'], ['rules', 'Rules'], ['smart', 'Smart rules'], ['folders', 'Folders'], ['nr', 'No response'], ['syn', 'Synonyms'], ['tools', 'Import / export']];
    var h = '<div class="au-tabs">' + tabs.map(function (x) { return '<button type="button" data-t="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
    h += tab === 'studio' ? (window.hubFlows ? window.hubFlows.tab() : '') : tab === 'smart' ? (window.hubAuto2 ? window.hubAuto2.tab() : '') : tab === 'rules' ? (W ? editor() : rulesList()) : tab === 'folders' ? foldersTab() : tab === 'nr' ? nrTab() : tab === 'syn' ? synTab() : toolsTab();
    b.innerHTML = h;
  }
  var Q = { open: false, src: 'dayend', days: '', stage: '', ph: '', folder: '', title: 'Follow up — {name}' };
  function quickSentence() {
    var src = (R().SOURCES.filter(function (o) { return o[0] === Q.src; })[0] || [0, 'entries'])[1], c = [];
    if (String(Q.days).trim() !== '') c.push('not contacted for ' + Q.days + ' day' + (+Q.days === 1 ? '' : 's'));
    if (Q.stage) c.push('stage is ' + Q.stage);
    var ph = String(Q.ph).split(',').map(function (x) { return x.trim(); }).filter(Boolean); if (ph.length) c.push('text has ' + ph.map(function (x) { return '“' + x + '”'; }).join(' or ') + ' (or similar)');
    var f = R().folders().filter(function (x) { return x.id === Q.folder; })[0];
    return 'In ' + src + ', ' + (c.length ? 'whenever ' + c.join(' and ') : 'every entry') + ' → add a task' + (f ? ' to ' + f.name : '') + '.';
  }
  function quickSave() {
    var r = R().blank(); r.name = 'Quick: ' + quickSentence().replace(/^In /, '').slice(0, 48); r.sources = [Q.src]; r.title = Q.title || r.title;
    var ph = String(Q.ph).split(',').map(function (x) { return x.trim(); }).filter(Boolean); r.phrases = ph.map(function (t) { return { text: t, mode: 'similar', not: false, sim: 80 }; }); r.combine = 'any';
    if (!r.phrases.length) r.phrases = [{ text: '', mode: 'similar', not: false, sim: 80 }];
    if (String(Q.days).trim() !== '') { r.ageMode = 'stale'; r.ageValue = +Q.days || 0; r.ageUnit = 'days'; }
    if (Q.stage) { r.stageMode = 'in'; r.stages = [Q.stage]; }
    r.folder = Q.folder; R().saveRule(r); L.toast('Rule created'); Q.open = false; draw();
  }
  function rulesList() {
    var S = R().get(), h = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><button class="au-btn p" data-a="newrule">+ New rule</button><button class="au-btn" data-a="runall">Run all now</button><select class="au-btn" data-a="tpl"><option value="">Add from a template…</option>' + R().templates().map(function (t, i) { return '<option value="' + i + '">' + esc(t[0]) + '</option>'; }).join('') + '</select></div>';
    var STG0 = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
    h += '<details class="au-q"' + (Q.open ? ' open' : '') + '><summary><b>⚡ Quick rule</b> · say it in plain words — every condition is optional, use any one or mix them</summary>' +
      '<div class="au-f"><label>Look in<select data-q="src">' + R().SOURCES.map(function (o) { return '<option value="' + o[0] + '"' + (Q.src === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label>Only if not contacted for (days)<input type="number" min="0" data-q="days" value="' + esc(Q.days) + '" placeholder="e.g. 3"></label>' +
      '<label>Only if the stage is<select data-q="stage"><option value="">Any stage</option>' + STG0.map(function (x) { return '<option' + (Q.stage === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="au-f"><label>Only if the text has any of these (comma separated, similar wording counts)<input data-q="ph" value="' + esc(Q.ph) + '" placeholder="e.g. did not pick up, switched off — or leave empty"></label>' +
      '<label>Add the task to<select data-q="folder">' + folderOpts(Q.folder) + '</select></label></div>' +
      '<div class="au-f"><label>Task title<input data-q="title" value="' + esc(Q.title) + '"></label></div>' +
      '<p class="au-qs">' + esc(quickSentence()) + '</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="au-btn p" data-a="qsave">Create this rule</button></div></details>';
    var nr = R().settings(), nrOn = nr.nrAuto !== false, unit = nr.nrUnit || 'hours';
    h += '<div class="au-card" data-id="__nr" style="--fc:var(--accent)"><div class="m"><b>' + esc(nr.nrIcon || '📁') + ' ' + esc(nr.nrName || 'No response') + ' · built-in' + (nrOn ? '' : ' · off') + '</b><i>When the latest note says they did not pick up / did not respond and nothing changed for ' + esc(nr.nrValue == null ? 24 : nr.nrValue) + ' ' + esc(unit) + ' → added to the No response folder.</i></div><button class="au-btn" data-a="nrtoggle">' + (nrOn ? 'Turn off' : 'Turn on') + '</button><button class="au-btn" data-a="nredit">Edit time &amp; phrases</button></div>';
    h += '<div class="au-h">Start from a trigger</div><div class="au-chips" style="margin-bottom:12px">' + R().templates().map(function (t, i) { return '<label data-a="tplbtn" data-i="' + i + '" style="cursor:pointer">' + esc(t[0]) + '</label>'; }).join('') + '</div>';
    if (!S.rules.length) return h + '<div class="tk-empty">No rules of your own yet. Pick a trigger above, add a rule, or start from a template.</div>';
    return h + S.rules.map(function (r, i) {
      var f = R().folders().filter(function (x) { return x.id === r.folder; })[0], hs = S.history[r.id] || {}, ph = (r.phrases || []).filter(function (p) { return p.text; }).map(function (p) { return (p.not ? 'NOT ' : '') + '“' + p.text + '”'; }).join(r.combine === 'all' ? ' AND ' : ' OR ');
      return '<div class="au-card" data-id="' + esc(r.id) + '" style="--fc:var(--accent)"><div class="m"><b>' + esc(r.name) + (r.on ? '' : ' · off') + '</b><i>' + esc(ph || 'Any entry') + ' → ' + esc(f ? f.name : 'All tasks') + '</i><br><i>Last run ' + fmtWhen(hs.last) + ' · ' + (hs.made || 0) + ' tasks made</i></div>' +
        '<button class="au-btn" data-a="toggle">' + (r.on ? 'Turn off' : 'Turn on') + '</button><button class="au-btn" data-a="run">Run</button>' + ((hs.lastIds || []).length ? '<button class="au-btn" data-a="undo" title="Remove the tasks the last run made">Undo last run (' + hs.lastIds.length + ')</button>' : '') + '<button class="au-btn" data-a="edit">Edit</button><button class="au-btn" data-a="up" title="Move up">↑</button><button class="au-btn" data-a="dup">Duplicate</button><button class="au-btn d" data-a="del">Delete</button></div>';
    }).join('');
  }
  function editor() {
    var r = W, stg = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
    function inp(p, label, type, ph) { return '<label>' + label + '<input data-p="' + p + '" type="' + (type || 'text') + '" value="' + esc(r[p]) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '></label>'; }
    function sel(p, label, opts) { return '<label>' + label + '<select data-p="' + p + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(r[p]) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
    var h = '<div class="au-f">' + inp('name', 'Rule name') + '</div>';
    h += '<div class="au-h">1 · Where to look</div>' + chips('sources', R().SOURCES, r.sources) + '<div class="au-f" style="margin-top:8px">' + sel('where', 'Look in', [['any', 'All text'], ['notes', 'Notes only'], ['name', 'Name only'], ['number', 'Number only'], ['stage', 'Stage only']]) + '</div>';
    h += '<div class="au-h">2 · Phrases (leave empty to match on filters only)</div>' + r.phrases.map(function (p, i) {
      return '<div class="au-ph" data-i="' + i + '"><label>Phrase<input data-ph="text" value="' + esc(p.text) + '" placeholder="e.g. did not pick up"></label><label>How to match<select data-ph="mode">' + MODES.map(function (m) { return '<option value="' + m[0] + '"' + (p.mode === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></label><label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" data-ph="not"' + (p.not ? ' checked' : '') + ' style="width:auto">must NOT appear</label><button class="au-btn d" data-a="rmph">✕</button></div>' +
        (p.mode === 'similar' ? '<div class="au-f" style="margin:-2px 0 8px"><label>Similarity needed: ' + (p.sim || 80) + '%<input type="range" min="50" max="100" step="5" data-ph="sim" value="' + (p.sim || 80) + '"></label></div>' : '');
    }).join('') + '<button class="au-btn" data-a="addph">+ Add phrase</button><div class="au-f" style="margin-top:10px">' + sel('combine', 'Combine phrases', [['any', 'ANY phrase matches'], ['all', 'ALL phrases match'], ['none', 'NONE of the phrases match']]) + '<label style="flex-direction:row;align-items:center;gap:8px;margin-top:18px"><input type="checkbox" data-p="ignoreNeg" style="width:auto"' + (r.ignoreNeg ? ' checked' : '') + '>Ignore negated hits (“not paid”)</label></div>';
    h += '<div class="au-h">3 · Filters</div><div class="au-f">' + sel('stageMode', 'Stage', [['any', 'Any stage'], ['in', 'Is one of…'], ['notin', 'Is not…'], ['none', 'Has no stage']]) + inp('pMin', 'Price from', 'number') + inp('pMax', 'Price to', 'number') + '</div>' +
      (r.stageMode === 'in' || r.stageMode === 'notin' ? chips('stages', stg, r.stages) : '') + (r.sources.indexOf('renewals') >= 0 ? '<div class="au-f">' + inp('dueWithin', 'Renewal due within (days; overdue counts)', 'number') + '</div>' : '') + (r.sources.indexOf('tickets') >= 0 ? '<div class="au-chips"><label class="' + (r.openOnly ? 'on' : '') + '"><input type="checkbox" data-p="openOnly"' + (r.openOnly ? ' checked' : '') + '>Only tickets that are still open</label></div>' : '') + '<div class="au-h">Plan</div>' + chips('plans', PLANS, r.plans) + '<div class="au-h">Billing</div>' + chips('billings', BILL, r.billings) +
      '<div class="au-f" style="margin-top:10px">' + sel('ageMode', 'Age of the entry', [['', 'Any age'], ['newer', 'Newer than…'], ['older', 'Older than…'], ['stale', 'No update for…']]) + (r.ageMode ? inp('ageValue', 'How long', 'number') + sel('ageUnit', 'Unit', [['minutes', 'minutes'], ['hours', 'hours'], ['days', 'days']]) : '') + '</div>';
    h += '<div class="au-h">4 · When it runs</div><div class="au-chips">' + DAYS.map(function (d, i) { var on = r.days.indexOf(i) >= 0; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" data-c="days" value="' + i + '"' + (on ? ' checked' : '') + '>' + d + '</label>'; }).join('') + '</div><div class="au-f" style="margin-top:8px">' + inp('from', 'Only from (time)', 'time') + inp('to', 'Only until (time)', 'time') + sel('every', 'Check every', [[5, '5 minutes'], [15, '15 minutes'], [60, 'hour'], [360, '6 hours'], [1440, 'day']]) + '</div>';
    h += '<div class="au-h">5 · What it does</div><div class="au-f"><label>Add the task to<select data-p="folder">' + folderOpts(r.folder) + '</select></label>' + inp('title', 'Task title', 'text', '{name} {number} {stage} {note} {phrase} {source} {day}') + inp('notes', 'Task notes') + '</div><div class="au-f">' +
      sel('dueMode', 'Due', [['none', 'No date'], ['today', 'Today'], ['plusDays', 'In N days'], ['plusHours', 'In N hours']]) + (r.dueMode === 'plusDays' || r.dueMode === 'plusHours' ? inp('dueN', 'N', 'number') : '') + (r.dueMode !== 'none' && r.dueMode !== 'plusHours' ? inp('dueTime', 'At time (optional)', 'time') : '') +
      sel('remind', 'Reminder', [['', 'None'], [0, 'At the time'], [15, '15 min before'], [60, '1 hour before'], [1440, '1 day before']]) + sel('priority', 'Priority', [['low', 'Low'], ['normal', 'Normal'], ['high', 'High']]) + '</div>' +
      '<div class="au-h">Also do</div><div class="au-f">' + inp('actTag', 'Tag the deal with', 'text', 'e.g. onboarding') + inp('ticketSubject', 'Ticket subject (when creating a ticket)', 'text', '{name}: follow up') + '</div><div class="au-chips"><label class="' + (r.actTicket ? 'on' : '') + '"><input type="checkbox" data-p="actTicket"' + (r.actTicket ? ' checked' : '') + '>Also create a ticket</label></div>' + '<div class="au-chips"><label class="' + (r.again ? 'on' : '') + '"><input type="checkbox" data-p="again"' + (r.again ? ' checked' : '') + '>Add again if the text changes</label><label class="' + (r.notify ? 'on' : '') + '"><input type="checkbox" data-p="notify"' + (r.notify ? ' checked' : '') + '>Notify me</label></div>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="au-btn p" data-a="save">Save rule</button><button class="au-btn" data-a="test">Test rule</button><button class="au-btn" data-a="cancel">Cancel</button></div>';
    if (testOut) h += '<div class="au-t"><b>' + testOut.length + ' match' + (testOut.length === 1 ? '' : 'es') + ' right now</b> (' + Math.min(testOut.length, 30) + ' shown)' + testOut.slice(0, 30).map(function (m) { var t = m.rec.text, ph = m.phrase, i = ph ? t.toLowerCase().indexOf(ph.toLowerCase()) : -1; var show = esc(t.slice(0, 160)); if (i >= 0 && i < 160) { show = esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + ph.length)) + '</mark>' + esc(t.slice(i + ph.length, 160)); } return '<div><i>' + esc(m.rec.source) + ' · ' + esc(m.rec.day || '') + '</i><br>' + show + '</div>'; }).join('') + '</div>';
    return h;
  }
  var ICONS = ['📁','📂','📞','💬','📧','💰','💳','⭐','🔥','🛠','📅','✅','⚠️','🚩','🔔','📌','🎯','🧾','🤝','🕒','🔄','🚀','❤️','📝','🏷️','🔒','📦','🧠','☎️','⏳'];
  function iconPick(id, anchor) {
    var cur = id === '__nr' ? (R().settings().nrIcon || '📁') : ((R().folders().filter(function (f) { return f.id === id; })[0] || {}).icon || '📁');
    var old = api.pop.querySelector('.au-ip'); if (old) old.remove();
    var d = document.createElement('div'); d.className = 'au-ip'; d.innerHTML = '<div class="au-h">Pick an icon (or type your own)</div><div class="au-chips">' + ICONS.map(function (x) { return '<label class="' + (x === cur ? 'on' : '') + '" data-a="icset" data-id="' + esc(id) + '" data-ic="' + x + '" style="cursor:pointer;font-size:1.15rem">' + x + '</label>'; }).join('') + '</div><div class="au-f"><label>Your own (emoji or 1–2 letters)<input id="auIc" maxlength="4" value="' + esc(cur) + '"></label><div style="display:flex;align-items:end"><button class="au-btn p" data-a="icown" data-id="' + esc(id) + '">Use it</button></div></div>';
    anchor.closest('.au-card').after(d);
  }
  function foldersTab() {
    var fs = R().folders(), h = '<div class="au-f"><label>New folder name<input id="auFn" placeholder="e.g. Payments"></label><div style="display:flex;align-items:end"><button class="au-btn p" data-a="addf">+ Add folder</button></div></div>';
    var nc = R().settings(); h += '<div class="au-card" data-id="__nr" style="--fc:var(--accent)"><div class="m"><b>' + esc(nc.nrIcon || '📁') + ' ' + esc(nc.nrName || 'No response') + '</b><i>Built in. Filled automatically — change its time on the “No response” tab. You can rename it and pick its icon.</i></div><button class="au-btn" data-a="fren">Rename</button><button class="au-btn" data-a="ficon">Icon</button></div>';
    fs.forEach(function (f, i) {
      h += '<div class="au-card" data-id="' + esc(f.id) + '" style="--fc:var(--accent)"><div class="m"><b>' + esc(f.icon) + ' ' + esc(f.name) + '</b><i>' + (R().get().rules.filter(function (r) { return r.folder === f.id; }).length) + ' rule(s)</i></div>' +
        '<button class="au-btn" data-a="fren">Rename</button><button class="au-btn" data-a="ficon">Icon</button><button class="au-btn" data-a="fup">↑</button><button class="au-btn" data-a="fdn">↓</button><button class="au-btn d" data-a="fdel">Delete</button></div>';
    });
    return h;
  }
  function nrTab() {
    var c = R().settings();
    return '<p style="font-size:.82rem;opacity:.8;margin:0 0 10px">The <b>No response</b> folder collects deals whose latest note says they did not pick up / switched off / did not respond, and that have had no update for the time below.</p>' +
      '<div class="au-f"><label>No update for<input type="number" min="0" data-s="nrValue" value="' + esc(c.nrValue) + '"></label><label>Unit<select data-s="nrUnit">' + ['minutes', 'hours', 'days'].map(function (u) { return '<option' + (c.nrUnit === u ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="au-chips"><label class="' + (c.nrAuto !== false ? 'on' : '') + '"><input type="checkbox" data-s="nrAuto"' + (c.nrAuto !== false ? ' checked' : '') + '>Add automatically</label><label class="' + (c.nrRequire !== false ? 'on' : '') + '"><input type="checkbox" data-s="nrRequire"' + (c.nrRequire !== false ? ' checked' : '') + '>Only when a no-response phrase is in the latest note</label></div>' +
      '<div class="au-chips"><label class="' + (window.hubNoteStage ? 'on' : '') + '" data-a="nstoggle" style="cursor:pointer">Let notes move the deal stage to “No response” / “Waiting on Contact” (off = they only show as a ⚑ flag, the stage follows the latest task)</label></div>' +
      '<div class="au-h">Your own no-response phrases (matched by similar meaning)</div><div class="au-f"><label>One per line<textarea rows="5" data-s="nrPhrases">' + esc((c.nrPhrases || []).join('\n')) + '</textarea></label></div><button class="au-btn p" data-a="nrnow">Refresh the folder now</button>';
  }
  function synTab() {
    var g = R().settings().syn || R().DEF_SYN;
    return '<p style="font-size:.82rem;opacity:.8;margin:0 0 10px">“Similar meaning” rules treat everything on one line as the same thing. One group per line, separated by commas.</p><div class="au-f"><label>Synonym groups<textarea rows="9" data-s="syn">' + esc(g.map(function (x) { return x.join(', '); }).join('\n')) + '</textarea></label></div><button class="au-btn" data-a="synreset">Reset to defaults</button>';
  }
  function toolsTab() { return '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="au-btn" data-a="exp">Export rules</button><button class="au-btn" data-a="imp">Import rules</button></div><p style="font-size:.8rem;opacity:.7">Exports rules, folders and the No response settings as a file.</p>'; }

  function collect(el) { /* inputs write straight into W */ }
  function onInput(e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('data-q')) { Q[t.getAttribute('data-q')] = t.value; Q.open = true; var sn = api && api.pop.querySelector('.au-qs'); if (sn) sn.textContent = quickSentence(); if (e.type === 'change' && t.tagName === 'SELECT') draw(); return; }
    if (t.getAttribute('data-s')) { var k = t.getAttribute('data-s'), v = t.type === 'checkbox' ? t.checked : t.value, S = R().settings(), o = {};
      if (k === 'nrPhrases') o[k] = String(v).split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      else if (k === 'syn') o[k] = String(v).split('\n').map(function (l) { return l.split(',').map(function (x) { return x.trim(); }).filter(Boolean); }).filter(function (g) { return g.length > 1; });
      else if (k === 'nrValue') o[k] = Math.max(0, +v || 0); else o[k] = v; R().setSettings(o); if (e.type === 'change' && t.type === 'checkbox') draw(); return; }
    if (!W) return;
    var ph = t.getAttribute('data-ph'), p = t.getAttribute('data-p'), c = t.getAttribute('data-c');
    if (ph) { var i = +t.closest('.au-ph').getAttribute('data-i'), val = t.type === 'checkbox' ? t.checked : (ph === 'sim' ? +t.value : t.value); W.phrases[i][ph] = val; if (e.type === 'change' && (ph === 'mode')) draw(); else if (ph === 'sim') t.closest('label').firstChild.textContent = 'Similarity needed: ' + val + '%'; return; }
    if (p) { W[p] = t.type === 'checkbox' ? t.checked : t.value; if (e.type === 'change' && (p === 'stageMode' || p === 'ageMode' || p === 'dueMode')) draw(); else if (e.type === 'change' && t.type === 'checkbox') t.closest('label').classList.toggle('on', t.checked); return; }
    if (c && e.type === 'change') { var arr = W[c] = W[c] || [], v2 = c === 'days' ? +t.value : t.value, ix = arr.indexOf(v2); if (t.checked && ix < 0) arr.push(v2); if (!t.checked && ix >= 0) arr.splice(ix, 1); t.closest('label').classList.toggle('on', t.checked); }
  }
  function ruleOf(el) { var c = el.closest('.au-card'); return c && R().get().rules.filter(function (r) { return r.id === c.getAttribute('data-id'); })[0]; }
  function onClick(e) {
    var tb = e.target.closest('[data-t]'); if (tb) { tab = tb.getAttribute('data-t'); W = null; testOut = null; draw(); return; }
    var b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT') return; var a = b.getAttribute('data-a'), r = ruleOf(b), S = R().get();
    if (a === 'nrtoggle') { R().setSettings({ nrAuto: R().settings().nrAuto === false }); draw(); }
    else if (a === 'nredit') { tab = 'nr'; draw(); }
    else if (a === 'tplbtn') { var tp = R().templates()[+b.getAttribute('data-i')]; if (tp) { W = JSON.parse(JSON.stringify(tp[1])); W.id = 'r' + Date.now().toString(36); testOut = null; draw(); } }
    else if (a === 'undo' && r) { var un = R().undo(r.id); L.toast(un + ' task' + (un === 1 ? '' : 's') + ' removed'); draw(); }
    else if (a === 'nstoggle') { window.hubNoteStage = !window.hubNoteStage; try { localStorage.setItem('hub_notestage', window.hubNoteStage ? '1' : '0'); } catch (er) {} draw(); try { window.hubDeals.render(); } catch (er) {} }
    else if (a === 'qsave') { quickSave(); }
    else if (a === 'newrule') { W = R().blank(); testOut = null; draw(); }
    else if (a === 'runall') { var n = R().runAll({ force: true }); L.toast(n + ' task' + (n === 1 ? '' : 's') + ' added'); draw(); }
    else if (a === 'edit' && r) { W = JSON.parse(JSON.stringify(r)); testOut = null; draw(); }
    else if (a === 'toggle' && r) { r.on = !r.on; R().save(); draw(); }
    else if (a === 'run' && r) { var m = R().run(r, { silent: true }); L.toast(m + ' task' + (m === 1 ? '' : 's') + ' added'); draw(); }
    else if (a === 'up' && r) { var i = S.rules.indexOf(r); if (i > 0) { S.rules.splice(i - 1, 0, S.rules.splice(i, 1)[0]); S.rules.forEach(function (x, k) { x.order = k; }); R().save(); draw(); } }
    else if (a === 'dup' && r) { var c = JSON.parse(JSON.stringify(r)); c.id = 'r' + Date.now().toString(36); c.name += ' (copy)'; S.rules.push(c); R().save(); draw(); }
    else if (a === 'del' && r) { if (b.dataset.sure) { R().deleteRule(r.id); draw(); } else { b.dataset.sure = 1; b.textContent = 'Sure?'; setTimeout(function () { b.dataset.sure = ''; b.textContent = 'Delete'; }, 3000); } }
    else if (a === 'addph' && W) { W.phrases.push({ text: '', mode: 'similar', not: false, sim: 80 }); draw(); }
    else if (a === 'rmph' && W) { W.phrases.splice(+b.closest('.au-ph').getAttribute('data-i'), 1); draw(); }
    else if (a === 'test' && W) { testOut = R().test(W); draw(); }
    else if (a === 'cancel') { W = null; testOut = null; draw(); }
    else if (a === 'save' && W) { if (!String(W.name).trim()) W.name = 'Rule'; if (!W.sources.length) { L.toast('Pick at least one place to look'); return; } R().saveRule(W); W = null; testOut = null; L.toast('Rule saved'); draw(); }
    else if (a === 'addf') { var inp = api.pop.querySelector('#auFn'); if (inp && inp.value.trim()) { var nf = R().addFolder(inp.value.trim()); draw(); L.toast('Folder “' + nf.name + '” added'); try { var i2 = api.pop.querySelector('#auFn'); if (i2) i2.focus(); } catch (e) {} } else { L.toast('Type a folder name first'); if (inp) inp.focus(); } }
    else if (a === 'fcol') { R().updateFolder(b.closest('.au-card').getAttribute('data-id'), { color: b.getAttribute('data-c') }); draw(); }
    else if (a === 'fren') { var id = b.closest('.au-card').getAttribute('data-id'); L.ask ? L.ask('Rename folder', '', function (v) { v = String(v || '').trim(); if (!v) return; if (id === '__nr') R().setSettings({ nrName: v }); else R().updateFolder(id, { name: v }); draw(); }) : null; }
    else if (a === 'ficon') { var id2 = b.closest('.au-card').getAttribute('data-id'); iconPick(id2, b); }
    else if (a === 'icown') { var v9 = String((api.pop.querySelector('#auIc') || {}).value || '').trim(); if (v9) { var i9 = b.getAttribute('data-id'); if (i9 === '__nr') R().setSettings({ nrIcon: v9 }); else R().updateFolder(i9, { icon: v9 }); draw(); } }
    else if (a === 'icset') { var id3 = b.getAttribute('data-id'), ic0 = b.getAttribute('data-ic'); if (id3 === '__nr') R().setSettings({ nrIcon: ic0 }); else R().updateFolder(id3, { icon: ic0 }); draw(); }
    else if (a === 'fup' || a === 'fdn') { R().moveFolder(b.closest('.au-card').getAttribute('data-id'), a === 'fup' ? -1 : 1); draw(); }
    else if (a === 'fdel') { var fid = b.closest('.au-card').getAttribute('data-id'); if (b.dataset.sure === '1') { R().deleteFolder(fid, 'move'); draw(); } else if (b.dataset.sure === '2') { R().deleteFolder(fid, 'delete'); draw(); } else { b.dataset.sure = '1'; b.textContent = 'Tasks → All?  Tap again'; var dd = document.createElement('button'); dd.className = 'au-btn d'; dd.textContent = 'Delete tasks too'; dd.onclick = function () { R().deleteFolder(fid, 'delete'); draw(); }; b.after(dd); } }
    else if (a === 'nrnow') { try { window.hubTasks.scan && 0; var tb2 = document.querySelector('[data-a="nrscan"]'); if (tb2) tb2.click(); else L.toast('Open Tasks → No response → Refresh'); } catch (er) {} }
    else if (a === 'synreset') { R().setSettings({ syn: R().DEF_SYN }); draw(); }
    else if (a === 'exp') { var S2 = R().get(); L.download('automations-' + L.today() + '.json', JSON.stringify({ folders: S2.folders, rules: S2.rules, settings: S2.settings }, null, 1), 'application/json'); }
    else if (a === 'imp') { (function (cb) { var fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.json,application/json'; fi.onchange = function () { if (fi.files[0]) cb(fi.files[0]); }; fi.click(); })(function (f) { var rd = new FileReader(); rd.onload = function () { try { var d = JSON.parse(rd.result), S3 = R().get(); (d.folders || []).forEach(function (x) { if (!S3.folders.some(function (y) { return y.id === x.id; })) S3.folders.push(x); }); (d.rules || []).forEach(function (x) { if (!S3.rules.some(function (y) { return y.id === x.id; })) S3.rules.push(x); }); if (d.settings) Object.assign(S3.settings, d.settings); R().save(); L.toast('Imported'); draw(); } catch (er) { L.toast('Not a valid file'); } }; rd.readAsText(f); }); }
  }
  api = null;
  document.addEventListener('keydown', function (e) { var t = e.target; if (e.key === 'Enter' && t && t.id === 'auFn') { e.preventDefault(); var b = t.closest('.kt-pop') && t.closest('.kt-pop').querySelector('[data-a="addf"]'); if (b) b.click(); } });
  document.addEventListener('change', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-a') === 'tpl' && t.closest('.kt-pop') && t.value !== '') { var tp = R().templates()[+t.value][1]; R().saveRule(tp); L.toast('Added “' + tp.name + '”'); draw(); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', css); else css();
  window.hubAuto = { open: open, close: function () { if (api && api.el && api.el.parentNode) api.close(); }, folders: function () { open('folders'); }, redraw: function () { if (api && api.el && api.el.parentNode) draw(); } };
  var items = window.hubToolsItems = window.hubToolsItems || [];
  items.push({ label: 'Automations (rules and folders)', icon: '⚙', fn: function () { open('rules'); } });
})();

(function(){var c=document.createElement('style');c.textContent='.kt-head h3{background:linear-gradient(120deg,var(--text) 30%,var(--accent) 70%,var(--accent2));-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}.au-card{background:linear-gradient(135deg,rgba(var(--accent-rgb),.10),rgba(var(--accent-rgb),.04) 55%,transparent),var(--bar);border-color:rgba(var(--accent-rgb),.18);border-left-color:var(--accent)}';document.head.appendChild(c);})();
