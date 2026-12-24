// ===== Round 126: Settings card "Rocket" – animation, sound and vibration switches for the rocket that lands on the Day End moon =====
(function () {
  'use strict';
  var D = document, KEY = 'hub_r126_cfg';
  function $(i) { return D.getElementById(i); }
  function cfg() { var c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} return { fx: c.fx !== false, sound: c.sound !== false, vib: c.vib !== false, howl: c.howl !== false, met: c.met !== false, dka: c.dka !== false, brk: c.brk !== false, msz: (parseFloat(c.msz) >= 0.3 && parseFloat(c.msz) <= 1) ? parseFloat(c.msz) : 0.62 }; }
  function set(k, v) { var c = cfg(); c[k] = v; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function sw(k, label) { var c = cfg(); return '<div class="st6-d" style="margin:8px 0 2px">' + label + '</div><div class="r101-days"><button type="button" data-r126="' + k + '" data-v="1" class="' + (c[k] ? 'on' : '') + '">On</button><button type="button" data-r126="' + k + '" data-v="0" class="' + (c[k] ? '' : 'on') + '">Off</button></div>'; }
  function r300Html() { try { var w = D.getElementById('fDay').contentWindow.__r300; return '<h5 style="margin-top:14px">Points and moon cards</h5>' + w.summaryHtml(); } catch (e) { return ''; } }   // R300
  function cardHtml() { return '<h5>Rocket</h5><p class="st6-d">A small rocket flies from the Add button to the Day End moon when you add an entry. Not on days off.</p>' + sw('fx', 'Rocket animation') + sw('sound', 'Sound (very soft)') + sw('howl', 'Wolf howl (Hati at stage 4 and 5: soft and far away, at most once in five minutes)') + sw('vib', 'Vibration (not on iPhone browsers)') + sw('met', 'Counter meteor (the moon counter turns into a meteor after its hover card closes)') + sw('dka', 'Desktop asteroid and moonlets (computer only: the asteroid and the goal moonlets orbit the Day End moon and can be dragged, flicked and slingshot; Ctrl sends them home)') + sw('brk', 'Break through on scroll (computer only: a thrown meteor bounces once on the top or bottom edge, then breaks through and rides with the page)') + '<div class="st6-d" style="margin:8px 0 2px">Meteor size on the computer (' + Math.round(cfg().msz * 100) + '%)</div><input type="range" min="30" max="100" step="1" value="' + Math.round(cfg().msz * 100) + '" data-r293sz="1" style="width:100%;max-width:320px"><div class="r101-days" style="margin-top:10px"><button type="button" data-r126="try">Try sound</button></div>' + r300Html(); }
  function tkOn() { try { return localStorage.getItem('hub_r266_tkask') !== '0'; } catch (e) { return true; } }   // R266
  function tkHtml() { var on = tkOn(); return '<h5>Ticket times</h5><p class="st6-d">When you press Start, Pause or Finish on a ticket, a small box asks for the time first. Finishing a ticket also sends a rocket, one tier higher for every ticket finished that day.</p><div class="r101-days"><button type="button" data-r266="1" class="' + (on ? 'on' : '') + '">Ask for the time</button><button type="button" data-r266="0" class="' + (on ? '' : 'on') + '">Do it at once</button></div>'; }
  function placeTk() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r266Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r266Card'; c.className = 'r86-card r88-card'; c.innerHTML = tkHtml(); cards.appendChild(c); }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r266]'); if (!b) return; e.preventDefault(); try { localStorage.setItem('hub_r266_tkask', b.getAttribute('data-r266')); } catch (x) {} var c = $('r266Card'); if (c) c.innerHTML = tkHtml(); }, true);
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r126Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r126Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r126]'); if (!b) return; var a = b.getAttribute('data-r126'); e.preventDefault();
    if (a === 'try') { try { var w = $('fDay').contentWindow; if (w.__r126) w.__r126.sound(); } catch (x) {} return; }
    set(a, b.getAttribute('data-v') === '1'); var c = $('r126Card'); if (c) c.innerHTML = cardHtml();
  }, true);
  D.addEventListener('change', function (e) { var t = e.target; if (!t || !t.getAttribute || !t.getAttribute('data-r293sz')) return; set('msz', Math.max(0.3, Math.min(1, (parseFloat(t.value) || 62) / 100))); var c = $('r126Card'); if (c) c.innerHTML = cardHtml(); }, true);
  setInterval(function () { if (!D.hidden) { place(); placeTk(); } }, 1200);
  window.hubR126 = { cfg: cfg, set: set };
})();
