// ===== hubKit: shared popup / bottom sheet, notice bar, undo toast, compact filters =====
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var K = {};
  // ---- popup ----
  K.popup = function (o) {
    o = o || {}; var ov = document.createElement('div'); ov.className = 'kt-ov';
    ov.innerHTML = '<div class="kt-pop' + (o.wide ? ' wide' : '') + '" role="dialog" aria-modal="true"><div class="kt-grab"></div><div class="kt-head"><div><h3></h3><div class="kt-sub"></div></div><button type="button" class="kt-x" aria-label="Close">✕</button></div><div class="kt-body"></div>' + (o.foot ? '<div class="kt-foot"></div>' : '') + '</div>';
    var pop = ov.firstChild, body = pop.querySelector('.kt-body'), api = { el: ov, pop: pop, body: body };
    pop.querySelector('h3').textContent = o.title || ''; pop.querySelector('.kt-sub').textContent = o.sub || '';
    if (typeof o.html === 'string') body.innerHTML = o.html; else if (o.node) body.appendChild(o.node);
    if (o.foot) { var f = pop.querySelector('.kt-foot'); if (typeof o.foot === 'string') f.innerHTML = o.foot; else f.appendChild(o.foot); api.foot = f; }
    api.close = function () { if (ov.parentNode) ov.remove(); if (o.onClose) try { o.onClose(); } catch (e) {} };
    api.setTitle = function (t, s) { pop.querySelector('h3').textContent = t; pop.querySelector('.kt-sub').textContent = s || ''; };
    var down = false; ov.addEventListener('mousedown', function (e) { down = e.target === ov; });
    ov.addEventListener('click', function (e) { if ((e.target === ov && down) || e.target.closest('.kt-x')) api.close(); });
    document.addEventListener('keydown', function esc2(e) { if (!ov.parentNode) return document.removeEventListener('keydown', esc2); if (e.key === 'Escape') api.close(); });
    // swipe down on the grab handle / header to close (phone)
    var y0 = null; pop.addEventListener('touchstart', function (e) { if (e.target.closest('.kt-grab,.kt-head') && !e.target.closest('.kt-x')) y0 = e.touches[0].clientY; }, { passive: true });
    pop.addEventListener('touchmove', function (e) { if (y0 != null) { var dy = e.touches[0].clientY - y0; if (dy > 0) pop.style.transform = 'translateY(' + dy + 'px)'; } }, { passive: true });
    pop.addEventListener('touchend', function (e) { if (y0 == null) return; var dy = (e.changedTouches[0].clientY - y0); y0 = null; if (dy > 90) api.close(); else pop.style.transform = ''; });
    document.body.appendChild(ov); return api;
  };
  // rows for drill-downs: [{main, sub, side, go}]
  K.rows = function (rows, empty) { return rows.length ? rows.map(function (r, i) { return '<div class="kt-row"' + (r.go ? ' data-go="' + i + '"' : '') + '><div class="kt-m"><b>' + esc(r.main) + '</b>' + (r.sub ? '<i>' + esc(r.sub) + '</i>' : '') + (r.note ? '<i>' + esc(r.note) + '</i>' : '') + '</div><div class="kt-s">' + (r.side != null ? esc(r.side) : '') + (r.chip ? ' <span class="kt-chip ' + (r.chipCls || '') + '">' + esc(r.chip) + '</span>' : '') + '</div></div>'; }).join('') : '<div class="kt-empty">' + esc(empty || 'Nothing here.') + '</div>'; };
  // list popup with search + Copy + Excel + Download Report
  K.listPopup = function (o) {
    var L = window.hubLib, rows = o.rows || [], api, q = '';
    function shown() { var t = q.toLowerCase(); return rows.filter(function (r) { return !t || (r.main + ' ' + (r.sub || '') + ' ' + (r.note || '') + ' ' + (r.side || '')).toLowerCase().indexOf(t) >= 0; }); }
    function paint() { var s = shown(); api.body.querySelector('.kt-list').innerHTML = K.rows(s, o.empty); api._s = s; var c = api.body.querySelector('.kt-count'); if (c) c.textContent = s.length + ' of ' + rows.length; }
    function lines() { return (api._s || rows).map(function (r) { return [r.main, r.sub, r.note, r.side, r.chip].filter(Boolean).join(' | '); }); }
    var foot = document.createElement('div'); foot.style.cssText = 'display:contents';
    foot.innerHTML = '<button type="button" class="kt-btn" data-k="copy">Copy</button><button type="button" class="kt-btn" data-k="xlsx">Export Excel</button><button type="button" class="kt-btn" data-k="html">Download Report</button>';
    api = K.popup({ title: o.title, sub: o.sub, wide: true, html: '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><input type="search" class="kt-q" placeholder="Search" style="flex:1" autocomplete="off"><span class="kt-count" style="font-size:.74rem;opacity:.65"></span></div>' + (o.head || '') + '<div class="kt-list"></div>' + (o.foot ? '<div class="kt-totals" style="margin-top:10px;font-size:.8rem;opacity:.85">' + esc(o.foot) + '</div>' : ''), foot: foot });
    paint();
    api.body.querySelector('.kt-q').addEventListener('input', function (e) { q = e.target.value; paint(); });
    api.pop.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'); if (g && !e.target.closest('a,button')) { var r = api._s[+g.getAttribute('data-go')]; if (r && r.go) { api.close(); r.go(); } return; }
      var b = e.target.closest('[data-k]'); if (!b) return; var k = b.getAttribute('data-k'), t = (o.title || 'list') + ' ' + (o.sub || ''), slug = String(o.title || 'list').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      if (k === 'copy') L.copy(t + '\n\n' + lines().join('\n'), 'Copied');
      else if (k === 'html') L.download(slug + '-' + L.today() + '.html', L.reportHtml(o.title || 'List', o.sub || L.today(), lines().join('\n')), 'text/html;charset=utf-8');
      else if (k === 'xlsx') { var bl = L.xlsx([['Name', 'Detail', 'Note', 'Value', 'Date']].concat((api._s || rows).map(function (r) { return [r.main, r.sub || '', r.note || '', r.side == null ? '' : r.side, r.chip || '']; })), [34, 28, 40, 18, 16]); if (bl) L.download(slug + '-' + L.today() + '.xlsx', bl); }
    });
    return api;
  };
  // ---- notice bar ----
  function barFix() { var nb = document.getElementById('noticeBar'), fr = document.getElementById('frames'); if (!nb || !fr) return; var h = nb.offsetHeight; fr.style.top = (52 + h) + 'px'; }
  K.notice = function (o) {
    var nb = document.getElementById('noticeBar');
    if (!nb) { nb = document.createElement('div'); nb.id = 'noticeBar'; var bar = document.getElementById('bar'); bar.parentNode.insertBefore(nb, bar.nextSibling); }
    var old = document.getElementById('nt-' + o.id); if (old) old.remove();
    var n = document.createElement('div'); n.className = 'kt-note'; n.id = 'nt-' + o.id; n.innerHTML = '<span>' + o.html + '</span>';
    (o.buttons || []).forEach(function (b, i) { var x = document.createElement('button'); x.type = 'button'; x.className = 'kt-btn' + (b.primary ? ' p' : ''); x.textContent = b.label; x.addEventListener('click', function () { if (b.fn) b.fn(); if (b.close !== false) K.noticeClose(o.id); }); n.appendChild(x); });
    nb.appendChild(n); barFix(); return n;
  };
  K.noticeClose = function (id) { var n = document.getElementById('nt-' + id); if (n) n.remove(); barFix(); };
  window.addEventListener('resize', barFix);
  // ---- undo toast ----
  K.undo = function (msg, fn) {
    var old = document.querySelector('.kt-undo'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'kt-undo'; t.innerHTML = '<span></span><button type="button">Undo</button>'; t.firstChild.textContent = msg; document.body.appendChild(t);
    var timer = setTimeout(function () { t.remove(); }, 10000);
    t.querySelector('button').addEventListener('click', function () { clearTimeout(timer); t.remove(); try { fn(); } catch (e) {} });
  };
  // ---- compact filters: collapse an existing filter bar behind a Filters button + active chips ----
  var FK = { open: {} };
  function firstVal(s) { return s.options.length ? s.options[0].value : ''; }
  function activeOf(panel) {
    var out = [];
    Array.prototype.forEach.call(panel.querySelectorAll('select'), function (s) { if (s.value !== firstVal(s) && s.selectedIndex >= 0) out.push({ el: s, label: (s.options[s.selectedIndex].text || '').trim(), field: (s.options[0].text || '').replace(/^(All|Any)\s*/i, '').replace(/:.*$/, '').trim() }); });
    Array.prototype.forEach.call(panel.querySelectorAll('input[type=checkbox]:checked'), function (c) { out.push({ el: c, label: (c.parentElement.textContent || 'On').trim(), field: '' }); });
    return out;
  }
  function attachOne(root, cfg) {
    var panel = root.querySelector(cfg.panel); if (!panel || panel.getAttribute('data-fk')) return false;
    panel.setAttribute('data-fk', '1'); panel.classList.add('fk-panel');
    var key = cfg.key, row = document.createElement('div'); row.className = 'fk-row' + (cfg.inline ? ' inline' : '');
    if (cfg.keep) Array.prototype.slice.call(panel.querySelectorAll(cfg.keep)).forEach(function (k) { row.appendChild(k); });
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fk-btn'; row.insertBefore(btn, row.firstChild);
    var chips = document.createElement('div'); chips.className = 'fk-chips'; row.appendChild(chips);
    if (cfg.pop) panel.classList.add('fk-pop');
    if (cfg.merge) {   // Round 51: the "More" actions live in the same pop-up as the filters (one button, no drop-down)
      var mp = root.querySelector(cfg.merge);
      if (mp && !mp.getAttribute('data-fkm')) { mp.setAttribute('data-fkm', '1'); var h1 = document.createElement('div'); h1.className = 'fk-h'; h1.textContent = 'Filters'; panel.insertBefore(h1, panel.firstChild); var h2 = document.createElement('div'); h2.className = 'fk-h'; h2.textContent = 'More'; panel.appendChild(h2); panel.appendChild(mp); }
    }
    var done = document.createElement('button'); done.type = 'button'; done.className = 'kt-btn p fk-done'; done.textContent = 'Done'; panel.appendChild(done);
    var back = document.createElement('div'); back.className = 'fk-back'; back.style.display = 'none';
    panel.parentNode.insertBefore(row, panel); panel.parentNode.insertBefore(back, panel);
    function paint() {
      var a = cfg.noChips ? [] : activeOf(panel), open = !!FK.open[key];
      btn.className = 'fk-btn' + (open ? ' on' : ''); btn.innerHTML = '<span>' + (cfg.label || '⚙ Filters') + '</span>' + (a.length ? '<i>' + a.length + '</i>' : '');
      panel.classList.toggle('open', open); back.style.display = open && (cfg.pop || window.matchMedia('(max-width:640px)').matches) ? 'block' : 'none';
      chips.innerHTML = ''; a.forEach(function (x, i) { var c = document.createElement('button'); c.type = 'button'; c.className = 'fk-chip'; c.innerHTML = '<span>' + esc((x.field ? x.field + ': ' : '') + x.label) + '</span><b>✕</b>'; c.addEventListener('click', function () { if (x.el.type === 'checkbox') { x.el.checked = false; x.el.dispatchEvent(new Event('change', { bubbles: true })); } else { x.el.value = firstVal(x.el); x.el.dispatchEvent(new Event('change', { bubbles: true })); } }); chips.appendChild(c); });
      if (a.length > 1) { var cl = document.createElement('button'); cl.type = 'button'; cl.className = 'fk-clear'; cl.textContent = 'Clear all'; cl.addEventListener('click', function () { a.forEach(function (x) { if (x.el.type === 'checkbox') x.el.checked = false; else x.el.value = firstVal(x.el); }); a[0].el.dispatchEvent(new Event('change', { bubbles: true })); }); chips.appendChild(cl); }
    }
    btn.addEventListener('click', function () { FK.open[key] = !FK.open[key]; paint(); });
    done.addEventListener('click', function () { FK.open[key] = false; paint(); });
    back.addEventListener('click', function () { FK.open[key] = false; paint(); });
    panel.addEventListener('change', function () { setTimeout(paint, 30); });
    paint(); return true;
  }
  K.filters = function (rootId, cfgs) {
    var root = document.getElementById(rootId); if (!root) return;
    var t = 0; function run() { t = 0; cfgs.forEach(function (c) { try { attachOne(root, c); } catch (e) {} }); }
    new MutationObserver(function () { if (!t) t = requestAnimationFrame(run); }).observe(root, { childList: true, subtree: true }); run();
  };
  window.hubKit = K;
})();
