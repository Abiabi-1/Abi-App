
// ===== Navigation drawer: menu button on the left opens every section, grouped; follows your section order =====
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var GROUPS = [['Today', ['day', 'dashboard', 'tasks']], ['Sales', ['dealboard', 'tickets', 'deals']], ['Insights', ['analytics', 'reports']], ['Records', ['crm', 'lost']]];   // R167: grouped like a back-office app
  var ICON = {day: 'M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1zM8 6H6.5A1.5 1.5 0 0 0 5 7.5v12A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 17.5 6H16M9 14l2 2 4-4.5', dashboard: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5zM13 5.5A1.5 1.5 0 0 1 14.5 4h4A1.5 1.5 0 0 1 20 5.5v2A1.5 1.5 0 0 1 18.5 9h-4A1.5 1.5 0 0 1 13 7.5zM13 13.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5zM4 15.5A1.5 1.5 0 0 1 5.5 14h4a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5z', analytics: 'M4 20h16M7 16v-5M12 16V5M17 16v-8', reports: 'M7 3h7l5 5v11.5A1.5 1.5 0 0 1 17.5 21h-10A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3zM14 3v5h5M9 13h6M9 17h6M9 9h2', deals: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1.5A2.5 2.5 0 0 0 7.5 10H8M16 6h3v1.5a2.5 2.5 0 0 1-2.5 2.5H16M12 13v4M9 20h6M10 17h4', dealboard: 'M5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4zM9 8v8M12.5 8v5M16 8v3', lost: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9 9l6 6M15 9l-6 6', tickets: 'M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4zM14 6v12', crm: 'M12 5a3.6 3.6 0 1 0 0 7.2A3.6 3.6 0 0 0 12 5zM4.5 20c.8-3.6 3.6-5.4 7.5-5.4s6.7 1.8 7.5 5.4', tasks: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM8.5 12.3l2.4 2.4 4.6-5'};
  var CH = {}, EXPK = 'nav_exp_v1';
  function isExp() { try { return localStorage.getItem(EXPK) !== '0'; } catch (e) { return true; } }
  function setExp(v) { try { localStorage.setItem(EXPK, v ? '1' : '0'); } catch (e) {} }
  function tabs() { return Array.prototype.slice.call(document.querySelectorAll('#tabScroll .tab')); }
  function nameOf(t) { return (t.textContent || '').replace(/\s*\d+\s*$/, '').trim(); }
  function badge(t) { var b = t.querySelector('.badge'); return b ? b.textContent.trim() : ''; }
  function ordered() { var all = tabs(), by = {}; all.forEach(function (t) { by[t.dataset.t] = t; }); return by; }
  function item(t, cur) {
    var k = t.dataset.t, b = badge(t), nm = k === 'dealboard' ? 'Deals' : nameOf(t);
    return '<button type="button" class="nv-i' + (k === cur ? ' on' : '') + '" data-nv="' + k + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (ICON[k] || 'M5 12h14') + '"/></svg><span>' + esc(nm) + '</span>' + (b && b !== '0' ? '<em>' + esc(b) + '</em>' : '') + '</button>';
  }
  function html() {
    var by = ordered(), cur = window.current || 'day', used = {}, out = '';
    Object.keys(CH).forEach(function (p) { CH[p].forEach(function (k) { used[k] = 1; }); });
    var kids = {}; Object.keys(CH).forEach(function (p) { CH[p].forEach(function (k) { kids[k] = p; }); });
    function row(k) {
      var ch = (CH[k] || []).filter(function (c) { return by[c]; });
      if (!ch.length) return item(by[k], cur);
      var inside = k === cur || ch.some(function (c) { return c === cur; }), open = inside || isExp();
      if (inside) open = true;
      return '<div class="nv-p' + (open ? ' open' : '') + (inside ? ' in' : '') + '"><div class="nv-row">' + item(by[k], cur) + '<button type="button" class="nv-t" data-nvt="1" aria-label="Show or hide sub-sections" aria-expanded="' + (open ? 'true' : 'false') + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button></div><div class="nv-sub">' + ch.map(function (c) { return item(by[c], cur); }).join('') + '</div></div>';
    }
    var cfg = (window.hubNavCfg && window.hubNavCfg.loadSide()) || { order: [], hidden: [] }, hid = function (k) { return cfg.hidden.indexOf(k) >= 0 && k !== cur; };
    function hrRow() {
      var subs = (window.hubHR && window.hubHR.tabs ? window.hubHR.tabs() : []).map(function (t) { return '<button type="button" class="nv-hi" data-nv="hrt:' + t[0] + '"><span>' + esc(t[1]) + '</span></button>'; }).join('');
      var open = isExp();
      return '<div class="nv-p nv-hr' + (open ? ' open' : '') + '"><div class="nv-row"><button type="button" class="nv-i" data-nv="hr"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.4c1.8.8 3 2.6 3 5.6"/></svg><span>HR &amp; Time</span></button><button type="button" class="nv-t" data-nvt="1" aria-label="Show or hide HR sections" aria-expanded="' + (open ? 'true' : 'false') + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></div><div class="nv-sub nv-hrsub">' + subs + '</div></div>';
    }
    if (cfg.order.length) {   // custom flat order chosen in Customize sections
      var seq = cfg.order.filter(function (k) { return k === 'hr' || by[k]; }); Object.keys(by).forEach(function (k) { if (seq.indexOf(k) < 0) seq.push(k); });
      return '<div class="nv-h"><b>Menu</b>' + syBtn() + '<button type="button" class="nv-x" data-nv="close" aria-label="Close menu">✕</button></div><div class="nv-b">' + seq.filter(function (k) { return !hid(k); }).map(function (k) { return k === 'hr' ? hrRow() : item(by[k], cur); }).join('') + '</div>' + palRow() + '<div class="nv-f"><button type="button" data-nv="settings">⚙ Settings</button><button type="button" data-nv="tools">Tools</button><button type="button" class="nv-cl" data-nv="collapse" aria-label="Collapse or expand the menu">«</button></div>';
    }
    GROUPS.forEach(function (g) { var l = g[1].filter(function (k) { return by[k] && !hid(k); }); if (!l.length) return; l.forEach(function (k) { used[k] = 1; }); out += '<div class="nv-g">' + esc(g[0]) + '</div>' + l.map(row).join(''); });
    if (!hid('hr')) out += '<div class="nv-g">People</div>' + hrRow();
    var rest = Object.keys(by).filter(function (k) { return !used[k] && !hid(k); }); if (rest.length) out += '<div class="nv-g">More</div>' + rest.map(function (k) { return item(by[k], cur); }).join('');
    return '<div class="nv-h"><b>Menu</b>' + syBtn() + '<button type="button" class="nv-x" data-nv="close" aria-label="Close menu">✕</button></div><div class="nv-b">' + out + '</div>' + palRow() + '<div class="nv-f"><button type="button" data-nv="settings">⚙ Settings</button><button type="button" data-nv="tools">Tools</button><button type="button" class="nv-cl" data-nv="collapse" aria-label="Collapse or expand the menu">«</button></div>';
  }
  // R199: colour palettes in the side menu (same switch as Settings > Look)
  function palRow() {
    try { var P = window.hubPalette; if (!P) return ''; if (!window.matchMedia('(max-width:820px)').matches) return '';   // R205: desktop has the Colours button in the top bar
      var cur = P.current(), T = P.tokens(cur), nm = ''; P.list().forEach(function (p) { if (p.id === cur) nm = p.name; });
      return '<div class="nv-pal"><button type="button" class="nv-palbtn" data-nvpo="1" aria-haspopup="dialog"><span class="nv-ps cur" style="background:' + palBg(T) + '"></span><span class="nv-pl">Colour<small>' + esc(nm) + '</small></span><i>›</i></button></div>'; } catch (e) { return ''; }
  }
  function palBg(T) { return 'radial-gradient(circle at 35% 30%,rgb(' + T[2].join(',') + '),rgb(' + T[1].join(',') + ') 55%,rgb(' + T[3].join(',') + '))'; }
  function palPop() {
    var P = window.hubPalette; if (!P) return; var old = document.getElementById('nvPalPop'); if (old) { old.remove(); return; }
    var cur = P.current(), o = document.createElement('div'); o.id = 'nvPalPop'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Choose colour');
    o.innerHTML = '<div class="nvp-card"><b>Colour</b><div class="nvp-grid">' + P.list().map(function (p) { var T = P.tokens(p.id); return '<button type="button" class="nvp-i' + (p.id === cur ? ' cur' : '') + '" data-nvp="' + esc(p.id) + '"><span class="nv-ps" style="background:' + palBg(T) + '"></span><small>' + esc(p.name) + '</small></button>'; }).join('') + '<button type="button" class="nvp-i' + (cur === 'custom' ? ' cur' : '') + '" data-nvp="custom"><span class="nv-ps" style="background:' + (cur === 'custom' ? palBg(P.tokens('custom')) : 'conic-gradient(#f43f5e,#f59e0b,#84cc16,#10b981,#06b6d4,#3b82f6,#8b5cf6,#ec4899,#f43f5e)') + '"></span><small>Custom…</small></button></div></div>';
    function shut() { o.remove(); document.removeEventListener('keydown', kd, true); } function kd(e) { if (e.key === 'Escape') shut(); }
    o.addEventListener('click', function (e) { var pb = e.target.closest('[data-nvp]'); if (pb) { if (pb.getAttribute('data-nvp') === 'custom') { shut(); try { P.openPicker(); } catch (x) {} return; } try { P.apply(pb.getAttribute('data-nvp')); } catch (x) {} shut(); if (dr) dr.innerHTML = html(); try { window.hubR191 && window.hubR191.redraw(); } catch (x) {} return; } if (!e.target.closest('.nvp-card')) shut(); });
    document.addEventListener('keydown', kd, true); document.body.appendChild(o);
  }
  function syBtn() { var cp = $('cloudPill'); if (!cp) return ''; var t = (cp.textContent || '').replace(/\s+/g, ' ').trim() || 'Sync'; return '<button type="button" class="nv-sy" data-nv="sync">☁ ' + esc(t.slice(0, 22)) + '</button>'; }
  var dr, bk, btn, lab;
  function open() { dr.innerHTML = html(); document.body.classList.add('nv-open'); dr.classList.add('open'); bk.classList.add('open'); setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 330); }
  function close() { if (document.body.classList.contains('r167-dock')) return; dr.classList.remove('open'); bk.classList.remove('open'); document.body.classList.remove('nv-open'); setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 330); }
  function sync() { if (dr && dr.classList.contains('open')) dr.innerHTML = html(); if (!lab) return; var by = ordered(), c = window.current || 'day'; lab.textContent = c === 'dealboard' ? 'Deals' : by[c] ? nameOf(by[c]) : ''; }
  function build() {
    var bar = $('bar'); if (!bar || $('navBtn') || !$('tabScroll')) return false;
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'navBtn'; btn.className = 'hb-btn'; btn.setAttribute('aria-label', 'Open menu'); btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
    lab = document.createElement('span'); lab.id = 'navCur'; bar.insertBefore(lab, bar.firstChild); bar.insertBefore(btn, bar.firstChild);
    bk = document.createElement('div'); bk.id = 'navBk'; dr = document.createElement('nav'); dr.id = 'navDrawer'; dr.setAttribute('aria-label', 'Sections'); document.body.appendChild(bk); document.body.appendChild(dr);
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (dr.classList.contains('open')) close(); else open(); }); bk.addEventListener('click', close);
    dr.addEventListener('click', function (e) {
      if (e.target.closest('[data-nvpo]')) { palPop(); return; }
      var tg = e.target.closest('[data-nvt]'); if (tg) { var pp = tg.closest('.nv-p'); var o = !pp.classList.contains('open'); pp.classList.toggle('open', o); tg.setAttribute('aria-expanded', o ? 'true' : 'false'); setExp(o); return; }
      var b = e.target.closest('[data-nv]'); if (!b) return; var k = b.getAttribute('data-nv');
      if (k === 'close') return close();
      if (k === 'collapse') { if (window.hubR167) window.hubR167.toggle(); return; }
      if (k === 'search') { close(); if (window.hubSearch) window.hubSearch.open(); return; }
      if (k === 'hr') { close(); if (window.hubHR) window.hubHR.open(); return; }
      if (k.indexOf('hrt:') === 0) { close(); if (window.hubHR) window.hubHR.open(k.slice(4)); return; }
      if (k === 'tools') { close(); var tb2 = $('hbTools'); if (tb2) tb2.click(); return; }
      if (k === 'sync') { close(); var cp = $('cloudPill'); if (cp) cp.click(); return; }
      if (k === 'settings') { close(); if (window.hubSettings) window.hubSettings.open(); return; }
      if (k === 'customize') { close(); if (window.hubCustomize) window.hubCustomize('side'); return; }
      if (window.innerWidth < 760) close(); try { if (document.documentElement.classList.contains('hr-lock') && window.hubHR) window.hubHR.close(); window.hubShow(k); } catch (er) {}
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dr.classList.contains('open')) close(); });
    // swipe left to close; swipe right from the left edge to open
    var x0 = null, y0 = 0, edge = false;
    document.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; edge = t.clientX < 18 && !dr.classList.contains('open'); }, { passive: true });
    document.addEventListener('touchend', function (e) { if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0); if (dr.classList.contains('open') && dx < -60 && dy < 50) close(); else if (edge && dx > 70 && dy < 50) open(); x0 = null; }, { passive: true });
    var prev = window.hubShow; window.hubShow = function () { var r = prev.apply(this, arguments); sync(); return r; };
    sync(); return true;
  }
  var CSS = '#navBtn{flex:0 0 auto;width:38px;height:38px;padding:0!important;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid rgba(var(--accent-rgb),.28);background:rgba(var(--accent-rgb),.07);color:var(--text);cursor:pointer;margin-right:2px}#navBtn:hover{border-color:var(--accent);background:rgba(var(--accent-rgb),.16)}#navCur{display:none;flex:1 1 auto;min-width:0;font-weight:700;font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#navBk{position:fixed;inset:0;z-index:48;background:rgba(0,0,0,.42);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .25s}#navBk.open{opacity:1;pointer-events:auto}' +
    '#navDrawer{position:fixed;top:0;left:0;bottom:0;width:min(300px,86vw);z-index:49;display:flex;flex-direction:column;background:linear-gradient(160deg,rgba(var(--accent-rgb),.14),transparent 45%),var(--bar);border-right:1px solid rgba(var(--accent-rgb),.3);border-radius:0 22px 22px 0;box-shadow:12px 0 40px rgba(0,0,0,.35);transform:translateX(-102%);transition:transform .28s cubic-bezier(.2,.8,.2,1);padding-top:env(safe-area-inset-top)}#navDrawer.open{transform:none}' +
    '.nv-h{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 8px}.nv-h b{font-size:1.1rem;background:linear-gradient(120deg,var(--text) 30%,var(--accent) 80%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}.nv-x{background:none;border:0;color:var(--text);opacity:.6;font-size:1rem;cursor:pointer;padding:6px}' +
    '.nv-b{flex:1 1 auto;overflow:auto;padding:0 10px 10px;-webkit-overflow-scrolling:touch}.nv-g{font-size:.66rem;text-transform:uppercase;letter-spacing:.1em;opacity:.55;padding:14px 10px 4px}' +
    '.nv-i{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:0;border-radius:12px;color:var(--text);font:inherit;font-family:inherit;font-size:.92rem;padding:11px 12px;cursor:pointer;position:relative}.nv-i:hover{background:rgba(var(--accent-rgb),.10)}.nv-i span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nv-i svg{flex:none;opacity:.8}' +
    '.nv-i.on{background:rgba(var(--accent-rgb),.16);color:var(--accent);font-weight:700}.nv-i.on::before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:3px;border-radius:3px;background:var(--accent)}.nv-i em{font-style:normal;font-size:.7rem;border:1px solid var(--border);border-radius:99px;padding:1px 8px;opacity:.85}' +
    '.nv-f{display:flex;gap:8px;padding:12px 14px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--border)}.nv-f button{flex:1;font:600 .78rem inherit;font-family:inherit;color:var(--text);background:rgba(var(--accent-rgb),.07);border:1px solid var(--border);border-radius:99px;padding:9px 6px;cursor:pointer}.nv-f button:hover{border-color:var(--accent)}' +
    '.nv-row{display:flex;align-items:center;gap:2px}.nv-row .nv-i{flex:1;min-width:0}.nv-t{flex:none;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;background:none;border:0;border-radius:10px;color:var(--text2);cursor:pointer;transition:background .2s,color .2s}.nv-t:hover{background:rgba(var(--accent-rgb),.10);color:var(--text)}.nv-t svg{transition:transform .22s var(--ease,ease)}.nv-p.open .nv-t svg{transform:rotate(90deg)}' +
    '.nv-sub{display:none;margin:2px 0 4px 22px;padding-left:8px;border-left:1px solid var(--border)}.nv-p.open .nv-sub{display:block}.nv-sub .nv-i{font-size:.86rem;padding:9px 12px}.nv-p.in>.nv-row>.nv-i:not(.on){color:var(--text)}' +
    '.nv-sy{margin-left:auto;margin-right:6px;font:600 .72rem inherit;font-family:inherit;color:var(--text);background:rgba(var(--accent-rgb),.1);border:1px solid var(--border);border-radius:99px;padding:6px 10px;cursor:pointer;max-width:50%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#tabScroll{min-width:0}@media(max-width:360px){#navBtn{width:32px;height:34px;margin:0;border-radius:10px}#bar #hbSearch .hb-lb,#bar .hb-quick .hb-lb{display:none}#bar{gap:4px!important}}';
  function go() { if (!$('navStyle')) { var s = document.createElement('style'); s.id = 'navStyle'; s.textContent = CSS; document.head.appendChild(s); } build(); }
  window.addEventListener('load', function () { setTimeout(go, 500); setTimeout(go, 1600); });
  window.hubNav = { open: open, close: close, refresh: sync };
})();
