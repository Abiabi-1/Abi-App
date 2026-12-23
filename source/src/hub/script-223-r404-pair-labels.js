// ===== Round 404v: stable pair labels + saved arrangements (125, 175, 225). Short labels (max 14 chars) for placed pairs, kept by the pair's first end (key hub_r404_lbl, local); a library of saved arrangements (key hub_r404_lib, ends stored as screen fractions + section) with Restore / Delete. Restoring never silently overwrites: a non-empty current arrangement is first saved as 'Before restore'; a name already in use gets ' 2', ' 3'. Labels drawn beside the ends on canvas #r404Lb. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404pl || !U) return; var KL = 'hub_r404_lbl', KB = 'hub_r404_lib', IDS = { p1: 1, p3: 1, p6: 1, p7: 1, p9: 1 }, cv = null, cx = null, was = 0, api = W.hubR404pl = { off: false };
  if (!D.getElementById('hubR404plst')) { var st = D.createElement('style'); st.id = 'hubR404plst'; st.textContent = '.r404-in{height:30px;min-width:0;flex:1;border-radius:10px;border:0;background:#0b0b0e;color:#e6e6ea;padding:0 8px;font:600 12px system-ui;outline:0}.r404-in:focus{box-shadow:0 0 10px rgba(255,255,255,.14)}'; (D.head || D.documentElement).appendChild(st); }
  function po() { return W.hubR312po; }
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clean(t) { return String(t == null ? '' : t).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); }
  api.key = function (p) { var q = p && (p.o || p.b); return q ? Math.round(q.x / 8) + ',' + Math.round(q.y / 8) : ''; };
  api.label = function (p) { var k = api.key(p); return k ? (rd(KL, {})[k] || '') : ''; };
  api.setLabel = function (p, t) { var k = api.key(p); if (!k) return false; var m = rd(KL, {}), v = clean(t); if (v) m[k] = v; else delete m[k]; wr(KL, m); return true; };
  api.lib = function () { return rd(KB, []); };
  api.uniq = function (name, lib) { var n = clean(name) || 'Arrangement', b = n, i = 2, has = function (x) { return lib.some(function (e) { return e.name === x; }); }; while (has(n)) { n = (b + ' ' + i).slice(0, 18); i++; } return n; };
  api.snap = function (pairs, w, h) { return pairs.map(function (p) { var o = { lb: api.label(p) }; ['o', 'b'].forEach(function (c) { if (p[c]) o[c] = { fx: +(p[c].x / w).toFixed(4), fy: +(p[c].y / h).toFixed(4), s: p[c].s || '', ang: p[c].ang == null ? null : p[c].ang }; }); return o; }); };
  api.save = function (name) { var P = po(); if (!P || !P.pairs().length) return null; var lib = api.lib(), n = api.uniq(name, lib); lib.push({ name: n, at: Date.now(), pairs: api.snap(P.pairs(), innerWidth || 1, innerHeight || 1) }); wr(KB, lib.slice(-12)); return n; };
  api.restore = function (name) {
    var P = po(), lib = api.lib(), e = lib.filter(function (x) { return x.name === name; })[0]; if (!P || !e) return false;
    if (P.pairs().length) api.save('Before restore');
    lib = api.lib(); var a = P.pairs(), w = innerWidth || 1, h = innerHeight || 1; a.length = 0;
    e.pairs.forEach(function (s) { var p = {}; ['o', 'b'].forEach(function (c) { if (s[c]) p[c] = { x: s[c].fx * w, y: s[c].fy * h, s: s[c].s || '', pend: 0, ang: s[c].ang == null ? undefined : s[c].ang, t: 0 }; }); if (p.o || p.b) { a.push(p); if (s.lb) api.setLabel(p, s.lb); } });
    try { if (W.hubR363) W.hubR363.persist(a); } catch (x) {} try { P.repaint(); } catch (x2) {} return true;
  };
  api.remove = function (name) { var lib = api.lib().filter(function (x) { return x.name !== name; }); wr(KB, lib); };
  function ensure() { if (!cv) { cv = U.canvas('r404Lb', 7); cx = cv.getContext('2d'); } }
  api.drawAll = function (c, pairs) { var n = 0; c.font = '600 11px sans-serif'; c.textBaseline = 'middle'; pairs.forEach(function (p) { var t = api.label(p); if (!t) return; ['o', 'b'].forEach(function (k) { var q = p[k]; if (!q) return; n++; c.fillStyle = 'rgba(0,0,0,.7)'; var w = c.measureText(t).width + 10; c.fillRect(q.x - w / 2, q.y + 30, w, 16); c.fillStyle = k === 'o' ? '#ffb27a' : '#8ec5ff'; c.textAlign = 'center'; c.fillText(t, q.x, q.y + 38); }); }); return n; };
  U.add(function () { var P = po(); var pr = (!api.off && P) ? P.pairs() : []; var any = pr.some(function (p) { return api.label(p); }); if (!any) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; } ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); api.drawAll(cx, pr); was = 1; return true; });
  function html() {
    var P = po(), a = P ? P.pairs() : [], lib = api.lib(), h = '<b>Pair labels</b>';
    if (!a.length) h += '<p>Place portals to label them.</p>'; else a.forEach(function (p, i) { h += '<div class="r404-pr"><span>Pair ' + (i + 1) + '</span><input class="r404-in" maxlength="14" data-pl="lb" data-i="' + i + '" value="' + esc(api.label(p)) + '" placeholder="Label"></div>'; });
    h += '<div class="r404-pr"><input class="r404-in" maxlength="14" id="r404PlN" placeholder="Arrangement name"><button type="button" class="r404-pb" data-pl="save">Save arrangement</button></div>';
    lib.forEach(function (e) { h += '<div class="r404-pr"><span>' + esc(e.name) + ' · ' + e.pairs.length + '</span><button type="button" class="r404-pb" data-pl="rs" data-n="' + esc(e.name) + '">Restore</button><button type="button" class="r404-pb" data-pl="rm" data-n="' + esc(e.name) + '">Delete</button></div>'; });
    return h;
  }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), sel = nd ? nd.getAttribute('data-i') : '', old = tp.querySelector('.r404-pl');
    var L = 0; try { L = W.hubR312tree.lv(sel) | 0; } catch (e) {} if (api.off || !IDS[sel] || !L || !po()) { if (old) old.remove(); return; }
    var a = po().pairs(), key = sel + '|' + a.length + '|' + a.map(api.label).join(',') + '|' + api.lib().map(function (e) { return e.name; }).join(',');
    if (old && old.getAttribute('data-k') === key) return; if (old && D.activeElement && old.contains(D.activeElement)) return; if (old) old.remove();
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-pl'; el.setAttribute('data-k', key); el.innerHTML = html(); tp.appendChild(el);
  }
  D.addEventListener('change', function (e) { var t = e.target; if (!t || !t.getAttribute || t.getAttribute('data-pl') !== 'lb') return; var a = po().pairs(), p = a[t.getAttribute('data-i') | 0]; if (p) api.setLabel(p, t.value); decorate(); }, true);
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pl]'); if (!b || b.tagName === 'INPUT') return; e.stopPropagation(); var t = b.getAttribute('data-pl'), n = b.getAttribute('data-n'); if (t === 'save') { var i = D.getElementById('r404PlN'); api.save(i ? i.value : ''); } else if (t === 'rs') api.restore(n); else if (t === 'rm') api.remove(n); decorate(); }, true);
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404pl) { r.__r404pl = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 120); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 600);
  api.decorate = decorate;
})();
