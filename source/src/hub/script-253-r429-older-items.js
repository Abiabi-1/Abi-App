// ===== Round 429: older leftovers (R295 7-10, parked items, section travel, week card, collection progress). =====
(function () {
  var W = window, D = document; if (W.hubR429) return; var api = W.hubR429 = { off: false, chain: 0 };
  function U() { return W.hubR312u; }
  function el(t, txt, css) { var e = D.createElement(t); if (txt !== undefined && txt !== null) e.textContent = txt; if (css) e.style.cssText = css; return e; }
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var BTN = 'min-height:36px;border:0;border-radius:18px;background:#000;color:#fff;font:600 12px Sora,system-ui,sans-serif;padding:0 14px;box-shadow:0 0 10px rgba(255,255,255,.2)';
  // ---- R295 7-10: chain budget, calm spell, chain counter, safety stop
  var was = new WeakMap(), since = new WeakMap(), flying = false, calm = 0, tag = null, tagT = 0;
  function say(t) { if (!tag) { tag = el('div', '', 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 76px);z-index:2147483200;color:#fff;font:700 15px Sora,system-ui,sans-serif;text-shadow:0 0 12px rgb(255,170,90);pointer-events:none'); tag.id = 'r429Tag'; D.body.appendChild(tag); } tag.textContent = t; clearTimeout(tagT); tagT = setTimeout(function () { tag.textContent = ''; }, 1400); }
  api.rules = function (now) {
    var u = U(), e = W.hubR269a; if (!u || !e || !e.back || api.off) return; var a = u.ast(), ms = u.mls();
    var fly = !!a && a.mode === 'fly'; if (fly && !flying) { api.chain = 0; calm = 0; } flying = fly;
    ms.forEach(function (b) {
      if (b.mode === 'fly' && was.get(b) !== 'fly') { since.set(b, now); if (fly && was.get(b) === 'orbit') { api.chain++; if (api.chain > 3 || now < calm) e.back(b); else if (api.chain > 1) say('Chain x' + api.chain); if (api.chain === 3) calm = now + 2000; } } was.set(b, b.mode);
    });
    if (a && a.mode === 'fly' && was.get(a) !== 'fly') since.set(a, now); if (a) was.set(a, a.mode);
    [a].concat(ms).forEach(function (b) { if (b && b.mode === 'fly' && now - (since.get(b) || now) > 35000) e.back(b); });   // longer than any tether or well
  };
  // ---- parked: the slingshot arm takes the colour of the equipped asteroid
  var cv = null, armed = false;
  function arm(now) {
    var u = U(); if (!u) return; var a = u.ast(), held = !api.off && a && a.mode === 'held', it = null; try { it = W.hubR312.byId[W.hubR312.eqId('ast')]; } catch (e) {}
    if (!held || !it || !it.c) { if (armed) { armed = false; cv.getContext('2d').clearRect(0, 0, innerWidth, innerHeight); } return; }
    cv = cv || u.canvas('r429Arm', 8); var x = cv.getContext('2d'); x.clearRect(0, 0, innerWidth, innerHeight); armed = true;
    for (var i = 0; i < 6; i++) { var an = now / 300 + i * 1.047; x.fillStyle = 'rgba(' + it.c.join(',') + ',.9)'; x.beginPath(); x.arc(a.x + Math.cos(an) * ((a.rr || 22) + 9), a.y + Math.sin(an) * ((a.rr || 22) + 9), 2.2, 0, 6.283); x.fill(); }
  }
  // ---- section travel: a very hard throw at a side edge breaks through into the next section (off until switched on)
  var SECS = ['day', 'deals', 'dealboard', 'tickets', 'tasks'], KT = 'hub_r429_travel', last = 0;
  api.travelOn = function (v) { if (v !== undefined) wr(KT, v ? 1 : 0); return !!rd(KT, 0); };
  api.travel = function (now) {
    var u = U(); if (!u || !api.travelOn() || api.off) return false; var a = u.ast(); if (!a || a.mode !== 'fly' || now - last < 5000 || Math.abs(a.vx) < 1800) return false;
    var dir = a.x > innerWidth - 40 && a.vx > 0 ? 1 : a.x < 40 && a.vx < 0 ? -1 : 0; if (!dir) return false; last = now; var i = SECS.indexOf(W.__r427sec || 'day'), n = SECS[((i < 0 ? 0 : i) + dir + SECS.length) % SECS.length];
    W.__r427sec = n; try { W.hubShow(n); } catch (e) {} a.x = dir > 0 ? 60 : innerWidth - 60; return n;
  };
  var going = false;   // the loop runs only while something is loose or held, so an idle page does no extra work
  function loose() { var u = U(); if (!u) return false; var a = u.ast(); return (!!a && (a.mode === 'fly' || a.mode === 'held')) || u.mls().some(function (b) { return b.mode === 'fly'; }); }
  function loop(now) { try { api.rules(now); arm(now); api.travel(now); } catch (e) {} if (loose()) W.requestAnimationFrame(loop); else { going = false; try { arm(now); api.rules(now); } catch (e) {} } }
  setInterval(function () { try { if (!going && loose()) { going = true; W.requestAnimationFrame(loop); } } catch (e) {} }, 100);
  // ---- parked: the record page shows name, stage and next step first; the rest can be folded away (kept as you left it)
  var KR = 'hub_r429_rec';
  function record() {
    var h = D.getElementById('recView'); if (!h) return; var g = h.querySelector('.rc-grid'); if (!g) return; var min = !!rd(KR, 0); g.style.display = min ? 'none' : '';
    if (h.querySelector('#r429Sum')) return; var name = h.querySelector('h1'), badge = h.querySelector('.rc-badge'), next = '';
    h.querySelectorAll('.rc-pr,.rc-hi > div').forEach(function (r) { var k = r.querySelector('i'), v = r.querySelector('span,b'); if (!next && k && v && /follow|next/i.test(k.textContent)) next = k.textContent + ': ' + v.textContent; });
    var s = el('div', null, 'display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin:8px 0;padding:10px 14px;border-radius:16px;box-shadow:0 0 14px rgba(255,255,255,.08)'); s.id = 'r429Sum'; s.className = 'r118-box';
    s.appendChild(el('b', name ? name.textContent : '')); s.appendChild(el('span', badge ? badge.textContent : '')); s.appendChild(el('span', next || 'No next step set'));
    var b = el('button', min ? 'Show details' : 'Fold details', BTN); b.type = 'button'; b.onclick = function (e) { e.stopPropagation(); wr(KR, rd(KR, 0) ? 0 : 1); b.textContent = rd(KR, 0) ? 'Show details' : 'Fold details'; record(); }; s.appendChild(b); g.parentNode.insertBefore(s, g);
  }
  // ---- collection and wishlist progress
  var KINDS = { ast: 'Asteroids', liv: 'Rockets', mlt: 'Moonlets', gate: 'Portals', thm: 'Themes', ttl: 'Titles', abl: 'Abilities', gun: 'Guns' };
  api.progress = function () { var H = W.hubR312, own = H.shop().own, m = {}; H.items.forEach(function (i) { if (!KINDS[i.s]) return; var r = m[i.s] = m[i.s] || [0, 0]; r[1]++; if (own[i.id]) r[0]++; }); return Object.keys(m).map(function (k) { return { k: KINDS[k], own: m[k][0], all: m[k][1] }; }); };
  api.wishes = function () { var H = W.hubR312, s = H.shop(), w = s.wish || s.w || {}, ids = Array.isArray(w) ? w : Object.keys(w).filter(function (k) { return w[k]; }), bal = H.balance(); return ids.map(function (id) { var i = H.byId[id]; return i && !s.own[id] ? { n: i.n, p: i.p || 0, pc: i.p ? Math.min(100, Math.floor(bal / i.p * 100)) : 0 } : null; }).filter(Boolean); };
  function shopBlock() {
    var root = D.getElementById('r312Shop'); if (!root) return; var t = root.querySelector('.r312-tb.on'), g = root.querySelector('.r312-g'), tab = t ? t.textContent : ''; var old = root.querySelector('#r429Box');
    if (old && old.getAttribute('data-tab') === tab) return; if (old) old.remove(); if (!g || (tab !== 'Collection' && tab !== 'Wishlist')) return;
    var box = el('div', null, 'grid-column:1/-1;padding:12px;display:flex;flex-direction:column;gap:6px'); box.id = 'r429Box'; box.className = 'r404-pin r118-box'; box.setAttribute('data-tab', tab);
    var rows = tab === 'Collection' ? api.progress().map(function (r) { return [r.k + ' ' + r.own + ' of ' + r.all, r.all ? r.own / r.all * 100 : 0]; }) : api.wishes().map(function (w) { return [w.n + (w.p ? ' · ' + w.pc + ' % of ' + w.p + ' points' : ' · crate only'), w.pc]; });
    box.appendChild(el('b', tab === 'Collection' ? 'Collection progress' : 'Wishlist progress'));
    rows.forEach(function (r) { var line = el('div'); line.appendChild(el('span', r[0])); var bar = el('div', null, 'height:4px;border-radius:2px;background:rgba(255,255,255,.1)'); bar.appendChild(el('div', null, 'height:4px;border-radius:2px;background:rgb(var(--t2-rgb,255,170,90));width:' + r[1].toFixed(0) + '%')); line.appendChild(bar); box.appendChild(line); });
    if (rows.length) g.appendChild(box);
  }
  // ---- week card with picture export (Analytics)
  api.week = function () { try { var w = D.getElementById('fDay').contentWindow; return w.__r300.weekCard(w.eval('todayKey()')); } catch (e) { return null; } };
  api.picture = function (c) {
    var cv2 = el('canvas'); cv2.width = 900; cv2.height = 600; var x = cv2.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#fff'; x.font = '700 44px Sora, system-ui, sans-serif'; x.fillText('Week of ' + c.day, 50, 90);
    [['Entries', c.n], ['Points', c.pts], ['Goal hours', c.gh], ['Elite / Legend hours', c.el + ' / ' + c.lg], ['Best day', c.best && c.best.k ? c.best.k + ' · ' + c.best.n : '-']].forEach(function (r, i) { x.font = '400 30px Sora, system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText(r[0], 50, 180 + i * 80); x.fillStyle = '#fff'; x.font = '700 36px Sora, system-ui, sans-serif'; x.fillText(String(r[1]), 460, 180 + i * 80); });
    return cv2;
  };
  api.view = function () {
    var c = api.week(); if (!c) return false; var o = el('div', null, 'position:fixed;inset:0;z-index:2147483300;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px'); o.id = 'r429Card';
    var p = api.picture(c); p.style.cssText = 'max-width:100%;max-height:70vh'; o.appendChild(p);
    var save = el('button', 'Save picture', BTN); save.onclick = function () { var a = el('a'); a.href = p.toDataURL('image/png'); a.download = 'week-' + c.day + '.png'; D.body.appendChild(a); a.click(); a.remove(); }; var x = el('button', 'Close', BTN); x.onclick = function () { o.remove(); }; o.appendChild(save); o.appendChild(x); D.body.appendChild(o); return true;
  };
  function cardBtn() { var v = D.getElementById('analyticsView'); if (!v || !v.offsetParent || v.querySelector('#r429Wk')) return; var b = el('button', 'View week card', BTN + ';margin:10px'); b.id = 'r429Wk'; b.type = 'button'; b.onclick = api.view; v.appendChild(b); }
  // ---- sync card: this device's last change and the last successful sync, side by side
  var sig = '', changed = 0;
  function watch() { var s = ''; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && !/^(hub_|sb-|cloud|r15)/.test(k)) s += k + (localStorage.getItem(k) || '').length + ';'; } if (sig && s !== sig) { changed = Date.now(); wr('hub_r429_changed', changed); } sig = s; }
  function syncLine() {
    var c = D.getElementById('r115Card'); if (!c || !c.offsetParent || !W.hubCloud || !W.hubCloud.check) return; var line = c.querySelector('#r429Sync'); if (line) return; line = el('p', 'Checking…'); line.id = 'r429Sync'; c.appendChild(line);
    function t(n) { return n ? new Date(n).toLocaleString() : 'not yet'; }
    Promise.resolve(W.hubCloud.check()).then(function (r) { line.textContent = 'Last change on this device: ' + t(rd('hub_r429_changed', 0)) + ' · Last successful sync: ' + (r && r.ok ? t(r.lastPull) : 'not signed in or offline'); });
  }
  // ---- section travel switch beside the other moves
  function travelBtn() { var b = D.getElementById('r427Bar'); if (!b || b.querySelector('#r429Tr') || !b.querySelector('button')) return; var k = el('button', 'Travel ' + (api.travelOn() ? 'on' : 'off'), BTN); k.id = 'r429Tr'; k.type = 'button'; k.onclick = function () { api.travelOn(!api.travelOn()); k.textContent = 'Travel ' + (api.travelOn() ? 'on' : 'off'); }; b.appendChild(k); }
  setInterval(function () { [record, shopBlock, cardBtn, syncLine, travelBtn].forEach(function (f) { try { f(); } catch (e) {} }); }, 900);
  setInterval(function () { try { watch(); } catch (e) {} }, 15000);
})();
