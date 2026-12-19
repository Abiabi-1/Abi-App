// ===== Round 300: power per hour, points, Elite / Legend hours, section damage (hatch / portal), milestone + weekly moon cards. Counts only, no names or contact data. =====
(function () {
  var W = window, D = document; if (W.__r300) return;
  var KINDS = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'], SINCE = '2026-12-19', DK = 'hub_r300_dmg', GK = 'hub_r300_gate', CK = 'hub_r300_cards';
  function tdy() { try { return todayKey(); } catch (e) { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); } }
  function dayOf(k) { try { return (days && days[k]) || (k === tdy() ? state : null); } catch (e) { return null; } }
  function tMin(d, e) { try { var r = null; try { r = W.__r181 && W.__r181.all ? W.__r181.all()[e.tid] : null; } catch (x) {} if (!r) r = d.tt && d.tt[e.tid]; if (!r || !r.s || !r.s.length) return null; var ms = 0, n = Date.now(); r.s.forEach(function (q) { ms += Math.max(0, (q.e || n) - q.s); }); return ms / 60000; } catch (x) { return null; } }
  function ticketPts(m) { return m == null ? 15 : m < 30 ? 10 : m < 90 ? 15 : m < 120 ? 20 : 25; }
  function lvlOf(n, tk) { return (n >= 30 || tk >= 3) ? 2 : (n >= 20 || tk >= 2) ? 1 : 0; }
  // one day: hours {n, tk, pts, lvl}, points with Elite x2 / Legend x3 and the 50 / 100 bonus
  var diC = {};
  function dayInfo(k) { var nw = Date.now(), c = diC[k]; if (c && nw - c.t < 1500) return c.v; var v = dayInfo0(k); diC[k] = { t: nw, v: v }; return v; }
  function dayInfo0(k) {
    var d = dayOf(k), o = { n: 0, pts: 0, hours: {}, el: 0, lg: 0, tk: 0, goal: 0, gh: 0 }; if (!d || !d.hours) return o;
    var seen = {}, goal = 1; try { goal = Math.max(0, parseInt(localStorage.getItem('hub_r215_goal'), 10) || 0); } catch (e) {}
    Object.keys(d.hours).sort().forEach(function (hk) {
      var h = d.hours[hk] || {}, n = 0, tk = 0, p = 0;
      KINDS.forEach(function (s) { (Array.isArray(h[s]) ? h[s] : []).forEach(function (e) {
        if (s === 'tickets' && e && e.tid) { if (seen[e.tid]) return; seen[e.tid] = 1; }
        n++; if (s === 'tasks' || s === 'whatsapp') p += 1; else if (s === 'calls') p += 4; else if (s === 'tickets') { tk++; p += ticketPts(e && e.tid ? tMin(d, e) : null); }
      }); });
      var lv = lvlOf(n, tk); o.hours[hk] = { n: n, tk: tk, base: p, pts: p * (lv === 2 ? 3 : lv === 1 ? 2 : 1), lvl: lv }; o.n += n; o.tk += tk; o.pts += o.hours[hk].pts; if (lv === 1) o.el++; if (lv === 2) o.lg++; if (goal > 0 && n >= goal) o.goal++; var tm = 0; try { if (!tk && window.__r181 && window.__r181.mins) tm = window.__r181.mins(k, hk); } catch (e) {} if ((goal > 0 && n >= goal) || tk >= 1 || tm >= 15) o.gh++;   // R336: gh = goal hours incl. ticket hours (shards)
    });
    if (o.n >= 50) o.pts += 50; if (o.n >= 100) o.pts += 150; return o;
  }
  var cache = null, cacheAt = 0;
  function totals() {
    var nw = Date.now(); if (cache && nw - cacheAt < 4000) return cache; var old = 0, nu = 0, today = 0, t = tdy(), nd = 0;
    try { Object.keys(days || {}).forEach(function (k) { if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return; var p = dayInfo(k).pts; if (k < SINCE) old += p; else nu += p; if (k === t) today = p; nd++; }); } catch (e) {}
    if (!(days && days[t])) today = dayInfo(t).pts;
    cache = { today: Math.round(today), total: Math.round(old * 0.1 + nu), old: Math.round(old * 0.1), days: nd }; cacheAt = nw; return cache;
  }
  function curHk() { var h = new Date().getHours(); return (h < 10 ? '0' : '') + h + ':00'; }
  function power() { try { var di = dayInfo(tdy()), h = di.hours[curHk()]; return Math.min(20, h ? h.n : 0); } catch (e) { return 0; } }
  function level(hk) { try { var h = dayInfo(selDay).hours[hk]; return h ? h.lvl : 0; } catch (e) { return 0; } }
  function levels() { try { var o = {}, di = dayInfo(selDay); Object.keys(di.hours).forEach(function (k) { o[k] = di.hours[k].lvl; }); return o; } catch (e) { return {}; } }

  // ---------- section damage (computer): features stack per tier, kept for the day ----------
  function ld(key, mk) { var o = null; try { o = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {} if (!o || o.day !== tdy()) o = mk(); return o; }
  function sv(key, o) { try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) {} }
  var WALLS = [{ sel: '.shift-card', k: 'a' }, { sel: '#r215Chart', k: 'b' }];
  function rnd(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function crack(r, x0, y0, len, br) { var p = 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1), x = x0, y = y0, a = r() * 6.28, i, s = ''; for (i = 0; i < len; i++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * (3 + r() * 5); y += Math.sin(a) * (3 + r() * 5); p += 'L' + x.toFixed(1) + ' ' + y.toFixed(1); if (br && i > 1 && r() < 0.35) s += crack(r, x, y, 3 + Math.floor(r() * 3), 0); } return '<path d="' + p + '"/>' + s; }
  function featSvg(f, wi) {
    var r = rnd(f * 17 + wi * 101 + 7), h = '', x = 15 + r() * 70, y = 10 + r() * 80;
    if (f === 1) h = '<ellipse cx="' + x + '" cy="' + y + '" rx="14" ry="9" fill="url(#r300s)" opacity=".55"/><g class="c1">' + crack(r, x, y, 7, 0) + '</g>';
    if (f === 2) { var cx = wi ? 100 : 0, cy = 0, sx = wi ? -1 : 1; h = '<path d="M' + cx + ' ' + cy + 'L' + (cx + sx * 9) + ' ' + cy + 'L' + cx + ' ' + (cy + 15) + 'Z" fill="#000"/><path class="c1" d="M' + (cx + sx * 9) + ' ' + cy + 'L' + cx + ' ' + (cy + 15) + '"/>'; }
    if (f === 3) h = '<ellipse cx="' + x + '" cy="' + y + '" rx="11" ry="7" fill="url(#r300e)" class="r300-em"/>';
    if (f === 4) h = '<ellipse cx="' + (100 - x) + '" cy="' + (100 - y) + '" rx="16" ry="10" fill="url(#r300d)"/>';
    if (f === 5) { h = '<g class="c1 c5">'; for (var i = 0; i < 4; i++) h += crack(r, 20 + r() * 60, 15 + r() * 70, 6, 1); h += '</g>'; }
    if (f === 6) h = '<g class="c6 r300-pul">' + crack(r, 4, 20 + r() * 60, 16, 1) + '</g>';
    if (f === 7) { var q = wi ? 92 : 8; h = '<path d="M' + q + ' 100L' + (q + 14) + ' 100L' + (q + 6) + ' 82L' + (q - 4) + ' 90Z" fill="#000" class="r300-ch"/><path class="c1" d="M' + (q - 4) + ' 90L' + (q + 6) + ' 82L' + (q + 14) + ' 100"/>'; }
    return h;
  }
  function wallHtml(list, wi, wk) { var h = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="r300s"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="r300e"><stop offset="0" stop-color="rgb(var(--t2-rgb,255,150,70))" stop-opacity=".85"/><stop offset="1" stop-color="rgb(var(--t2-rgb,255,150,70))" stop-opacity="0"/></radialGradient><radialGradient id="r300d"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".8" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></radialGradient></defs>'; list.forEach(function (f) { if (f <= 7) h += featSvg(f, wi); }); return h + '</svg>'; }
  function renderDmg() {
    try {
      var o = ld(DK, function () { return { day: tdy(), a: [], b: [], w: 0, hits: 0 }; });
      WALLS.forEach(function (w, wi) { var el = D.querySelector(w.sel); if (!el) return; var xb = el.querySelector(':scope > .r300-cr'); if (xb) xb.remove(); return; /* R328: section cracks removed on request */ var box = el.querySelector(':scope > .r300-cr'), list = o[w.k] || []; if (!list.length) { if (box) box.remove(); return; } if (!box) { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; box = D.createElement('div'); box.className = 'r300-cr'; el.appendChild(box); } var sig = list.join(','); if (box.getAttribute('data-s') !== sig) { box.setAttribute('data-s', sig); box.innerHTML = wallHtml(list, wi, w.k); } box.classList.toggle('w8', list.indexOf(8) >= 0); });
      var g = ld(GK, function () { return { day: tdy(), h: 0, p: 0 }; }), ch = D.getElementById('r215Chart'); if (ch) { ch.classList.toggle('r300-hatch', !!g.h); ch.classList.toggle('r300-portal', !!g.p); }
    } catch (e) {}
  }
  function damage(T, pw) {
    try {
      var o = ld(DK, function () { return { day: tdy(), a: [], b: [], w: 0, hits: 0 }; }), n = dayInfo(tdy()).n, k = (o.hits % 2) ? 'b' : 'a', t = Math.max(1, Math.min(8, T | 0)), add = [t]; o.hits++;
      if (pw >= 20 && t > 1) add.push(t - 1);
      add.forEach(function (f) { /* R328: no section cracks stored */ }); o.a = []; o.b = []; sv(DK, o); renderDmg();
      var g = ld(GK, function () { return { day: tdy(), h: 0, p: 0 }; }), ch = D.getElementById('r215Chart'), nw = false;
      if (n >= 50 && !g.h) { g.h = 1; nw = 'hatch'; } if (n >= 100 && !g.p) { g.p = 1; nw = 'portal'; }
      if (nw) { sv(GK, g); renderDmg(); if (ch) { ch.classList.add('r300-open'); setTimeout(function () { ch.classList.remove('r300-open'); }, 2400); } try { W.__r258 && W.__r258.sfx && W.__r258.sfx('thud', 1); } catch (e) {} }
      return { wall: k, level: t, gate: nw };
    } catch (e) { return null; }
  }

  // ---------- cards (counts only) ----------
  function cards() { var a = []; try { a = JSON.parse(localStorage.getItem(CK) || '[]') || []; } catch (e) {} return Array.isArray(a) ? a : []; }
  function wkStart(k) { var p = k.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return d; }
  function fmt(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function weekCard(startKey) {
    var s = wkStart(startKey), tot = 0, el = 0, lg = 0, goalH = 0, best = { n: 0, k: '' }, pts = 0, hrs = [], i;
    for (i = 0; i < 7; i++) { var d = new Date(s); d.setDate(s.getDate() + i); var k = fmt(d), di = dayInfo(k); tot += di.n; el += di.el; lg += di.lg; goalH += di.goal; pts += di.pts; if (di.n > best.n) best = { n: di.n, k: k }; Object.keys(di.hours).forEach(function (hk) { var h = di.hours[hk]; if (h.n > 0) hrs.push({ d: k, h: hk, n: h.n, l: h.lvl }); }); }
    hrs.sort(function (a, b) { return b.n - a.n; });
    return { t: 'wk', day: fmt(s), n: tot, el: el, lg: lg, gh: goalH, best: best, pts: Math.round(pts), top: hrs.slice(0, 12).map(function (q) { return { n: q.n, l: q.l }; }) };
  }
  function addCard(c) { var a = cards(); if (a.some(function (q) { return q.t === c.t && q.day === c.day && q.m === c.m; })) return false; a.push(c); if (a.length > 120) a.shift(); try { localStorage.setItem(CK, JSON.stringify(a)); } catch (e) {} return true; }
  function poll() {
    try {
      var t = tdy(), di = dayInfo(t), top = []; Object.keys(di.hours).forEach(function (k) { top.push(di.hours[k].n); });
      [50, 100].forEach(function (m) { if (di.n >= m && t >= SINCE) addCard({ t: 'ms', day: t, m: m, n: di.n, el: di.el, lg: di.lg, hrs: top, pts: Math.round(di.pts) }); });
      var cur = fmt(wkStart(t)), prev = new Date(wkStart(t)); prev.setDate(prev.getDate() - 7); var pk = fmt(prev);
      if (pk >= '2026-12-14' && !cards().some(function (q) { return q.t === 'wk' && q.day === pk; })) { var c = weekCard(pk); if (c.n > 0) addCard(c); }
      renderDmg();
    } catch (e) {}
  }
  function cardHtml(c) {
    var moon = '<svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true"><circle cx="60" cy="40" r="22" fill="#111" stroke="rgba(var(--t2-rgb,255,200,205),.7)"/>', top = c.top || (c.hrs || []).map(function (n) { return { n: n, l: 0 }; });
    top.slice(0, 12).forEach(function (q, i) { var a = i / Math.max(1, top.length) * 6.28, r = 3 + Math.min(5, q.n / 6); moon += '<circle cx="' + (60 + Math.cos(a) * 36).toFixed(1) + '" cy="' + (40 + Math.sin(a) * 28).toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + (q.l ? '#ffd46b' : 'rgba(var(--t2-rgb,255,200,205),.85)') + '"/>'; });
    moon += '</svg>';
    var title = c.t === 'ms' ? c.m + ' entries' : 'Week of ' + c.day, lines = c.t === 'ms' ? ['Entries ' + c.n, 'Elite hours ' + c.el, 'Legend hours ' + c.lg, 'Points ' + c.pts] : ['Entries ' + c.n, 'Best day ' + (c.best && c.best.k ? c.best.k + ' (' + c.best.n + ')' : '-'), 'Goal hours ' + c.gh, 'Elite ' + c.el + ' / Legend ' + c.lg, 'Points ' + c.pts];
    return '<div class="r300-card' + (c.t === 'ms' ? ' ms' : '') + '"><div>' + moon + '</div><div><b>' + title + '</b>' + lines.map(function (l) { return '<div>' + l + '</div>'; }).join('') + '</div></div>';
  }
  function summaryHtml() { var t = totals(), cs = cards().slice(-6).reverse(); return '<div class="r300-sum"><div><span>Points today</span><b>' + t.today + '</b></div><div><span>Total</span><b>' + t.total + '</b></div><div><span>Power now</span><b>' + power() + '/20</b></div></div>' + (cs.length ? '<div class="r300-cards">' + cs.map(cardHtml).join('') + '</div>' : '<div class="st6-d">Moon cards appear at 50 and 100 entries and after each week.</div>'); }

  W.__r300 = { power: power, level: level, levels: levels, points: totals, dayInfo: dayInfo, damage: damage, render: renderDmg, cards: cards, weekCard: weekCard, cardHtml: cardHtml, summaryHtml: summaryHtml, poll: poll, ticketPts: ticketPts, lvlOf: lvlOf };
  setTimeout(poll, 2500); setInterval(poll, 6000);
})();
