// Round 52: stage tab strip for boards (phone) – follows the swipe, jumps on tap; type tab strip keeps its active tab in view.
(function () {
  'use strict';
  var VIEWS = ['ticketsView'];   // Deals already has its own stage jump chips (.cm-jump)
  function phone() { return window.matchMedia && window.matchMedia('(max-width:820px)').matches; }
  function cnt(col) { return col.querySelectorAll('.cm-pc').length; }
  function nm(col) { var b = col.querySelector('.cm-colh b'); return b ? b.textContent : (col.getAttribute('data-col') || ''); }
  function build(v) {
    var board = v.querySelector('.cm-board'); if (!board) return;
    var old = v.querySelector('.stt52');
    var cols = [].slice.call(board.querySelectorAll(':scope>.cm-col'));
    var sig = cols.map(function (c) { return nm(c) + ':' + cnt(c); }).join('|');
    if (old && old.getAttribute('data-sig') === sig && old.nextElementSibling === board) return;
    if (old) old.remove();
    var s = document.createElement('div'); s.className = 'stt52'; s.setAttribute('data-sig', sig); s.setAttribute('role', 'tablist');
    s.innerHTML = cols.map(function (c, i) { return '<button type="button" role="tab" data-i="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + nm(c).replace(/</g, '&lt;') + '<em>' + cnt(c) + '</em></button>'; }).join('');
    board.parentNode.insertBefore(s, board);
    function mark(i) { [].forEach.call(s.children, function (b, k) { b.classList.toggle('on', k === i); }); var b = s.children[i]; if (b && s.scrollTo) s.scrollTo({ left: b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }
    s.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (!b) return; var c = cols[+b.getAttribute('data-i')]; if (!c) return; board.scrollTo({ left: c.offsetLeft - board.offsetLeft - (board.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); mark(+b.getAttribute('data-i')); });
    var tm; board.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(function () { var mid = board.scrollLeft + board.clientWidth / 2, best = 0, bd = 1e9; cols.forEach(function (c, i) { var d = Math.abs(c.offsetLeft - board.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }); mark(best); }, 60); }, { passive: true });
  }
  function typeTabs(v) { var on = v.querySelector('.tt-row:not(.tt-sub) .tt-chip.on'); if (on && on.scrollIntoView) { var r = on.parentNode; r.scrollLeft = on.offsetLeft - (r.clientWidth - on.offsetWidth) / 2; } }
  function run(v) { try { if (phone()) build(v); else { var o = v.querySelector('.stt52'); if (o) o.remove(); } typeTabs(v); } catch (e) {} }
  function init() {
    VIEWS.forEach(function (id) {
      var v = document.getElementById(id); if (!v) return;
      var busy = false, mo = new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { busy = false; run(v); }, 30); });
      mo.observe(v, { childList: true, subtree: true });
      run(v);
    });
    window.addEventListener('resize', function () { VIEWS.forEach(function (id) { var v = document.getElementById(id); if (v) run(v); }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
