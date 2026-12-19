// ===== Round 312 (stage 6c): collection extras. Set unlocks (f5), showcase card (f6) with animation and image export, "View card" buttons (Analytics / Reports / Dashboard), Elite + Legend ladders, moon shelf, replay today, rocket liveries (slot Livery), comet tail by streak, moonlet birth / wave / farewell, idle home (15 s), phone vibration + tilt. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312cx || !U) return;
  function H() { return W.hubR312; } function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fday() { try { return D.getElementById('fDay').contentWindow; } catch (e) { return null; } }
  function r3() { var w = fday(); return w && w.__r300; }
  function days() { try { var w = fday(); return w.days || w.eval('typeof days !== "undefined" ? days : null') || {}; } catch (e) { return {}; } }
  function tkey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // ---------- sets (f5) ----------
  var SETITEMS = [
    { id: 'set_a', s: 'ast', n: 'Collector rock', r: 'r', earn: 'set1', txt: 'Own every starter asteroid look', c: [255, 214, 120], lore: 'Set bonus: the whole starter shelf, polished.' },
    { id: 'set_b', s: 'ast', n: 'Curator rock', r: 'e', earn: 'set2', txt: 'Own every starter look and every starter title', c: [255, 150, 200], lore: 'Set bonus: nothing left on the shelf.' },
    { id: 'set_c', s: 'ast', n: 'Archivist rock', r: 'l', earn: 'set3', txt: 'Own 12 items of any kind', c: [190, 160, 255], rb: 1, lore: 'Set bonus: a rock that cycles through every colour.' }
  ];
  var LIV = [
    { id: 'lv_ruby', s: 'liv', n: 'Ruby livery', r: 'c', p: 250, c: [255, 90, 110], lore: 'Rocket trails and wingmen in ruby.' },
    { id: 'lv_sea', s: 'liv', n: 'Sea livery', r: 'r', p: 700, c: [90, 200, 255], lore: 'Rocket trails and wingmen in sea blue.' },
    { id: 'lv_moss', s: 'liv', n: 'Moss livery', r: 'r', p: 800, c: [130, 235, 150], lore: 'Rocket trails and wingmen in green.' },
    { id: 'lv_gold', s: 'liv', n: 'Gold livery', r: 'e', p: 2400, c: [255, 205, 90], lore: 'Rocket trails and wingmen in gold.' },
    { id: 'lv_violet', s: 'liv', n: 'Violet livery', r: 'l', p: 6000, c: [185, 130, 255], lore: 'Rocket trails and wingmen in violet.' }
  ];
  function reg() { if (H()) H().addItems(SETITEMS.concat(LIV)); else setTimeout(reg, 300); } reg();
  function setDone(k) {
    var s = H().shop(), own = s.own, lvl = U.lv('f5'), n = +k.slice(3); if (lvl < n) return false;
    var start = H().items.filter(function (i) { return !i.crate && !i.earn && i.p && !/^(set_|lv_|th_)/.test(i.id); });
    if (n === 1) return start.filter(function (i) { return i.s === 'ast'; }).every(function (i) { return own[i.id]; });
    if (n === 2) return start.every(function (i) { return own[i.id]; });
    return Object.keys(own).length >= 12;
  }
  // ---------- showcase card (f6) ----------
  var RC = { c: '150,160,175', r: '90,170,255', e: '190,120,255', l: '255,190,70', m: '255,110,200' };
  function stat() {
    var h = H(), s = h.shop(), items = Object.keys(s.own).map(function (k) { return h.byId[k]; }).filter(Boolean), order = { m: 0, l: 1, e: 2, r: 3, c: 4 }; items.sort(function (a, b) { return order[a.r] - order[b.r]; });
    var td = h.tierData(), top = 0; Object.keys(td.max).forEach(function (k) { if (td.max[k] > top) top = td.max[k]; });
    var tl = h.title && h.title(); return { pts: h.points(), own: items.length, all: h.items.length, top: top, tn: h.tierNames[top] || '—', title: tl || '', best: items.slice(0, 4), skills: h.skillTotal() };
  }
  function cardHtml(anim) {
    var t = stat(); return '<div class="r312-cd' + (anim ? ' an' : '') + '"><h4>' + (t.title ? esc(t.title) : 'My shelf') + '</h4><div class="r312-cn"><div><b>' + t.pts + '</b>points</div><div><b>T' + t.top + '</b>' + esc(t.tn) + '</div><div><b>' + t.own + '/' + t.all + '</b>items</div><div><b>' + t.skills + '</b>skill points</div></div><div class="r312-cr">' + t.best.map(function (i) { return '<span style="--rc:' + RC[i.r] + '">' + esc(i.n) + '</span>'; }).join('') + '</div></div>';
  }
  function cardPng() {
    var t = stat(), c = D.createElement('canvas'); c.width = 840; c.height = 440; var x = c.getContext('2d'); x.fillStyle = '#050505'; x.fillRect(0, 0, 840, 440); var rgb = U.col(); x.strokeStyle = 'rgba(' + rgb + ',.6)'; x.lineWidth = 3; x.strokeRect(14, 14, 812, 412);
    x.fillStyle = 'rgba(' + rgb + ',.95)'; x.font = '600 34px system-ui,Segoe UI,sans-serif'; x.fillText(t.title || 'My shelf', 44, 80);
    x.font = '600 56px system-ui,sans-serif'; x.fillStyle = '#fff'; [[t.pts, 'points'], ['T' + t.top, t.tn], [t.own + '/' + t.all, 'items'], [t.skills, 'skill points']].forEach(function (a, i) { x.font = '600 52px system-ui,sans-serif'; x.fillStyle = '#fff'; x.fillText(String(a[0]), 44 + i * 200, 190); x.font = '18px system-ui,sans-serif'; x.fillStyle = 'rgba(' + rgb + ',.9)'; x.fillText(a[1], 44 + i * 200, 222); });
    t.best.forEach(function (it, i) { var px = 44 + i * 190; x.fillStyle = 'rgba(' + RC[it.r] + ',.25)'; x.fillRect(px, 290, 176, 58); x.strokeStyle = 'rgba(' + RC[it.r] + ',.9)'; x.lineWidth = 2; x.strokeRect(px, 290, 176, 58); x.fillStyle = '#fff'; x.font = '18px system-ui,sans-serif'; x.fillText(it.n.slice(0, 18), px + 12, 326); });
    return c;
  }
  function saveCard() { try { var c = cardPng(); c.toBlob(function (b) { var a = D.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'abi-shelf-card.png'; D.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 800); }, 'image/png'); return true; } catch (e) { return false; } }
  function openCard() { var o = D.getElementById('r312Card'); if (o) o.remove(); o = D.createElement('div'); o.id = 'r312Card'; var l = U.lv('f6'); o.innerHTML = cardHtml(l >= 2) + ''; o.addEventListener('click', function (e) { if (e.target === o) o.remove(); }); if (l >= 3) { var b = D.createElement('button'); b.className = 'r312-vc'; b.textContent = 'Save image'; b.style.cssText += ';position:absolute;right:24px;bottom:24px'; b.addEventListener('click', function (e) { e.stopPropagation(); saveCard(); }); o.appendChild(b); } D.body.appendChild(o); D.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { o.remove(); D.removeEventListener('keydown', esc2); } }); return true; }
  function viewBtns() { if (!U.lv('f6')) return; ['analyticsView', 'reportsView', 'dashView'].forEach(function (id) { var v = D.getElementById(id); if (!v || !v.offsetParent || v.querySelector('.r312-vc')) return; var b = D.createElement('button'); b.className = 'r312-vc'; b.textContent = 'View card'; b.addEventListener('click', openCard); v.insertBefore(b, v.firstChild); }); }
  setInterval(viewBtns, 2000);
  // ---------- ladders, shelf, replay (Tiers tab) ----------
  var LAD = [1, 3, 7, 15, 30], RN = ['I', 'II', 'III', 'IV', 'V'];
  function ladder(name, f, rc) { var ks = Object.keys(days()), r = r3(), n = 0; try { ks.forEach(function (k) { if (/^\d{4}-\d{2}-\d{2}$/.test(k)) n += (r.dayInfo(k)[f] | 0); }); } catch (e) {} var st = 0; LAD.forEach(function (v, i) { if (n >= v) st = i + 1; }); return '<div class="r312-l" style="padding:10px 0 4px">' + name + ' ladder: ' + n + ' hour' + (n === 1 ? '' : 's') + ' so far</div><div class="r312-ld">' + LAD.map(function (v, i) { return '<span style="--rc:' + (i < st ? rc : '90,90,100') + '">' + name + ' ' + RN[i] + ' · ' + v + '</span>'; }).join('') + '</div>'; }
  function shelf() { var r = r3(), now = new Date(), o = ''; for (var i = 20; i >= 0; i--) { var d = new Date(now); d.setDate(now.getDate() - i); var k = tkey(d), g = 0; try { g = Math.min(8, r.dayInfo(k).goal | 0); } catch (e) {} o += '<i title="' + k + '" style="--l:' + (g / 8).toFixed(2) + '">' + (g || '') + '</i>'; } return '<div class="r312-l" style="padding:10px 0 4px">Moon shelf: goal hours per day, last 21 days</div><div class="r312-mm">' + o + '</div>'; }
  function tiersX() { return '<div class="r312-xb col">' + ladder('Elite', 'el', '120,200,255') + ladder('Legend', 'lg', '255,190,70') + shelf() + '<div><button class="r312-b" data-a="x_replay">Replay today\'s rockets</button> <button class="r312-b" data-a="x_card">View card</button></div></div>'; }
  function replay() { var r = r3(), n = 0; try { n = r.dayInfo(tkey()).n | 0; } catch (e) {} n = Math.max(1, Math.min(10, n)); var rk = W.hubR312rk; for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { try { rk.launched({}); setTimeout(function () { rk.landed(); }, 2000); } catch (e) {} }, i * 2600); })(i); return n; }
  // ---------- wrap shop extension points ----------
  function wrapX() { var x = W.hubR312x; if (!x || x.__cx) return; x.__cx = 1; var m0 = x.mine, a0 = x.act;
    x.mine = function () { var h = m0(), l = U.lv('f6'); if (l) h += '<div class="r312-xb col"><b>Showcase card</b><div class="r312-sc">' + cardHtml(l >= 2) + '</div><div><button class="r312-b" data-a="x_card">View card</button>' + (l >= 3 ? ' <button class="r312-b" data-a="x_cardsave">Save image</button>' : '') + '</div></div>'; var f5 = U.lv('f5'); if (f5) h += '<div class="r312-xb col"><b>Sets</b><div class="r312-sh">' + SETITEMS.slice(0, f5).map(function (i) { return '<span class="r312-sp">' + esc(i.n) + ': ' + (setDone(i.earn) ? 'ready to claim in Looks' : esc(i.txt)) + '</span>'; }).join('') + '</div></div>'; return h; };
    x.tiers = tiersX; x.setDone = setDone;
    x.act = function (a, i) { if (a === 'x_replay') return replay(); if (a === 'x_card') return openCard(); if (a === 'x_cardsave') return saveCard(); return a0(a, i); }; }
  setInterval(wrapX, 400); wrapX();
  // ---------- comet tail by streak (D18) ----------
  function streak() { var r = r3(), now = new Date(), n = 0; try { for (var i = 0; i < 60; i++) { var d = new Date(now); d.setDate(now.getDate() - i); var off = false; try { off = !!(W.hubOff && W.hubOff.isOff(d)); } catch (e) { off = d.getDay() === 5; } var k = tkey(d), c = r.dayInfo(k).n | 0; if (c > 0) n++; else if (!off && i > 0) break; } } catch (e) {} return n; }
  var tail = [], tcv = null, tcx = null, stk = 0, stkAt = 0;
  U.add(function () {
    var a = U.ast(); if (!a || a.mode !== 'fly') { if (tail.length && tcx) { tail = []; tcx.clearRect(0, 0, innerWidth, innerHeight); } return true; }
    if (performance.now() - stkAt > 20000) { stkAt = performance.now(); stk = streak(); } if (stk < 2) return true;
    if (!tcv) { tcv = U.canvas('r312Ct', 6); tcx = tcv.getContext('2d'); } tail.push(a.x, a.y); var L = Math.min(60, 8 + stk * 2) * 2; if (tail.length > L) tail.splice(0, tail.length - L);
    tcx.clearRect(0, 0, innerWidth, innerHeight); var gold = stk >= 7, rgb = gold ? '255,210,100' : U.col(); tcx.lineCap = 'round'; for (var k = 2; k < tail.length; k += 2) { tcx.strokeStyle = 'rgba(' + rgb + ',' + (k / tail.length * .5) + ')'; tcx.lineWidth = 2 + k / tail.length * 5; tcx.beginPath(); tcx.moveTo(tail[k - 2], tail[k - 1]); tcx.lineTo(tail[k], tail[k + 1]); tcx.stroke(); } return true;
  });
  // ---------- moonlet birth / wave / farewell (D16) ----------
  var nPrev = -1, lastPos = null, waveAt = performance.now();
  U.add(function (dt, now) {
    var ms = U.mls(), n = ms.length;
    if (nPrev >= 0 && n > nPrev) { var m = ms[n - 1]; try { W.hubR269a.ringMl(m); W.hubR312mt && W.hubR312mt.fx(m.x, m.y, 12, false); } catch (e) {} }
    if (nPrev > n && lastPos) { try { W.hubR312mt && W.hubR312mt.fx(lastPos.x, lastPos.y, 16, false); } catch (e) {} }
    if (n) { var q = ms[n - 1]; if (isFinite(q.x)) lastPos = { x: q.x, y: q.y }; } nPrev = n;
    if (now - waveAt > 25000 && n) { waveAt = now; ms.forEach(function (m, i) { setTimeout(function () { try { W.hubR269a.ringMl(m); } catch (e) {} }, i * 220); }); } return true;
  });
  // ---------- idle home (D8) + vibration / tilt (D23) ----------
  var lastIn = performance.now(); ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(function (e) { D.addEventListener(e, function () { lastIn = performance.now(); }, true); });
  setInterval(function () { var a = U.ast(); if (a && a.mode === 'fly' && performance.now() - lastIn > 15000) { try { W.hubR269a.home(); } catch (e) {} } }, 2000);
  var tilt = 0, tiltOn = false;
  function tiltInit() { if (tiltOn || !(W.matchMedia && W.matchMedia('(pointer:coarse)').matches)) return; tiltOn = true; function go() { W.addEventListener('deviceorientation', function (e) { tilt = e.gamma || 0; }); } try { if (W.DeviceOrientationEvent && W.DeviceOrientationEvent.requestPermission) W.DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') go(); }).catch(function () {}); else go(); } catch (e) {} }
  D.addEventListener('pointerdown', function () { tiltInit(); }, { once: true, capture: true });
  U.add(function (dt) { var a = U.ast(); if (a && a.mode === 'fly' && Math.abs(tilt) > 6) a.vx += tilt * 9 * dt; return true; });
  function vib() { try { var t = W.hubR269a.tier() | 0; navigator.vibrate && navigator.vibrate(t >= 6 ? [30, 30, 50] : t >= 3 ? [24, 20] : 14); } catch (e) {} }
  function hookEv() { var ab = W.hubR312ab; if (!ab || ab.__cx) return; ab.__cx = 1; var e0 = ab.ev; ab.ev = function (k, x, y) { e0.apply(this, arguments); try { if (k === 'hit') vib(); if (k === 'launch') { var r = r3(); if (r && (r.dayInfo(tkey()).el | 0) > 0 && W.hubR312mt) W.hubR312mt.fx(x || innerWidth / 2, y || innerHeight / 3, 20, true); } } catch (e) {} }; }
  setInterval(hookEv, 800); hookEv();
  W.hubR312cx = { setDone: setDone, cardHtml: cardHtml, openCard: openCard, saveCard: saveCard, cardPng: cardPng, replay: replay, streak: streak, ladder: ladder, shelf: shelf };
})();
