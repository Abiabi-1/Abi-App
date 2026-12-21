// ===== Round 363: portal pair manager + map in the tree panel (portal skills): list the placed pairs (section, place), remove one pair, clear all. Uses hubR312po.pairs(); saves in the same format as script-120. =====
(function () {
  var W = window, D = document; if (W.hubR363) return;
  var IDS = { p1: 1, p3: 1, p6: 1, p7: 1, p9: 1 };
  function po() { return W.hubR312po; }
  function lv(i) { try { return W.hubR312tree.lv(i); } catch (e) { return 0; } }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function persist(a) { try { if (lv('p3') >= 3 || lv('p6')) localStorage.setItem('hub_r312_pp', JSON.stringify(a.map(function (p) { var o = {}; ['o', 'b'].forEach(function (c) { if (p[c]) o[c] = { x: p[c].x, y: p[c].y, s: p[c].s || '', pend: p[c].pend | 0, ang: p[c].ang == null ? null : p[c].ang }; }); return o; }))); } catch (e) {} }
  function secName(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Any section'; }
  function html() {
    var P = po(), a = P ? P.pairs() : []; var h = '<div class="r363-w r355-ov r118-box"><b>Portal pairs</b> <span>' + a.length + ' placed · room for ' + (P ? P.max() : 0) + '</span>';
    if (!a.length) return h + '<p class="r355-c">No portals placed yet. Turn the gun on and shoot.</p></div>';
    var W2 = innerWidth || 1, H2 = innerHeight || 1; h += '<div class="r363-map" aria-label="Map of the portals on screen">';
    a.forEach(function (p, k) { ['o', 'b'].forEach(function (c) { if (p[c]) h += '<i class="r363-d ' + c + '" style="left:' + Math.max(2, Math.min(98, p[c].x / W2 * 100)).toFixed(1) + '%;top:' + Math.max(4, Math.min(96, p[c].y / H2 * 100)).toFixed(1) + '%" title="Pair ' + (k + 1) + '">' + (k + 1) + '</i>'; }); });
    h += '</div>';
    a.forEach(function (p, k) { var ends = ['o', 'b'].filter(function (c) { return p[c]; }).map(function (c) { return (c === 'o' ? 'Orange' : 'Blue') + ' · ' + esc(secName(p[c].s)) + ' · ' + Math.round(p[c].x / (innerWidth || 1) * 100) + '%, ' + Math.round(p[c].y / (innerHeight || 1) * 100) + '%'; }); h += '<div class="r363-row"><span>Pair ' + (k + 1) + (ends.length < 2 ? ' (one end)' : '') + ': ' + ends.join(' · ') + '</span><button class="r312-b" data-r363="del" data-i="' + k + '">Remove</button></div>'; });
    return h + '<button class="r312-b" data-r363="clr">Remove all pairs</button></div>';
  }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), sel = nd ? nd.getAttribute('data-i') : ''; var old = tp.querySelector('.r363-w');
    if (!IDS[sel] || !po() || !lv(sel)) { if (old) old.remove(); return; } var a = po().pairs(), key = sel + '|' + JSON.stringify(a.map(function (p) { return [p.o && [p.o.x | 0, p.o.y | 0], p.b && [p.b.x | 0, p.b.y | 0]]; }));
    if (old && old.getAttribute('data-k') === key) return; if (old) old.remove(); var w = D.createElement('div'); w.innerHTML = html(); var el = w.firstChild; el.setAttribute('data-k', key); tp.appendChild(el);
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r363]'); if (!b || !po()) return; e.stopPropagation(); var a = po().pairs(), t = b.getAttribute('data-r363'); if (t === 'del') { a.splice(b.getAttribute('data-i') | 0, 1); persist(a); } else if (t === 'clr') { po().clear(); persist([]); } try { po().repaint(); } catch (x) {} decorate(); }, true);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r363) { r.__r363 = 1; var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 80); }).observe(r, { childList: true, subtree: true }); } decorate(); } catch (e) {} }, 700);
  W.hubR363 = { html: html, persist: persist, version: 1 };
})();
