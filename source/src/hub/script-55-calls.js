// ===== Round 35: call-outcome engine – per-contact best hours to call, answer-rate heatmap, contact score, auto ordering =====
// Data: explicit outcomes in hub_calls_v1 (one tap anywhere) + estimates read from Day End entries / calls (notes such as "did not pick up").
(function () {
  'use strict';
  if (window.hubCalls) return;
  var KEY = 'hub_calls_v1', MODEK = 'hub_sortmode_v1';
  var OUTS = ['Answered', 'No answer', 'Busy', 'Voicemail', 'Call back', 'Wrong number'];
  var REACH = { 'Answered': 1, 'Call back': 1, 'No answer': 0, 'Busy': 0, 'Voicemail': 0 };
  var NOANS = /\b(did ?n[o']?t pick|did ?n[o']?t answer|not pick(?:ing)?|no answer|not answer|unanswered|not reachable|unreachable|switched off|phone off|couldn.?t reach|could not reach|not available|no response|didn.?t respond|not responding|not picked)\b/i;
  var BUSY = /\bbusy\b|\bengaged\b/i, VM = /\bvoice ?mail\b/i, WRONG = /\bwrong number\b|\bnot in service\b|\bnumber (?:is )?invalid\b/i;
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], WORDER = [6, 0, 1, 2, 3, 4, 5]; // week shown Sat → Fri (Maldives)
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) { try { window.hubKit.toast(m); } catch (x) {} } }
  function dg(x) { return String(x || '').replace(/\D/g, ''); }
  function l7(x) { return dg(x).slice(-7); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hl(h) { var s = h % 12 || 12; return s + (h < 12 ? ' am' : ' pm'); }
  function slotLabel(h) { var a = h % 12 || 12, b = (h + 1) % 12 || 12, ap = h < 12 || h === 23 ? 'am' : 'pm', bp = h + 1 < 12 || h + 1 === 24 ? 'am' : 'pm'; return a + (ap !== bp ? ' ' + ap : '') + '–' + b + ' ' + bp; }
  function classify(txt) { txt = String(txt || ''); if (WRONG.test(txt)) return 'Wrong number'; if (VM.test(txt)) return 'Voicemail'; if (BUSY.test(txt)) return 'Busy'; if (NOANS.test(txt)) return 'No answer'; return 'Answered'; }

  // ---------- store ----------
  function load() { var d = jget(KEY, null); return d && Array.isArray(d.ev) ? d : { v: 1, ev: [] }; }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var cache = null, cacheAt = 0, dealsCache = null;
  function bust() { cache = null; dealsCache = null; }
  function dealList() { if (dealsCache) return dealsCache; try { dealsCache = window.hubDeals.deals().list || []; } catch (e) { dealsCache = []; } return dealsCache; }
  function index() {
    var L = dealList(), byNum = {}, byName = {}, byKey = {};
    L.forEach(function (d) { byKey[d.key] = d; (d.numbers || []).forEach(function (n) { var k = l7(n); if (k.length >= 6 && !byNum[k]) byNum[k] = d.key; }); var nm = String(d.name || '').trim().toLowerCase(); if (nm && !byName[nm]) byName[nm] = d.key; });
    return { byNum: byNum, byName: byName, byKey: byKey };
  }
  function keyFor(number, name, ix) {
    ix = ix || index(); var k = l7(number); if (k.length >= 6 && ix.byNum[k]) return ix.byNum[k];
    var nm = String(name || '').trim().toLowerCase(); if (nm && ix.byName[nm]) return ix.byName[nm];
    return k.length >= 6 ? 'n:' + k : '';
  }
  function tsOfEntry(e) { return e.at || e.ts || 0; }

  // ---------- events (explicit + estimated) ----------
  function events() {
    var ix = index(), ex = load().ev.slice(), out = [], i;
    ex.forEach(function (e) { out.push({ key: e.key, ts: e.ts, oc: e.oc, imp: 0 }); });
    var byKey = {}; ex.forEach(function (e) { (byKey[e.key] = byKey[e.key] || []).push(e.ts); });
    function near(key, ts) { var a = byKey[key] || []; for (var j = 0; j < a.length; j++) if (Math.abs(a[j] - ts) < 15 * 60000) return true; return false; }
    dealList().forEach(function (d) {
      (d.entries || []).forEach(function (en) {
        var ts = tsOfEntry(en); if (!ts || !String(en.notes || '').trim()) return; if (near(d.key, ts)) return;
        out.push({ key: d.key, ts: ts, oc: classify(en.notes), imp: 1 });
      });
    });
    try {
      var days = (jget('dayEndReport_v6', {}).days) || {};
      Object.keys(days).forEach(function (k) { var hs = (days[k] && days[k].hours) || {}; Object.keys(hs).forEach(function (hk) {
        ((hs[hk] || {}).calls || []).forEach(function (e, n) {
          var txt = typeof e === 'string' ? e : [e && e.number, e && e.reason, e && e.notes].filter(Boolean).join(' '), m = txt.match(/\+?\d[\d\s\-]{5,}\d/), num = (e && e.number) || (m ? m[0] : '');
          var key = keyFor(num, e && e.deal, ix); if (!key) return;
          var ts = (e && e.at) || new Date(k + 'T' + hk.slice(0, 2) + ':30:00').getTime() + n * 1000; if (!ts || isNaN(ts) || near(key, ts)) return;
          var pre = txt.match(/^\s*\[(Answered|No answer|Voicemail|Busy|Wrong number|Call back)\]/i), oc = pre ? OUTS.filter(function (o) { return o.toLowerCase() === pre[1].toLowerCase(); })[0] || 'Answered' : classify(txt);
          out.push({ key: key, ts: ts, oc: oc, imp: 1 });
        });
      }); });
    } catch (e) {}
    out.sort(function (a, b) { return a.ts - b.ts; });
    return out;
  }

  // ---------- profiles ----------
  function blank() { var hr = [], wd = [], i; for (i = 0; i < 24; i++) hr.push({ n: 0, a: 0 }); for (i = 0; i < 7; i++) wd.push({ n: 0, a: 0 }); return { hr: hr, wd: wd, n: 0, a: 0, last: 0, lastAns: 0, run: 0, wrong: 0, firstAnsAt: 0, tries: 0, ev: [] }; }
  function build() {
    if (cache && Date.now() - cacheAt < 20000) return cache;
    var P = {}, G = blank(), heat = [], i, j; for (i = 0; i < 7; i++) { heat.push([]); for (j = 0; j < 24; j++) heat[i].push({ n: 0, a: 0 }); }
    events().forEach(function (e) {
      var d = new Date(e.ts), h = d.getHours(), w = d.getDay(), p = P[e.key] = P[e.key] || blank();
      p.ev.push(e); p.last = Math.max(p.last, e.ts);
      if (e.oc === 'Wrong number') { p.wrong++; return; }
      var r = REACH[e.oc] || 0;
      [p, G].forEach(function (x) { x.hr[h].n++; x.hr[h].a += r; x.wd[w].n++; x.wd[w].a += r; x.n++; x.a += r; });
      heat[w][h].n++; heat[w][h].a += r;
      if (r) { p.lastAns = Math.max(p.lastAns, e.ts); p.run = 0; if (!p.firstAnsAt) p.firstAnsAt = e.ts; } else { p.run++; if (!p.firstAnsAt) p.tries++; }
    });
    G.heat = heat; cache = { P: P, G: G }; cacheAt = Date.now(); return cache;
  }
  function gRate() { var G = build().G; return G.n >= 10 ? G.a / G.n : 0.5; }
  function prof(key) { var p = build().P[key]; return p || null; }
  function best(p) {
    if (!p) return null; var g = gRate(), b = null, sec = null, h, s;
    var arr = []; for (h = 0; h < 24; h++) { var c = p.hr[h]; if (c.n && c.a > 0) { s = (c.a + g * 2) / (c.n + 2); arr.push({ h: h, s: s, n: c.n, a: c.a }); } }
    arr.sort(function (x, y) { return y.s - x.s || y.n - x.n; }); b = arr[0] || null; sec = arr[1] || null;
    return b ? { h: b.h, s: b.s, n: b.n, a: b.a, second: sec, conf: p.n >= 3 && b.n >= 2 ? 'ok' : 'low' } : null;
  }
  function fit(p, now) {
    var b = best(p); if (!b) return 0; var h = (now || new Date()).getHours(), c = p.hr[h];
    if (c.n >= 2 && c.a === 0) return -1;
    if (b.h === h) return 2; if (b.second && b.second.h === h && b.second.s >= b.s * 0.85) return 2;
    if (b.h === (h + 1) % 24) return 1; return 0;
  }
  function dead(p) { if (!p) return ''; if (p.wrong) return 'wrong'; if (p.run >= 5 && !p.lastAns) return 'noans'; if (p.run >= 6) return 'noans'; return ''; }
  var STW = { 'Lead': 0.3, 'Interested': 0.6, 'Demo Completed': 0.8, 'Going Live': 1, 'No response': 0.15, 'Waiting on Contact': 0.35, 'Overdue': 0.25 };
  function scoreOf(d) {
    var p = prof(d.key), g = gRate(), rate = p && p.n ? (p.a + g * 2) / (p.n + 2) : g, days = d.ts ? (Date.now() - d.ts) / 864e5 : 30, rec = Math.max(0, 1 - days / 30);
    var sw = STW[d.stage] != null ? STW[d.stage] : 0.2, fu = (d.meta && d.meta.follow) ? (d.meta.follow <= ymd(new Date()) ? 1 : 0.3) : 0;
    if (['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') >= 0) return 0;
    var s = Math.round(rate * 35 + rec * 25 + sw * 25 + fu * 15); if (dead(p)) s = Math.round(s * 0.5); return s;
  }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function nextTry(p, now) {
    var b = best(p); if (!b) return null; now = now || new Date(); var d = new Date(now.getTime()), today = d.getHours() < b.h || (d.getHours() === b.h && d.getMinutes() < 40);
    if (!today) d.setDate(d.getDate() + 1); var og = 0; while ((window.hubOff ? window.hubOff.isOff(d) : d.getDay() === 5) && og++ < 8) d.setDate(d.getDate() + 1); // days off (Friday by default) are skipped
    // Round 106: with enough calls on this deal, pick the weekday it answers best on (within the next 7 working days) instead of just the next day
    if (p.n >= 4) { var g = gRate(), bestS = -1, bd = null, off = 0, c0 = new Date(d.getTime()), k; for (k = 0; k < 7; k++) { var c = new Date(c0.getTime()); c.setDate(c.getDate() + k); if (window.hubOff ? window.hubOff.isOff(c) : c.getDay() === 5) continue; var w = p.wd[c.getDay()], sc = (w.a + g * 2) / (w.n + 2); if (sc > bestS + 0.0001) { bestS = sc; bd = c; } } if (bd) d = bd; }
    return { day: d.getDate() === now.getDate() && d.getMonth() === now.getMonth() ? 'today' : (d.getDate() === new Date(now.getTime() + 864e5).getDate() ? 'tomorrow' : WD[d.getDay()]), h: b.h, label: slotLabel(b.h), date: ymd(d) };
  }
  function dealForTask(t) {
    if (!t) return null; var sr = t.src || {}, num = sr.number || (t.nums || [])[0] || '', nm = sr.deal || '';
    if (!num && !nm) { var m = String(t.title || '').match(/\+?\d[\d\s\-]{6,}\d/); if (m) num = m[0]; }
    if (!num && !nm) return null; var k = keyFor(num, nm); return k ? (dealByKey(k) || { key: k, name: nm, numbers: num ? [num] : [], meta: {} }) : null;
  }
  function asDeal(c) {
    var ph = (c.phones || []).filter(Boolean), nm = c.company || [c.first, c.last].filter(Boolean).join(' '); var k = keyFor(ph[0] || '', nm) || ('c:' + c.id);
    var d = dealByKey(k); if (d) return d;
    return { key: k, name: nm, numbers: ph, stage: c.stage || '', ts: c.lastDayTask || c.created || 0, meta: {}, price: '', mvr: '' };
  }
  function profileFor(o) { var k = o.key || keyFor(o.number, o.name); return { key: k, p: k ? prof(k) : null }; }
  function dealByKey(k) { return index().byKey[k] || null; }

  // ---------- logging ----------
  function log(key, oc, ts, o) {
    if (!key || OUTS.indexOf(oc) < 0) return false; var s = load(); s.ev.push({ id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), key: key, ts: ts || Date.now(), oc: oc }); if (s.ev.length > 5000) s.ev = s.ev.slice(-5000); save(s); bust();
    try { document.dispatchEvent(new CustomEvent('hubcalls', { detail: { key: key, oc: oc } })); } catch (e) {}
    if (!o || !o.quiet) { var p = prof(key), b = best(p); toast(oc + ' logged' + (b ? ' · best time ' + slotLabel(b.h) : '')); }
    try { if (window.hubAuto2 && window.hubAuto2.fire) window.hubAuto2.fire('outcome', { key: key, oc: oc }); } catch (e) {}
    return true;
  }
  function undoLast(key) { var s = load(), i; for (i = s.ev.length - 1; i >= 0; i--) if (s.ev[i].key === key) { s.ev.splice(i, 1); save(s); bust(); try { document.dispatchEvent(new CustomEvent('hubcalls', { detail: { key: key } })); } catch (e) {} return true; } return false; }

  // ---------- UI pieces ----------
  var ICO_LOG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" transform="scale(.82) translate(1 1)"/><path d="m15.5 5.5 2 2 3.5-4" stroke-width="2"/></svg>';
  function tile(d) { return '<button type="button" class="dl-ic hc-tile st-none" data-hc-log="' + esc(d.key) + '" title="Log call outcome" aria-label="Log call outcome">' + ICO_LOG + '</button>'; }
  function pill(d) {
    var key = typeof d === 'string' ? d : d.key, p = prof(key), b = best(p), f = fit(p), dd = dead(p), n = p ? p.n : 0;
    if (dd) return '<span class="hc-pill warn" title="' + (dd === 'wrong' ? 'Marked wrong number' : p.run + ' calls in a row not answered') + '">' + (dd === 'wrong' ? 'Wrong number' : 'Try WhatsApp · ' + p.run + ' no answers') + '</span>';
    if (!b) return '<span class="hc-pill dim" title="Log call outcomes to learn the best time">' + (n ? 'No answer yet · ' + n + ' call' + (n === 1 ? '' : 's') : 'Best time: not enough data') + '</span>';
    return '<span class="hc-pill' + (f === 2 ? ' now' : f === 1 ? ' soon' : '') + (b.conf === 'low' ? ' dim' : '') + '" title="' + b.a + ' of ' + b.n + ' answered at this hour' + (b.conf === 'low' ? ' (early guess – a few more calls needed)' : '') + '">' + (f === 2 ? 'Answers now · ' : f === 1 ? 'Best next hour · ' : 'Best ') + slotLabel(b.h) + (b.conf === 'low' ? ' ?' : '') + '</span>';
  }
  function bars(p) {
    var g = gRate(), h, out = '', now = new Date().getHours(); for (h = 7; h <= 21; h++) { var c = p.hr[h], s = c.n ? (c.a + g * 2) / (c.n + 2) : 0, ht = c.n ? Math.max(8, Math.round(s * 100)) : 4; out += '<i class="' + (c.n ? (c.a ? 'on' : 'zero') : '') + (h === now ? ' cur' : '') + '" style="height:' + ht + '%" title="' + hl(h) + ': ' + c.a + ' of ' + c.n + ' answered"><u>' + (h % 12 || 12) + '</u></i>'; }
    return '<div class="hc-bars" role="img" aria-label="Answer rate by hour">' + out + '</div>';
  }
  function card(d) {
    var p = prof(d.key), b = best(p), g = gRate(), nt = nextTry(p), dd = dead(p), h = '';
    h += '<div class="rc-card hc-card" data-hc-card="' + esc(d.key) + '"><div class="rc-ach"><b>Best time to call</b><button type="button" class="rc-mini" data-hc-log="' + esc(d.key) + '">Log call</button></div>';
    if (!p || !p.n) h += '<div class="hc-big">Learning…</div><div class="hc-sub">No calls tracked for this contact yet. Tap <b>Log call</b> after each call (or write the call in Day End) and the best hour appears after 3 calls.</div>';
    else {
      h += '<div class="hc-big">' + (b ? slotLabel(b.h) : 'No answer yet') + (b && b.conf === 'low' ? ' <em>early guess</em>' : '') + '</div>';
      h += '<div class="hc-sub">' + p.a + ' of ' + p.n + ' calls answered (' + Math.round(p.a / Math.max(1, p.n) * 100) + '%) · your average ' + Math.round(g * 100) + '%' + (b && b.second ? ' · also ' + slotLabel(b.second.h) : '') + '</div>' + bars(p);
      var wd = ''; WORDER.forEach(function (w) { var c = p.wd[w]; wd += '<span class="' + (c.a ? 'on' : c.n ? 'zero' : '') + '" title="' + WD[w] + ': ' + c.a + ' of ' + c.n + '">' + WD[w][0] + (c.n ? '<em>' + c.a + '/' + c.n + '</em>' : '') + '</span>'; });
      h += '<div class="hc-wd">' + wd + '</div>';
      if (nt) h += '<div class="hc-next">Next try: <b>' + esc(nt.day) + ' ~ ' + hl(nt.h) + '</b></div>';
      if (dd) h += '<div class="hc-flag">' + (dd === 'wrong' ? 'Marked as a wrong number – check the number.' : p.run + ' calls in a row not answered – try WhatsApp or email instead.') + '</div>';
    }
    return h + '</div>';
  }
  var MENU = null;
  function closeMenu() { if (MENU) { MENU.remove(); MENU = null; } document.removeEventListener('keydown', escK, true); }
  function escK(e) { if (e.key === 'Escape') closeMenu(); }
  function openMenu(btn, key) {
    closeMenu(); var d = dealByKey(key), nm = d ? d.name : '', m = document.createElement('div'); m.className = 'hc-menu'; m.setAttribute('role', 'dialog');
    m.innerHTML = '<div class="hc-mh"><b>' + esc(nm || 'Log call') + '</b><span>' + pill(key) + '</span></div><div class="hc-mg">' + OUTS.map(function (o) { return '<button type="button" data-hc-oc="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="hc-mf"><button type="button" data-hc-undo>Undo last</button><button type="button" data-hc-x>Close</button></div>';
    m.setAttribute('data-key', key); document.body.appendChild(m); MENU = m;
    var phone = window.innerWidth <= 640;
    if (!phone && btn && btn.getBoundingClientRect) { var r = btn.getBoundingClientRect(), w = 270, x = Math.min(window.innerWidth - w - 10, Math.max(10, r.right - w)), y = r.bottom + 6; if (y + 210 > window.innerHeight) y = Math.max(10, r.top - 216); m.style.left = x + 'px'; m.style.top = y + 'px'; } else m.classList.add('sheet');
    document.addEventListener('keydown', escK, true);
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var lg = t.closest('[data-hc-log]'); if (lg) { e.preventDefault(); e.stopPropagation(); openMenu(lg, lg.getAttribute('data-hc-log')); return; }
    if (MENU && MENU.contains(t)) {
      var o = t.closest('[data-hc-oc]'); if (o) { log(MENU.getAttribute('data-key'), o.getAttribute('data-hc-oc')); closeMenu(); return; }
      if (t.closest('[data-hc-undo]')) { var k = MENU.getAttribute('data-key'); toast(undoLast(k) ? 'Last outcome removed' : 'Nothing to undo'); closeMenu(); return; }
      if (t.closest('[data-hc-x]')) closeMenu(); return;
    }
    if (MENU) closeMenu();
  }, true);

  // ---------- heatmap + patterns (Analytics section and tool) ----------
  function heatHtml() {
    var B = build(), G = B.G, heat = G.heat, cols = [], h, mx = 0;
    for (h = 7; h <= 21; h++) cols.push(h);
    var out = '<div class="hc-heat"><div class="hc-hr"><span></span>' + cols.map(function (c) { return '<b>' + (c % 12 || 12) + '</b>'; }).join('') + '</div>';
    WORDER.forEach(function (w) {
      out += '<div class="hc-hr"><span>' + WD[w] + '</span>' + cols.map(function (c) { var x = heat[w][c], r = x.n ? x.a / x.n : 0, a = x.n ? (0.12 + r * 0.78) : 0.04; return '<i class="' + (x.n ? '' : 'e') + '" style="--a:' + a.toFixed(2) + '" title="' + WD[w] + ' ' + hl(c) + ': ' + x.a + ' of ' + x.n + ' answered">' + (x.n ? x.n : '') + '</i>'; }).join('') + '</div>';
    });
    return out + '</div>';
  }
  function topHours(n) { var g = gRate(), G = build().G, a = [], h; for (h = 0; h < 24; h++) { var c = G.hr[h]; if (c.n >= 2) a.push({ h: h, r: (c.a + g * 2) / (c.n + 2), n: c.n, ans: c.a }); } a.sort(function (x, y) { return y.r - x.r || y.n - x.n; }); return a.slice(0, n); }
  function stats() {
    var B = build(), G = B.G, keys = Object.keys(B.P).filter(function (k) { return k.indexOf('n:') !== 0; }), ready = 0, building = 0, deadN = 0, tries = [], skip = {};
    keys.forEach(function (k) { var p = B.P[k], b = best(p); if (b && b.conf === 'ok') ready++; else building++; if (dead(p)) deadN++; if (p.firstAnsAt && p.tries >= 0) tries.push(p.tries + 1); });
    return { calls: G.n, rate: G.n ? G.a / G.n : 0, contacts: keys.length, ready: ready, building: building, dead: deadN, avgTries: tries.length ? tries.reduce(function (a, b) { return a + b; }, 0) / tries.length : 0, est: events().filter(function (e) { return e.imp; }).length };
  }
  function sectionHtml() {
    var s = stats(), th = topHours(3), L = dealList().filter(function (d) { var p = prof(d.key); return p && fit(p) === 2 && !dead(p) && ['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') < 0; });
    var h = '<section id="anCalls" class="in-sec"><div class="in-hd"><h2>Best hours to call</h2><div class="in-seg"><button type="button" data-hc-an="log">Log a call</button></div></div>';
    h += '<div class="an-ks"><div class="an-k"><small>Calls tracked</small><b>' + s.calls + '</b><em>' + s.est + ' estimated from notes</em></div><div class="an-k"><small>Answer rate</small><b>' + (s.calls ? Math.round(s.rate * 100) + '%' : '—') + '</b><em>' + s.contacts + ' contacts</em></div><div class="an-k"><small>Tries to first answer</small><b>' + (s.avgTries ? s.avgTries.toFixed(1) : '—') + '</b><em>average</em></div><div class="an-k"><small>Best-hour profiles</small><b>' + s.ready + '</b><em>' + s.building + ' still learning' + (s.dead ? ' · ' + s.dead + ' flagged' : '') + '</em></div></div>';
    h += '<div class="in-grid"><div class="an-c in-wide"><div class="an-ch">Answer rate by weekday and hour <em>(number = calls, brighter = more answered)</em></div>' + (s.calls ? heatHtml() : '<p class="in-note">No calls yet. Tap the call icon on any deal, or write calls in Day End; patterns appear here.</p>') + '</div>';
    h += '<div class="an-c"><div class="an-ch">Your best hours</div>' + (th.length ? th.map(function (x) { return '<div class="in-b"><span>' + slotLabel(x.h) + '</span><div class="in-t"><i style="width:' + Math.round(x.r * 100) + '%"></i></div><em>' + Math.round(x.r * 100) + '% · ' + x.n + ' calls</em></div>'; }).join('') : '<p class="in-note">Needs at least 2 calls in an hour.</p>') + '</div>';
    h += '<div class="an-c"><div class="an-ch">Answering now</div>' + (L.length ? L.slice(0, 6).map(function (d) { return '<div class="in-r"><span>' + esc(d.name || d.numbers[0] || '') + '<i>' + esc(d.stage || 'no stage') + '</i></span>' + pill(d) + '</div>'; }).join('') + (L.length > 6 ? '<p class="in-note">+ ' + (L.length - 6) + ' more – open Tasks, they are ordered by this.</p>' : '') : '<p class="in-note">Nobody has a best hour right now.</p>') + '</div></div></section>';
    return h;
  }
  function mountSection() {
    var v = document.getElementById('analyticsView'); if (!v) return; var w = v.querySelector('.an-wrap'); if (!w) return; var html = sectionHtml(), cur = w.querySelector('#anCalls');
    if (cur) { if (cur.getAttribute('data-h') === String(html.length)) return; var t = document.createElement('div'); t.innerHTML = html; t.firstChild.setAttribute('data-h', String(html.length)); cur.replaceWith(t.firstChild); return; }
    var d = document.createElement('div'); d.innerHTML = html; var el = d.firstChild; el.setAttribute('data-h', String(html.length)); var ins = w.querySelector('#anIns'), head = w.querySelector('.an-head'), after = ins || head;
    if (after && after.nextSibling) w.insertBefore(el, after.nextSibling); else w.appendChild(el);
  }
  var MT = null; new MutationObserver(function () { var v = document.getElementById('analyticsView'); if (!v || !v.querySelector('.an-wrap') || v.querySelector('#anCalls')) return; if (!MT) MT = setTimeout(function () { MT = 0; mountSection(); }, 160); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('hubcalls', function () { var v = document.getElementById('analyticsView'); if (v && v.querySelector('#anCalls')) setTimeout(mountSection, 50); });
  setInterval(function () { var v = document.getElementById('analyticsView'); if (v && v.offsetParent && v.querySelector('#anCalls')) { bust(); mountSection(); } }, 60000);

  // ---------- record page card ----------
  function mountCard() {
    var host = document.getElementById('recView'); if (!host || host.style.display === 'none') return; var cur; try { cur = window.hubRecord.current(); } catch (e) { return; } if (!cur) return;
    var d = null, aside = host.querySelector('.rc-l'); if (!aside) return;
    if (cur.kind === 'd') d = dealByKey(cur.id);
    else if (cur.kind === 'c') { try { var M = window.hubRecord.model('c', cur.id), ph = (M.props || []).filter(function (p) { return /phone|number|mobile/i.test(p[0]) && p[1]; })[0]; if (ph) { var k = keyFor(ph[1], M.name); d = dealByKey(k) || { key: k, name: M.name, numbers: [ph[1]] }; } } catch (e) {} }
    if (!d || !d.key) return; var html = card(d), old = aside.querySelector('.hc-card');
    if (old) { if (old.getAttribute('data-h') === String(html.length) && old.getAttribute('data-hc-card') === d.key) return; old.remove(); }
    var t = document.createElement('div'); t.innerHTML = html; var el = t.firstChild; el.setAttribute('data-h', String(html.length)); var cards = aside.querySelectorAll('.rc-card'); if (cards[0] && cards[0].nextSibling) aside.insertBefore(el, cards[0].nextSibling); else aside.appendChild(el);
  }
  var CT = null; new MutationObserver(function () { var h = document.getElementById('recView'); if (!h || h.style.display === 'none') return; if (!CT) CT = setTimeout(function () { CT = 0; mountCard(); }, 80); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('hubcalls', function () { setTimeout(mountCard, 40); });

  // ---------- sorting engine (shared by Tasks, Deals, Contacts, Follow-ups, Queue, Today) ----------
  var METRICS = [
    ['auto', 'Best time now (auto)'], ['slot', 'Group by best hour'], ['score', 'Contact score'], ['rate', 'Answer rate'], ['last', 'Last contact'], ['stuck', 'Stuck longest'],
    ['value', 'Deal value'], ['follow', 'Follow-up date'], ['renew', 'Renewal date'], ['stage', 'Stage (furthest first)'], ['name', 'Name A–Z']
  ];
  var STAGES = ['Going Live', 'Demo Completed', 'Interested', 'Lead', 'Waiting on Contact', 'No response', 'Overdue', 'Churn', 'Closed Lost All', 'Closed Won All'];
  function modes() { return jget(MODEK, {}); }
  function modeOf(sec, dflt) { var m = modes()[sec]; return m && m.m ? m : { m: dflt || '', d: 1 }; }
  function setMode(sec, m, d) { var o = modes(); o[sec] = { m: m, d: d == null ? 1 : d }; try { localStorage.setItem(MODEK, JSON.stringify(o)); } catch (e) {} try { document.dispatchEvent(new CustomEvent('hubsort', { detail: { sec: sec } })); } catch (e) {} }
  function num(x) { var n = parseFloat(String(x == null ? '' : x).replace(/[^\d.\-]/g, '')); return isNaN(n) ? 0 : n; }
  function metric(m, d) {
    var p = d ? prof(d.key) : null;
    switch (m) {
      case 'auto': return (fit(p) + 1) * 1000 + scoreOf(d);
      case 'slot': var b = best(p); return b ? 100 - b.h : 0;
      case 'score': return scoreOf(d);
      case 'rate': return p && p.n ? p.a / p.n + Math.min(p.n, 20) / 1000 : -1;
      case 'last': return d.ts || 0;
      case 'stuck': return d.ts ? (Date.now() - d.ts) / 864e5 : 0;
      case 'value': return num(d.mvr) || num(d.price);
      case 'follow': return d.meta && d.meta.follow ? -new Date(d.meta.follow + 'T00:00:00').getTime() : -9e15;
      case 'renew': try { var r = window.hubRenew.all().filter(function (x) { return x.key === d.key || x.id === d.key; })[0]; return r ? -new Date(r.due + 'T00:00:00').getTime() : -9e15; } catch (e) { return -9e15; }
      case 'stage': var i = STAGES.indexOf(d.stage || ''); return i < 0 ? -1 : STAGES.length - i;
      case 'name': return String(d.name || '').toLowerCase();
    }
    return 0;
  }
  function compare(m, dir) { return function (a, b) { var x = metric(m, a), y = metric(m, b), r = typeof x === 'string' ? (x < y ? -1 : x > y ? 1 : 0) * -1 : (y - x); if (m === 'name') r = -r; return (dir === -1 ? -r : r) || (b.ts || 0) - (a.ts || 0); }; }
  function sortDeals(list, sec, dflt) { var o = modeOf(sec, dflt); if (!o.m) return list; return list.slice().sort(compare(o.m, o.d)); }
  function sortBy(arr, sec, toDeal, fallback, dflt) {
    var o = modeOf(sec, dflt); if (!o.m) return fallback ? arr.sort(fallback) : arr; var cmp = compare(o.m === 'slot' ? 'auto' : o.m, o.d), memo = new Map();
    function dd(x) { if (!memo.has(x)) { var v = null; try { v = toDeal(x); } catch (e) {} memo.set(x, v); } return memo.get(x); }
    return arr.sort(function (a, b) { var da = dd(a), db = dd(b); if (!da && !db) return 0; if (!da) return 1; if (!db) return -1; return cmp(da, db); });
  }
  function sortSelect(sec, dflt, extra) {
    var o = modeOf(sec, dflt);
    return '<span class="hc-ord"><label>Order</label><select data-hc-ord="' + esc(sec) + '" aria-label="Order by">' + (dflt === '' || !dflt ? '<option value="">Default</option>' : '') + METRICS.filter(function (m) { return !(extra && extra.skip && extra.skip.indexOf(m[0]) >= 0); }).map(function (m) { return '<option value="' + m[0] + '"' + (o.m === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select><button type="button" class="hc-dir" data-hc-dir="' + esc(sec) + '" title="Reverse order" aria-label="Reverse order">' + (o.d === -1 ? '↑' : '↓') + '</button></span>';
  }
  document.addEventListener('change', function (e) { var s = e.target.closest && e.target.closest('[data-hc-ord]'); if (!s) return; var sec = s.getAttribute('data-hc-ord'), o = modeOf(sec); setMode(sec, s.value, o.d); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-hc-dir]'); if (!b) return; var sec = b.getAttribute('data-hc-dir'), o = modeOf(sec); setMode(sec, o.m, o.d === -1 ? 1 : -1); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-hc-an="log"]'); if (!b) return; var L = dealList().slice().sort(function (a, c) { return (c.ts || 0) - (a.ts || 0); }).slice(0, 1)[0]; pickDeal(); });

  // quick picker: choose a deal then outcome
  function pickDeal() {
    var o = document.createElement('div'); o.className = 'tp-ov hr-fm'; o.innerHTML = '<div class="tp-sh hr-sh"><div class="tp-h"><b>Log a call</b><button class="hr-x" data-x aria-label="Close">✕</button></div><div class="rp-body"><input type="search" class="hc-q" placeholder="Search deal name" autocomplete="off" data-st-off="1"><div class="hc-res"></div></div></div>';
    document.body.appendChild(o); var q = o.querySelector('.hc-q'), res = o.querySelector('.hc-res');
    function draw() { var s = q.value.trim().toLowerCase(), L = dealList().filter(function (d) { return !s || (d.name || '').toLowerCase().indexOf(s) >= 0 || (d.numbers || []).join(' ').replace(/\D/g, '').indexOf(s.replace(/\D/g, '') || '§') >= 0; }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 30); res.innerHTML = L.map(function (d) { return '<button type="button" class="b3-r" data-k="' + esc(d.key) + '"><b>' + esc(d.name || d.numbers[0] || 'Unnamed') + '</b><i>' + esc((d.numbers || [])[0] || '') + '</i></button>'; }).join('') || '<p class="in-note">No match.</p>'; }
    q.addEventListener('input', draw); draw(); setTimeout(function () { q.focus(); }, 40);
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) { o.remove(); return; } var b = e.target.closest('.b3-r'); if (b) { var k = b.getAttribute('data-k'); o.remove(); setTimeout(function () { openMenu(null, k); }, 30); } });
  }

  // ---------- Day End bridge: one tap in the entry form logs an outcome ----------
  window.hubCallsFromFrame = function (number, name, oc) { var k = keyFor(number, name); if (!k) return false; return log(k, oc, Date.now(), { quiet: false }); };

  // ---------- styles ----------
  var st = document.createElement('style');
  st.textContent = '.hc-pill{display:inline-block;font-size:.68rem;font-weight:600;padding:2px 9px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.18));color:inherit;opacity:.9;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:middle}.hc-pill.now{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.2);opacity:1;box-shadow:0 0 12px rgba(var(--accent-rgb,225,42,57),.35)}.hc-pill.soon{border-color:rgba(var(--accent-rgb,225,42,57),.5);opacity:1}.hc-pill.dim{opacity:.6}.hc-pill.warn{border-color:rgba(251,191,36,.5);background:rgba(251,191,36,.1);color:#fbbf24;opacity:1}' +
    '.hc-card .hc-big{font-size:1.5rem;font-weight:800;letter-spacing:.01em;margin:6px 0 2px;background:linear-gradient(135deg,var(--accent,#e11d2e),var(--accent2,#860a1a));-webkit-background-clip:text;background-clip:text;color:transparent}.hc-big em{font-size:.7rem;font-style:normal;font-weight:600;color:var(--text2,#aaa);-webkit-text-fill-color:currentColor;margin-left:6px}.hc-sub{font-size:.76rem;color:var(--text2,#aaa);line-height:1.45}.hc-next{font-size:.8rem;margin-top:10px}.hc-flag{font-size:.76rem;margin-top:10px;padding:8px 10px;border-radius:10px;border:1px solid rgba(251,191,36,.45);background:rgba(251,191,36,.08);color:#fbbf24}' +
    '.hc-bars{display:flex;align-items:flex-end;gap:3px;height:64px;margin:12px 0 4px}.hc-bars i{position:relative;flex:1;min-width:0;border-radius:4px 4px 2px 2px;background:rgba(128,128,128,.28)}.hc-bars i.on{background:linear-gradient(180deg,var(--accent,#e11d2e),var(--accent2,#860a1a))}.hc-bars i.zero{background:rgba(128,128,128,.5)}.hc-bars i.cur{outline:1.5px solid var(--accent,#e11d2e);outline-offset:2px}.hc-bars u{position:absolute;left:0;right:0;bottom:-15px;text-align:center;font-size:.55rem;text-decoration:none;color:var(--text2,#aaa)}.hc-card .hc-bars{margin-bottom:22px}' +
    '.hc-wd{display:flex;gap:4px;margin-top:6px}.hc-wd span{flex:1;text-align:center;font-size:.66rem;padding:5px 0;border-radius:8px;border:1px solid var(--line,rgba(255,255,255,.12));color:var(--text2,#aaa);display:flex;flex-direction:column;gap:1px}.hc-wd span.on{border-color:rgba(var(--accent-rgb,225,42,57),.6);color:inherit;background:rgba(var(--accent-rgb,225,42,57),.14)}.hc-wd em{font-style:normal;font-size:.58rem;opacity:.75}' +
    '.hc-heat{overflow-x:auto;padding-bottom:4px}.hc-hr{display:grid;grid-template-columns:34px repeat(15,minmax(20px,1fr));gap:3px;margin-bottom:3px;min-width:420px;align-items:center}.hc-hr span{font-size:.66rem;color:var(--text2,#aaa)}.hc-hr b{font-size:.6rem;font-weight:600;text-align:center;color:var(--text2,#aaa)}.hc-hr i{display:flex;align-items:center;justify-content:center;height:24px;border-radius:6px;font-style:normal;font-size:.6rem;background:rgba(var(--accent-rgb,225,42,57),var(--a,.1));color:#fff}.hc-hr i.e{background:rgba(128,128,128,.1);color:transparent}' +
    '.hc-menu{position:fixed;z-index:2147483300;width:270px;max-width:calc(100vw - 20px);background:var(--bar,#111);color:var(--text,#fff);border:1px solid var(--accent,#e11d2e);border-radius:16px;padding:12px;box-shadow:0 18px 50px rgba(0,0,0,.6)}.hc-menu.sheet{left:0!important;right:0;top:auto!important;bottom:0;width:100%;max-width:none;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}.hc-mh{display:flex;flex-direction:column;gap:5px;margin-bottom:10px}.hc-mh b{font-size:.9rem;overflow-wrap:anywhere}.hc-mg{display:grid;grid-template-columns:1fr 1fr;gap:7px}.hc-mg button,.hc-mf button{font:inherit;font-size:.8rem;font-weight:600;padding:10px 8px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit;cursor:pointer}.hc-mg button:hover,.hc-mg button:active{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.18)}.hc-mf{display:flex;justify-content:space-between;margin-top:9px}.hc-mf button{border:0;font-size:.74rem;opacity:.75;padding:6px 4px}' +
    '.hc-ord{display:inline-flex;align-items:center;gap:6px;font-size:.74rem}.hc-ord label{opacity:.7}.hc-ord select{font:inherit;font-size:.76rem;padding:6px 8px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.2));background:var(--bar,transparent);color:inherit;max-width:190px}.hc-dir{font:inherit;width:30px;height:30px;border-radius:9px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit;cursor:pointer}.hc-q{width:100%;box-sizing:border-box;font:inherit;padding:11px 12px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit;margin-bottom:8px}.hc-res{max-height:50vh;overflow:auto}' +
    '.dl-ic.hc-tile{border:0;cursor:pointer;padding:0}@media (max-width:640px){.hc-ord select{max-width:150px}}';
  document.head.appendChild(st);

  window.hubCalls = { asDeal: asDeal, dealForTask: dealForTask, dealByKey: dealByKey, OUTS: OUTS, log: log, undo: undoLast, events: events, profile: prof, profileFor: profileFor, keyFor: keyFor, best: best, fit: fit, dead: dead, scoreOf: scoreOf, nextTry: nextTry, tile: tile, pill: pill, card: card, heat: heatHtml, stats: stats, topHours: topHours, bust: bust, classify: classify, slotLabel: slotLabel,
    mount: mountSection, pick: pickDeal, openMenu: openMenu, ORD: { by: sortBy, METRICS: METRICS, mode: modeOf, set: setMode, select: sortSelect, sort: sortDeals, metric: metric, compare: compare }, gRate: gRate };
  var items = window.hubToolsItems = window.hubToolsItems || [];
  items.push({ label: 'Log a call outcome', icon: '✆', fn: pickDeal });
  items.push({ label: 'Best hours to call', icon: '✦', fn: function () { try { window.hubShow('analytics'); } catch (e) {} setTimeout(function () { mountSection(); var s = document.getElementById('anCalls'); if (s && s.scrollIntoView) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 400); } });
})();
