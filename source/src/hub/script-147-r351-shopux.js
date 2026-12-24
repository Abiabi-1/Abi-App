// ===== Round 351: shop usability on top of the showroom (script-145). Sorting, empty-filter message with a way back, last category / rarity / selected item per category remembered for the visit, live Daily refresh countdown. Only reads and reorders the existing cards; purchase, equip, prices and ownership are untouched. =====
(function () {
  var W = window, D = document; if (W.hubR351ux) return;
  var SK = 'r351_shop', RO = { c: 4, r: 3, e: 2, l: 1, m: 0 }, busy = false, ov = null, restored = false;
  function H() { return W.hubR312; }
  function ld() { try { return JSON.parse(sessionStorage.getItem(SK) || '{}'); } catch (e) { return {}; } }
  function sv(o) { try { sessionStorage.setItem(SK, JSON.stringify(o)); } catch (e) {} }
  function idOf(c) { if(c.dataset.item)return c.dataset.item; var b = c.querySelector('[data-i]'); return b && b.getAttribute('data-i'); }
  function curCat() { var b = ov && ov.querySelector('.r312-cat.on,[data-a="cat"].on'); return b ? b.getAttribute('data-i') : ''; }
  function curRf() { var b = ov && ov.querySelector('.r312-fc.on'); return b ? b.getAttribute('data-i') || '' : ''; }
  function sortCards() {
    var g = ov.querySelector('.r312-g'); if (!g || !g.querySelector('.r312-flt')) return; var how = ld().sort || ''; if (!how) how='rarity';
    var h = H(), s = h && h.shop ? h.shop() : { own: {} }, by = h && h.byId ? h.byId : {};
    var key = { rarity: function (i) { return RO[i.r] || 0; }, name: function (i) { return String(i.n || '').toLowerCase(); }, price: function (i) { return typeof i.p === 'number' ? i.p : 1e9; }, owned: function (i) { return s.own[i.id] ? 0 : 1; } }[how]; if (!key) return;
    var groups = new Map(); Array.prototype.forEach.call(g.querySelectorAll('.r312-c'), function (c) { var p = c.parentNode; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(c); });   // cards stay inside their own category block
    groups.forEach(function (cards, par) {
      if (cards.length < 2) return; var ix = cards.map(function (c, n) { var i = by[idOf(c)] || {}; return { c: c, k: key(i), n: n }; }); ix.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : a.n - b.n; });
      if (ix.every(function (q, n) { return q.n === n; })) return; var last = cards[cards.length - 1], next = last.nextSibling, fr = D.createDocumentFragment(); ix.forEach(function (q) { fr.appendChild(q.c); }); par.insertBefore(fr, next);
    });
    W.hubCatalog?.sections(g,how,s);
  }
  function addSort() {
    var f = ov.querySelector('.r312-flt'); if (!f || f.querySelector('.r351-sort')) return; var sel = D.createElement('select'); sel.className = 'r351-sort'; sel.setAttribute('aria-label', 'Sort items');
    sel.innerHTML = '<option value="">Mythic first</option><option value="rarity">Rarity</option><option value="name">Name</option><option value="price">Price</option><option value="owned">Owned first</option>'; sel.value = ld().sort || '';
    sel.addEventListener('change', function () { var o = ld(); o.sort = sel.value; sv(o); busy = true; sortCards(); busy = false; }); f.appendChild(sel);
  }
  function empty() {
    var g = ov.querySelector('.r312-g'); if (!g) return; var n = g.querySelectorAll('.r312-c').length, e = g.querySelector('.r351-empty'), rf = curRf();
    if (!n && !g.querySelector(".r312-em") && rf && ov.querySelector('.r312-tb.on[data-i="looks"],.r312-tb.on')) { if (!e) { e = D.createElement('div'); e.className = 'r351-empty'; e.innerHTML = '<span>Nothing in this category at this rarity.</span> <button type="button" class="r312-b" data-a="rf" data-i="">Show all rarities</button>'; g.appendChild(e); } } else if (e) e.remove();
  }
  function remember() {
    var o = ld(), c = curCat(); o.cat = c; o.rf = curRf(); var sel = W.hubR349s && W.hubR349s.sel && W.hubR349s.sel(); if (sel && c) { o.sel = o.sel || {}; o.sel[c] = sel; } sv(o);
  }
  function restore() {
    if (restored) return; restored = true; var o = ld(); if (!o.cat) return; var go = function (sel) { var b = ov.querySelector(sel); if (b && !b.classList.contains('on')) { b.click(); return true; } return false; };
    if (curCat() !== o.cat) go('[data-a="cat"][data-i="' + o.cat + '"]'); setTimeout(function () { if (o.rf !== undefined && curRf() !== o.rf) go('.r312-fc[data-i="' + o.rf + '"]'); setTimeout(function () { var id = o.sel && o.sel[o.cat]; if (id && W.hubR349s) W.hubR349s.select(id); }, 120); }, 120);
  }
  function pass() { if (busy || !ov || ov.hidden) return; busy = true; try { addSort(); sortCards(); empty(); restore(); remember(); countdown(true); } catch (e) {} busy = false; }
  // Daily: live countdown next to the refresh time (shop day starts at 9:00 local time)
  function left() { var n = new Date(), t = new Date(n); t.setHours(9, 0, 0, 0); if (t <= n) t.setDate(t.getDate() + 1); var s = Math.max(0, Math.round((t - n) / 1000)), p = function (x) { return (x < 10 ? '0' : '') + x; }; return Math.floor(s / 3600) + ':' + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60); }
  function countdown(wrap) {
    if (!ov || ov.hidden) return; var el = ov.querySelector('.r351-cd'); if (!el && wrap) { var dw = ov.querySelector('.r312-dw .r312-l, .r312-dw'); if (dw && /next in /.test(dw.textContent)) { var h = dw.innerHTML, m = h.replace(/next in ([^)]*)\)/, function (a, b) { return 'next in <span class="r351-cd">' + b + '</span>)'; }); if (m !== h) { dw.innerHTML = m; el = ov.querySelector('.r351-cd'); } } }
    if (el) { var v = left(); if (el.textContent !== v) el.textContent = v; }
  }
  function find() { var o = D.getElementById('r312Shop'); if (!o) return setTimeout(find, 600); ov = o; new MutationObserver(function () { if (busy) return; Promise.resolve().then(pass); }).observe(ov, { childList: true }); new MutationObserver(function () { if (!ov.hidden) pass(); }).observe(ov, { attributes: true, attributeFilter: ['hidden'] }); ov.addEventListener('click', function () { setTimeout(function () { if (!busy) remember(); }, 200); }, true); setInterval(function () { if (!D.hidden) countdown(false); }, 1000); pass(); }
  find();
  W.hubR351ux = { sortNow: function () { busy = true; sortCards(); busy = false; }, left: left, pass: pass };
})();
