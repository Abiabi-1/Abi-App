// ===== Round 420: Portal window (p14), Rocket garage (r14), Trait stones (a11). =====
(function () {
  var W = window, D = document; if (W.hubR420 || !W.hubR312u) return; var U = W.hubR312u, api = W.hubR420 = { off: false, cur: null, curAt: 0 };
  function lv(id) { return api.off ? 0 : U.lv(id); }
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function H() { return W.hubR312; }
  function el(t, cls, txt) { var e = D.createElement(t); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function btn(t, fn) { var b = el('button', 'r404-pb r312-b', t); b.type = 'button'; b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(b); }); return b; }
  // ---- portal window: a small round view of another section (name + its count)
  var SECS = [['day', 'Day End'], ['deals', 'Won Deals', 'dealBadge'], ['dealboard', 'Deals', 'dealBoardBadge'], ['lost', 'Lost Deals', 'lostBadge'], ['tickets', 'Tickets', 'ticketBadge'], ['tasks', 'Tasks', 'taskBadge']], KW = 'hub_r420_win', win = null;
  api.text = function (i) {
    var s = SECS[i % SECS.length]; if (s[0] === 'day') { var n = 0; try { var w = D.getElementById('fDay').contentWindow, d = new Date(), k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), x = w.__r300.dayInfo(k); Object.keys(x.hours).forEach(function (h) { n += x.hours[h].n | 0; }); } catch (e) {} return s[1] + ' · ' + n + ' today'; }
    var b = D.getElementById(s[2]); return s[1] + ' · ' + (b ? b.textContent : '0');
  };
  api.index = function () { return (rd(KW, {}).i | 0) % SECS.length; };
  api.next = function () { if (lv('p14') < 2) return false; var v = rd(KW, {}); v.i = (api.index() + 1) % SECS.length; wr(KW, v); paint(); return true; };
  api.close = function () { if (win) { win.remove(); win = null; } var v = rd(KW, {}); if (v.open) { v.open = 0; wr(KW, v); } };
  function paint() { if (win) win.firstChild.textContent = api.text(api.index()); }
  api.open = function () {
    if (!lv('p14')) return false; if (win) return true; var v = rd(KW, {}); v.open = 1; wr(KW, v);
    win = el('div', 'r118-box'); win.id = 'r420Win'; win.style.cssText = 'position:fixed;z-index:2147483090;right:12px;bottom:' + (innerWidth <= 820 ? 96 : 330) + 'px;width:148px;height:148px;border-radius:50%;background:#000;color:#fff;box-shadow:0 0 0 3px rgba(255,140,40,.85),0 0 26px rgba(255,140,40,.6);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:10px;font:600 12px Sora,system-ui,sans-serif';
    win.appendChild(el('div')); var row = el('div'); row.appendChild(btn('Go', function () { W.hubShow(SECS[api.index()][0]); })); if (lv('p14') >= 2) row.appendChild(btn('Next', api.next)); row.appendChild(btn('×', api.close)); win.appendChild(row); D.body.appendChild(win); paint(); return true;
  };
  // ---- rocket garage: a rocket per kind of entry
  var SK = [['tasks', 'Tasks'], ['calls', 'Calls'], ['whatsapp', 'WhatsApp'], ['tickets', 'Tickets']], KG = 'hub_r420_garage';
  api.rockets = function () { var own = H().shop().own; return H().items.filter(function (i) { return i.s === 'liv' && own[i.id] && (!W.hubR349 || !W.hubR349.isNew || W.hubR349.isNew(i.id)); }); };
  api.kinds = function () { return SK.slice(0, lv('r14') >= 2 ? 4 : lv('r14') ? 2 : 0); };
  api.set = function (kind, id) { var g = rd(KG, {}); g[kind] = id; wr(KG, g); };
  api.launch = function (kind) {
    var id = null; if (api.kinds().some(function (k) { return k[0] === kind; })) { id = rd(KG, {})[kind] || null; var r = api.rockets(); if (!id && lv('r14') >= 3 && r.length) id = r[Math.floor(Math.random() * r.length)].id; }
    api.cur = id; api.curAt = performance.now(); return id;
  };
  api.liv = function () { return api.cur && performance.now() - api.curAt < 9000 && !api.off ? api.cur : null; };
  // ---- trait stones: an owned Legendary / Mythic item gives the asteroid a trait
  var KT = 'hub_r420_traits', KP = 'hub_r427_trait', ALL = ['sticky', 'fiery', 'magnetic', 'heavy', 'ghost', 'bouncy', 'splitter', 'vampire', 'seeker'], TR = ['sticky', 'fiery', 'magnetic'], sparks = [], cv = null, on = false, was = '';
  api.all = ALL;   // R428: T1-T9, a stone can be set to any of them; untouched stones keep their old trait
  api.setTrait = function (id, t) { var v = rd(KP, {}); if (ALL.indexOf(t) >= 0) v[id] = t; else delete v[id]; wr(KP, v); };
  api.traitOf = function (id) { var pick = rd(KP, {})[id]; if (pick) return pick; var h = 0, i; for (i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return TR[h % 3]; };
  api.stones = function () { var own = H().shop().own; return H().items.filter(function (i) { return (i.r === 'l' || i.r === 'm') && own[i.id]; }); };
  api.slots = function () { return (rd(KT, []) instanceof Array ? rd(KT, []) : []).filter(function (id) { return H().byId[id]; }).slice(0, lv('a11')); };
  api.put = function (n, id) { var s = api.slots(); if (id) s[n] = id; else s.splice(n, 1); wr(KT, s.filter(Boolean)); };
  api.traits = function () { var t = {}; api.slots().forEach(function (id) { t[api.traitOf(id)] = 1; }); return t; };
  api.ghost = function (a, b) { var f = U.ast(); return !api.off && lv('a11') > 0 && !!f && (a === f || b === f) && !!api.traits().ghost; };   // Ghost: moonlets and the asteroid pass through each other
  api.apply = function (a, ms, m, t, dt, flung) {   // one physics step on the flying asteroid
    if (flung && t.fiery) { a.vx *= 1.18; a.vy *= 1.18; }
    if (flung && t.heavy) { a.vx *= 0.8; a.vy *= 0.8; }
    if (t.heavy) ms.forEach(function (b) { if (b.mode === 'fly' && Math.hypot(a.x - b.x, a.y - b.y) < 60) { b.vx *= 1.04; b.vy *= 1.04; } });
    var spd = Math.hypot(a.vx, a.vy);
    if (t.bouncy) { if ((a.x < 24 && a.vx < 0) || (a.x > innerWidth - 24 && a.vx > 0)) a.vx *= -1.25; if ((a.y < 24 && a.vy < 0) || (a.y > innerHeight - 24 && a.vy > 0)) a.vy *= -1.25; }
    if (t.splitter && m && spd > 500 && !a.__split && Math.hypot(a.x - m.x, a.y - m.y) < m.R + 22) { a.__split = 1; try { W.hubR312sk.hit(a.x, a.y, (a.x - m.x) / m.R, (a.y - m.y) / m.R, 1, m, a.vx, a.vy); } catch (e) {} setTimeout(function () { a.__split = 0; }, 1500); }
    if (t.vampire && flung) try { W.hubR269a.heal(); } catch (e) {}
    if (t.seeker) { var h = null, bd = 1e9; ms.forEach(function (b) { if (b.mode !== 'fly') return; var d = Math.hypot(a.x - b.x, a.y - b.y); if (d < bd) { bd = d; h = b; } }); if (h && bd > 1) { a.vx += (h.x - a.x) / bd * 500 * dt; a.vy += (h.y - a.y) / bd * 500 * dt; } }
    if (t.sticky && m && Math.hypot(a.x - m.x, a.y - m.y) < m.R * 2.2) { var k = Math.exp(-dt * 2.5); a.vx *= k; a.vy *= k; }
    if (t.magnetic) ms.forEach(function (b) { var dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1; if (d > 220) return; if (b.mode === 'orbit' && d < 130) { W.hubR269a.launch(b, dx / d * 260, dy / d * 260, 0, 1); } else if (b.mode === 'fly') { b.vx += dx / d * 700 * dt; b.vy += dy / d * 700 * dt; } });
  };
  function tick(dt, now) {
    var a = U.ast(), t = api.traits(); if (!a || a.mode !== 'fly') { was = a ? a.mode : ''; sparks = []; if (cv) cv.getContext('2d').clearRect(0, 0, innerWidth, innerHeight); on = false; return false; }
    api.apply(a, U.mls(), U.disc(), t, dt, was !== 'fly'); was = 'fly';
    if (t.fiery || (lv('a11') >= 3 && Object.keys(t).length > 1)) { cv = cv || U.canvas('r420Tr', 8); var x = cv.getContext('2d'); x.clearRect(0, 0, innerWidth, innerHeight); if (!W.__r348lean) sparks.push({ x: a.x, y: a.y, t: now });
      sparks = sparks.filter(function (p) { var u = (now - p.t) / 450; if (u >= 1) return false; x.fillStyle = 'rgba(' + (t.fiery ? '255,140,60' : U.col()) + ',' + (1 - u).toFixed(2) + ')'; x.beginPath(); x.arc(p.x, p.y + u * 14, 4 * (1 - u) + 1, 0, 6.2832); x.fill(); return true; });
      if (lv('a11') >= 3 && Object.keys(t).length > 1) { x.strokeStyle = 'rgba(' + U.col() + ',.7)'; x.lineWidth = 2; x.beginPath(); x.arc(a.x, a.y, (a.rr || 22) + 8 + (now / 12) % 18, 0, 6.2832); x.stroke(); } }
    return true;
  }
  api.watch = function () { var a = U.ast(); if (!on && a && a.mode === 'fly' && lv('a11') && api.slots().length) { on = true; U.add(tick); } else if (a && a.mode !== 'fly') was = a.mode; };
  setInterval(function () { try { api.watch(); } catch (e) {} }, 120);
  // ---- chips, hooks and shop blocks
  function chip() {
    var c = D.getElementById('r420Chip'); if (!lv('p14')) { if (c) c.remove(); api.close(); return; } if (rd(KW, {}).open && lv('p14') >= 3 && !win) api.open(); paint();
    if (!c) { c = btn('Window', function () { if (win) api.close(); else api.open(); }); c.id = 'r420Chip'; c.style.cssText = 'position:fixed;z-index:2147483100;min-width:48px;min-height:36px;border:0;border-radius:18px;background:#000;color:#fff;font:600 11px Sora,system-ui,sans-serif;padding:0 10px;box-shadow:0 0 10px rgba(255,255,255,.2);' + (innerWidth <= 820 ? 'left:8px;top:calc(env(safe-area-inset-top) + 320px)' : 'right:14px;bottom:360px'); ['pointerdown', 'pointerup'].forEach(function (t) { c.addEventListener(t, function (e) { e.stopPropagation(); }); }); D.body.appendChild(c); }
  }
  function hook() {
    var f = D.getElementById('fDay'), w = f && f.contentWindow; if (!w || !w.__r126Launch || w.__r126Launch.__r420) return; var g = w.__r126Launch;
    w.__r126Launch = function (kind) { try { api.launch(kind); } catch (e) {} return g.apply(this, arguments); }; w.__r126Launch.__r420 = 1; for (var k in g) w.__r126Launch[k] = g[k];
  }
  function select(box, label, items, value, fn) {
    var r = el('label'); r.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0'; var s = el('span', '', label); s.style.cssText = 'flex:1;min-width:110px'; var sel = el('select'); sel.style.cssText = 'flex:2;min-width:140px;background:#000;color:#fff;border:0;border-radius:10px;padding:8px';
    [['', 'Default']].concat(items.map(function (i) { return [i.id, i.n]; })).forEach(function (o) { var q = el('option', '', o[1]); q.value = o[0]; sel.appendChild(q); }); sel.value = value || ''; sel.addEventListener('change', function () { fn(sel.value); decorate(true); }); r.appendChild(s); r.appendChild(sel); box.appendChild(r);
  }
  function decorate(force) {
    var root = D.getElementById('r312Shop'); if (!root) return; var on2 = root.querySelector('.r312-tb.on'), g = root.querySelector('.r312-g'), old = root.querySelector('#r420Box'), tab = on2 ? on2.textContent : '';
    if (old && !force && old.getAttribute('data-tab') === tab) return; if (old) old.remove(); if (!g || tab !== 'Collection' || !(lv('r14') || lv('a11'))) return;
    var box = el('div', 'r404-pin r118-box'); box.id = 'r420Box'; box.setAttribute('data-tab', tab); box.style.cssText = 'grid-column:1/-1;padding:12px';
    if (lv('r14')) { box.appendChild(el('b', '', 'Rocket garage')); var rk = api.rockets(), gd = rd(KG, {}); api.kinds().forEach(function (k) { select(box, k[1], rk, gd[k[0]], function (v) { api.set(k[0], v); }); }); }
    if (lv('a11')) { box.appendChild(el('b', '', 'Trait stones')); var st = api.stones(), slots = api.slots(); if (!st.length) box.appendChild(el('div', '', 'Own a Legendary or Mythic item to use it as a stone.')); else for (var n = 0; n < Math.min(lv('a11'), slots.length + 1); n++) (function (n) { select(box, 'Stone ' + (n + 1) + (slots[n] ? ' · ' + api.traitOf(slots[n]) : ''), st, slots[n], function (v) { api.put(n, v); }); if (slots[n]) select(box, 'Trait of stone ' + (n + 1), ALL.map(function (x) { return { id: x, n: x }; }), api.traitOf(slots[n]), function (v) { api.setTrait(slots[n], v); }); })(n); }
    g.appendChild(box);
  }
  var tm = 0;
  setInterval(function () { try { chip(); hook(); var r = D.getElementById('r312Shop'); if (r && !r.__r420) { r.__r420 = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true }); decorate(); } } catch (e) {} }, 800);
})();
