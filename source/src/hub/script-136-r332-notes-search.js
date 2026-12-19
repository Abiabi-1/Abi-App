// ===== R332: "Notes" filter in the Search panel - searches only what is written in notes, exact text (no fuzzy, no digits trick) =====
(function () {
  'use strict';
  var L = window.hubLib, esc = L.esc, KEY = 'hub_r332_notes', MAXR = 1000;
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function on() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function toggle() { var n = !on(); try { localStorage.setItem(KEY, n ? '1' : '0'); } catch (e) {} return n; }
  var SKIP = { number: 1, link: 1, url: 1, id: 1, tid: 1, stage: 1, plan: 1, price: 1, billing: 1, mvr: 1, regs: 1, email: 1, phone: 1, at: 1, ts: 1, day: 1, hk: 1, kind: 1, color: 1, deal: 1, name: 1, sender: 1, tlink: 1, aw: 1, wa: 1, em: 1, tk: 1, tt: 1 };
  var SEC = { tasks: 'Task', calls: 'Call', whatsapp: 'WhatsApp', tickets: 'Ticket' };
  function txt(v) { return typeof v === 'string' ? v : ''; }
  function isUrl(s) { return /^\s*(https?:\/\/|www\.)\S+\s*$/i.test(s); }
  function strings(e) {   // every piece of free text of one Day End entry
    if (typeof e === 'string') return [e];
    if (!e || typeof e !== 'object') return [];
    var out = [];
    Object.keys(e).forEach(function (k) {
      var v = e[k];
      if (k === 'f' && v && typeof v === 'object') { Object.keys(v).forEach(function (x) { if (txt(v[x]).trim()) out.push(v[x]); }); return; }
      if (SKIP[k] || typeof v !== 'string' || !v.trim() || isUrl(v)) return;
      out.push(v);
    });
    return out;
  }
  function build() {
    var rows = [], seen = {};
    function add(o) {
      var t = String(o.text || ''); if (!t.trim()) return;
      var k = (o.day || '') + '|' + String(o.title || '').toLowerCase() + '|' + t.trim(); if (seen[k]) return; seen[k] = 1;
      o.text = t; rows.push(o);
    }
    try {   // Day End: every section of every hour, also entries without a stage
      var days = window.readDays ? window.readDays() : {};
      Object.keys(days).forEach(function (dk) {
        var hs = (days[dk] && days[dk].hours) || {};
        Object.keys(hs).forEach(function (hk) {
          var h = hs[hk] || {};
          Object.keys(h).forEach(function (sk) {
            if (!Array.isArray(h[sk])) return;
            h[sk].forEach(function (e) {
              var deal = e && typeof e === 'object' ? txt(e.deal) : '';
              strings(e).forEach(function (s) { add({ sec: 'Day End notes', day: dk, title: deal || '(no deal name)', sub: dk + ' · ' + hk + ' · ' + (SEC[sk] || sk), text: s, go: function () { window.hubShow('day'); } }); });
            });
          });
        });
      });
    } catch (e) {}
    try {   // notes written on a deal
      var D = jg('deals_v1', {}) || {}, nm = {};
      try { window.hubDeals.deals().list.forEach(function (d) { nm[d.key] = d.name || d.numbers[0] || '(no name)'; if (d.meta && Array.isArray(d.meta.__notes)) d.meta.__notes.forEach(function (n) { add({ sec: 'Deal notes', title: nm[d.key], sub: 'Deal', text: txt(n && n.text) || txt(n), go: function () { window.hubShow('dealboard'); } }); }); }); } catch (e) {}
      Object.keys(D.notes || {}).forEach(function (key) { (D.notes[key] || []).forEach(function (n) { add({ sec: 'Deal notes', title: nm[key] || '(deal)', sub: 'Deal', text: txt(n && n.text) || txt(n), go: function () { window.hubShow('dealboard'); } }); }); });
      (D.manual || []).forEach(function (m) { add({ sec: 'Deal notes', title: m.name || '(no name)', sub: 'Deal', text: txt(m.notes), go: function () { window.hubShow('dealboard'); } }); });
    } catch (e) {}
    try { ((jg('tickets_v1', {}) || {}).tickets || []).forEach(function (t) { var ti = '#' + t.no + ' ' + (t.subject || ''); add({ sec: 'Ticket notes', title: ti, sub: 'Ticket description', text: txt(t.desc), go: function () { window.hubShow('tickets'); } }); (t.notes || []).forEach(function (n) { add({ sec: 'Ticket notes', title: ti, sub: 'Ticket note', text: txt(n && n.text), go: function () { window.hubShow('tickets'); } }); }); }); } catch (e) {}
    try { ((jg('followTasks_v1', {}) || {}).tasks || []).forEach(function (t) { add({ sec: 'Task notes', title: t.title || '(task)', sub: t.due || 'Task', text: txt(t.notes), go: function () { window.hubShow('tasks'); } }); }); } catch (e) {}
    try { window.hubLost.entries().list.forEach(function (e) { add({ sec: 'Lost deal notes', day: e.day, title: e.deal || '(no name)', sub: 'Lost deal' + (e.day ? ' · ' + e.day : ''), text: txt(e.notes), go: function () { window.hubShow('lost'); } }); add({ sec: 'Lost deal notes', day: e.day, title: e.deal || '(no name)', sub: 'Lost reason' + (e.day ? ' · ' + e.day : ''), text: txt(e.reason), go: function () { window.hubShow('lost'); } }); }); } catch (e) {}
    rows.sort(function (a, b) { return (b.day || '').localeCompare(a.day || ''); });
    return rows;
  }
  function rx(q) {   // literal phrase: case-insensitive, any run of spaces = one space, curly and straight quotes alike
    var s = String(q).trim().replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&').replace(/\s+/g, '\\s+').replace(/['\u2018\u2019]/g, "['\u2018\u2019]").replace(/["\u201c\u201d]/g, '["\u201c\u201d]');
    return new RegExp(s, 'ig');
  }
  function snip(t, m) {
    var i = m.index, a = Math.max(0, i - 70), b = Math.min(t.length, i + m[0].length + 90), re = rx(m[0]), s = t.slice(a, b), out = '', last = 0, x;
    while ((x = re.exec(s))) { out += esc(s.slice(last, x.index)) + '<mark>' + esc(x[0]) + '</mark>'; last = x.index + x[0].length; if (!x[0].length) break; }
    return (a ? '… ' : '') + out + esc(s.slice(last)) + (b < t.length ? ' …' : '');
  }
  function search(raw) {
    var q = String(raw || '').trim();
    if (q.length < 2) return { rows: [], html: '<div class="tc-note">Notes only – type at least 2 letters. Matches the exact words you type, anywhere inside a note.</div>' };
    var all = build(), re = rx(q), hit = [];
    all.forEach(function (r) { re.lastIndex = 0; var m = re.exec(r.text); if (m) { r.m = m; hit.push(r); } });
    var shown = hit.slice(0, MAXR), by = {};
    shown.forEach(function (r) { (by[r.sec] = by[r.sec] || []).push(r); });
    var head = '<div class="tc-note r332-n"><b>' + hit.length + '</b> note' + (hit.length === 1 ? '' : 's') + ' contain “' + esc(q) + '” (searched ' + all.length + ' notes)' + (hit.length > MAXR ? ' – showing the newest ' + MAXR : '') + '</div>';
    if (!hit.length) return { rows: [], html: head };
    var html = head + '<div class="gs-chips">' + Object.keys(by).map(function (k) { return '<button type="button" data-gj="' + esc(k) + '">' + esc(k) + ' ' + by[k].length + '</button>'; }).join('') + '</div>' +
      Object.keys(by).map(function (k) { return '<div class="tc-note gs-g" data-g="' + esc(k) + '" style="margin-top:8px"><b>' + esc(k) + '</b> (' + by[k].length + ')</div>' + by[k].map(function (r) { return '<div class="dl-li gs-r r332-r" data-i="' + shown.indexOf(r) + '" style="cursor:pointer"><b>' + esc(r.title) + '</b><i>' + esc(r.sub) + '</i><div class="r332-s">' + snip(r.text, r.m) + '</div></div>'; }).join(''); }).join('');
    return { rows: shown, html: html };
  }
  function bar() { var n = on(); return '<div class="tc-seg r332-bar"><button type="button" data-r332="1" class="' + (n ? 'on' : '') + '" aria-pressed="' + n + '">Notes only</button></div>'; }
  window.hubR332 = { on: on, toggle: toggle, search: search, bar: bar, build: build };
  if (!document.getElementById('r332css')) { var st = document.createElement('style'); st.id = 'r332css'; st.textContent = '.r332-bar{margin:8px 0 0;display:inline-flex}.r332-s{margin-top:4px;font-size:.88em;opacity:.85;white-space:normal;word-break:break-word}.r332-r mark{background:transparent;color:inherit;font-weight:700;text-shadow:0 0 10px currentColor;text-decoration:underline}.r332-n{margin-top:8px}'; document.head.appendChild(st); }
})();
