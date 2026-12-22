// ===== Deals as the parent section: Contacts, Tickets, Won Deals and Lost Deals live under it =====
// Visual/navigation only: the four top-bar tabs are hidden by CSS (they still exist, so the side menu, search, order and
// every hubShow() route keep working). The Deals tab stays highlighted while you are inside any of them, and the
// Won Deals / Lost Deals pages get a slim trail bar with a way back.
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var CHILD = { crm: 1, tickets: 1, deals: 1, lost: 1 };
  var TRAIL = { deals: 'Won Deals', lost: 'Lost Deals' };
  var quiet = false;   // R379: hubShow runs mark + trail together and sends ONE resize (each resize wakes ~45 listeners)
  function trail(cur) {
    var nb = $('noticeBar');
    if (!nb) { var bar = $('bar'); if (!bar) return; nb = document.createElement('div'); nb.id = 'noticeBar'; bar.parentNode.insertBefore(nb, bar.nextSibling); }
    var t = $('hbTrail');
    if (!t) { t = document.createElement('div'); t.id = 'hbTrail'; t.className = 'hb-trail'; nb.insertBefore(t, nb.firstChild); }
    if (!TRAIL[cur]) { t.style.display = 'none'; t.innerHTML = ''; }
    else {
      t.style.display = '';
      t.innerHTML = '<button type="button" class="hb-back" data-sub="dealboard" aria-label="Back to Deals">‹ Deals</button><span class="hb-sep"></span>' +
        '<button type="button" data-sub="deals" class="' + (cur === 'deals' ? 'on' : '') + '">Won Deals</button><button type="button" data-sub="lost" class="' + (cur === 'lost' ? 'on' : '') + '">Lost Deals</button>';
    }
    if (!quiet) window.dispatchEvent(new Event('resize'));
  }
  function mark(cur) {
    var d = document.querySelector('#tabScroll .tab[data-t="dealboard"]');
    Array.prototype.forEach.call(document.querySelectorAll('#tabScroll .tab'), function (x) { if (CHILD[x.dataset.t]) x.classList.remove('active'); });
    if (d && CHILD[cur]) d.classList.add('active');
    if (!quiet) window.dispatchEvent(new Event('resize'));
  }
  function init() {
    var prev = window.hubShow; if (typeof prev !== 'function') return;
    window.hubShow = function (w) { var r = prev.apply(this, arguments); var c = window.current || w; quiet = true; try { mark(c); trail(c); } catch (e) {} quiet = false; try { window.dispatchEvent(new Event('resize')); } catch (e) {} return r; };
    var s = document.createElement('style'); s.id = 'subnavStyle';
    s.textContent = '#bar .tab[data-t="crm"],#bar .tab[data-t="tickets"],#bar .tab[data-t="deals"],#bar .tab[data-t="lost"]{display:none!important}' +
      '.hl-rec{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:-4px 0 14px}.hl-rec span{font:600 .66rem var(--dv-mono,monospace);letter-spacing:.1em;text-transform:uppercase;color:var(--text3,var(--text2));margin-right:4px}' +
      '.hl-rec button,.hb-trail button{font:600 .76rem inherit;font-family:inherit;background:var(--chip-bg,rgba(255,255,255,.04));color:var(--text2);border:1px solid var(--border);border-radius:999px;padding:6px 14px;min-height:32px;cursor:pointer;transition:background .2s,border-color .2s,color .2s}' +
      '.hl-rec button:hover,.hb-trail button:hover{border-color:var(--border-strong,var(--accent));color:var(--text)}.hb-trail button.on{color:var(--accent);border-color:rgba(var(--accent-rgb),.4);background:rgba(var(--accent-rgb),.12)}' +
      '.hb-trail{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 18px;background:var(--bar);border-bottom:1px solid var(--border)}.hb-trail .hb-back{color:var(--text);font-weight:700}.hb-sep{width:1px;height:18px;background:var(--border)}' +
      '@media(max-width:640px){.hb-trail{padding:8px 12px}}';
    document.head.appendChild(s);
    mark(window.current || 'day'); trail(window.current || 'day');
  }
  window.addEventListener('load', function () { setTimeout(init, 700); });
})();
