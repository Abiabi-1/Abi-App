// Round 49: tasks for deals without a HubSpot link (button + optional automatic switch)
(function () {
  'use strict';
  if (window.__hubR49) return; window.__hubR49 = true;
  var KEY = 'hub_hl_auto_v1', FOLDER = 'Add HubSpot link';
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 40); }
  function folderId() {
    if (!window.hubRules) return ''; var L = []; try { L = window.hubRules.folders() || []; } catch (e) {}
    var f = L.filter(function (x) { return x.name === FOLDER; })[0]; if (f) return f.id;
    try { f = window.hubRules.addFolder(FOLDER, null, '🔗'); return (f && f.id) || ''; } catch (e) { return ''; }
  }
  // one task per deal that has no HubSpot link; never twice for the same deal (a done task is not re-made)
  function run() {
    if (!window.hubDeals || !window.hubTasksAdd || !window.hubTasksOpenList) return 0;
    var fid = folderId(); if (!fid) return 0; var made = 0, have = {}, st = jget(KEY, {}) || {}, seen = st.seen || {};
    try { window.hubTasksOpenList(true).forEach(function (t) { have[t.id] = 1; }); } catch (e) {}
    var list = []; try { list = window.hubDeals.deals().list || []; } catch (e) {}
    list.forEach(function (d) {
      if (!d || !d.name || (d.links || []).length || d.__merged) return;
      if (['Closed Lost All', 'Churn'].indexOf(d.stage || '') >= 0) return;
      var id = 'hl-' + slug(d.name); if (!slug(d.name) || have[id] || seen[id]) return;
      window.hubTasksAdd({ id: id, title: 'Add HubSpot link – ' + d.name, notes: d.stage ? 'Stage: ' + d.stage : '', due: today(), time: '', remind: null, priority: 'normal', folder: fid, nums: [], created: Date.now(), auto: false, src: { kind: 'deal', deal: d.name, label: d.name } });
      seen[id] = 1; made++;
    });
    if (made) { st.seen = seen; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} try { window.hubTasksRefresh && window.hubTasksRefresh(); } catch (e) {} }
    return made;
  }
  function auto() { return !!(jget(KEY, {}) || {}).auto; }
  function setAuto(on) { var st = jget(KEY, {}) || {}; st.auto = !!on; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} if (on) run(); }
  setInterval(function () { if (auto()) run(); }, 60000); setTimeout(function () { if (auto()) run(); }, 6000);
  window.hubLinkTasks = { run: run, auto: auto, setAuto: setAuto };
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Tasks for deals without a HubSpot link', icon: '🔗', fn: function () { var n = run(); try { window.hubLib.toast(n ? n + ' task' + (n === 1 ? '' : 's') + ' made in “' + FOLDER + '”' : 'Every deal already has a link or a task'); } catch (e) {} } });
})();

;
// ===== Round 49: customizable navigation bar =====
// Phone (<= 820px): the navigation lives at the BOTTOM in one seamless bar (sections, Quick Add, Tools, Search...), bigger, and you choose what is in it.
// Computer: the top bar keeps every section tab, and you can also add any section action or tool next to Search.
// Each device keeps its own choice (phone and computer are stored separately), so a change made on one device only changes that device.
(function () {
  'use strict';
  if (window.__dock49) return; window.__dock49 = true;
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var MQ = window.matchMedia('(max-width:820px)');
  function phone() { return MQ.matches; }
  var KP = 'hub_dock_phone_v1', KC = 'hub_dock_pc_v1';
  var DEF_PHONE = ['secs', 'quick', 'menu', 'search'], DEF_PC = [], OLD_PHONE = ['sec:day', 'sec:dealboard', 'quick', 'sec:tasks', 'menu', 'search'];   // Round 50: the first entry is the whole original top bar (every section tab)
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load(isPhone) { var o = jget(isPhone ? KP : KC, null); if (isPhone && o && Array.isArray(o.items) && o.items.join('|') === OLD_PHONE.join('|')) o = null; return o && Array.isArray(o.items) ? o.items.slice() : (isPhone ? DEF_PHONE : DEF_PC).slice(); }
  function save(isPhone, items) { jset(isPhone ? KP : KC, { v: 1, items: items }); draw(); }
  var P = {
    day: 'M9 4h6l1 2h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3zM9 13l2 2 4-4', dashboard: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z', analytics: 'M4 20V10M9.5 20V4M15 20v-8M20.5 20V7',
    deals: 'M5 12.5l4.2 4.2L19 7', dealboard: 'M3 12l5-5 4 3 4-3 5 5-6 6h-6zM8 12l3 2', tasks: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2', lost: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9 9l6 6M15 9l-6 6',
    tickets: 'M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z', crm: 'M16 8a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0zM5 20c0-3.3 3.1-5 7-5s7 1.7 7 5',
    hr: 'M9 8m-3.2 0a3.2 3.2 0 1 0 6.4 0 3.2 3.2 0 1 0-6.4 0M3 20c0-3 2.7-5 6-5s6 2 6 5M17 6a3 3 0 0 1 0 6M21 20c0-2.3-1.4-4-3.5-4.7',
    quick: 'M12 5v14M5 12h14', dayqa: 'M13 3L5 14h6l-1 7 8-11h-6z', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', menu: 'M4 7h16M4 12h16M4 17h16',
    sync: 'M20 16.5a4.5 4.5 0 0 0-1.5-8.7A6 6 0 0 0 7 9a4 4 0 0 0 .5 8h12.5', settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 13a7.6 7.6 0 0 0 0-2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.7-1L15 3.5h-4l-.4 2.6a7 7 0 0 0-1.7 1l-2.3-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7 7 0 0 0 1.7-1l2.3 1 2-3.4z',
    tools: 'M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2 6.8 20.5l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.5-.6-.6-2.5z', pal: 'M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.1-1.4-1.1-2.5 0-1 .8-1.6 1.9-1.6H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3z', today: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M9 3v4M15 3v4'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (P[k] || 'M5 12h14') + '"/></svg>'; }
  function tabs() { return Array.prototype.slice.call(document.querySelectorAll('#tabScroll .tab')); }
  function nm(t) { return (t.textContent || '').replace(/\s*\d+\s*$/, '').trim(); }
  var SHORT = { day: 'Day End', dealboard: 'Deals', deals: 'Won', lost: 'Lost', dashboard: 'Dashboard', analytics: 'Analytics', tickets: 'Tickets', tasks: 'Tasks', crm: 'Contacts', hr: 'HR' };
  function itemLabel(it) { try { return window.hubNavCfg ? window.hubNavCfg.itemLabel(it) : String(typeof it.label === 'function' ? it.label() : it.label); } catch (e) { return ''; } }
  // everything that can sit in the bar
  function catalog() {
    var out = [], seen = {};
    tabs().forEach(function (t) { var k = t.dataset.t; out.push({ id: 'sec:' + k, g: 'Sections', label: SHORT[k] || nm(t), full: k === 'dealboard' ? 'Deals' : nm(t), ico: svg(k in P ? k : 'deals'), badge: function () { var b = t.querySelector('.badge'); return b ? b.textContent.trim() : ''; }, on: function () { return window.current === k && !document.documentElement.classList.contains('hr-lock'); }, run: function () { try { if (document.documentElement.classList.contains('hr-lock') && window.hubHR) window.hubHR.close(); window.hubShow(k); } catch (e) {} } }); seen['sec:' + k] = 1; });
    out.push({ id: 'secs', g: 'Sections', label: 'All sections', full: 'All sections (scrolling, same as the top bar)', ico: svg('dealboard'), run: function () {} });
    if (window.hubHR) out.push({ id: 'sec:hr', g: 'Sections', label: 'HR', full: 'HR & Time', ico: svg('hr'), on: function () { return document.documentElement.classList.contains('hr-lock'); }, run: function () { try { window.hubHR.open(); } catch (e) {} } });
    out.push({ id: 'quick', g: 'Actions', label: 'Quick Add', full: 'Quick Add (this section)', ico: svg('quick'), run: function () { var b = $('hbQuick'); if (b) b.click(); } });
    out.push({ id: 'dayqa', g: 'Actions', label: 'Day End add', full: 'Day End Quick Add (from anywhere)', ico: svg('dayqa'), run: function () { if (window.hubOpenDayQA) window.hubOpenDayQA(); } });
    out.push({ id: 'search', g: 'Actions', label: 'Search', full: 'Search everything', ico: svg('search'), run: function () { if (window.hubSearch) window.hubSearch.open(); } });
    out.push({ id: 'menu', g: 'Actions', label: 'Menu', full: 'Menu (all sections)', ico: svg('menu'), run: function () { if (window.hubNav) window.hubNav.open(); } });
    out.push({ id: 'tools', g: 'Actions', label: 'Tools', full: 'Tools menu', ico: svg('tools'), run: function () { var b = $('hbTools'); if (b) b.click(); } });
    out.push({ id: 'sync', g: 'Actions', label: 'Sync', full: 'Sync status', ico: svg('sync'), run: function () { var b = $('cloudPill'); if (b) b.click(); } });
    out.push({ id: 'settings', g: 'Actions', label: 'Settings', full: 'Settings', ico: svg('settings'), run: function () { if (window.hubSettings) window.hubSettings.open(); } });
    out.push({ id: 'pal', g: 'Actions', label: 'Colours', full: 'Colours', ico: svg('pal'), run: function () { var b = $('hbPal'); if (b) b.click(); } });
    out.push({ id: 'today', g: 'Actions', label: 'Today', full: 'Today', ico: svg('today'), run: function () { var b = $('hbToday'); if (b) b.click(); } });
    (window.hubToolsItems || []).forEach(function (it) {
      var l = itemLabel(it); if (!l || /^(Settings|Customize sections)$/.test(l)) return; var id = 'tool:' + l; if (seen[id]) return; seen[id] = 1;
      out.push({ id: id, g: 'Tools', label: l.length > 12 ? l.slice(0, 11) + '…' : l, full: l, ico: '<span class="dk-em">' + esc(it.icon || '•') + '</span>', run: function () { try { it.fn(); } catch (e) {} } });
    });
    return out;
  }
  function byId() { var m = {}; catalog().forEach(function (c) { m[c.id] = c; }); return m; }
  // ---- the bar ----
  var dock = null, pcBox = null, drawing = false;
  function btn(c, cls) {
    var b = '';
    try { b = c.badge ? c.badge() : ''; } catch (e) {}
    return '<button type="button" class="' + cls + (c.on && c.on() ? ' on' : '') + '" data-dk="' + esc(c.id) + '" aria-label="' + esc(c.full || c.label) + '"><span class="dk-ic">' + c.ico + '</span><span class="dk-lb">' + esc(c.label) + '</span>' + (b && b !== '0' ? '<em class="dk-bd">' + esc(b) + '</em>' : '') + (c.id === 'menu' ? '<i class="dk-sy" id="dkSy"></i>' : '') + '</button>';
  }
  function draw() {
    if (drawing) return; drawing = true;
    try {
      var M = byId(), pm = phone(), items = load(pm).map(function (id) { return M[id]; }).filter(Boolean);
      document.body.classList.toggle('dk49', pm); try { document.body.setAttribute('data-cur', window.current || ''); } catch (e) {}
      if (pm) {
        if (!dock) { dock = document.createElement('nav'); dock.id = 'dock49'; dock.setAttribute('aria-label', 'Navigation'); document.body.appendChild(dock); bindDock(dock); }
        var sc = [], pn = [], seen = {};
        function addSec(c) { if (c && !seen[c.id]) { seen[c.id] = 1; sc.push(c); } }
        load(pm).forEach(function (id) {
          if (id === 'secs') { tabs().forEach(function (t) { if (t.style.display === 'none' && !t.classList.contains('active')) return; addSec(M['sec:' + t.dataset.t]); }); }
          else if (/^sec:/.test(id)) addSec(M[id]);
          else if (M[id] && !seen[id]) { seen[id] = 1; pn.push(M[id]); }
        });
        var h = '<div class="dk-sc">' + sc.map(function (c) { return btn(c, 'dk-i dk-s'); }).join('') + '</div><div class="dk-pn">' + pn.map(function (c) { return btn(c, 'dk-i' + (c.id === 'quick' || c.id === 'dayqa' ? ' dk-q' : '')); }).join('') + '</div>';
        if (!sc.length && !pn.length) h = '<span class="dk-e">Press and hold to choose what goes here</span>';
        if (dock._h !== h) { var sl = dock.querySelector('.dk-sc'), left = sl ? sl.scrollLeft : 0; dock.innerHTML = h; dock._h = h; sl = dock.querySelector('.dk-sc'); if (sl) sl.scrollLeft = left; }
        var sl2 = dock.querySelector('.dk-sc'), on = sl2 && sl2.querySelector('.dk-i.on');
        if (on && dock._act !== on.getAttribute('data-dk')) { dock._act = on.getAttribute('data-dk'); try { sl2.scrollLeft = Math.max(0, on.offsetLeft - (sl2.clientWidth - on.offsetWidth) / 2); } catch (e) {} }
        dock.style.display = '';
        var cp = $('cloudPill'), dot = $('dkSy'); if (dot && cp) dot.className = 'dk-sy ' + (/ok|synced|on/i.test(cp.className) ? 'ok' : /err|off|fail/i.test(cp.className) ? 'bad' : '');
        if (pcBox) pcBox.style.display = 'none';
      } else {
        if (dock) dock.style.display = 'none';
        var right = $('barRight'); if (!right) return;
        if (!pcBox) { pcBox = document.createElement('span'); pcBox.id = 'dk49pc'; right.insertBefore(pcBox, $('hbSearch') || right.firstChild); bindDock(pcBox); }
        var ph = items.map(function (c) { return btn(c, 'hb-btn dk-pc'); }).join(''); if (pcBox._h !== ph) { pcBox.innerHTML = ph; pcBox._h = ph; }
        pcBox.style.display = items.length ? 'contents' : 'none';
      }
    } finally { drawing = false; }
  }
  function bindDock(el) {
    var timer = 0, held = false, sx = 0, sy = 0;
    el.addEventListener('click', function (e) {
      if (held) { held = false; e.preventDefault(); return; }
      var b = e.target.closest('[data-dk]'); if (!b) return; var c = byId()[b.getAttribute('data-dk')]; if (!c) return;
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) {}
      c.run(); setTimeout(draw, 80);
    });
    el.addEventListener('contextmenu', function (e) { if (el === dock) e.preventDefault(); });
    if (el === dock) {
      el.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; held = false; clearTimeout(timer); timer = setTimeout(function () { held = true; try { navigator.vibrate && navigator.vibrate(18); } catch (x) {} customize(); }, 650); }, { passive: true });
      el.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) clearTimeout(timer); }, { passive: true });
      el.addEventListener('touchend', function () { clearTimeout(timer); setTimeout(function () { held = false; }, 60); }); el.addEventListener('touchcancel', function () { clearTimeout(timer); });
    }
  }
  // ---- customise pop-up ----
  var api = null;
  function customize(forPhone) {
    if (!window.hubKit) return; var isPhone = forPhone == null ? phone() : !!forPhone;
    if (api && api.el && api.el.parentNode) api.close();
    var items = load(isPhone), M = byId();
    function paint() {
      var cat = catalog().filter(function (c) { return isPhone || c.g !== 'Sections'; }), inBar = items.filter(function (id) { return M[id]; });
      var h = '<p class="dk-note">' + (isPhone ? 'This is the bottom bar of this phone.' : 'These sit in the top bar of this computer, next to Search. Sections already have their own tabs: show, hide and reorder them with “Top bar sections”.') + ' Each device keeps its own bar.</p>' +
        '<div class="dk-cz"><b>In the bar</b>' + (inBar.length ? inBar.map(function (id, i) { var c = M[id]; return '<div class="dk-r"><span class="dk-rl">' + (c.ico || '') + '<span>' + esc(c.full || c.label) + '</span></span><span class="dk-rb"><button type="button" data-z="up|' + i + '" aria-label="Move up"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-z="dn|' + i + '" aria-label="Move down"' + (i < inBar.length - 1 ? '' : ' disabled') + '>↓</button><button type="button" data-z="rm|' + i + '" aria-label="Remove">✕</button></span></div>'; }).join('') : '<div class="dk-0">Nothing yet</div>') + '</div>';
      ['Sections', 'Actions', 'Tools'].forEach(function (g) {
        var l = cat.filter(function (c) { return c.g === g && inBar.indexOf(c.id) < 0; }); if (!l.length) return;
        h += '<div class="dk-cz"><b>Add ' + g.toLowerCase() + '</b><div class="dk-add">' + l.map(function (c) { return '<button type="button" data-z="add|' + esc(c.id) + '">+ ' + esc(c.full || c.label) + '</button>'; }).join('') + '</div></div>';
      });
      h += '<div class="dk-ft">' + (!isPhone ? '<button type="button" data-z="secs">Top bar sections…</button>' : '') + '<button type="button" data-z="reset">Reset this bar</button><button type="button" data-z="done" class="p">Done</button></div>';
      api.el.querySelector('.dk-body').innerHTML = h;
    }
    api = window.hubKit.popup({ title: isPhone ? 'Bottom bar' : 'Top bar extras', sub: 'Add any section or tool, and put them in the order you like', html: '<div class="dk-body"></div>' });
    paint();
    api.pop.addEventListener('click', function (e) {
      var b = e.target.closest('[data-z]'); if (!b) return; var p = b.getAttribute('data-z').split('|'), k = p[0], i = +p[1];
      if (k === 'up' && i > 0) items.splice(i - 1, 0, items.splice(i, 1)[0]);
      else if (k === 'dn' && i < items.length - 1) items.splice(i + 1, 0, items.splice(i, 1)[0]);
      else if (k === 'rm') items.splice(i, 1);
      else if (k === 'add') { if (items.indexOf(p[1]) < 0) items.push(p[1]); }
      else if (k === 'reset') items = (isPhone ? DEF_PHONE : DEF_PC).slice();
      else if (k === 'secs') { api.close(); if (window.hubCustomizeOrig) window.hubCustomizeOrig('top'); return; }
      else if (k === 'done') { api.close(); return; }
      save(isPhone, items); paint();
    });
  }
  function init() {
    var css = document.createElement('style'); css.id = 'dk49Style';
    css.textContent = [
      '#dock49{display:none}',
      '.dk-em{font-size:21px;line-height:24px;display:inline-block;width:24px;text-align:center}',
      '.dk-pc{position:relative}.dk-pc .dk-ic svg{width:18px;height:18px}.dk-pc .dk-em{font-size:16px;line-height:18px;width:18px}.dk-pc.on{color:var(--accent)}.dk-pc .dk-ic{display:inline-flex}.dk-pc .dk-lb{margin-left:5px;font-size:.78rem}',
      '.dk-bd{position:absolute;top:2px;right:2px;font-style:normal;font-size:.6rem;font-weight:700;background:var(--accent);color:#fff;border-radius:99px;min-width:16px;padding:1px 4px;text-align:center;line-height:1.3}',
      '.dk-note{font-size:.8rem;opacity:.75;margin:0 0 10px}.dk-cz{margin:10px 0}.dk-cz>b{display:block;font-size:.8rem;margin-bottom:6px}.dk-0{opacity:.55;font-size:.8rem}',
      '.dk-r{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:1px solid var(--border);border-radius:10px;margin-bottom:5px;background:var(--bg)}.dk-rl{display:flex;align-items:center;gap:10px;min-width:0;font-size:.86rem}.dk-rl svg{width:20px;height:20px;flex:none}.dk-rl span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.dk-rb{display:flex;gap:4px;flex:none}.dk-rb button,.dk-add button,.dk-ft button{font:600 .78rem inherit;font-family:inherit;color:var(--text);background:var(--bar);border:1px solid var(--border);border-radius:99px;padding:7px 12px;cursor:pointer;min-height:34px}.dk-rb button{padding:6px 10px;min-width:34px}.dk-rb button:disabled{opacity:.35}',
      '.dk-add{display:flex;flex-wrap:wrap;gap:6px}.dk-ft{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;justify-content:flex-end}.dk-ft .p{background:var(--accent);border-color:var(--accent);color:#fff}',
      '@media (max-width:820px){',
      ' html{--dk-h:calc(68px + env(safe-area-inset-bottom))}',
      ' body.dk49 #bar,body.dk49 #hbFab,html[class] body.dk49 #m41Bar,html.m41-bar:not(.hb-onehand) body.dk49 #m41Bar{display:none!important}',
      ' body.dk49 #frames{top:env(safe-area-inset-top,0px)!important;bottom:var(--dk-h)!important}',
      ' body.dk49 #hbMoon:not(.moved){bottom:calc(var(--dk-h) + 8px)}',
      ' body.dk49 .bk-toast{bottom:calc(var(--dk-h) + 12px)!important}',
      ' #dock49{position:fixed;left:0;right:0;bottom:0;height:var(--dk-h);z-index:47;display:flex;align-items:stretch;gap:2px;padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:linear-gradient(0deg,var(--bg) 62%,rgba(0,0,0,0));-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overflow:hidden}',
      ' #dock49 .dk-sc{flex:1 1 auto;min-width:0;display:flex;align-items:stretch;gap:2px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scroll-snap-type:x proximity;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 22px),transparent)}',
      ' #dock49 .dk-sc::-webkit-scrollbar{display:none}#dock49 .dk-sc .dk-i{flex:0 0 auto;min-width:64px;max-width:none;padding:4px 8px;scroll-snap-align:center}',
      ' #dock49 .dk-pn{flex:0 0 auto;display:flex;align-items:stretch;gap:2px}#dock49 .dk-pn .dk-i{flex:0 0 auto;min-width:56px;max-width:80px}',
      ' #dock49::-webkit-scrollbar{display:none}',
      ' #dock49::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(var(--accent-rgb),.55) 22%,rgba(var(--accent-rgb),.55) 78%,transparent);opacity:.7;pointer-events:none}',
      ' #dock49 .dk-i{position:relative;flex:1 0 0;min-width:58px;max-width:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:transparent;border:0;border-radius:16px;color:var(--text2,var(--text));opacity:.86;font:inherit;font-family:inherit;padding:4px 2px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .2s,color .2s}',
      ' #dock49 .dk-i .dk-lb{font-size:.68rem;font-weight:600;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;line-height:1.1}',
      ' #dock49 .dk-i svg{width:26px;height:26px}#dock49 .dk-em{font-size:23px}',
      ' #dock49 .dk-i:active{background:radial-gradient(ellipse 70% 80% at 50% 50%,rgba(var(--t1-rgb),.32),rgba(var(--t1-rgb),0) 100%)}',
      ' #dock49 .dk-i.on{color:var(--on-t,#fff);opacity:1;background:radial-gradient(ellipse 66% 72% at 50% 50%,rgba(var(--t1-rgb),.5),rgba(var(--t1-rgb),.2) 55%,rgba(var(--t1-rgb),0) 100%)}',
      ' html[data-theme="light"] #dock49 .dk-i.on{color:var(--accent);background:rgba(var(--accent-rgb),.12)}',
      ' #dock49 .dk-i.on .dk-lb{text-shadow:0 0 10px rgba(var(--t2-rgb),.7)}',
      ' #dock49 .dk-q .dk-ic{width:46px;height:46px;margin-top:-14px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--accent,#e12a39),var(--accent2,#860a1a));color:#fff;box-shadow:0 6px 18px rgba(var(--accent-rgb),.45),0 0 0 4px var(--bg)}',
      ' #dock49 .dk-q{opacity:1;color:var(--text)}#dock49 .dk-q .dk-lb{margin-top:-1px}',
      ' #dock49 .dk-bd{top:0;right:50%;margin-right:-24px}',
      ' #dock49 .dk-sy{position:absolute;top:5px;right:calc(50% - 20px);width:8px;height:8px;border-radius:50%;background:transparent}#dock49 .dk-sy.ok{background:#3ecf6a}#dock49 .dk-sy.bad{background:#ff5a5a}',
      ' #dock49 .dk-e{margin:auto;font-size:.76rem;opacity:.6}',
      ' body.qa-sheet-on #dock49,body.nv-open #dock49{visibility:hidden}',
      ' body.dk49[data-cur="day"] #hbNight,body.dk49 #hbSky{display:none!important}',
      ' #toolsMenu{position:fixed!important;left:8px!important;right:8px!important;top:auto!important;bottom:calc(var(--dk-h) + 6px)!important;width:auto!important;max-height:68vh!important;overflow:auto;border-radius:18px!important;z-index:6950}',
      '}'
    ].join('\n');
    document.head.appendChild(css);
    // Settings button next to Colours in the computer top bar
    function addSettingsBtn() {
      var pal = $('hbPal'), right = $('barRight'); if (!right || $('hbSettings')) return !!$('hbSettings'); if (!pal) return false;
      var b = document.createElement('button'); b.type = 'button'; b.id = 'hbSettings'; b.className = 'hb-btn'; b.title = 'Settings (Ctrl+,)'; b.setAttribute('aria-label', 'Settings'); b.innerHTML = '<span>' + svg('settings').replace('width="24" height="24"', 'width="16" height="16"') + '</span><span class="hb-lb">Settings</span>';
      b.addEventListener('click', function () { if (window.hubSettings) window.hubSettings.open(); });
      right.insertBefore(b, pal.nextSibling); return true;
    }
    var tries = 0, iv = setInterval(function () { tries++; addSettingsBtn(); draw(); if (tries > 20) clearInterval(iv); }, 600);
    var hs = window.hubShow; if (hs && !hs.__dk) { window.hubShow = function () { var r = hs.apply(this, arguments); setTimeout(draw, 60); return r; }; window.hubShow.__dk = 1; }
    if (MQ.addEventListener) MQ.addEventListener('change', function () { dock && (dock._h = ''); pcBox && (pcBox._h = ''); draw(); }); else if (MQ.addListener) MQ.addListener(draw);
    window.addEventListener('resize', function () { draw(); });
    setInterval(draw, 2500);
    // Customize sections stays reachable; 'dock' opens this editor
    var hc = window.hubCustomize; if (hc && !hc.__dk) { window.hubCustomizeOrig = hc; window.hubCustomize = function (w) { if (w === 'dock' || w === 'dockpc') return customize(w === 'dock' ? true : false); return hc.apply(this, arguments); }; window.hubCustomize.__dk = 1; }
    draw();
  }
  window.hubDock = { customize: customize, draw: draw, items: function () { return load(phone()); }, set: function (items, isPhone) { save(isPhone == null ? phone() : isPhone, items); }, catalog: catalog };
  window.addEventListener('load', function () { setTimeout(init, 900); });
})();

;
// Round 52: stage tab strip for boards (phone) – follows the swipe, jumps on tap; type tab strip keeps its active tab in view.
(function () {
  'use strict';
  var VIEWS = ['ticketsView'];   // Deals already has its own stage jump chips (.cm-jump)
  function phone() { return window.matchMedia && window.matchMedia('(max-width:820px)').matches; }
  function cnt(col) { return col.querySelectorAll('.cm-pc').length; }
  function nm(col) { var b = col.querySelector('.cm-colh b'); return b ? b.textContent : (col.getAttribute('data-col') || ''); }
  function build(v) {
    var board = v.querySelector('.cm-board'); if (!board) return;
    var old = v.querySelector('.stt52');
    var cols = [].slice.call(board.querySelectorAll(':scope>.cm-col'));
    var sig = cols.map(function (c) { return nm(c) + ':' + cnt(c); }).join('|');
    if (old && old.getAttribute('data-sig') === sig && old.nextElementSibling === board) return;
    if (old) old.remove();
    var s = document.createElement('div'); s.className = 'stt52'; s.setAttribute('data-sig', sig); s.setAttribute('role', 'tablist');
    s.innerHTML = cols.map(function (c, i) { return '<button type="button" role="tab" data-i="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + nm(c).replace(/</g, '&lt;') + '<em>' + cnt(c) + '</em></button>'; }).join('');
    board.parentNode.insertBefore(s, board);
    function mark(i) { [].forEach.call(s.children, function (b, k) { b.classList.toggle('on', k === i); }); var b = s.children[i]; if (b && s.scrollTo) s.scrollTo({ left: b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }
    s.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (!b) return; var c = cols[+b.getAttribute('data-i')]; if (!c) return; board.scrollTo({ left: c.offsetLeft - board.offsetLeft - (board.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); mark(+b.getAttribute('data-i')); });
    var tm; board.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(function () { var mid = board.scrollLeft + board.clientWidth / 2, best = 0, bd = 1e9; cols.forEach(function (c, i) { var d = Math.abs(c.offsetLeft - board.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }); mark(best); }, 60); }, { passive: true });
  }
  function typeTabs(v) { var on = v.querySelector('.tt-row:not(.tt-sub) .tt-chip.on'); if (on && on.scrollIntoView) { var r = on.parentNode; r.scrollLeft = on.offsetLeft - (r.clientWidth - on.offsetWidth) / 2; } }
  function run(v) { try { if (phone()) build(v); else { var o = v.querySelector('.stt52'); if (o) o.remove(); } typeTabs(v); } catch (e) {} }
  function init() {
    VIEWS.forEach(function (id) {
      var v = document.getElementById(id); if (!v) return;
      var busy = false, mo = new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { busy = false; run(v); }, 30); });
      mo.observe(v, { childList: true, subtree: true });
      run(v);
    });
    window.addEventListener('resize', function () { VIEWS.forEach(function (id) { var v = document.getElementById(id); if (v) run(v); }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
