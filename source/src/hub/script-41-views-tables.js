/* Round 26 — sortable tables + column picker, saved views, owners, cell edit */
(function () {
  'use strict';
  if (window.hubViews) return;
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function jget(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var VIEWS = { crmView: 'Contacts', ticketsView: 'Tickets', tasksView: 'Tasks', lostView: 'Lost deals', dealsView: 'Deals' };

  // ---------- small dialog ----------
  function dlg(title, html, onOk, okLabel) {
    var o = document.createElement('div'); o.className = 'tp-ov hr-fm'; o.innerHTML = '<div class="tp-sh hr-sh"><div class="tp-h"><b>' + esc(title) + '</b></div>' + html + '<div class="tp-ft"><button type="button" class="hr-b" data-x>Cancel</button>' + (onOk ? '<button type="button" class="hr-b p" data-ok>' + (okLabel || 'Save') + '</button>' : '') + '</div></div>';
    document.body.appendChild(o); var i = o.querySelector('input'); if (i) setTimeout(function () { i.focus(); }, 30);
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) o.remove(); else if (e.target.hasAttribute('data-ok')) { var v = i ? i.value.trim() : ''; o.remove(); onOk(v); } });
    if (i) i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var v = i.value.trim(); o.remove(); onOk(v); } });
    return o;
  }

  // ---------- sort + column picker ----------
  var SORT = jget('hub_sort', {}), HIDE = jget('hub_cols', {}), busy = false;
  function num(s) { var m = String(s).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; }
  function cmp(a, b) { var x = num(a), y = num(b); if (!isNaN(x) && !isNaN(y) && /^[\s$#+-]*\d/.test(a) && /^[\s$#+-]*\d/.test(b)) return x - y; return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }); }
  function sst(el, prop, v) { if (el && el.style && el.style.getPropertyValue(prop) !== v) el.style.setProperty(prop, v, v && /fr/.test(v) ? 'important' : ''); }
  function sat(el, k, v) { if (v == null) { if (el.hasAttribute(k)) el.removeAttribute(k); } else if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
  function tables() {
    var out = [];
    Object.keys(VIEWS).forEach(function (vid) { var v = $(vid); if (!v) return; v.querySelectorAll('table').forEach(function (t, i) { out.push({ vid: vid, key: vid + ':t' + i, el: t, kind: 't' }); }); v.querySelectorAll('.tc-tbl').forEach(function (t, i) { out.push({ vid: vid, key: vid + ':g' + i, el: t, kind: 'g' }); }); });
    return out;
  }
  function heads(T) { return T.kind === 't' ? Array.prototype.slice.call(T.el.querySelectorAll('thead th')) : Array.prototype.slice.call(T.el.querySelectorAll('.tc-th > span')); }
  function rowsOf(T) { return T.kind === 't' ? Array.prototype.slice.call(T.el.querySelectorAll('tbody tr')) : Array.prototype.slice.call(T.el.querySelectorAll('.tc-tr:not(.tc-th)')); }
  function cellText(T, r, i) { var c = T.kind === 't' ? r.children[i] : r.children[i]; return c ? c.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function apply() {
    if (busy) return; busy = true;
    try {
      tables().forEach(function (T) {
        var hs = heads(T); if (!hs.length) return;
        hs.forEach(function (h, i) { if (h.querySelector('input')) return; sat(h, 'data-sorth', '1'); sat(h, 'data-dir', null); sst(h, 'cursor', 'pointer'); sat(h, 'title', 'Click to sort'); });
        var s = SORT[T.key];
        if (s && hs[s.i]) {
          sat(hs[s.i], 'data-dir', s.d > 0 ? 'asc' : 'desc'); var rs = rowsOf(T); if (rs.length > 1) {
            var sorted = rs.slice().sort(function (a, b) { return s.d * cmp(cellText(T, a, s.i), cellText(T, b, s.i)); }), same = sorted.every(function (r, i) { return r === rs[i]; });
            if (!same) { var par = rs[0].parentNode; sorted.forEach(function (r) { par.appendChild(r); }); }
          }
        }
        var hid = HIDE[T.key] || [];
        if (T.kind === 't') { hs.forEach(function (h, i) { var on = hid.indexOf(i) >= 0; sst(h, 'display', on ? 'none' : ''); rowsOf(T).forEach(function (r) { if (r.children[i]) sst(r.children[i], 'display', on ? 'none' : ''); }); }); }
        else gridCols(T, hs, hid);
        picker(T, hs);
      });
      Object.keys(VIEWS).forEach(viewBar); Object.keys(OWV).forEach(function (vid) { ownerBar(vid); ownerRows(vid); });
    } finally { busy = false; }
  }
  function gridCols(T, hs, hid) {
    var all = Array.prototype.slice.call(T.el.querySelectorAll('.tc-tr')); if (!all.length) return;
    var head = T.el.querySelector('.tc-th') || all[0];
    if (!hid.length) { all.forEach(function (r) { if (r.style.getPropertyValue('grid-template-columns')) r.style.removeProperty('grid-template-columns'); }); hs.forEach(function (h, i) { sst(h, 'display', ''); }); T.el.querySelectorAll('.tc-tr:not(.tc-th)').forEach(function (r) { Array.prototype.forEach.call(r.children, function (c) { sst(c, 'display', ''); }); }); return; }
    var tpl = T.el.getAttribute('data-tpl');
    if (!tpl || T.el.getAttribute('data-tplw') !== String(Math.round(T.el.clientWidth))) { all.forEach(function (r) { r.style.removeProperty('grid-template-columns'); }); Array.prototype.forEach.call(T.el.querySelectorAll('.tc-tr > span'), function (c) { c.style.removeProperty('display'); }); var cs = getComputedStyle(head).gridTemplateColumns.split(' ').map(parseFloat); tpl = JSON.stringify(cs); sat(T.el, 'data-tpl', tpl); sat(T.el, 'data-tplw', String(Math.round(T.el.clientWidth))); }
    var tr = JSON.parse(tpl).filter(function (w, i) { return hid.indexOf(i) < 0; }).map(function (w) { return (w || 1) + 'fr'; }).join(' ');
    all.forEach(function (r) { sst(r, 'grid-template-columns', tr); Array.prototype.forEach.call(r.children, function (c, i) { sst(c, 'display', hid.indexOf(i) >= 0 ? 'none' : ''); }); });
  }
  function picker(T, hs) {
    var prev = T.el.previousElementSibling; if (prev && prev.classList && prev.classList.contains('col-pick')) return;
    var d = document.createElement('div'); d.className = 'col-pick'; d.innerHTML = '<button type="button" class="vw-b" data-cp="' + T.key + '">Columns</button>'; T.el.parentNode.insertBefore(d, T.el);
  }
  document.addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('[data-sorth]'); if (h) {
      var T = tables().filter(function (t) { return t.el.contains(h); })[0]; if (!T) return; var hs = heads(T), i = hs.indexOf(h); if (i < 0) return; var s = SORT[T.key];
      SORT[T.key] = s && s.i === i ? (s.d > 0 ? { i: i, d: -1 } : null) : { i: i, d: 1 }; if (!SORT[T.key]) delete SORT[T.key]; jset('hub_sort', SORT); apply(); return;
    }
    var cp = e.target.closest && e.target.closest('[data-cp]'); if (cp) {
      var key = cp.getAttribute('data-cp'), T2 = tables().filter(function (t) { return t.key === key; })[0]; if (!T2) return; var hs2 = heads(T2);
      var o = dlg('Columns', hs2.map(function (x, i) { return '<label class="hr-l hr-inl"><span>' + esc(x.textContent.trim() || (x.querySelector('input') ? 'Select box' : 'Column ' + (i + 1))) + '</span><input type="checkbox" data-ci="' + i + '"' + ((HIDE[key] || []).indexOf(i) < 0 ? ' checked' : '') + '></label>'; }).join(''), function () { var hid = []; o.querySelectorAll('[data-ci]').forEach(function (c) { if (!c.checked) hid.push(+c.getAttribute('data-ci')); }); HIDE[key] = hid; jset('hub_cols', HIDE); apply(); }, 'Apply');
    }
  });

  // ---------- saved views ----------
  function collect(root) { var o = {}; root.querySelectorAll('[data-xf],[data-tkf],input[id],select[id]').forEach(function (el) { if (el.closest('.col-pick,#hrOv,.vw-bar') || el.type === 'checkbox' || el.type === 'file') return; var k = el.getAttribute('data-xf') ? '[data-xf="' + el.getAttribute('data-xf') + '"]' : el.getAttribute('data-tkf') ? '[data-tkf="' + el.getAttribute('data-tkf') + '"]' : '#' + el.id; o[k] = el.value; }); return o; }
  function applyView(root, vals) {
    Object.keys(vals).forEach(function (k) { var el = root.querySelector(k); if (!el) return; el.value = vals[k]; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); if (el.tagName !== 'SELECT') el.dispatchEvent(new Event('change', { bubbles: true })); });
  }
  function viewBar(vid) {
    var v = $(vid); if (!v || v.style.display === 'none' || v.hidden) return; if (v.querySelector(':scope > .vw-bar')) return;
    var b = document.createElement('div'); b.className = 'vw-bar'; b.innerHTML = '<button type="button" class="vw-b" data-vw="menu" data-v="' + vid + '">★ Saved views</button>'; v.insertBefore(b, v.firstChild);
  }
  function viewMenu(vid) {
    var all = jget('hub_views', {}), list = all[vid] || [], root = $(vid);
    var o = dlg('Saved views — ' + VIEWS[vid], '<div class="vw-list">' + (list.length ? list.map(function (x, i) { return '<div class="hr-row"><button type="button" class="hr-b" data-vload="' + i + '">' + esc(x.name) + '</button><button type="button" class="hr-b" data-vdel="' + i + '" aria-label="Delete view">✕</button></div>'; }).join('') : '<div class="tp-none">No saved views yet.</div>') + '</div><label class="hr-l"><span>Save the current search &amp; filters as</span><input placeholder="e.g. Hot leads this week"></label>', function (name) {
      if (!name) return; var c = collect(root); list = list.filter(function (x) { return x.name !== name; }); list.push({ name: name, vals: c, at: Date.now() }); all[vid] = list; jset('hub_views', all); toast('View saved');
    }, 'Save current');
    o.addEventListener('click', function (e) {
      var l = e.target.closest('[data-vload]'), d = e.target.closest('[data-vdel]');
      if (l) { var x = list[+l.getAttribute('data-vload')]; o.remove(); if (x) { applyView(root, x.vals); toast('View applied: ' + x.name); } }
      else if (d) { list.splice(+d.getAttribute('data-vdel'), 1); all[vid] = list; jset('hub_views', all); o.remove(); viewMenu(vid); }
    });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-vw="menu"]'); if (b) viewMenu(b.getAttribute('data-v')); });

  // ---------- owners ----------
  var OW = { get: function (k, id) { return (jget('hub_owners', {}))[k + ':' + id] || ''; }, set: function (k, id, n) { var o = jget('hub_owners', {}); if (n) o[k + ':' + id] = n; else delete o[k + ':' + id]; jset('hub_owners', o); },
    names: function () { var n = ['Me']; try { var S = window.hubHR.state(); if (S.set.name) n[0] = S.set.name; (S.col.directory || []).forEach(function (p) { if (p.name && n.indexOf(p.name) < 0) n.push(p.name); }); } catch (e) {} try { (window.hubCRM.all() || []).forEach(function (c) { if (c.owner && n.indexOf(c.owner) < 0) n.push(c.owner); }); } catch (e) {} try { (window.hubTickets.all ? window.hubTickets.all() : []).forEach(function (c) { if (c.owner && n.indexOf(c.owner) < 0) n.push(c.owner); }); } catch (e) {} return n; } };
  window.hubOwners = OW;
  var OWF = jget('hub_owner_filter', {});
  var OWV = { dealsView: { sel: '[data-a=open][data-key]', id: function (r) { return r.getAttribute('data-key'); }, own: function (id) { return OW.get('d', id); } }, crmView: { sel: '[data-a=open][data-id]', id: function (r) { return r.getAttribute('data-id'); }, own: function (id) { try { return (window.hubCRM.get(id) || {}).owner || ''; } catch (e) { return ''; } } }, ticketsView: { sel: '[data-a=open][data-id]', id: function (r) { return r.getAttribute('data-id'); }, own: function (id) { try { return (window.hubTickets.get(id) || {}).owner || ''; } catch (e) { return ''; } } } };
  function ownerBar(vid) {
    var v = $(vid), bar = v && v.querySelector(':scope > .vw-bar'); if (!bar || !OWV[vid]) return; var names = OW.names(), cur = OWF[vid] || '', opts = [['', 'Owner: anyone'], ['__none', 'Unassigned']].concat(names.map(function (n) { return [n, n]; })), key = names.join('|') + cur;
    var sel = bar.querySelector('.vw-owner'); if (sel && sel.getAttribute('data-k') === key) return; if (sel) sel.remove();
    sel = document.createElement('select'); sel.className = 'vw-owner'; sel.setAttribute('data-k', key); sel.setAttribute('aria-label', 'Filter by owner'); sel.innerHTML = opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); bar.appendChild(sel);
    sel.addEventListener('change', function () { OWF[vid] = sel.value; jset('hub_owner_filter', OWF); sel.setAttribute('data-k', names.join('|') + sel.value); apply(); });
  }
  // Round 36: owner filter on Lost deals and Tasks – the owner is the owner of the linked deal
  function dealOwner(number, name) { try { var k = window.hubCalls.keyFor(number, name); return k ? OW.get('d', k) : ''; } catch (e) { return ''; } }
  OWV.lostView = { sel: '.ld-card[data-id]', id: function (r) { return r.getAttribute('data-id'); }, own: function (id) { try { var e = window.hubLost.entries().list.filter(function (x) { return x.id === id; })[0]; return e ? dealOwner(e.number, e.deal) : ''; } catch (er) { return ''; } } };
  OWV.tasksView = { sel: '.tk-card[data-id]', id: function (r) { return r.getAttribute('data-id'); }, own: function (id) { try { var t = window.hubTasksOpenList(true).filter(function (x) { return x.id === id; })[0], d = t && window.hubCalls.dealForTask(t); return d ? OW.get('d', d.key) : ''; } catch (er) { return ''; } } };
  function ownerRows(vid) {
    var V = OWV[vid], v = $(vid); if (!V || !v) return; var f = OWF[vid] || '';
    v.querySelectorAll(V.sel).forEach(function (r) {
      if (r.closest('.vw-bar')) return; var id = V.id(r), o = V.own(id) || '', hide = f === '__none' ? !!o : f ? o !== f : false;
      if (hide && r.getAttribute('data-owh') !== '1') { sat(r, 'data-owh', '1'); sst(r, 'display', 'none'); } else if (!hide && r.getAttribute('data-owh') === '1') { sat(r, 'data-owh', null); sst(r, 'display', ''); }
      var host = r.matches('tr') ? r.children[0] : r.matches('.tc-tr') ? r.children[1] : r, chip = host && host.querySelector(':scope > .ow-chip');
      if (!host) return; if (o) { if (!chip || chip.textContent !== o) { if (chip) chip.remove(); var c = document.createElement('span'); c.className = 'ow-chip'; c.textContent = o; c.title = 'Owner'; host.appendChild(c); } } else if (chip) chip.remove();
    });
  }
  // ---------- cell edit (double-click) ----------
  document.addEventListener('dblclick', function (e) {
    var td = e.target.closest && e.target.closest('#crmView table tbody td'); if (td) {
      var tr = td.parentNode, id = tr.getAttribute('data-id'), idx = Array.prototype.indexOf.call(tr.children, td); if (!id || !window.hubCRM) return; var c = window.hubCRM.get(id); if (!c) return;
      if (idx === 0) { e.preventDefault(); dlg('Edit name', '<label class="hr-l"><span>' + (c.company ? 'Company' : 'First name') + '</span><input value="' + esc(c.company || c.first || '') + '"></label>', function (v) { var p = {}; p[c.company ? 'company' : 'first'] = v; window.hubCRM.update(id, p); window.hubCRM.render(); toast('Updated'); }); }
      else if (idx === 1) { e.preventDefault(); dlg('Edit phone', '<label class="hr-l"><span>Primary phone</span><input value="' + esc((c.phones || [])[0] || '') + '"></label>', function (v) { var ph = (c.phones || []).slice(); ph[0] = v; window.hubCRM.update(id, { phones: ph.filter(Boolean) }); window.hubCRM.render(); toast('Updated'); }); }
      return;
    }
    var sp = e.target.closest && e.target.closest('#ticketsView .tc-tr:not(.tc-th) > span:nth-child(2)'); if (sp && window.hubTickets) {
      var row = sp.parentNode, tid = row.getAttribute('data-id'), t = tid && window.hubTickets.get(tid); if (!t) return; e.preventDefault(); e.stopPropagation();
      dlg('Edit ticket subject', '<label class="hr-l"><span>Subject</span><input value="' + esc(t.subject || '') + '"></label>', function (v) { if (!v) return; window.hubTickets.update(tid, { subject: v }); try { window.hubTickets.refresh(); } catch (x) {} toast('Updated'); });
    }
  }, true);

  // keep sort/columns/view bar after re-renders
  var t0 = 0, mo = new MutationObserver(function (ms) { if (busy) return; var hit = ms.some(function (m) { var n = m.target.nodeType === 1 ? m.target : m.target.parentNode; return n && n.closest && n.closest('#crmView,#ticketsView,#tasksView,#lostView,#dealsView') && !n.closest('.vw-bar,.col-pick'); }); if (!hit) return; clearTimeout(t0); t0 = setTimeout(apply, 120); });
  function start() { mo.observe(document.body, { childList: true, subtree: true }); apply(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 500);
  window.hubViews = { apply: apply, owners: OW };
})();
