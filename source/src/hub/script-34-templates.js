// ===== Round 24: WhatsApp / Email templates (manager, record-page picker, bulk walk-through) =====
(function () {
  'use strict';
  var KEY = 'hub_templates';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function uid() { return 'tp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  var DEF = [
    { id: 'tp_intro', name: 'Intro', ch: 'wa', subject: '', body: 'Hi {name}, this is Abi. Thanks for your interest in {deal}. Would you like a quick walkthrough this week?' },
    { id: 'tp_follow', name: 'Follow-up', ch: 'wa', subject: '', body: 'Hi {name}, just following up on {deal}. Is there anything I can help you with?' },
    { id: 'tp_demo', name: 'Demo reminder', ch: 'wa', subject: '', body: 'Hi {name}, a quick reminder about our demo for {deal}. Let me know if the time still works for you.' },
    { id: 'tp_pay', name: 'Payment reminder', ch: 'mail', subject: 'Payment reminder – {deal}', body: 'Hi {name},\n\nThis is a friendly reminder that the payment for {deal} ({plan}, {price}) is due. Please let me know if you need anything from my side.\n\nThank you,\nAbi' },
    { id: 'tp_renew', name: 'Renewal', ch: 'mail', subject: 'Your {deal} subscription renewal', body: 'Hi {name},\n\nYour subscription for {deal} is coming up for renewal. Would you like to continue with the {plan} plan?\n\nThank you,\nAbi' },
    { id: 'tp_thanks', name: 'Thank you', ch: 'mail', subject: 'Thank you, {name}', body: 'Hi {name},\n\nThank you for choosing us. If you need any help getting started with {deal}, just reply to this message.\n\nBest,\nAbi' }
  ];
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) return v; } catch (e) {} return DEF.map(function (x) { return Object.assign({}, x); }); }
  function save(L) { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} }
  var FIELDS = ['name', 'deal', 'number', 'plan', 'price', 'stage', 'date'];
  function ctxOf(kind, id) {
    var o = { name: '', deal: '', number: '', email: '', plan: '', price: '', stage: '', date: new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) };
    try {
      var M = window.hubRecord && window.hubRecord.model(kind, id); if (!M) return o;
      function pr(re) { var r = (M.props || []).filter(function (p) { return re.test(p[0]); })[0]; return r ? String(r[1] || '') : ''; }
      o.deal = M.name; o.name = (M.sub && kind === 'c' ? M.name : M.name).replace(/^\[[^\]]*\]\s*/, ''); o.deal = M.name; o.number = (M.numbers || [])[0] || ''; o.email = M.email || '';
      o.plan = pr(/^plan$/i); o.price = pr(/^amount$/i); o.stage = M.badge || '';
    } catch (e) {}
    return o;
  }
  function fill(t, c) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return c[k] != null && c[k] !== '' ? c[k] : (FIELDS.indexOf(k) >= 0 ? '' : m); }); }
  function digits(n) { return String(n || '').replace(/\D/g, ''); }
  function url(t, c) {
    if (t.ch === 'wa') { var d = digits(c.number); return d ? 'https://wa.me/' + d + '?text=' + encodeURIComponent(fill(t.body, c)) : ''; }
    return c.email ? 'mailto:' + c.email + '?subject=' + encodeURIComponent(fill(t.subject, c)) + '&body=' + encodeURIComponent(fill(t.body, c)) : '';
  }
  function logSent(kind, id, t) {
    var txt = (t.ch === 'wa' ? 'WhatsApp' : 'Email') + ' template “' + t.name + '” sent';
    try {
      if (kind === 'd') { window.hubDeals.markSent(id, t.ch === 'wa' ? 'wa' : 'mail'); window.hubDeals.addNote(id, txt); }
      else if (kind === 'c') window.hubCRM.addNote(id, txt); else window.hubTickets.addNote(id, txt);
    } catch (e) {}
  }
  // ---- modal shell (bottom sheet on phones) ----
  var ov = null;
  function close() { if (ov) { ov.remove(); ov = null; } }
  function shell(html) { close(); ov = document.createElement('div'); ov.className = 'tp-ov'; ov.innerHTML = '<div class="tp-sh" role="dialog">' + html + '</div>'; document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) close(); }); return ov.firstChild; }
  // ---- picker for one record ----
  function pick(kind, id, after) {
    var L = load(), c = ctxOf(kind, id), sel = L[0] ? L[0].id : '', sh;
    function draw() {
      var t = L.filter(function (x) { return x.id === sel; })[0] || L[0]; if (!t) { sh.innerHTML = '<div class="tp-h"><b>Templates</b><button class="tp-x" data-a="x">×</button></div><div class="tp-none">No templates yet.</div><div class="tp-ft"><button class="tp-p" data-a="manage">Manage templates</button></div>'; return; }
      var u = url(t, c), miss = t.ch === 'wa' ? 'This record has no phone number.' : 'This record has no email address.';
      sh.innerHTML = '<div class="tp-h"><b>Send a template to ' + esc(c.name || 'this record') + '</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div>' +
        '<div class="tp-chips">' + L.map(function (x) { var cn = (cats().filter(function (c) { return c.id === x.cat; })[0] || {}).name; return '<button type="button" class="tp-chip' + (x.id === t.id ? ' on' : '') + '" data-a="pick" data-id="' + esc(x.id) + '"' + (cn ? ' title="' + esc(cn) + '"' : '') + '>' + (x.ch === 'wa' ? 'WA' : '✉') + ' ' + (cn ? esc(cn) + ' · ' : '') + esc(x.name) + '</button>'; }).join('') + '</div>' +
        (t.ch === 'mail' ? '<div class="tp-sub">Subject: ' + esc(fill(t.subject, c)) + '</div>' : '') + '<div class="tp-pv">' + esc(fill(t.body, c)) + '</div>' + (u ? '' : '<div class="tp-warn">' + miss + '</div>') +
        '<div class="tp-ft"><button class="tp-s" data-a="manage">Manage templates</button><button class="tp-s" data-a="copy">Copy text</button><button class="tp-p" data-a="send"' + (u ? '' : ' disabled') + '>' + (t.ch === 'wa' ? 'Open WhatsApp' : 'Open email') + '</button></div>';
    }
    sh = shell(''); draw();
    sh.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), t = L.filter(function (x) { return x.id === sel; })[0];
      if (a === 'x') close(); else if (a === 'pick') { sel = b.getAttribute('data-id'); draw(); } else if (a === 'manage') manage(function () { pick(kind, id, after); });
      else if (a === 'copy' && t) { try { window.hubLib.copy((t.ch === 'mail' ? fill(t.subject, c) + '\n\n' : '') + fill(t.body, c)); } catch (x) {} toast('Copied'); }
      else if (a === 'send' && t) { var u = url(t, c); if (!u) return; window.open(u, '_blank', 'noopener'); logSent(kind, id, t); close(); if (after) after(); else toast('Logged in the timeline'); }
    });
  }
  // categories are shared with Tools > Message templates
  function cats() { try { return window.hubTools.cats(); } catch (e) { return []; } }
  function catSel(t, i) { var c = cats(); return '<select data-k="cat" data-i="' + i + '" title="Category" aria-label="Category"><option value="">No category</option>' + c.map(function (x) { return '<option value="' + esc(x.id) + '"' + (t.cat === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>'; }
  // ---- manager ----
  function manage(back) {
    var L = load();
    function draw(sh) {
      sh.innerHTML = '<div class="tp-h"><b>Templates</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-hint">Fields you can use: ' + FIELDS.map(function (f) { return '<code>{' + f + '}</code>'; }).join(' ') + '</div>' +
        '<div class="tp-list">' + L.map(function (t, i) { return '<div class="tp-it"><div class="tp-row"><input data-k="name" data-i="' + i + '" value="' + esc(t.name) + '" placeholder="Name"><select data-k="ch" data-i="' + i + '"><option value="wa"' + (t.ch === 'wa' ? ' selected' : '') + '>WhatsApp</option><option value="mail"' + (t.ch === 'mail' ? ' selected' : '') + '>Email</option></select>' + catSel(t, i) + '<button type="button" class="tp-del" data-a="del" data-i="' + i + '" aria-label="Delete">🗑</button></div>' + (t.ch === 'mail' ? '<input data-k="subject" data-i="' + i + '" value="' + esc(t.subject) + '" placeholder="Subject">' : '') + '<textarea data-k="body" data-i="' + i + '" rows="3" placeholder="Message">' + esc(t.body) + '</textarea></div>'; }).join('') + '</div><div class="tp-ft"><button class="tp-s" data-a="add">+ New template</button><button class="tp-s" data-a="reset">Restore defaults</button><button class="tp-p" data-a="done">Done</button></div>';
    }
    var sh = shell(''); draw(sh);
    sh.addEventListener('input', function (e) { var k = e.target.getAttribute('data-k'), i = e.target.getAttribute('data-i'); if (k != null && L[i]) { L[i][k] = e.target.value; save(L); } });
    sh.addEventListener('change', function (e) { if (e.target.getAttribute('data-k') === 'ch') { draw(sh); } });
    sh.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'x' || a === 'done') { save(L); close(); if (back) back(); } else if (a === 'add') { L.push({ id: uid(), name: 'New template', ch: 'wa', subject: '', body: 'Hi {name}, ' }); save(L); draw(sh); }
      else if (a === 'del') { L.splice(+b.getAttribute('data-i'), 1); save(L); draw(sh); } else if (a === 'reset') { L = DEF.map(function (x) { return Object.assign({}, x); }); save(L); draw(sh); }
    });
  }
  // ---- bulk walk-through ----
  function walk(items) {
    var L = load(), tid = L[0] ? L[0].id : '', i = 0, done = 0, sh;
    function draw() {
      if (i >= items.length) { sh.innerHTML = '<div class="tp-h"><b>All done</b><button class="tp-x" data-a="x">×</button></div><div class="tp-none">' + done + ' of ' + items.length + ' sent.</div><div class="tp-ft"><button class="tp-p" data-a="x">Close</button></div>'; return; }
      var it = items[i], c = ctxOf(it.kind, it.id), t = L.filter(function (x) { return x.id === tid; })[0] || L[0], u = t ? url(t, c) : '';
      sh.innerHTML = '<div class="tp-h"><b>' + (i + 1) + ' of ' + items.length + ' · ' + esc(c.name || it.id) + '</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div>' +
        '<div class="tp-chips">' + L.map(function (x) { return '<button type="button" class="tp-chip' + (t && x.id === t.id ? ' on' : '') + '" data-a="pick" data-id="' + esc(x.id) + '">' + (x.ch === 'wa' ? 'WA' : '✉') + ' ' + esc(x.name) + '</button>'; }).join('') + '</div>' +
        (t ? (t.ch === 'mail' ? '<div class="tp-sub">Subject: ' + esc(fill(t.subject, c)) + '</div>' : '') + '<div class="tp-pv">' + esc(fill(t.body, c)) + '</div>' : '') + (u ? '' : '<div class="tp-warn">No ' + (t && t.ch === 'mail' ? 'email address' : 'phone number') + ' on this record, skip it.</div>') +
        '<div class="tp-ft"><button class="tp-s" data-a="skip">Skip</button><button class="tp-p" data-a="send"' + (u ? '' : ' disabled') + '>' + (t && t.ch === 'mail' ? 'Open email' : 'Open WhatsApp') + ' &amp; next</button></div>';
    }
    sh = shell(''); draw();
    sh.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'x') close(); else if (a === 'pick') { tid = b.getAttribute('data-id'); draw(); } else if (a === 'skip') { i++; draw(); }
      else if (a === 'send') { var it = items[i], c = ctxOf(it.kind, it.id), t = L.filter(function (x) { return x.id === tid; })[0]; var u = t && url(t, c); if (!u) return; window.open(u, '_blank', 'noopener'); logSent(it.kind, it.id, t); done++; i++; draw(); }
    });
  }
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Templates', icon: '✉', fn: function () { manage(); } });
  window.hubTemplates = { pick: pick, manage: manage, walk: walk, fill: fill, ctx: ctxOf, list: load };
})();
