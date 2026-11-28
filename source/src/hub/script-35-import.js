// ===== Round 24: CSV import wizard (choose file -> map columns -> preview -> import, duplicates skipped, undo) =====
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  var FIELDS = [['name', 'Name / company', /name|company|deal|business|customer/i], ['number', 'HubSpot deal link', /hubspot|link|url/i], ['plan', 'Plan', /plan|package/i], ['billing', 'Billing', /billing|cycle/i], ['price', 'Price', /price|amount|usd|value/i], ['stage', 'Stage', /stage|status/i], ['tags', 'Tags', /tag/i], ['notes', 'Notes', /note|comment|remark/i]];
  var ST = null, ov = null, last = null;
  function digits(n) { return String(n || '').replace(/\D/g, '').slice(-9); }
  function parse(text) {
    text = String(text).replace(/^﻿/, ''); var first = text.split(/\r?\n/)[0] || '', d = ',';
    if ((first.match(/\t/g) || []).length > (first.match(/,/g) || []).length) d = '\t'; else if ((first.match(/;/g) || []).length > (first.match(/,/g) || []).length) d = ';';
    var rows = [], r = [], c = '', q = false, i, ch;
    for (i = 0; i < text.length; i++) { ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true; else if (ch === d) { r.push(c); c = ''; } else if (ch === '\n') { r.push(c); rows.push(r); r = []; c = ''; } else if (ch !== '\r') c += ch; }
    if (c !== '' || r.length) { r.push(c); rows.push(r); }
    return rows.filter(function (x) { return x.some(function (y) { return String(y).trim(); }); });
  }
  function guess(h) { var m = {}; FIELDS.forEach(function (f) { var i = h.findIndex(function (x, k) { return f[2].test(x) && Object.keys(m).every(function (kk) { return m[kk] !== k; }); }); if (i >= 0) m[f[0]] = i; }); return m; }
  function close() { if (ov) { ov.remove(); ov = null; } }
  function shell() { close(); ov = document.createElement('div'); ov.className = 'tp-ov'; ov.innerHTML = '<div class="tp-sh im-sh" role="dialog"></div>'; document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) close(); }); return ov.firstChild; }
  function existing(kind) {
    var nums = {}, mails = {};
    try {
      if (kind === 'deals') window.hubDeals.deals().list.forEach(function (d) { (d.links || []).forEach(function (n) { nums['l:' + String(n).toLowerCase()] = 1; }); if (d.name) nums['n:' + String(d.name).trim().toLowerCase()] = 1; });   // Round 47: duplicates by HubSpot link or deal name (no phone/email)
      else window.hubCRM.all().forEach(function (c) { (c.phones || []).forEach(function (n) { if (digits(n)) nums[digits(n)] = 1; }); (c.emails || []).forEach(function (m) { mails[String(m).toLowerCase()] = 1; }); });
    } catch (e) {}
    return { nums: nums, mails: mails };
  }
  function recOf(row, map) { var o = {};   // Round 47: only a HubSpot link is read from the number column; email is never read
     FIELDS.forEach(function (f) { var i = map[f[0]]; o[f[0]] = i != null && i >= 0 ? String(row[i] == null ? '' : row[i]).trim() : ''; }); try { o.number = (window.hubPrivacy && window.hubPrivacy.cleanLink(o.number)) || ''; } catch (e) { o.number = ''; } o.email = ''; o.tags = o.tags ? o.tags.split(/[;|,]/).map(function (x) { return x.trim().replace(/^#/, ''); }).filter(Boolean) : []; return o; }
  function plan() {
    var ex = existing(ST.kind), seen = { n: {}, m: {} }, out = { add: [], dup: [], bad: [] };
    ST.rows.forEach(function (row, i) {
      var r = recOf(row, ST.map); if (!r.name && !r.number && !r.email) { out.bad.push(i); return; }
      var dn = /^(?:https?:\/\/|www\.)\S+$/i.test(r.number) ? 'l:' + r.number.toLowerCase() : (r.name ? 'n:' + r.name.trim().toLowerCase() : ''), em = '', isDup = (dn && (ex.nums[dn] || seen.n[dn])) || (em && (ex.mails[em] || seen.m[em]));
      if (isDup && ST.skip) { out.dup.push(r); return; } if (dn) seen.n[dn] = 1; if (em) seen.m[em] = 1; out.add.push(r);
    });
    return out;
  }
  function step(sh) {
    var h = ST.head;
    if (ST.step === 0) {
      sh.innerHTML = '<div class="tp-h"><b>Import from CSV</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-hint">Choose a CSV file (Excel: Save as CSV). The first row should be the column names.</div><div class="tp-ft"><button class="tp-p" data-a="file">Choose file</button></div>';
    } else if (ST.step === 1) {
      sh.innerHTML = '<div class="tp-h"><b>Match the columns</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-hint">' + ST.rows.length + ' rows found in ' + esc(ST.file) + '. Import as:</div>' +
        '<div class="tp-chips"><button type="button" class="tp-chip' + (ST.kind === 'deals' ? ' on' : '') + '" data-a="kind" data-v="deals">Deals</button></div>' +
        '<div class="im-map">' + FIELDS.map(function (f) { return '<label><span>' + f[1] + '</span><select data-f="' + f[0] + '"><option value="-1">— skip —</option>' + h.map(function (x, i) { return '<option value="' + i + '"' + (ST.map[f[0]] === i ? ' selected' : '') + '>' + esc(x || 'Column ' + (i + 1)) + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>' +
        '<label class="im-ck"><input type="checkbox" data-a="skip"' + (ST.skip ? ' checked' : '') + '> Skip rows whose HubSpot link or deal name already exists</label>' +
        '<div class="tp-ft"><button class="tp-s" data-a="file">Different file</button><button class="tp-p" data-a="next">Preview</button></div>';
    } else if (ST.step === 2) {
      var p = plan(); ST.p = p;
      sh.innerHTML = '<div class="tp-h"><b>Preview</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-hint"><b>' + p.add.length + '</b> will be added · <b>' + p.dup.length + '</b> duplicates skipped · <b>' + p.bad.length + '</b> empty rows ignored</div>' +
        '<div class="im-pv">' + (p.add.slice(0, 5).map(function (r) { return '<div><b>' + esc(r.name || '(no name)') + '</b><span>' + esc([r.number ? 'HubSpot link' : '', r.plan, r.stage].filter(Boolean).join(' · ')) + '</span></div>'; }).join('') || '<div class="tp-none">Nothing to import with these settings.</div>') + (p.add.length > 5 ? '<div class="tp-none">+ ' + (p.add.length - 5) + ' more</div>' : '') + '</div>' +
        '<div class="tp-ft"><button class="tp-s" data-a="back">Back</button><button class="tp-p" data-a="go"' + (p.add.length ? '' : ' disabled') + '>Import ' + p.add.length + ' ' + ST.kind + '</button></div>';
    } else {
      sh.innerHTML = '<div class="tp-h"><b>Import finished</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-none">' + ST.res + '</div><div class="tp-ft"><button class="tp-s" data-a="undo">Undo import</button><button class="tp-p" data-a="x">Done</button></div>';
    }
  }
  function doImport() {
    var ids = [], kind = ST.kind;
    ST.p.add.forEach(function (r) {
      try {
        if (kind === 'deals') ids.push(window.hubDeals.create({ name: r.name || 'Deal', number: r.number, email: '', plan: r.plan, billing: r.billing, price: r.price.replace(/[^\d.]/g, ''), stage: stageOf(r.stage), notes: r.notes, tags: r.tags, quiet: true }));
        else ids.push(window.hubCRM.create({ name: r.name || r.number || r.email, number: r.number, email: r.email, tags: r.tags, source: 'CSV import', quiet: true }));
      } catch (e) {}
    });
    last = { kind: kind, ids: ids }; try { kind === 'deals' ? window.hubDeals.render() : window.hubCRM.render(); } catch (e) {}
    ST.res = ids.length + ' ' + kind + ' added, ' + ST.p.dup.length + ' duplicates skipped.'; ST.step = 3;
  }
  function stageOf(s) { if (!s) return 'Lead'; try { var L = window.hubDeals.stages(), x = L.filter(function (a) { return a.toLowerCase() === String(s).toLowerCase(); })[0]; return x || 'Lead'; } catch (e) { return 'Lead'; } }
  function open(kind) {
    ST = { step: 0, kind: kind || 'deals', skip: true, map: {}, rows: [], head: [], file: '' }; var sh = shell(); step(sh);
    sh.addEventListener('change', function (e) { var f = e.target.getAttribute('data-f'); if (f) { ST.map[f] = +e.target.value; if (ST.map[f] < 0) delete ST.map[f]; } if (e.target.getAttribute('data-a') === 'skip') ST.skip = e.target.checked; });
    sh.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || b.tagName === 'INPUT') return; var a = b.getAttribute('data-a');
      if (a === 'x') close(); else if (a === 'kind') { ST.kind = b.getAttribute('data-v'); step(sh); }
      else if (a === 'file') { var i = document.createElement('input'); i.type = 'file'; i.accept = '.csv,.tsv,.txt,.xlsx,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'; i.style.display = 'none'; document.body.appendChild(i); i.addEventListener('change', function () { var f = i.files && i.files[0]; i.remove(); if (!f) return; function got(rows) { if (rows.length < 2) { toast('That file has no data rows'); return; } ST.head = rows[0].map(function (x) { return String(x).trim(); }); ST.rows = rows.slice(1); ST.map = guess(ST.head); ST.file = f.name; ST.step = 1; step(sh); }
 if (/\.xlsx$/i.test(f.name)) { if (!window.hubXlsx) { toast('Excel reader is not available here – save as CSV'); return; } window.hubXlsx.read(f).then(got, function (er) { toast('Could not read that Excel file: ' + (er && er.message || er) + ' – try saving it as CSV'); }); return; }
 var rd = new FileReader(); rd.onload = function () { var rows = parse(rd.result); if (rows.length < 2) { toast('That file has no data rows'); return; } ST.head = rows[0].map(function (x) { return String(x).trim(); }); ST.rows = rows.slice(1); ST.map = guess(ST.head); ST.file = f.name; ST.step = 1; step(sh); }; rd.readAsText(f); }); i.click(); }
      else if (a === 'next') { if (ST.map.name == null && ST.map.number == null && ST.map.email == null) return toast('Match at least Name or HubSpot link'); ST.step = 2; step(sh); }
      else if (a === 'back') { ST.step = 1; step(sh); } else if (a === 'go') { doImport(); step(sh); }
      else if (a === 'undo') { if (!last) return; var n = last.kind === 'deals' ? window.hubDeals.remove(last.ids) : window.hubCRM.remove(last.ids); toast('Removed ' + n + ' imported ' + last.kind); last = null; close(); }
    });
    return ST;
  }
  window.hubToolsItems = window.hubToolsItems || []; window.hubToolsItems.push({ label: 'Import CSV…', icon: '⬆', fn: function () { open('deals'); } });
  window.hubImport = { open: open, parse: parse, _state: function () { return ST; } };
})();
