// ===== R215: Day End desktop - "Needs you" strip, hour chart, customize layout (desktop only, only adds) =====
(function () {
  'use strict';
  if (window.__r215) return; window.__r215 = 1;
  var SK = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'], LAY = 'hub_r215_layout', MODE = 'hub_r215_mode';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function phone() { var h = document.documentElement; return h.classList.contains('r191d') || h.classList.contains('r128-ph'); }
  function st() { try { return state; } catch (e) { return null; } }
  function sel() { try { return selDay; } catch (e) { return ''; } }
  function lab(hk) { try { return fmt12(hk); } catch (e) { return hk; } }
  function hasLink(s) { return /^(https?:\/\/|www\.)\S+/i.test(String(s || '').trim()); }
  function dayOff() { try { return !!(parent && parent.hubOff && parent.hubOff.isOff(sel())); } catch (e) { return false; } }
  function hours() { var o = []; document.querySelectorAll('#blocks .hour-block[data-hk]').forEach(function (b) { o.push(b.getAttribute('data-hk')); }); return o; }
  function ents(hk) { var d = st(), h = d && d.hours && d.hours[hk] || {}, o = []; SK.forEach(function (k) { (h[k] || []).forEach(function (e) { o.push({ k: k, e: e }); }); }); return o; }

  // ---------- data for the two cards ----------
  function scan() {
    var hs = hours(), r = { nolink: [], nostage: [], tk: [], empty: [], per: {}, tper: {}, hs: hs };
    hs.forEach(function (hk) {
      var L = ents(hk); r.per[hk] = L.length; r.tper[hk] = L.filter(function (x) { return x.k === 'tickets'; }).length;
      L.forEach(function (x) {
        var e = x.e; if (!e || typeof e !== 'object') return;
        var deal = String(e.deal || '').trim(); if (!deal) return;
        if (!hasLink(e.number)) r.nolink.push(hk); else if (!String(e.stage || '').trim()) r.nostage.push(hk);
      });
    });
    try { var all = window.__r181 && window.__r181.all ? window.__r181.all() : {}; Object.keys(all).forEach(function (id) { var t = all[id]; if (t && (t.st === 'open' || t.st === 'paused') && t.home === sel()) r.tk.push(t); }); } catch (e) {}
    var now = new Date(), today = sel() === (function () { var p = function (n) { return n < 10 ? '0' + n : '' + n; }; return now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate()); })();
    if (today && !dayOff()) { var cur = now.getHours() * 60 + now.getMinutes(); hs.forEach(function (hk) { var m = parseInt(hk, 10) * 60; if (m + 60 <= cur && !r.per[hk]) r.empty.push(hk); }); }
    return r;
  }
  function openHour(hk) {
    var b = $('#blocks .hour-block[data-hk="' + hk + '"]'); if (!b) return;
    if (!b.classList.contains('open')) { var h = $('.hour-head', b); if (h) h.click(); }
    setTimeout(function () { try { b.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { b.scrollIntoView(); } }, 40);
  }

  // ---------- cards ----------
  function mk(id, cls, after) {
    var el = document.getElementById(id); if (el) return el;
    el = document.createElement('div'); el.id = id; el.className = 'r215-card ' + cls; var a = $(after); if (!a || !a.parentNode) return null; a.parentNode.insertBefore(el, a.nextSibling); return el;
  }
  function drawNeeds(r) {
    var el = mk('r215Needs', 'r215-needs', '.shift-card'); if (!el) return;
    var L = [];
    if (r.nolink.length) L.push(['link', r.nolink[0], r.nolink.length + (r.nolink.length === 1 ? ' deal has' : ' deals have') + ' no HubSpot link']);
    if (r.nostage.length) L.push(['stage', r.nostage[0], r.nostage.length + (r.nostage.length === 1 ? ' deal has' : ' deals have') + ' no stage']);
    if (r.tk.length) L.push(['tk', '', r.tk.length + (r.tk.length === 1 ? ' ticket is' : ' tickets are') + ' still ' + (r.tk.some(function (t) { return t.st === 'open'; }) ? 'running' : 'paused')]);
    if (r.empty.length) L.push(['empty', r.empty[0], r.empty.length + (r.empty.length === 1 ? ' hour' : ' hours') + ' over with no entry (' + r.empty.slice(0, 3).map(lab).join(', ') + (r.empty.length > 3 ? '…' : '') + ')']);
    var h = '<div class="r215-h">Needs you' + (L.length ? '<span class="r215-n">' + L.length + '</span>' : '') + '</div>';
    h += L.length ? '<div class="r215-list">' + L.map(function (x) { return '<button type="button" class="r215-row" data-k="' + x[0] + '" data-hk="' + esc(x[1]) + '"><span class="r215-dot"></span><span>' + esc(x[2]) + '</span><span class="r215-go">Go</span></button>'; }).join('') + '</div>' : '<div class="r215-ok">All clear</div>';
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  function drawChart(r) {
    var el = mk('r215Chart', 'r215-chart', '.shift-card'); if (!el) return;
    var tm = false; try { tm = localStorage.getItem(MODE) === 'tk'; } catch (e) {}
    var src = tm ? r.tper : r.per, mx = 1; r.hs.forEach(function (hk) { if ((src[hk] || 0) > mx) mx = src[hk]; });
    var cur = new Date().getHours(), tot = 0, h = '<div class="r215-h">Entries by hour<span class="r215-seg"><button type="button" data-m="all"' + (tm ? '' : ' class="on"') + '>Count</button><button type="button" data-m="tk"' + (tm ? ' class="on"' : '') + '>Tickets</button></span></div><div class="r215-bars">';
    r.hs.forEach(function (hk) { var n = src[hk] || 0; tot += n; h += '<button type="button" class="r215-bar' + (n ? '' : ' z') + (parseInt(hk, 10) === cur && sel() === todayStr() ? ' now' : '') + '" data-hk="' + hk + '" title="' + lab(hk) + ' - ' + n + '"><span class="r215-v">' + (n || '') + '</span><i style="height:' + (n ? Math.max(8, Math.round(n / mx * 100)) : 2) + '%"></i><em>' + lab(hk).replace(/m$/, '') + '</em></button>'; });
    h += '</div>';
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  function todayStr() { var n = new Date(), p = function (x) { return x < 10 ? '0' + x : '' + x; }; return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()); }

  // ---------- layout ----------
  var PANELS = [['day', '.day-card', 'Day and date'], ['shift', '.shift-card', 'Shift'], ['chart', '#r215Chart', 'Hour chart'], ['hours', '#blocks', 'Hours'], ['stats', '#statsCard', 'Deal Stage Breakdown'], ['final', '#r215Final', 'Final Report'], ['period', '#periodCard', 'Period report']];
  function lay() { try { var o = JSON.parse(localStorage.getItem(LAY) || 'null'); if (o && Array.isArray(o.order)) return o; } catch (e) {} return null; }
  function saveLay(o) { try { if (o) localStorage.setItem(LAY, JSON.stringify(o)); else localStorage.removeItem(LAY); } catch (e) {} }
  function tagFinal() { var p = document.getElementById('reportPreview'); var c = p && p.closest('.report-card'); if (c && !c.id) c.id = 'r215Final'; }
  function applyLay() {
    var w = $('.wrap'); if (!w) return; tagFinal(); var o = lay(), on = !!o && !phone();
    w.classList.toggle('r215-lay', on);
    PANELS.forEach(function (p, i) { var e = $(p[1]); if (!e) return; if (!on) { e.style.removeProperty('order'); e.classList.remove('r215-hide'); return; } var ix = o.order.indexOf(p[0]); e.style.order = String((ix < 0 ? 50 + i : ix) + 2); e.classList.toggle('r215-hide', (o.hide || []).indexOf(p[0]) >= 0); });
  }
  function curOrder() { var o = lay(); var base = PANELS.map(function (p) { return p[0]; }); if (!o) return { order: base, hide: [] }; var ord = o.order.filter(function (k) { return base.indexOf(k) >= 0; }); base.forEach(function (k) { if (ord.indexOf(k) < 0) ord.push(k); }); return { order: ord, hide: o.hide || [] }; }
  function menu() {
    var m = document.getElementById('r215Menu'); if (m) { m.remove(); return; }
    var o = curOrder(); m = document.createElement('div'); m.id = 'r215Menu'; m.className = 'r215-menu';
    var nm = {}; PANELS.forEach(function (p) { nm[p[0]] = p[2]; });
    function paint() {
      m.innerHTML = '<div class="r215-mh">Layout<button type="button" data-a="reset">Reset</button></div>' + o.order.map(function (k, i) { var hid = o.hide.indexOf(k) >= 0; return '<div class="r215-mi' + (hid ? ' off' : '') + '" draggable="true" data-k="' + k + '"><span class="r215-grip">⋮⋮</span><span class="r215-nm">' + esc(nm[k]) + '</span><button type="button" data-a="up" ' + (i ? '' : 'disabled') + ' aria-label="Move up">↑</button><button type="button" data-a="dn" ' + (i < o.order.length - 1 ? '' : 'disabled') + ' aria-label="Move down">↓</button><button type="button" data-a="eye" aria-label="Show or hide">' + (hid ? 'Show' : 'Hide') + '</button></div>'; }).join('');
    }
    function commit() { saveLay({ order: o.order, hide: o.hide }); applyLay(); paint(); }
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), it = b.closest('.r215-mi'), k = it && it.getAttribute('data-k'), i = o.order.indexOf(k);
      if (a === 'reset') { saveLay(null); o = curOrder(); applyLay(); paint(); return; }
      if (a === 'up' && i > 0) { o.order.splice(i - 1, 0, o.order.splice(i, 1)[0]); commit(); }
      else if (a === 'dn' && i < o.order.length - 1) { o.order.splice(i + 1, 0, o.order.splice(i, 1)[0]); commit(); }
      else if (a === 'eye') { var j = o.hide.indexOf(k); if (j >= 0) o.hide.splice(j, 1); else o.hide.push(k); commit(); }
    });
    var dragK = null;
    m.addEventListener('dragstart', function (e) { var it = e.target.closest && e.target.closest('.r215-mi'); if (!it) return; dragK = it.getAttribute('data-k'); try { e.dataTransfer.setData('text/plain', dragK); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
    m.addEventListener('dragover', function (e) { if (dragK) e.preventDefault(); });
    m.addEventListener('drop', function (e) { var it = e.target.closest && e.target.closest('.r215-mi'); if (!it || !dragK) return; e.preventDefault(); var to = o.order.indexOf(it.getAttribute('data-k')), from = o.order.indexOf(dragK); if (from < 0 || to < 0 || from === to) return; o.order.splice(to, 0, o.order.splice(from, 1)[0]); dragK = null; commit(); });
    paint(); document.body.appendChild(m);
    setTimeout(function () { document.addEventListener('click', function off(ev) { if (!m.parentNode) { document.removeEventListener('click', off, true); return; } if (m.contains(ev.target) || ev.target.closest('#r215LayBtn')) return; m.remove(); document.removeEventListener('click', off, true); }, true); }, 0);
  }
  function btn() {
    if (document.getElementById('r215LayBtn')) return; var hr = $('.header-right'); if (!hr) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'r215LayBtn'; b.className = 'btn r215-laybtn'; b.textContent = 'Layout'; b.title = 'Hide or move the Day End panels'; b.addEventListener('click', menu); hr.insertBefore(b, hr.firstChild);
  }

  // ---------- run ----------
  var sig = '';
  function tick(force) {
    if (phone()) { var a = document.getElementById('r215Needs'), c = document.getElementById('r215Chart'); if (a) a.style.display = 'none'; if (c) c.style.display = 'none'; return; }
    if (document.hidden && !force) return; var d = st(); if (!d) return;
    var s = sel() + '|' + JSON.stringify(d.hours || {}).length + '|' + d.shiftStart + d.shiftEnd + '|' + Math.floor(Date.now() / 60000) + '|' + document.querySelectorAll('#blocks .hour-block').length;
    try { var all = window.__r181 && window.__r181.all ? window.__r181.all() : {}; s += '|' + Object.keys(all).map(function (k) { return k + all[k].st; }).join(','); } catch (e) {}
    try { s += '|' + localStorage.getItem(MODE) + '|' + localStorage.getItem(LAY); } catch (e) {}
    if (s === sig && !force) return; sig = s; var r = scan(); var nd = document.getElementById('r215Needs'); if (nd && nd.parentNode) nd.parentNode.removeChild(nd); drawChart(r); btn(); applyLay();
    var a2 = document.getElementById('r215Needs'), c2 = document.getElementById('r215Chart'); if (a2) a2.style.display = ''; if (c2) c2.style.display = '';
  }
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('#r215Needs .r215-row'), b = e.target.closest && e.target.closest('#r215Chart .r215-bar'), m = e.target.closest && e.target.closest('#r215Chart .r215-seg button');
    if (r) { var hk = r.getAttribute('data-hk'); if (hk) openHour(hk); else { var bl = $('#blocks'); if (bl) bl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
    else if (b) openHour(b.getAttribute('data-hk'));
    else if (m) { try { localStorage.setItem(MODE, m.getAttribute('data-m') === 'tk' ? 'tk' : 'all'); } catch (x) {} tick(true); }
  });
  function boot() { tick(true); setInterval(tick, 1500); window.addEventListener('resize', function () { tick(true); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400); }); else setTimeout(boot, 400);
  window.__r215 = { tick: function () { tick(true); }, scan: scan, layout: lay };
})();
