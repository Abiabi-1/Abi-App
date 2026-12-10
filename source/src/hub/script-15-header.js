// ===== App switcher: tabs scroll inside their own box, tools live in one menu on small screens =====
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, ITEMS = window.hubToolsItems || [];
  window.hubToolsItems = ITEMS;           // other modules push { label, icon, fn } here
  function build() {
    var bar = $('bar'); if (!bar || $('tabScroll')) return !!$('tabScroll');
    var sc = document.createElement('div'); sc.id = 'tabScroll';
    var kids = Array.prototype.slice.call(bar.children).filter(function (e) { return e.classList.contains('tab') || e.id === 'tabInd'; });
    bar.insertBefore(sc, bar.firstChild); kids.forEach(function (e) { sc.appendChild(e); });
    var right = document.createElement('div'); right.id = 'barRight'; bar.appendChild(right);
    ['.st-open', '.cl-pill', '.bk-btn'].forEach(function () {});
    Array.prototype.slice.call(bar.querySelectorAll(':scope > .st-open, :scope > .cl-pill, :scope > .bk-btn')).forEach(function (e) { right.appendChild(e); });
    var qb = mk('hbQuick', '＋', 'Quick Add', function () { quick(); }); qb.classList.add('hb-quick'); qb.title = 'Quick Add for this section';
    var sb = mk('hbSearch', '🔍', 'Search', function () { if (window.hubSearch) window.hubSearch.open(); }); sb.title = 'Search everything (Ctrl+K)';
    var tb = mk('hbTools', '☰', 'Tools', function (e) { e.stopPropagation(); toggle(); });
    right.insertBefore(sb, right.firstChild); right.insertBefore(qb, right.firstChild); right.appendChild(tb);
    var menu = document.createElement('div'); menu.id = 'toolsMenu'; document.body.appendChild(menu);
    document.addEventListener('click', function (e) { if (!e.target.closest('#toolsMenu,#hbTools')) menu.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.classList.remove('open'); });
    // keep the active tab in view when sections change
    var prev = window.hubShow; window.hubShow = function () { var r = prev.apply(this, arguments); setTimeout(reveal, 60); return r; };
    window.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') { e.preventDefault(); if (window.hubSearch) window.hubSearch.open(); } });
    return true;
  }
  function mk(id, icon, label, fn) { var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'hb-btn'; b.setAttribute('aria-label', label); b.innerHTML = '<span>' + icon + '</span><span class="hb-lb">' + label + '</span>'; b.addEventListener('click', fn); return b; }
  function quick() {
    var c = window.current, hubTab = { lost: '#ldQaTab', tickets: '#tcQaTab', dealboard: '#dlQaTab' }[c], el = null;
    if (hubTab) el = document.querySelector(hubTab);
    else if (c === 'day' || c === 'deals') { try { var f = document.getElementById(c === 'day' ? 'fDay' : 'fDeals'); el = f.contentDocument.getElementById('qaTab'); } catch (e) {} }
    else if (c === 'crm') el = document.querySelector('#crmView [data-a=new]');
    else if (c === 'tasks') el = document.querySelector('#tasksView [data-a=new]');
    if (el) el.click(); else if (window.hubLib) hubLib.toast('Nothing to add here');
  }
  function reveal() { var a = document.querySelector('#tabScroll .tab.active'), s = $('tabScroll'); if (a && s) { var l = a.offsetLeft - (s.clientWidth - a.offsetWidth) / 2; s.scrollTo({ left: Math.max(0, l), behavior: 'smooth' }); } }
  function toggle() {
    var m = $('toolsMenu'); if (m.classList.contains('open')) return m.classList.remove('open');
    m.innerHTML = ''; var narrow = !window.matchMedia('(min-width:1100px)').matches;
    function add(label, icon, fn, pinned) { var b = document.createElement('button'); b.type = 'button'; if (pinned) b.className = 'tl-pn'; b.innerHTML = '<span>' + icon + '</span><span>' + label + '</span>'; b.addEventListener('click', function () { m.classList.remove('open'); fn(); }); m.appendChild(b); return b; }
    if (narrow) {
      [['.st-open:not(.bk-btn):not(.cl-pill)', '✦'], ['.cl-pill', '☁'], ['#bkBackup', '⬇'], ['#bkRestore', '⬆'], ['#hbToday', '📅'], ['#hbPal', '🎨']].forEach(function (x) {
        var el = document.querySelector('#barRight ' + x[0]); if (el) add((el.textContent || '').replace(/\s+/g, ' ').trim().replace(/^[^\w]+/, '') || 'Tool', x[1], function () { el.click(); });
      });
      add('Settings', '⚙', function () { if (window.hubSettings) window.hubSettings.open(); });   // Round 49: right under Colours
      if (ITEMS.length) m.appendChild(document.createElement('hr'));
    } else { add('Settings', '⚙', function () { if (window.hubSettings) window.hubSettings.open(); }); m.appendChild(document.createElement('hr')); }
    var TH = (window.hubNavCfg && window.hubNavCfg.toolsHidden()) || [];
    var vis = ITEMS.filter(function (it) { var lb = typeof it.label === 'function' ? it.label() : it.label; if (/^Settings$/.test(lb)) return false; return !(TH.indexOf(window.hubNavCfg.itemLabel(it)) >= 0 && !/^(Customize sections|Settings)/.test(lb)); });
    var TC = window.hubToolsCfg; try { if (TC) vis = TC.order(vis); } catch (e) {}
    if (TC && vis.length > 12) { var q = document.createElement('input'); q.type = 'search'; q.className = 'tl-q'; q.placeholder = 'Find a tool…'; q.setAttribute('autocomplete', 'off'); q.addEventListener('input', function () { var t = q.value.trim().toLowerCase(); m.querySelectorAll('button[data-tl]').forEach(function (b) { b.style.display = !t || b.textContent.toLowerCase().indexOf(t) >= 0 ? '' : 'none'; }); }); m.appendChild(q); }
    vis.forEach(function (it) {
      var lb = typeof it.label === 'function' ? it.label() : it.label, nm = window.hubNavCfg.itemLabel(it), pn = false; try { pn = TC && TC.isPinned(nm); } catch (e) {}
      var b = add(lb, it.icon || '•', function () { try { if (TC) TC.bump(nm); } catch (e) {} it.fn(); }, pn); b.setAttribute('data-tl', '1');
    });
    m.classList.add('open');
  }
  // ---------- section order: hold and drag a tab, or use Customize ----------
  var OKEY = 'hub_order_v1';
  function loadOrder() { try { var o = JSON.parse(localStorage.getItem(OKEY)); if (o && Array.isArray(o.order)) return { order: o.order, hidden: Array.isArray(o.hidden) ? o.hidden : [] }; } catch (e) {} return { order: ['deals', 'lost', 'tickets', 'dashboard', 'day', 'dealboard', 'tasks', 'analytics'], hidden: [] }; }   // R170: new accounts start with the owner's tab order
  function saveOrder(o) { try { localStorage.setItem(OKEY, JSON.stringify({ v: 1, order: o.order, hidden: o.hidden })); } catch (e) {} }
  function tabs() { return Array.prototype.slice.call(document.querySelectorAll('#tabScroll .tab')); }
  function tabName(t) { return (t.textContent || '').replace(/\s*\d+\s*$/, '').trim(); }
  function applyOrder() {
    var o = loadOrder(), sc = $('tabScroll'); if (!sc) return; var all = tabs(), byT = {}; all.forEach(function (t) { byT[t.dataset.t] = t; });
    var seq = o.order.filter(function (k) { return byT[k]; }).concat(all.map(function (t) { return t.dataset.t; }).filter(function (k) { return o.order.indexOf(k) < 0; }));
    seq.forEach(function (k) { sc.appendChild(byT[k]); });
    all.forEach(function (t) { t.style.display = o.hidden.indexOf(t.dataset.t) >= 0 && !t.classList.contains('active') ? 'none' : ''; });
    window.dispatchEvent(new Event('resize'));
  }
  function currentOrder() { return tabs().map(function (t) { return t.dataset.t; }); }
  function enableDrag() {
    var sc = $('tabScroll'); if (!sc || sc._drag) return; sc._drag = 1;
    var T = null, timer = 0, sx = 0, active = false, justDragged = false, touch = false;
    function start(t) { active = true; T = t; t.classList.add('dragging'); sc.classList.add('dragging'); try { navigator.vibrate && navigator.vibrate(15); } catch (e) {} }
    function move(x) {
      if (!active) return; var all = tabs(), r = sc.getBoundingClientRect();
      if (x < r.left + 40) sc.scrollLeft -= 10; else if (x > r.right - 40) sc.scrollLeft += 10;
      var idx = all.indexOf(T), prev = all[idx - 1], next = all[idx + 1];
      if (next && x > next.getBoundingClientRect().left + next.offsetWidth / 2) sc.insertBefore(T, next.nextSibling);
      else if (prev && x < prev.getBoundingClientRect().left + prev.offsetWidth / 2) sc.insertBefore(T, prev);
      window.dispatchEvent(new Event('resize'));
    }
    function end() { clearTimeout(timer); if (active) { var o = loadOrder(); o.order = currentOrder(); saveOrder(o); justDragged = true; setTimeout(function () { justDragged = false; }, 350); } if (T) T.classList.remove('dragging'); sc.classList.remove('dragging'); active = false; T = null; }
    sc.addEventListener('touchstart', function (e) { var t = e.target.closest('.tab'); if (!t) return; touch = true; sx = e.touches[0].clientX; clearTimeout(timer); timer = setTimeout(function () { start(t); }, 420); }, { passive: true });
    sc.addEventListener('touchmove', function (e) { if (active) { e.preventDefault(); move(e.touches[0].clientX); } else if (Math.abs(e.touches[0].clientX - sx) > 8) clearTimeout(timer); }, { passive: false });
    sc.addEventListener('touchend', end); sc.addEventListener('touchcancel', end);
    sc.addEventListener('mousedown', function (e) { if (touch || e.button !== 0) return; var t = e.target.closest('.tab'); if (!t) return; sx = e.clientX; var h = function (ev) { if (!active && Math.abs(ev.clientX - sx) > 8) start(t); if (active) move(ev.clientX); }, u = function () { document.removeEventListener('mousemove', h); document.removeEventListener('mouseup', u); end(); }; document.addEventListener('mousemove', h); document.addEventListener('mouseup', u); });
    sc.addEventListener('click', function (e) { if (justDragged || active) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  // ---------- Round 30: Customize pop-up for ALL navigation menus (side menu, top bar, Tools menu) ----------
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SKEY = 'hub_order_side_v1', TKEY = 'hub_tools_hidden_v1';
  function lj(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function sj(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var SIDE_DEF = ['day', 'dashboard', 'analytics', 'reports', 'tasks', 'dealboard', 'deals', 'lost', 'crm', 'tickets', 'hr'];
  function loadSide() { var o = lj(SKEY, null); return { order: o && Array.isArray(o.order) ? o.order : [], hidden: o && Array.isArray(o.hidden) ? o.hidden : [] }; }
  function saveSide(o) { sj(SKEY, { v: 1, order: o.order, hidden: o.hidden }); try { if (window.hubNav && window.hubNav.refresh) window.hubNav.refresh(); } catch (e) {} }
  function toolsHidden() { var a = lj(TKEY, []); return Array.isArray(a) ? a : []; }
  function itemLabel(it) { try { return String(typeof it.label === 'function' ? it.label() : it.label).replace(/\s*\(last:.*$/, '').replace(/\s*\(on\)$/, ''); } catch (e) { return ''; } }
  window.hubNavCfg = { loadSide: loadSide, saveSide: saveSide, SIDE_DEF: SIDE_DEF, toolsHidden: toolsHidden, itemLabel: itemLabel };
  function customize(startTab) {
    var top = loadOrder(); top.order = currentOrder(); var side = loadSide(), tabsByT = {}; tabs().forEach(function (t) { tabsByT[t.dataset.t] = t; });
    var which = startTab === 'side' || startTab === 'tools' ? startTab : 'top';
    var seqSide = side.order.filter(function (k) { return k === 'hr' || tabsByT[k]; }); SIDE_DEF.forEach(function (k) { if ((k === 'hr' || tabsByT[k]) && seqSide.indexOf(k) < 0) seqSide.push(k); }); Object.keys(tabsByT).forEach(function (k) { if (seqSide.indexOf(k) < 0) seqSide.push(k); });
    var th = toolsHidden(), moved = side.order.length > 0;
    var tools = (window.hubToolsItems || []).map(itemLabel).filter(function (l) { return l && !/^(Customize sections|Settings)/.test(l); });
    var api = hubKit.popup({ title: 'Customize sections', sub: 'Choose what each menu shows and in what order. Switch a section off to remove it from that menu; switch it on to add it back. Hidden sections stay reachable from Search.', html: '<div class="cz-tabs" role="tablist"><button type="button" data-zt="side">Side menu</button><button type="button" data-zt="top">Top bar</button><button type="button" data-zt="tools">Tools menu</button></div><div id="czL"></div>', foot: '<button type="button" class="kt-btn" data-z="reset">Reset this menu</button><button type="button" class="kt-btn p" data-z="done">Done</button>' });
    function nm(k) { return k === 'hr' ? 'HR & Time' : k === 'dealboard' ? 'Deals' : tabsByT[k] ? tabName(tabsByT[k]) : k; }
    function sw(z, k, on) { return '<label class="cz-sw" title="' + (on ? 'Shown — switch off to remove' : 'Hidden — switch on to add') + '"><input type="checkbox" data-z="' + z + '" data-k="' + String(k).replace(/"/g, '&quot;') + '"' + (on ? ' checked' : '') + '><i></i><span>' + (on ? 'Shown' : 'Hidden') + '</span></label>'; }
    function mv(i, n) { return '<button type="button" class="kt-btn" data-z="up" data-i="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Move up">↑</button> <button type="button" class="kt-btn" data-z="down" data-i="' + i + '"' + (i < n - 1 ? '' : ' disabled') + ' aria-label="Move down">↓</button>'; }
    function paint() {
      api.pop.querySelectorAll('[data-zt]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-zt') === which); b.setAttribute('aria-selected', b.getAttribute('data-zt') === which ? 'true' : 'false'); });
      var h = '';
      if (which === 'side') h = seqSide.map(function (k, i) { return '<div class="kt-row"><div class="kt-m"><b>' + esc(nm(k)) + '</b></div><div class="kt-s">' + mv(i, seqSide.length) + sw('vs', k, side.hidden.indexOf(k) < 0) + '</div></div>'; }).join('');
      else if (which === 'top') h = top.order.map(function (k, i) { return '<div class="kt-row"><div class="kt-m"><b>' + esc(tabName(tabsByT[k])) + '</b></div><div class="kt-s">' + mv(i, top.order.length) + sw('vt', k, top.hidden.indexOf(k) < 0) + '</div></div>'; }).join('') + '<div class="tp-hint" style="margin-top:8px">You can also hold and drag a tab in the top bar.</div>';
      else h = tools.map(function (l) { return '<div class="kt-row"><div class="kt-m"><b>' + esc(l) + '</b></div><div class="kt-s">' + sw('vo', l, th.indexOf(l) < 0) + '</div></div>'; }).join('') + '<div class="tp-hint" style="margin-top:8px">“Customize sections” always stays in the Tools menu.</div>';
      api.body.querySelector('#czL').innerHTML = h;
    }
    paint();
    api.pop.addEventListener('click', function (e) {
      var t = e.target.closest('[data-zt]'); if (t) { which = t.getAttribute('data-zt'); return paint(); }
    });
    api.pop.addEventListener('change', function (e) {
      var b = e.target.closest('[data-z]'); if (!b) return; var z = b.getAttribute('data-z'), k = b.getAttribute('data-k'), on = b.checked, ix;
      if (z === 'vs') { ix = side.hidden.indexOf(k); if (on) { if (ix >= 0) side.hidden.splice(ix, 1); } else if (ix < 0) side.hidden.push(k); if (moved) side.order = seqSide.slice(); saveSide(side); }
      else if (z === 'vt') { ix = top.hidden.indexOf(k); if (on) { if (ix >= 0) top.hidden.splice(ix, 1); } else if (ix < 0) top.hidden.push(k); saveOrder(top); applyOrder(); }
      else if (z === 'vo') { ix = th.indexOf(k); if (on) { if (ix >= 0) th.splice(ix, 1); } else if (ix < 0) th.push(k); sj(TKEY, th); }
      else return; paint();
    });
    api.pop.addEventListener('click', function (e) {
      var b = e.target.closest('[data-z]'); if (!b || b.type === 'checkbox') return; var z = b.getAttribute('data-z'), i = +b.getAttribute('data-i'), arr = which === 'side' ? seqSide : top.order;
      if (z === 'up' && i > 0) { var t = arr[i]; arr[i] = arr[i - 1]; arr[i - 1] = t; }
      else if (z === 'down' && i < arr.length - 1) { var t2 = arr[i]; arr[i] = arr[i + 1]; arr[i + 1] = t2; }
      else if (z === 'reset') { if (which === 'side') { side = { order: [], hidden: [] }; moved = false; seqSide = SIDE_DEF.filter(function (k) { return k === 'hr' || tabsByT[k]; }); Object.keys(tabsByT).forEach(function (k) { if (seqSide.indexOf(k) < 0) seqSide.push(k); }); saveSide(side); } else if (which === 'top') { top.order = ['day', 'dashboard', 'analytics', 'deals', 'dealboard', 'lost', 'tickets', 'tasks'].filter(function (k) { return tabsByT[k]; }); top.hidden = []; saveOrder(top); applyOrder(); } else { th = []; sj(TKEY, th); } return paint(); }
      else if (z === 'done') return api.close();
      else return;
      if (which === 'side') { moved = true; side.order = seqSide.slice(); saveSide(side); } else { saveOrder(top); applyOrder(); }
      paint();
    });
  }
  window.hubCustomize = customize;
  var attached = false;
  function attach() {
    if (attached || !window.hubKit) return; attached = true;
    var more = function (k) { return { panel: k === 'ld' ? '.ld-more' : '.tc-more', key: k + 'x', label: '⋯ More', noChips: true }; };
    hubKit.filters('crmView', [{ panel: '.cm-filt', key: 'crm', keep: '.cm-seg' }, { panel: '.cm-tools', key: 'crmx', label: '⋯ Import / Export', noChips: true }]);
    hubKit.filters('lostView', [{ panel: '.ld-fsel', key: 'ld', label: '⚙ Filters & more', merge: '.ld-more', pop: true }]);
    hubKit.filters('ticketsView', [{ panel: '.tc-fsel', key: 'tc', label: '⚙ Filters & more', merge: '.tc-more', pop: true }]);
    hubKit.filters('dealsView', [{ panel: '.dl-fsel', key: 'dl', label: '⚙ Filters & more', merge: '.tc-more', pop: true }]);
    hubKit.filters('tasksView', [{ panel: '.tk-fsel', key: 'tk' }]);
  }
  function go() { build(); attach(); try { applyOrder(); enableDrag(); } catch (e) {} setTimeout(reveal, 200); }
  window.addEventListener('storage', function (e) { if (e.key === OKEY) applyOrder(); });
  window.hubApplyOrder = applyOrder;
  window.addEventListener('load', function () { setTimeout(go, 350); setTimeout(go, 1400); });
})();
