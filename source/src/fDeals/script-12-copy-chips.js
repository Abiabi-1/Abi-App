// ===== Round 29: hover copy chips on every Deals Tracker entry (number / all numbers / deal name / notes / email / everything) =====
(function () {
  'use strict';
  if (window.__dealCopyChips) return; window.__dealCopyChips = true;
  function say(m) { try { toast(m); } catch (e) {} }
  function copyText(txt, label) {
    txt = String(txt == null ? '' : txt); if (!txt) return say('Nothing to copy');
    function fb() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); say(ok ? label + ' copied' : 'Copy failed'); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { say(label + ' copied'); }, fb); return; } } catch (e) {} fb();
  }
  function chipsFor(d) {
    var c = [];
    if (d.number && /^(https?:\/\/|www\.)/i.test(d.number)) c.push(['↗ HubSpot link', d.number, 'HubSpot link']);
    if (d.deal) c.push(['Deal name', d.deal, 'Deal name']);
    if (d.notes) c.push(['Notes', d.notes, 'Notes']);
    var all = [d.deal, d.notes].filter(Boolean).join(' · '); c.push(['Everything', all, 'Deal']);
    return c;
  }
function cpIco(l) {
    var P = { phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>', deal: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>', notes: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>', all: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>', mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>', tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.2"/>' };
    l = String(l || ''); var k = /mail/i.test(l) ? 'mail' : /every|copy note|^row/i.test(l) ? 'all' : /number/i.test(l) ? 'phone' : /deal|name/i.test(l) ? 'deal' : /type/i.test(l) ? 'tag' : 'notes';
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + '</svg>';
  }
  var prev = render;
  render = function () {
    var r = prev.apply(this, arguments);
    try {
      var list = dayList(); document.querySelectorAll('#entries .entry').forEach(function (en, i) {
        var d = list[i]; if (!d || en.querySelector('.entry-cp')) return;
        var box = document.createElement('span'); box.className = 'entry-cp'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Copy from this deal');
        chipsFor(d).forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'cp-chip'; b.title = 'Copy ' + c[2].toLowerCase(); b.setAttribute('aria-label', 'Copy ' + c[2].toLowerCase()); b.innerHTML = cpIco(c[0]); b.addEventListener('click', function (e) { e.stopPropagation(); copyText(c[1], c[2]); b.classList.add('ok'); setTimeout(function () { b.classList.remove('ok'); }, 900); }); box.appendChild(b); });
        var tg = document.createElement('button'); tg.type = 'button'; tg.className = 'entry-cpt'; tg.title = 'Copy…'; tg.setAttribute('aria-label', 'Copy options'); tg.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'; tg.addEventListener('click', function () { en.classList.toggle('cp-open'); });
        en.appendChild(box); en.insertBefore(tg, en.querySelector('.entry-actions'));
      });
    } catch (e) {}
    return r;
  };
  var st = document.createElement('style');
  st.textContent = '.entry{position:relative;padding-bottom:22px}' +
    '.entry-cp{display:flex;position:absolute;right:10px;bottom:3px;z-index:6;gap:3px;flex-wrap:nowrap;justify-content:flex-end;max-width:calc(100% - 20px);opacity:0;pointer-events:none;transition:opacity .15s}' +
    '.entry:hover .entry-cp,.entry:focus-within .entry-cp{opacity:1;pointer-events:auto}' +
    '.cp-chip{border:0;background:transparent;color:#888;border-radius:6px;padding:2px 5px;line-height:0;cursor:pointer;display:inline-flex;align-items:center}' +
    '.cp-chip:hover{color:var(--accent,#e12a39);background:rgba(var(--accent-rgb,225,42,57),.14)}' +
    '.cp-chip.ok{color:var(--green,#4ade80)}' +
    '.entry-cpt{display:none;background:transparent;border:none;color:#888;cursor:pointer;padding:5px 6px;border-radius:6px}@media (hover:none){.entry-cpt{display:inline-flex}.entry-cp{opacity:0;pointer-events:none}.entry.cp-open .entry-cp{opacity:1;pointer-events:auto}}';
  document.head.appendChild(st);
  try { render(); } catch (e) {}
})();
