// ===== Round 182: ticket time (from the R181 ticket timer) for Analytics, Reports and Achievements =====
(function () {
  'use strict';
  if (window.hubTT) return;
  var P = function (n) { return (n < 10 ? '0' : '') + n; };
  var dk = function (ms) { var d = new Date(ms); return d.getFullYear() + '-' + P(d.getMonth() + 1) + '-' + P(d.getDate()); };
  function days() { try { return (typeof readDays === 'function' ? readDays() : null) || {}; } catch (e) { return {}; } }
  function tagOf(t) { var g = String(t.tag || '').replace(/[\[\]]/g, '').trim(); if (!g) { var m = /^\s*\[([^\]]+)\]/.exec(t.name || ''); g = m ? m[1].trim() : ''; } return g || 'No type'; }
  function perDay(t, now) {
    var o = {}; (t.s || []).forEach(function (s) {
      var a = +s.s, b = s.e == null ? now : +s.e; if (!(a > 0)) return; if (!(b >= a)) b = a; var g = 0;
      while (g++ < 400) { var d = new Date(a), nx = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(), e = Math.min(b, nx), k = dk(a); o[k] = (o[k] || 0) + (e - a); if (e >= b) break; a = e; }
    }); return o;
  }
  var cache = { src: null, min: -1, list: null };
  function list() {
    var D = days(), min = Math.floor(Date.now() / 60000);
    if (cache.src === D && cache.min === min && cache.list) return cache.list;
    var now = Date.now(), out = [];
    Object.keys(D).forEach(function (k) {
      var tt = D[k] && D[k].tt; if (!tt) return;
      Object.keys(tt).forEach(function (id) {
        var t = tt[id]; if (!t || !t.s || !t.s.length) return;
        var pd = perDay(t, now), ms = 0, long = 0; t.s.forEach(function (s) { var d = Math.max(0, (s.e == null ? now : s.e) - s.s); ms += d; if (d > long) long = d; });
        var last = t.s[t.s.length - 1], fin = t.st === 'closed' ? (+t.fin || (last && last.e) || 0) : 0;
        out.push({ id: id, name: String(t.name || ''), deal: String(t.deal || ''), link: String(t.link || ''), tag: tagOf(t), st: t.st || 'open', home: t.home || k, ms: ms, perDay: pd, sessions: t.s.length, longest: long, first: +t.s[0].s, fin: fin, finDay: fin ? dk(fin) : '' });
      });
    });
    out.sort(function (a, b) { return a.first - b.first; });
    cache = { src: D, min: min, list: out }; return out;
  }
  function inR(k, f, t) { return (!f || k >= f) && (!t || k <= t); }
  // summary for a date range (from/to as yyyy-mm-dd, '' = open)
  function summary(from, to) {
    var L = list(), ms = 0, n = 0, longest = 0, open = 0, paused = 0, done = 0, by = {}, perDayAll = {}, fin = 0;
    L.forEach(function (t) {
      var got = 0; Object.keys(t.perDay).forEach(function (k) { if (inR(k, from, to)) { got += t.perDay[k]; perDayAll[k] = (perDayAll[k] || 0) + t.perDay[k]; } });
      if (!got) return; n++; ms += got; if (got > longest) longest = got;
      if (t.st === 'closed') done++; else if (t.st === 'paused') paused++; else open++;
      if (t.fin && inR(t.finDay, from, to)) fin++;
      var b = by[t.tag] = by[t.tag] || { ms: 0, n: 0 }; b.ms += got; b.n++;
    });
    var types = Object.keys(by).map(function (k) { return [k, by[k].ms, by[k].n]; }).sort(function (a, b) { return b[1] - a[1]; });
    return { ms: ms, n: n, avg: n ? Math.round(ms / n) : 0, longest: longest, open: open, paused: paused, done: done, finished: fin, types: types, perDay: perDayAll };
  }
  function fmt(ms) { var m = Math.round(Math.max(0, ms) / 60000), h = Math.floor(m / 60); return h ? h + 'h ' + P(m % 60) + 'm' : m + 'm'; }
  window.hubTT = { list: list, summary: summary, fmt: fmt, day: dk };
})();
