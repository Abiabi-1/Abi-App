
(function () {
  'use strict';
  if (window.__hubCopyBtn) return; window.__hubCopyBtn = true;
  var OK_TYPES = { text: 1, search: 1, tel: 1, email: 1, url: 1, number: 1 };
  var st = document.createElement('style'); st.id = 'hubCopyBtnStyle';
  st.textContent = '#hubCopyFloat{position:fixed;z-index:2147483000;display:none;width:24px;height:24px;padding:0;margin:0;border-radius:7px;border:1px solid var(--border,rgba(128,128,128,.45));background:var(--card-solid,#222);color:var(--text2,#aaa);cursor:pointer;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.35);opacity:.95;font:inherit}#hubCopyFloat:hover{color:var(--text,#fff);border-color:var(--accent,#888)}#hubCopyFloat.ok{color:#4ade80;border-color:#4ade80}#hubCopyFloat svg{width:13px;height:13px;pointer-events:none}@media print{#hubCopyFloat{display:none!important}}';
  st.textContent += '#hubCopyFloat.hold{animation:hubHold .22s linear forwards}@keyframes hubHold{to{box-shadow:0 0 0 3px rgba(var(--accent-rgb,225,42,57),.55);color:var(--accent,#e12a39)}}#hubCopyFloat.clr{color:#fff;background:linear-gradient(135deg,var(--btn1,#e12a39),var(--btn2,#8a1520));border-color:transparent}';
  (document.head || document.documentElement).appendChild(st);
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V6a2 2 0 0 1 2-2h9"></path></svg>';
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"></path></svg>';
  var btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'hubCopyFloat'; btn.title = 'Copy (hold to clear)'; btn.setAttribute('aria-label', 'Copy text'); btn.innerHTML = ICON;
  var cur = null, hideT = null, flashT = null;
  var touchOnly = false; try { touchOnly = window.matchMedia('(hover: none)').matches; } catch (e) {}

  function pick(t) {
    if (!t || !t.closest) return null;
    var el = t.closest('input,textarea,[contenteditable]'); if (!el) return null;
    if (el.tagName === 'TEXTAREA') return el;
    if (el.tagName === 'INPUT') return OK_TYPES[(el.getAttribute('type') || 'text').toLowerCase()] ? el : null;
    var ce = (el.getAttribute('contenteditable') || '').toLowerCase();
    return (ce === '' || ce === 'true' || ce === 'plaintext-only') ? el : null;
  }
  function isArea(el) { return el.tagName !== 'INPUT'; }
  function valOf(el) { return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ? el.value : (el.innerText || el.textContent || ''); }
  function hide() { clearTimeout(hideT); cur = null; btn.style.display = 'none'; btn.classList.remove('ok'); btn.innerHTML = ICON; }
  function place() {
    if (!cur || !document.documentElement.contains(cur)) { hide(); return; }
    var r = cur.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    if (r.width < 50 || r.height < 14 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw || (cur.tagName === 'INPUT' && cur.type === 'number' && r.width < 120)) { hide(); return; }   // Round 87: on a narrow number box the copy button would cover the number
    btn.style.display = 'flex';
    var pad = 0;   // Round 87: the browser's own up/down arrows are hidden now
    var x = Math.min(r.right - 24 - 5 - pad, vw - 26);
    var y = isArea(cur) ? r.top + 5 : r.top + (r.height - 24) / 2;
    btn.style.left = Math.max(2, x) + 'px'; btn.style.top = Math.max(2, y) + 'px';
  }
  function show(el) { clearTimeout(hideT); if (cur !== el) { btn.classList.remove('ok'); btn.innerHTML = ICON; } cur = el; place(); }
  function schedHide() { clearTimeout(hideT); hideT = setTimeout(function () { if (pressing || held) return; if (!(touchOnly && cur && document.activeElement === cur)) hide(); }, 160); }
  function say(m) { try { if (typeof toast === 'function') { toast(m); return; } } catch (e) {} }
  function fallback(t) {
    var prev = document.activeElement, ok = false;
    try {
      var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
      document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove();
    } catch (e) { ok = false; }
    try { if (prev && prev.focus) prev.focus(); } catch (e) {}
    return ok;
  }
  function write(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return fallback(t); });
    }
    return Promise.resolve(fallback(t));
  }
  function doCopy() {
    var el = cur; if (!el) return;
    var v = valOf(el) || '';
    try { if (window.__hubCopyXform) v = window.__hubCopyXform(el, v) || v; } catch (e) {}   // Round 39: saved entries being edited copy in the Number - Note layout
    if (!v) { say('Nothing to copy'); return; }
    write(v).then(function (ok) {
      if (ok) { btn.classList.add('ok'); btn.innerHTML = TICK; clearTimeout(flashT); flashT = setTimeout(function () { btn.classList.remove('ok'); btn.innerHTML = ICON; }, 1100); say('Copied to clipboard'); }
      else say('Copy failed');
    });
  }
  // Round 29: hold the copy button → it turns into ✕ and, on release, clears the box (Ctrl+Z / undo brings it back)
  var XICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
  var holdT = 0, held = false, heldEl = null, pressing = false;
  function clearField() {
    var el = heldEl || cur; if (!el) return;
    try { el.focus(); } catch (e) {}
    var ok = false;
    try { if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') { el.select(); ok = document.execCommand('delete'); } else { var r = document.createRange(); r.selectNodeContents(el); var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r); ok = document.execCommand('delete'); } } catch (e) { ok = false; }
    if (!ok || valOf(el)) { if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.value = ''; else el.textContent = ''; }
    try { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
    say('Cleared'); place();
  }
  function endHold() { clearTimeout(holdT); btn.classList.remove('hold'); }
  btn.addEventListener('pointerdown', function (e) { if (e.button || e.pointerType === 'touch') return; held = false; heldEl = cur; clearTimeout(holdT); btn.classList.add('hold'); holdT = setTimeout(function () { held = true; btn.classList.remove('hold'); btn.classList.add('clr'); btn.innerHTML = XICO; btn.title = 'Release to clear'; try { var hp = window.hubHaptic || (window.parent && window.parent.hubHaptic); if (hp) hp(12); else if (navigator.vibrate) navigator.vibrate(12); } catch (x) {} }, 220); });
  btn.addEventListener('touchstart', function (e) { pressing = true; e.preventDefault(); if (!btn.__t) { btn.__t = 1; } held = false; heldEl = cur; clearTimeout(holdT); btn.classList.add('hold'); holdT = setTimeout(function () { held = true; btn.classList.remove('hold'); btn.classList.add('clr'); btn.innerHTML = XICO; btn.title = 'Release to clear'; try { var hp = window.hubHaptic || (window.parent && window.parent.hubHaptic); if (hp) hp(12); else if (navigator.vibrate) navigator.vibrate(12); } catch (x) {} }, 220); }, { passive: false });
  btn.addEventListener('touchend', function (e) { e.preventDefault(); pressing = false; endHold(); if (held) { held = false; btn.classList.remove('clr'); btn.title = 'Copy (hold to clear)'; btn.innerHTML = ICON; clearField(); } else doCopy(); }, { passive: false });
  btn.addEventListener('touchcancel', function () { pressing = false; endHold(); held = false; btn.classList.remove('clr'); btn.innerHTML = ICON; });
  btn.addEventListener('pointerup', function (e) { if (e && e.pointerType === 'touch') return; endHold(); });
  btn.addEventListener('pointercancel', function (e) { if (e && e.pointerType === 'touch') return; endHold(); held = false; btn.classList.remove('clr'); btn.innerHTML = ICON; btn.title = 'Copy (hold to clear)'; });
  btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
  btn.addEventListener('click', function (e) {
    e.preventDefault(); e.stopPropagation();
    if (held) { held = false; btn.classList.remove('clr'); btn.title = 'Copy (hold to clear)'; btn.innerHTML = ICON; clearField(); return; }
    doCopy();
  });
  btn.addEventListener('mouseenter', function () { clearTimeout(hideT); });
  btn.addEventListener('mouseleave', function () { schedHide(); });

  document.addEventListener('mouseover', function (e) {
    var t = e.target;
    if (t === btn || (btn.contains && btn.contains(t))) { clearTimeout(hideT); return; }
    var el = pick(t);
    if (el) show(el); else if (cur) schedHide();
  }, true);
  document.addEventListener('focusin', function (e) { if (touchOnly) { var el = pick(e.target); if (el) show(el); } }, true);
  document.addEventListener('focusout', function () { if (touchOnly) schedHide(); }, true);
  document.addEventListener('input', function () { if (cur) place(); }, true);
  window.addEventListener('scroll', function () { if (cur) place(); }, true);
  window.addEventListener('resize', function () { if (cur) place(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) hide(); }, true);
  (document.body || document.documentElement).appendChild(btn);
})();
