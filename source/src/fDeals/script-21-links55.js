// Round 55: HubSpot link helper – removes "?taskId=…" (everything from taskid to the end of the link), cleans typing / paste / saved data, and gives one way to recognise the same deal. Same script in the hub and both frames.
(function () {
  'use strict';
  if (window.hubLink) return;
  var W = window, LS = null; try { LS = W.localStorage; } catch (e) {}
  var TASK = /[?&]task[_-]?id\b[^\s"'<>\\]*/gi, QUICK = /task[_-]?id/i;
  function clean(s) { if (s == null) return s; s = String(s); return QUICK.test(s) ? s.replace(TASK, '') : s; }
  function isLink(s) { return /^(?:https?:\/\/|www\.)\S+$/i.test(String(s || '').trim()); }
  // comparable identity of a link: the HubSpot record id when there is one, otherwise the cleaned text without protocol / www / trailing slash / # part
  function key(s) {
    s = clean(String(s || '').trim()); if (!s) return '';
    var p = s.replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '').replace(/#.*$/, '').toLowerCase(), path = p.replace(/\?.*$/, '').replace(/\/+$/, '');
    var m = null, rx = /\/(?:deals?|tickets?|contacts?|companies|company|record\/0-\d+|objects\/0-\d+)\/(\d{4,})(?=\/|$)/g, x;   // the LAST id in the path (the first one is the portal id)
    while ((x = rx.exec(path))) m = x; if (!m) m = path.match(/\/(\d{5,})$/);
    if (m) return 'hs:' + m[1];
    return 'u:' + path + (/\?/.test(p) ? '?' + p.split('?')[1].replace(/\/+$/, '') : '');
  }
  function same(a, b) { var x = key(a), y = key(b); return !!x && x === y; }
  function id(s) { var k = key(s); return /^hs:/.test(k) ? k.slice(3) : ''; }
  W.hubLink = { clean: clean, isLink: isLink, key: key, same: same, id: id };

  // ---- typing / paste: the box shows the clean link straight away ----
  function fix(el) {
    try {
      if (!el || !el.tagName || !/^(INPUT|TEXTAREA)$/.test(el.tagName)) return;
      var t = (el.type || '').toLowerCase(); if (t === 'password' || t === 'checkbox' || t === 'radio' || t === 'file') return;
      var v = el.value; if (!v || !QUICK.test(v)) return; var nv = clean(v); if (nv === v) return;
      var pos = null; try { pos = el.selectionStart; } catch (e) {}
      el.value = nv;
      try { if (pos != null) { var np = Math.min(pos, nv.length); if (document.activeElement === el) el.setSelectionRange(np, np); } } catch (e) {}
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (e) {}
  }
  var tm = null;   // typed text is cleaned a moment after typing stops (so '?taskId=' typed letter by letter does not leave '=555' behind); paste / blur / change clean at once
  document.addEventListener('input', function (e) { var el = e.target; if (!el || !el.value || !QUICK.test(el.value)) return; clearTimeout(tm); tm = setTimeout(function () { fix(el); }, 450); }, true);
  document.addEventListener('change', function (e) { fix(e.target); }, true);
  document.addEventListener('paste', function (e) { var el = e.target; setTimeout(function () { fix(el); }, 0); }, true);
  document.addEventListener('blur', function (e) { fix(e.target); }, true);

  // ---- saved data: every later save is cleaned, and what is already saved is cleaned once at start ----
  function dataKey(k) { try { return W.hubPrivacy && W.hubPrivacy.isData ? W.hubPrivacy.isData(k) : true; } catch (e) { return true; } }
  try {
    var prev = W.Storage.prototype.setItem;
    W.Storage.prototype.setItem = function (k, v) {
      try { if (this === LS && typeof v === 'string' && QUICK.test(v) && dataKey(k)) v = clean(v); } catch (e) {}
      return prev.call(this, k, v);
    };
  } catch (e) {}
  function migrate() {
    if (!LS) return; var n = 0, keys = [], i;
    try { for (i = 0; i < LS.length; i++) keys.push(LS.key(i)); } catch (e) {}
    keys.forEach(function (k) {
      try { if (!dataKey(k)) return; var raw = LS.getItem(k); if (typeof raw !== 'string' || !QUICK.test(raw)) return; var nv = clean(raw); if (nv !== raw) { LS.setItem(k, nv); n++; } } catch (e) {}
    });
    W.hubLink.migrated = n;
  }
  try { migrate(); } catch (e) {}
  W.hubLink.migrate = migrate;
})();
