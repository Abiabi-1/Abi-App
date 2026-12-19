// ===== Round 312: number nudge (V301 #6 / V302 #40): a changed counter rises 3 px and fades in over 0.18 s instead of snapping. Only watches the menu, the top bar and the shop. =====
(function () {
  var D = document, SEL = '.nv-i em, .badge, #r312Shop .r312-pl b, .rk-count b'; if (window.hubR312sm) return;
  var last = new WeakMap();
  function nudge(el) { if (!el || !el.matches || !el.matches(SEL)) return; var t = (el.textContent || '').trim(); if (!/^[\d,.\s]+$/.test(t)) return; var p = last.get(el); last.set(el, t); if (p == null || p === t) return; el.classList.remove('r312-nu'); void el.offsetWidth; el.classList.add('r312-nu'); }
  function up(n) { var e = n && (n.nodeType === 3 ? n.parentElement : n); while (e && e !== D.body) { if (e.matches && e.matches(SEL)) return e; e = e.parentElement; } return null; }
  function seed(root) { try { [].forEach.call(root.querySelectorAll(SEL), function (e) { last.set(e, (e.textContent || '').trim()); }); } catch (e) {} }
  function watch(root) { if (!root || root.__r312sm) return; root.__r312sm = 1; seed(root); new MutationObserver(function (ms) { var seen = []; ms.forEach(function (m) { var e = up(m.target); if (e && seen.indexOf(e) < 0) seen.push(e); }); seen.forEach(nudge); }).observe(root, { childList: true, characterData: true, subtree: true }); }
  function go() { ['navDrawer', 'bar', 'r312Shop'].forEach(function (id) { watch(D.getElementById(id)); }); }
  go(); setInterval(go, 3000);
  window.hubR312sm = { nudge: nudge };
})();
