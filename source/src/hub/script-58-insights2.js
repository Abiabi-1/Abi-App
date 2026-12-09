// ===== Round 35: more insights in Analytics – patterns, plan & price mix, months, productivity, objections, phrases, scripts, data quality, weekly review =====
(function () {
  'use strict';
  if (window.hubIns2) return;
  var TABK = 'hub_ins2_tab', OBJK = 'hub_obj_v1';
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function deals() { try { return window.hubDeals.deals().list || []; } catch (e) { return []; } }
  function isWon(d) { return d.stage === 'Closed Won All'; }
  function isLost(d) { return d.stage === 'Closed Lost All' || d.stage === 'Churn'; }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function bar(label, v, mx, text) { return '<div class="in-b"><span title="' + esc(label) + '">' + esc(label) + '</span><div class="in-t"><i style="width:' + Math.max(2, Math.round(v / Math.max(1, mx) * 100)) + '%"></i></div><em>' + esc(text) + '</em></div>'; }
  function arrow(cur, prev, unit) {
    if (prev == null || cur == null) return '<span class="i2-ar fl">–</span>'; var d = cur - prev; if (unit === 'pts') d = Math.round(d); else d = prev ? Math.round(d * 100 / prev) : (cur ? 100 : 0);
    if (!d) return '<span class="i2-ar fl">= same</span>'; return '<span class="i2-ar ' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '▲ +' : '▼ ') + d + (unit === 'pts' ? ' pts' : '%') + '</span>';
  }
  function sortObj(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }); }
  function stripName(n) { return String(n || '').replace(/^\[[^\]]*\]\s*/, '').trim(); }

  // ---------- tab: patterns ----------
  function tabPatterns() {
    var L = deals(), won = L.filter(isWon), lost = L.filter(isLost), h = '';
    var byPlan = {}, byWd = {}, byBand = {};
    L.forEach(function (d) {
      var pl = d.plan || 'No plan'; (byPlan[pl] = byPlan[pl] || { n: 0, w: 0, l: 0 }); byPlan[pl].n++; if (isWon(d)) byPlan[pl].w++; if (isLost(d)) byPlan[pl].l++;
      if (d.first) { var dt = new Date(d.first), wd = WD[dt.getDay()], hr = dt.getHours(), band = hr < 12 ? 'Morning (before 12)' : hr < 15 ? 'Midday (12–3 pm)' : hr < 18 ? 'Afternoon (3–6 pm)' : 'Evening (after 6)'; (byWd[wd] = byWd[wd] || { n: 0, w: 0, l: 0 }); byWd[wd].n++; if (isWon(d)) byWd[wd].w++; if (isLost(d)) byWd[wd].l++; (byBand[band] = byBand[band] || { n: 0, w: 0, l: 0 }); byBand[band].n++; if (isWon(d)) byBand[band].w++; if (isLost(d)) byBand[band].l++; }
    });
    function block(title, o, order) {
      var ks = order || Object.keys(o).sort(function (a, b) { return o[b].n - o[a].n; }); ks = ks.filter(function (k) { return o[k]; }); var mx = Math.max.apply(null, ks.map(function (k) { return o[k].n; }).concat([1]));
      return '<div class="an-c"><div class="an-ch">' + title + '</div>' + (ks.length ? ks.map(function (k) { var x = o[k], c = x.w + x.l; return bar(k, x.n, mx, x.n + ' deals · ' + (c ? pct(x.w, c) + '% won' : 'none closed')); }).join('') : '<p class="in-note">No data yet.</p>') + '</div>';
    }
    var wonN = won.length; try { wonN = window.hubLib.won().length; } catch (e) {}   // Round 100: same Won Deals list as everywhere else
    h += '<div class="an-ks"><div class="an-k"><small>Deals</small><b>' + L.length + '</b><em>' + wonN + ' won · ' + lost.length + ' lost/churned</em></div><div class="an-k"><small>Win rate</small><b>' + (wonN + lost.length ? pct(wonN, wonN + lost.length) + '%' : '—') + '</b><em>of closed deals</em></div></div>';
    h += '<div class="in-grid">' + block('Win rate by plan', byPlan) + block('First contact: weekday', byWd, ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']) + block('First contact: time of day', byBand, ['Morning (before 12)', 'Midday (12–3 pm)', 'Afternoon (3–6 pm)', 'Evening (after 6)']);
    var rs = {}; try { window.hubLost.entries().list.forEach(function (e) { if (e.kind !== 'churn' || true) { var r = e.reason || 'No reason'; rs[r] = (rs[r] || 0) + 1; } }); } catch (e) {}
    var rk = sortObj(rs), rm = rs[rk[0]] || 1; h += '<div class="an-c"><div class="an-ch">Why deals were lost</div>' + (rk.length ? rk.slice(0, 8).map(function (k) { return bar(k, rs[k], rm, rs[k] + ''); }).join('') : '<p class="in-note">Add a reason on Lost Deals to see this.</p>') + '</div></div>';
    return h;
  }

  // ---------- tab: plan & price mix ----------
  function num(x) { var n = parseFloat(String(x == null ? '' : x).replace(/[^\d.\-]/g, '')); return isNaN(n) ? 0 : n; }
  function tabMix() {
    var L = deals().filter(function (d) { return d.plan || d.price; }), byPlan = {}, byBill = {}, rev = 0, bands = { 'Under 100': 0, '100–299': 0, '300–599': 0, '600+': 0 };
    L.forEach(function (d) { var p = d.plan || 'No plan', v = num(d.mvr) || num(d.price); byPlan[p] = byPlan[p] || { n: 0, v: 0 }; byPlan[p].n++; byPlan[p].v += v; var b = d.billing || 'No billing'; byBill[b] = byBill[b] || { n: 0, v: 0 }; byBill[b].n++; byBill[b].v += v; rev += v; bands[v < 100 ? 'Under 100' : v < 300 ? '100–299' : v < 600 ? '300–599' : '600+']++; });
    var pk = Object.keys(byPlan).sort(function (a, b) { return byPlan[b].n - byPlan[a].n; }), mx = Math.max.apply(null, pk.map(function (k) { return byPlan[k].n; }).concat([1]));
    var h = '<div class="an-ks"><div class="an-k"><small>Deals with a plan or price</small><b>' + L.length + '</b><em>of ' + deals().length + '</em></div><div class="an-k"><small>Total listed value</small><b>' + Math.round(rev).toLocaleString() + '</b><em>' + (L.length ? 'avg ' + Math.round(rev / L.length).toLocaleString() : '') + '</em></div></div><div class="in-grid">';
    h += '<div class="an-c"><div class="an-ch">Plans</div>' + (pk.length ? pk.map(function (k) { return bar(k, byPlan[k].n, mx, byPlan[k].n + ' · ' + Math.round(byPlan[k].v).toLocaleString()); }).join('') : '<p class="in-note">No plans recorded yet.</p>') + '</div>';
    var bk = Object.keys(byBill).sort(function (a, b) { return byBill[b].n - byBill[a].n; }), bm = Math.max.apply(null, bk.map(function (k) { return byBill[k].n; }).concat([1]));
    h += '<div class="an-c"><div class="an-ch">Billing</div>' + (bk.length ? bk.map(function (k) { return bar(k, byBill[k].n, bm, byBill[k].n + ' · ' + Math.round(byBill[k].v).toLocaleString()); }).join('') : '<p class="in-note">No billing recorded yet.</p>') + '</div>';
    var bn = Object.keys(bands), bmx = Math.max.apply(null, bn.map(function (k) { return bands[k]; }).concat([1]));
    h += '<div class="an-c"><div class="an-ch">Price bands</div>' + bn.map(function (k) { return bar(k, bands[k], bmx, bands[k] + ''); }).join('') + '</div></div>';
    return h;
  }

  // ---------- period stats ----------
  function periodStats(a, b) { // [a,b) timestamps
    var L = deals(), ents = 0, nd = 0, won = 0, days = {}; L.forEach(function (d) { if ((d.first || 0) >= a && (d.first || 0) < b) nd++; var w = false; (d.entries || []).forEach(function (e) { var t = e.at || e.ts || 0; if (t >= a && t < b) { ents++; days[e.day] = 1; } if (!w && e.stage === 'Closed Won All' && t >= a && t < b) { w = true; } }); if (w) won++; });
    var ev = [], ans = 0, tot = 0; try { ev = window.hubCalls.events().filter(function (e) { return e.ts >= a && e.ts < b && e.oc !== 'Wrong number'; }); ev.forEach(function (e) { tot++; if (e.oc === 'Answered' || e.oc === 'Call back') ans++; }); } catch (e) {}
    var hrs = 0; try { for (var t = a; t < b; t += 864e5) { var c = window.hubHR.calc(ymd(new Date(t))); hrs += c.worked / 36e5; } } catch (e) {}
    try { won = window.hubLib.won(ymd(new Date(a)), ymd(new Date(b - 1))).length; } catch (e) {}   // Round 83: same source as the Won Deals page
    return { entries: ents, newDeals: nd, won: won, calls: tot, rate: tot ? ans / tot : null, hours: hrs, perHour: hrs > 0 ? ents / hrs : null, activeDays: Object.keys(days).length };
  }
  function monthRange(off) { var n = new Date(), s = new Date(n.getFullYear(), n.getMonth() + off, 1), e = new Date(n.getFullYear(), n.getMonth() + off + 1, 1); return [s.getTime(), e.getTime(), s]; }
  function weekRange(off) { var n = new Date(); n.setHours(0, 0, 0, 0); var s = new Date(n.getTime() - ((n.getDay() + 1) % 7) * 864e5 + off * 7 * 864e5); return [s.getTime(), s.getTime() + 7 * 864e5, s]; }
  function tabMonths() {
    var m0 = monthRange(0), m1 = monthRange(-1), a = periodStats(m0[0], Math.min(m0[1], Date.now() + 1)), b = periodStats(m1[0], m1[1]), g = jget('hub_goals_v1', { day: 30, week: 150, month: 3 });
    var rows = [['Entries', a.entries, b.entries, ''], ['New deals', a.newDeals, b.newDeals, ''], ['Deals closed won', a.won, b.won, ''], ['Calls tracked', a.calls, b.calls, ''], ['Answer rate', a.rate == null ? null : Math.round(a.rate * 100), b.rate == null ? null : Math.round(b.rate * 100), '%'], ['Hours worked', Math.round(a.hours * 10) / 10, Math.round(b.hours * 10) / 10, ' h'], ['Entries per hour worked', a.perHour == null ? null : Math.round(a.perHour * 10) / 10, b.perHour == null ? null : Math.round(b.perHour * 10) / 10, '']];
    var h = '<div class="i2-t"><div class="i2-th"><span></span><b>' + esc(m0[2].toLocaleDateString('en-GB', { month: 'long' })) + ' so far</b><b>' + esc(m1[2].toLocaleDateString('en-GB', { month: 'long' })) + '</b><b>Change</b></div>' + rows.map(function (r) { return '<div class="i2-tr"><span>' + r[0] + '</span><b>' + (r[1] == null ? '—' : r[1] + r[3]) + '</b><b>' + (r[2] == null ? '—' : r[2] + r[3]) + '</b><b>' + (r[3] === '%' ? arrow(r[1], r[2], 'pts') : arrow(r[1], r[2])) + '</b></div>'; }).join('') + '</div>';
    var left = Math.max(0, (g.month || 0) - a.won), dleft = 0, t = new Date(); for (var d = new Date(); d.getMonth() === t.getMonth(); d.setDate(d.getDate() + 1)) if (!(window.hubOff && window.hubOff.isOff(d))) dleft++;
    h += '<div class="an-c i2-pace"><div class="an-ch">Goal pacing</div>' + (g.month ? '<p>Month goal: <b>' + g.month + '</b> closed deals · closed so far <b>' + a.won + '</b>' + (left ? ' · <b>' + left + '</b> to go in <b>' + dleft + '</b> working day' + (dleft === 1 ? '' : 's') + (dleft ? ' (about ' + (Math.round(left / dleft * 10) / 10) + ' a day)' : '') : ' · goal reached') + '</p>' : '<p class="in-note">Set a monthly goal in the Pipeline section above.</p>') + '<p class="in-note">Entries goal today ' + (g.day || 0) + ' · this week ' + (g.week || 0) + '. Pacing counts Fridays as days off.</p></div>';
    return h;
  }

  // ---------- tab: productivity ----------
  function tabProd() {
    var rows = [], now = new Date(), i; for (i = 0; i < 14; i++) { var d = new Date(now.getTime() - i * 864e5), k = ymd(d), c = null; try { c = window.hubHR.calc(k); } catch (e) {} if (!c || !c.worked) continue; var n = 0; deals().forEach(function (x) { (x.entries || []).forEach(function (e) { if (e.day === k) n++; }); }); rows.push({ k: k, h: c.worked / 36e5, n: n }); }
    var h = '';
    if (!rows.length) h += '<p class="in-note">Clock in on a few days (HR → Time clock) and this page shows entries per hour worked.</p>';
    else {
      var mx = Math.max.apply(null, rows.map(function (r) { return r.n / Math.max(0.1, r.h); }).concat([1])), tot = rows.reduce(function (a, r) { return a + r.n; }, 0), th = rows.reduce(function (a, r) { return a + r.h; }, 0);
      h += '<div class="an-ks"><div class="an-k"><small>Entries per hour worked</small><b>' + (th ? (tot / th).toFixed(1) : '—') + '</b><em>last 14 days</em></div><div class="an-k"><small>Best day</small><b>' + esc((rows.slice().sort(function (a, b) { return b.n / b.h - a.n / a.h; })[0] || {}).k || '—').slice(5) + '</b><em>most entries per hour</em></div></div><div class="an-c"><div class="an-ch">Per day</div>' + rows.map(function (r) { var v = r.n / Math.max(0.1, r.h); return bar(r.k.slice(5), v, mx, r.n + ' in ' + r.h.toFixed(1) + ' h'); }).join('') + '</div>';
    }
    // break effect
    var after = 0, hrsAfter = 0, br = 0; try { for (i = 0; i < 30; i++) { var kk = ymd(new Date(now.getTime() - i * 864e5)), cc = window.hubHR.calc(kk); (cc.ses || []).forEach(function (s) { (s.br || []).forEach(function (b) { if (!b.e) return; br++; hrsAfter += 1; deals().forEach(function (x) { (x.entries || []).forEach(function (e) { if (e.at && e.at >= b.e && e.at < b.e + 36e5) after++; }); }); }); }); } } catch (e) {}
    var allE = 0, allH = 0; for (i = 0; i < 30; i++) { var k2 = ymd(new Date(now.getTime() - i * 864e5)); try { var c2 = window.hubHR.calc(k2); allH += c2.worked / 36e5; } catch (e) {} } deals().forEach(function (x) { (x.entries || []).forEach(function (e) { if (e.at && e.at > now.getTime() - 30 * 864e5) allE++; }); });
    h += '<div class="an-c"><div class="an-ch">Break effect</div>' + (br >= 4 && allH ? '<p>In the hour after a break you log <b>' + (after / Math.max(1, hrsAfter)).toFixed(1) + '</b> entries; your hourly average is <b>' + (allE / allH).toFixed(1) + '</b>.</p>' : '<p class="in-note">Needs at least 4 finished breaks with exact-time entries (last 30 days).</p>') + '</div>';
    // shift planner
    var th2 = []; try { th2 = window.hubCalls.topHours(3); } catch (e) {} var S0 = {}; try { S0 = window.hubHR.state().set; } catch (e) {}
    h += '<div class="an-c"><div class="an-ch">Shift planner</div>' + (th2.length ? '<p>Contacts answer most at <b>' + th2.map(function (x) { return window.hubCalls.slotLabel(x.h) + ' (' + Math.round(x.r * 100) + '%)'; }).join(', ') + '</b>.</p><p class="in-note">Your shift is ' + esc(S0.shiftStart || '09:00') + '–' + esc(S0.shiftEnd || '17:00') + '. Put calls in the hours above and keep admin, emails and notes for the quiet hours.</p><div class="in-act"><button type="button" data-i2="slot">Group my tasks by best hour</button><button type="button" data-i2="auto">Order tasks by best time now</button></div>' : '<p class="in-note">Log call outcomes for a few days and the planner suggests which hours to call in.</p>') + '</div>';
    return h;
  }

  // ---------- objections ----------
  var OBJ = [['Too expensive', /expensive|too much|price (is )?high|cheaper|discount|budget/i], ['Needs time', /think about|need(s)? time|get back to (me|you)|busy (now|right now)/i], ['Already has a system', /already (have|use|using)|existing (system|pos)|current (system|pos)/i], ['Not interested', /not interested|no need|(dont|don't|do not) need/i], ['Ask boss / partner', /ask (my )?(boss|partner|manager|owner)|discuss with|talk to (my )?(boss|partner|owner)/i], ['Needs setup help', /(no|not enough) staff|(cant|can't|cannot) set ?up|difficult|complicated/i], ['Missing feature', /(doesn.t|does not|dont|don't) have|missing|need(s)? (a )?feature/i]];
  function objStore() { var o = jget(OBJK, null); if (!o || !Array.isArray(o.ev)) o = { v: 1, ev: [], replies: {} }; o.replies = o.replies || {}; return o; }
  function objLog(key, tag) { var o = objStore(); o.ev.push({ key: key, ts: Date.now(), tag: tag }); if (o.ev.length > 2000) o.ev = o.ev.slice(-2000); try { localStorage.setItem(OBJK, JSON.stringify(o)); } catch (e) {} toast('Objection noted: ' + tag); }
  function tabObj() {
    var L = deals(), st = objStore(), by = {}; OBJ.forEach(function (o) { by[o[0]] = { k: {}, w: 0, l: 0 }; });
    L.forEach(function (d) { var txt = (d.entries || []).map(function (e) { return e.notes; }).join(' \n '); OBJ.forEach(function (o) { if (o[1].test(txt)) by[o[0]].k[d.key] = 1; }); });
    st.ev.forEach(function (e) { by[e.tag] = by[e.tag] || { k: {}, w: 0, l: 0 }; by[e.tag].k[e.key] = 1; });
    var names = Object.keys(by).sort(function (a, b) { return Object.keys(by[b].k).length - Object.keys(by[a].k).length; }), idx = {}; L.forEach(function (d) { idx[d.key] = d; });
    var mx = Math.max.apply(null, names.map(function (n) { return Object.keys(by[n].k).length; }).concat([1]));
    var h = '<p class="in-note">Counts come from notes that mention the objection (estimated) and from objections you tap in the call outcome menu. Write down the reply that works and copy it when needed.</p>';
    h += names.map(function (n) { var ks = Object.keys(by[n].k), w = 0, l = 0; ks.forEach(function (k) { if (idx[k] && isWon(idx[k])) w++; else if (idx[k] && isLost(idx[k])) l++; }); return '<div class="an-c i2-obj" data-obj="' + esc(n) + '"><div class="an-ch">' + esc(n) + ' <em>' + ks.length + ' deal' + (ks.length === 1 ? '' : 's') + (w + l ? ' · ' + pct(w, w + l) + '% still won' : '') + '</em></div><div class="in-t"><i style="width:' + Math.round(ks.length / mx * 100) + '%"></i></div><textarea data-i2obj="' + esc(n) + '" rows="2" placeholder="Reply that works for this objection">' + esc(st.replies[n] || '') + '</textarea><div class="in-act"><button type="button" data-i2="objcopy" data-n="' + esc(n) + '">Copy reply</button></div></div>'; }).join('');
    return h;
  }

  // ---------- phrases ----------
  function words(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9ހ-޿' ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2 && !/^(the|and|for|with|that|this|was|were|has|have|had|are|you|your|they|them|their|will|from|then|but|not|his|her|she|him|who|can|did|out|all|any|its|about|said|told|call|called|number)$/.test(w); }); }
  var PH = { q: '' };
  function phraseStats(q) { var L = deals(), s = q.toLowerCase().trim(), n = 0, w = 0, l = 0, tw = 0, tl = 0; L.forEach(function (d) { var txt = (d.entries || []).map(function (e) { return e.notes; }).join(' ').toLowerCase(); if (isWon(d)) tw++; if (isLost(d)) tl++; if (s && txt.indexOf(s) >= 0) { n++; if (isWon(d)) w++; if (isLost(d)) l++; } }); return { n: n, w: w, l: l, base: pct(tw, tw + tl) }; }
  function tabPhrases() {
    var L = deals(), cnt = {}, cw = {}, nw = 0, nl = 0; L.forEach(function (d) { var won = isWon(d), lost = isLost(d); if (!won && !lost) return; if (won) nw++; else nl++; var seen = {}, ws = words((d.entries || []).map(function (e) { return e.notes; }).join(' . ')); for (var i = 0; i < ws.length - 1; i++) { var p = ws[i] + ' ' + ws[i + 1]; if (seen[p]) continue; seen[p] = 1; cnt[p] = (cnt[p] || 0) + 1; if (won) cw[p] = (cw[p] || 0) + 1; } });
    var rows = Object.keys(cnt).filter(function (p) { return cnt[p] >= 3; }).map(function (p) { var w = cw[p] || 0; return { p: p, n: cnt[p], rate: w / cnt[p] }; }), base = nw + nl ? nw / (nw + nl) : 0; rows.sort(function (a, b) { return Math.abs(b.rate - base) * Math.log(b.n + 1) - Math.abs(a.rate - base) * Math.log(a.n + 1); });
    var h = '<div class="i2-sr"><input type="search" data-i2q placeholder="Search a phrase, e.g. discount" value="' + esc(PH.q) + '" data-st-off="1"></div>';
    if (PH.q.trim()) { var s = phraseStats(PH.q); h += '<div class="an-c"><div class="an-ch">“' + esc(PH.q) + '”</div><p>Appears in <b>' + s.n + '</b> deal' + (s.n === 1 ? '' : 's') + (s.w + s.l ? ' · <b>' + pct(s.w, s.w + s.l) + '%</b> of those closed as won (all deals: ' + s.base + '%)' : '') + '</p></div>'; }
    h += '<div class="an-c"><div class="an-ch">Phrases that stand out <em>in closed deals</em></div>' + (rows.length ? rows.slice(0, 10).map(function (r) { return bar(r.p, r.n, rows[0].n, Math.round(r.rate * 100) + '% won · ' + r.n + ' deals'); }).join('') + '<p class="in-note">Baseline win rate is ' + Math.round(base * 100) + '%. Phrases above it tend to come before a win; below it, before a loss. Small numbers prove nothing yet.</p>' : '<p class="in-note">Needs closed deals with notes; phrases used in at least 3 closed deals appear here.</p>') + '</div>';
    return h;
  }

  // ---------- scripts library ----------
  function tabScripts() {
    var T = []; try { T = window.hubTools.templates() || []; } catch (e) {} var L = deals(), rows = T.map(function (t) { var n = 0, w = 0; L.forEach(function (d) { var s = (d.meta || {}).sent || {}; if (s['tpl:' + t.id] || s[t.id]) { n++; if (isWon(d)) w++; } }); return { t: t, n: n, w: w }; }).sort(function (a, b) { return b.n - a.n; });
    var h = '<div class="an-c"><div class="an-ch">Your message templates <em>by use</em></div>' + (rows.length ? rows.slice(0, 10).map(function (r) { return '<div class="i2-sc"><div><b>' + esc(r.t.name || 'Template') + '</b><i>' + (r.n ? 'sent to ' + r.n + ' deal' + (r.n === 1 ? '' : 's') + ' · ' + pct(r.w, r.n) + '% now won' : 'not sent yet') + '</i></div><button type="button" data-i2="copytpl" data-id="' + esc(r.t.id) + '">Copy</button></div>'; }).join('') : '<p class="in-note">Create templates in Tools → Templates.</p>') + '</div>';
    var notes = []; L.filter(isWon).forEach(function (d) { (d.entries || []).forEach(function (e) { if (/Demo Completed|Going Live|Interested/.test(e.stage || '') && String(e.notes || '').length >= 40) notes.push({ n: e.notes, d: stripName(d.name) }); }); });
    h += '<div class="an-c"><div class="an-ch">Notes written in deals you won</div>' + (notes.length ? notes.slice(-8).reverse().map(function (x) { return '<div class="i2-sc"><div><b>' + esc(x.d) + '</b><i>' + esc(x.n.slice(0, 160)) + '</i></div><button type="button" data-i2="copytxt" data-t="' + esc(x.n) + '">Copy</button></div>'; }).join('') : '<p class="in-note">When deals close as won, the notes you wrote on the way show up here to reuse.</p>') + '</div>';
    return h;
  }

  // ---------- data quality ----------
  function norm7(n) { var d = String(n || '').replace(/\D/g, ''); return d.length >= 7 ? d.slice(-7) : ''; }
  function nameKey(n) { return stripName(n).toLowerCase().replace(/\b(pvt|ltd|private|limited|co|company|the|maldives|mv)\b/g, '').replace(/[^a-z0-9ހ-޿]+/g, ''); }
  function dupGroups() {
    var L = deals(), by = {}, groups = [], seen = {}; function add(k, d) { if (!k) return; (by[k] = by[k] || []).push(d); }
    L.forEach(function (d) { (d.links || []).forEach(function (n) { add('n' + String(n).toLowerCase(), d); }); if (nameKey(d.name).length >= 4) add('m' + nameKey(d.name), d); });
    Object.keys(by).forEach(function (k) { var g = by[k].filter(function (d, i, a) { return a.indexOf(d) === i; }); if (g.length < 2) return; var sig = g.map(function (d) { return d.key; }).sort().join('||'); if (seen[sig]) return; seen[sig] = 1; groups.push({ why: k[0] === 'n' ? 'Same HubSpot link' : 'Same name', items: g }); });
    return groups.filter(function (g) { return g.items.every(function (d) { return d.key.indexOf('r:') !== 0; }); });
  }
  function missing() {
    var L = deals().filter(function (d) { return !isWon(d) && !isLost(d); }), out = { link: [], plan: [], price: [], follow: [] };
    L.forEach(function (d) { if (!(d.links || [])[0]) out.link.push(d); if (!d.plan) out.plan.push(d); if (!d.price) out.price.push(d); if (!(d.meta && d.meta.follow)) out.follow.push(d); }); return out;
  }
  function fmtNum(n) { var d = String(n || '').replace(/\D/g, ''); if (/^00960/.test(d)) d = d.slice(2); if (d.length === 7) d = '960' + d; if (/^960\d{7}$/.test(d)) return '+960-' + d.slice(3, 6) + '-' + d.slice(6); return null; }
  function badNumbers() { var out = [], seen = {}; deals().forEach(function (d) { (d.numbers || []).forEach(function (n) { var f = fmtNum(n); if (f && f !== n && !seen[n]) { seen[n] = 1; out.push({ from: n, to: f, name: d.name }); } }); }); return out; }
  function relMap() {
    var L = deals(), by = {}, free = /^(gmail|yahoo|hotmail|outlook|icloud|live|msn|proton|protonmail)\./i; L.forEach(function (d) { var m = String(d.email || '').split('@')[1]; if (m && !free.test(m)) (by['d:' + m.toLowerCase()] = by['d:' + m.toLowerCase()] || []).push(d); var nk = nameKey(d.name).slice(0, 8); if (nk.length >= 5) (by['s:' + nk] = by['s:' + nk] || []).push(d); });
    return Object.keys(by).map(function (k) { return { why: k[0] === 'd' ? 'Same email domain (' + k.slice(2) + ')' : 'Similar business name', items: by[k].filter(function (d, i, a) { return a.indexOf(d) === i; }) }; }).filter(function (g) { return g.items.length > 1; });
  }
  function openTickets() { var T = []; try { T = (jget('tickets_v1', {}).tickets) || []; if (!Array.isArray(T)) T = Object.keys(T).map(function (k) { return T[k]; }); } catch (e) {} return T.filter(function (t) { return t && !t.closed; }); }
  function tix(d) { var k7 = (d.numbers || []).map(norm7).filter(Boolean), nm = nameKey(d.name), c = 0; openTickets().forEach(function (t) { var tn = norm7(t.number || t.phone || ''), dn = nameKey(t.deal || t.contact || t.subject || ''); if ((tn && k7.indexOf(tn) >= 0) || (nm && dn && dn.indexOf(nm) >= 0 && nm.length >= 5)) c++; }); return c; }
  function tabQuality() {
    var dg = (window.hubR105 && window.hubR105.dupGroups) ? window.hubR105.dupGroups() : dupGroups(), ms = missing(), bn = badNumbers(), rm = relMap(), ot = openTickets(), h = '<div class="an-ks"><div class="an-k"><small>Possible duplicates</small><b>' + dg.length + '</b><em>groups</em></div><div class="an-k"><small>Open deals missing HubSpot link</small><b>' + ms.link.length + '</b><em>' + ms.plan.length + ' without plan</em></div><div class="an-k"><small>Open tickets</small><b>' + ot.length + '</b><em>linked to deals</em></div></div>';
    h += '<div class="in-act"><button type="button" data-i2="dups">Review duplicates</button><button type="button" data-i2="miss">Show missing info</button></div>';
    h += '<div class="an-c"><div class="an-ch">Related deals <em>similar business name</em></div>' + (rm.length ? rm.slice(0, 8).map(function (g) { return '<div class="i2-sc"><div><b>' + esc(g.why) + '</b><i>' + esc(g.items.slice(0, 5).map(function (d) { return stripName(d.name) || (d.numbers || [])[0]; }).join(' · ')) + '</i></div></div>'; }).join('') : '<p class="in-note">No related deals found.</p>') + '</div>';
    var tk = deals().map(function (d) { return [d, tix(d)]; }).filter(function (x) { return x[1] && !isWon(x[0]) && !isLost(x[0]); });
    h += '<div class="an-c"><div class="an-ch">Deals with an open ticket <em>check before you call</em></div>' + (tk.length ? tk.slice(0, 8).map(function (x) { return '<div class="i2-sc"><div><b>' + esc(stripName(x[0].name)) + '</b><i>' + x[1] + ' open ticket' + (x[1] === 1 ? '' : 's') + ' · ' + esc(x[0].stage || 'no stage') + '</i></div><button type="button" data-i2="open" data-k="' + esc(x[0].key) + '">Open</button></div>'; }).join('') : '<p class="in-note">No open tickets match a deal.</p>') + '</div>';
    return h;
  }
  // duplicate merge panel
  function panel(title, html) {
    var o = document.createElement('div'); o.className = 'tp-ov hr-fm'; o.innerHTML = '<div class="tp-sh hr-sh hr-wide"><div class="tp-h"><b>' + esc(title) + '</b><button class="hr-x" data-x aria-label="Close">✕</button></div><div class="rp-body">' + html + '</div></div>'; document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) o.remove(); }); return o;
  }
  function dupPanel() {
    if (window.hubR105 && window.hubR105.dupes) return window.hubR105.dupes();   // Round 116: one duplicate finder everywhere
    var G = dupGroups(); var html = G.length ? G.slice(0, 40).map(function (g, gi) { return '<div class="an-c i2-dg" data-g="' + gi + '"><div class="an-ch">' + esc(g.why) + '</div>' + g.items.map(function (d, i) { return '<label class="i2-dr"><input type="radio" name="p' + gi + '" value="' + esc(d.key) + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + esc(d.name || '(no name)') + '</b><i>' + esc((d.numbers || []).join(', ')) + ' · ' + (d.entries || []).length + ' entries · ' + esc(d.stage || 'no stage') + '</i></span></label>'; }).join('') + '<div class="in-act"><button type="button" data-i2="merge" data-g="' + gi + '">Merge into the selected one</button><button type="button" data-i2="notdup" data-g="' + gi + '">Not duplicates</button></div></div>'; }).join('') : '<p class="in-note">No possible duplicates found.</p>';
    var o = panel('Review duplicates', html + '<p class="in-note">Merging joins entries, numbers and the latest stage under the deal you select. You can undo it from “Merged deals” below.</p>' + mergedList()); o.__g = G; o.addEventListener('click', function (e) { var b = e.target.closest('[data-i2]'); if (!b) return; var a = b.getAttribute('data-i2'), gi = +b.getAttribute('data-g'), g = o.__g[gi]; if (a === 'merge' && g) { var sel = o.querySelector('input[name=p' + gi + ']:checked'), to = sel ? sel.value : g.items[0].key; var D = jget('deals_v1', {}); D.merge = D.merge || {}; g.items.forEach(function (d) { if (d.key !== to) D.merge[d.key] = to; }); try { localStorage.setItem('deals_v1', JSON.stringify(D)); } catch (x) {} try { window.hubDeals.render(); } catch (x) {} toast('Merged ' + g.items.length + ' deals'); o.remove(); dupPanel(); refresh(); } else if (a === 'notdup' && g) { var I = jget('hub_nodup_v1', []); I.push(g.items.map(function (d) { return d.key; }).sort().join('||')); try { localStorage.setItem('hub_nodup_v1', JSON.stringify(I)); } catch (x) {} b.closest('.i2-dg').remove(); } else if (a === 'unmerge') { var D2 = jget('deals_v1', {}); delete (D2.merge || {})[b.getAttribute('data-k')]; try { localStorage.setItem('deals_v1', JSON.stringify(D2)); } catch (x) {} try { window.hubDeals.render(); } catch (x) {} toast('Unmerged'); o.remove(); dupPanel(); refresh(); } });
  }
  function mergedList() { var M = (jget('deals_v1', {}).merge) || {}, ks = Object.keys(M); if (!ks.length) return ''; return '<div class="an-c"><div class="an-ch">Merged deals</div>' + ks.map(function (k) { return '<div class="i2-sc"><div><b>' + esc(k.split('|').slice(-1)[0] || k) + '</b><i>merged into ' + esc(String(M[k]).split('|').slice(-1)[0]) + '</i></div><button type="button" data-i2="unmerge" data-k="' + esc(k) + '">Undo</button></div>'; }).join('') + '</div>'; }
  // number cleaner
  function numPanel() {
    var B = badNumbers(), html = B.length ? '<p class="in-note">These numbers will be rewritten as +960-XXX-XXXX in Day End entries, deals and contacts. A restore point is saved first.</p>' + B.slice(0, 60).map(function (x) { return '<div class="i2-sc"><div><b>' + esc(x.from) + ' → ' + esc(x.to) + '</b><i>' + esc(stripName(x.name)) + '</i></div></div>'; }).join('') + (B.length > 60 ? '<p class="in-note">+ ' + (B.length - 60) + ' more</p>' : '') + '<div class="in-act"><button type="button" data-i2="applynums">Fix ' + B.length + ' number' + (B.length === 1 ? '' : 's') + '</button></div>' : '<p class="in-note">All numbers are already in the +960-XXX-XXXX format.</p>';
    var o = panel('Fix number formats', html); o.addEventListener('click', function (e) { var b = e.target.closest('[data-i2=applynums]'); if (!b) return; fixNumbers(); o.remove(); refresh(); });
  }
  function fixNumbers() {
    try { if (window.hubBulk && window.hubBulk.guard) window.hubBulk.guard('Number cleaner'); } catch (e) {} var n = 0;
    try { var R = jget('dayEndReport_v6', null); if (R && R.days) { Object.keys(R.days).forEach(function (k) { var hs = (R.days[k] || {}).hours || {}; Object.keys(hs).forEach(function (hk) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sec) { (hs[hk][sec] || []).forEach(function (en) { if (en && typeof en === 'object') { ['number'].forEach(function (f) { if (en[f]) { var x = fmtNum(en[f]); if (x && x !== en[f]) { en[f] = x; n++; } } }); if (Array.isArray(en.phones)) en.phones = en.phones.map(function (p) { var x = fmtNum(p); if (x && x !== p) { n++; return x; } return p; }); } }); }); }); }); localStorage.setItem('dayEndReport_v6', JSON.stringify(R)); } } catch (e) {}
    try { var D = jget('deals_v1', null); if (D && Array.isArray(D.manual)) { D.manual.forEach(function (m) { var x = fmtNum(m.number); if (x && x !== m.number) { m.number = x; n++; } }); localStorage.setItem('deals_v1', JSON.stringify(D)); } } catch (e) {}
    try { var C = jget('crm_v1', null); if (C && C.contacts) { var cs = Array.isArray(C.contacts) ? C.contacts : Object.keys(C.contacts).map(function (k) { return C.contacts[k]; }); cs.forEach(function (c) { if (Array.isArray(c.phones)) c.phones = c.phones.map(function (p) { var x = fmtNum(p); if (x && x !== p) { n++; return x; } return p; }); }); localStorage.setItem('crm_v1', JSON.stringify(C)); } } catch (e) {}
    try { window.hubDeals.render(); } catch (e) {} try { var f = document.getElementById('fDay'); if (f && f.contentWindow && f.contentWindow.location) f.contentWindow.dispatchEvent(new Event('storage')); } catch (e) {} toast(n + ' number' + (n === 1 ? '' : 's') + ' fixed – reload Day End to see them'); try { window.hubCalls.bust(); } catch (e) {} return n;
  }
  function missPanel() {
    var m = missing(), kinds = [['link', 'HubSpot link'], ['plan', 'Plan'], ['price', 'Price'], ['follow', 'Follow-up date']];
    panel('Missing information (open deals)', kinds.map(function (k) { var L = m[k[0]]; return '<div class="an-c"><div class="an-ch">No ' + k[1].toLowerCase() + ' <em>' + L.length + '</em></div>' + (L.slice(0, 10).map(function (d) { return '<div class="i2-sc"><div><b>' + esc(stripName(d.name) || 'Deal') + '</b><i>' + esc(d.stage || 'no stage') + '</i></div><button type="button" data-i2="open" data-k="' + esc(d.key) + '">Open</button></div>'; }).join('') || '<p class="in-note">Nothing missing.</p>') + (L.length > 10 ? '<p class="in-note">+ ' + (L.length - 10) + ' more</p>' : '') + '</div>'; }).join('')).addEventListener('click', function (e) { var b = e.target.closest('[data-i2=open]'); if (b) { try { window.hubRecord.open('d', b.getAttribute('data-k')); } catch (x) {} } });
  }

  // ---------- weekly review ----------
  function weeklyText() {
    var w0 = weekRange(0), w1 = weekRange(-1), a = periodStats(w0[0], Math.min(w0[1], Date.now() + 1)), b = periodStats(w1[0], w1[1]), tip = '';
    if (a.rate != null && b.rate != null && a.rate < b.rate) tip = 'Answer rate fell – call in your best hours (Analytics → Best hours to call).'; else if (a.entries < b.entries) tip = 'Fewer entries than last week – block time for calls earlier in the day.'; else if (a.won < b.won) tip = 'Fewer deals closed – follow up the Demo Completed and Going Live deals first.'; else tip = 'Good week – keep the same routine and set a slightly higher goal.';
    return 'Weekly review (' + ymd(new Date(w0[0])) + ')\nEntries: ' + a.entries + ' (last week ' + b.entries + ')\nNew deals: ' + a.newDeals + ' (' + b.newDeals + ')\nClosed won: ' + a.won + ' (' + b.won + ')\nCalls tracked: ' + a.calls + (a.rate != null ? ', answered ' + Math.round(a.rate * 100) + '%' : '') + '\nHours worked: ' + a.hours.toFixed(1) + ' h\nImprove: ' + tip;
  }
  function tabWeek() {
    var w0 = weekRange(0), w1 = weekRange(-1), a = periodStats(w0[0], Math.min(w0[1], Date.now() + 1)), b = periodStats(w1[0], w1[1]), t = weeklyText().split('\n');
    return '<div class="an-ks"><div class="an-k"><small>Entries this week</small><b>' + a.entries + '</b><em>' + arrow(a.entries, b.entries) + '</em></div><div class="an-k"><small>Closed won</small><b>' + a.won + '</b><em>' + arrow(a.won, b.won) + '</em></div><div class="an-k"><small>Answer rate</small><b>' + (a.rate == null ? '—' : Math.round(a.rate * 100) + '%') + '</b><em>' + (a.rate != null && b.rate != null ? arrow(a.rate * 100, b.rate * 100, 'pts') : '') + '</em></div><div class="an-k"><small>Hours worked</small><b>' + a.hours.toFixed(1) + '</b><em>' + arrow(a.hours, b.hours) + '</em></div></div><div class="an-c"><div class="an-ch">Summary <em>week starts Saturday</em></div><pre class="i2-pre">' + esc(weeklyText()) + '</pre><div class="in-act"><button type="button" data-i2="copyweek">Copy summary</button><button type="button" data-i2="shareweek">Share</button><button type="button" data-i2="saveweek">Save as file</button></div></div>';
  }

  // ---------- section ----------
  var TABS = [['week', 'Weekly review', tabWeek], ['months', 'Months', tabMonths], ['patterns', 'Win / loss', tabPatterns], ['mix', 'Plans & prices', tabMix], ['prod', 'Productivity', tabProd], ['obj', 'Objections', tabObj], ['phr', 'Phrases', tabPhrases], ['scr', 'Scripts', tabScripts], ['dq', 'Data quality', tabQuality]];
  function tab() { var t = jget(TABK, 'week'); return TABS.some(function (x) { return x[0] === t; }) ? t : 'week'; }
  function sectionHtml() { var cur = tab(), def = TABS.filter(function (x) { return x[0] === cur; })[0]; var body = ''; try { body = def[2](); } catch (e) { body = '<p class="in-note">Could not build this tab: ' + esc(e.message) + '</p>'; } return '<section id="anMore" class="in-sec"><div class="in-hd"><h2>Deeper insights</h2><div class="in-seg i2-seg">' + TABS.map(function (x) { return '<button type="button" data-i2tab="' + x[0] + '" class="' + (x[0] === cur ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div><div class="i2-body">' + body + '</div></section>'; }
  function mount() {
    var v = document.getElementById('analyticsView'); if (!v) return; var w = v.querySelector('.an-wrap'); if (!w) return; var html = sectionHtml(), cur = w.querySelector('#anMore');
    if (cur) { var ae = document.activeElement; if (ae && cur.contains(ae) && /INPUT|TEXTAREA/.test(ae.tagName)) return; if (cur.getAttribute('data-h') === String(html.length)) return; var t = document.createElement('div'); t.innerHTML = html; t.firstChild.setAttribute('data-h', String(html.length)); var sc = cur.querySelector('.i2-seg') ? cur.querySelector('.i2-seg').scrollLeft : 0; cur.replaceWith(t.firstChild); var sg = w.querySelector('#anMore .i2-seg'); if (sg) sg.scrollLeft = sc; return; }
    var d = document.createElement('div'); d.innerHTML = html; var el = d.firstChild; el.setAttribute('data-h', String(html.length)); var after = w.querySelector('#anCalls') || w.querySelector('#anIns') || w.querySelector('.an-head'); if (after && after.nextSibling) w.insertBefore(el, after.nextSibling); else w.appendChild(el);
  }
  function refresh() { var cur = document.querySelector('#anMore'); if (cur) { cur.setAttribute('data-h', ''); mount(); } }
  var MT = null; new MutationObserver(function () { var v = document.getElementById('analyticsView'); if (!v || !v.querySelector('.an-wrap') || v.querySelector('#anMore')) return; if (!MT) MT = setTimeout(function () { MT = 0; mount(); }, 220); }).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(function () { var v = document.getElementById('analyticsView'); if (v && v.offsetParent && v.querySelector('#anMore')) mount(); }, 60000);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-i2tab]'); if (t) { try { localStorage.setItem(TABK, JSON.stringify(t.getAttribute('data-i2tab'))); } catch (x) {} refresh(); return; }
    var b = e.target.closest && e.target.closest('[data-i2]'); if (!b || b.closest('.tp-ov') && b.closest('.tp-ov').querySelector('.i2-dg') && /merge|notdup|unmerge/.test(b.getAttribute('data-i2'))) return; var a = b.getAttribute('data-i2');
    if (a === 'dups') dupPanel(); else if (a === 'nums') numPanel(); else if (a === 'miss') missPanel();
    else if (a === 'open') { try { window.hubRecord.open('d', b.getAttribute('data-k')); } catch (x) {} }
    else if (a === 'slot' || a === 'auto') { try { window.hubCalls.ORD.set('tasks', a, 1); toast('Tasks order changed'); } catch (x) {} }
    else if (a === 'copyweek') { try { navigator.clipboard.writeText(weeklyText()); toast('Summary copied'); } catch (x) {} }
    else if (a === 'shareweek') { var tx = weeklyText(); if (navigator.share) navigator.share({ title: 'Weekly review', text: tx }).catch(function () {}); else { try { navigator.clipboard.writeText(tx); toast('Sharing is not available here – summary copied'); } catch (x) {} } }
    else if (a === 'saveweek') { var bl = new Blob([weeklyText()], { type: 'text/plain' }), u = URL.createObjectURL(bl), l = document.createElement('a'); l.href = u; l.download = 'weekly-review-' + ymd(new Date()) + '.txt'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 3000); }
    else if (a === 'objcopy') { var n = b.getAttribute('data-n'), r = objStore().replies[n] || ''; if (!r) return toast('Write a reply first'); try { navigator.clipboard.writeText(r); toast('Reply copied'); } catch (x) {} }
    else if (a === 'copytpl') { try { var tp = window.hubTools.templates().filter(function (z) { return z.id === b.getAttribute('data-id'); })[0]; navigator.clipboard.writeText(tp.text || tp.body || ''); toast('Template copied'); } catch (x) {} }
    else if (a === 'copytxt') { try { navigator.clipboard.writeText(b.getAttribute('data-t')); toast('Copied'); } catch (x) {} }
  });
  document.addEventListener('change', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-i2obj')) { var o = objStore(); o.replies[t.getAttribute('data-i2obj')] = t.value; try { localStorage.setItem(OBJK, JSON.stringify(o)); } catch (x) {} toast('Reply saved'); } });
  document.addEventListener('input', function (e) { var t = e.target; if (t && t.matches && t.matches('[data-i2q]')) { PH.q = t.value; var box = t.closest('.i2-body'); var rest = tabPhrases(); var tmp = document.createElement('div'); tmp.innerHTML = rest; var nb = tmp.querySelectorAll('.an-c'); box.querySelectorAll('.an-c').forEach(function (x) { x.remove(); }); nb.forEach(function (x) { box.appendChild(x); }); } });
  var st = document.createElement('style');
  st.textContent = '.i2-seg{flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none;padding-bottom:2px}.i2-seg::-webkit-scrollbar{display:none}.i2-seg button{white-space:nowrap;flex:0 0 auto}.i2-body .an-c{margin:10px 0}.i2-body textarea,.i2-sr input{font:inherit;font-size:.82rem;width:100%;box-sizing:border-box;padding:9px 10px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,.2));background:transparent;color:inherit;margin:8px 0}.i2-ar{font-size:.7rem;font-weight:700}.i2-ar.up{color:#4ade80}.i2-ar.dn{color:#fbbf24}.i2-ar.fl{opacity:.6}.i2-t{border:1px solid var(--border,rgba(255,255,255,.14));border-radius:14px;overflow:hidden}.i2-th,.i2-tr{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:6px;padding:9px 12px;font-size:.78rem;align-items:center}.i2-th{background:rgba(var(--accent-rgb,225,42,57),.12);font-size:.7rem}.i2-tr{border-top:1px solid var(--border,rgba(255,255,255,.08))}.i2-tr b,.i2-th b{text-align:right;font-weight:600}.i2-pre{white-space:pre-wrap;font:inherit;font-size:.82rem;line-height:1.6;margin:6px 0}.i2-sc{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--border,rgba(255,255,255,.08))}.i2-sc>div{min-width:0}.i2-sc b{display:block;font-size:.82rem;overflow-wrap:anywhere}.i2-sc i{display:block;font-style:normal;font-size:.72rem;opacity:.65;overflow-wrap:anywhere}.i2-sc button,.in-act button{font:inherit;font-size:.76rem;padding:6px 12px;border-radius:999px;border:1px solid var(--border,rgba(255,255,255,.2));background:transparent;color:inherit;cursor:pointer;flex:0 0 auto}.i2-dr{display:flex;gap:10px;align-items:flex-start;padding:7px 0;font-size:.8rem;cursor:pointer}.i2-dr span{min-width:0}.i2-dr b{display:block;overflow-wrap:anywhere}.i2-dr i{display:block;font-style:normal;font-size:.72rem;opacity:.65}.an-ch em{font-style:normal;font-size:.68rem;opacity:.6;font-weight:500;margin-left:6px}@media (max-width:520px){.i2-th,.i2-tr{grid-template-columns:1.3fr 1fr 1fr 1fr;padding:8px 8px;font-size:.72rem}}';
  document.head.appendChild(st);
  var items = window.hubToolsItems = window.hubToolsItems || [];
  items.push({ label: 'Week in review', icon: '◔', fn: function () { try { localStorage.setItem(TABK, '"week"'); window.hubShow('analytics'); } catch (e) {} setTimeout(function () { mount(); var s = document.getElementById('anMore'); if (s && s.scrollIntoView) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 450); } });
  items.push({ label: 'Find duplicates', icon: '⎘', fn: dupPanel }); items.push({ label: 'Missing information', icon: '✓', fn: missPanel });
  window.hubIns2 = { mount: mount, tix: tix, objLog: objLog, objections: OBJ.map(function (o) { return o[0]; }), dupGroups: dupGroups, missing: missing, badNumbers: badNumbers, fixNumbers: fixNumbers, fmtNum: fmtNum, periodStats: periodStats, weeklyText: weeklyText, relMap: relMap, phraseStats: phraseStats, tabs: TABS.map(function (x) { return x[0]; }), render: sectionHtml };
})();
