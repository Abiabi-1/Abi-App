// ===== Round 394: shop effects brief 1-170, round 1. Truthful feedback for Buy / Equip / Undo / Wishlist (146, 169, 160, 96, 97), reasons next to actions (66, 145), Wishlist and Daily marks (100, 136, 164), Show in Collection (98), gentle grid change (101). Reads state before and after a click; edits nothing in the shop code. =====
(function () {
  var W = window, D = document; if (W.hubR394) return;
  var H = function () { return W.hubR312; }, ov = null, busy = false, snap = null, tmr = 0, dlKey = 'r394_dl', off = false;
  var st = D.createElement('style'); st.id = 'hubR394st';
  st.textContent = '#r394Pn{position:fixed;left:50%;bottom:72px;transform:translateX(-50%);z-index:2147483600;width:min(440px,calc(100vw - 24px));box-sizing:border-box;padding:12px 14px;border-radius:16px;background:#000;color:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.10),0 0 22px rgba(var(--t2-rgb,255,120,130),.22);font-size:13px;line-height:1.4;animation:r394in .22s ease both;pointer-events:none}#r394Pn button{pointer-events:auto}' +
    '#r394Pn[hidden]{display:none}#r394Pn b{font-weight:650}#r394Pn .r394-b{display:flex;gap:8px;margin-top:9px;flex-wrap:wrap}#r394Pn button{font:inherit;color:#fff;background:#000;border:0;border-radius:12px;padding:8px 14px;min-height:36px;cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.14)}#r394Pn button:hover{text-shadow:0 0 8px rgba(255,255,255,.7)}' +
    '.r394-why{display:block;margin:4px 0 0;font-size:11.5px;opacity:.72;line-height:1.3}.r394-wl{display:block;margin:4px 0 0;font-size:11.5px;line-height:1.35;opacity:.85}.r394-new{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:9px;font-size:10.5px;font-weight:650;color:#000;background:rgba(var(--rc,255,200,205),1)}' +
    '.r394-col{font:inherit;font-size:12px;color:#fff;background:#000;border:0;border-radius:11px;padding:6px 10px;cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.14);margin-top:6px}.r394-fl{animation:r394fl 1.6s ease both}' +
    '.r312-cg.r394-sw{animation:r394sw .24s ease both}.r312-fc,.r312-ct{transition:background-color .2s ease,color .2s ease,box-shadow .2s ease}' +
    '@keyframes r394in{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}@keyframes r394sw{from{opacity:.25;transform:translateY(6px)}to{opacity:1;transform:none}}@keyframes r394fl{0%,60%{box-shadow:0 0 0 2px rgba(var(--rc,255,200,205),.9),0 0 24px rgba(var(--rc,255,200,205),.55)}100%{box-shadow:none}}';
  (D.head || D.documentElement).appendChild(st);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nm(id) { var h = H(), i = h && h.byId[id]; return i ? i.n : id; }
  function eqOf(id) { var h = H(), i = h.byId[id]; if (!i) return []; if (i.s === 'abl') return h.eqAll('abl').slice(); var e = h.shop().eq[i.s]; return e ? [e] : []; }
  function take() {
    return function (id, a) { var h = H(), s = h.shop(), i = h.byId[id]; return { id: id, a: a, own: !!s.own[id], eq: i ? eqOf(id) : [], isEq: i ? eqOf(id).indexOf(id) >= 0 : false, wish: s.wish.indexOf(id) >= 0, bal: h.balance(), pr: s.own[id] ? s.own[id].p : 0 }; };
  }
  var mk = take();
  function panel() { var p = D.getElementById('r394Pn'); if (!p) { p = D.createElement('div'); p.id = 'r394Pn'; p.hidden = true; p.setAttribute('role', 'status'); p.setAttribute('aria-live', 'polite'); D.body.appendChild(p); p.addEventListener('click', onPanel); } return p; }
  function hide() { clearTimeout(tmr); clearInterval(hide.i); var p = D.getElementById('r394Pn'); if (p) p.hidden = true; }
  function say(html, btns, ms) {
    var p = panel(); p.innerHTML = '<div>' + html + '</div>' + (btns ? '<div class="r394-b">' + btns + '</div>' : ''); p.hidden = false; clearTimeout(tmr); clearInterval(hide.i);
    if (ms) tmr = setTimeout(hide, ms);
  }
  function undoLeft(id) { try { var o = H().shop().own[id]; var u = 0; var tr = W.hubR312tree && W.hubR312tree.lv('e3'); u = tr ? [0, 1800000, 7200000, 86400000][tr] : 600000; return o ? u - (Date.now() - o.t) : 0; } catch (e) { return 0; } }
  function fmt(ms) { var s = Math.max(0, Math.round(ms / 1000)); return s >= 3600 ? Math.round(s / 3600) + ' h' : s >= 120 ? Math.round(s / 60) + ' min' : s + ' s'; }
  function bought(id, pr) {
    var l = undoLeft(id), canUndo = l > 0;
    say('Bought <b>' + esc(nm(id)) + '</b> for ' + pr + ' pts.' + (canUndo ? ' <span id="r394Ul">Undo possible for ' + fmt(l) + '.</span>' : ''),
      '<button type="button" data-r394="eq" data-i="' + id + '">Equip now</button><button type="button" data-r394="keep">Keep browsing</button>' + (canUndo ? '<button type="button" data-r394="undo" data-i="' + id + '">Undo</button>' : ''), 12000);
    if (canUndo) hide.i = setInterval(function () { var e = D.getElementById('r394Ul'); if (!e) return clearInterval(hide.i); var r = undoLeft(id); if (r <= 0) { e.textContent = 'Undo time is over.'; var u = D.querySelector('#r394Pn [data-r394="undo"]'); if (u) u.remove(); clearInterval(hide.i); } else e.textContent = 'Undo possible for ' + fmt(r) + '.'; }, 1000);
  }
  function onPanel(e) {
    var b = e.target.closest && e.target.closest('[data-r394]'); if (!b) return; var k = b.getAttribute('data-r394'), id = b.getAttribute('data-i'), h = H();
    if (k === 'keep') return hide();
    if (k === 'eq') { var c = ov && ov.querySelector('[data-a="eq"][data-i="' + id + '"]'); hide(); if (c) c.click(); else { h.equip(id); h.open(); say('Equipped <b>' + esc(nm(id)) + '</b>.', '', 3500); } return; }
    if (k === 'undo') { var u = ov && ov.querySelector('[data-a="undo"][data-i="' + id + '"]'); hide(); if (u) u.click(); else { h.undo(id); h.open(); } }
  }
  function onClick(ev) {   // capture: remember the state
    if (off || !ov) return; hide(); var b = ev.target.closest && ev.target.closest('[data-a]'); if (!b || b.disabled) { snap = null; return; }
    var a = b.getAttribute('data-a'), id = b.getAttribute('data-i'); if (['buy', 'eq', 'un', 'undo', 'wish', 'dl_item', 'cat', 'rf', 'claim'].indexOf(a) < 0) { snap = null; return; }
    snap = (a === 'cat' || a === 'rf') ? { a: a } : mk(id, a);
  }
  function after(ev) {   // bubble: runs after the shop's own handler
    if (off || !snap) return; var s0 = snap; snap = null;
    if (s0.a === 'cat' || s0.a === 'rf') { setTimeout(function () { var g = ov && ov.querySelector('.r312-cg'); if (g) { g.classList.add('r394-sw'); setTimeout(function () { g.classList.remove('r394-sw'); }, 300); } }, 30); return; }
    var h = H(), n = mk(s0.id, s0.a), nme = esc(nm(s0.id));
    if ((s0.a === 'buy' || s0.a === 'dl_item') && !s0.own && n.own) return bought(s0.id, n.pr || 0);
    if (s0.a === 'claim' && !s0.own && n.own) return say('Claimed <b>' + nme + '</b>.', '<button type="button" data-r394="eq" data-i="' + s0.id + '">Equip now</button><button type="button" data-r394="keep">Keep browsing</button>', 0);
    if (s0.a === 'eq' && !s0.isEq && n.isEq) {
      var gone = s0.eq.filter(function (x) { return x !== s0.id && n.eq.indexOf(x) < 0; }), it = h.byId[s0.id];
      return say('Equipped <b>' + nme + '</b>. ' + (gone.length ? 'Replaced <b>' + esc(gone.map(nm).join(', ')) + '</b>.' : (it && it.s === 'abl' ? 'Added to your abilities.' : 'Replaced the default look.')), '', 4200);
    }
    if (s0.a === 'un' && s0.isEq && !n.isEq) return say('Unequipped <b>' + nme + '</b>. The default look is back.', '', 3500);
    if (s0.a === 'undo' && s0.own && !n.own) return say('Undone: <b>' + nme + '</b> removed and ' + (s0.pr || 0) + ' pts back.', '', 4200);
    if (s0.a === 'wish' && s0.wish !== n.wish) return say(n.wish ? '<b>' + nme + '</b> added to your Wishlist.' : '<b>' + nme + '</b> removed from your Wishlist.', '', 2600);
    /* nothing changed: no success message (146) */
  }
  function cid(c) { var b = c.querySelector('[data-i]'); return (b && b.getAttribute('data-i')) || c.getAttribute('data-r349'); }
  function tabNow() { var t = ov && ov.querySelector('.r312-tb.on'); return t ? t.getAttribute('data-i') : 'looks'; }
  function dailyIds() { try { var d = W.hubR336d; return d.offers(d.state().day).items.map(function (q) { return q.id; }); } catch (e) { return []; } }
  function dailyPrice(id) { try { var d = W.hubR336d; var q = d.offers(d.state().day).items.filter(function (x) { return x.id === id; })[0]; return q ? q.p : 0; } catch (e) { return 0; } }
  function seen() { try { return JSON.parse(sessionStorage.getItem(dlKey) || 'null'); } catch (e) { return null; } }
  function decorate() {
    if (off || !ov || ov.hidden) return; var h = H(); if (!h) return; var tab = tabNow(), s = h.shop(), bal = h.balance(), cs = ov.querySelectorAll('.r312-c.r312-k'), ds = dailyIds(), i;
    var prev = seen(), dayK = ''; try { dayK = W.hubR336d.dayKey(); } catch (e) {}
    for (i = 0; i < cs.length; i++) {
      var c = cs[i], id = cid(c); if (!id && tab === 'daily') { var tb = c.querySelector('.r312-t b'), tn = tb && tb.textContent; id = tn ? ds.filter(function (x) { return h.byId[x] && h.byId[x].n === tn; })[0] : null; } if (!id || !h.byId[id]) continue; var it = h.byId[id], a = c.querySelector('.r312-a'); if (!a) continue;
      var own = !!s.own[id], want = '';
      if (!own) {
        var buy = c.querySelector('[data-a="buy"],[data-a="dl_item"]'), pr = buy ? parseInt(buy.textContent, 10) : 0;
        if (buy && buy.disabled && pr) want = 'Needs ' + (pr - bal).toLocaleString() + ' more pts.';
        else if (it.crate && !it.earn) want = 'Found in crates only.';
      }
      var why = c.querySelector('.r394-why');
      if (want) { if (!why) { why = D.createElement('span'); why.className = 'r394-why'; a.parentNode.insertBefore(why, a.nextSibling); } if (why.textContent !== want) why.textContent = want; } else if (why) why.remove();
      var wl = c.querySelector('.r394-wl');
      if (tab === 'wish') {
        var inD = ds.indexOf(id) >= 0, txt = (own ? 'Owned' : (it.p ? (inD ? dailyPrice(id) : it.p) + ' pts' : 'Not for sale')) + ' · ' + (inD ? 'In today\'s Daily Shop' : 'Not in today\'s Daily Shop');
        if (!wl) { wl = D.createElement('span'); wl.className = 'r394-wl'; a.parentNode.insertBefore(wl, a.nextSibling); } if (wl.textContent !== txt) wl.textContent = txt;
      } else if (wl) wl.remove();
      var cb = c.querySelector('.r394-col');
      if (own && (tab === 'daily' || tab === 'wish')) { if (!cb) { cb = D.createElement('button'); cb.type = 'button'; cb.className = 'r394-col'; cb.setAttribute('data-r394c', id); cb.textContent = 'Show in Collection'; a.parentNode.appendChild(cb); } } else if (cb) cb.remove();
      if (tab === 'daily') {
        var t = c.querySelector('.r312-t'); if (t && prev && prev.day && prev.day !== dayK && prev.ids.indexOf(id) < 0 && !t.querySelector('.r394-new')) { var nw = D.createElement('span'); nw.className = 'r394-new'; nw.textContent = 'New'; t.appendChild(nw); }
        else if (t && prev && prev.day && prev.day !== dayK && prev.ids.indexOf(id) < 0) { /* keep */ }
        else if (t && prev && prev.day === dayK && (prev.nw || []).indexOf(id) >= 0 && !t.querySelector('.r394-new')) { var n2 = D.createElement('span'); n2.className = 'r394-new'; n2.textContent = 'New'; t.appendChild(n2); }
      }
    }
    if (tab === 'daily' && dayK && ds.length) {
      var p2 = seen(); if (!p2 || p2.day !== dayK) { var nwl = p2 && p2.day ? ds.filter(function (x) { return p2.ids.indexOf(x) < 0; }) : []; try { sessionStorage.setItem(dlKey, JSON.stringify({ day: dayK, ids: ds, nw: nwl })); } catch (e) {} }
    }
  }
  function toCollection(id) {
    var h = H(), it = h.byId[id]; if (!it || !ov) return; var go = function (sel) { var b = ov.querySelector(sel); if (b && !b.classList.contains('on')) b.click(); return !!b; };
    go('.r312-tb[data-i="mine"]'); setTimeout(function () { go('.r312-ct[data-i="' + it.s + '"]'); go('.r312-fc[data-i=""]'); setTimeout(function () { var b = ov.querySelector('.r312-c [data-i="' + id + '"]'), c = b && b.closest('.r312-c'); if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.classList.add('r394-fl'); setTimeout(function () { c.classList.remove('r394-fl'); }, 1700); } }, 160); }, 160);
  }
  function find() {
    var o = D.getElementById('r312Shop'); if (!o) { setTimeout(find, 500); return; } if (ov === o) return; ov = o;
    ov.addEventListener('click', onClick, true); ov.addEventListener('click', after, false);
    ov.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r394c]'); if (b) { e.stopPropagation(); toCollection(b.getAttribute('data-r394c')); } }, true);
    new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { busy = false; try { decorate(); } catch (e) {} }, 80); }).observe(ov, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-r349'] });
    new MutationObserver(function () { if (ov.hidden) hide(); }).observe(ov, { attributes: true, attributeFilter: ['hidden'] });
    try { decorate(); } catch (e) {}
  }
  find();
  W.hubR394 = { decorate: decorate, say: say, hide: hide, get off() { return off; }, set off(v) { off = !!v; if (off) hide(); }, version: 1 };
})();
