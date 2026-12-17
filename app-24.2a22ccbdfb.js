// ===== Round 140: the chart tooltip, the delta chips on the Dashboard tiles,
// and the Dark mode style switch (Vercel / Plain black). Added on top; nothing existing is changed. =====
(function () {
  'use strict';
  if (window.__r140done) return; window.__r140done = 1;
  var D = document, CK = 'hub_r128_cfg';

  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function cfg() { var c = {}; try { c = JSON.parse(lg(CK) || '{}') || {}; } catch (e) {} return c; }
  function style() { var c = cfg(); return c.dstyle === 'plain' || c.dstyle === 'warm' ? c.dstyle : 'vercel'; }   // Vercel is the default; nothing older was deleted
  function setStyle(v) { var c = cfg(); c.dstyle = v; ls(CK, JSON.stringify(c)); applyStyle(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- the look class, on every document the app owns ----------
  function docs() {
    var out = [D];
    ['fDay', 'fDeals'].forEach(function (id) { var f = D.getElementById(id); try { if (f && f.contentDocument) out.push(f.contentDocument); } catch (e) {} });
    return out;
  }
  function applyStyle() {
    var st = style();
    docs().forEach(function (d) {
      var h = d.documentElement; if (!h) return;
      var dark = h.getAttribute('data-look') === 'dark';
      h.classList.toggle('r140-vercel', dark && st === 'vercel');
      // the R135 warm look is kept as a third choice (standing rule 1: nothing is removed), but it
      // never runs beside Vercel. Its own script sets the class when cfg().warm is on; here it only
      // ever comes off, unless "Warm" is the chosen style.
      if (dark && st === 'warm') h.classList.add('r135-warm'); else h.classList.remove('r135-warm');
    });
  }

  // ---------- the chart tooltip ----------
  var tipEl = null;
  function tip() { if (!tipEl || !tipEl.isConnected) { tipEl = D.createElement('div'); tipEl.id = 'hcTip'; D.body.appendChild(tipEl); } return tipEl; }
  D.addEventListener('mousemove', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    var el = tip();
    if (!t) { el.classList.remove('on'); return; }
    el.textContent = t.getAttribute('data-tip');
    el.style.left = e.clientX + 'px'; el.style.top = e.clientY + 'px';
    el.classList.add('on');
  }, true);
  D.addEventListener('mouseleave', function () { if (tipEl) tipEl.classList.remove('on'); }, true);
  // on a phone a tap shows it briefly, because there is no hover
  D.addEventListener('touchstart', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]'); if (!t) return;
    var el = tip(), p = e.touches[0];
    el.textContent = t.getAttribute('data-tip'); el.style.left = p.clientX + 'px'; el.style.top = p.clientY + 'px';
    el.classList.add('on'); setTimeout(function () { el.classList.remove('on'); }, 2200);
  }, { passive: true });

  // ---------- delta chips on the Dashboard Results tiles ----------
  var PREV = { 'Won, last 7 days': ['ww', 7], 'Lost, last 7 days': ['lw', 7], 'Won this month': ['wm', 30], 'Lost this month': ['lm', 30], 'Churn': ['churn', 30] };
  function addDays(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function countIn(list, a, b) { return (list || []).filter(function (e) { return e.day >= a && e.day <= b; }).length; }
  function prevOf(kind, days) {
    var t = new Date().toISOString().slice(0, 10), a = addDays(t, -(2 * days - 1)), b = addDays(t, -days);
    var won = [], lost = [], churn = [];
    try { var e = window.hubLost.entries(); won = window.hubLib.wonDeals ? (window.hubLib.wonDeals() || e.won) : (e.won || []);
      lost = e.list.filter(function (x) { return x.kind === 'lost'; }); churn = e.list.filter(function (x) { return x.kind === 'churn'; }); } catch (x) {}
    if (kind === 'ww' || kind === 'wm') return countIn(won, a, b);
    if (kind === 'lw' || kind === 'lm') return countIn(lost, a, b);
    if (kind === 'churn') return countIn(churn, a, b);
    return 0;
  }
  function chips() {
    if (!window.hubCharts || !window.hubCharts.delta) return;
    // R168: the dashboard numbers were recomputed on EVERY page change even with no tile waiting for its arrow; only compute them when a tile needs one
    var tiles = Array.prototype.filter.call(D.querySelectorAll('.db-tile'), function (t) { if (t.querySelector('.hc-dl')) return false; var l = t.querySelector('span'); return !!(l && PREV[String(l.textContent || '').trim()]); }); if (!tiles.length) return;
    var D0 = null; try { D0 = window.hubDash.data(); } catch (e) { return; }
    tiles.forEach(function (tile) {
      var lab = tile.querySelector('span'); if (!lab) return;
      var name = String(lab.textContent || '').trim(), spec = PREV[name]; if (!spec) return;
      if (tile.querySelector('.hc-dl')) return;
      var cur = Number(D0[spec[0]]); if (!isFinite(cur)) return;
      var prev = prevOf(spec[0], spec[1]), d = window.hubCharts.delta(cur, prev);
      var s = D.createElement('span'); s.className = 'hc-dl ' + d.dir;
      s.textContent = (d.dir === 'up' ? '↑ ' : d.dir === 'dn' ? '↓ ' : '') + d.text;
      s.title = 'vs the previous ' + spec[1] + ' days (' + prev + ')';
      var b = tile.querySelector('b'); if (b) b.appendChild(s);
    });
  }

  // ---------- the Settings row ----------
  function cardHtml() {
    var st = style();
    return '<div class="st6-d" style="margin:8px 0 2px">Dark mode style</div><div class="r101-days">' +
      '<button type="button" data-r140="vercel" class="' + (st === 'vercel' ? 'on' : '') + '">Vercel</button>' +
      '<button type="button" data-r140="plain" class="' + (st === 'plain' ? 'on' : '') + '">Plain black</button>' +
      '<button type="button" data-r140="warm" class="' + (st === 'warm' ? 'on' : '') + '">Warm</button></div>';
  }
  function placeRow() {
    var card = D.getElementById('r128Card') || D.querySelector('#r137Card');
    if (!card) return;
    if (card.querySelector('[data-r140]')) return;
    var w = D.createElement('div'); w.id = 'r140Row'; w.innerHTML = cardHtml(); card.appendChild(w);
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r140]'); if (!b) return;
    e.preventDefault(); setStyle(b.getAttribute('data-r140'));
    var w = D.getElementById('r140Row'); if (w) w.innerHTML = cardHtml();
  });

  function onChange() { applyStyle(); placeRow(); chips(); }   // Round 141: one shared page watcher and one shared timer, instead of this module's own
  function boot() {
    if (!D.body) return setTimeout(boot, 400);
    applyStyle(); placeRow(); chips();
    if (window.hubBus) window.hubBus.on('', onChange);   // the look is page-wide, so this one has no selector
    (window.hubSched ? window.hubSched.every.bind(window.hubSched) : setInterval)(4000, function () { applyStyle(); chips(); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 500); }); else setTimeout(boot, 500);

  window.hubR140 = { style: style, setStyle: setStyle, apply: applyStyle, chips: chips, prevOf: prevOf, card: cardHtml };
})();
