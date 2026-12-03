
// ===== Tasks (follow-ups + auto deal-stage tasks) and scroll shortcut =====
function installScrollNav(win, doc, getScroller) {
  var ZONE = 84, reduce = false, coarse = false;
  try { reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  try { coarse = win.matchMedia('(pointer: coarse)').matches; } catch (e) {}
  if (!doc.getElementById('snStyle')) {
    var st = doc.createElement('style'); st.id = 'snStyle';
    st.textContent = '.sn-btn{position:fixed;z-index:120;width:38px;height:38px;border-radius:50%;border:1px solid var(--border-strong,var(--border));background:var(--card-solid,var(--bar,#111));color:var(--text);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 6px 20px rgba(0,0,0,.35);opacity:0;transform:scale(.75);pointer-events:none;transition:opacity .18s ease,transform .18s ease,border-color .15s,color .15s}' +
      '.sn-btn.on{opacity:.94;transform:none;pointer-events:auto}.sn-btn:hover{border-color:var(--accent);color:var(--accent);opacity:1}.sn-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.sn-btn svg{display:block}';
    (doc.head || doc.documentElement).appendChild(st);
  }
  Array.prototype.forEach.call(doc.querySelectorAll('[data-sn]'), function (n) { n.remove(); });
  function mk(dir) {
    var b = doc.createElement('button'); b.type = 'button'; b.className = 'sn-btn'; b.setAttribute('data-sn', dir);
    b.setAttribute('aria-label', dir === 'up' ? 'Scroll to top' : 'Scroll to bottom'); b.title = dir === 'up' ? 'Scroll to top' : 'Scroll to bottom';
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (dir === 'up' ? '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>' : '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>') + '</svg>';
    return b;
  }
  var up = mk('up'), dn = mk('down'); doc.body.appendChild(up); doc.body.appendChild(dn);
  var my = -1, inside = false, touchUntil = 0, touchT = 0;
  function rectOf(el) {
    if (el === doc.scrollingElement || el === doc.documentElement || el === doc.body) return { top: 0, bottom: win.innerHeight, right: win.innerWidth };
    return el.getBoundingClientRect();
  }
  function update() {
    var el = getScroller();
    if (!el) { up.classList.remove('on'); dn.classList.remove('on'); return; }
    var r = rectOf(el), top = el.scrollTop, max = el.scrollHeight - el.clientHeight;
    var canUp = top > 24, canDn = max - top > 24, touch = Date.now() < touchUntil;
    var nearTop = inside && my >= r.top && my <= r.top + ZONE, nearBot = inside && my <= r.bottom && my >= r.bottom - ZONE;
    var right = Math.max(8, win.innerWidth - r.right + 16);
    up.style.top = (r.top + 12) + 'px'; up.style.right = right + 'px';
    dn.style.bottom = Math.max(8, win.innerHeight - r.bottom + 16) + 'px'; dn.style.right = right + 'px';
    up.classList.toggle('on', canUp && (nearTop || touch));
    dn.classList.toggle('on', canDn && (nearBot || touch));
  }
  function go(toTop) {
    var el = getScroller(); if (!el) return;
    var y = toTop ? 0 : el.scrollHeight;
    try { el.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { el.scrollTop = y; }
  }
  up.addEventListener('click', function () { go(true); });
  dn.addEventListener('click', function () { go(false); });
  doc.addEventListener('mousemove', function (e) { my = e.clientY; inside = true; update(); }, { passive: true });
  doc.documentElement.addEventListener('mouseleave', function () { inside = false; update(); });
  win.addEventListener('blur', function () { inside = false; update(); });
  doc.addEventListener('scroll', function () {
    if (coarse) { touchUntil = Date.now() + 1800; clearTimeout(touchT); touchT = setTimeout(update, 1850); }
    update();
  }, true);
  win.addEventListener('resize', update);
  return { update: update };
}

(function () {
  'use strict';
  // ===== Tasks: follow-up tasks from every section + auto "update deal stage" tasks =====
  // Own storage key, so nothing else in the app is touched. Tasks can be added from the Day End Report,
  // the Deals Tracker and the breakdown pop-ups (they call window.hubFollowUp), or here in the Tasks tab.
  var KEY = 'followTasks_v1';
  // Auto-scan: entries with NO deal stage whose text mentions these. 'all' = every phrase must be mentioned (any order); 'any' = one is enough.
  var SCAN_MODE = 'all';
  var $ = function (i) { return document.getElementById(i); };
  var S = loadStore();
  var F = { f: 'open', q: '', folder: '', collapsed: {}, fd: '', fs: '', fr: '', day: '' }, armed = null, armT = 0, SEL = {}, selMode = false;

  function loadStore() {
    try { var d = JSON.parse(lsGet(KEY)); if (d && Array.isArray(d.tasks)) { d.seen = d.seen || {}; return d; } } catch (e) {}
    return { v: 1, tasks: [], seen: {} };
  }
  function save() { lsSet(KEY, JSON.stringify(S)); }
  // used by the Deals tab to put a deal's follow-up into Tasks (added, nothing existing changed)
  window.hubTasksAdd = function (t, remove) { var i = -1; S.tasks.forEach(function (x, k) { if (x.id === t.id) i = k; }); if (remove) { if (i >= 0 && !S.tasks[i].done) S.tasks.splice(i, 1); } else if (i < 0) S.tasks.push(Object.assign({ notes: '', due: '', time: '', remind: null, priority: 'normal', done: false, created: Date.now(), auto: false }, t)); else if (!S.tasks[i].done) Object.assign(S.tasks[i], t); save(); try { renderAll(); } catch (e) {} };
  function uid() { return 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  // Round 88: repeating tasks – completing one creates the next (daily / weekly / monthly, from its due date, never in the past)
  function repeatNext(t) {
    var r = t && t.repeat; if (!/^(daily|weekly|monthly)$/.test(r || '')) return;
    if (t.repSpawned && S.tasks.some(function (x) { return x.id === t.repSpawned; })) return;
    var td = today(), d = new Date((t.due || td) + 'T12:00:00'), n = 0;
    function step(dt) { if (r === 'daily') { var og = 0; do { dt.setDate(dt.getDate() + 1); } while (window.hubOff && window.hubOff.isOff(dt) && og++ < 8); } else if (r === 'weekly') dt.setDate(dt.getDate() + 7); else { var day = dt.getDate(); dt.setDate(1); dt.setMonth(dt.getMonth() + 1); dt.setDate(Math.min(day, new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate())); } }
    step(d); while (keyOfDate(d) < td && n++ < 800) step(d);
    var nx = Object.assign({}, t, { id: uid(), done: false, created: Date.now(), due: keyOfDate(d), reminded: false }); delete nx.doneAt; delete nx.remindAt; delete nx.repSpawned;
    try { if (typeof nx.remind === 'number') { nx.remindAt = remindTs(nx); } } catch (e) {}
    S.tasks.push(nx); t.repSpawned = nx.id;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { return keyOfDate(new Date()); }
  function addDays(k, n) { var d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)); d.setDate(d.getDate() + n); return keyOfDate(d); }
  function fmtKey(k, long) {
    if (!isKey(k)) return k || '';
    return new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)).toLocaleDateString('en-GB', long ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' });
  }
  function fmtDue(k) {
    if (!k) return 'No date';
    var t = today();
    if (k === t) return 'Today'; if (k === addDays(t, 1)) return 'Tomorrow'; if (k === addDays(t, -1)) return 'Yesterday';
    return fmtKey(k);
  }
  function hourLabel(hk) { var h = parseInt(String(hk).slice(0, 2), 10); if (isNaN(h)) return hk || ''; return (h % 12 || 12) + (h < 12 ? 'am' : 'pm'); }
  function overdue(t) { return !t.done && t.due && t.due < today(); }
  function clip(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  // ---------- reading the Day End data ----------
  function fuDays() {
    if (storageOK) return readDays();
    try { var w = $('fDay').contentWindow, d = w && w.eval('days'); if (d && typeof d === 'object') return d; } catch (e) {}
    return readDays();
  }
  var STAGE_LIST = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  function stageOf(e) {
    if (!e || typeof e !== 'object') return '';
    var l = String(e.stage || '').toLowerCase().replace(/[^a-z]/g, ''); if (!l) return '';
    for (var i = 0; i < STAGE_LIST.length; i++) if (STAGE_LIST[i].toLowerCase().replace(/[^a-z]/g, '') === l) return STAGE_LIST[i];
    if (l === 'closedwon' || l === 'won') return 'Closed Won All';
    if (l === 'closedlost' || l === 'lost') return 'Closed Lost All';
    if (l === 'noreply') return 'No response'; if (l === 'demo') return 'Demo Completed'; if (l === 'waiting') return 'Waiting on Contact';
    return '';
  }
  function parseE(e) {
    if (typeof e === 'string') {
      var m = e.match(/^\s*(\+?\d[\d\s().+-]{4,}?)\s*:\s*([\s\S]*)$/), num = m ? m[1].trim() : '', rest = m ? m[2].trim() : e.trim(), name = rest, c = rest.indexOf(',');
      if (c > 0 && c <= 60) name = rest.slice(0, c).trim();
      return { name: name, number: num, text: e };
    }
    var nums = [e.number].concat(Array.isArray(e.phones) ? e.phones : []).filter(Boolean).join(' / ');
    var rest2 = [e.deal, e.notes].filter(Boolean).join(', ');
    return { name: e.deal || '', number: nums, text: nums ? nums + (rest2 ? ': ' + rest2 : '') : rest2 };
  }
  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function sigOf(k, hk, e) { var p = parseE(e); return [k, hk, hash(String(p.text).toLowerCase().replace(/\s+/g, ' ').trim())].join('|'); }

  // ---------- the three phrases ----------
  var RX_BILLS = /\b(?:mak(?:e|es|ing)|made)\s+(?:(?:the|a|an|their|his|her|its|our|some|all|any)\s+)?bills?\b/i;
  var RX_ISSUES = /\bno\s+issues?\b/i;
  var RX_NEG = /\b(?:not|never|yet\s+to|unable\s+to|haven'?t|hasn'?t|hadn'?t|didn'?t|isn'?t|wasn'?t|no)\s+(?:\w+\s+){0,2}$/i;
  function mentionsPaid(t) {
    var re = /\bpaid\b/ig, m;
    while ((m = re.exec(t))) { if (!RX_NEG.test(t.slice(Math.max(0, m.index - 28), m.index))) return true; }
    return false;
  }
  function phrasesIn(t) {
    var out = [];
    if (mentionsPaid(t)) out.push('paid');
    if (RX_BILLS.test(t)) out.push('making bills');
    if (RX_ISSUES.test(t)) out.push('no issues');
    return out;
  }
  function wanted(found) { return SCAN_MODE === 'any' ? found.length > 0 : found.length === 3; }

  function scanNow(silent) {
    var days = fuDays(), made = 0, t0 = today();
    Object.keys(days).sort().forEach(function (k) {
      var hs = (days[k] && days[k].hours) || {};
      Object.keys(hs).sort().forEach(function (hk) {
        ((hs[hk] || {}).tasks || []).forEach(function (e) {
          if (e == null || stageOf(e)) return;
          var p = parseE(e), found = phrasesIn(p.text);
          if (!wanted(found)) return;
          var sig = sigOf(k, hk, e); if (S.seen[sig]) return;
          S.seen[sig] = 1;
          S.tasks.push({ id: uid(), title: 'Update deal stage — ' + (p.name || p.number || 'entry'), notes: 'This entry has no deal stage but mentions: ' + found.join(', ') + '.', due: t0, priority: 'normal', done: false, created: Date.now(), auto: true, match: found, sig: sig,
            src: { kind: 'day', day: k, hk: hk, sk: 'tasks', deal: p.name, number: p.number, label: clip(p.text, 220) } });
          made++;
        });
      });
    });
    if (made) { save(); renderAll(); toast(made + (made === 1 ? ' task' : ' tasks') + ' created to update deal stage'); }
    else if (!silent) toast('No new entries to follow up on');
    return made;
  }
  function stageMap() {
    var m = {}, days = fuDays();
    Object.keys(days).forEach(function (k) {
      var hs = (days[k] && days[k].hours) || {};
      Object.keys(hs).forEach(function (hk) { ((hs[hk] || {}).tasks || []).forEach(function (e) { if (e != null) m[sigOf(k, hk, e)] = stageOf(e) || ''; }); });
    });
    return m;
  }

  // ---------- time + reminders for tasks ----------
  var REMIND_OPTS = [['', 'No reminder'], ['0', 'At the time'], ['5', '5 min before'], ['15', '15 min before'], ['30', '30 min before'], ['60', '1 hour before'], ['1440', '1 day before']];
  function fmtTime(tm) { var m = /^(\d{1,2}):(\d{2})$/.exec(String(tm || '')); if (!m) return ''; var h = +m[1]; return (h % 12 || 12) + ':' + m[2] + (h < 12 ? 'am' : 'pm'); }
  function remindLabel(n) { for (var i = 0; i < REMIND_OPTS.length; i++) if (REMIND_OPTS[i][0] === String(n)) return REMIND_OPTS[i][1].toLowerCase(); return n + ' min before'; }
  function remindTs(t) {
    if (typeof t.remind !== 'number' || !t.due) return 0;
    var d = new Date(t.due + 'T' + (t.time || '09:00') + ':00').getTime();
    return isNaN(d) ? 0 : d - t.remind * 60000;
  }
  function askPerm() { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} }
  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var c = new AC(), o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.7);
      o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.75); setTimeout(function () { try { c.close(); } catch (e) {} }, 1200);
    } catch (e) {}
  }
  function remWhen(t) { return [fmtDue(t.due), fmtTime(t.time)].filter(Boolean).join(' · '); }
  function showReminder(t) {
    var id = 'rem-' + t.id; if (document.getElementById(id)) return;
    var wrap = document.querySelector('.fu-rems');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'fu-rems'; document.body.appendChild(wrap); }
    var b = document.createElement('div'); b.className = 'fu-rem'; b.id = id;
    var sub = [(t.src && (t.src.deal || t.src.number)) || '', remWhen(t)].filter(Boolean).join(' · ');
    b.innerHTML = '<div class="fu-rem-t">🔔 ' + esc(t.title) + '</div><div class="fu-rem-s">' + esc(sub) + '</div>' +
      '<div class="fu-rem-a"><button type="button" data-r="open">Open</button><button type="button" data-r="snooze">Snooze 10 min</button><button type="button" data-r="done">Done</button><button type="button" data-r="x">Dismiss</button></div>';
    b.addEventListener('click', function (e) {
      var x = e.target.closest && e.target.closest('[data-r]'); if (!x) return;
      var r = x.dataset.r;
      if (r === 'snooze') { t.remindAt = Date.now() + 600000; t.reminded = false; save(); }
      else if (r === 'done') { t.done = true; t.doneAt = Date.now(); repeatNext(t); save(); renderAll(); }
      else if (r === 'open') { F.folder = t.folder || ''; F.f = 'open'; window.hubShow('tasks'); }
      b.remove();
    });
    wrap.appendChild(b);
  }
  function notifyReminder(t) {
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        var n = new Notification('Reminder: ' + t.title, { body: [(t.src && (t.src.deal || t.src.number)) || '', remWhen(t)].filter(Boolean).join(' · '), tag: t.id });
        n.onclick = function () { try { window.focus(); n.close(); } catch (e) {} };
      }
    } catch (e) {}
  }
  function checkReminders() {
    var now = Date.now(), fired = 0;
    S.tasks.forEach(function (t) {
      if (t.done || !t.remindAt || t.reminded || t.remindAt > now) return;
      t.reminded = true; fired++; showReminder(t); notifyReminder(t);
    });
    if (fired) { save(); beep(); renderAll(); }
  }

  // ---------- "No response" folder: finds deals that did not pick up and have had no update for a while ----------
  var FOLDER = 'No response';       // name of the task section (folder)
  var STALE_DAYS = 5;               // a deal is "not updated" after this many days without any note / entry / task
  var NR_REQUIRE_PHRASE = true;     // true: only deals whose latest note says did not pick up / switched off / no response ...   false: every deal with no update in STALE_DAYS days
  var NEG = "(?:did\\s*not|didn['’]?t|didnt|do(?:es)?\\s*not|don['’]?t|doesn['’]?t|doesnt|won['’]?t|wont|will\\s*not|never|not|wasn['’]?t|isn['’]?t|aren['’]?t|nobody|no\\s*one)";
  var NEG_BODY = NEG.slice(3, -1);
  var NR_RX = [
    [new RegExp("\\b" + NEG + "\\s+(?:\\w+\\s+)?(?:pick(?:ed|ing|s)?(?:\\s*up)?|pickup|answer(?:ed|ing|s)?)\\b", 'i'), 'Did not pick up'],
    [new RegExp("\\b" + NEG + "\\s+(?:\\w+\\s+)?(?:receiv|reciev)\\w*\\s+(?:the\\s+|my\\s+|our\\s+|any\\s+|a\\s+)?(?:call|calls|phone)\\b", 'i'), 'Did not pick up'],
    [/\b(?:no\s*one|nobody)\s+(?:picked|answered|replied|responded)\b/i, 'Did not pick up'],
    [/\bno\s+(?:answer|pick\s*-?\s*up|pickup)\b/i, 'Did not pick up'],
    [/\b(?:unanswered|unresponsive|ghost(?:ed|ing)?)\b/i, 'No response'],
    [/\bno\s+(?:response|respond|reply|replies|resp|call\s*back|callback|feedback)\b/i, 'No response'],
    [new RegExp("\\b(?:" + NEG_BODY + "|hasn['’]?t|has\\s*not|haven['’]?t|have\\s*not|yet\\s+to|still\\s+(?:no|not))\\s+(?:\\w+\\s+)?(?:respon[ds]\\w*|repl(?:y|ied|ying)|get\\s+back|got\\s+back|call(?:ed)?\\s*back)\\b", 'i'), 'No response'],
    [/\b(?:could\s*n[o']?t|couldn['’]?t|couldnt|could\s+not|cannot|can['’]?t|cant|can\s+not|unable\s+to|not\s+able\s+to|wasn['’]?t\s+able\s+to|failed\s+to)\s+(?:\w+\s+)?(?:(?:make|place|do|complete)\s+(?:the\s+|a\s+|any\s+|that\s+|their\s+|his\s+|her\s+|our\s+|my\s+)?(?:phone\s+)?calls?|reach|contact|call|get\s+through|get\s+hold\s+of|get\s+in\s+touch)\b/i, 'Could not make the call'],
    [/\bcalls?\s+(?:was\s+|were\s+)?(?:not|never|didn['’]?t|did\s+not)\s+(?:go(?:ing)?\s+through|connect(?:ed|ing)?|answered|picked)\b/i, 'Could not make the call'],
    [/\b(?:switch(?:ed)?[\s-]*off|(?:turned|powered|shut)\s+off\s+(?:his\s+|her\s+|their\s+|the\s+|my\s+)?(?:phone|mobile|cell|number)|(?:phone|number|mobile|line|cell|it|his|her|their)\s+(?:was\s+|is\s+|seems\s+|appears\s+|were\s+)?(?:turned|powered|shut)\s*off|(?:phone|number|mobile|line|cell)\s+(?:was\s+|is\s+|seems\s+)?(?:off|dead|disconnected|not\s+in\s+service)|phone\s+off)\b/i, 'Switched off'],
    [/\b(?:not\s+reachable|unreachable|out\s+of\s+(?:reach|coverage|range|service)|can['’]?t\s+be\s+reached|could\s*n[o']?t\s+be\s+reached)\b/i, 'Not reachable'],
    [/\b(?:voice\s*-?\s*mail|left\s+(?:a\s+)?(?:voice\s*)?(?:message|msg|vm)|went\s+to\s+(?:vm|voicemail))\b/i, 'Voicemail'],
    [/\b(?:line\s+(?:was\s+|is\s+)?busy|busy\s+tone|ringing\s+(?:but|with|and)\s+(?:no|not)|rang\s+(?:but|with)\s+(?:no|not)|(?:rejected|declined|cut|dropped)\s+(?:the\s+|my\s+|our\s+)?call|left\s+(?:on\s+)?(?:read|seen))\b/i, 'Busy / rejected'],
    [/\b(?:DNP|NR|N\/R|NPU)\b/, 'Did not pick up']
  ];
  function nrCfg() { try { return (JSON.parse(lsGet('rules_v1')) || {}).settings || {}; } catch (e) { return {}; } }
  function nrStaleMs() { var c = nrCfg(), v = +c.nrValue; if (!(v >= 0)) v = STALE_DAYS; return v * (c.nrUnit === 'hours' ? 36e5 : c.nrUnit === 'minutes' ? 6e4 : 864e5); }
  function nrReason(text) {
    var s = String(text == null ? '' : text), i, m;
    var cp = nrCfg().nrPhrases || [];
    for (i = 0; i < cp.length; i++) { if (window.hubRules && String(cp[i] || '').trim()) { var hit = window.hubRules.matchPhrase(s, { text: cp[i], mode: 'similar', sim: 80 }, true); if (hit) return { label: 'Your phrase: ' + cp[i], m: hit }; } }
    for (i = 0; i < NR_RX.length; i++) { m = NR_RX[i][0].exec(s); if (m) return { label: NR_RX[i][1], m: m[0] }; }
    return null;
  }
  function pk(p) { var d = String(p || '').replace(/\D/g, '').replace(/^00/, ''); if (d.length === 10 && d.indexOf('960') === 0) d = d.slice(3); return d.length >= 5 ? d : ''; }
  function dayDiff(ts) { var a = new Date(ts), b = new Date(); a = new Date(a.getFullYear(), a.getMonth(), a.getDate()); b = new Date(b.getFullYear(), b.getMonth(), b.getDate()); return Math.round((b - a) / 864e5); }
  function agoText(ts) { var n = dayDiff(ts); return n <= 0 ? 'today' : n === 1 ? '1 day ago' : n + ' days ago'; }
  // one Day End entry (text line or object) -> name / numbers / email / stage / text
  function dealOf(e) {
    var o = { name: '', nums: [], email: '', stage: '', text: '' }, i, head, rest, c;
    if (typeof e === 'string') {
      i = e.indexOf(': '); head = i > 0 ? e.slice(0, i).trim() : ''; rest = i > 0 ? e.slice(i + 2).trim() : e.trim();
      if (head && (head.match(/\d/g) || []).length < 5) { head = ''; rest = e.trim(); }
      c = rest.indexOf(',');
      o.name = c > 0 && c <= 80 ? rest.slice(0, c).trim() : rest;
      o.nums = head ? head.split(/\s+\/\s+/) : []; o.text = e;
    } else if (e && typeof e === 'object') {
      o.nums = [e.number].concat(Array.isArray(e.phones) ? e.phones : []).filter(Boolean).map(String);
      o.name = String(e.deal || '').trim(); o.email = String(e.email || '').trim().toLowerCase(); o.stage = stageOf(e);
      o.text = [e.deal, e.notes].filter(Boolean).join(', ');
    }
    return o;
  }
  function crmData() { try { var d = JSON.parse(lsGet('crm_v1')); return d && d.contacts ? d : null; } catch (e) { return null; } }
  // every deal (grouped by phone / email / name) that has had no update for STALE_DAYS days and whose latest note says no response
  function findStale() {
    var days = fuDays(), SK = ['tasks', 'calls', 'whatsapp', 'other'], recs = [], par = {}, G = {}, nameKey = {}, out = [];
    function reg(x) { if (!(x in par)) par[x] = x; return x; }
    function find(x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }
    function uni(a, b) { a = find(reg(a)); b = find(reg(b)); if (a !== b) par[b] = a; }
    function keysOf(d) { var ks = []; d.nums.forEach(function (n) { var p = pk(n); if (p && ks.indexOf('p:' + p) < 0) ks.push('p:' + p); }); if (d.email) ks.push('e:' + d.email); return ks; }
    Object.keys(days).sort().forEach(function (k) {
      var hs = (days[k] && days[k].hours) || {};
      Object.keys(hs).sort().forEach(function (hk) {
        var slot = hs[hk] || {};
        SK.forEach(function (sk) {
          (slot[sk] || []).forEach(function (e, i) {
            if (e == null) return;
            var d = dealOf(e), ks = keysOf(d);
            if (sk !== 'tasks' && !ks.length) return;
            recs.push({ ts: tsOf(k, hk, i), day: k, hk: hk, sk: sk, i: i, d: d, ks: ks });
          });
        });
      });
    });
    recs.forEach(function (r) { r.ks.forEach(reg); for (var j = 1; j < r.ks.length; j++) uni(r.ks[0], r.ks[j]); });
    recs.forEach(function (r) {
      if (r.sk !== 'tasks' || !r.ks.length || !r.d.name) return;
      var n = r.d.name.toLowerCase(), root = find(r.ks[0]);
      if (!(n in nameKey)) nameKey[n] = r.ks[0]; else if (nameKey[n] && find(nameKey[n]) !== root) nameKey[n] = null;
    });
    recs.forEach(function (r) {
      var n = (r.d.name || '').toLowerCase();
      if (r.ks.length) r.g = find(r.ks[0]);
      else if (r.sk !== 'tasks' || !n) r.g = '';
      else if (nameKey[n]) r.g = find(nameKey[n]);
      else { reg('n:' + n); r.g = find('n:' + n); }
      if (!r.g) return;
      var g = G[r.g] || (G[r.g] = { recs: [], extra: [], keys: {} });
      g.recs.push(r); r.ks.forEach(function (x) { g.keys[x] = 1; }); if (!r.ks.length) g.keys['n:' + n] = 1;
    });
    function groupFor(ks, nm) {
      var i, n = String(nm || '').trim().toLowerCase();
      for (i = 0; i < ks.length; i++) if (ks[i] in par) return G[find(ks[i])] || null;
      if (n) { if (nameKey[n]) return G[find(nameKey[n])] || null; if (('n:' + n) in par) return G[find('n:' + n)] || null; }
      return null;
    }
    // other places where a deal can get an update or a note: Customers (notes, logged activity, completed tasks) and completed follow-up tasks
    var crm = crmData();
    if (crm) {
      var cmap = {};
      Object.keys(crm.contacts || {}).forEach(function (id) {
        var c = crm.contacts[id]; if (!c || c.archived) return;
        var ks = (c.phones || []).map(pk).filter(Boolean).map(function (x) { return 'p:' + x; }).concat((c.emails || []).map(function (x) { return 'e:' + String(x).trim().toLowerCase(); }));
        var g = groupFor(ks, c.company); if (g) cmap[id] = g;
      });
      var upd = function (g, ts, parts) { if (g && ts) g.extra.push({ ts: ts, text: parts.filter(Boolean).join(' ') }); };
      Object.keys(crm.notes || {}).forEach(function (id) { var n = crm.notes[id]; if (n) upd(cmap[n.contactId], n.created || n.modified, [n.title, n.content]); });
      Object.keys(crm.acts || {}).forEach(function (id) { var a = crm.acts[id]; if (!a || a.title === 'Contact merged') return; (a.contactIds || []).forEach(function (cid) { upd(cmap[cid], a.ts, [a.title, a.desc, a.outcome]); }); });
      Object.keys(crm.tasks || {}).forEach(function (id) { var t = crm.tasks[id]; if (t && t.completedAt) upd(cmap[t.contactId], t.completedAt, [t.title, t.completionNotes, t.outcome]); });
    }
    S.tasks.forEach(function (t) {
      if (t.folder || t.auto || !t.done) return;
      var s = t.src || {}, ks = s.number ? String(s.number).split(/\s*\/\s*/).map(pk).filter(Boolean).map(function (x) { return 'p:' + x; }) : [];
      var g = groupFor(ks, s.deal); if (g) g.extra.push({ ts: t.doneAt || t.created || 0, text: t.notes || '' });
    });
    Object.keys(G).forEach(function (root) {
      var g = G[root], tr = g.recs.filter(function (r) { return r.sk === 'tasks'; });
      if (!tr.length) return;
      var all = g.recs.map(function (r) { return { ts: r.ts, text: r.d.text || '' }; }).concat(g.extra), last = null, lt = null;
      all.forEach(function (x) { if (!last || x.ts >= last.ts) last = x; if (String(x.text).trim() && (!lt || x.ts >= lt.ts)) lt = x; });
      if (!last || !last.ts || (nrStaleMs() >= 864e5 ? dayDiff(last.ts) * 864e5 : Date.now() - last.ts) < nrStaleMs()) return;
      var hit = lt ? nrReason(lt.text) : null;
      if (nrCfg().nrRequire !== false && NR_REQUIRE_PHRASE && !hit) return;
      var nm = '', st = '', nums = [], seenN = {}, srcR = g.recs[g.recs.length - 1], j, r;
      for (j = tr.length - 1; j >= 0; j--) {
        r = tr[j];
        if (!nm && r.d.name) nm = r.d.name;
        if (!st && r.d.stage) st = r.d.stage;
        r.d.nums.forEach(function (n) { var p = pk(n); if (p && !seenN[p] && nums.length < 3 && /^(?:https?:\/\/|www\.)\S+$/i.test(String(n).trim())) { seenN[p] = 1; nums.push(String(n).trim()); } });   // Round 86: privacy – only the HubSpot link, never a phone number
      }
      out.push({ key: root, keys: Object.keys(g.keys), name: nm, nums: nums, stage: st || 'No stage', lastTs: last.ts, lastDay: keyOfDate(new Date(last.ts)),
        reason: hit ? hit.label : '', matched: hit ? hit.m : '', note: lt ? lt.text : '', src: { day: srcR.day, hk: srcR.hk, sk: srcR.sk, i: srcR.i } });
    });
    return out;
  }
  function syncNoResp(silent) {
    if (silent && nrCfg().nrAuto === false) return 0;
    var deals, byKey = {}, matched = {}, added = 0, gone = 0, dirty = false;
    try { deals = findStale(); } catch (e) { return 0; }
    deals.forEach(function (g) { g.keys.forEach(function (k) { byKey[k] = g; }); });
    S.tasks = S.tasks.filter(function (t) {
      if (t.folder !== FOLDER || t.done) return true;
      var g = null; (t.keys || []).some(function (k) { if (byKey[k]) { g = byKey[k]; return true; } return false; });
      if (g) {
        if (matched[g.key]) return true;
        matched[g.key] = 1;
        var b = JSON.stringify(t);
        t.stage = g.stage; t.lastTs = g.lastTs; t.lastDay = g.lastDay; t.reason = g.reason; t.note = clip(g.note, 220); t.nums = g.nums; t.keys = g.keys;
        t.src = { kind: 'day', day: g.src.day, hk: g.src.hk, sk: g.src.sk, i: g.src.i, deal: g.name, number: g.nums[0] || '', label: t.note };
        t.nrSig = 'nr|' + g.key + '|' + g.lastTs; delete t.resolved;
        if (JSON.stringify(t) !== b) dirty = true;
        return true;
      }
      if (t.edited) { if (!t.resolved) { t.resolved = true; dirty = true; } return true; }   // you changed it (time / reminder / notes): keep it, but flag it as updated
      gone++; return false;                                                                    // deal got an update since: it no longer needs chasing
    });
    deals.forEach(function (g) {
      if (matched[g.key]) return;
      var sig = 'nr|' + g.key + '|' + g.lastTs;
      if (S.seen[sig]) return;
      if (S.tasks.some(function (t) { return t.folder === FOLDER && t.lastTs === g.lastTs && (t.keys || []).some(function (k) { return g.keys.indexOf(k) >= 0; }); })) return;
      var note = clip(g.note, 220);
      S.tasks.push({ id: uid(), title: g.name || g.nums[0] || 'Deal', notes: '', due: '', time: '', remind: null, priority: 'normal', done: false, created: Date.now(), auto: false,
        folder: FOLDER, dealKey: g.key, keys: g.keys, stage: g.stage, lastTs: g.lastTs, lastDay: g.lastDay, reason: g.reason, note: note, nums: g.nums, nrSig: sig,
        src: { kind: 'day', day: g.src.day, hk: g.src.hk, sk: g.src.sk, i: g.src.i, deal: g.name, number: g.nums[0] || '', label: note } });
      added++;
    });
    if (added || gone || dirty) { save(); renderAll(); }
    if (added) toast(added + (added === 1 ? ' deal' : ' deals') + ' added to ' + FOLDER);
    else if (!silent) toast(gone || dirty ? FOLDER + ' list refreshed' : FOLDER + ' list is up to date');
    return added;
  }
  function folderCountsOf(id) { var o = 0, d = 0, od = 0; S.tasks.forEach(function (t) { if (t.folder !== id) return; if (t.done) d++; else { o++; if (overdue(t)) od++; } }); return { open: o, done: d, over: od }; }
  function customFolders() { return (window.hubRules && window.hubRules.folders()) || []; }
  function nrSet() { try { return (window.hubRules && window.hubRules.settings()) || {}; } catch (e) { return {}; } }
  function nrName() { return String(nrSet().nrName || '').trim() || FOLDER; }
  function nrIcon() { return String(nrSet().nrIcon || '').trim() || '📁'; }
  function folderName(id) { if (id === FOLDER) return nrName(); var f = customFolders().filter(function (x) { return x.id === id; })[0]; return f ? f.name : id; }
  function folderCounts() { var o = 0, d = 0; S.tasks.forEach(function (t) { if (t.folder !== FOLDER) return; if (t.done) d++; else o++; }); return { open: o, done: d }; }
  // Round 51: WhatsApp / Email icons (+ the tick under each) next to the folder selector filter the tasks of the WhatsApp / Email folders
  var TKDD = false;
  var MF = { wa: '', em: '', twa: '', tem: '' };
  try { var mo = JSON.parse(localStorage.getItem('hub_tk_mf') || 'null') || {}; Object.keys(MF).forEach(function (k) { if (mo[k] === 'g' || mo[k] === 'r') MF[k] = mo[k]; }); } catch (e) {}
  var MI = { wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5zM9.2 8.6c.1 2.4 2.3 4.6 4.6 4.7l1-1.1 1.9.8v1.2c0 .5-.4.9-.9.9-3.3-.2-6-2.9-6.2-6.2 0-.5.4-.9.9-.9h1.2l.8 1.9z"/></svg>', em: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>' };
  var MCH = [{ k: 'wa', t: 'twa', g: 'cf_msg_wa', r: 'cf_msg_nwa' }, { k: 'em', t: 'tem', g: 'cf_msg_em', r: 'cf_msg_nem' }];
  function mfOn() { return !!(MF.wa || MF.em || MF.twa || MF.tem); }
  function mfPass(t) {
    var any = false;
    for (var i = 0; i < MCH.length; i++) {
      var c = MCH[i], ic = MF[c.k], tk = MF[c.t]; if (!ic && !tk) continue; any = true;
      var fo = t.folder || '', fOK = ic === 'g' ? fo === c.g : ic === 'r' ? fo === c.r : (fo === c.g || fo === c.r); if (!fOK) continue;
      var dOK = tk === 'g' ? !!t.done : tk === 'r' ? !t.done : (F.f === 'open' ? !t.done : F.f === 'done' ? !!t.done : true);
      if (dOK) return true;
    }
    return !any;
  }
  function mfHtml() {
    function b(k, lab, tick) { var v = MF[k]; return '<button type="button" class="cx-ft' + (tick ? ' cx-tkf' : '') + '" data-a="tkmf" data-k="' + k + '" data-s="' + v + '" aria-pressed="' + (v ? 'true' : 'false') + '" title="' + (tick ? 'Tick under ' : '') + lab + ': ' + (v === 'g' ? (tick ? 'done' : 'on') : v === 'r' ? (tick ? 'still open' : 'the unable folder') : 'off') + ' (tap to change)" aria-label="' + (tick ? 'Tick under ' : '') + lab + ' filter">' + (tick ? '' : MI[k]) + '</button>'; }
    return '<span class="tk-mf cx-grid">' + b('wa', 'WhatsApp', 0) + b('em', 'Email', 0) + b('twa', 'WhatsApp', 1) + b('tem', 'Email', 1) + '</span>';
  }
  function renderFolders() {
    var el = $('tkFolders'); if (!el) return; var c = counts(), fc = folderCounts();
    var opts = '<option value=""' + (F.folder ? '' : ' selected') + '>All tasks · ' + c.open + '</option><option value="' + esc(FOLDER) + '"' + (F.folder === FOLDER ? ' selected' : '') + '>' + esc(nrIcon()) + ' ' + esc(nrName()) + ' · ' + fc.open + '</option>' + customFolders().map(function (f) { return '<option value="' + esc(f.id) + '"' + (F.folder === f.id ? ' selected' : '') + '>' + esc(f.icon || '📁') + ' ' + esc(f.name) + ' · ' + folderCountsOf(f.id).open + '</option>'; }).join('');
    var curLbl = !F.folder ? 'All tasks · ' + c.open : F.folder === FOLDER ? nrIcon() + ' ' + nrName() + ' · ' + fc.open : (function () { var f = customFolders().filter(function (x) { return x.id === F.folder; })[0]; return f ? (f.icon || '📁') + ' ' + f.name + ' · ' + folderCountsOf(f.id).open : 'All tasks'; })();
    var items = [['', 'All tasks · ' + c.open], [FOLDER, nrIcon() + ' ' + nrName() + ' · ' + fc.open]].concat(customFolders().map(function (f) { return [f.id, (f.icon || '📁') + ' ' + f.name + ' · ' + folderCountsOf(f.id).open]; }));
    var dd = '<span class="tkdd' + (TKDD ? ' open' : '') + '"><button type="button" class="tkdd-b" data-a="tkdd" aria-haspopup="listbox" aria-expanded="' + (TKDD ? 'true' : 'false') + '"><span>' + esc(curLbl) + '</span><i></i></button><span class="tkdd-l" role="listbox">' + items.map(function (x) { return '<button type="button" role="option" class="tkdd-i' + ((F.folder || '') === x[0] ? ' on' : '') + '" data-a="fopen" data-fo="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</span></span>';
    el.innerHTML = dd + mfHtml() + '<select class="tk-fsel2" data-tkfolder="1" aria-label="Task folder">' + opts + '</select>' + '<button type="button" class="tk-fo' + (F.folder ? '' : ' on') + '" data-a="fopen" data-fo="">All tasks <span class="tk-n">' + c.open + '</span></button>' +
      '<button type="button" class="tk-fo' + (F.folder === FOLDER ? ' on' : '') + '" data-a="fopen" data-fo="' + esc(FOLDER) + '">' + esc(nrIcon()) + ' ' + esc(nrName()) + ' <span class="tk-n">' + fc.open + '</span></button>' +
      customFolders().map(function (f) { var n = folderCountsOf(f.id); return '<button type="button" class="tk-fo' + (F.folder === f.id ? ' on' : '') + '" data-a="fopen" data-fo="' + esc(f.id) + '"><i class="tk-dot"></i>' + esc(f.icon || '📁') + ' ' + esc(f.name) + ' <span class="tk-n">' + n.open + '</span></button>'; }).join('') +
      '<button type="button" class="tk-fo tk-fm" data-a="fmanage" title="Add, rename, recolor or delete folders">＋ Folders</button><button type="button" class="tk-fo tk-fm" data-a="automations" title="Rules that add tasks by themselves">⚙ Automations</button>';
  }
  function customFolderHtml(list) {
    var f = customFolders().filter(function (x) { return x.id === F.folder; })[0], rules = (window.hubRules ? window.hubRules.get().rules : []).filter(function (r) { return r.folder === F.folder; });
    var html = '<div class="tk-fi"><span>' + (rules.length ? 'Filled by: ' + rules.map(function (r) { return esc(r.name) + (r.on ? '' : ' (off)'); }).join(', ') : 'No rule adds tasks here yet. Add one under Automations, or move tasks here by hand.') + '</span><button type="button" class="tk-b" data-a="automations">Automations</button><button type="button" class="tk-b" data-a="newin">+ Task</button></div>';
    if (!list.length) return html + '<div class="tk-empty">' + (F.q.trim() ? 'No tasks match your search.' : F.f === 'done' ? 'Nothing marked done yet.' : 'This folder is empty.') + '</div>';
    list.sort(function (a, b) { return ((a.done ? 1 : 0) - (b.done ? 1 : 0)) || ((a.due || '9999') < (b.due || '9999') ? -1 : 1); });
    return html + list.map(function (t) { return taskHtml(t, {}); }).join('');
  }
  function folderHtml(list) {
    var html = '<div class="tk-fi"><span>Deals whose latest note says they did not pick up, were switched off or did not respond, with no update for ' + STALE_DAYS + '+ days. Each deal stage has its own list.</span><button type="button" class="tk-b" data-a="nrscan">Refresh</button></div>';
    if (!list.length) return html + '<div class="tk-empty">' + (F.q.trim() ? 'No deals match your search.' : F.f === 'done' ? 'Nothing marked done yet.' : 'No deals to chase right now.') + '</div>';
    var by = {}, order = STAGE_LIST.concat(['No stage']);
    list.forEach(function (t) { var s = t.stage || 'No stage'; (by[s] = by[s] || []).push(t); });
    order.concat(Object.keys(by).filter(function (s) { return order.indexOf(s) < 0; })).forEach(function (s) {
      var arr = by[s]; if (!arr || !arr.length) return;
      arr.sort(function (a, b) { return ((a.done ? 1 : 0) - (b.done ? 1 : 0)) || ((a.lastTs || 0) - (b.lastTs || 0)); });
      var closed = s === 'Closed Won All' || s === 'Closed Lost All', open = (s in F.collapsed) ? !F.collapsed[s] : !closed;
      html += '<div class="tk-sg"><button type="button" class="tk-sh' + (open ? ' on' : '') + '" data-a="stoggle" data-s="' + esc(s) + '"><span class="tk-car">▸</span>' + esc(s) + ' <span class="tk-n">' + arr.length + '</span></button>' +
        (open ? arr.map(function (t) { return taskHtml(t, {}); }).join('') : '') + '</div>';
    });
    return html;
  }

  // ---------- small helpers for any document ----------
  function mk(doc, tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function ensureCss(doc, id, css) {
    if (doc.getElementById(id)) return;
    var s = doc.createElement('style'); s.id = id; s.textContent = css; (doc.head || doc.documentElement).appendChild(s);
  }
  var FU_CSS = '.fu-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px;font-family:\'Sora\',system-ui,-apple-system,\'Segoe UI\',sans-serif}' +
    '.fu-ov *{box-sizing:border-box}' +
    '.fu-card{width:min(440px,100%);max-height:100%;overflow:auto;background:var(--card-solid,var(--bar,#111));color:var(--text);border:1px solid var(--border-strong,var(--border));border-radius:16px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.55);line-height:1.4}' +
    '.fu-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:12px}.fu-head>div{flex:1;min-width:0}' +
    '.fu-title{font-weight:700;font-size:1rem}.fu-ctx{font-size:.72rem;color:var(--text3,var(--text2));margin-top:3px;overflow-wrap:anywhere}' +
    '.fu-x{border:1px solid var(--border);background:transparent;color:var(--text2);width:30px;height:30px;border-radius:9px;cursor:pointer;font-size:.85rem;flex:0 0 auto;padding:0}.fu-x:hover{color:var(--text);border-color:var(--accent)}' +
    '.fu-card label{display:block;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--text3,var(--text2));margin:10px 0 4px}' +
    '.fu-card input,.fu-card textarea,.fu-card select{display:block;width:100%;margin:0;background:var(--input-bg,rgba(127,127,127,.12));color:var(--text);border:1px solid var(--border-strong,var(--border));border-radius:9px;padding:8px 10px;font:inherit;font-size:.85rem}' +
    '.fu-card textarea{resize:vertical;min-height:58px}.fu-card input:focus,.fu-card textarea:focus,.fu-card select:focus{outline:0;border-color:var(--accent);box-shadow:0 0 0 3px rgba(var(--accent-rgb),.16)}' +
    '.fu-card input.bad{border-color:#f87171}' +
    '.fu-hint{font-size:.68rem;color:var(--text3,var(--text2));margin-top:10px;line-height:1.4}' +
    '.fu-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fu-two label:first-child{margin-top:10px}' +
    '.fu-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}' +
    '.fu-chip{border:1px solid var(--border);background:transparent;color:var(--text2);border-radius:999px;padding:4px 11px;font:600 .72rem inherit;font-family:inherit;cursor:pointer}.fu-chip:hover{color:var(--text);border-color:var(--accent)}' +
    '.fu-foot{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}' +
    '.fu-btn{border:1px solid var(--border);background:transparent;color:var(--text2);padding:8px 16px;border-radius:999px;font:600 .8rem inherit;font-family:inherit;cursor:pointer}.fu-btn:hover{color:var(--text);border-color:var(--accent)}' +
    '.fu-btn.p{background:linear-gradient(120deg,var(--accent),rgba(var(--accent-rgb),.6));color:var(--on-t,#fff);border-color:transparent}.fu-btn.p:hover{filter:brightness(1.1);color:#fff}' +
    '.fu-flash{outline:2px solid var(--accent)!important;outline-offset:2px;transition:outline-color .4s}' +
    '@media (max-width:420px){.fu-two{grid-template-columns:1fr}}';

  // ---------- the small follow-up pop-up ----------
  var modal = null;
  function closeModal() {
    if (!modal) return;
    try { modal.ov.remove(); modal.doc.removeEventListener('keydown', modal.onKey, true); } catch (e) {}
    modal = null;
  }
  function srcOf(c) {
    var s = { kind: c.kind || 'manual' };
    ['day', 'hk', 'sk', 'dealId', 'deal', 'number'].forEach(function (f) { if (c[f] != null && c[f] !== '') s[f] = c[f]; });
    if (typeof c.i === 'number') s.i = c.i;
    if (c.label) s.label = clip(c.label, 220);
    return s;
  }
  function openModal(doc, o) {
    doc = doc || document; closeModal(); ensureCss(doc, 'fuStyle', FU_CSS);
    var t = o.task || null, c = o.ctx || (t && t.src) || {};
    var ov = mk(doc, 'div', 'fu-ov'), card = mk(doc, 'div', 'fu-card');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', t ? 'Edit task' : 'Add follow-up task');
    var head = mk(doc, 'div', 'fu-head'), hd = mk(doc, 'div');
    hd.append(mk(doc, 'div', 'fu-title', t ? 'Edit task' : 'Add follow-up task'));
    var ctxParts = [c.deal, c.number, c.day ? fmtKey(c.day, true) + (c.hk ? ' · ' + hourLabel(c.hk) : '') : ''].filter(Boolean);
    if (ctxParts.length) hd.append(mk(doc, 'div', 'fu-ctx', 'Linked to: ' + ctxParts.join(' · ')));
    var x = mk(doc, 'button', 'fu-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', closeModal);
    head.append(hd, x);
    function field(label, el) { var l = mk(doc, 'label', '', label); return [l, el]; }
    var title = mk(doc, 'input'); title.type = 'text'; title.setAttribute('data-st-off', '1'); title.placeholder = 'What needs following up?';
    title.value = t ? t.title : (c.deal ? 'Follow up — ' + c.deal : c.number ? 'Follow up — ' + c.number : 'Follow up');
    var notes = mk(doc, 'textarea'); notes.setAttribute('data-st-off', '1'); notes.rows = 2; notes.placeholder = 'Optional details'; notes.value = t ? (t.notes || '') : '';
    var due = mk(doc, 'input'); due.type = 'date'; due.value = t ? (t.due || '') : addDays(today(), 1);
    var pri = mk(doc, 'select');
    [['low', 'Low'], ['normal', 'Normal'], ['high', 'High']].forEach(function (p) { var op = mk(doc, 'option', '', p[1]); op.value = p[0]; pri.append(op); });
    pri.value = t ? (t.priority || 'normal') : 'normal';
    var tm = mk(doc, 'input'); tm.type = 'time'; tm.value = t ? (t.time || '') : '';
    var rem = mk(doc, 'select');
    REMIND_OPTS.forEach(function (o2) { var op2 = mk(doc, 'option', '', o2[1]); op2.value = o2[0]; rem.append(op2); });
    rem.value = t && typeof t.remind === 'number' ? String(t.remind) : '';
    var rep = mk(doc, 'select'); [['', 'Does not repeat'], ['daily', 'Every day'], ['weekly', 'Every week'], ['monthly', 'Every month']].forEach(function (o3) { var op3 = mk(doc, 'option', '', o3[1]); op3.value = o3[0]; rep.append(op3); }); rep.value = t ? (t.repeat || '') : '';   // Round 88
    card.append(head);
    field('Task', title).forEach(function (n) { card.append(n); });
    field('Notes', notes).forEach(function (n) { card.append(n); });
    var two = mk(doc, 'div', 'fu-two'), a = mk(doc, 'div'), b = mk(doc, 'div');
    field('Due date', due).forEach(function (n) { a.append(n); }); field('Priority', pri).forEach(function (n) { b.append(n); });
    two.append(a, b); card.append(two);
    var chips = mk(doc, 'div', 'fu-chips');
    [['Today', 0], ['Tomorrow', 1], ['In 3 days', 3], ['Next week', 7], ['No date', null]].forEach(function (q) {
      var ch = mk(doc, 'button', 'fu-chip', q[0]); ch.type = 'button';
      ch.addEventListener('click', function () { due.value = q[1] === null ? '' : addDays(today(), q[1]); });
      chips.append(ch);
    });
    card.append(chips);
    var two2 = mk(doc, 'div', 'fu-two'), a2 = mk(doc, 'div'), b2 = mk(doc, 'div');
    field('Time', tm).forEach(function (n) { a2.append(n); }); field('Reminder', rem).forEach(function (n) { b2.append(n); });
    two2.append(a2, b2); card.append(two2);
    var tchips = mk(doc, 'div', 'fu-chips');
    [['9am', '09:00'], ['12pm', '12:00'], ['3pm', '15:00'], ['6pm', '18:00'], ['No time', '']].forEach(function (q) {
      var ch = mk(doc, 'button', 'fu-chip', q[0]); ch.type = 'button';
      ch.addEventListener('click', function () { tm.value = q[1]; if (q[1] && !due.value) due.value = today(); });
      tchips.append(ch);
    });
    field('Repeat', rep).forEach(function (n) { card.append(n); }); card.append(mk(doc, 'div', 'fu-hint', 'When you complete a repeating task, the next one is created automatically.'));
    card.append(tchips, mk(doc, 'div', 'fu-hint', 'Reminders pop up in the app (and as a browser notification if you allow it) while this page is open.'));
    var foot = mk(doc, 'div', 'fu-foot'), cancel = mk(doc, 'button', 'fu-btn', 'Cancel'), ok = mk(doc, 'button', 'fu-btn p', t ? 'Save changes' : 'Add task');
    cancel.type = 'button'; ok.type = 'button'; cancel.addEventListener('click', closeModal);
    function submit() {
      var v = title.value.trim(); if (!v) { title.classList.add('bad'); title.focus(); return; }
      var dv = due.value || '', tv = tm.value || '', rv = rem.value === '' ? null : +rem.value;
      if ((tv || rv !== null) && !dv) dv = today();
      if (rv !== null && !tv) tv = '09:00';
      var task = t, before = t ? [t.due, t.time, t.remind].join('|') : '';
      if (t) { t.title = v; t.notes = notes.value.trim(); t.due = dv; t.time = tv; t.remind = rv; t.priority = pri.value; if (rep.value) t.repeat = rep.value; else delete t.repeat; if (t.folder) t.edited = true; }
      else { task = { id: uid(), title: v, notes: notes.value.trim(), due: dv, time: tv, remind: rv, priority: pri.value, done: false, created: Date.now(), auto: false, src: srcOf(c) }; if (rep.value) task.repeat = rep.value; if (c.folder && c.folder !== FOLDER) task.folder = c.folder; S.tasks.push(task); }
      var late = false;
      if (!t || before !== [task.due, task.time, task.remind].join('|')) {
        task.remindAt = remindTs(task); task.reminded = false;
        if (task.remindAt && task.remindAt < Date.now() - 60000) { task.reminded = true; late = true; }
      }
      if (rv !== null) askPerm();
      save(); renderAll(); closeModal(); toast(late ? 'Saved. That reminder time has already passed' : t ? 'Task updated' : 'Follow-up task added');
    }
    ok.addEventListener('click', submit);
    title.addEventListener('input', function () { title.classList.remove('bad'); });
    title.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    foot.append(cancel, ok); card.append(foot); ov.append(card);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) closeModal(); });
    var onKey = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeModal(); } };
    doc.addEventListener('keydown', onKey, true);
    doc.body.appendChild(ov); modal = { ov: ov, doc: doc, onKey: onKey };
    title.focus(); title.select();
  }

  // ---------- toast ----------
  function toast(msg) {
    var t = document.querySelector('.fu-toast');
    if (!t) { t = document.createElement('div'); t.className = 'fu-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }

  // ---------- jump to the entry a task came from ----------
  function entryIdx(src, sig) {
    if (typeof src.i === 'number') return src.i;
    if (!sig) return -1;
    try {
      var arr = (((fuDays()[src.day] || {}).hours || {})[src.hk] || {})[src.sk || 'tasks'] || [];
      for (var j = 0; j < arr.length; j++) if (arr[j] != null && sigOf(src.day, src.hk, arr[j]) === sig) return j;
    } catch (e) {}
    return -1;
  }
  function jump(src, sig) {
    if (src && src.go && window.hubRules && window.hubRules.goto(src)) return;
    if (!src || !src.day) return;
    if (src.kind === 'deal') {
      window.hubShow('deals');
      try { $('fDeals').contentWindow.setDay(src.day); } catch (e) {}
      return;
    }
    window.hubShow('day');
    try {
      var w = $('fDay').contentWindow; w.setDay(src.day);
      setTimeout(function () {
        try {
          var d = w.document, b = d.querySelector('.hour-block[data-hk="' + src.hk + '"]'); if (!b) return;
          b.classList.add('open'); ensureCss(d, 'fuStyle', FU_CSS);
          var ix = entryIdx(src, sig), en = ix >= 0 ? b.querySelector('.section[data-section="' + (src.sk || 'tasks') + '"] .entries') : null, row = en && en.children[ix];
          var target = row || b; target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (row) { row.classList.add('fu-flash'); setTimeout(function () { row.classList.remove('fu-flash'); }, 2200); }
        } catch (e) {}
      }, 90);
    } catch (e) {}
  }

  // ---------- Tasks tab ----------
  var VIEW_CSS = '#tasksView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 40px;font-family:inherit}' +
    '#tasksView *{box-sizing:border-box}.tk-wrap{max-width:1100px;margin:0 auto}' +
    '.tk-top{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px;margin-bottom:14px}.tk-top>div:first-child{flex:1 1 200px}' +
    '.tk-h{font-weight:800;font-size:1.25rem}.tk-s{font-size:.78rem;color:var(--text2);margin-top:2px}' +
    '.tk-tools{display:flex;gap:8px;flex-wrap:wrap}' +
    '.tk-b{border:1px solid var(--border);background:transparent;color:var(--text2);padding:7px 14px;border-radius:999px;font:600 .78rem inherit;font-family:inherit;cursor:pointer}.tk-b:hover{color:var(--text);border-color:var(--accent)}' +
    '.tk-b.p{background:linear-gradient(120deg,var(--accent),rgba(var(--accent-rgb),.6));color:var(--on-t,#fff);border-color:transparent}.tk-b.p:hover{filter:brightness(1.1);color:#fff}.tk-b.d:hover{color:#f87171;border-color:#f87171}' +
    '.tk-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}' +
    '.tk-seg{display:inline-flex;border:1px solid var(--border);border-radius:999px;overflow:hidden}.tk-seg button{border:0;background:transparent;color:var(--text2);padding:7px 14px;font:600 .78rem inherit;font-family:inherit;cursor:pointer}.tk-seg button.on{background:rgba(var(--accent-rgb),.18);color:var(--accent)}' +
    '.tk-q{flex:1 1 180px;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:7px 14px;font:inherit;font-size:.8rem}.tk-q:focus{outline:0;border-color:var(--accent)}' +
    '.tk-g{font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--text2);margin:18px 2px 8px}.tk-g.od{color:#f87171}' +
    '.tk-card{display:flex;gap:12px;align-items:flex-start;background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:12px 14px;margin-bottom:8px}' +
    '.tk-card.done{opacity:.62}.tk-card.done .tk-title{text-decoration:line-through}' +
    '.tk-chk{flex:0 0 auto;width:24px;height:24px;border-radius:50%;border:2px solid var(--border);background:transparent;color:transparent;cursor:pointer;padding:0;font-size:.8rem;font-weight:800;line-height:1;margin-top:1px}.tk-chk:hover{border-color:var(--accent)}.tk-card.done .tk-chk{background:#22c55e;border-color:#22c55e;color:#fff}' +
    '.tk-main{flex:1;min-width:0}.tk-title{font-weight:700;font-size:.92rem;overflow-wrap:anywhere}.tk-notes{font-size:.8rem;color:var(--text2);margin-top:3px;overflow-wrap:anywhere;white-space:pre-wrap}' +
    '.tk-ctx{font-size:.72rem;color:var(--text2);opacity:.85;margin-top:5px;overflow-wrap:anywhere;border-left:2px solid var(--border);padding-left:8px}' +
    '.tk-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}.tk-chip{font-size:.68rem;font-weight:600;padding:2px 9px;border-radius:999px;border:1px solid var(--border);color:var(--text2)}' +
    '.tk-chip.od{color:#f87171;border-color:rgba(248,113,113,.4);background:rgba(248,113,113,.09)}.tk-chip.hi{color:#fbbf24;border-color:rgba(251,191,36,.4);background:rgba(251,191,36,.09)}.tk-chip.au{color:var(--accent);border-color:rgba(var(--accent-rgb),.4);background:rgba(var(--accent-rgb),.09)}.tk-chip.ok{color:#22c55e;border-color:rgba(34,197,94,.4);background:rgba(34,197,94,.09)}' +
    '.tk-act{display:flex;flex-direction:column;gap:5px;flex:0 0 auto}.tk-act .tk-b{padding:4px 11px;font-size:.7rem}' +
    '.tk-folders{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.tk-dot{width:9px;height:9px;border-radius:50%;background:var(--fc,var(--accent));display:inline-block}.tk-fm{opacity:.85;border-style:dashed!important}.tk-mv{font:inherit;font-size:.74rem;padding:6px 8px;border-radius:9px;background:var(--bar);color:var(--text);border:1px solid var(--border);max-width:130px}' +
    '.tk-fo{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--border);background:var(--bar);color:var(--text2);padding:9px 16px;border-radius:12px;font:600 .8rem inherit;font-family:inherit;cursor:pointer}.tk-fo:hover{color:var(--text);border-color:var(--accent)}.tk-fo.on{color:var(--accent);border-color:var(--accent);background:rgba(var(--accent-rgb),.12)}' +
    '.tk-n{font-family:ui-monospace,monospace;font-size:.7rem;background:rgba(var(--accent-rgb),.16);color:var(--accent);padding:1px 8px;border-radius:999px}' +
    '.tk-fi{display:flex;flex-wrap:wrap;align-items:center;gap:10px;justify-content:space-between;border:1px solid var(--border);background:var(--bar);border-radius:14px;padding:10px 14px;font-size:.78rem;color:var(--text2);margin-bottom:6px}.tk-fi span{flex:1 1 220px}' +
    '.tk-sh{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:transparent;border:0;border-bottom:1px solid var(--border);color:var(--text);padding:10px 2px;margin-top:12px;margin-bottom:8px;font:700 .82rem inherit;font-family:inherit;cursor:pointer}' +
    '.tk-car{display:inline-block;transition:transform .15s;color:var(--text2)}.tk-sh.on .tk-car{transform:rotate(90deg)}' +
    'a.tk-b{text-decoration:none;display:inline-block;text-align:center}' +
    '.fu-rems{position:fixed;top:60px;right:14px;z-index:2147483200;display:flex;flex-direction:column;gap:8px;width:min(340px,calc(100vw - 28px));font-family:inherit}' +
    '.fu-rem{background:var(--bar,#111);color:var(--text);border:1px solid var(--accent);border-radius:14px;padding:12px 14px;box-shadow:0 14px 40px rgba(0,0,0,.45)}' +
    '.fu-rem-t{font-weight:700;font-size:.9rem;overflow-wrap:anywhere}.fu-rem-s{font-size:.74rem;color:var(--text2);margin-top:3px;overflow-wrap:anywhere}' +
    '.fu-rem-a{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.fu-rem-a button{border:1px solid var(--border);background:transparent;color:var(--text2);padding:5px 11px;border-radius:999px;font:600 .72rem inherit;font-family:inherit;cursor:pointer}.fu-rem-a button:hover{color:var(--text);border-color:var(--accent)}.fu-rem-a button[data-r="open"]{background:linear-gradient(120deg,var(--accent),rgba(var(--accent-rgb),.6));color:var(--on-t,#fff);border-color:transparent}' +
    '.tk-empty{border:1px dashed var(--border);border-radius:14px;padding:26px 16px;text-align:center;color:var(--text2);font-size:.85rem}' +
    '.fu-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%) translateY(14px);z-index:2147483100;background:var(--bar,#111);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:9px 18px;font:600 .8rem system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;max-width:90vw;text-align:center}.fu-toast.show{opacity:1;transform:translateX(-50%)}' +
    '@media (max-width:560px){.tk-card{flex-wrap:wrap}.tk-act{flex-direction:row;width:100%;justify-content:flex-end}}';

  // ---------- Round 49: day navigation (same idea as the Day End day bar) ----------
  function shiftDay(k, n) { var d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)); d.setDate(d.getDate() + n); return keyOfDate(d); }
  function dayLbl(k) { var d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function renderDayBar() {
    var el = $('tkDays'); if (!el) return; var td = today(), cur = F.day, cnt = {};
    S.tasks.forEach(function (t) { if ((t.folder || '') !== F.folder || !t.due || t.done) return; cnt[t.due] = (cnt[t.due] || 0) + 1; });
    var base = cur || td, chips = [];
    for (var i = -2; i <= 6; i++) { var k = shiftDay(base, i); chips.push('<button type="button" class="tk-dc' + (k === cur ? ' on' : '') + (k === td ? ' now' : '') + '" data-a="tkday" data-day="' + k + '">' + (k === td ? 'Today' : esc(dayLbl(k))) + (cnt[k] ? '<i>' + cnt[k] + '</i>' : '') + '</button>'); }
    var h = '<div class="tk-dn"><button type="button" class="tk-dc' + (cur ? '' : ' on') + '" data-a="tkday" data-day="">All days</button><button type="button" class="tk-dx" data-a="tkdayp" aria-label="Previous day">‹</button><input type="date" class="tk-dp" data-tkpick="1" value="' + (cur || td) + '" aria-label="Pick a day"><button type="button" class="tk-dx" data-a="tkdayn" aria-label="Next day">›</button><button type="button" class="tk-dc" data-a="tkday" data-day="' + td + '">Today</button></div><div class="tk-dcs">' + chips.join('') + '</div>';
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }
  (function () {
    var st = document.createElement('style'); st.id = 'tkDay49';
    st.textContent = '.tk-days{margin:0 0 12px}.tk-dn{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.tk-dp{background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:6px 12px;font:inherit;font-size:.78rem;color-scheme:dark light}' +
      '.tk-dx{width:34px;height:34px;border-radius:50%;border:1px solid var(--border);background:transparent;color:var(--text2);cursor:pointer;font-size:1rem;line-height:1;padding:0;min-height:0}.tk-dx:hover{border-color:var(--accent);color:var(--text)}' +
      '.tk-dcs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}.tk-dcs::-webkit-scrollbar{display:none}' +
      '.tk-dc{flex:0 0 auto;border:1px solid var(--border);background:transparent;color:var(--text2);border-radius:999px;padding:6px 12px;font:600 .74rem inherit;font-family:inherit;cursor:pointer;white-space:nowrap;min-height:0}.tk-dc i{font-style:normal;margin-left:6px;font-weight:700;color:var(--accent)}.tk-dc:hover{color:var(--text);border-color:var(--accent)}.tk-dc.on{border-color:var(--accent);background:rgba(var(--accent-rgb),.2);color:var(--text)}.tk-dc.now:not(.on){border-style:dashed}' +
      '.tk-fsel2,.tk-fbtn{display:none}#tasksView .tk-chk{min-width:0;min-height:0;aspect-ratio:1/1;border-radius:50%;width:26px;height:26px;flex:0 0 26px}' +
      '@media (max-width:700px){.tk-folders .tk-fo:not(.tk-fm){display:none}.tk-fsel2{display:block;flex:1 1 100%;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:12px;padding:9px 12px;font:600 .82rem inherit;font-family:inherit;margin-bottom:6px}.tk-fbtn{display:inline-flex}.tk-fsel{display:none;flex:1 1 100%}.tk-fsel.open{display:flex;flex-direction:column;gap:8px;position:fixed;left:12px;right:12px;bottom:90px;z-index:9000;background:var(--bar);border:1px solid var(--border);border-radius:16px;padding:14px;box-shadow:0 18px 50px rgba(0,0,0,.6)}.tk-fsel select{width:100%;padding:10px 12px;border-radius:10px;min-height:42px}}';
    (document.head || document.documentElement).appendChild(st);
  })();
  function renderShell() {
    var v = $('tasksView'); if (!v) return;
    v.innerHTML = '<div class="tk-wrap"><div class="tk-top"><div><div class="tk-h">Tasks</div><div class="tk-s" id="tkSub"></div></div>' +
      '<div class="tk-tools"><button type="button" class="tk-b" data-a="selmode" id="tkSelBtn">Select</button><button type="button" class="tk-b" data-a="scan" title="Check entries with no deal stage for: paid, making bills, no issues">Scan entries</button><button type="button" class="tk-b p" data-a="new">+ New task</button></div></div>' +
      '<div class="tk-folders" id="tkFolders"></div><div class="tk-days" id="tkDays"></div>' +
      '<div class="tk-bar"><div class="tk-seg" id="tkSeg"><button type="button" data-f="open">Open</button><button type="button" data-f="done">Done</button><button type="button" data-f="all">All</button></div>' +
      '<span id="tkOrd"></span>' + '<input type="search" class="tk-q" id="tkQ" placeholder="Search tasks" data-st-off="1" autocomplete="off"><button type="button" class="tk-b tk-fbtn" data-a="tkfilters" id="tkFBtn">Filters</button><div class="tk-fsel" id="tkFSel">' +
      '<select data-tkf="fd" title="Due: any"><option value="">Due: any</option><option value="over">Overdue</option><option value="today">Due today</option><option value="soon">Due in the next 7 days</option><option value="later">Due later</option><option value="none">No due date</option></select>' +
      '<select data-tkf="fs" title="Source: any"><option value="">Source: any</option><option value="manual">Added by me</option><option value="rule">From an automation rule</option><option value="day">From Day End / deals</option></select>' +
      '<select data-tkf="fr" title="Reminder: any"><option value="">Reminder: any</option><option value="with">Has a reminder</option><option value="without">No reminder</option></select></div></div><div id="tkList"></div></div>';
    try { if (window.hubCalls) $('tkOrd').innerHTML = window.hubCalls.ORD.select('tasks', 'auto') + '<select class="hc-ord hc-bt" data-hc-bt aria-label="Filter by best time to call"><option value=""' + (F.bt ? '' : ' selected') + '>Any time</option><option value="now"' + (F.bt === 'now' ? ' selected' : '') + '>Answers now</option><option value="next"' + (F.bt === 'next' ? ' selected' : '') + '>Now or next hour</option><option value="dead"' + (F.bt === 'dead' ? ' selected' : '') + '>Numbers not answering</option><option value="nocontact"' + (F.bt === 'nocontact' ? ' selected' : '') + '>Not linked to a contact</option></select>'; } catch (e) {}
    $('tkQ').value = F.q; Array.prototype.forEach.call(v.querySelectorAll('[data-tkf]'), function (x) { x.value = F[x.getAttribute('data-tkf')] || ''; });
  }
  function taskHtml(t, smap) {
    var chips = [], src = t.src || {};
    if (t.done) chips.push('<span class="tk-chip ok">Done' + (t.doneAt ? ' · ' + esc(fmtKey(keyOfDate(new Date(t.doneAt)))) + (window.hubTime ? ', ' + esc(window.hubTime.t(t.doneAt)) : '') : '') + '</span>');
    else if (!(t.folder === FOLDER && !t.due) && (t.due || !t.folder)) chips.push('<span class="tk-chip' + (overdue(t) ? ' od' : '') + '">' + (overdue(t) ? 'Overdue · ' : 'Due · ') + esc(fmtDue(t.due)) + (t.due && t.time ? ' · ' + esc(fmtTime(t.time)) : '') + '</span>');
    if (t.repeat) chips.push('<span class="tk-chip au" title="When you complete it, the next one is created">↻ ' + ({ daily: 'every day', weekly: 'every week', monthly: 'every month' }[t.repeat] || 'repeats') + '</span>');   // Round 88
    if (typeof t.remind === 'number' && !t.done && t.due) chips.push('<span class="tk-chip au">🔔 ' + esc(remindLabel(t.remind)) + (t.reminded ? ' · sent' : '') + '</span>');
    if (t.folder && t.folder !== FOLDER) { chips.unshift('<span class="tk-chip">' + esc(folderName(t.folder)) + '</span>'); }
    if (t.rule) chips.push('<span class="tk-chip au">Rule · ' + esc(t.ruleName || 'rule') + (t.phrase ? ' · “' + esc(t.phrase) + '”' : '') + '</span>');
    if (t.folder === FOLDER) {
      chips.unshift('<span class="tk-chip od">' + esc(t.reason || FOLDER) + '</span>');
      chips.push('<span class="tk-chip">Last update · ' + esc(fmtKey(t.lastDay)) + ' · ' + esc(agoText(t.lastTs)) + '</span>');
      (t.nums || []).forEach(function (n) { chips.push('<span class="tk-chip">' + esc(n) + '</span>'); });
      if (t.resolved && !t.done) chips.push('<span class="tk-chip ok">Updated since</span>');
    }
    if (t.created && window.hubTime) chips.push('<span class="tk-chip" title="Exact time this task was created">Added · ' + esc(window.hubTime.dt(t.created)) + '</span>');
    if (t.priority === 'high') chips.push('<span class="tk-chip hi">High priority</span>'); else if (t.priority === 'low') chips.push('<span class="tk-chip">Low priority</span>');
    if (t.auto) chips.push('<span class="tk-chip au">Auto · ' + esc((t.match || []).join(', ')) + '</span>');
    if (src.day && !t.folder) chips.push('<span class="tk-chip">' + (src.kind === 'deal' ? 'Deal · ' : 'Day End · ') + esc(fmtKey(src.day)) + (src.hk ? ' · ' + esc(hourLabel(src.hk)) : '') + '</span>');
    if (t.auto && t.sig && !t.done) {
      var st = smap[t.sig];
      if (st === undefined) chips.push('<span class="tk-chip">Entry removed</span>'); else if (st) chips.push('<span class="tk-chip ok">Stage set: ' + esc(st) + '</span>');
    }
    try { if (window.hubCalls && !t.done) { var hd = window.hubCalls.dealForTask(t); if (hd) chips.push(window.hubCalls.pill(hd)); } } catch (e) {}
    var ctx = [src.deal, src.number].filter(Boolean).join(' · ');
    var del = armed === t.id ? 'Sure?' : (t.folder ? 'Remove' : 'Delete'), tel = t.folder && (t.nums || [])[0] && !/^(?:https?:\/\/|www\.)/i.test(String(t.nums[0]).trim()) ? String(t.nums[0]).replace(/[^\d+]/g, '') : '';   // Round 86: a HubSpot link is not a phone number
    return '<div class="tk-card' + (t.done ? ' done' : '') + (selMode && SEL[t.id] ? ' bk-picked' : '') + '" data-id="' + esc(t.id) + '">' + (selMode ? '<input type="checkbox" class="tk-sel" data-a="sel" aria-label="Select task"' + (SEL[t.id] ? ' checked' : '') + '>' : '') + '<button type="button" class="tk-chk" data-a="toggle" aria-label="' + (t.done ? 'Mark as not done' : 'Mark as done') + '">✓</button>' +
      '<div class="tk-main"><div class="tk-title">' + esc(t.title) + '</div>' + (t.notes ? '<div class="tk-notes">' + esc(t.notes) + '</div>' : '') +
      (src.label || ctx ? '<div class="tk-ctx">' + esc(src.label || ctx) + '</div>' : '') +
      '<div class="tk-chips">' + chips.join('') + '</div></div>' +
      '<div class="tk-act">' + (tel ? '<a class="tk-b" href="tel:' + esc(tel) + '">Call</a>' : '') + (src.day ? '<button type="button" class="tk-b" data-a="goto">Go to entry</button>' : '') + '<button type="button" class="tk-b" data-a="edit">Edit</button>' + (t.folder !== FOLDER && customFolders().length ? '<select class="tk-mv" data-a="mvf" aria-label="Move to folder"><option value="">Move to…</option>' + (t.folder ? '<option value="__all">All tasks</option>' : '') + customFolders().filter(function (f) { return f.id !== t.folder; }).map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.name) + '</option>'; }).join('') + '</select>' : '') + '<button type="button" class="tk-b d" data-a="del">' + del + '</button></div></div>';
  }
  function visIds() { var b = $('tkList'); return b ? Array.prototype.map.call(b.querySelectorAll('.tk-card'), function (c) { return c.getAttribute('data-id'); }) : []; }
  function bulkBar() {
    if (!selMode) return ''; var n = Object.keys(SEL).length, fl = customFolders();
    return '<div id="tkBulk"><b>' + n + ' selected</b><button type="button" data-a="bk" data-b="done">Complete</button><button type="button" data-a="bk" data-b="reopen">Reopen</button><button type="button" data-a="bk" data-b="due">Set due date</button><button type="button" data-a="bk" data-b="pri">Priority</button>' + (fl.length ? '<button type="button" data-a="bk" data-b="move">Move to folder</button>' : '') + '<button type="button" data-a="bk" data-b="clone">Create follow-up tasks</button><button type="button" data-a="bk" data-b="del">Delete</button><button type="button" data-a="bk" data-b="all">Select all shown</button><button type="button" data-a="bk" data-b="clear">Clear</button></div>';
  }
  function bulkAct(b) {
    var ids = Object.keys(SEL), L = S.tasks.filter(function (t) { return SEL[t.id]; });
    if (b === 'all') { visIds().forEach(function (i) { SEL[i] = 1; }); return renderList(); }
    if (b === 'clear') { SEL = {}; return renderList(); }
    if (!L.length) return toast('Select tasks first');
    var BK = window.hubBulk; try { if (BK && BK.guard && b !== 'del') BK.guard('Bulk tasks: ' + b); } catch (e) {}
    if (b === 'done') { L.forEach(function (t) { if (!t.done) { t.done = true; t.doneAt = Date.now(); repeatNext(t); } }); save(); renderAll(); return toast(L.length + ' completed'); }
    if (b === 'reopen') { L.forEach(function (t) { t.done = false; delete t.doneAt; }); save(); renderAll(); return toast(L.length + ' reopened'); }
    if (b === 'due') return BK.form('Set due date for ' + L.length + ' task(s)', [{ k: 'due', label: 'Due date', type: 'date', value: today() }], function (v) { L.forEach(function (t) { t.due = v.due; t.edited = true; }); save(); renderAll(); toast('Due date set for ' + L.length); }, 'Apply');
    if (b === 'pri') return BK.form('Priority for ' + L.length + ' task(s)', [{ k: 'p', label: 'Priority', type: 'select', opts: [['high', 'High'], ['normal', 'Normal'], ['low', 'Low']], value: 'normal' }], function (v) { L.forEach(function (t) { t.priority = v.p; t.edited = true; }); save(); renderAll(); toast('Priority updated'); }, 'Apply');
    if (b === 'move') return BK.form('Move ' + L.length + ' task(s)', [{ k: 'f', label: 'Folder', type: 'select', opts: [['__all', 'All tasks']].concat(customFolders().map(function (f) { return [f.id, f.name]; })), value: '__all' }], function (v) { L.forEach(function (t) { t.folder = v.f === '__all' ? '' : v.f; t.edited = true; }); save(); renderAll(); toast('Moved ' + L.length); }, 'Move');
    if (b === 'clone') return BK.form('Follow-up task for each of ' + L.length, [{ k: 'title', label: 'Task title', value: 'Follow up' }, { k: 'due', label: 'Due date', type: 'date', value: today() }], function (v) { L.forEach(function (t) { S.tasks.push({ id: uid(), title: v.title || 'Follow up', notes: 'Follow-up of: ' + t.title, due: v.due, time: '', remind: null, priority: t.priority || 'normal', done: false, created: Date.now(), auto: false, src: t.src, folder: t.folder }); }); save(); renderAll(); toast(L.length + ' follow-up task(s) created'); }, 'Create');
    if (b === 'del') { if (armed !== '__bulk') { armed = '__bulk'; clearTimeout(armT); armT = setTimeout(function () { armed = null; }, 3500); return toast('Press Delete again to remove ' + L.length + ' task(s)'); } armed = null; try { BK.guard('Bulk delete tasks'); } catch (e) {} L.forEach(function (t) { if (t.nrSig) S.seen[t.nrSig] = 1; try { window.hubTools.trash('task', JSON.parse(JSON.stringify(t)), 'Tasks'); } catch (e) {} }); S.tasks = S.tasks.filter(function (t) { return !SEL[t.id]; }); SEL = {}; save(); renderAll(); return toast(L.length + ' deleted'); }
  }
  function renderList() {
    var box = $('tkList'); if (!box) return;
    if (F.md && !F.folder && window.hubMsgAuto) { box.innerHTML = window.hubMsgAuto.listHtml(F.md); return; }   // Round 45: Messages by day
    var q = F.q.trim().toLowerCase(), smap = {}, hasAuto = S.tasks.some(function (t) { return t.auto && !t.done; });
    if (hasAuto) { try { smap = stageMap(); } catch (e) { smap = {}; } }
    var list = S.tasks.filter(function (t) {
      if (mfOn()) { if (!mfPass(t)) return false; } else if ((t.folder || '') !== F.folder) return false;
      if (F.day) { var td0 = today(); if (!(t.due === F.day || (F.day === td0 && !t.done && t.due && t.due < td0))) return false; }   // Round 49: one day (today also lists what is overdue)
      if (!mfOn()) { if (F.f === 'open' && t.done) return false; if (F.f === 'done' && !t.done) return false; }
      if (F.fd) { var td = today(), wk = keyOfDate(new Date(Date.now() + 7 * 864e5)); if (F.fd === 'none' ? !!t.due : !t.due) return false; if (F.fd === 'over' && !(t.due < td)) return false; if (F.fd === 'today' && t.due !== td) return false; if (F.fd === 'soon' && !(t.due > td && t.due <= wk)) return false; if (F.fd === 'later' && !(t.due > wk)) return false; }
      if (F.fs) { var sr = t.src || {}, isRule = !!(t.rule || t.auto), isDay = !isRule && !!(sr.deal || sr.number || sr.label); if (F.fs === 'rule' ? !isRule : F.fs === 'day' ? !isDay : (isRule || isDay)) return false; }
      if (F.fr && ((F.fr === 'with') !== (typeof t.remind === 'number'))) return false;
      if (F.bt && window.hubCalls) { var bd = null; try { bd = window.hubCalls.dealForTask(t); } catch (e) {} var bf = -1, bdead = false; try { if (bd) { var bp = window.hubCalls.profile(bd.key); bf = window.hubCalls.fit(bp); bdead = !!window.hubCalls.dead(bp); } } catch (e) {} if (F.bt === 'now' ? bf !== 2 : F.bt === 'next' ? bf < 1 : F.bt === 'dead' ? !bdead : F.bt === 'nocontact' ? !!bd : false) return false; }
      if (!q) return true;
      var s = t.src || {}; return [t.title, t.notes, s.deal, s.number, s.label, t.stage, t.reason, (t.nums || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    function byDue(a, b) { var x = (a.due || '9999') + ' ' + (a.due && a.time ? a.time : '99:99'), y = (b.due || '9999') + ' ' + (b.due && b.time ? b.time : '99:99'); return x < y ? -1 : x > y ? 1 : (a.created - b.created); }
    var html = '';
    if (mfOn()) { box.innerHTML = bulkBar() + (list.sort(byDue).map(function (t) { return taskHtml(t, smap); }).join('') || '<div class="tk-empty">No tasks match these WhatsApp / Email buttons.</div>'); return; }
    if (F.folder) { box.innerHTML = bulkBar() + (F.folder === FOLDER ? folderHtml(list) : customFolderHtml(list)); return; }
    if (F.f === 'open') {
      var t0 = today(), HC = window.hubCalls, om = HC ? HC.ORD.mode('tasks', 'auto') : { m: '' }, cmpT = byDue, ctxT = function (t) { try { return HC.dealForTask(t); } catch (e) { return null; } };
      if (HC && om.m) {
        var cm = HC.ORD.compare(om.m === 'slot' ? 'auto' : om.m, om.d);
        cmpT = function (a, b) { var da = ctxT(a), db = ctxT(b); if (!da && !db) return byDue(a, b); if (!da) return 1; if (!db) return -1; return cm(da, db) || byDue(a, b); };
      }
      var due0 = function (t) { return !t.due || t.due <= t0; }, pulled = {};
      if (HC && (om.m === 'auto' || om.m === 'slot')) {
        var live = list.filter(function (t) { var d = ctxT(t); return d && due0(t) && !HC.dead(HC.profile(d.key)); });
        if (om.m === 'auto') {
          [[2, 'Answers now · best time to call'], [1, 'Best in the next hour']].forEach(function (g) {
            var L = live.filter(function (t) { return !pulled[t.id] && HC.fit(HC.profile(ctxT(t).key)) === g[0]; }); if (!L.length) return; L.forEach(function (t) { pulled[t.id] = 1; });
            html += '<div class="tk-g hc-g">' + g[1] + ' · ' + L.length + '</div>' + L.sort(cmpT).map(function (t) { return taskHtml(t, smap); }).join('');
          });
        } else {
          var hn = new Date().getHours(), by = {};
          live.forEach(function (t) { var b = HC.best(HC.profile(ctxT(t).key)); var k = b ? b.h : -1; (by[k] = by[k] || []).push(t); });
          Object.keys(by).map(Number).sort(function (a, b) { if (a < 0) return 1; if (b < 0) return -1; return ((a - hn + 24) % 24) - ((b - hn + 24) % 24); }).forEach(function (k) { by[k].forEach(function (t) { pulled[t.id] = 1; }); html += '<div class="tk-g hc-g">' + (k < 0 ? 'No best hour yet' : HC.slotLabel(k) + (k === hn ? ' · now' : '')) + ' · ' + by[k].length + '</div>' + by[k].sort(cmpT).map(function (t) { return taskHtml(t, smap); }).join(''); });
        }
      }
      var rest = list.filter(function (t) { return !pulled[t.id]; });
      var groups = [['Overdue', 'od', rest.filter(function (t) { return t.due && t.due < t0; })], ['Today', '', rest.filter(function (t) { return t.due === t0; })],
        ['Upcoming', '', rest.filter(function (t) { return t.due && t.due > t0; })], ['No date', '', rest.filter(function (t) { return !t.due; })]];
      groups.forEach(function (g) { if (!g[2].length) return; html += '<div class="tk-g ' + g[1] + '">' + g[0] + ' · ' + g[2].length + '</div>' + g[2].sort(cmpT).map(function (t) { return taskHtml(t, smap); }).join(''); });
    } else if (F.f === 'done') {
      html = list.sort(function (a, b) { return (b.doneAt || 0) - (a.doneAt || 0); }).map(function (t) { return taskHtml(t, smap); }).join('');
    } else {
      html = list.filter(function (t) { return !t.done; }).sort(byDue).concat(list.filter(function (t) { return t.done; }).sort(function (a, b) { return (b.doneAt || 0) - (a.doneAt || 0); })).map(function (t) { return taskHtml(t, smap); }).join('');
    }
    box.innerHTML = bulkBar() + (html || '<div class="tk-empty">' + (q ? 'No tasks match your search.' : F.f === 'done' ? 'No completed tasks yet.' : 'No tasks here. Use “+ New task”, or add a follow-up from any entry or deal.') + '</div>');
  }
  function counts() { var o = 0, od = 0, d = 0; S.tasks.forEach(function (t) { if (t.folder) return; if (t.done) d++; else { o++; if (overdue(t)) od++; } }); return { open: o, over: od, done: d }; }
  function renderAll() {
    var c = counts(), b = $('taskBadge'); if (b) b.textContent = String(c.open);
    var sub = $('tkSub'); if (sub) { var fc = folderCounts(); sub.textContent = F.folder ? FOLDER + ' · ' + fc.open + ' open · ' + fc.done + ' done' : c.open + ' open' + (c.over ? ' · ' + c.over + ' overdue' : '') + ' · ' + c.done + ' done'; }
    var seg = $('tkSeg'); if (seg) Array.prototype.forEach.call(seg.children, function (x) { x.classList.toggle('on', x.dataset.f === F.f); });
    renderFolders();
    renderDayBar();
    renderList();
    try { if (window.hubMsgAuto) window.hubMsgAuto.bar(); } catch (e) {}
  }
  function onViewClick(e) {
    var b = e.target.closest && e.target.closest('[data-a],[data-f]'); if (!b) return;
    if (b.dataset.f) { F.f = b.dataset.f; renderAll(); return; }
    var a = b.dataset.a, card = b.closest('.tk-card'), t = card ? S.tasks.filter(function (x) { return x.id === card.dataset.id; })[0] : null;
    if (a === 'new') { if (F.folder) { F.folder = ''; renderAll(); } return openModal(document, { ctx: { kind: 'manual' } }); }
    if (a === 'scan') return void scanNow(false);
    if (a === 'fmanage') return void (window.hubAuto && window.hubAuto.folders());
    if (a === 'automations') return void (window.hubAuto && window.hubAuto.open());
    if (a === 'newin') { var nf = F.folder; return openModal(document, { ctx: { kind: 'manual', folder: nf } }); }
    if (a === 'tkdd') { TKDD = !TKDD; renderFolders(); return; }
    if (a === 'tkmf') { var mk = b.getAttribute('data-k'); MF[mk] = MF[mk] === '' ? 'g' : MF[mk] === 'g' ? 'r' : ''; try { localStorage.setItem('hub_tk_mf', JSON.stringify(MF)); } catch (e) {} renderAll(); return; }
    if (a === 'fopen') { F.folder = b.dataset.fo || ''; TKDD = false; renderAll(); return; }
    if (a === 'nrscan') return void syncNoResp(false);
    if (a === 'stoggle') { F.collapsed[b.dataset.s] = b.classList.contains('on'); renderList(); return; }
    if (a === 'selmode') { selMode = !selMode; if (!selMode) SEL = {}; var sb = $('tkSelBtn'); if (sb) { sb.textContent = selMode ? 'Done selecting' : 'Select'; sb.classList.toggle('on', selMode); } return renderList(); }
    if (a === 'bk') return bulkAct(b.dataset.b);
    if (a === 'sel' && card) { if (b.checked) SEL[card.dataset.id] = 1; else delete SEL[card.dataset.id]; card.classList.toggle('bk-picked', b.checked); var bb = $('tkBulk'); if (bb) bb.querySelector('b').textContent = Object.keys(SEL).length + ' selected'; return; }
    if (!t) return;
    if (a === 'toggle') { t.done = !t.done; if (t.done) { t.doneAt = Date.now(); repeatNext(t); } else delete t.doneAt; save(); renderAll(); }
    else if (a === 'edit') openModal(document, { task: t });
    else if (a === 'goto') jump(t.src, t.sig);
    else if (a === 'del') {
      if (armed === t.id) { clearTimeout(armT); armed = null; if (t.nrSig) S.seen[t.nrSig] = 1; try { window.hubTools.trash('task', JSON.parse(JSON.stringify(t)), 'Tasks'); } catch (e) {} S.tasks = S.tasks.filter(function (x) { return x.id !== t.id; }); save(); renderAll(); }   // Round 88: deleted tasks go to the Trash (30 days) so they can be restored
      else { armed = t.id; clearTimeout(armT); armT = setTimeout(function () { armed = null; renderList(); }, 3500); renderList(); }
    }
  }

  // ---------- public hooks (used by the Day End Report, Deals Tracker and breakdown pop-ups) ----------
  window.hubFollowUp = function (ctx, doc) { openModal(doc || document, { ctx: ctx || {} }); };
  // Round 36: lets other modules (swipe, snooze, focus mode) change one task and refresh the list
  window.hubTasksPatch = function (id, p) { var t = null; S.tasks.forEach(function (x) { if (x.id === id) t = x; }); if (!t) return false; Object.keys(p || {}).forEach(function (k) { t[k] = p[k]; }); if (p && p.done === true && !t.doneAt) t.doneAt = Date.now(); save(); try { renderAll(); } catch (e) {} return true; };
  window.hubTasksFilter = function (k, v) { F[k] = v; try { renderAll(); } catch (e) {} };
  window.__tkF = function () { return F; };
  window.hubTasksRemove = function (ids) { var m = {}; (ids || []).forEach(function (i) { m[i] = 1; }); var n = S.tasks.length; S.tasks = S.tasks.filter(function (t) { return !m[t.id]; }); if (S.tasks.length !== n) { save(); try { renderAll(); } catch (e) {} } return n - S.tasks.length; };
  window.hubTasksOpenList = function (all) { return S.tasks.filter(function (t) { return all || !t.done; }).map(function (t) { return Object.assign({}, t); }); };
  window.hubTasks = { scan: function () { return scanNow(false); }, open: function () { return counts().open; },
    all: function () { return S.tasks; }, save: save, render: function () { try { renderAll(); } catch (e) {} }, uid: uid, filters: F, repeatNext: repeatNext, today: today, keyOf: keyOfDate };   // Round 136: read / write access for the Tasks round (added, nothing changed)

  function init() {
    ['fuHubStyle', 'fuStyle', 'snStyle'].forEach(function (id) { var o = document.getElementById(id); if (o) o.remove(); });
    ensureCss(document, 'fuHubStyle', VIEW_CSS);
    ensureCss(document, 'fuStyle', FU_CSS);
    Array.prototype.forEach.call(document.querySelectorAll('.fu-ov,.fu-toast'), function (n) { n.remove(); });
    var v = $('tasksView'); if (!v) return;
    v.style.display = 'none'; renderShell();
    v.addEventListener('click', onViewClick);
    v.addEventListener('change', function (e) { var sel = e.target.closest && e.target.closest('select[data-a="mvf"]'); if (!sel) return; var card = sel.closest('.tk-card'), t = card && S.tasks.filter(function (x) { return x.id === card.dataset.id; })[0]; if (!t || !sel.value) return; t.folder = sel.value === '__all' ? '' : sel.value; t.edited = true; save(); renderAll(); toast('Moved to ' + (t.folder ? folderName(t.folder) : 'All tasks')); });
    window.hubTasksRefresh = renderAll;
    // Round 35: the order follows the time of day – re-sort when the order menu changes, a call is logged, and every minute while Tasks is open
    document.addEventListener('hubsort', function (e) { if (e.detail && e.detail.sec === 'tasks') renderAll(); });
    document.addEventListener('hubcalls', function () { var v = $('tasksView'); if (v && v.offsetParent) renderAll(); });
    var lastMin = -1; setInterval(function () { var v = $('tasksView'); if (!v || !v.offsetParent) return; var a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && v.contains(a)) return; if (document.querySelector('.tk-modal, .tp-ov, .hc-menu')) return; var m = Math.floor(Date.now() / 60000); if (m === lastMin) return; lastMin = m; try { window.hubCalls.bust(); } catch (e) {} renderAll(); }, 20000);
    window.hubTasksFolderGone = function (id, mode) { S.tasks = mode === 'delete' ? S.tasks.filter(function (t) { return t.folder !== id; }) : S.tasks.map(function (t) { if (t.folder === id) t.folder = ''; return t; }); if (F.folder === id) F.folder = ''; save(); renderAll(); };
    v.addEventListener('change', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-tkf'); if (k) { F[k] = e.target.value; renderList(); } });
    document.addEventListener('click', function (e) { if (TKDD && !(e.target.closest && e.target.closest('.tkdd'))) { TKDD = false; try { renderFolders(); } catch (x) {} } }, true);
    v.addEventListener('change', function (e) { var t = e.target; if (t.getAttribute && t.getAttribute('data-tkfolder')) { F.folder = t.value; F.md = ''; renderAll(); } else if (t.getAttribute && t.getAttribute('data-tkpick')) { F.day = t.value || ''; renderAll(); } });
    v.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'tkday') { F.day = b.getAttribute('data-day') || ''; renderAll(); }
      else if (a === 'tkdayp') { F.day = shiftDay(F.day || today(), -1); renderAll(); }
      else if (a === 'tkdayn') { F.day = shiftDay(F.day || today(), 1); renderAll(); }
      else if (a === 'tkfilters') { var fs = $('tkFSel'); if (fs) fs.classList.toggle('open'); }
    });
    v.addEventListener('input', function (e) { if (e.target.id === 'tkQ') { F.q = e.target.value; renderList(); } });
    var prevShow = window.hubShow;
    window.hubShow = function (w) {
      closeModal();
      if (w === 'tasks') {
        try { syncNow(current); } catch (e) {}
        $('fDay').style.display = 'none'; $('fDeals').style.display = 'none';
        var cv = $('crmView'); if (cv) cv.style.display = 'none';
        v.style.display = 'block'; current = 'tasks';
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'tasks'); });
        try { scanNow(true); } catch (e) {}
        try { syncNoResp(true); } catch (e) {}
        renderAll(); return;
      }
      v.style.display = 'none';
      return prevShow.apply(this, arguments);
    };
    // narrow screens: the tab bar scrolls sideways, so keep the active tab in view
    var showInner = window.hubShow;
    window.hubShow = function () {
      var r = showInner.apply(this, arguments);
      try {
        var bar = $('bar'), a = bar && bar.querySelector('.tab.active');
        if (bar && a && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: Math.max(0, a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2), behavior: 'smooth' });
      } catch (e) {}
      return r;
    };
    // automatic scan: whenever the Day End data changes (and once at start)
    var lastRaw = null;
    function tick() {
      try {
        var raw = storageOK ? (lsGet(DAYS_KEY) || '') : null;
        if (storageOK && raw === lastRaw) return;
        lastRaw = raw; scanNow(true); syncNoResp(true);
      } catch (e) {}
    }
    window.addEventListener('storage', function (e) {
      if (e.key === DAYS_KEY) setTimeout(tick, 60);
      else if (e.key === KEY) { S = loadStore(); renderAll(); }
    });
    setTimeout(tick, 400); setInterval(tick, 2500);
    var lastSyncDay = today();
    setInterval(function () { if (lastSyncDay !== today()) { lastSyncDay = today(); try { syncNoResp(true); } catch (e) {} } }, 60000);
    setTimeout(checkReminders, 900); setInterval(checkReminders, 15000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) checkReminders(); });
    setInterval(function () { var c = counts(), b = $('taskBadge'); if (b && b.textContent !== String(c.open)) b.textContent = String(c.open); }, 3000);
    renderAll();
    // scroll shortcut for the Customers and Tasks views (the two apps get their own copy inside their frames)
    try {
      installScrollNav(window, document, function () {
        var el = current === 'tasks' ? $('tasksView') : current === 'crm' ? $('crmView') : current === 'lost' ? $('lostView') : current === 'tickets' ? $('ticketsView') : current === 'dealboard' ? $('dealsView') : current === 'dashboard' ? $('dashView') : null;
        return el && el.style.display !== 'none' ? el : null;
      });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
