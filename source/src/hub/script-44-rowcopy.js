// ===== Round 29: hover copy chips on hub rows (Deals list / cards, Contacts) – number, deal name, notes, email =====
(function () {
  'use strict';
  if (window.__rowCopy) return; window.__rowCopy = true;
  var fl = document.createElement('div'); fl.id = 'hubRowCopy'; fl.setAttribute('role', 'group'); fl.setAttribute('aria-label', 'Copy from this row'); document.body.appendChild(fl);
  var cur = null, hideT = 0;
  function say(m) { try { if (window.hubToast) return window.hubToast(m); var t = document.querySelector('.sf-toast'); if (window.toast) return window.toast(m); } catch (e) {} }
  function copyText(txt, label) {
    txt = String(txt == null ? '' : txt); if (!txt) return;
    function done(ok) { var t = document.createElement('div'); t.className = 'sf-toast'; t.textContent = ok ? label + ' copied' : 'Copy failed'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1400); }
    function fb() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); done(ok); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { done(true); }, fb); return; } } catch (e) {} fb();
  }
  function chipsOf(key) {
    var d = null; try { d = window.hubDeals.deals().list.filter(function (x) { return x.key === key; })[0]; } catch (e) {} if (!d) return [];
    var c = [], nums = (d.numbers || []).filter(Boolean), last = (d.entries || []).filter(function (e) { return e.notes; }).sort(function (a, b) { return b.ts - a.ts; })[0];
    if (nums[0]) c.push(['# Number', nums[0], 'Number']);
    if (nums.length > 1) c.push(['# All numbers', nums.join(' / '), 'Numbers']);
    if (d.name) c.push(['Deal name', d.name, 'Deal name']);
    if (last) c.push(['Latest notes', last.notes, 'Notes']);
    if (d.email) c.push(['✉ Email', d.email, 'Email']);
    return c;
  }
  var ROWS = '#dealsView .dl-tr:not(.dl-th)[data-key], #dealsView .cm-pc[data-key], #dealboardView .dl-tr:not(.dl-th)[data-key], #dealboardView .cm-pc[data-key], #crmView tbody tr[data-a="open"], #crmView .cm-pc[data-id], #ticketsView .tc-card[data-id], #ticketsView tbody tr[data-id], #tasksView .tk-card, #lostView .ld-card, #lostView tbody tr, .kt-pop .kt-row';
  var NUM_RX = /\+?\d[\d\s().-]{5,}\d/, EM_RX = /[^\s@,;:<>()"']+@[^\s@,;:<>()"']+\.[a-z]{2,}/i;
  function scrape(row) {   // Contacts / Tickets / Tasks / Lost rows: copy what the row shows
    var tx = (row.innerText || '').replace(/\s+\n/g, '\n').replace(/[ \t]+/g, ' ').trim(), c = [], nm = row.querySelector('b,strong,.tk-title,.cm-n,td:first-child,h3,h4');
    var n = NUM_RX.exec(tx), e = EM_RX.exec(tx), nmT = nm ? nm.innerText.trim().split('\n')[0] : '';
    if (n) c.push(['# Number', n[0].trim(), 'Number']); if (nmT) c.push(['Name', nmT, 'Name']); if (e) c.push(['✉ Email', e[0], 'Email']);
    var lines = tx.split('\n').map(function (x) { return x.trim(); }).filter(Boolean), long = lines.filter(function (x) { return x.length > 24 && x !== nmT; }).sort(function (a, b) { return b.length - a.length; })[0];
    if (long) c.push(['Notes', long, 'Notes']); c.push(['Everything', lines.join(' · '), 'Row']); return c;
  }
function cpIco(l) {
    var P = { phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>', deal: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>', notes: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>', all: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>', mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>', tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.2"/>' };
    l = String(l || ''); var k = /mail/i.test(l) ? 'mail' : /every|copy note|^row/i.test(l) ? 'all' : /number/i.test(l) ? 'phone' : /deal|name/i.test(l) ? 'deal' : /type/i.test(l) ? 'tag' : 'notes';
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + '</svg>';
  }
  function show(row) {
    var key = row.getAttribute('data-key'), ch = key ? chipsOf(key) : []; if (!ch.length) ch = scrape(row); if (!ch.length) return;
    clearTimeout(hideT); cur = row; fl.innerHTML = ''; ch.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = cpIco(c[0]); b.title = 'Copy ' + c[2].toLowerCase(); b.setAttribute('aria-label', 'Copy ' + c[2].toLowerCase()); b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); copyText(c[1], c[2]); b.classList.add('ok'); setTimeout(function () { b.classList.remove('ok'); }, 900); }); fl.appendChild(b); });
    var r = row.getBoundingClientRect(), top = r.bottom - 26, right = window.innerWidth - r.right + 8;
    // Round 83: never on top of the row's own buttons (Delete / Remove / Edit…): sit left of them, or just above them when they fill the row (phones)
    var act = row.querySelector('.tk-act,.tc-act,.ld-act,.dl-act,.cm-act'), a = act && act.offsetParent ? act.getBoundingClientRect() : null;
    if (a && a.width) { if (a.left - r.left > ch.length * 30 + 24) { right = window.innerWidth - a.left + 8; top = a.bottom - 26; } else top = a.top - 30; }
    fl.style.top = Math.max(4, Math.min(top, window.innerHeight - 28)) + 'px'; fl.style.right = Math.max(8, right) + 'px'; fl.classList.add('show');
  }
  function hide() { hideT = setTimeout(function () { fl.classList.remove('show'); cur = null; }, 160); }
  document.addEventListener('mouseover', function (e) {
    if (e.target.closest && e.target.closest('#hubRowCopy')) { clearTimeout(hideT); return; }
    var row = e.target.closest && e.target.closest(ROWS);
    if (row) { if (row !== cur) show(row); } else if (cur) hide();
  });
  window.addEventListener('scroll', function () { fl.classList.remove('show'); cur = null; }, true);
  var st = document.createElement('style'); st.id = 'hubRowCopyStyle';
  st.textContent = '#hubRowCopy{pointer-events:none;position:fixed;z-index:70;display:none;gap:3px;flex-wrap:nowrap;justify-content:flex-end;max-width:80vw}#hubRowCopy.show{display:flex}@media (hover:none){#hubRowCopy{display:none!important}}' +
    '#hubRowCopy button{pointer-events:auto;border:0;background:rgba(0,0,0,.55);color:#aaa;border-radius:6px;padding:3px 5px;line-height:0;display:inline-flex;cursor:pointer}#hubRowCopy button:hover{color:var(--accent,#e12a39);background:rgba(var(--accent-rgb,225,42,57),.2)}#hubRowCopy button.ok{color:#4ade80}' +
    'html[data-theme=light] #hubRowCopy button{background:#fff;color:#222}';
  document.head.appendChild(st);
})();
