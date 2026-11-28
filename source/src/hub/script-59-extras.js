// ===== Round 35: number menu, calendar, app lock, haptics, share =====
(function () {
  'use strict';
  if (window.hubExtras) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function buzz(ms) { try { if (navigator.vibrate && jget('hub_haptics', true) !== false) navigator.vibrate(ms || 12); } catch (e) {} }
  var css = document.createElement('style');
  css.textContent = '.n59-num{all:unset;cursor:pointer;border-bottom:1px dotted currentColor;color:inherit}.n59-num:focus-visible{outline:2px solid var(--accent,#e12a39);outline-offset:2px}' +
    '.n59-menu{position:fixed;z-index:2147482700;min-width:200px;max-width:calc(100vw - 24px);background:var(--bar,#0a0a0c);color:var(--text,#f4eded);border:1px solid var(--border,rgba(255,255,255,.18));border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.55);padding:6px}' +
    '.n59-menu b{display:block;padding:8px 12px 4px;font-size:.78rem;opacity:.7;font-weight:600}.n59-menu button{all:unset;box-sizing:border-box;display:flex;gap:10px;align-items:center;width:100%;padding:10px 12px;border-radius:9px;font-size:.86rem;cursor:pointer}.n59-menu button:hover,.n59-menu button:focus-visible{background:rgba(var(--accent-rgb,225,42,57),.16)}' +
    '@media (max-width:640px){.n59-menu{left:12px!important;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));top:auto!important;border-radius:18px}.n59-menu button{padding:14px 14px;font-size:.95rem}}' +
    '.cal-ov{position:fixed;inset:0;z-index:2147482600;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px}.cal-sh{background:var(--bar,#0a0a0c);color:var(--text,#f4eded);border:1px solid var(--border,rgba(255,255,255,.16));border-radius:18px;width:min(720px,100%);max-height:calc(100dvh - 24px);overflow:auto;padding:14px 14px 18px;box-sizing:border-box}' +
    '.cal-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}.cal-h b{font-size:1rem}.cal-h button,.cal-act button{font:inherit;font-size:.8rem;padding:6px 12px;border-radius:999px;border:1px solid var(--border,rgba(255,255,255,.2));background:transparent;color:inherit;cursor:pointer}' +
    '.cal-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.cal-w{font-size:.66rem;opacity:.6;text-align:center;padding:2px 0}.cal-d{aspect-ratio:1/1;min-height:44px;border:1px solid var(--border,rgba(255,255,255,.1));border-radius:10px;padding:4px;font-size:.74rem;cursor:pointer;background:transparent;color:inherit;text-align:left;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}.cal-d.o{opacity:.3}.cal-d.t{border-color:var(--accent,#e12a39)}.cal-d.s{background:rgba(var(--accent-rgb,225,42,57),.2)}.cal-d.f{opacity:.45}.cal-d i{display:flex;gap:3px;flex-wrap:wrap;min-height:6px}.cal-d i u{width:6px;height:6px;border-radius:50%;background:var(--accent,#e12a39);text-decoration:none}.cal-d i u.r{background:#fbbf24}.cal-d i u.k{background:#60a5fa}' +
    '.cal-l{margin-top:12px}.cal-l>div{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--border,rgba(255,255,255,.1));font-size:.84rem}.cal-l span{min-width:0;overflow-wrap:anywhere}.cal-l em{font-style:normal;opacity:.6;font-size:.72rem;display:block}' +
    '.lk-ov{position:fixed;inset:0;z-index:2147483000;background:#000;color:#f4eded;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px}.lk-ov h2{margin:0;font-size:1.2rem}.lk-ov input{font:inherit;font-size:1.4rem;letter-spacing:.5em;text-align:center;width:min(240px,80vw);padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:transparent;color:inherit}.lk-ov p{margin:0;font-size:.8rem;opacity:.7;min-height:1em}.lk-ov button,.lk-set button{font:inherit;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:transparent;color:inherit;cursor:pointer}' +
    '#dealsView .cm-board{overscroll-behavior-x:contain}';
  document.head.appendChild(css);

  // ---------- number menu ----------
  var NUM = /(?:\+?960[-\s]?)?\b\d{3}[-\s]?\d{4}\b/g, SKIP = 'A,BUTTON,INPUT,TEXTAREA,SELECT,SCRIPT,STYLE,CANVAS,.n59-num,[contenteditable],.hc-card,.n59-menu';
  function wrap(root) {
    if (!root || !root.querySelectorAll) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentElement; if (!p || !n.nodeValue || n.nodeValue.length < 7) return NodeFilter.FILTER_REJECT; if (p.closest(SKIP)) return NodeFilter.FILTER_REJECT; NUM.lastIndex = 0; return NUM.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } }), list = [], n; while ((n = w.nextNode())) list.push(n);
    list.slice(0, 80).forEach(function (t) { var s = t.nodeValue, f = document.createDocumentFragment(), last = 0, m; NUM.lastIndex = 0; while ((m = NUM.exec(s))) { f.appendChild(document.createTextNode(s.slice(last, m.index))); var b = document.createElement('button'); b.type = 'button'; b.className = 'n59-num'; b.setAttribute('data-n59', m[0]); b.setAttribute('aria-label', 'Number ' + m[0] + ' – open actions'); b.textContent = m[0]; f.appendChild(b); last = m.index + m[0].length; } f.appendChild(document.createTextNode(s.slice(last))); t.parentNode.replaceChild(f, t); });
  }
  var WT = null, VIEWS = ['#recView', '#dealsView', '#crmView', '#ticketsView', '#lostView', '#tkList']; function scan() { VIEWS.forEach(function (q) { var r = document.querySelector(q); if (r && r.offsetParent !== null) wrap(r); }); }
  new MutationObserver(function () { if (!WT) WT = setTimeout(function () { WT = 0; scan(); }, 300); }).observe(document.body, { childList: true, subtree: true });
  function closeMenu() { document.querySelectorAll('.n59-menu').forEach(function (m) { m.remove(); }); }
  function digits(n) { var d = String(n).replace(/\D/g, ''); if (d.length === 7) d = '960' + d; return d; }
  function openNum(btn) {
    closeMenu(); var raw = btn.getAttribute('data-n59'), d = digits(raw), m = document.createElement('div'); m.className = 'n59-menu'; m.setAttribute('role', 'menu');
    var key = null; try { var L = window.hubDeals.deals().list; var s7 = d.slice(-7); L.some(function (x) { if ((x.numbers || []).some(function (q) { return String(q).replace(/\D/g, '').slice(-7) === s7; })) { key = x.key; return true; } }); } catch (e) {}
    m.innerHTML = '<b>' + esc(raw) + '</b><button role="menuitem" data-a="call">📞 Call</button><button role="menuitem" data-a="wa">💬 WhatsApp</button><button role="menuitem" data-a="copy">⧉ Copy number</button>' + (key ? '<button role="menuitem" data-a="log">✦ Log call outcome</button>' : '');
    document.body.appendChild(m); var r = btn.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px'; m.style.top = Math.min(r.bottom + 6, innerHeight - m.offsetHeight - 8) + 'px';
    m.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'); closeMenu(); if (a === 'call') location.href = 'tel:+' + d; else if (a === 'wa') window.open('https://wa.me/' + d, '_blank', 'noopener'); else if (a === 'copy') { try { navigator.clipboard.writeText('+' + d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6)); toast('Number copied'); } catch (x) {} } else if (a === 'log') { try { window.hubCalls.openMenu(btn, key); } catch (x) {} } });
    var f = m.querySelector('button'); if (f) f.focus();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.n59-num'); if (b) { e.preventDefault(); e.stopPropagation(); openNum(b); return; } if (!e.target.closest('.n59-menu')) closeMenu(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  // ---------- calendar ----------
  var CAL = { m: new Date(), sel: null };
  function calData() {
    var ev = {}; function add(k, t, label, sub, key) { if (!k) return; (ev[k] = ev[k] || []).push({ t: t, label: label, sub: sub, key: key }); }
    try { window.hubDeals.deals().list.forEach(function (d) { var f = d.meta && d.meta.follow; if (f) add(String(f).slice(0, 10), 'f', (d.name || '').replace(/^\[[^\]]*\]\s*/, '') || (d.numbers || [])[0], 'Follow-up · ' + (d.stage || ''), d.key); }); } catch (e) {}
    try { window.hubRenew.all().forEach(function (r) { add(String(r.due).slice(0, 10), 'r', r.name, 'Renewal · ' + (r.plan || '') + ' ' + (r.billing || ''), null); }); } catch (e) {}
    try { (jget('followTasks_v1', {}).tasks || []).forEach(function (t) { if (t && !t.done && t.due) add(String(t.due).slice(0, 10), 'k', t.title, 'Task', null); }); } catch (e) {}
    return ev;
  }
  function calHtml() {
    var ev = calData(), y = CAL.m.getFullYear(), mo = CAL.m.getMonth(), first = new Date(y, mo, 1), start = new Date(y, mo, 1 - ((first.getDay() + 1) % 7)), t = ymd(new Date()), h = '<div class="cal-h"><button data-c="prev" aria-label="Previous month">‹</button><b>' + esc(first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })) + '</b><span><button data-c="today">Today</button> <button data-c="next" aria-label="Next month">›</button> <button data-c="x" aria-label="Close">✕</button></span></div><div class="cal-g">';
    ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(function (w) { h += '<div class="cal-w">' + w + '</div>'; });
    for (var i = 0; i < 42; i++) { var d = new Date(start.getTime() + i * 864e5), k = ymd(d), e = ev[k] || [], seen = {}; h += '<button type="button" class="cal-d' + (d.getMonth() !== mo ? ' o' : '') + (k === t ? ' t' : '') + (k === CAL.sel ? ' s' : '') + (d.getDay() === 5 ? ' f' : '') + '" data-day="' + k + '"><span>' + d.getDate() + '</span><i>' + e.filter(function (x) { if (seen[x.t]) return false; seen[x.t] = 1; return true; }).map(function (x) { return '<u class="' + x.t + '"></u>'; }).join('') + (e.length > 1 ? '<small>' + e.length + '</small>' : '') + '</i></button>'; }
    h += '</div><p class="in-note" style="font-size:.7rem;opacity:.65;margin:8px 0 0">Red = follow-up · yellow = renewal · blue = task. Fridays are dimmed (day off).</p><div class="cal-l">' + (CAL.sel ? ((ev[CAL.sel] || []).map(function (x) { return '<div><span>' + esc(x.label) + '<em>' + esc(x.sub) + '</em></span>' + (x.key ? '<button type="button" data-open="' + esc(x.key) + '" style="font:inherit;font-size:.76rem;padding:5px 12px;border-radius:999px;border:1px solid var(--border,rgba(255,255,255,.2));background:transparent;color:inherit;cursor:pointer">Open</button>' : '') + '</div>'; }).join('') || '<div><span>Nothing planned on ' + esc(CAL.sel) + '</span></div>') : '<div><span>Tap a day to see what is planned.</span></div>') + '</div>';
    return h;
  }
  function openCal() {
    var o = document.querySelector('.cal-ov'); if (o) o.remove(); o = document.createElement('div'); o.className = 'cal-ov'; o.innerHTML = '<div class="cal-sh" role="dialog" aria-label="Calendar"></div>'; document.body.appendChild(o); var sh = o.firstChild;
    function draw() { sh.innerHTML = calHtml(); }
    draw(); o.addEventListener('click', function (e) { if (e.target === o) return o.remove(); var b = e.target.closest('[data-c],[data-day],[data-open]'); if (!b) return; if (b.hasAttribute('data-day')) CAL.sel = b.getAttribute('data-day'); else if (b.hasAttribute('data-open')) { var k = b.getAttribute('data-open'); o.remove(); try { window.hubRecord.open('d', k); } catch (x) {} return; } else { var c = b.getAttribute('data-c'); if (c === 'x') return o.remove(); if (c === 'prev') CAL.m = new Date(CAL.m.getFullYear(), CAL.m.getMonth() - 1, 1); else if (c === 'next') CAL.m = new Date(CAL.m.getFullYear(), CAL.m.getMonth() + 1, 1); else { CAL.m = new Date(); CAL.sel = ymd(new Date()); } } draw(); });
    document.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { o.remove(); document.removeEventListener('keydown', esc2); } });
  }

  // ---------- app lock ----------
  var LK = 'hub_lock_v1';
  function hash(pin, salt) { var enc = new TextEncoder().encode(salt + ':' + pin); return crypto.subtle.digest('SHA-256', enc).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return pad(0) + x.toString(16).padStart(2, '0'); }).join(''); }); }
  var lockedAt = 0, hiddenAt = 0;
  function showLock() {
    var c = jget(LK, null); if (!c || !c.h || document.querySelector('.lk-ov')) return; var o = document.createElement('div'); o.className = 'lk-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'App locked');
    o.innerHTML = '<h2>Locked</h2><input type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="PIN" placeholder="••••"><p></p><button type="button">Unlock</button>'; document.body.appendChild(o); var i = o.querySelector('input'), p = o.querySelector('p'); setTimeout(function () { i.focus(); }, 50);
    function go() { hash(i.value, c.s).then(function (h) { if (h === c.h) { o.remove(); } else { p.textContent = 'Wrong PIN'; i.value = ''; buzz(40); } }); }
    o.querySelector('button').addEventListener('click', go); i.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  }
  function lockPanel() {
    var c = jget(LK, null), o = document.createElement('div'); o.className = 'cal-ov'; o.innerHTML = '<div class="cal-sh lk-set" role="dialog" aria-label="App lock"><div class="cal-h"><b>App lock</b><button data-x aria-label="Close">✕</button></div><p style="font-size:.84rem;line-height:1.5;margin:0 0 10px">' + (c && c.h ? 'App lock is <b>on</b>. The screen locks when you come back after ' + (c.m || 2) + ' minute' + ((c.m || 2) === 1 ? '' : 's') + ' away.' : 'Hide the app behind a PIN when you leave it for a while.') + ' This only covers the screen on this device – it does not encrypt your data.</p><input type="password" inputmode="numeric" maxlength="8" placeholder="New PIN (4–8 digits)" style="font:inherit;width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,.2));background:transparent;color:inherit"><label style="display:block;font-size:.8rem;margin:10px 0">Lock after <select data-m style="font:inherit;background:transparent;color:inherit;border:1px solid var(--border,rgba(255,255,255,.2));border-radius:8px;padding:4px"><option value="1">1 min</option><option value="2" selected>2 min</option><option value="5">5 min</option><option value="15">15 min</option><option value="0">Immediately</option></select> away</label><p data-msg style="font-size:.78rem;min-height:1em;margin:0 0 8px"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button data-save>Save PIN</button>' + (c && c.h ? '<button data-off>Turn off</button><button data-now>Lock now</button>' : '') + '</div></div>';
    document.body.appendChild(o); var i = o.querySelector('input'), sel = o.querySelector('[data-m]'), msg = o.querySelector('[data-msg]'); if (c && c.m != null) sel.value = String(c.m);
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) return o.remove(); if (e.target.hasAttribute('data-save')) { if (!/^\d{4,8}$/.test(i.value)) { msg.textContent = 'Use 4 to 8 digits.'; return; } var s = Math.random().toString(36).slice(2); hash(i.value, s).then(function (h) { localStorage.setItem(LK, JSON.stringify({ s: s, h: h, m: +sel.value })); toast('App lock on'); o.remove(); }); } else if (e.target.hasAttribute('data-off')) { localStorage.removeItem(LK); toast('App lock off'); o.remove(); } else if (e.target.hasAttribute('data-now')) { o.remove(); showLock(); } });
  }
  document.addEventListener('visibilitychange', function () { var c = jget(LK, null); if (!c || !c.h) return; if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && (Date.now() - hiddenAt) >= (c.m || 0) * 6e4) showLock(); });
  try { if (jget(LK, null) && jget(LK, null).h) showLock(); } catch (e) {}

  // ---------- haptics ----------
  document.addEventListener('hubcalls', function () { buzz(14); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-hc-oc],.tk-chk,[data-a="done"]')) buzz(10); }, true);

  var items = window.hubToolsItems = window.hubToolsItems || [];
  items.push({ label: 'Calendar', icon: '▦', fn: openCal }); items.push({ label: 'App lock', icon: '✱', fn: lockPanel });
  window.hubExtras = { openCal: openCal, calData: calData, lockPanel: lockPanel, showLock: showLock, openNum: openNum, wrap: wrap, scan: scan, buzz: buzz };
})();
