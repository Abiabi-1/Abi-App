// ===== Round 361: choose which learned layer is active per skill (use layer I / II / III of what you own). Wraps hubR312tree.lv after R355's switch; purchases still use the real stored level. Key hub_r361_cfg (local). =====
(function () {
  var W = window, D = document; if (W.hubR361) return;
  var KC = 'hub_r361_cfg';
  function cfg() { try { var o = JSON.parse(localStorage.getItem(KC) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KC, JSON.stringify(o)); } catch (e) {} }
  function tree() { return W.hubR312tree; }
  function raw(id) { var t = tree(); return t ? ((t.rawLv || t.lv)(id) | 0) : 0; }
  function cap(id) { var c = cfg().cap; var v = c && c[id]; return v ? v | 0 : 0; }
  function setCap(id, v) { var o = cfg(); o.cap = o.cap || {}; if (!v || v >= raw(id)) delete o.cap[id]; else o.cap[id] = v; save(o); }
  var done = 0;
  function install() { var t = tree(); if (!t || !t.rawLv || done) return !!done; var prev = t.lv; t.lv = function (id) { var l = prev(id), c = cap(id); return c && l > c ? c : l; }; done = 1; return true; }
  var RN = ['I', 'II', 'III'];
  function block(id) {
    var L = raw(id), c = cap(id), act = c && c < L ? c : L; if (L < 2) return '';
    var h = '<div class="r361-w r355-ov r118-box" data-r361w="' + id + '"><b>Active layer</b> <span>You own layer ' + RN[L - 1] + '. Choose which layer works in the app; nothing is lost.</span><div class="r361-b">';
    for (var k = 1; k <= L; k++) h += '<button class="r312-b' + (act === k ? ' on' : '') + '" data-r361="set" data-i="' + id + '" data-v="' + k + '">Layer ' + RN[k - 1] + (k === L ? ' (highest)' : '') + '</button>';
    return h + '</div></div>';
  }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r || !install()) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), e = tp.querySelector('[data-i]'); var sel = nd ? nd.getAttribute('data-i') : (e ? e.getAttribute('data-i') : ''); var old = tp.querySelector('.r361-w'); var want = sel + '|' + raw(sel) + '|' + cap(sel);
    if (old && old.getAttribute('data-k') === want) return; if (old) old.remove(); if (!sel || !tree().byId[sel]) return; var h = block(sel); if (!h) return; var w = D.createElement('div'); w.innerHTML = h; var el = w.firstChild; el.setAttribute('data-k', want); tp.appendChild(el);
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r361]'); if (!b) return; e.stopPropagation(); setCap(b.getAttribute('data-i'), b.getAttribute('data-v') | 0); decorate(); }, true);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r361) { r.__r361 = 1; var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 80); }).observe(r, { childList: true, subtree: true }); } install(); decorate(); } catch (e) {} }, 700);
  W.hubR361 = { cap: cap, setCap: setCap, raw: raw, active: function (id) { return tree() ? tree().lv(id) : 0; }, version: 1 };
})();
