// ===== Round 410: Supernova (m7), Observatory (f9), Museum (f10), Rarity market (e13). State in the shop record; prices move through hubR410.factor, read by priceOf in script-116. =====
(function () {
  var W = window, D = document; if (W.hubR410) return; var api = W.hubR410 = { off: false, now: function () { return new Date(); } };
  function lv(id) { try { return api.off ? 0 : W.hubR312tree.lv(id); } catch (e) { return 0; } }
  function H() { return W.hubR312; }
  function shop() { return H().shop(); }
  function put(k, v) { var s = shop(); s[k] = v; H().shopSave(s); }
  function day() { var d = api.now(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function hsh(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // Rarity market: same price on every device (seeded by day and item)
  function f(id, d) { return (80 + hsh(d + id) % 41) / 100; }
  api.factor = function (i) { return lv('e13') ? f(i.id, day()) : 1; };
  api.history = function (id) { var out = [], n = api.now().getTime(); for (var k = 13; k >= 0; k--) { var d = new Date(n - k * 864e5); out.push(Math.round(100 * f(id, d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2)))); } return out; };
  api.sell = function (id) {
    var s = shop(), o = s.own[id]; if (lv('e13') < 3 || !o || !(o.p > 0)) return false; var back = Math.floor(o.p / 2); delete s.own[id]; Object.keys(s.eq).forEach(function (k) { if (s.eq[k] === id) delete s.eq[k]; }); s.x = (s.x || 0) + (o.p - back); H().shopSave(s); return back;
  };
  // Supernova
  function entries() { try { return D.getElementById('fDay').contentWindow.__r300.dayInfo(day()).n | 0; } catch (e) { return 0; } }
  api.charge = function () { var s = shop().sn || {}, used = s.d === day() ? s.u | 0 : 0, need = [0, 20, 15, 10][lv('m7')]; return { have: Math.max(0, Math.min(need, entries() - used)), need: need }; };
  api.release = function () { var c = api.charge(), s = shop().sn || {}; if (!c.need || c.have < c.need) return false; put('sn', { d: day(), u: (s.d === day() ? s.u | 0 : 0) + c.need }); burst(lv('m7')); return true; };
  function burst(l) {
    var cv = D.createElement('canvas'); cv.id = 'r410Nova'; cv.width = W.innerWidth; cv.height = W.innerHeight; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000'; D.body.appendChild(cv);
    var x = cv.getContext('2d'), t0 = performance.now(), cx = cv.width / 2, cy = cv.height / 3, n = 6 + 2 * l, R = Math.min(cv.width, cv.height) * (0.25 + 0.08 * l);
    (function step() {
      var u = (performance.now() - t0) / 2200; if (u >= 1) { cv.remove(); return; } x.clearRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'lighter';
      for (var i = 0; i < n; i++) { var a = i / n * 6.2832, line = (i - (n - 1) / 2) * R * 2 / n, p = Math.min(1, u / 0.45), out = Math.max(0, (u - 0.5) / 0.5);
        var px = cx + Math.cos(a) * R * (1 - p) + line * p + Math.cos(a) * out * R * 2.4, py = cy + Math.sin(a) * R * (1 - p) + Math.sin(a) * out * R * 2.4;
        x.fillStyle = 'rgba(255,225,190,' + (0.9 * (1 - out)).toFixed(3) + ')'; x.beginPath(); x.arc(px, py, 5 + 2 * l * (1 - out), 0, 6.2832); x.fill(); }
      if (u > 0.45 && u < 0.85) { var k = (u - 0.45) / 0.4, g = x.createRadialGradient(cx, cy, 0, cx, cy, R * (0.6 + 2 * k)); g.addColorStop(0, 'rgba(255,240,210,' + (0.6 * (1 - k)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,160,90,0)'); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); }
      requestAnimationFrame(step);
    })();
  }
  // Observatory and Museum pictures
  function rgb(i) { return i.c && i.c.length === 3 && typeof i.c[0] === 'number' ? i.c.join(',') : ['190,190,200', '110,160,255', '200,120,255', '255,200,80', '255,100,120'][Math.max(0, 'crelm'.indexOf(i.r))]; }
  function worn() { var s = shop(); return Object.keys(s.eq).map(function (k) { return H().byId[s.eq[k]]; }).filter(Boolean); }
  function rare(f2) { var own = shop().own; return Object.keys(own).map(function (k) { return H().byId[k]; }).filter(function (i) { return i && (!f2 || f2(i, own[i.id])); }).sort(function (a, b) { return 'mlerc'.indexOf(a.r) - 'mlerc'.indexOf(b.r); }).slice(0, 8); }
  function dot(x, i, px, py, r) { var c = rgb(i), g = x.createRadialGradient(px, py, 0, px, py, r * 2); g.addColorStop(0, 'rgba(' + c + ',1)'); g.addColorStop(0.45, 'rgba(' + c + ',0.8)'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r * 2, 0, 6.2832); x.fill(); }
  api.drawSky = function (cv, t) {
    var x = cv.getContext('2d'), w = cv.width, h = cv.height, l = lv('f9'), list = worn(); x.clearRect(0, 0, w, h); dot(x, { c: [225, 225, 235] }, w / 2, h / 2, 22);
    list.forEach(function (i, k) { var R = 55 + k * 18, a = k * 2.4 + t / (2600 + k * 500), px = w / 2 + Math.cos(a) * R * 1.5, py = h / 2 + Math.sin(a) * R * 0.55;
      if (l >= 3) for (var j = 8; j > 0; j--) { x.fillStyle = 'rgba(' + rgb(i) + ',' + (0.05 * (9 - j)).toFixed(2) + ')'; x.beginPath(); x.arc(w / 2 + Math.cos(a - j * 0.07) * R * 1.5, h / 2 + Math.sin(a - j * 0.07) * R * 0.55, 2, 0, 6.2832); x.fill(); }
      dot(x, i, px, py, 5); if (l >= 2) { x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '10px system-ui'; x.textAlign = 'center'; x.fillText(i.n, px, py - 12); } });
  };
  api.picture = function (ids, title) {
    var cv = D.createElement('canvas'); cv.width = 640; cv.height = 400; var x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 640, 400); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '600 20px system-ui'; x.fillText(title, 320, 40);
    ids.map(function (id) { return H().byId[id]; }).filter(Boolean).slice(0, 8).forEach(function (i, k) { var px = 100 + (k % 4) * 147, py = 130 + Math.floor(k / 4) * 150; dot(x, i, px, py, 22); x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '13px system-ui'; x.fillText(i.n, px, py + 62); });
    return cv;
  };
  api.exhibit = function () { var ids = worn().map(function (i) { return i.id; }); rare().forEach(function (i) { if (ids.length < 8 && ids.indexOf(i.id) < 0) ids.push(i.id); }); return ids.slice(0, 8); };
  api.yearIds = function () { var y = api.now().getFullYear(); return rare(function (i, o) { return o.t && new Date(o.t).getFullYear() === y; }).map(function (i) { return i.id; }); };
  api.save = function () { var ids = api.exhibit(); if (lv('f10') < 2 || !ids.length) return false; var m = shop().mu || []; m.unshift({ d: day(), ids: ids }); put('mu', m.slice(0, 6)); return true; };
  function el(t, cls, txt) { var e = D.createElement(t); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function row(box, txt, btns) { var r = el('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0'; var s = el('span', '', txt); s.style.cssText = 'flex:1;min-width:140px'; r.appendChild(s); (btns || []).forEach(function (b) { r.appendChild(b); }); box.appendChild(r); }
  function btn(t, fn, dis) { var b = el('button', 'r404-pb r312-b', t); b.type = 'button'; b.disabled = !!dis; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); decorate(true); }); return b; }
  function show(box, cv) { cv.style.cssText = 'display:block;width:100%;max-width:640px;height:auto;margin:6px 0'; box.appendChild(cv); }
  function download(cv) { var a = el('a'); a.href = cv.toDataURL('image/png'); a.download = 'museum-' + day() + '.png'; D.body.appendChild(a); a.click(); a.remove(); }
  function build(tab) {
    var box = el('div', 'r404-pin r118-box'); box.id = 'r410Box'; box.style.cssText = 'grid-column:1/-1;padding:12px';
    if (tab === 'Sky' && lv('m7')) { var c = api.charge(); box.appendChild(el('b', '', 'Supernova')); row(box, 'Charge ' + c.have + ' / ' + c.need + ' entries', [btn('Release', function () { if (api.release()) H().close(); }, c.have < c.need)]); }
    if (tab === 'Collection' && lv('f9')) { box.appendChild(el('b', '', 'Observatory')); var cv = el('canvas'); cv.id = 'r410Sky'; cv.width = 360; cv.height = 240; show(box, cv); api.drawSky(cv, performance.now()); }
    if (tab === 'Collection' && lv('f10')) {
      box.appendChild(el('b', '', 'Museum')); var pic = api.picture(api.exhibit(), 'My museum'); show(box, pic);
      if (lv('f10') >= 2) { row(box, 'Pictures', [btn('Save', function () { api.save(); }), btn('Download', function () { download(pic); })]); (shop().mu || []).forEach(function (m) { show(box, api.picture(m.ids, 'Saved ' + m.d)); }); }
      if (lv('f10') >= 3) show(box, api.picture(api.yearIds(), 'This year, ' + api.now().getFullYear()));
    }
    var e = lv('e13');
    if (e && (tab === 'Wishlist' || tab === 'Daily')) {
      var s = shop(), ids = s.wish.filter(function (id) { var i = H().byId[id]; return i && i.p && !s.own[id]; });
      if (tab === 'Wishlist') { box.appendChild(el('b', '', 'Rarity market')); ids.forEach(function (id) { var h = api.history(id); row(box, H().byId[id].n + ' · today ' + h[13] + ' % · 14 days ' + Math.min.apply(null, h) + '–' + Math.max.apply(null, h) + ' %'); }); }
      if (e >= 2) ids.filter(function (id) { return f(id, day()) <= 0.88; }).forEach(function (id) { if (!box.firstChild) box.appendChild(el('b', '', 'Rarity market')); row(box, 'Cheap today: ' + H().byId[id].n + ' (' + Math.round(100 * f(id, day())) + ' %)'); });
    }
    if (e >= 3 && tab === 'Collection') { var own = shop().own, paid = Object.keys(own).filter(function (k) { return own[k].p > 0 && H().byId[k]; }); if (paid.length) { var det = el('details'); det.appendChild(el('summary', '', 'Sell back (half price)')); paid.forEach(function (k) { row(det, H().byId[k].n, [btn('Sell for ' + Math.floor(own[k].p / 2), function () { api.sell(k); })]); }); box.appendChild(det); } }
    return box.firstChild ? box : null;
  }
  function decorate(force) {
    var root = D.getElementById('r312Shop'); if (!root) return; var on = root.querySelector('.r312-tb.on'), g = root.querySelector('.r312-g'), old = root.querySelector('#r410Box');
    var tab = on ? on.textContent : ''; if (old && !force && old.getAttribute('data-tab') === tab) return; if (old) old.remove();
    var box = g && build(tab); if (box) { box.setAttribute('data-tab', tab); g.appendChild(box); }
  }
  api.decorate = decorate;
  var tm = 0;
  setInterval(function () { var cv = D.getElementById('r410Sky'); if (cv && cv.getClientRects().length && !W.__r348lean) api.drawSky(cv, performance.now()); }, 90);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r410) { r.__r410 = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true }); decorate(); } } catch (e) {} }, 800);
})();
