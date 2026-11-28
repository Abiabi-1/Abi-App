// ===== Round 23: bulk select + bulk actions for Contacts, Tickets, Lost deals (+ extra bulk actions for Deals), shared dialog =====
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function today() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  function plus(d) { var n = new Date(Date.now() + d * 864e5); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  // ---- shared dialog: fields = [{k,label,type:text|date|textarea|select,opts,value,ph}] ----
  function form(title, fields, ok, okLabel) {
    var o = document.createElement('div'); o.className = 'bk-ov';
    o.innerHTML = '<form class="bk-md"><h3>' + esc(title) + '</h3>' + fields.map(function (f) {
      var c = f.type === 'textarea' ? '<textarea name="' + f.k + '" rows="3" placeholder="' + esc(f.ph || '') + '">' + esc(f.value || '') + '</textarea>'
        : f.type === 'select' ? '<select name="' + f.k + '">' + f.opts.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (v === f.value ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>'
        : '<input name="' + f.k + '" type="' + (f.type || 'text') + '" value="' + esc(f.value || '') + '" placeholder="' + esc(f.ph || '') + '">';
      var q = f.type === 'date' ? '<span class="bk-q"><button type="button" data-d="0">Today</button><button type="button" data-d="1">Tomorrow</button><button type="button" data-d="7">+1 week</button></span>' : '';
      return '<label>' + esc(f.label) + c + q + '</label>';
    }).join('') + '<div class="bk-mb"><button type="button" data-x="1">Cancel</button><button type="submit" class="bk-p">' + esc(okLabel || 'Apply') + '</button></div></form>';
    document.body.appendChild(o); var fm = o.querySelector('form'), first = fm.querySelector('input,textarea,select'); setTimeout(function () { if (first) first.focus(); }, 30);
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.getAttribute && e.target.getAttribute('data-x'))) return o.remove(); var d = e.target.getAttribute && e.target.getAttribute('data-d'); if (d != null) { var inp = e.target.closest('label').querySelector('input'); inp.value = plus(+d); } });
    fm.addEventListener('submit', function (e) { e.preventDefault(); var v = {}; fields.forEach(function (f) { v[f.k] = (fm.elements[f.k].value || '').trim(); }); o.remove(); ok(v); });
  }
  function csv(rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n'); }
  function dl(name, rows) { try { window.hubLib.download(name, '﻿' + csv(rows), 'text/csv'); } catch (e) {} }

  // ---- per-view definitions ----
  var V = {
    crm: { view: 'crmView', row: 'tr[data-a="open"][data-id]', id: function (r) { return r.getAttribute('data-id'); }, name: function (r) { var c = r.querySelector('b') || r.querySelector('td'); return (c ? c.textContent : '').trim().slice(0, 80); }, label: 'contact', bar: '#crmMain .cm-bar', can: { task: 1, note: 1, due: 1 } },
    tickets: { view: 'ticketsView', row: '.cm-pc[data-a="open"][data-id],tr[data-a="open"][data-id]', id: function (r) { return r.getAttribute('data-id'); }, name: function (r) { var b = r.querySelector('b'); return (b ? b.textContent : r.textContent).trim().slice(0, 80); }, label: 'ticket', bar: '.tt-bar+.tc-bar', can: { task: 1, note: 1, due: 1 } },
    lost: { view: 'lostView', row: '.ld-card[data-id]', id: function (r) { return r.getAttribute('data-id'); }, name: function (r) { var b = r.querySelector('.ld-deal'); return (b ? b.textContent : '').trim(); }, label: 'lost deal', bar: '.ld-bar', can: { task: 1 } }
  };
  var SEL = { crm: {}, tickets: {}, lost: {}, deals: {} }, ON = { crm: false, tickets: false, lost: false }, cur = null, bar = null;
  function rows(k) { var v = $(V[k].view); return v ? Array.prototype.slice.call(v.querySelectorAll(V[k].row)) : []; }
  function ids(k) { return Object.keys(SEL[k]); }
  function decorate(k) {
    var v = $(V[k].view); if (!v) return; var d = V[k];
    // toggle button
    var host = v.querySelector(d.bar);
    if (host && !v.querySelector('.bk-toggle')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'bk-toggle' + (ON[k] ? ' on' : ''); b.textContent = ON[k] ? 'Done selecting' : 'Select'; b.setAttribute('data-bk', 'toggle'); b.setAttribute('data-k', k); host.appendChild(b); }
    v.classList.toggle('bk-on', !!ON[k]);
    rows(k).forEach(function (r) {
      var id = d.id(r), cb = r.querySelector(':scope .bk-cb') || (r.tagName === 'TR' ? null : null);
      var has = r.querySelector('.bk-cb');
      if (ON[k]) { if (!has) { var c = document.createElement('input'); c.type = 'checkbox'; c.className = 'bk-cb'; c.setAttribute('aria-label', 'Select'); c.setAttribute('data-bk', 'cb'); c.setAttribute('data-k', k); c.setAttribute('data-id', id); (r.tagName === 'TR' ? r.firstElementChild : r).insertBefore(c, (r.tagName === 'TR' ? r.firstElementChild : r).firstChild); has = c; } has.checked = !!SEL[k][id]; r.classList.toggle('bk-picked', !!SEL[k][id]); }
      else if (has) { has.remove(); r.classList.remove('bk-picked'); }
    });
  }
  var busy = false, tm;
  function refresh() { if (busy) return; busy = true; try { ['crm', 'tickets', 'lost'].forEach(decorate); drawBar(); } catch (e) {} busy = false; }
  function soon() { clearTimeout(tm); tm = setTimeout(refresh, 60); }
  // ---- floating bulk bar ----
  function dealsSel() { return Array.prototype.map.call(document.querySelectorAll('#dealsView input[data-a="sel"]:checked'), function (c) { return c.getAttribute('data-key'); }); }
  function drawBar() {
    var k = cur && ON[cur] ? cur : null, n = k ? ids(k).length : 0;
    if (!bar) { bar = document.createElement('div'); bar.id = 'bkBar'; document.body.appendChild(bar); bar.addEventListener('click', onBar); }
    if (!k || !n) { bar.classList.remove('open'); if (!k) return; }
    var c = V[k].can;
    bar.innerHTML = '<b>' + n + ' selected</b>' + '<button type="button" data-b="task">Create tasks</button>' + (c.note ? '<button type="button" data-b="note">Add note</button>' : '') + (k !== 'lost' ? '<button type="button" data-b="tpl">Send template</button>' : '') + (c.due ? '<button type="button" data-b="due">' + (k === 'tickets' ? 'Set due date' : 'Add follow-up') + '</button>' : '') + '<button type="button" data-b="list">Add to list</button><button type="button" data-b="edit">Edit field</button><button type="button" data-b="del">' + (k === 'crm' ? 'Archive' : 'Delete') + '</button><button type="button" data-b="export">Export</button><button type="button" data-b="all">Select all</button><button type="button" data-b="clear">Clear</button>';
    bar.classList.toggle('open', n > 0);
  }
  function info(k, id) { var r = rows(k).filter(function (x) { return V[k].id(x) === id; })[0]; return { id: id, name: r ? V[k].name(r) : id, text: r ? r.textContent.replace(/\s+/g, ' ').trim() : '' }; }
  function mkTasks(list, label, v) {
    var n = 0; list.forEach(function (it, i) { try { window.hubTasksAdd({ id: 'bk' + Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5), title: v.title || 'Follow up', notes: v.notes || '', due: v.due || '', priority: v.priority || 'normal', src: { label: label + ': ' + it.name, deal: it.name, number: it.num || '' } }); n++; } catch (e) {} });
    try { window.hubTasksRefresh && window.hubTasksRefresh(); } catch (e) {} toast(n + ' task' + (n === 1 ? '' : 's') + ' created');
  }
  var TF = [{ k: 'title', label: 'Task title', ph: 'e.g. Call back', value: '' }, { k: 'due', label: 'Due date', type: 'date', value: '' }, { k: 'priority', label: 'Priority', type: 'select', opts: [['normal', 'Normal'], ['high', 'High'], ['low', 'Low']], value: 'normal' }, { k: 'notes', label: 'Notes', type: 'textarea', value: '' }];
  var EF = {
    crm: [['owner', 'Owner'], ['status', 'Status'], ['type', 'Type'], ['company', 'Company'], ['source', 'Source'], ['+tag', 'Add tag'], ['-tag', 'Remove tag']],
    tickets: [['owner', 'Owner'], ['priority', 'Priority'], ['category', 'Category'], ['due', 'Due date']]
  };
  function guard(label) { try { return window.hubSafety ? window.hubSafety.guard(label) : null; } catch (e) { return null; } }
  function editField(k, list) {
    var F = EF[k]; if (!F) return;
    form('Edit a field on ' + list.length + ' ' + V[k].label + (list.length === 1 ? '' : 's'), [{ k: 'f', label: 'Field', type: 'select', opts: F, value: F[0][0] }, { k: 'v', label: 'New value', value: '', ph: 'Type the value (empty clears it)' }], function (v) {
      var f = v.f; guard('Bulk edit: ' + f);
      list.forEach(function (x) {
        try {
          if (k === 'crm') { var c = window.hubCRM.get(x.id); if (!c) return; if (f === '+tag') { c.tags = c.tags || []; if (v.v && c.tags.indexOf(v.v) < 0) c.tags.push(v.v); window.hubCRM.update(x.id, { tags: c.tags }); } else if (f === '-tag') window.hubCRM.update(x.id, { tags: (c.tags || []).filter(function (t) { return t.toLowerCase() !== v.v.toLowerCase(); }) }); else { var p = {}; p[f] = v.v; window.hubCRM.update(x.id, p); } }
          else if (k === 'tickets') { var q = {}; q[f] = v.v; window.hubTickets.update(x.id, q); }
        } catch (e) {}
      });
      try { k === 'crm' ? window.hubCRM.render() : window.hubTickets.refresh(); } catch (e) {} toast('Updated ' + list.length);
    }, 'Apply');
  }
  function onBar(e) {
    var b = e.target.closest('[data-b]'); if (!b || !cur) return; var a = b.getAttribute('data-b'), k = cur, list = ids(k).map(function (id) { return info(k, id); });
    if (a === 'clear') { SEL[k] = {}; refresh(); return; }
    if (a === 'edit') return editField(k, list);
    if (a === 'list') return window.hubSales && window.hubSales.pickList({ crm: 'c', tickets: 't', lost: 'l' }[k], list.map(function (x) { return x.id; }));
    if (a === 'del') {
      if (!confirm((k === 'crm' ? 'Archive ' : 'Delete ') + list.length + ' ' + V[k].label + (list.length === 1 ? '' : 's') + '?' + (k === 'crm' ? ' They can be restored from the Archived filter.' : ' They go to Trash and can be restored.'))) return;
      guard('Bulk ' + (k === 'crm' ? 'archive' : 'delete'));
      if (k === 'crm') window.hubCRM.archive(list.map(function (x) { return x.id; }), true);
      else if (k === 'tickets') list.forEach(function (x) { try { var t = window.hubTickets.get(x.id); if (t && window.hubTools) window.hubTools.trash('ticket', JSON.parse(JSON.stringify(t)), 'Tickets'); window.hubTickets.remove(x.id); } catch (er) {} });
      else return toast('Lost deals come from Day End, so they can’t be deleted here');
      SEL[k] = {}; refresh(); toast(list.length + ' ' + (k === 'crm' ? 'archived' : 'moved to Trash')); return;
    }
    if (a === 'all') { rows(k).forEach(function (r) { SEL[k][V[k].id(r)] = 1; }); refresh(); return; }
    if (a === 'export') { dl(V[k].label.replace(' ', '-') + 's-selected.csv', [['Name', 'Details']].concat(list.map(function (x) { return [x.name, x.text]; }))); return; }
    if (a === 'tpl') { var kk = { crm: 'c', tickets: 't' }[k]; return window.hubTemplates && window.hubTemplates.walk(list.map(function (x) { return { kind: kk, id: x.id }; })); }
    if (a === 'task') return form('Create a task for ' + list.length + ' ' + V[k].label + (list.length === 1 ? '' : 's'), TF, function (v) { if (!v.title) { toast('Give the task a title'); return; } guard('Bulk create tasks'); mkTasks(list, V[k].label[0].toUpperCase() + V[k].label.slice(1), v); }, 'Create tasks');
    if (a === 'note') return form('Add a note to ' + list.length + ' ' + V[k].label + (list.length === 1 ? '' : 's'), [{ k: 'text', label: 'Note', type: 'textarea', ph: 'What happened?' }], function (v) { if (!v.text) return; guard('Bulk add note'); list.forEach(function (x) { try { if (k === 'crm') window.hubCRM.addNote(x.id, v.text); else if (k === 'tickets') window.hubTickets.addNote(x.id, v.text); } catch (er) {} }); toast('Note added to ' + list.length); soon(); }, 'Add note');
    if (a === 'due') return form(k === 'tickets' ? 'Set due date' : 'Add follow-up task', [{ k: 'due', label: 'Date', type: 'date', value: plus(1) }].concat(k === 'tickets' ? [] : [{ k: 'title', label: 'Task title', value: 'Follow-up' }]), function (v) { if (!v.due) return; list.forEach(function (x) { try { if (k === 'tickets') window.hubTickets.setDue(x.id, v.due); else window.hubCRM.addTask(x.id, v.title || 'Follow-up', v.due); } catch (er) {} }); toast('Updated ' + list.length); soon(); }, 'Apply');
  }
  // ---- deals: extra buttons in the existing bulk bar ----
  function dealsExtra() {
    var bk = document.querySelector('#dealsView .dl-bulk'); if (!bk || bk.querySelector('[data-bk="dtask"]')) return;
    var f = bk.querySelector('[data-a="bulktag"]'); var h = '<button type="button" data-bk="dtask">Create tasks</button><button type="button" data-bk="downer">Set owner</button><button type="button" data-bk="dnote">Add note</button><button type="button" data-bk="dfollow">Set follow-up</button><button type="button" data-bk="dlist">Add to list</button><button type="button" data-bk="dedit">Edit field</button><button type="button" data-bk="duntag">Remove tag</button><button type="button" data-bk="dtpl">Send template</button><button type="button" data-bk="dsent">Mark WhatsApp sent</button><button type="button" data-bk="dexport">Export</button>';
    if (f) f.insertAdjacentHTML('beforebegin', h); else bk.insertAdjacentHTML('beforeend', h);
  }
  function dealList() { return dealsSel().map(function (key) { var r = null; try { r = window.hubDeals.rec(key); } catch (e) {} var d = r && r.d || {}; return { id: key, name: d.name || '(no deal name)', num: (d.numbers || [])[0] || '', d: d }; }); }
  function onDeals(b) {
    var a = b.getAttribute('data-bk'), L = dealList(); if (!L.length) return toast('Select deals first');
    if (a === 'dtask') return form('Create a task for ' + L.length + ' deal' + (L.length === 1 ? '' : 's'), TF, function (v) { if (!v.title) return toast('Give the task a title'); mkTasks(L, 'Deal', v); }, 'Create tasks');
    if (a === 'downer') return form('Set owner for ' + L.length + ' deal' + (L.length === 1 ? '' : 's'), [{ k: 'o', label: 'Owner', type: 'select', opts: (window.hubOwners ? window.hubOwners.names() : ['Me']).concat(['(clear owner)']), value: 'Me' }], function (v) { L.forEach(function (x) { window.hubOwners.set('d', x.id, v.o === '(clear owner)' ? '' : v.o); }); toast('Owner set for ' + L.length); }, 'Apply');
    if (a === 'dnote') return form('Add a note to ' + L.length + ' deal' + (L.length === 1 ? '' : 's'), [{ k: 'text', label: 'Note', type: 'textarea', ph: 'What happened?' }], function (v) { if (!v.text) return; L.forEach(function (x) { window.hubDeals.addNote(x.id, v.text); }); toast('Note added to ' + L.length); }, 'Add note');
    if (a === 'dfollow') return form('Set follow-up for ' + L.length + ' deal' + (L.length === 1 ? '' : 's'), [{ k: 'due', label: 'Follow-up date', type: 'date', value: plus(1) }, { k: 'note', label: 'Follow-up note', value: '' }], function (v) { if (!v.due) return; L.forEach(function (x) { window.hubDeals.setFollow(x.id, v.due, v.note); }); toast('Follow-up set for ' + L.length); }, 'Apply');
    if (a === 'dlist') return window.hubSales && window.hubSales.pickList('d', L.map(function (x) { return x.id; }));
    if (a === 'duntag') return form('Remove a tag from ' + L.length + ' deal' + (L.length === 1 ? '' : 's'), [{ k: 't', label: 'Tag to remove', ph: 'e.g. hot' }], function (v) { if (!v.t) return; guard('Bulk remove tag'); window.hubDeals.tagEdit(L.map(function (x) { return x.id; }), '', v.t.replace(/^#/, '')); toast('Tag removed'); }, 'Remove');
    if (a === 'dedit') return form('Edit a field on ' + L.length + ' deal' + (L.length === 1 ? '' : 's'), [{ k: 'f', label: 'Field', type: 'select', opts: [['plan', 'Plan'], ['billing', 'Billing'], ['price', 'Price (USD)']], value: 'plan' }, { k: 'v', label: 'New value', ph: 'e.g. Professional' }], function (v) { guard('Bulk edit deals'); var p = {}; p[v.f] = v.v; var n = window.hubDeals.bulkSet(L.map(function (x) { return x.id; }), p); toast(n + ' updated' + (n < L.length ? ' (' + (L.length - n) + ' come from Day End entries, edit those there)' : '')); }, 'Apply');
    if (a === 'dtpl') return window.hubTemplates && window.hubTemplates.walk(L.map(function (x) { return { kind: 'd', id: x.id }; }));
    if (a === 'dsent') { L.forEach(function (x) { window.hubDeals.markSent(x.id, 'wa'); }); try { window.hubDeals.render(); } catch (e) {} return toast('Marked WhatsApp sent for ' + L.length); }
    if (a === 'dexport') return dl('deals-selected.csv', [['Deal', 'Number', 'Email', 'Stage', 'Plan', 'Billing', 'Price']].concat(L.map(function (x) { var d = x.d; return [x.name, x.num, d.email || '', d.stage || '', d.plan || '', d.billing || '', d.price || '']; })));
  }
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-bk]'); if (b) {
      var t = b.getAttribute('data-bk'), k = b.getAttribute('data-k');
      if (t === 'toggle') { e.preventDefault(); e.stopPropagation(); ON[k] = !ON[k]; cur = k; if (!ON[k]) SEL[k] = {}; refresh(); b.classList.toggle('on', ON[k]); b.textContent = ON[k] ? 'Done selecting' : 'Select'; return; }
      if (t === 'cb') { e.stopPropagation(); if (b.checked) SEL[k][b.getAttribute('data-id')] = 1; else delete SEL[k][b.getAttribute('data-id')]; cur = k; b.closest(V[k].row).classList.toggle('bk-picked', b.checked); drawBar(); return; }
      e.preventDefault(); e.stopPropagation(); return onDeals(b);
    }
    // while selecting: clicking a row toggles it instead of opening the record
    for (var k2 in V) { if (!ON[k2]) continue; var v = $(V[k2].view), row = e.target.closest && v && v.contains(e.target) && e.target.closest(V[k2].row); if (row && !e.target.closest('select,input,.bk-toggle,a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me"]')) { e.preventDefault(); e.stopPropagation(); var id = V[k2].id(row); if (SEL[k2][id]) delete SEL[k2][id]; else SEL[k2][id] = 1; cur = k2; decorate(k2); drawBar(); return; } }
  }, true);
  function init() {
    ['crm', 'tickets', 'lost'].forEach(function (k) { var v = $(V[k].view); if (!v) return; new MutationObserver(function () { if (!busy) soon(); }).observe(v, { childList: true, subtree: true }); });
    var d = $('dealsView'); if (d) new MutationObserver(function () { dealsExtra(); }).observe(d, { childList: true, subtree: true }); dealsExtra(); refresh();
    var prev = window.hubShow; if (typeof prev === 'function' && !prev.__bk) { var w = function (x) { var r = prev.apply(this, arguments); var m = { crm: 'crm', tickets: 'tickets', lost: 'lost' }[x]; cur = m || cur; if (bar && !m) bar.classList.remove('open'); soon(); return r; }; w.__bk = 1; window.hubShow = w; }
  }
  window.hubBulk = { guard: guard, form: form, selected: function (k) { return ids(k); }, csv: csv };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 400); }); else setTimeout(init, 400);
})();
