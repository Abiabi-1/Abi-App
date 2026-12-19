// ===== Round 336: Daily shop tab. Six offers, rarities depend on the day, reset at 9:00 local time. Also crates for sale (Rare / Epic always, Legendary / Mythic only on some days, expensive). Separate from the crate odds and from the permanent shop list. =====
(function () {
  var W = window; if (W.hubR336d) return; var K = 'hub_r336_daily', RK = ['c', 'r', 'e', 'l', 'm'];
  var RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' }, RC = { c: '154,164,178', r: '90,169,255', e: '179,107,255', l: '255,180,58', m: '255,90,122' };
  var PR = { c: 180, r: 650, e: 1900, l: 5500, m: 14000 }, CP = { r: 900, e: 2500, l: 8000, m: 20000 }, W8 = [38, 30, 20, 9, 3], SLOTS = 6;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rd() { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function wr(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(now) { var d = new Date((now || Date.now()) - 9 * 3600000); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }   // the shop day starts at 9:00 local time
  function nextReset(now) { var d = new Date(now || Date.now()); d.setHours(9, 0, 0, 0); if (d.getTime() <= (now || Date.now())) d.setDate(d.getDate() + 1); return d.getTime(); }
  function hsh(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function items() { try { return W.hubR312.items || []; } catch (e) { return []; } }
  function offers(key) {   // same list for the whole shop day, on every device (seeded by the day key); owned items are skipped at draw time
    var R = rng(hsh('daily|' + key)), all = items().filter(function (i) { return i.s !== 'thm' && i.s !== 'abl' && !i.earn && !i.seas; }), out = [], used = {};
    for (var n = 0; n < SLOTS; n++) {
      var x = R() * 100, r = 'c', a = 0; for (var j = 0; j < 5; j++) { a += W8[j]; if (x < a) { r = RK[j]; break; } }
      var pool = [], rr = RK.indexOf(r); for (var t = rr; t >= 0 && !pool.length; t--) pool = all.filter(function (i) { return i.r === RK[t] && !used[i.id]; });
      if (!pool.length) continue; var it = pool[Math.floor(R() * pool.length)]; used[it.id] = 1; out.push({ id: it.id, r: it.r, p: PR[it.r] });
    }
    var cr = [{ k: 'r', p: CP.r, lim: 0 }, { k: 'e', p: CP.e, lim: 0 }]; if (R() < 0.35) cr.push({ k: 'l', p: CP.l, lim: 1 }); if (R() < 0.10) cr.push({ k: 'm', p: CP.m, lim: 1 });
    return { items: out, crates: cr };
  }
  function state() { var o = rd(), k = dayKey(); if (o.day !== k) o = { day: k, b: {}, c: {} }; o.b = o.b || {}; o.c = o.c || {}; return o; }
  function buyItem(id) {
    var o = state(), of = offers(o.day), q = of.items.filter(function (x) { return x.id === id; })[0], h = W.hubR312; if (!q || o.b[id] || h.shop().own[id]) return false;
    if (!h.spend(q.p)) return false; h.grant(id); o.b[id] = 1; wr(o); return true;
  }
  function buyCrate(k) {
    var o = state(), of = offers(o.day), q = of.crates.filter(function (x) { return x.k === k; })[0], h = W.hubR312, cr = W.hubR312crates; if (!q || !cr || !cr.give) return false;
    if (q.lim && o.c[k]) return false; if (!h.spend(q.p)) return false; cr.give(k); o.c[k] = (o.c[k] || 0) + 1; wr(o); return true;
  }
  function left() { var m = Math.max(0, nextReset() - Date.now()), h = Math.floor(m / 3600000), mi = Math.floor(m % 3600000 / 60000); return h + ' h ' + mi + ' min'; }
  function html() {
    var o = state(), of = offers(o.day), h = W.hubR312, bal = h.balance(), s = h.shop(), BY = h.byId;
    var g = '<div class="r312-dw" style="display:block;width:100%;grid-column:1/-1"><div class="r312-l" style="margin:0 0 10px">Daily shop: new stock every day at 9:00 (next in ' + left() + '). Rarities change with the day.</div><div class="r312-g">';
    of.items.forEach(function (q) {
      var i = BY[q.id]; if (!i) return; var own = !!s.own[i.id], rc = RC[i.r], vis = i.s === 'ast' ? '<span class="r312-orb" style="background:radial-gradient(circle at 34% 30%,rgb(' + (i.c || [200, 200, 210]).join(',') + '),#111)"></span>' : i.s === 'liv' ? '<span class="r312-lv" style="--c:' + i.c.join(',') + '"></span>' : '<span class="r312-ttl">' + esc(i.t || i.n) + '</span>';
      g += '<div class="r312-c r118-box" style="--rc:' + rc + '"><div class="r312-v">' + vis + '</div><div class="r312-t"><b>' + esc(i.n) + '</b></div><div class="r312-r">' + RN[i.r] + '</div><div class="r312-l">' + esc(i.lore || '') + '</div><div class="r312-a">' +
        (own ? '<span class="r312-lock">Owned</span>' : '<button class="r312-b" data-a="dl_item" data-i="' + i.id + '"' + (bal < q.p ? ' disabled' : '') + '>' + q.p + ' pts</button>') + '</div></div>';
    });
    of.crates.forEach(function (q) {
      var sold = q.lim && o.c[q.k];
      g += '<div class="r312-c r118-box" style="--rc:' + RC[q.k] + '"><div class="r312-v"><span class="r312-crb"></span></div><div class="r312-t"><b>' + RN[q.k] + ' crate</b>' + (q.lim ? '<em>Today only, 1 per day</em>' : '') + '</div><div class="r312-r">Crate</div><div class="r312-a">' +
        (sold ? '<span class="r312-lock">Sold today</span>' : '<button class="r312-b" data-a="dl_crate" data-i="' + q.k + '"' + (bal < q.p ? ' disabled' : '') + '>' + q.p + ' pts</button>') + '</div></div>';
    });
    return g + '</div></div>';
  }
  function act(a, i) { if (a === 'dl_item') return buyItem(i); if (a === 'dl_crate') return buyCrate(i); return false; }
  W.hubR336d = { html: html, act: act, offers: offers, dayKey: dayKey, nextReset: nextReset, state: state, price: PR, crates: CP };
})();
