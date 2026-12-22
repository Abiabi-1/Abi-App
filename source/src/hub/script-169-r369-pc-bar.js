// ===== Round 369: narrow PC window - keep the open section's tab in view in the sliding bottom bar.
(function () {
  var W = window; if (W.hubR369) return;
  function go() { try { if (!document.documentElement.classList.contains('r346pc')) return; var on = document.querySelector('#dock49 .dk-sc .dk-i.on'), sc = document.querySelector('#dock49 .dk-sc'); if (!on || !sc) return; var a = on.offsetLeft, b = a + on.offsetWidth; if (a < sc.scrollLeft + 4 || b > sc.scrollLeft + sc.clientWidth - 4) sc.scrollTo({ left: Math.max(0, a - (sc.clientWidth - on.offsetWidth) / 2), behavior: 'smooth' }); } catch (e) {} }
  setInterval(go, 700); document.addEventListener('click', function () { setTimeout(go, 150); }, true);
  W.hubR369 = { go: go, version: 1 };
})();
