// ===== Round 404aa: Set unlocks (f5) progress preview in the skill-tree panel. For each of the three set looks: how many of the needed items you own, which starter items are still missing (first 6, names only) and whether the skill level allows the bonus yet. Read-only; uses the same starter-item rule as script-133 setDone. =====
(function () {
  var W = window, D = document; if (W.hubR404sp) return; var api = W.hubR404sp = { off: false };
  function H() { return W.hubR312; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  api.data = function (items, own, lvl) {
    var start = items.filter(function (i) { return !i.crate && !i.earn && i.p && !/^(set_|lv_|th_)/.test(i.id); }), ast = start.filter(function (i) { return i.s === 'ast'; }), have = function (a) { return a.filter(function (i) { return own[i.id]; }).length; }, miss = function (a) { return a.filter(function (i) { return !own[i.id]; }).map(function (i) { return i.n; }); }, n = Object.keys(own).length;
    return [{ n: 1, name: 'Collector rock', need: 'every starter asteroid look', have: have(ast), of: ast.length, miss: miss(ast), open: lvl >= 1 }, { n: 2, name: 'Curator rock', need: 'every starter look and title', have: have(start), of: start.length, miss: miss(start), open: lvl >= 2 }, { n: 3, name: 'Archivist rock', need: '12 items of any kind', have: Math.min(n, 12), of: 12, miss: [], open: lvl >= 3 }];
  };
  function html(rows) {
    var h = '<b>Set unlocks</b>'; rows.forEach(function (r) { var done = r.have >= r.of && r.of > 0; h += '<p>' + esc(r.name) + ': ' + r.have + ' / ' + r.of + ' (' + esc(r.need) + ')' + (done ? (r.open ? ' · bonus ready' : ' · complete, needs level ' + ['I', 'II', 'III'][r.n - 1]) : (r.open ? '' : ' · skill level ' + ['I', 'II', 'III'][r.n - 1] + ' needed')) + (r.miss.length ? '<br><span style="opacity:.75">Missing: ' + esc(r.miss.slice(0, 6).join(', ')) + (r.miss.length > 6 ? ' +' + (r.miss.length - 6) : '') + '</span>' : '') + '</p>'; });
    return h;
  }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-sp');
    if (api.off || !nd || nd.getAttribute('data-i') !== 'f5' || !H()) { if (old) old.remove(); return; }
    var L = 0; try { L = W.hubR312tree.rawLv ? W.hubR312tree.rawLv('f5') | 0 : W.hubR312tree.lv('f5') | 0; } catch (e) {} var rows = api.data(H().items, H().shop().own || {}, L), key = rows.map(function (x) { return x.have + '/' + x.of + x.open; }).join('|'); if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-sp'; el.setAttribute('data-k', key); el.innerHTML = html(rows); tp.appendChild(el);
  }
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404sp) { r.__r404sp = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 120); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 600);
  api.decorate = decorate; api.html = html;
})();
