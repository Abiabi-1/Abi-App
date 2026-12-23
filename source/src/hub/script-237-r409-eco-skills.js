// ===== Round 409: Wish pledge (e9), Contract (e11), Mining (e12), Album (f7), Collection quests (f8). State lives in the shop record so it syncs with it; points move only through hubR312.spend. =====
(function () {
  var W = window, D = document; if (W.hubR409) return; var api = W.hubR409 = { off: false, now: function () { return new Date(); } };
  function lv(id) { try { return api.off ? 0 : W.hubR312tree.lv(id); } catch (e) { return 0; } }
  function H() { return W.hubR312; }
  function shop() { return H().shop(); }
  function put(k, v) { var s = shop(); s[k] = v; H().shopSave(s); }
  function day() { var d = api.now(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tickets() { try { return D.getElementById('fDay').contentWindow.__r300.dayInfo(day()).tk | 0; } catch (e) { return 0; } }
  // Wish pledge
  api.pledgePrice = function (i) { return Math.max(1, Math.round(i.p * (lv('e9') >= 2 ? 0.5 : 0.6))); };
  api.pledge = function (id) {
    var i = H().byId[id], l = shop().pl || [], s = shop(); if (!lv('e9') || !i || !i.p || s.own[id] || s.wish.indexOf(id) < 0 || l.length >= (lv('e9') >= 3 ? 2 : 1) || l.some(function (p) { return p.id === id; })) return false;
    var n = api.pledgePrice(i); if (!H().spend(n)) return false; l.push({ id: id, n: n, due: api.now().getTime() + 7 * 864e5 }); put('pl', l); return true;
  };
  api.pledgeEnd = function (id) {   // cancel before the date (full refund) or collect after it
    var l = shop().pl || [], p = l.filter(function (x) { return x.id === id; })[0]; if (!p) return false;
    put('pl', l.filter(function (x) { return x !== p; })); var got = api.now().getTime() >= p.due && !shop().own[id]; if (got) H().grant(id); else H().spend(-p.n); return got ? 'item' : 'refund';
  };
  // Contract
  function week() { return Math.floor((api.now().getTime() + 3 * 864e5) / 6048e5); }
  api.contract = function () { return shop().co || {}; };
  api.takeContract = function () {
    var c = api.contract(), used = c.wk === week() ? c.used | 0 : 0; if (!lv('e11') || c.on || used >= (lv('e11') >= 2 ? 3 : 1) || api.now().getHours() >= 17 || tickets() >= 5 || (W.hubOff && W.hubOff.isOff && W.hubOff.isOff(api.now()))) return false;
    if (!H().spend(50)) return false; put('co', { wk: week(), used: used + 1, on: day(), last: c.last }); return true;
  };
  api.resolve = function () {
    var c = api.contract(); if (!c.on) return ''; var today = c.on === day(), inTime = today && api.now().getHours() < 17, res = '';
    if (inTime && tickets() >= 5) { res = 'won'; H().spend(-100); } else if (!inTime) { res = 'lost'; if (lv('e11') >= 3) H().spend(-25); } else return '';
    put('co', { wk: c.wk, used: c.used, last: res }); return res;
  };
  // Mining
  api.mined = function () { var m = shop().mn || {}; return m.d === day() ? m.n | 0 : 0; };
  api.mine = function (tier) {
    var l = lv('e12'); if (!l || tier < 3 - l || api.mined() >= 5 || !W.hubR312crates.addShards) return false;
    put('mn', { d: day(), n: api.mined() + 1 }); W.hubR312crates.addShards(1); return true;
  };
  // Album
  var RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' }, RW = { c: 200, r: 400, e: 800, l: 1500, m: 3000 };
  api.page = function (r) { var own = shop().own, all = H().items.filter(function (i) { return i.r === r && !i.earn && !i.seas; }); return { all: all, have: all.filter(function (i) { return own[i.id]; }).length, got: !!(shop().al || {})[r] }; };
  api.claimPage = function (r) { var p = api.page(r); if (!lv('f7') || !RW[r] || p.got || !p.all.length || p.have < p.all.length) return false; var a = shop().al || {}; a[r] = 1; put('al', a); H().spend(-RW[r]); return true; };
  // Collection quests
  function count(f) { var own = shop().own; return Object.keys(own).filter(function (k) { var i = H().byId[k]; return i && f(i); }).length; }
  var Q = [['q5', 'Own 5 items', 5, 20, function () { return 1; }], ['qa', 'Own 3 asteroid looks', 3, 15, function (i) { return i.s === 'ast'; }], ['qr', 'Own 3 rocket looks', 3, 15, function (i) { return i.s === 'liv'; }], ['qx', 'Own 2 Rare or better', 2, 25, function (i) { return i.r !== 'c'; }], ['q10', 'Own 10 items', 10, 40, function () { return 1; }], ['qt', 'Own 5 titles', 5, 30, function (i) { return i.s === 'ttl'; }], ['ql', 'Own a Legendary or Mythic', 1, 60, function (i) { return i.r === 'l' || i.r === 'm'; }]];
  api.quests = function () { var got = shop().qs || {}; return Q.slice(0, [0, 3, 5, 7][lv('f8')]).map(function (q) { return { id: q[0], t: q[1], need: q[2], p: q[3], have: Math.min(q[2], count(q[4])), got: !!got[q[0]] }; }); };
  api.claimQuest = function (id) { var q = api.quests().filter(function (x) { return x.id === id; })[0]; if (!q || q.got || q.have < q.need || !W.hubR312crates.addShards) return false; var g = shop().qs || {}; g[id] = 1; put('qs', g); W.hubR312crates.addShards(q.p); return true; };
  // shop blocks
  function el(t, cls, txt) { var e = D.createElement(t); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function row(box, txt, btns) { var r = el('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0'; var s = el('span', '', txt); s.style.cssText = 'flex:1;min-width:140px'; r.appendChild(s); (btns || []).forEach(function (b) { r.appendChild(b); }); box.appendChild(r); }
  function btn(t, fn, dis) { var b = el('button', 'r404-pb r312-b', t); b.type = 'button'; b.disabled = !!dis; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); decorate(true); }); return b; }
  function build(tab) {
    var box = el('div', 'r404-pin r118-box'); box.id = 'r409Box'; box.style.cssText = 'grid-column:1/-1;padding:12px';
    if (tab === 'Wishlist' && lv('e9')) {
      box.appendChild(el('b', '', 'Wish pledge')); var s = shop(), pl = s.pl || [];
      pl.forEach(function (p) { var i = H().byId[p.id], left = Math.ceil((p.due - api.now().getTime()) / 864e5); row(box, (i ? i.n : p.id) + ' · ' + (left > 0 ? left + ' days left' : 'ready'), [btn(left > 0 ? 'Cancel (refund ' + p.n + ')' : 'Collect', function () { api.pledgeEnd(p.id); })]); });
      s.wish.forEach(function (id) { var i = H().byId[id]; if (!i || !i.p || s.own[id] || pl.some(function (p) { return p.id === id; })) return; var n = api.pledgePrice(i); row(box, i.n, [btn('Pledge ' + n + ' pts', function () { api.pledge(id); }, pl.length >= (lv('e9') >= 3 ? 2 : 1) || H().balance() < n)]); });
    }
    if (tab === 'Daily' && lv('e11')) {
      var c = api.contract(); box.appendChild(el('b', '', 'Contract'));
      row(box, c.on ? 'Running: ' + tickets() + ' / 5 tickets before 5 pm' : '5 tickets before 5 pm: stake 50, get 100' + (c.last ? ' · last one ' + c.last : ''), c.on ? [] : [btn('Sign (50 pts)', function () { api.takeContract(); }, api.now().getHours() >= 17 || tickets() >= 5 || H().balance() < 50 || (c.wk === week() && c.used >= (lv('e11') >= 2 ? 3 : 1)))]);
    }
    if (tab === 'Daily' && lv('e12')) { box.appendChild(el('b', '', 'Mining')); row(box, api.mined() + ' / 5 shards mined today · hit the moon with the asteroid'); }
    if (tab === 'Collection' && lv('f7')) {
      box.appendChild(el('b', '', 'Album'));
      Object.keys(RN).forEach(function (r) {
        var p = api.page(r); row(box, RN[r] + ' page · ' + p.have + ' / ' + p.all.length, [btn(p.got ? 'Claimed' : 'Claim ' + RW[r], function () { api.claimPage(r); }, p.got || p.have < p.all.length)]);
        if (lv('f7') >= 2) { var art = el('div'); art.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px'; p.all.forEach(function (i) { var d = el('i'), c = i.c && i.c.length === 3 ? i.c.join(',') : '255,255,255'; d.title = i.n; d.style.cssText = 'width:10px;height:10px;border-radius:50%;background:rgba(' + c + ',' + (shop().own[i.id] ? 1 : 0.15) + ')'; art.appendChild(d); }); box.appendChild(art); }
        if (lv('f7') >= 3 && p.have < p.all.length) { var m = el('details'), own = shop().own; m.appendChild(el('summary', '', 'Missing')); m.appendChild(el('div', '', p.all.filter(function (i) { return !own[i.id]; }).map(function (i) { return i.n; }).join(', '))); box.appendChild(m); }
      });
    }
    if (tab === 'Collection' && lv('f8')) { box.appendChild(el('b', '', 'Collection quests')); api.quests().forEach(function (q) { row(box, q.t + ' · ' + q.have + ' / ' + q.need + ' · ' + q.p + ' shards', [btn(q.got ? 'Claimed' : 'Claim', function () { api.claimQuest(q.id); }, q.got || q.have < q.need)]); }); }
    return box.firstChild ? box : null;
  }
  function decorate(force) {
    var root = D.getElementById('r312Shop'); if (!root) return; var on = root.querySelector('.r312-tb.on'), g = root.querySelector('.r312-g'), old = root.querySelector('#r409Box');
    var tab = on ? on.textContent : ''; if (old && !force && old.getAttribute('data-tab') === tab) return; if (old) old.remove();
    var box = g && build(tab); if (box) { box.setAttribute('data-tab', tab); g.appendChild(box); }
  }
  api.decorate = decorate;
  var tm = 0, A = W.hubR349;
  if (A && A.hit) { var hit = A.hit; A.hit = function (kind, tier, launch) { var r = hit.apply(this, arguments); if (kind === 'ast' && !launch) try { api.mine(tier | 0); } catch (e) {} return r; }; }
  setInterval(function () { try { if (H()) api.resolve(); var r = D.getElementById('r312Shop'); if (r && !r.__r409) { r.__r409 = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true }); decorate(); } } catch (e) {} }, 800);
})();
