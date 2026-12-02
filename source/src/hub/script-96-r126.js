// ===== Round 126: Settings card "Rocket" – animation, sound and vibration switches for the rocket that lands on the Day End moon =====
(function () {
  'use strict';
  var D = document, KEY = 'hub_r126_cfg';
  function $(i) { return D.getElementById(i); }
  function cfg() { var c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} return { fx: c.fx !== false, sound: c.sound !== false, vib: c.vib !== false }; }
  function set(k, v) { var c = cfg(); c[k] = v; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function sw(k, label) { var c = cfg(); return '<div class="st6-d" style="margin:8px 0 2px">' + label + '</div><div class="r101-days"><button type="button" data-r126="' + k + '" data-v="1" class="' + (c[k] ? 'on' : '') + '">On</button><button type="button" data-r126="' + k + '" data-v="0" class="' + (c[k] ? '' : 'on') + '">Off</button></div>'; }
  function cardHtml() { return '<h5>Rocket</h5><p class="st6-d">A small rocket flies from the Add button to the Day End moon when you add an entry. Not on days off.</p>' + sw('fx', 'Rocket animation') + sw('sound', 'Sound (very soft)') + sw('vib', 'Vibration (not on iPhone browsers)') + '<div class="r101-days" style="margin-top:10px"><button type="button" data-r126="try">Try sound</button></div>'; }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r126Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r126Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r126]'); if (!b) return; var a = b.getAttribute('data-r126'); e.preventDefault();
    if (a === 'try') { try { var w = $('fDay').contentWindow; if (w.__r126) w.__r126.sound(); } catch (x) {} return; }
    set(a, b.getAttribute('data-v') === '1'); var c = $('r126Card'); if (c) c.innerHTML = cardHtml();
  }, true);
  setInterval(function () { if (!D.hidden) place(); }, 1200);
  window.hubR126 = { cfg: cfg, set: set };
})();
