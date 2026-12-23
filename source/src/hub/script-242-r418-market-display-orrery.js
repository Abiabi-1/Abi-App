// ===== Round 418: Market day (e14, adds to the weekly-deal index read by script-116), Display room (f13), Grand orrery (f14). =====
(function () {
  var W = window, D = document; if (W.hubR418) return; var api = W.hubR418 = { off: false, now: function () { return Date.now(); } };
  function lv(id) { try { return api.off ? 0 : W.hubR312tree.lv(id); } catch (e) { return 0; } }
  function H() { return W.hubR312; }
  function shop() { return H().shop(); }
  var PR = { c: 500, r: 1500, e: 4000, l: 10000, m: 20000 };
  function wk() { return Math.floor(api.now() / 6048e5); }   // same week number as weekDeal()
  api.swaps = function () { var m = shop().md || {}; return m.wk === wk() ? m.n | 0 : 0; };
  api.swap = function () { var l = lv('e14'); if (!l || api.swaps() >= (l >= 2 ? 2 : 1)) return false; var s = shop(); s.md = { wk: wk(), n: api.swaps() + 1 }; H().shopSave(s); return true; };
  api.crateItem = function () { if (lv('e14') < 3) return null; var own = shop().own, list = H().items.filter(function (i) { return i.crate && !own[i.id]; }); return list.length ? list[wk() % list.length] : null; };
  api.buyCrate = function () { var i = api.crateItem(), s = shop(); if (!i || s.cw === wk() || !H().spend(PR[i.r])) return false; s = shop(); s.cw = wk(); H().shopSave(s); H().grant(i.id); return true; };
  function rgb(i) { return i.c && i.c.length === 3 && typeof i.c[0] === 'number' ? i.c.join(',') : ['190,190,200', '110,160,255', '200,120,255', '255,200,80', '255,100,120'][Math.max(0, 'crelm'.indexOf(i.r))]; }
  function orb(x, c, px, py, r) { var g = x.createRadialGradient(px, py, 0, px, py, r * 2); g.addColorStop(0, 'rgba(' + c + ',1)'); g.addColorStop(0.45, 'rgba(' + c + ',0.8)'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r * 2, 0, 6.2832); x.fill(); }
  // Display room
  api.trophies = function () { var own = shop().own; return Object.keys(own).map(function (k) { return H().byId[k]; }).filter(Boolean).sort(function (a, b) { return 'mlerc'.indexOf(a.r) - 'mlerc'.indexOf(b.r); }).slice(0, [0, 3, 6, 9][lv('f13')]); };
  var room = null;
  api.closeRoom = function () { if (room) { room.remove(); room = null; D.removeEventListener('keydown', esc, true); } };
  function esc(e) { if (e.key === 'Escape') { e.stopPropagation(); api.closeRoom(); } }
  api.openRoom = function () {
    if (!lv('f13')) return false; api.closeRoom(); var list = api.trophies();
    room = D.createElement('div'); room.id = 'r418Room'; room.setAttribute('role', 'dialog'); room.setAttribute('aria-label', 'Display room'); room.style.cssText = 'position:fixed;inset:0;z-index:2147483200;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;overflow:auto;padding:24px';
    var g = D.createElement('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;width:100%;max-width:520px';
    list.forEach(function (i) { var f = D.createElement('figure'); f.style.cssText = 'margin:0;text-align:center'; var d = D.createElement('div'); d.style.cssText = 'width:56px;height:56px;margin:0 auto 6px;border-radius:50%;background:radial-gradient(circle,rgb(' + rgb(i) + '),rgba(' + rgb(i) + ',.15) 70%);box-shadow:0 0 22px rgba(' + rgb(i) + ',.7)'; var pd = D.createElement('div'); pd.style.cssText = 'height:6px;width:70%;margin:0 auto 6px;border-radius:50%;background:rgba(255,255,255,.18)'; var c = D.createElement('figcaption'); c.textContent = i.n; c.style.cssText = 'font:600 12px Sora,system-ui,sans-serif;overflow-wrap:anywhere'; f.appendChild(d); f.appendChild(pd); f.appendChild(c); g.appendChild(f); });
    if (!list.length) g.textContent = 'No items yet.';
    var b = D.createElement('button'); b.type = 'button'; b.className = 'r404-pb r312-b'; b.textContent = 'Close'; b.addEventListener('click', api.closeRoom); room.appendChild(g); room.appendChild(b); D.body.appendChild(room); D.addEventListener('keydown', esc, true);
    try { if (!W.__r348lean) room.animate([{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: 450, easing: 'ease-out' }); } catch (e) {}
    b.focus(); return true;
  };
  // Grand orrery
  api.draw = function (cv, t) {
    var x = cv.getContext('2d'), w = cv.width, h = cv.height, l = lv('f14'), s = shop(); x.clearRect(0, 0, w, h); orb(x, '225,225,235', w / 2, h / 2, 18);
    var list = Object.keys(s.eq).map(function (k) { return H().byId[s.eq[k]]; }).filter(Boolean);
    list.forEach(function (i, k) { var R = 44 + k * 15, a = k * 2.1 + t / (3000 + k * 600);
      x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; x.beginPath(); x.arc(w / 2, h / 2, R, 0, 6.2832); x.stroke();
      if (l >= 2) for (var j = 0; j < 12; j++) { var q = j / 12 * 6.2832 - a; x.beginPath(); x.moveTo(w / 2 + Math.cos(q) * (R - 3), h / 2 + Math.sin(q) * (R - 3)); x.lineTo(w / 2 + Math.cos(q) * (R + 3), h / 2 + Math.sin(q) * (R + 3)); x.stroke(); }
      orb(x, rgb(i), w / 2 + Math.cos(a) * R, h / 2 + Math.sin(a) * R, 5); });
    if (l >= 3) (s.xp || []).forEach(function (q, k) { var a = -t / 1500 + k * 3.14, px = w / 2 + Math.cos(a) * (w / 2 - 14), py = h / 2 + Math.sin(a) * (h / 2 - 14); x.fillStyle = q.risky ? 'rgb(255,110,110)' : 'rgb(150,200,255)'; x.beginPath(); x.moveTo(px + 7, py); x.lineTo(px - 5, py + 4); x.lineTo(px - 5, py - 4); x.fill(); });
  };
  function el(t, cls, txt) { var e = D.createElement(t); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function row(box, txt, btns) { var r = el('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0'; var s = el('span', '', txt); s.style.cssText = 'flex:1;min-width:140px'; r.appendChild(s); (btns || []).forEach(function (b) { r.appendChild(b); }); box.appendChild(r); }
  function btn(t, fn, dis) { var b = el('button', 'r404-pb r312-b', t); b.type = 'button'; b.disabled = !!dis; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); decorate(true); }); return b; }
  function build(tab) {
    var box = el('div', 'r404-pin r118-box'); box.id = 'r418Box'; box.style.cssText = 'grid-column:1/-1;padding:12px';
    if (tab === 'Daily' && lv('e14')) {
      var max = lv('e14') >= 2 ? 2 : 1, d = H().weekDeal(); box.appendChild(el('b', '', 'Market day'));
      row(box, 'Weekly deal: ' + (d ? H().byId[d.id].n + ' · ' + d.p + ' pts' : 'none') + ' · swaps used ' + api.swaps() + ' / ' + max, [btn('Swap deal', function () { api.swap(); }, api.swaps() >= max)]);
      var c = api.crateItem(); if (c) { var done = shop().cw === wk(); row(box, 'Crate item of the week: ' + c.n + ' · ' + PR[c.r] + ' pts', [btn(done ? 'Bought this week' : 'Buy', function () { api.buyCrate(); }, done || H().balance() < PR[c.r])]); }
    }
    if (tab === 'Collection' && lv('f13')) { box.appendChild(el('b', '', 'Display room')); row(box, 'Your trophies behind a portal', [btn('Open portal', function () { api.openRoom(); })]); }
    if (tab === 'Collection' && lv('f14')) { box.appendChild(el('b', '', 'Grand orrery')); var cv = el('canvas'); cv.id = 'r418Orr'; cv.width = 320; cv.height = 320; cv.style.cssText = 'display:block;width:100%;max-width:320px;height:auto;margin:6px 0'; box.appendChild(cv); api.draw(cv, performance.now()); }
    return box.firstChild ? box : null;
  }
  function decorate(force) {
    var root = D.getElementById('r312Shop'); if (!root) return; var on = root.querySelector('.r312-tb.on'), g = root.querySelector('.r312-g'), old = root.querySelector('#r418Box');
    var tab = on ? on.textContent : ''; if (old && !force && old.getAttribute('data-tab') === tab) return; if (old) old.remove();
    var box = g && build(tab); if (box) { box.setAttribute('data-tab', tab); g.appendChild(box); }
  }
  var tm = 0;
  setInterval(function () { var cv = D.getElementById('r418Orr'); if (cv && cv.getClientRects().length && !W.__r348lean) api.draw(cv, performance.now()); }, 90);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r418) { r.__r418 = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true }); decorate(); } } catch (e) {} }, 800);
})();
