// ===== Round 312 (stage 1): economy core + shop. Points come from the Day End history (R300 totals); balance, skill points, owned / equipped items are all computed or stored as ids + counts only. =====
(function () {
  var W = window, D = document; if (W.hubR312) return;
  var KS = 'hub_r312_shop', KT = 'hub_r312_tree', KR = 'hub_r312_tiers', KC = 'hub_r312_pc', SINCE = '2026-12-19', UNDO0 = 600000, PREV = 10000;
  var RAR = { c: ['Common', '154,164,178'], r: ['Rare', '90,169,255'], e: ['Epic', '179,107,255'], l: ['Legendary', '255,180,58'], m: ['Mythic', '255,90,122'] };
  function rd(k, d) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : d; } catch (e) { return d; } }
  function wr(k, o) { try {
    if (k === KS && W.hubR426) {
      var before = shop().eq, after = o.eq || {};
      if (before.mlt !== after.mlt || before.ast !== after.ast) W.hubR426.reset();
    }
    localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tdy() { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function fr() { try { var f = D.getElementById('fDay'); return f && f.contentWindow; } catch (e) { return null; } }

  // ---------- catalogue (stage 1: asteroid materials + titles; crate items arrive with the crates stage) ----------
  var ITEMS = [
    { id: 'ast_iron', s: 'ast', n: 'Iron rock', r: 'c', p: 150, c: [150, 162, 182], lore: 'Cold steel from a dead ship, heavy on impact.' },
    { id: 'ast_basalt', s: 'ast', n: 'Basalt rock', r: 'c', p: 180, c: [138, 104, 176], lore: 'Volcanic glass, still faintly warm.' },
    { id: 'ast_moss', s: 'ast', n: 'Moss rock', r: 'c', p: 220, c: [112, 190, 122], lore: 'Something grows on it. Nobody asked.' },
    { id: 'ast_ice', s: 'ast', n: 'Ice rock', r: 'r', p: 620, c: [140, 222, 255], lore: 'Frozen water that rings when it hits.' },
    { id: 'ast_glass', s: 'ast', n: 'Glass rock', r: 'r', p: 780, c: [190, 255, 236], lore: 'Fused sand. Looks fragile. Is not.' },
    { id: 'ast_ember', s: 'ast', n: 'Ember rock', r: 'e', p: 1900, c: [255, 124, 52], lore: 'A coal that forgot to go out.' },
    { id: 'ast_frost', s: 'ast', n: 'Frost rock', r: 'r', p: 520, c: [206, 232, 255], seas: [11, 0, 14], lore: 'Winter only. Gone by mid January.' },
    { id: 'ast_aurora', s: 'ast', n: 'Hati', r: 'm', crate: 1, c: [120, 255, 204], lore: 'The wolf that chases the moon. In the old north he ran behind it every night, and the lights were his breath.' },
    { id: 'ast_nova', s: 'ast', n: 'Nova rock', r: 'l', earn: 'pts10000', txt: 'Earn 10,000 points in total', c: [255, 238, 168], lore: 'A star that agreed to be small.' },
    { id: 'ttl_night', s: 'ttl', n: 'Night shift', r: 'c', p: 100, t: 'Night shift', lore: 'A title under your name.' },
    { id: 'ttl_steady', s: 'ttl', n: 'Steady hands', r: 'c', p: 140, t: 'Steady hands', lore: 'A title under your name.' },
    { id: 'ttl_closer', s: 'ttl', n: 'The closer', r: 'r', p: 520, t: 'The closer', lore: 'A title under your name.' },
    { id: 'ttl_orbit', s: 'ttl', n: 'In orbit', r: 'r', p: 560, t: 'In orbit', lore: 'A title under your name.' },
    { id: 'ttl_legend', s: 'ttl', n: 'Hour legend', r: 'l', earn: 'lg1', txt: 'Reach one Legend hour', t: 'Hour legend', lore: 'Thirty entries in one hour.' }
  ];
  var BY = {}; ITEMS.forEach(function (i) { BY[i.id] = i; });
  var SLOTS = { ast: 'Asteroid', ttl: 'Title', thm: 'Theme', abl: 'Ability', liv: 'Livery' };

  // ---------- points / skill points ----------
  var pc = rd(KC, { total: 0, at: 0 });
  function points() {
    var w = fr(), r = null; try { r = w && w.__r300 && w.__r300.points(); } catch (e) {}
    if (r && typeof r.total === 'number') { if (r.total !== pc.total) { pc = { total: r.total, at: Date.now() }; wr(KC, pc); } return r.total; }
    return pc.total || 0;
  }
  function fdays(w) { try { return w.days || w.eval('typeof days !== "undefined" ? days : null'); } catch (e) { return null; } }   // `days` is a script-level variable of the Day End page, not a window property
  function shop() { var o = rd(KS, {}); o.own = o.own || {}; o.eq = o.eq || {}; o.wish = o.wish || []; return o; }
  function spent() { var s = shop(), n = 0; Object.keys(s.own).forEach(function (k) { n += (s.own[k] && s.own[k].p) || 0; }); return n + (s.x || 0); }
  function balance() { return Math.max(0, Math.round(points() - spent())); }
  function tiers() { return rd(KR, {}); }
  function tierCount() { return Object.keys(tiers()).length; }
  function treeSpent() { try { return W.hubR312tree && W.hubR312tree.spent ? W.hubR312tree.spent() : 0; } catch (e) { return 0; } }
  var dpC = null, dpAt = 0;
  function dailyPts() {   // from 19 Dec 2026 on: 50 entries or 5 tickets in a day = +1 skill point, 100 entries or 8 tickets = +2 more
    if (dpC !== null && Date.now() - dpAt < 30000) return dpC;
    var t = 0; try { var w = fr(), r3 = w && w.__r300; Object.keys(fdays(w) || {}).forEach(function (k) { if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < '2026-12-19') return; var d = r3.dayInfo(k); if (d.n >= 50 || d.tk >= 5) t++; if (d.n >= 100 || d.tk >= 8) t += 2; }); } catch (e) { return dpC === null ? 0 : dpC; }
    dpC = t; dpAt = Date.now(); return t;
  }
  var shC = null, shAt = 0;
  function shardPts() {   // R335: every hour that reached the goal = a quarter of a skill point (0.25), from 19 Dec 2026 on; days off earn too
    if (shC !== null && Date.now() - shAt < 30000) return shC;
    var q = 0; try { var w = fr(), r3 = w && w.__r300; Object.keys(fdays(w) || {}).forEach(function (k) { if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < '2026-12-19') return; q += (r3.dayInfo(k).gh | 0); }); } catch (e) { return shC === null ? 0 : shC; }
    shC = q / 4; shAt = Date.now(); return shC;
  }
  function skillTotal() { return Math.floor(points() / 300) + tierCount() + dailyPts() + shardPts(); }
  function skillFree() { return Math.max(0, skillTotal() - treeSpent()); }
  function noteTiers() {   // first time a tier is reached = +1 skill point; today from the orbit engine, history from the day records
    try {
      var w = fr(), t = tiers(), ch = false, k = tdy(), T = 0;
      try { T = Math.min(8, (w && w.__r258 && w.__r258.ghCount && w.__r258.ghCount()) | 0); } catch (e) {}
      for (var n = 1; n <= T; n++) if (!t[n]) { t[n] = k; ch = true; }
      if (ch) { wr(KR, t); render(); }
    } catch (e) {}
  }
  function backfill() {   // once: tiers reached on earlier days (goal hours per day)
    try {
      var w = fr(), r3 = w && w.__r300, t = tiers(); if (!r3 || !fdays(w) || rd('hub_r312_bf', {}).v === 1) return;
      var keys = Object.keys(fdays(w)).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort(), i = 0, ch = false;
      (function step() { var e = Math.min(keys.length, i + 15); for (; i < e; i++) { var T = Math.min(8, r3.dayInfo(keys[i]).goal | 0); for (var n = 1; n <= T; n++) if (!t[n]) { t[n] = keys[i]; ch = true; } } if (i < keys.length) return setTimeout(step, 60); if (ch) wr(KR, t); wr('hub_r312_bf', { v: 1 }); render(); })();
    } catch (e) {}
  }
  function earned(i) {
    if (i.chk) { try { return !!i.chk(); } catch (e) { return false; } }
    if (i.earn && i.earn.indexOf('set') === 0) { try { return W.hubR312x.setDone(i.earn); } catch (e) { return false; } }
    if (i.earn === 'tiers3') return tierCount() >= 3; if (i.earn === 'pts10000') return points() >= 10000;
    if (i.earn === 'lg1') { try { var w = fr(), r3 = w && w.__r300, ks = Object.keys(fdays(w) || {}), a; for (a = 0; a < ks.length; a++) if (r3.dayInfo(ks[a]).lg > 0) return true; } catch (e) {} return false; }
    return true;
  }
  function inSeason(i) { if (!i.seas) return true; var d = new Date(), m = d.getMonth(), dd = d.getDate(); return (m === i.seas[0] && dd >= 1) || (m === i.seas[2] && m < i.seas[0]) ? (m === i.seas[0] || dd <= 14) : (m === i.seas[2] && dd <= 14); }
  function weekDeal() {
    var s = shop(), wk = Math.floor(Date.now() / 604800000), list = ITEMS.filter(function (i) { return i.p && inSeason(i) && !s.own[i.id]; });
    if (!list.length) return null; var rr = (s.rr && s.rr.wk === wk ? s.rr.n | 0 : 0) + (s.md && s.md.wk === wk ? s.md.n | 0 : 0), it = list[(wk + rr) % list.length]; return { id: it.id, p: Math.max(1, Math.round(it.p * 0.8)) };
  }
  function priceOf(i) { var d = weekDeal(), p = d && d.id === i.id ? d.p : i.p, l = 0; try { if (W.hubR410) p = Math.max(1, Math.round(p * W.hubR410.factor(i))); } catch (e) {} var s0 = shop(), ly = s0.lay && s0.lay[i.id]; if (ly && ly.u > Date.now()) p = Math.min(p, ly.p); try { var p2 = W.hubR427s && W.hubR427s.picked(); if (p2 && p2.id === i.id) p = Math.min(p, Math.max(1, Math.round(i.p * 0.8))); } catch (e427) {} if (i.s === 'thm') { try { l = W.hubR312tree.lv('e2'); } catch (e) {} if (l) p = Math.max(1, Math.round(p * (1 - [0, .05, .08, .10][l]))); } return p; }

  // ---------- actions ----------
  function buy(id) {
    var i = BY[id], s = shop(); if (!i || s.own[id] || !i.p || !inSeason(i)) return false; var p = priceOf(i); if (balance() < p) return false;
    var ly = s.lay && s.lay[id]; if (ly && ly.paid) { s.x = (s.x || 0) - ly.paid; p += ly.paid; delete ly.paid; }   // R427: parts already paid count toward the price
    s.own[id] = { p: p, t: Date.now() }; wr(KS, s); return true;
  }
  function undoMs() { var l = 0; try { l = W.hubR312tree.lv('e3'); } catch (e) {} return l ? [0, 1800000, 7200000, 604800000][l] : UNDO0; }
  function undo(id) { var s = shop(), o = s.own[id]; if (!o || Date.now() - o.t > undoMs()) return false; delete s.own[id]; Object.keys(s.eq).forEach(function (k) { if (s.eq[k] === id) delete s.eq[k]; }); wr(KS, s); return true; }
  var ASL = ['abl', 'abl2', 'abl3', 'abl4', 'abl5', 'abl6'];
  function ablN() { var f1 = 0, f3 = 0, own = Object.keys(shop().own).length; try { f1 = W.hubR312tree.lv('f1'); f3 = W.hubR312tree.lv('f3'); } catch (e) {} return Math.min(6, 1 + f1 + (f3 ? Math.floor(own / [99, 10, 7, 5][f3]) : 0)); }
  function eqAll(slot) { var s = shop(); if (slot !== 'abl') return s.eq[slot] ? [s.eq[slot]] : []; return ASL.slice(0, ablN()).map(function (k) { return s.eq[k]; }).filter(Boolean); }
  function equip(id) {
    var i = BY[id], s = shop(); if (!i || !s.own[id]) return false;
    if (i.s === 'abl') { if (eqAll('abl').indexOf(id) >= 0) return true; var n = ablN(), k; for (k = 0; k < n; k++) if (!s.eq[ASL[k]]) { s.eq[ASL[k]] = id; wr(KS, s); return true; } s.eq.abl = id; wr(KS, s); return true; }
    s.eq[i.s] = id; wr(KS, s); return true;
  }
  function unequip(slot) { var s = shop(); delete s.eq[slot]; wr(KS, s); }
  function unequipItem(id) { var s = shop(); Object.keys(s.eq).forEach(function (k) { if (s.eq[k] === id) delete s.eq[k]; }); wr(KS, s); }
  function wish(id) { var s = shop(), a = s.wish.indexOf(id); if (a >= 0) s.wish.splice(a, 1); else if (s.wish.length < 12) s.wish.push(id); wr(KS, s); }
  var prev = null;   // live preview {id, until}
  function eqId(slot) { if (prev && prev.until > Date.now() && BY[prev.id] && BY[prev.id].s === slot) return prev.id; return shop().eq[slot] || null; }
  function preview(id, ms) {   // R337: the shop covers the whole page, so a view closes it for 10 s, shows the item live and brings the shop back
    var it = BY[id]; if (!it) return; prev = { id: id, until: Date.now() + (ms || PREV) }; if (it.s === 'ast' || it.s === 'liv') { try { W.hubShow && W.hubShow('day'); } catch (e) {} }
    var wasOpen = ov && !ov.hidden; if (wasOpen) { ov.hidden = true; D.documentElement.classList.remove('r312-open'); }
    flushCols(); var bar = D.getElementById('r337Pv'); if (bar) bar.remove(); bar = D.createElement('div'); bar.id = 'r337Pv';
    var st = ov ? ov.scrollTop : 0, fr = ov && ov.querySelector('.r312-g'), st2 = fr ? fr.scrollTop : 0, paused = 0, rem = 0;   // R351: pause / +10 s / back, scroll position kept
    bar.innerHTML = '<span>Previewing <b>' + esc(it.n) + '</b> · <i>10</i> s · saved look unchanged</span><button type="button" data-pv="p">Pause</button><button type="button" data-pv="x">+10 s</button><button type="button" data-pv="b">Back to shop</button>'; D.body.appendChild(bar);
    var end = function () { clearInterval(preview.i); clearTimeout(preview.t); prev = null; if (bar.parentNode) bar.remove(); flushCols(); if (wasOpen) { open(); try { var o2 = ov; setTimeout(function () { if (o2) o2.scrollTop = st; var g2 = o2 && o2.querySelector('.r312-g'); if (g2) g2.scrollTop = st2; }, 60); } catch (e) {} } };
    var arm = function () { clearTimeout(preview.t); preview.t = setTimeout(end, Math.max(200, prev ? prev.until - Date.now() : 0)); };
    bar.addEventListener('click', function (ev) { var bt = ev.target.closest && ev.target.closest('button'); if (!bt || !prev) return; var k = bt.getAttribute('data-pv');
      if (k === 'b') return end();
      if (k === 'x') { prev.until += PREV; if (!paused) arm(); return; }
      if (k === 'p') { if (!paused) { paused = 1; rem = Math.max(1000, prev.until - Date.now()); prev.until = Date.now() + 36e5; clearTimeout(preview.t); bt.textContent = 'Resume'; } else { paused = 0; prev.until = Date.now() + rem; arm(); bt.textContent = 'Pause'; } } });
    clearInterval(preview.i); preview.i = setInterval(function () { var e = bar.querySelector('i'); if (e) e.textContent = paused ? 'paused' : Math.max(0, Math.ceil((prev ? prev.until - Date.now() : 0) / 1000)); }, 250); arm();
  }
  function flushCols() { try { var w = W.hubR269a; if (w && w.recolor) w.recolor(); } catch (e) {} try { W.hubR312th && W.hubR312th.apply(); } catch (e) {} }

  // ---------- hook for the asteroid colours (read by cols() in script-115) ----------
  function mix(a, b, k) { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
  function tint(C) {
    try { var id = eqId('ast'), i = id && BY[id]; if (!i || !i.c) return C; var m = i.c; if (i.rb) { var h = (Date.now() / 40) % 360; m = hsl(h); } return { t2: m, t3: mix(m, [0, 0, 0], 0.55), t4: mix(m, [255, 255, 255], 0.5), g2: mix(m, [255, 255, 255], 0.5) }; } catch (e) { return C; }
  }
  function hsl(h) { var f = function (n) { var k = (n + h / 30) % 12; return Math.round(255 * (0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; }
  function title() { try { var id = shop().eq.ttl, i = id && BY[id]; return i ? i.t : ''; } catch (e) { return ''; } }

  // ---------- UI ----------
  var query = '', styleFilter = '', ov = null, tab = 'looks', sig = '', rf = '', cat = 'ast', co = true;   // R337: category first (asteroids, rockets ...), rarity inside, crate-only items hidden unless asked
  function fxOf(i) { var h = 0, k; for (k = 0; k < i.id.length; k++) h = (h * 31 + i.id.charCodeAt(k)) >>> 0; return i.r === 'm' ? ' fx m a' + (h % 4) : i.r === 'l' ? ' fx l a' + (h % 3) : ''; }   // legendary and mythic icons move, each in its own way
  function vis(i) { var c = i.c || [200, 200, 210]; return '<div class="r312-v' + fxOf(i) + '" style="--c:' + c.join(',') + '">' + (i.s === 'ast' ? orb(i) : i.s === 'liv' ? '<span class="r312-lv" style="--c:' + c.join(',') + '"></span>' : i.s === 'thm' ? '<span class="r312-thm" data-th="' + i.id + '"></span>' : '<span class="r312-ttl">' + esc(i.t || i.n) + '</span>') + '</div>'; }
  function orb(i) { var c = i.c || [200, 200, 210], a = 'rgb(' + mix(c, [255, 255, 255], 0.45).join(',') + ')', b = 'rgb(' + c.join(',') + ')', d = 'rgb(' + mix(c, [0, 0, 0], 0.6).join(',') + ')'; return '<span class="r312-orb" style="background:radial-gradient(circle at 34% 30%,' + a + ',' + b + ' 48%,' + d + ')"></span>'; }
  function ring(f) { var C = 2 * Math.PI * 9, o = C * (1 - Math.max(0, Math.min(1, f))); return '<svg viewBox="0 0 24 24" width="22" height="22" class="r312-ring"><circle cx="12" cy="12" r="9" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + o.toFixed(1) + '" transform="rotate(-90 12 12)"/></svg>'; }
  function card(i, s, bal) {
    var own = s.own[i.id], eq = i.s === 'abl' ? eqAll('abl').indexOf(i.id) >= 0 : s.eq[i.s] === i.id, rr = RAR[i.r], p = i.p ? priceOf(i) : 0, deal = i.p && weekDeal() && weekDeal().id === i.id, w = s.wish.indexOf(i.id) >= 0, h = '';
    var canView = i.s !== 'ttl' && i.s !== 'abl' && (i.c || i.s === 'thm');
    if (own) {
      var left = undoMs() - (Date.now() - own.t); h += '<button class="r312-b' + (eq ? ' on' : '') + '" data-a="' + (eq ? 'un' : 'eq') + '" data-i="' + i.id + '">' + (eq ? 'Equipped' : 'Equip') + '</button>';
      if (left > 0) h += '<button class="r312-b" data-a="undo" data-i="' + i.id + '">Undo ' + Math.ceil(left / 60000) + ' min</button>';
    } else if (i.crate) { h += '<button class="r312-b" data-crates430="' + i.id + '">See crates</button><button class="r312-b r312-w' + (w ? ' on' : '') + '" data-a="wish" data-i="' + i.id + '" aria-label="Favourite ' + esc(i.n) + '" aria-pressed="' + !!w + '" >' + (w ? '★' : '☆') + '</button>'; } else if (i.earn) {
      var ok = earned(i); h += ok ? '<button class="r312-b" data-a="claim" data-i="' + i.id + '">Claim</button>' : '<span class="r312-lock">' + esc(i.txt) + '</span>';
    } else if (!inSeason(i)) h += '<span class="r312-lock">Not in season</span>';
    else { h += '<button class="r312-b r312-pr" data-a="buy" data-i="' + i.id + '"' + (bal < p ? ' disabled' : '') + '>' + p + ' pts</button>'; if (canView) h += '<button class="r312-b" data-a="pv" data-i="' + i.id + '">View</button>'; if (W.hubR312x) h += W.hubR312x.hold(i); h += '<button class="r312-b r312-w' + (w ? ' on' : '') + '" data-a="wish" data-i="' + i.id + '" aria-label="Wishlist">' + (w ? ring(bal / p) : '☆') + '</button>'; }
    return '<div class="r312-c r312-k r118-box" data-item="' + i.id + '" data-rarity="' + i.r + '" style="--rc:' + rr[1] + '" title="' + esc(i.lore || '') + '">' + vis(i) + '<div class="r312-t"><b>' + esc(i.n) + '</b>' + (deal ? '<em>-20%</em>' : '') + '</div><div class="r312-r">' + rr[0] + '</div><div class="r312-a">' + h + '</div></div>';
  }
  // ---------- tiers: names, mastery frames (days reached: 1 bronze / 5 silver / 15 gold / 30 prismatic), 30-day timeline ----------
  var TN = ['Rock', 'Ember', 'Dust', 'Swell', 'Companion', 'Hum', 'Shock', 'Crown', 'Gold'], TS = ['', 'a warm tail', 'a dust ring', 'bigger, steady fire', 'a companion rock', 'two-tone flame and a hum', 'a shock ring', 'a crown of fragments', 'white-hot gold comet'];
  var tdC = null, tdAt = 0;
  function tierData() {
    if (tdC && Date.now() - tdAt < 30000) return tdC;
    var o = { days: {}, per: [0, 0, 0, 0, 0, 0, 0, 0, 0], max: {} }; tdC = o; tdAt = Date.now();
    try { var w = fr(), r3 = w && w.__r300, ks = Object.keys(fdays(w) || {}).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort(); ks.forEach(function (k) { var g = Math.min(8, r3.dayInfo(k).goal | 0); o.max[k] = g; for (var t = 1; t <= g; t++) o.per[t]++; }); } catch (e) {}
    return o;
  }
  function frame(n) { return n >= 30 ? ['Prismatic', '255,120,220'] : n >= 15 ? ['Gold', '255,200,80'] : n >= 5 ? ['Silver', '200,210,225'] : n >= 1 ? ['Bronze', '205,140,90'] : ['Locked', '90,90,100']; }
  function tiersHtml() {
    var d = tierData(), t = tiers(), h = '<div class="r312-tr">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { var f = frame(d.per[n]), first = t[n]; return '<div class="r312-c r118-box" style="--rc:' + f[1] + '"><div class="r312-t"><b>T' + n + ' ' + TN[n] + '</b><em>' + f[0] + '</em></div><div class="r312-l">' + esc(TS[n]) + '</div><div class="r312-r">' + d.per[n] + ' day' + (d.per[n] === 1 ? '' : 's') + (first ? ' · first ' + esc(first) : '') + '</div></div>'; }).join('') + '</div>';
    var now = new Date(), cells = ''; for (var i = 29; i >= 0; i--) { var dt = new Date(now); dt.setDate(now.getDate() - i); var k = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2), g = d.max[k] || 0; cells += '<i role="button" tabindex="0" title="' + k + ' · ' + (g ? 'T' + g + ' ' + TN[g] : 'no tier') + '" style="--l:' + (g / 8).toFixed(2) + '"></i>'; }
    return '<div class="r312-l">Last 30 days · T0–T8</div><div class="r312-tl">' + cells + '</div><output id="day430">'+(Object.values(d.max).some(Boolean)?'Select a day to see its highest tier':'No tier history yet')+'</output>'+h;
  }
  function html() {
    var s = shop(), bal = balance(), ttl = title(), h = '<div class="r312-h"><div class="r312-hd"><b class="r312-ti">Shop</b>' + (ttl ? '<small>' + esc(ttl) + '</small>' : '') + '</div><div class="r312-pl"><span><i>Points</i><b>' + bal.toLocaleString() + '</b></span><span><i>Skill points</i><b>' + skillFree() + '</b></span></div><button class="r312-x" data-a="close" aria-label="Close shop">✕</button></div>';
    h += '<div class="r312-tabs">' + [['looks', 'Looks'], ['daily', 'Daily'], ['crates', 'Crates'], ['tree', 'Skill tree'], ['tiers', 'Tiers'], ['sky', 'Sky'], ['wish', 'Wishlist'], ['mine', 'Collection']].map(function (t) { return '<button class="r312-tb' + (tab === t[0] ? ' on' : '') + '" data-a="tab" data-i="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="r312-g' + (tab === 'tree' ? ' r312-tg' : '') + '">';
    if (tab === 'tree' && W.hubR312tree) return h + W.hubR312tree.html() + '</div><div class="r312-f"><button class="r312-b" data-a="dark">Dark mode</button><span>Skill points: 1 per 300 points earned, +1 the first time you reach each tier, +1 for a day with 50 entries or 5 tickets, +2 more for 100 entries or 8 tickets, and every hour that reaches your goal gives a quarter point (0.25) (from 19 Dec 2026).</span></div>';
    if (tab === 'tiers') return h + tiersHtml() + (W.hubR312x && W.hubR312x.tiers ? W.hubR312x.tiers() : '') + '</div>';
    if (tab === 'daily' && W.hubR336d) return h + W.hubR336d.html() + '</div>';
    if (tab === 'sky' && W.hubR341) return h + W.hubR341.html() + '</div>';
    if (tab === 'crates' && W.hubR312crates) return h + W.hubR312crates.html() + '</div>';
    var base = ITEMS.filter(function (i) { if (tab === 'wish') return s.wish.indexOf(i.id) >= 0; if (tab === 'mine') return !!s.own[i.id]; return inSeason(i) || s.own[i.id]; });
    if (tab === 'looks' && !co) base = base.filter(function (i) { return !i.crate || s.own[i.id]; });
    var d = weekDeal(), RO = 'mlercx', CATS = [['ast', 'Asteroids'], ['liv', 'Rockets'], ['thm', 'Themes'], ['ttl', 'Titles'], ['abl', 'Abilities'], ['mlt', 'Moonlets'], ['gate', 'Portal skins'], ['gun', 'Gun skins']].filter(function (c) { return base.some(function (i) { return i.s === c[0]; }); }), all = tab !== 'looks';
    if (!all && !CATS.some(function (c) { return c[0] === cat; }) && CATS.length) cat = CATS[0][0];
    var inCat = all && cat === 'all' || !CATS.length ? base : base.filter(function (i) { return i.s === cat; });
    if (all && cat !== 'all' && !CATS.some(function (c) { return c[0] === cat; })) inCat = base;
    if (query && tab === 'looks') inCat = base.filter(function(i) {
      return W.hubCatalog.matches(i, query);
    });
    if (styleFilter && tab === 'looks') inCat = inCat.filter(function(i) { return W.hubCatalog.style(i) === styleFilter; });
    var list = rf ? inCat.filter(function (i) { return i.r === rf; }) : inCat;
    var SO = ['ast', 'liv', 'thm', 'ttl', 'abl', 'mlt', 'gate', 'gun'];
    list.sort(function (a, b) { return RO.indexOf(a.r) - RO.indexOf(b.r) || SO.indexOf(a.s) - SO.indexOf(b.s) || (d && d.id === b.id) - (d && d.id === a.id) || (a.p || 0) - (b.p || 0) || String(a.n).localeCompare(b.n); });
    if (W.hubR312x) h += tab === 'looks' ? W.hubR312x.looks() : tab === 'mine' ? W.hubR312x.mine() : '';
    if(tab === 'wish' && !base.length) return h+'<div class="r312-em">Star a look to save it here. <button class="r312-b" data-a="tab" data-i="looks">Browse looks</button></div></div>';
    h += W.hubCatalog.bar(tab, CATS, base, cat, rf, query, styleFilter, co);
    h += '<div class="r312-cat">' + (all ? '<button class="r312-ct' + (cat === 'all' ? ' on' : '') + '" data-a="cat" data-i="all">All <span>' + base.length + '</span></button>' : '') + CATS.map(function (c) { return '<button class="r312-ct' + (cat === c[0] ? ' on' : '') + '" data-a="cat" data-i="' + c[0] + '">' + c[1] + ' <span>' + base.filter(function (i) { return i.s === c[0]; }).length + '</span></button>'; }).join('') + (tab === 'looks' ? '<button class="r312-ct r312-co' + (co ? ' on' : '') + '" data-a="co" data-i="1">Include crate items</button>' : '') + '</div>';
    h += '<div class="r312-flt"><button class="r312-fc' + (rf ? '' : ' on') + '" style="--rc:var(--t2-rgb,255,200,205)" data-a="rf" data-i="">All</button>' + 'mlerc'.split('').map(function (k) { var n = inCat.filter(function (i) { return i.r === k; }).length; return '<button class="r312-fc' + (rf === k ? ' on' : '') + '" style="--rc:' + RAR[k][1] + '" data-a="rf" data-i="' + k + '">' + RAR[k][0] + ' <span>' + n + '</span></button>'; }).join('') + '</div>';
    h += list.length ? '<div class="r312-cg">' + list.map(function (i) { return card(i,s,bal); }).join('') + '</div>' : '<div class="r312-em">' + (tab === 'wish' ? 'No favourites match. <button class="r312-b" data-a="cat" data-i="all">Clear filters</button>' : 'Nothing here yet.') + '</div>';
    h += '</div><div class="r312-f"><button class="r312-b" data-a="dark">Dark mode</button><span>Points come from your Day End history. Deleting an entry lowers them.</span></div>';
    return h;
  }
  function ensure() {
    if (ov) return ov; ov = D.createElement('div'); ov.id = 'r312Shop'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Shop'); ov.hidden = true; D.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || b.disabled) return; var a = b.getAttribute('data-a'), i = b.getAttribute('data-i');
      if (a === 'close') return close(); if (a.indexOf('tr_') === 0 && W.hubR312tree) { W.hubR312tree.act(a, i); return render(true); } if (a.indexOf('rp_') === 0 && W.hubR341) { W.hubR341.act(a, i); return render(true); } if (a.indexOf('dl_') === 0 && W.hubR336d) {
        if (b.dataset.offer && !W.hubCatalog.validOffer(b)) { render(true); return; }
         W.hubR336d.act(a, i); flushCols(); return render(true); } if (a.indexOf('cr_') === 0 && W.hubR312crates) { W.hubR312crates.act(a, i); return render(true); } if (a === 'tab') { query = styleFilter = rf = ''; tab = i; if (i !== 'looks') cat = 'all'; else if (cat === 'all') cat = 'ast'; return render(true); } if (a === 'rf') { rf = i === rf ? '' : i; return render(true); } if (a === 'cat') { query = ''; cat = i; rf = ''; return render(true); } if (a === 'co') { co = !co; return render(true); } if (a.indexOf('x_') === 0 && W.hubR312x) { W.hubR312x.act(a, i); flushCols(); return render(true); }
      if (a === 'buy') buy(i); else if (a === 'undo') undo(i); else if (a === 'eq') equip(i); else if (a === 'un') unequipItem(i); else if (a === 'wish') wish(i);
      else if (a === 'claim') { var it = BY[i]; if (earned(it)) { var s = shop(); s.own[i] = { p: 0, t: Date.now() - undoMs() - 1 }; wr(KS, s); } } else if (a === 'pv') return preview(i); else if (a === 'dark') { try { W.hubDark && W.hubDark.toggle(); } catch (x) {} return; }
      flushCols(); render(true);
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !ov.hidden) close(); });
    return ov;
  }
  function render(force) { if (!ov || ov.hidden) return; var h = html(), g = h.replace(/Undo \d+ min/g, 'U'); if (!force && g === sig) return; sig = g; var gr = ov.querySelector('.r312-g'), st = gr ? gr.scrollTop : 0; var sameTab = ov.dataset.section===tab;
    if(!sameTab){st=0;ov.classList.remove('filters430');W.hubCatalog.close();}
    ov.dataset.section=tab; ov.innerHTML = h; W.hubCatalog.decorate(ov); gr = ov.querySelector('.r312-g'); if (gr) gr.scrollTop = st; }
  function open() { ensure(); ov.hidden = false; D.documentElement.classList.add('r312-open'); sig = ''; render(true); }
  function close() { if (!ov) return; W.hubCatalog.close(); ov.hidden = true; D.documentElement.classList.remove('r312-open'); }

  // ---------- top bar button (replaces the Dark mode button) + side menu item ----------
  var SHOPI = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9l1.5-4h13L20 9M4 9h16v10H4zM4 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 4 0"/></svg>';
  function mountTop() {
    var right = D.getElementById('barRight'); if (!right) return false; if (D.getElementById('r312Btn')) return true;
    var anchor = D.getElementById('hbDark') || D.getElementById('hbPal'), b = D.createElement('button'); b.type = 'button'; b.id = 'r312Btn'; b.className = 'hb-btn'; b.title = 'Shop'; b.setAttribute('aria-label', 'Shop'); b.innerHTML = '<span>' + SHOPI + '</span><span class="hb-lb">Shop</span>';
    b.addEventListener('click', open); right.insertBefore(b, anchor || right.firstChild); D.documentElement.classList.add('r312'); return true;
  }
  // the Dark mode buttons inside the two pages are replaced by Shop too
  function mountFrames() {
    ['fDay', 'fDeals'].forEach(function (id) { try {
      var f = D.getElementById(id), d = f && f.contentDocument, o = d && d.getElementById('hbDarkF'); if (!o || d.getElementById('r312BtnF')) { if (d && d.getElementById('r312BtnF') && o) o.style.setProperty('display', 'none', 'important'); return; }
      var b = d.createElement('button'); b.type = 'button'; b.id = 'r312BtnF'; b.className = 'theme-toggle'; b.title = 'Shop'; b.setAttribute('aria-label', 'Shop'); b.innerHTML = SHOPI; b.style.marginRight = '8px';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); }); o.parentNode.insertBefore(b, o); o.style.setProperty('display', 'none', 'important');
    } catch (e) {} });
    try { var a = W.hubToolsItems; if (a) for (var i = a.length - 1; i >= 0; i--) if (a[i] && a[i].label === 'Dark mode') a.splice(i, 1); } catch (e) {}
  }
  setInterval(mountFrames, 1200); mountFrames();
  function mountSide() {
    var dr = D.getElementById('navDrawer'); if (!dr || dr.querySelector('.r312-nv')) return; var f = dr.querySelector('.nv-f'), b = D.createElement('button'); b.type = 'button'; b.className = 'nv-i r312-nv'; b.setAttribute('data-r312', '1'); b.innerHTML = SHOPI.replace('16', '18').replace('16', '18') + '<span>Shop</span>';
    if (f) f.parentNode.insertBefore(b, f); else dr.appendChild(b);
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r312]'); if (!b) return; e.stopPropagation(); e.preventDefault(); try { var bk = D.getElementById('navBk'); if (bk && !D.body.classList.contains('r167-dock')) bk.click(); } catch (x) {} open(); }, true);
  (W.hubToolsItems = W.hubToolsItems || []).push({ label: 'Shop', icon: '✦', fn: open });
  try { new MutationObserver(function () { mountSide(); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  var tries = 0, ti = setInterval(function () { if (mountTop() || ++tries > 60) clearInterval(ti); }, 500);
  W.addEventListener('storage', function (e) { if (e.key === KS || e.key === KR || e.key === KT) { flushCols(); render(); } });
  setTimeout(function () { noteTiers(); backfill(); }, 7000); setInterval(function () { noteTiers(); if (ov && !ov.hidden) render(); }, 6000);

  function spend(n) { var s = shop(); if (balance() < n) return false; s.x = (s.x || 0) + n; wr(KS, s); return true; }
  function grant(id) { var s = shop(); if (s.own[id] || !BY[id]) return false; s.own[id] = { p: 0, t: 0 }; wr(KS, s); return true; }
  function addItems(l) { l.forEach(function (i) { if (!BY[i.id]) { ITEMS.push(i); BY[i.id] = i; } }); }
  W.hubR312 = { livery: function () { var id = eqId('liv'), i = id && BY[id]; return i ? i.c.join(',') : ''; }, eqAll: eqAll, ablN: ablN, unequipItem: unequipItem, tierData: tierData, tierFrame: frame, tierNames: TN, shopSave: function (s) { wr(KS, s); }, preview: preview, weekDealId: function () { var d = weekDeal(); return d && d.id; }, spend: spend, grant: grant, addItems: addItems, open: open, close: close, items: ITEMS, byId: BY, balance: balance, points: points, skillTotal: skillTotal, shardPts: shardPts, skillFree: skillFree, dailyPts: dailyPts, tierCount: tierCount, buy: buy, undo: undo, equip: equip, unequip: unequip, wish: wish, preview: preview, vis: vis, view: preview, tint: tint, eqId: eqId, title: title, weekDeal: weekDeal, shop: shop, tiers: tiers, noteTiers: noteTiers, isOpen: function () { return !!ov && !ov.hidden; }, filter430: function(q,sty,slot,r) { query=q; styleFilter=sty;
      if(slot) {tab='looks'; cat=slot; rf=r||''; co=true;}
      render(true);
    }, tab: function (t) { if (tab!==t) query=styleFilter=rf=''; tab = t; render(true); } };
})();
