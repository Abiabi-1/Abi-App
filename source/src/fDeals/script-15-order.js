// ===== Round 36: Won Deals – order by (newest, name, price, renewal soonest, best time to call) and a best-time filter, same engine as the hub =====
(function () {
  'use strict';
  if (window.__r36Order) return; window.__r36Order = true;
  var KEY = 'hub_won_order', ORDERING = false, mode = 'time', bt = '';
  try { mode = JSON.parse(localStorage.getItem(KEY) || '{}').m || 'time'; bt = JSON.parse(localStorage.getItem(KEY) || '{}').b || ''; } catch (e) {}
  function P() { try { return window.parent && window.parent.hubCalls ? window.parent : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ m: mode, b: bt })); } catch (e) {} }
  function num(x) { var n = parseFloat(String(x == null ? '' : x).replace(/[^\d.\-]/g, '')); return isNaN(n) ? 0 : n; }
  function prof(d) { var p = P(); if (!p) return null; try { var k = p.hubCalls.keyFor(d.number, d.deal); return k ? { key: k, p: p.hubCalls.profile(k) } : null; } catch (e) { return null; } }
  function fitOf(d) { var p = P(), x = prof(d); if (!p || !x) return -1; try { return p.hubCalls.fit(x.p); } catch (e) { return -1; } }
  function dueMap() { var m = {}, p = P(); try { p.hubRenew.all().forEach(function (r) { m[r.id] = r.due; }); } catch (e) {} return m; }
  function apply(L) {
    var out = L.slice(), p = P();
    if (bt && p) out = out.filter(function (d) { var f = fitOf(d); return bt === 'now' ? f === 2 : bt === 'next' ? f >= 1 : true; });
    if (mode === 'name') out.sort(function (a, b) { return String(a.deal || '').localeCompare(String(b.deal || '')); });
    else if (mode === 'price') out.sort(function (a, b) { return (num(b.mvr) || num(b.price)) - (num(a.mvr) || num(a.price)); });
    else if (mode === 'renewal') { var dm = dueMap(); out.sort(function (a, b) { return String(dm[a.id] || '9999').localeCompare(String(dm[b.id] || '9999')); }); }
    else if (mode === 'besttime' && p) { out.sort(function (a, b) { var fa = fitOf(a), fb = fitOf(b); if (fb !== fa) return fb - fa; var sa = 0, sb = 0; try { var xa = prof(a), xb = prof(b); sa = xa ? p.hubCalls.scoreOf(p.hubCalls.dealByKey(xa.key) || {}) : 0; sb = xb ? p.hubCalls.scoreOf(p.hubCalls.dealByKey(xb.key) || {}) : 0; } catch (e) {} return sb - sa; }); }
    else if (mode === 'newest') out.sort(function (a, b) { return b.ts - a.ts; });
    return out;
  }
  if (typeof dayList === 'function') { var d0 = dayList; dayList = function () { var L = d0(); return ORDERING ? apply(L) : L; }; }
  if (typeof render === 'function') { var r0 = render; render = function () { ORDERING = true; try { r0(); } finally { ORDERING = false; } bar(); }; }
  function bar() {
    var box = document.getElementById('entries'); if (!box || !box.parentNode) return; var b = document.getElementById('r36Ord'); if (!b) { b = document.createElement('div'); b.id = 'r36Ord'; box.parentNode.insertBefore(b, box); }
    var html = '<label>Order by <select data-o="m" aria-label="Order deals by"><option value="time">Time added</option><option value="newest">Newest first</option><option value="name">Name A–Z</option><option value="price">Price (high to low)</option><option value="renewal">Renewal soonest</option><option value="besttime">Best time to call now</option></select></label><label>Show <select data-o="b" aria-label="Filter by best time to call"><option value="">All</option><option value="now">Answers now</option><option value="next">Now or next hour</option></select></label>';
    if (b.getAttribute('data-m') !== mode + '|' + bt || !b.firstChild) { b.innerHTML = html; b.setAttribute('data-m', mode + '|' + bt); b.querySelector('[data-o=m]').value = mode; b.querySelector('[data-o=b]').value = bt; }
  }
  document.addEventListener('change', function (e) { var t = e.target.closest && e.target.closest('#r36Ord [data-o]'); if (!t) return; if (t.getAttribute('data-o') === 'm') mode = t.value; else bt = t.value; save(); var b = document.getElementById('r36Ord'); if (b) b.removeAttribute('data-m'); render(); });
  var st = document.createElement('style'); st.textContent = '#r36Ord{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 10px;font-size:.78rem}#r36Ord label{display:flex;align-items:center;gap:6px;opacity:.9}#r36Ord select{font:inherit;font-size:.78rem;padding:6px 8px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,.22));background:transparent;color:inherit;max-width:100%}#r36Ord select option{color:#111}'; document.head.appendChild(st);
  setTimeout(bar, 300);
})();
