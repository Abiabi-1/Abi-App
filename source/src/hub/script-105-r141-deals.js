// ===== Round 141: the Deals board. Windowed columns (40 cards at a time instead of all 542),
// the floating moon, the header, and the three wrong numbers. Added on top of script-13; nothing changed there. =====
(function () {
  'use strict';
  if (window.__r141d) return; window.__r141d = 1;
  var D = document, PAGE = 40;
  var shown = {};                                    // how many cards each column is currently showing

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function view() { var v = D.getElementById('dealsView'); return v && v.offsetParent ? v : null; }
  function colKey(col) { return col.getAttribute('data-stage') || col.getAttribute('data-col') || (col.querySelector('.cm-colh,.cm-h,.cm-hd,h3,b') || {}).textContent || 'c'; }
  // script-13 asks this before it builds a column, so the cards past the window are never created at all.
  // That is where the 1,344 ms went: building 542 cards, not drawing them.
  function slice(name, items) { var n = shown[name] || PAGE; return items.length <= n ? items : items.slice(0, n); }

  // ---------- 2a: window each column ----------
  function windowCols() {
    var v = view(); if (!v) return;
    Array.prototype.forEach.call(v.querySelectorAll('.cm-col'), function (col) {
      var cards = col.querySelectorAll('.cm-pc,.cm-card');
      if (!cards.length) return;
      var k = colKey(col), n = shown[k] || PAGE;
      var total = Number(col.getAttribute('data-total')) || cards.length;   // what the column really holds
      if (total <= PAGE) { show(cards, cards.length); drop(col); return; }
      show(cards, n);
      var more = total - Math.min(n, total);
      var foot = col.querySelector('.r141-more');
      if (!foot) {
        foot = D.createElement('button'); foot.type = 'button'; foot.className = 'r141-more'; foot.setAttribute('data-r141c', '1');
        col.appendChild(foot);
      } else if (foot !== col.lastElementChild) col.appendChild(foot);
      foot.setAttribute('data-k', k);
      foot.hidden = more <= 0;
      foot.textContent = more > 0 ? 'Show ' + Math.min(PAGE, more) + ' more (' + Math.min(n, total) + ' of ' + total + ')' : '';
      var head = col.querySelector('.cm-colh,.cm-h,.cm-hd,h3');
      if (head && !head.querySelector('.r141-of')) { var s = D.createElement('span'); s.className = 'r141-of'; head.appendChild(s); }
      var of = head && head.querySelector('.r141-of');
      if (of) of.textContent = more > 0 ? ' showing ' + Math.min(n, total) + ' of ' + total : '';
    });
  }
  function show(cards, n) { for (var i = 0; i < cards.length; i++) cards[i].classList.toggle('r141-hid', i >= n); }
  function drop(col) { var f = col.querySelector('.r141-more'); if (f) f.hidden = true; var o = col.querySelector('.r141-of'); if (o) o.textContent = ''; }

  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r141c]'); if (!b) return;
    e.preventDefault(); var k = b.getAttribute('data-k');
    shown[k] = (shown[k] || PAGE) + PAGE;
    try { window.hubDeals.render(); } catch (x) {}      // the next page of cards has to be built
    windowCols();
  });
  // scrolling a column to the bottom pulls the next page in, like a normal app
  D.addEventListener('scroll', function (e) {
    var col = e.target.closest && e.target.closest('.cm-col,.cm-cards'); if (!col) return;
    if (col.scrollTop + col.clientHeight < col.scrollHeight - 120) return;
    var c = col.closest('.cm-col') || col, k = colKey(c), cards = c.querySelectorAll('.cm-pc,.cm-card');
    var tot = Number(c.getAttribute('data-total')) || cards.length;
    if ((shown[k] || PAGE) < tot) { shown[k] = (shown[k] || PAGE) + PAGE; try { window.hubDeals.render(); } catch (x) {} windowCols(); }
  }, true);

  // ---------- 4a: the mini moon only belongs in Day End ----------
  function moon() {
    var m = D.getElementById('hbMoon'); if (!m) return;
    var day = D.getElementById('fDay');
    var inDay = !!(day && day.offsetParent);
    m.classList.remove('r141-nomoon');   // R168: the interactive moon is back in every section (owner)
  }

  // ---------- 5a + 5c: the header numbers come from one source ----------
  function numbers() {
    var v = view(); if (!v) return;
    var L = []; try { L = window.hubDeals.deals().list || []; } catch (e) { return; }
    var won = null; try { won = window.hubLib.wonDeals ? window.hubLib.wonDeals() : null; } catch (e) {}
    var mo = new Date().toISOString().slice(0, 8) + '01', today = new Date().toISOString().slice(0, 10);
    var wonMonth = won ? won.filter(function (x) { return x.day && x.day >= mo && x.day <= today; }).length : null;
    var open = L.filter(function (d) { return !/Closed Won All|Closed Lost All|Churn/.test(String(d.stage || '')); }).length;
    Array.prototype.forEach.call(v.querySelectorAll('.hc-rg,.ring,.r117-ring,[data-ring]'), function (r) {
      var lab = String(r.textContent || '');
      if (wonMonth != null && /won/i.test(lab) && /month/i.test(lab)) setRing(r, wonMonth);
      else if (/open/i.test(lab)) setRing(r, open);
    });
    var cold = 0; try { cold = window.hubR138 ? window.hubR138.coldList().length : 0; } catch (e) {}
    var chip = v.querySelector('[data-r138="cold"] i'); if (chip) chip.textContent = cold;
  }
  function setRing(r, v) {
    var b = r.querySelector('b,.num,text,em'); if (b && String(b.textContent).trim() !== String(v)) b.textContent = String(v);
  }

  // ---------- 4b/4c/4d: layout tidy, applied as classes so the CSS does the work ----------
  function layout() {
    var v = view(); if (!v) return;
    v.classList.add('r141-deals');
    Array.prototype.forEach.call(v.querySelectorAll('.cm-pc,.cm-card'), function (c) {
      if (c.__r141) return; c.__r141 = 1;
      var t = c.querySelector('b,.cm-n,strong'); if (t && !t.title) t.title = String(t.textContent || '').trim();
    });
  }

  function paint() { windowCols(); layout(); moon(); numbers(); }

  function boot() {
    if (!window.hubBus || !window.hubSched) return setTimeout(boot, 400);
    window.hubBus.on('#dealsView', paint);                    // only wakes when the Deals section changed
    window.hubSched.every(6000, function () { if (view()) { moon(); numbers(); } });
    setTimeout(paint, 900);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 700); }); else setTimeout(boot, 700);

  window.hubR141 = { slice: slice, paint: paint, windowCols: windowCols, page: PAGE, shownOf: function (k) { return shown[k] || PAGE; },
    setPage: function (k, n) { shown[k] = n; windowCols(); }, numbers: numbers, moon: moon };
})();
