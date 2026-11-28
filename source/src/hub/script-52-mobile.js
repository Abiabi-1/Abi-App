// ===== Round 34: quick-add button + pipeline stage jump bar on phones =====
(function () {
  'use strict';
  if (window.__hubMob34) return; window.__hubMob34 = true;
  var mq = function (q) { try { return matchMedia(q).matches; } catch (e) { return false; } };
  // quick add button (opens the same Quick Add as the ＋ in the top bar for the section you are in)
  var fab = document.createElement('button'); fab.id = 'hbFab'; fab.type = 'button'; fab.setAttribute('aria-label', 'Quick add'); fab.title = 'Quick add for this section'; fab.textContent = '+';
  fab.addEventListener('click', function () { var q = document.getElementById('hbQuick'); if (q) q.click(); try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} });
  function mount() { if (document.body && !fab.parentNode) document.body.appendChild(fab); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  // pipeline jump bar
  var T = null;
  function jump() {
    var bd = document.querySelector('#dealsView.dl-board .cm-board'); if (!bd || !mq('(max-width:640px)')) { var o = document.querySelector('.cm-jump'); if (o) o.remove(); return; }
    var cols = Array.prototype.slice.call(bd.querySelectorAll('.cm-col')), bar = bd.parentNode.querySelector(':scope > .cm-jump');
    var sig = cols.map(function (c) { return c.getAttribute('data-col') + ':' + (c.querySelectorAll('.cm-pc').length); }).join('|');
    if (bar && bar.getAttribute('data-sig') === sig) return;
    if (!bar) { bar = document.createElement('div'); bar.className = 'cm-jump'; bd.parentNode.insertBefore(bar, bd); bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var c = bd.querySelector('.cm-col[data-col="' + b.getAttribute('data-c').replace(/"/g, '') + '"]'); if (c && c.offsetWidth) bd.scrollTo({ left: c.offsetLeft - bd.offsetLeft - 2, behavior: 'smooth' }); else try { window.hubLib.toast('No deals in ' + b.getAttribute('data-c')); } catch (x) {} }); bd.addEventListener('scroll', mark, { passive: true }); }
    bar.setAttribute('data-sig', sig);
    bar.innerHTML = cols.map(function (c) { var n = c.querySelectorAll('.cm-pc').length; return '<button type="button" data-c="' + String(c.getAttribute('data-col')).replace(/"/g, '') + '" class="' + (n ? '' : 'zero') + '">' + String(c.getAttribute('data-col')).replace(/</g, '') + '<em>' + n + '</em></button>'; }).join('');
    mark();
  }
  function mark() {
    var bd = document.querySelector('#dealsView.dl-board .cm-board'), bar = bd && bd.parentNode.querySelector(':scope > .cm-jump'); if (!bar) return; var best = null, d = 1e9;
    bd.querySelectorAll('.cm-col').forEach(function (c) { if (!c.offsetWidth) return; var x = Math.abs(c.offsetLeft - bd.offsetLeft - bd.scrollLeft); if (x < d) { d = x; best = c.getAttribute('data-col'); } });
    bar.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-c') === best); });
    var on = bar.querySelector('.on'); if (on) { var l = on.offsetLeft - 20; if (Math.abs(bar.scrollLeft - l) > 80) bar.scrollTo({ left: l, behavior: 'smooth' }); }
  }
  new MutationObserver(function () { clearTimeout(T); T = setTimeout(jump, 200); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', jump); setTimeout(jump, 800);
})();
