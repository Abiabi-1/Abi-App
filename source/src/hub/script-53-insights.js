// ===== Round 34: Insights as a section inside Analytics (pipeline conversion, goals, activity, forecast, lost reasons, best hours, missing info) + Today strip on the Dashboard =====
(function () {
  'use strict';
  if (window.__hubIns) return; window.__hubIns = true;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var ST = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won'];
  var WEIGHT = [.1, .25, .5, .8, 1];
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function idx(s) { s = String(s || '').toLowerCase(); if (/closed won|^won/.test(s)) return 4; if (/going live/.test(s)) return 3; if (/demo/.test(s)) return 2; if (/interested/.test(s)) return 1; if (/^lead/.test(s)) return 0; return -1; }
  function deals() { try { return window.hubDeals.deals().list || []; } catch (e) { return []; } }
  function goals() { return Object.assign({ day: 30, week: 150, month: 10 }, ls('hub_goals_v1', {})); }
  function maxIdx(d) { var m = idx(d.stage); (d.entries || []).forEach(function (e) { m = Math.max(m, idx(e.stage)); }); return m; }
  // R161: deals imported from HubSpot as Closed Won All (no Day End history, plan unknown) are not part of the funnel or the Missing info list
  function impWon(d) { return d && d.src === 'manual' && d.stage === 'Closed Won All' && !(d.entries && d.entries.length); }   // Round 163: imported deals (d.imp) have no real date: only the All time funnel counts them
  function periodCut(p) { return p === 'all' ? 0 : Date.now() - (+p) * 864e5; }
  function funnel(p) {
    var cut = periodCut(p), L = deals().filter(function (d) { return !impWon(d) && !(d.imp && p !== 'all') && (d.first || d.ts || 0) >= cut; }), reached = [0, 0, 0, 0, 0], days = [];
    L.forEach(function (d) { var m = maxIdx(d); for (var i = 0; i <= m && i < 5; i++) reached[i]++; if (m >= 4) { var t = null; (d.entries || []).forEach(function (e) { if (idx(e.stage) === 4 && (t == null || e.ts < t)) t = e.ts; }); if (t == null) t = d.ts; if (t && d.first && t >= d.first) days.push(Math.round((t - d.first) / 864e5)); } });
    days.sort(function (a, b) { return a - b; }); var med = days.length ? days[Math.floor(days.length / 2)] : null, avg = days.length ? Math.round(days.reduce(function (a, b) { return a + b; }, 0) / days.length) : null;
    var wn = reached[4]; try { wn = window.hubLib.won(cut ? new Date(cut).getFullYear() + '-' + ('0' + (new Date(cut).getMonth() + 1)).slice(-2) + '-' + ('0' + new Date(cut).getDate()).slice(-2) : '', '').length; } catch (e) {}   // Round 100: the same Won Deals list as everywhere else
    reached[4] = wn;
    return { n: L.length, reached: reached, med: med, avg: avg, won: wn };
  }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function bars(rows, mx, cls) { return rows.map(function (r) { return '<div class="in-b"><span>' + esc(r[0]) + '</span><div class="in-t"><i class="' + (cls || '') + '" style="width:' + Math.round((r[1] / (mx || 1)) * 100) + '%"></i></div><em>' + esc(r[2] != null ? r[2] : r[1]) + '</em></div>'; }).join(''); }
  function entriesByDay() {   // Round 163: the same count as the Dashboard (tasks + calls + WhatsApp + other, tickets once per day), not only entries that carry a deal name
    var m = {}; try { var DY = readDays() || {}; Object.keys(DY).forEach(function (k) { var hs = (DY[k] && DY[k].hours) || {}, n = 0; Object.keys(hs).forEach(function (h) { var x = hs[h] || {}; ['tasks', 'calls', 'whatsapp', 'other'].forEach(function (f) { n += (x[f] || []).length; }); }); try { n += window.hubTk.n(hs); } catch (e) { Object.keys(hs).forEach(function (h) { n += ((hs[h] || {}).tickets || []).length; }); } if (n) m[k] = n; }); } catch (e) {} return m;
  }
  function chart14(m) {
    var a = [], mx = 1, t = new Date(); for (var i = 13; i >= 0; i--) { var d = new Date(); d.setDate(t.getDate() - i); var k = ymd(d), n = m[k] || 0; a.push([k.slice(8), n]); mx = Math.max(mx, n); }
    var W = 320, bw = W / a.length; return '<svg viewBox="0 0 ' + W + ' 86" width="100%" role="img" aria-label="Entries per day">' + a.map(function (x, i) { var h = Math.round(x[1] / mx * 58); return '<rect x="' + (i * bw + 2) + '" y="' + (66 - h) + '" width="' + (bw - 4) + '" height="' + h + '" rx="3" fill="var(--accent,#e11d2e)" opacity=".9"/><text x="' + (i * bw + bw / 2) + '" y="80" font-size="6" text-anchor="middle" fill="currentColor" opacity=".6">' + x[0] + '</text>' + (x[1] ? '<text x="' + (i * bw + bw / 2) + '" y="' + (63 - h) + '" font-size="6" text-anchor="middle" fill="currentColor">' + x[1] + '</text>' : ''); }).join('') + '</svg>';
  }
  function streak(m, g) { var n = 0, free = 0, real = 0, d = new Date(), off = function (x) { try { return window.hubOff && window.hubOff.isOff(x); } catch (e) { return false; } }; if ((m[ymd(d)] || 0) < g && !off(d)) d.setDate(d.getDate() - 1); var c = 0; while (c++ < 4000) { if ((m[ymd(d)] || 0) >= g) { real++; n += 1 + free; free = 0; } else if (off(d)) free++; else break; d.setDate(d.getDate() - 1); } return real ? n : 0; }   // Round 101: days off do not break it
  function monthSum(m, off) { var d = new Date(); d.setMonth(d.getMonth() + off, 1); var pre = d.getFullYear() + '-' + pad(d.getMonth() + 1), s = 0; Object.keys(m).forEach(function (k) { if (k.indexOf(pre) === 0) s += m[k]; }); return s; }
  function closesIn(off) { var d = new Date(); d.setMonth(d.getMonth() + off, 1); var pre = d.getFullYear() + '-' + pad(d.getMonth() + 1), n = 0; try { return window.hubLib.won(pre + '-01', pre + '-31').length; } catch (e) {} /* Round 83: same list as Won Deals */ deals().forEach(function (x) { var hit = false; (x.entries || []).forEach(function (e) { if (idx(e.stage) === 4 && String(e.day).indexOf(pre) === 0) hit = true; }); if (hit) n++; }); return n; }
  function noAns(t) { return /no answer|did not pick|didn't pick|not pick|no response|unreachable|left message|voicemail/i.test(String(t || '')); }
  function section() {
    var per = ls('hub_ins_per', '90'), F = funnel(per), g = goals(), m = entriesByDay(), t = ymd(new Date()), L = deals();
    var wk0 = new Date(); wk0.setHours(0, 0, 0, 0); wk0.setDate(wk0.getDate() - ((wk0.getDay() + 6) % 7)); var wkS = 0, wkK = ymd(wk0); Object.keys(m).forEach(function (k) { if (k >= wkK && k <= t) wkS += m[k]; });
    var cl = closesIn(0), clp = closesIn(-1), mo = monthSum(m, 0), mop = monthSum(m, -1);
    var fr = ST.map(function (s, i) { return [s, F.reached[i], F.reached[i] + (i ? '  ·  ' + pct(F.reached[i], F.reached[i - 1]) + '% of ' + ST[i - 1] : '')]; });
    var fmx = Math.max.apply(null, F.reached.concat([1]));
    var open = L.filter(function (d) { return maxIdx(d) < 4 && !/churn|lost|cancel/i.test(d.stage || ''); }), fc = open.reduce(function (s, d) { var i = maxIdx(d); return s + (parseFloat(String(d.mvr || d.price || '').replace(/[^\d.]/g, '')) || 0) * (i >= 0 ? WEIGHT[i] : .1); }, 0);
    var plans = {}; try { window.hubLib.won().forEach(function (w) { if (w.plan) plans[w.plan] = (plans[w.plan] || 0) + 1; }); } catch (e) { L.filter(function (d) { return maxIdx(d) >= 4 && d.plan; }).forEach(function (d) { plans[d.plan] = (plans[d.plan] || 0) + 1; }); }   // Round 100: won list
    var pm = Object.keys(plans).sort(function (a, b) { return plans[b] - plans[a]; }).slice(0, 6).map(function (p) { return [p, plans[p]]; });
    var lost = {}; try { var LE = window.hubLost.entries(), ll = (LE.list || []).filter(function (e) { return e.kind === 'lost'; }); try { ll = window.hubLib.lostDeals(ll) || ll; } catch (e) {} var lnm = function (x) { return String(x || '').toLowerCase().replace(/\s+/g, ' ').trim(); }, seenL = {}; ll.forEach(function (e) { var r = String(e.reason || '').trim() || 'No reason noted'; lost[r] = (lost[r] || 0) + 1; seenL[lnm(e.name || e.deal)] = 1; }); L.forEach(function (d) { if (d.stage === 'Closed Lost All' && !seenL[lnm(d.name)]) { lost['No reason noted'] = (lost['No reason noted'] || 0) + 1; seenL[lnm(d.name)] = 1; } }); } catch (e) {}   // Round 163: the lost list is an object, not an array; deals only marked Closed Lost All count too
    var lr = Object.keys(lost).sort(function (a, b) { return lost[b] - lost[a]; }).slice(0, 6).map(function (r) { return [r, lost[r]]; });
    var hrs = {}; try { var DYH = readDays() || {}; Object.keys(DYH).forEach(function (k) { var hs = (DYH[k] && DYH[k].hours) || {}; Object.keys(hs).forEach(function (hk) { var h = parseInt(String(hk).slice(0, 2), 10); if (isNaN(h)) return; var b = hs[hk] || {}; ['tasks', 'calls', 'whatsapp'].forEach(function (sec) { (b[sec] || []).forEach(function (it) { var txt = typeof it === 'string' ? it : [it && it.notes, it && it.text, it && it.reason].join(' '), o = hrs[h] = hrs[h] || { n: 0, a: 0 }; o.n++; if (!noAns(txt)) o.a++; }); }); }); }); } catch (e) {}   // Round 163: every task / call / WhatsApp, not only deal-named ones
    var hr = Object.keys(hrs).map(Number).sort(function (a, b) { return a - b; }).filter(function (h) { return hrs[h].n >= 3; }).map(function (h) { return [(h % 12 || 12) + (h >= 12 ? 'pm' : 'am'), hrs[h].a, pct(hrs[h].a, hrs[h].n) + '% of ' + hrs[h].n]; });
    var missing = L.filter(function (d) { return !d.imp && !impWon(d) && (!d.plan || !d.stage); }).slice(0, 8);
    var seg = ['30', '90', 'all'].map(function (p) { return '<button type="button" class="' + (per === p ? 'on' : '') + '" data-in="per" data-p="' + p + '">' + (p === 'all' ? 'All time' : 'Last ' + p + ' days') + '</button>'; }).join('');
    var kp = function (l, v, s) { return '<div class="an-k"><span>' + l + '</span><b>' + v + '</b>' + (s ? '<i>' + s + '</i>' : '') + '</div>'; };
    var h = '<section id="anIns" class="in-sec"><div class="in-hd"><h2>Pipeline &amp; insights</h2><div class="in-seg">' + seg + '</div></div>' +
      '<div class="an-ks">' + kp('Lead → Closed Won', Math.min(100, pct(F.won, F.reached[0])) + '%', F.won + ' of ' + F.reached[0] + ' deals') + kp('Closed this month', cl, 'goal ' + g.month + (clp ? ' · last month ' + clp : '')) + kp('Typical time to close', F.med == null ? '—' : F.med + ' days', F.avg == null ? 'no closed deals yet' : 'average ' + F.avg + ' days') + kp('Weighted forecast', Math.round(fc).toLocaleString(), open.length + ' open deals') + '</div>' +
      '<div class="in-grid">' +
      '<div class="an-c"><div class="an-ch"><b>Pipeline funnel</b></div><div class="in-fn">' + bars(fr, fmx, 'f') + '</div><p class="in-note">Each bar counts deals that reached that stage or went further, from their Day End history. Closed Won is the Won Deals list. Deals imported from HubSpot have no date and are only counted in All time. The percentage is how many of the previous stage moved on.</p></div>' +
      '<div class="an-c"><div class="an-ch"><b>Goals</b></div>' + goalBar('Closed this month', cl, g.month) + paceLine(cl, g.month) + goalBar('Entries today', m[t] || 0, g.day) + goalBar('Entries this week', wkS, g.week) + '<p class="in-note">Streak: <b>' + streak(m, g.day) + '</b> day' + (streak(m, g.day) === 1 ? '' : 's') + ' at or above your daily goal</p><div class="in-gs"><label>Month<input type="number" min="1" data-in="g" data-k="month" value="' + g.month + '"></label><label>Day<input type="number" min="1" data-in="g" data-k="day" value="' + g.day + '"></label><label>Week<input type="number" min="1" data-in="g" data-k="week" value="' + g.week + '"></label></div></div>' +
      '<div class="an-c"><div class="an-ch"><b>Activity, last 14 days</b></div>' + chart14(m) + '<p class="in-note">This month ' + mo + ' entries · last month ' + mop + (mop ? ' (' + (mo >= mop ? '+' : '') + Math.round((mo - mop) * 100 / mop) + '%)' : '') + '</p></div>' +
      '<div class="an-c"><div class="an-ch"><b>Best hours to call</b></div>' + (hr.length ? '<div class="in-fn">' + bars(hr, Math.max.apply(null, hr.map(function (x) { return x[1]; }).concat([1]))) + '</div><p class="in-note">Entries per hour that were not “no answer”, from your Day End notes (hours with 3+ entries).</p>' : '<p class="in-note">Needs a few more Day End entries.</p>') + '</div>' +
      '<div class="an-c"><div class="an-ch"><b>Closed plans</b></div>' + (pm.length ? '<div class="in-fn">' + bars(pm, Math.max.apply(null, pm.map(function (x) { return x[1]; }))) + '</div>' : '<p class="in-note">No closed deals with a plan yet.</p>') + '</div>' +
      '<div class="an-c"><div class="an-ch"><b>Why deals are lost</b></div>' + (lr.length ? '<div class="in-fn">' + bars(lr, Math.max.apply(null, lr.map(function (x) { return x[1]; }))) + '</div>' : '<p class="in-note">No lost deals recorded.</p>') + '</div>' +
      '<div class="an-c in-wide"><div class="an-ch"><b>Missing info</b></div>' + (missing.length ? missing.map(function (d) { var w = []; if (!d.plan) w.push('plan'); if (!d.stage) w.push('stage'); return '<div class="in-r" data-key="' + esc(d.key) + '"><span>' + esc(d.name || (d.numbers || [])[0] || 'Deal') + '<i>missing ' + w.join(', ') + '</i></span><button type="button" data-in="open">Open</button></div>'; }).join('') : '<p class="in-note">Every deal has a plan and stage.</p>') + '</div>' +
      '</div><div class="in-act"><button type="button" data-in="month">Copy month-end report</button><button type="button" data-in="csv">Export deals CSV</button><button type="button" data-in="queue">Call-back queue</button></div></section>';
    return h;
  }
  // Round 106: how many wins are still needed and in how many working days (days off not counted)
  function paceLine(n, goal) {
    if (!goal) return ''; var left = goal - n; if (left <= 0) return '<div class="in-note">Month goal reached – every extra win is a bonus.</div>';
    var d = new Date(), end = new Date(d.getFullYear(), d.getMonth() + 1, 0), days = 0, c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    while (c <= end) { var off = false; try { off = !!(window.hubOff && window.hubOff.isOff(c)); } catch (e) { off = c.getDay() === 5; } if (!off) days++; c.setDate(c.getDate() + 1); }
    return '<div class="in-note">' + left + ' more win' + (left > 1 ? 's' : '') + ' needed in ' + days + ' working day' + (days === 1 ? '' : 's') + (days ? ' (about ' + (Math.round(left / days * 10) / 10) + ' a day)' : ' – no working days left this month') + '.</div>';
  }
  function goalBar(l, n, g) { var p = Math.min(100, g ? Math.round(n * 100 / g) : 0); return '<div class="in-go"><span>' + l + '</span><div class="in-t"><i style="width:' + p + '%"></i></div><em>' + n + ' / ' + g + '</em></div>'; }
  function mount() {
    var v = document.getElementById('analyticsView'); if (!v) return; var w = v.querySelector('.an-wrap'); if (!w) return;
    var cur = w.querySelector('#anIns'); var html = section(); if (cur) { if (cur.getAttribute('data-h') === String(html.length)) return; cur.outerHTML = html; w.querySelector('#anIns').setAttribute('data-h', String(html.length)); return; }
    var host = w.querySelector('.an-head'); var d = document.createElement('div'); d.innerHTML = html; var el = d.firstChild; el.setAttribute('data-h', String(html.length)); if (host && host.nextSibling) w.insertBefore(el, host.nextSibling); else w.appendChild(el);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#anIns [data-in]'); if (!b) return; var a = b.getAttribute('data-in');
    if (a === 'per') { lw('hub_ins_per', b.getAttribute('data-p')); mount(); }
    else if (a === 'open') { var k = b.closest('[data-key]').getAttribute('data-key'); try { window.hubDeals.open(k); } catch (x) {} }
    else if (a === 'month') { try { var tx = window.hubEff2.monthReport(); navigator.clipboard.writeText(tx); window.hubLib.toast('Report copied'); } catch (x) {} }
    else if (a === 'csv') { try { window.hubEff2.csv(); } catch (x) {} }
    else if (a === 'queue') { try { window.hubEff2.queue(); } catch (x) {} }
  });
  document.addEventListener('change', function (e) { var i = e.target; if (!i || !i.getAttribute || i.getAttribute('data-in') !== 'g') return; var g = ls('hub_goals_v1', {}); g[i.getAttribute('data-k')] = Math.max(1, +i.value || 1); lw('hub_goals_v1', g); mount(); });
  var T = null; new MutationObserver(function () { var v = document.getElementById('analyticsView'); if (!v || !v.querySelector('.an-wrap') || v.querySelector('#anIns')) return; clearTimeout(T); T = setTimeout(mount, 120); }).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(function () { var v = document.getElementById('analyticsView'); if (v && v.offsetParent && v.querySelector('#anIns')) mount(); }, 4000);

  // ---- Today strip at the top of the Dashboard ----
  function todayStrip() {
    var g = goals(), m = entriesByDay(), t = ymd(new Date()), due = 0, ovd = 0; deals().forEach(function (d) { var f = d.meta && d.meta.follow; if (f && f <= t) { due++; if (f < t) ovd++; } });
    var kp = function (l, v, s) { return '<div class="an-k"><span>' + l + '</span><b>' + v + '</b>' + (s ? '<i>' + s + '</i>' : '') + '</div>'; };
    return '<section id="dvToday" class="in-sec"><div class="in-hd"><h2>Today</h2></div><div class="an-ks">' + kp('Follow-ups due', due, ovd ? ovd + ' overdue' : 'none overdue') + kp('Entries today', (m[t] || 0) + ' / ' + g.day, 'streak ' + streak(m, g.day) + ' day' + (streak(m, g.day) === 1 ? '' : 's')) + kp('Closed this month', closesIn(0) + ' / ' + g.month, 'goal: close deals fast') + '</div><div class="in-act"><button type="button" data-in="queue">Start call-back queue</button><button type="button" data-in="fu">Follow-ups &amp; goals</button><button type="button" data-in="ins">Pipeline &amp; insights</button></div></section>';
  }
  function mountToday() {
    var v = document.getElementById('dashView'); if (!v || !v.offsetParent) return; var html = todayStrip(), cur = v.querySelector('#dvToday');
    if (cur) { if (cur.getAttribute('data-h') !== String(html.length)) { var d0 = document.createElement('div'); d0.innerHTML = html; d0.firstChild.setAttribute('data-h', String(html.length)); cur.replaceWith(d0.firstChild); } return; }
    var d = document.createElement('div'); d.innerHTML = html; var el = d.firstChild; el.setAttribute('data-h', String(html.length)); var host = v.firstElementChild || v; if (host.firstElementChild) host.insertBefore(el, host.firstElementChild.nextSibling || null); else host.appendChild(el);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#dvToday [data-in]'); if (!b) return; var a = b.getAttribute('data-in');
    if (a === 'queue') { try { window.hubEff2.queue(); } catch (x) {} } else if (a === 'fu') { try { window.hubEff.dashboard(); } catch (x) {} } else if (a === 'ins') { try { window.hubIns.open(); } catch (x) {} }
  });
  // (Dashboard already has its own Today / Needs attention card, so the extra strip is not mounted)
  window.hubIns = { mount: mount, entries: entriesByDay, funnel: funnel, idx: idx, open: function () { try { window.hubShow('analytics'); } catch (e) {} setTimeout(function () { mount(); var s = document.getElementById('anIns'); if (s) s.scrollIntoView({ block: 'start' }); }, 400); } };
  var st = document.createElement('style');
  st.textContent = '.in-sec{margin:14px 0 22px}.in-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}.in-hd h2{margin:0;font-size:1.05rem;letter-spacing:.02em}.in-seg{display:flex;gap:6px;flex-wrap:wrap}.in-seg button,.in-act button,.in-r button{font:inherit;font-size:.76rem;padding:6px 12px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit;cursor:pointer}.in-seg button.on{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.18);color:#fff}.in-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px;margin:12px 0}.in-wide{grid-column:1/-1}.in-b,.in-go{display:grid;grid-template-columns:minmax(70px,120px) 1fr minmax(60px,auto);gap:8px;align-items:center;font-size:.76rem;margin:7px 0}.in-b span,.in-go span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.in-b em,.in-go em{font-style:normal;opacity:.75;text-align:right;font-size:.7rem}.in-t{height:9px;border-radius:6px;background:rgba(128,128,128,.22);overflow:hidden}.in-t i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--accent2,#860a1a),var(--accent,#e11d2e))}.in-note{font-size:.72rem;opacity:.65;margin:8px 0 0;line-height:1.4}.in-gs{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.in-gs label{display:flex;flex-direction:column;gap:2px;font-size:.7rem;flex:1 1 70px}.in-gs input{padding:6px 8px;border-radius:9px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit;width:100%;box-sizing:border-box}.in-r{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--line,rgba(255,255,255,.08));font-size:.8rem}.in-r span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.in-r i{display:block;font-style:normal;font-size:.68rem;opacity:.6}.in-act{display:flex;gap:8px;flex-wrap:wrap}#anIns svg{color:inherit}@media (max-width:520px){.in-b,.in-go{grid-template-columns:84px 1fr auto}}';
  document.head.appendChild(st);
})();
