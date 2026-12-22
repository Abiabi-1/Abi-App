// ===== Round 403: skill tree brief 44 / 45 / 49 / 51 (level ladder). Under the selected skill the tree panel shows all three layers I / II / III: learned, next (with what it costs and how many skill points are left after buying) and still to come, each with the real description from the tree data. Read only: nothing is bought, spent or equipped from it.
(function () {
  var W = window, D = document; if (W.hubR403t) return;
  var api = { off: false, n: 0 };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ladder(id) {
    var T = W.hubR312tree, n = T && T.byId[id]; if (!n || !n.d) return '';
    var L = T.lv(id) | 0, free = 0; try { free = W.hubR312.skillFree(); } catch (e) {}
    var h = '<div class="r403-lad r118-box" data-r403="' + id + '"><b>Layers of ' + esc(n.n) + '</b>';
    for (var l = 1; l <= 3; l++) {
      var c = T.cost(n, l), st = l <= L ? 'learned' : l === L + 1 ? 'next' : 'later';
      h += '<p class="r403-l ' + st + '"><span class="r403-r">' + ['I', 'II', 'III'][l - 1] + '</span> ' + (st === 'learned' ? '<em>learned</em> ' : st === 'next' ? '<em>next · ' + c + ' sp' + (n.b ? (free >= c ? ' · ' + (free - c) + ' sp left after' : ' · need ' + (c - free) + ' more') : ' · not built yet') + '</em> ' : '<em>later · ' + c + ' sp</em> ') + esc(n.d[l - 1] || '') + '</p>';
    }
    return h + '</div>';
  }
  var st = D.createElement('style'); st.id = 'hubR403lst';
  st.textContent = '.r403-lad{margin-top:8px;padding:8px 10px}.r403-l{margin:4px 0;font-size:12px;line-height:1.35;color:#c9c9d0}.r403-l em{font-style:normal;font-size:11px;opacity:.85;margin-right:4px}.r403-r{display:inline-block;min-width:22px;font-weight:600}.r403-l.learned .r403-r{color:#fff}.r403-l.next{color:#fff}.r403-l.later{opacity:.6}';
  (D.head || D.documentElement).appendChild(st);
  function decorate() {
    if (api.off) return; var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return;
    var nd = r.querySelector('.r312-nd.sel'), sel = nd ? nd.getAttribute('data-i') : ''; if (!sel) return;
    var T = W.hubR312tree; if (!T || !T.byId[sel]) return; var key = sel + '|' + (T.lv(sel) | 0); var old = tp.querySelector('.r403-lad');
    if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    var w = D.createElement('div'); w.innerHTML = ladder(sel); var el = w.firstChild; if (!el) return; el.setAttribute('data-k', key); tp.appendChild(el); api.n++;
  }
  var mo = null, tm = 0;
  function watch() { var r = D.getElementById('r312Shop'); if (!r) return; if (mo) mo.disconnect(); mo = new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 80); }); mo.observe(r, { childList: true, subtree: true }); try { decorate(); } catch (e) {} }
  setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r403l) { r.__r403l = 1; watch(); } }, 500);
  W.hubR403t = api; api.ladder = ladder; api.decorate = decorate;
})();
