// ===== Round 404j: Pin orbit choice (114, 164, 214). The moonlets that stay pinned can be picked, up to the learned-level allowance (I = 1, II = 3; III pins all). Nothing picked = the old rule (the first N). Device-local key hub_r404_pin. Engine hook: `hubR404pin.is(i, n)` in script-115 (pinN), the same function the brackets in script-202 use. =====
(function () {
  var W = window, D = document; if (W.hubR404pin) return; var K = 'hub_r404_pin';
  var api = W.hubR404pin = { off: false };
  function sel() { try { var a = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'number' && x >= 0 && x < 12; }) : []; } catch (e) { return []; } }
  function save(a) { try { if (a.length) localStorage.setItem(K, JSON.stringify(a)); else localStorage.removeItem(K); } catch (e) {} }
  // i = moonlet index, n = allowance (pinN); first n picked entries count
  api.is = function (i, n) { if (!n) return false; if (api.off || n >= 99) return i < n; var s = sel(); if (!s.length) return i < n; return s.slice(0, n).indexOf(i) >= 0; };
  api.get = sel; api.set = function (a) { save(a); };
  api.toggle = function (i, n) { var s = sel(), k = s.indexOf(i); if (k >= 0) s.splice(k, 1); else { s.push(i); while (s.length > n) s.shift(); } save(s); return s; };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function html(lv, count) {
    var n = [0, 1, 3, 99][lv] || 0; if (!n || n >= 99) return ''; var s = sel(), on = s.length ? s.slice(0, n) : null, h = '<div class="r404-pin r118-box" data-r404pin="1"><b>Pinned moonlets</b><p>Pick up to ' + n + '. None picked = the first ' + n + '.</p><div class="r404-pr">';
    for (var i = 0; i < Math.min(6, Math.max(count, n + 1)); i++) { var is = on ? on.indexOf(i) >= 0 : i < n; h += '<button type="button" class="r404-pb' + (is ? ' on' : '') + '" data-pi="' + i + '" aria-pressed="' + is + '">' + (i + 1) + '</button>'; }
    return h + '<button type="button" class="r404-pb r404-px" data-pi="x">Default</button></div></div>';
  }
  api.html = html;
  var st = D.createElement('style'); st.id = 'hubR404pst';
  st.textContent = '.r404-pin{margin-top:8px;padding:8px 10px;font-size:12px;color:#c9c9d0}.r404-pin p{margin:4px 0 6px;opacity:.8}.r404-pr{display:flex;gap:6px;flex-wrap:wrap}.r404-pb{min-width:34px;height:30px;border-radius:10px;border:0;background:#0b0b0e;color:#c9c9d0;font:600 12px system-ui}.r404-pb.on{background:#16161c;color:#fff;box-shadow:0 0 10px rgba(255,255,255,.12)}';
  (D.head || D.documentElement).appendChild(st);
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'); if (!nd || nd.getAttribute('data-i') !== 'm1') { var o = tp.querySelector('.r404-pin'); if (o) o.remove(); return; }
    var T = W.hubR312tree, lv = T ? T.lv('m1') | 0 : 0, cnt = 0; try { cnt = W.hubR312u.mls().length; } catch (e) {} var key = lv + '|' + cnt + '|' + sel().join(','), old = tp.querySelector('.r404-pin'); if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    var h = html(lv, cnt); if (!h) return; var w = D.createElement('div'); w.innerHTML = h; var el = w.firstChild; el.setAttribute('data-k', key);
    el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pi]'); if (!b) return; e.stopPropagation(); var v = b.getAttribute('data-pi'), n = [0, 1, 3, 99][(W.hubR312tree.lv('m1') | 0)] || 0; if (v === 'x') save([]); else api.toggle(+v, n); decorate(); });
    tp.appendChild(el);
  }
  var tm = 0, mo = null;
  setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404p) { r.__r404p = 1; mo = new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 90); }); mo.observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 500);
  api.decorate = decorate;
})();
