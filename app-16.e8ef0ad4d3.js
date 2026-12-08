// ===== Round 103: app changes stay out of the Day End report unless you allow them (Settings → Overview) =====
(function () {
  'use strict';
  if (window.__r103) return; window.__r103 = true;
  var D = document, $ = function (i) { return D.getElementById(i); }, KEY = 'hub_r103_today';
  function on() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function set(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  window.hubToDay = { on: on, set: set, key: KEY };   // default OFF: stage / link changes made in the app (Tasks fix lists, Deals board) never write a Day End entry
  function cardHtml() { var o = on(); return '<h5>App changes and Day End</h5><p class="st6-d">Day End is your own report. A deal stage or HubSpot link you change in the app (Tasks fix lists, Deals board) stays in the app and does not add a line to Day End. Turn this on only if you want those changes written into today’s Day End as well.</p><div class="r101-days"><button type="button" data-r103="0" class="' + (o ? '' : 'on') + '">Keep out of Day End</button><button type="button" data-r103="1" class="' + (o ? 'on' : '') + '">Also write to Day End</button></div>'; }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r103Day'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r103Day'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  setInterval(function () { if (!D.hidden) place(); }, 900);
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r103]'); if (!b) return; set(b.getAttribute('data-r103') === '1'); var c = $('r103Day'); if (c) c.innerHTML = cardHtml(); });
  // ---------------------------------------------------------------- clean-up: lines the app wrote into Day End move into the app (stage / link kept), then leave Day End
  var RX = /^(?:Stage set to (.+) \(from Tasks\)|HubSpot link added \(from Tasks\)|Stage changed from (?:.+) to (.+) \(Deals board\))$/;
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function sweep() {
    try {
      if (on() || !window.hubDeals || !window.hubDeals.appStage) return;
      var f = $('fDay'), w = f && f.contentWindow; if (!w || !w.__hubRemoveTask) return; var days = w.eval('typeof days!=="undefined"?days:null'); if (!days) return;
      var hit = [];
      Object.keys(days).forEach(function (k) { var hrs = (days[k] || {}).hours || {}; Object.keys(hrs).forEach(function (hk) { ((hrs[hk] || {}).tasks || []).forEach(function (t, ti) { var n = String((t && t.notes) || ''); var m = t && RX.exec(n); if (m) hit.push({ day: k, hk: hk, entry: t, stage: m[1] || m[2] || '', i: ti }); }); }); });
      if (!hit.length) return;
      try { window.hubSafety && window.hubSafety.guard('Clean-up of app lines in Day End'); } catch (e) {}
      var gone = []; try { gone = JSON.parse(localStorage.getItem('hub_r103_removed') || '[]'); } catch (e) {}
      hit.forEach(function (h) { gone.push({ day: h.day, hk: h.hk, entry: h.entry, at: Date.now() }); });
      try { localStorage.setItem('hub_r103_removed', JSON.stringify(gone.slice(-500))); } catch (e) {}
      hit.forEach(function (h) { w.__hubRemoveTask({ day: h.day, hk: h.hk, entry: h.entry }); });
      var L = window.hubDeals.deals().list, n = 0;
      hit.sort(function (a, b) { return (a.day + a.hk) < (b.day + b.hk) ? -1 : 1; }).forEach(function (h) {
        var nm = String(h.entry.deal || '').trim().toLowerCase(), num = String(h.entry.number || ''), c = L.filter(function (d) { return String(d.name || '').trim().toLowerCase() === nm; }), d = c.filter(function (x) { return digits(num) && (x.numbers || []).some(function (z) { return digits(z) === digits(num); }); })[0] || c[0];
        if (!d) return; var ts = h.entry.at || ((Date.parse(h.day + 'T' + h.hk.slice(0, 2) + ':00:00') || Date.now()) + (h.i || 0));   // same order as the removed line had among that hour's entries
        if (/^https?:\/\//i.test(num) && !h.stage) window.hubDeals.appLink(d.key, num, true); else if (h.stage) window.hubDeals.appStage(d.key, h.stage, ts, true); n++;
      });
      try { window.hubLib.toast('Moved ' + hit.length + ' app change' + (hit.length > 1 ? 's' : '') + ' out of Day End (stages and links kept)'); } catch (e) {}
    } catch (e) {}
  }
  setTimeout(sweep, 6000); setTimeout(sweep, 15000);
  window.hubR103 = { sweep: sweep };
})();
