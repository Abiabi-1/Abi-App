// Round 37: "see what I'm typing" on phones + no jump to the top while typing. Same file runs in the hub and in both frames.
(function () {
  'use strict';
  var W = window; if (W.__hubTyping37) return; W.__hubTyping37 = true;
  var TOP = W; try { if (W.top && W.top.document) TOP = W.top; } catch (e) { TOP = W; }
  var TEXT = { text: 1, search: 1, tel: 1, email: 1, url: 1, number: 1 };
  function isField(el) {
    if (!el || !el.tagName) return false;
    if (el.tagName === 'TEXTAREA') return !el.readOnly && !el.disabled;
    if (el.tagName === 'INPUT') return !!TEXT[(el.getAttribute('type') || 'text').toLowerCase()] && !el.readOnly && !el.disabled;
    return el.isContentEditable === true;
  }
  function core() { try { return TOP.__hubTyping37core || null; } catch (e) { return null; } }

  // ---------------- core (lives in the top page only) ----------------
  if (TOP === W) {
    var D = document, vv = W.visualViewport || null, baseH = W.innerHeight, cur = null, bar = null, tx = null, lb = null, closed = false, tmr = 0;
    var coarse = false; try { coarse = W.matchMedia('(pointer:coarse)').matches || W.matchMedia('(hover:none)').matches; } catch (e) {}
    var st = D.createElement('style');
    st.textContent = '#typBar37{position:fixed;left:8px;right:8px;z-index:2147483200;display:none;box-sizing:border-box;padding:6px 10px 8px;border-radius:14px;border:1px solid var(--accent,#e11d2e);background:var(--card-solid,#1b1b1f);color:var(--text,#f2f2f2);box-shadow:0 6px 24px rgba(0,0,0,.45);font:14px/1.35 Sora,system-ui,sans-serif;max-width:640px;margin:0 auto}' +
      '#typBar37 .tb-h{display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--text2,#aaa);margin-bottom:3px}#typBar37 .tb-l{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '#typBar37 button{border:1px solid var(--border,rgba(128,128,128,.5));background:transparent;color:var(--accent,#e11d2e);border-radius:8px;padding:2px 9px;font:600 11px system-ui,sans-serif;cursor:pointer;text-transform:none}' +
      '#typBar37 .tb-t{max-height:4.1em;min-height:1.35em;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;white-space:pre-wrap;word-break:break-word;overscroll-behavior:contain;user-select:text;-webkit-user-select:text}#typBar37 .tb-t:empty::before{content:"\\2026";opacity:.45}' +
      '#typBar37 .tb-c{display:inline-block;width:2px;height:1em;margin-left:1px;vertical-align:-2px;background:var(--accent,#e11d2e);animation:tb37 1s steps(2) infinite}@keyframes tb37{50%{opacity:0}}';
    (D.head || D.documentElement).appendChild(st);
    function mk() {
      if (bar) return; bar = D.createElement('div'); bar.id = 'typBar37'; bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'off');
      bar.innerHTML = '<div class="tb-h"><span class="tb-l"></span><button type="button" data-g title="Scroll to the box you are typing in">Show box</button><button type="button" data-x title="Hide this preview" aria-label="Hide preview">✕</button></div><div class="tb-t"></div>';
      lb = bar.querySelector('.tb-l'); tx = bar.querySelector('.tb-t');
      bar.addEventListener('mousedown', function (e) { if (e.target.tagName === 'BUTTON') e.preventDefault(); });
      bar.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-x')) { closed = true; hideBar(); } else if (b.hasAttribute('data-g') && cur) ensure(cur, true); });
      D.body.appendChild(bar);
    }
    function kbH() {
      if (!vv) return 0;
      var bot = vv.offsetTop + vv.height, a = W.innerHeight - bot, b = baseH - bot; var k = Math.max(a, b); return k > 90 ? Math.round(k) : 0;
    }
    function offsetIn(el) {      // el's rect in top-window coordinates
      var r = el.getBoundingClientRect(), x = r.left, y = r.top, w = el.ownerDocument.defaultView, g = 0;
      while (w && w !== TOP && g++ < 5) { var fe = w.frameElement; if (!fe) break; var fr = fe.getBoundingClientRect(); x += fr.left; y += fr.top; w = w.parent; }
      return { top: y, bottom: y + r.height, left: x, h: r.height };
    }
    function region() {
      var vt = vv ? vv.offsetTop : 0, vb = vv ? vv.offsetTop + vv.height : W.innerHeight, bh = (bar && bar.style.display !== 'none') ? bar.offsetHeight + 14 : 0;
      return { top: vt + 64, bottom: vb - bh - 8 };
    }
    function ensure(el, force) {
      if (!el || !el.ownerDocument.contains(el)) return;
      var tries = 0;
      (function step() {
        var o = offsetIn(el), R = region(); tries++;
        var hidden = o.bottom > R.bottom || o.top < R.top;
        if (!hidden && !force) return;
        var want = R.top + Math.max(0, (R.bottom - R.top - Math.min(o.h, R.bottom - R.top)) * 0.35), delta = o.top - want;
        if (Math.abs(delta) < 4 && !force) return;
        var w = el.ownerDocument.defaultView;
        try { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' }); } catch (e) {}
        var o2 = offsetIn(el);
        if (o2.bottom > R.bottom || o2.top < R.top) {
          var d2 = o2.top - want;
          try { w.scrollBy(0, d2); } catch (e) {}
          var o3 = offsetIn(el); if ((o3.bottom > R.bottom || o3.top < R.top) && TOP !== w) { try { TOP.scrollBy(0, o3.top - want); } catch (e) {} }
        }
        if (tries < 2) setTimeout(step, 120);
      })();
    }
    function labelOf(el) {
      var l = el.getAttribute('aria-label') || '';
      if (!l && el.id) { var lf = el.ownerDocument.querySelector('label[for="' + el.id + '"]'); if (lf) l = lf.textContent; }
      if (!l) { var p = el.closest && el.closest('label'); if (p) l = p.textContent.replace(el.value || '', ''); }
      if (!l) l = el.getAttribute('placeholder') || '';
      if (!l && el.dataset && el.dataset.f) l = ({ number: 'Number', deal: 'Deal', notes: 'Notes', email: 'Email', stage: 'Stage' })[el.dataset.f] || el.dataset.f;
      return String(l).replace(/\s+/g, ' ').trim().slice(0, 40) || 'Typing';
    }
    function valOf(el) { return (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') ? el.value : (el.innerText || el.textContent || ''); }
    function paint() {
      if (!cur || !bar) return; lb.textContent = labelOf(cur);
      var v = valOf(cur); tx.textContent = v; var c = D.createElement('i'); c.className = 'tb-c'; tx.appendChild(c); tx.scrollTop = tx.scrollHeight; tx.scrollLeft = 0;
    }
    var mode = 'dock';
    function pos() {
      if (!bar) return; var k = kbH(); try { D.documentElement.style.setProperty('--hub-kb', k + 'px'); } catch (e) {}
      ['fDay', 'fDeals'].forEach(function (id) { var f = D.getElementById(id); try { if (f && f.contentDocument) f.contentDocument.documentElement.style.setProperty('--hub-kb', k + 'px'); } catch (e) {} });
      var g = bar.querySelector('[data-g]'); if (g) g.style.display = mode === 'near' ? 'none' : '';
      bar.style.pointerEvents = mode === 'near' ? 'none' : ''; Array.prototype.forEach.call(bar.querySelectorAll('button'), function (b) { b.style.pointerEvents = 'auto'; });   // the beside-the-box preview never blocks taps on what is under it (only its ✕ is tappable)
      if (mode === 'near' && cur && cur.ownerDocument.contains(cur)) {      // Round 46: same size and place as the Smart Text popup (as wide as the box, under it; above it only when there is no room)
        var o = offsetIn(cur), vbn = vv ? vv.offsetTop + vv.height : W.innerHeight, vtn = vv ? vv.offsetTop : 0, fw = 280;
        try { fw = cur.getBoundingClientRect().width; } catch (e) {}
        var w = Math.min(Math.max(fw, 280), Math.min(560, W.innerWidth - 16)), left = Math.max(8, Math.min(o.left, W.innerWidth - w - 8));
        bar.style.left = left + 'px'; bar.style.right = 'auto'; bar.style.width = w + 'px'; bar.style.margin = '0'; bar.style.bottom = 'auto';
        var bh = bar.offsetHeight || 70, below = vbn - o.bottom - 8, above = o.top - vtn - 8, top;
        if (bh <= below || below >= above) top = o.bottom + 4; else top = Math.max(vtn + 4, o.top - 4 - bh);
        bar.style.top = Math.round(top) + 'px';
        return;
      }
      var vb = vv ? vv.offsetTop + vv.height : W.innerHeight; bar.style.left = '8px'; bar.style.right = '8px'; bar.style.width = ''; bar.style.top = 'auto'; bar.style.margin = '0 auto';
      bar.style.bottom = Math.max(6, Math.round(W.innerHeight - vb) + 8) + 'px';
    }
    function showBar() { if (closed) return; mk(); bar.style.display = 'block'; pos(); paint(); pos(); }
    function hideBar() { if (bar) bar.style.display = 'none'; }
    function smartShown() { try { var docs = [D]; ['fDay', 'fDeals'].forEach(function (id) { var f = D.getElementById(id); if (f && f.contentDocument) docs.push(f.contentDocument); }); return docs.some(function (d) { return !!d.querySelector('.st-pop.show'); }); } catch (e) { return false; } }
    function sameAsSmart(v) { try { var it = (W.SmartText && W.SmartText.store && W.SmartText.store.items) || []; v = String(v).trim().toLowerCase(); return it.some(function (x) { return String(x.text).trim().toLowerCase() === v; }); } catch (e) { return false; } }
    function isLong(el) { var v = valOf(el); if (!v || el.type === 'number' || el.type === 'tel') return false; if (v.length >= 45) return true; return el.tagName === 'INPUT' && el.scrollWidth > el.clientWidth + 2 && v.length > 20; }
    function want() {
      if (!cur) return false;
      if (((coarse && pref() === 'dock') || W.__typing37Force) && (kbH() > 0 || W.__typing37Force || (function () { var o = offsetIn(cur), vb = vv ? vv.offsetTop + vv.height : W.innerHeight; return o.bottom > vb - 4; })())) { mode = 'dock'; return true; }
      if (isLong(cur) && !smartShown() && !sameAsSmart(valOf(cur))) { mode = 'near'; return true; }
      return false;
    }
    function pref() { try { return TOP.hubQaCfg ? TOP.hubQaCfg.get().typing : 'near'; } catch (e) { return 'near'; } }
    function featOn() { try { return TOP.hubFeat ? TOP.hubFeat.on('typing') : true; } catch (e) { return true; } }
    function refresh() { if (featOn() && want()) showBar(); else hideBar(); }
    function stable() { if (!cur) baseH = Math.max(W.innerHeight, vv ? vv.height + vv.offsetTop : 0); }
    if (vv) { vv.addEventListener('resize', function () { stable(); pos(); refresh(); if (cur) { var c0 = cur; ensure(c0); [90, 350, 800].forEach(function (ms) { setTimeout(function () { if (cur === c0) { pos(); refresh(); ensure(c0); } }, ms); }); } });
    W.addEventListener('resize', function () { if (cur) { var c1 = cur; setTimeout(function () { if (cur === c1) ensure(c1); }, 150); } }); vv.addEventListener('scroll', function () { pos(); }); }
    W.addEventListener('orientationchange', function () { baseH = W.innerHeight; });
    W.__hubTyping37core = {
      focus: function (el) { clearTimeout(tmr); if (cur !== el) closed = false; cur = el; refresh(); [60, 320, 700].forEach(function (ms) { setTimeout(function () { if (cur === el) { refresh(); pos(); ensure(el); } }, ms); }); },
      input: function (el) { if (el !== cur) return; refresh(); if (bar && bar.style.display !== 'none') paint(); setTimeout(function () { if (cur === el) { refresh(); if (bar && bar.style.display !== 'none') paint(); } }, 230); },
      pos: function () { if (bar && bar.style.display !== 'none') pos(); },
      blur: function () { clearTimeout(tmr); tmr = setTimeout(function () { cur = null; hideBar(); stable(); }, 160); },
      state: function () { return { cur: !!cur, shown: !!bar && bar.style.display !== 'none', text: tx ? tx.textContent : '', label: lb ? lb.textContent : '', kb: kbH() }; },
      ensure: ensure,
      dbg: function () { return cur ? { o: offsetIn(cur), R: region(), vv: vv ? [vv.height, vv.offsetTop] : 0 } : null; }
    };
  }

  // ---------------- per document: feed the core, keep scroll while typing ----------------
  var doc = document;
  doc.addEventListener('focusin', function (e) { if (isField(e.target)) { var c = core(); if (c) c.focus(e.target); } }, true);
  doc.addEventListener('focusout', function () { setTimeout(function () { if (!isField(doc.activeElement)) { var c = core(); if (c) c.blur(); } }, 60); }, true);
  doc.addEventListener('input', function (e) { if (isField(e.target)) { var c = core(); if (c) c.input(e.target); } }, true);
  doc.addEventListener('keyup', function (e) { if (isField(e.target)) { var c = core(); if (c) c.input(e.target); } }, true);
  doc.addEventListener('change', function (e) { if (isField(e.target)) { var c = core(); if (c) c.input(e.target); } }, true);

  var typedAt = 0, userAt = 0, pos0 = new WeakMap();
  ['touchstart', 'touchmove', 'wheel', 'pointerdown', 'mousedown'].forEach(function (n) { doc.addEventListener(n, function () { userAt = Date.now(); }, { capture: true, passive: true }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'PageUp' || e.key === 'Home' || (e.key === 'ArrowUp' && !isField(e.target))) userAt = Date.now(); else typedAt = Date.now(); }, true);
  doc.addEventListener('input', function () { typedAt = Date.now(); }, true);
  doc.addEventListener('scroll', function (e) {
    var t = e.target, el = (!t || t === doc || t.nodeType === 9) ? (doc.scrollingElement || doc.documentElement) : t, y = el.scrollTop, p = pos0.get(el) || 0, now = Date.now();
    if (now - typedAt < 5000 && now - userAt > 800 && p > 250 && y < 40 && isField(doc.activeElement)) { try { el.scrollTop = p; } catch (x) {} return; }
    pos0.set(el, y); var c3 = core(); if (c3 && c3.pos) c3.pos();
  }, true);

  // keep the box you are typing in clear of the keyboard in this frame too
  var s2 = doc.createElement('style'); s2.textContent = 'html{--hub-kb:0px}' + (TOP !== W ? '@media (pointer:coarse){html{scroll-padding-bottom:calc(var(--hub-kb,0px) + 120px);scroll-padding-top:70px}body{padding-bottom:calc(var(--hub-kb,0px) + env(safe-area-inset-bottom,0px))}}' : '');
  (doc.head || doc.documentElement).appendChild(s2);
})();
