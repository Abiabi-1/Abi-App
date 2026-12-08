// ===== Round 101: "Days off" setting + off-day markers, and the nav focus clean-up that keeps the white pill away =====
(function () {
  'use strict';
  if (window.__r101) return; window.__r101 = true;
  var D = document, $ = function (i) { return D.getElementById(i); };
  function off(k) { try { return !!(window.hubOff && window.hubOff.isOff(k)); } catch (e) { return false; } }
  // ---------------------------------------------------------------- off-day markers
  function mark() {
    if (D.hidden) return;
    Array.prototype.forEach.call(D.querySelectorAll('#tasksView .tk-dc[data-day]:not([data-day=""])'), function (b) { var o = off(b.getAttribute('data-day')); if (b.classList.contains('r101-off') !== o) b.classList.toggle('r101-off', o); });
    try { var f = $('fDay'), d = f && f.contentDocument; if (d && d.body) { var inp = d.getElementById('dayPick'), lab = d.getElementById('dateLabel'), v = inp && inp.value; if (lab) { var t = d.getElementById('r101Tag'), o2 = !!v && off(v); if (o2 && !t) { t = d.createElement('span'); t.id = 'r101Tag'; t.className = 'r101-tag'; t.textContent = 'Day off'; lab.parentNode.insertBefore(t, lab.nextSibling); } else if (!o2 && t) t.remove(); } } } catch (e) {}
  }
  setInterval(mark, 1500); setTimeout(mark, 1200);
  // ---------------------------------------------------------------- Settings → Overview card
  function names() { return window.hubOff ? window.hubOff.names : []; }
  function cardHtml() { var on = window.hubOff ? window.hubOff.days() : [5], N = names(); return '<h5>Days off</h5><p class="st6-d">Days you normally do not work. They never break a streak, get no reminders, and are skipped by “every day” tasks. You can still add anything to them.</p><div class="r101-days">' + N.map(function (n, i) { return '<button type="button" data-r101d="' + i + '" class="' + (on.indexOf(i) >= 0 ? 'on' : '') + '" aria-pressed="' + (on.indexOf(i) >= 0 ? 'true' : 'false') + '">' + n.slice(0, 3) + '</button>'; }).join('') + '</div>'; }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r101Off'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r101Off'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  setInterval(function () { if (!D.hidden) place(); }, 900);
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r101d]'); if (!b || !window.hubOff) return; var i = +b.getAttribute('data-r101d'), a = window.hubOff.days().slice(), at = a.indexOf(i);
    if (at >= 0) a.splice(at, 1); else a.push(i); a.sort(); window.hubOff.set(a); var c = $('r101Off'); if (c) c.innerHTML = cardHtml(); try { window.hubToday.paint(); } catch (x) {} mark();
  });
  // ---------------------------------------------------------------- white pill: nothing in the navigation can hold focus after a click, and any leftover ring is cleared
  D.addEventListener('mousedown', function (e) { var t = e.target.closest && e.target.closest('#bar .tab,#bar button,#dock49 button,.tc-seg button,.tk-seg button,.ld-seg button,#r83Sub button,.tt-row button,.i2-seg button'); if (t && e.button === 0) e.preventDefault(); }, true);   // a mouse click never gives these focus (keyboard Tab still does, with a glow)
  function clean() {
    try {
      Array.prototype.forEach.call(D.querySelectorAll('#bar .tab:not(.active),#dock49 .dk-i:not(.on),.tc-seg button:not(.on),.tk-seg button:not(.on),.ld-seg button:not(.on),#r83Sub button:not(.on)'), function (el) {
        var cs = getComputedStyle(el), ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopColor !== 'rgba(0, 0, 0, 0)' && cs.borderTopStyle !== 'none') || /inset 0px 0px 0px [1-9]/.test(cs.boxShadow);
        if (ring) { el.style.setProperty('outline', '0', 'important'); el.style.setProperty('border-color', 'transparent', 'important'); el.style.setProperty('box-shadow', 'none', 'important'); }
      });
      var a = D.activeElement; if (a && a !== D.body && a.closest && a.closest('#bar,#dock49') && !a.matches(':focus-visible')) a.blur();
    } catch (e) {}
  }
  function wrap() { var orig = window.hubShow; if (typeof orig !== 'function' || orig.__r101) return; var w = function () { var r = orig.apply(this, arguments); setTimeout(clean, 40); setTimeout(clean, 400); return r; }; w.__r101 = 1; window.hubShow = w; }
  setTimeout(wrap, 2600); setTimeout(wrap, 7000); setInterval(clean, 4000);
  window.hubR101 = { mark: mark, clean: clean };
})();
