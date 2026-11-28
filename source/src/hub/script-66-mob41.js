// ===== Round 41: mobile/desktop speed pack – bottom bar, comfort settings, remember place, install as app, shortcuts, sent-check, voice, pull to refresh, saver =====
(function () {
  'use strict';
  var L = window.hubLib, esc = L.esc, CK = 'hub_comfort_v1', LK = 'hub_last_v1', PEND = null;
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DEF = { fu: true, bar: true, left: false, calm: false, saver: 'auto', sound: false, remember: true };
  function cfg() { var c = jget(CK, {}); var o = {}; Object.keys(DEF).forEach(function (k) { o[k] = c && c[k] != null ? c[k] : DEF[k]; }); return o; }
  function setCfg(k, v) { var c = cfg(); c[k] = v; jset(CK, c); apply(); }
  function docs() { var out = [document]; ['fDay', 'fDeals'].forEach(function (id) { try { var f = document.getElementById(id); if (f && f.contentDocument && f.contentDocument.documentElement) out.push(f.contentDocument); } catch (e) {} }); return out; }
  function frameWin(id) { try { return document.getElementById(id).contentWindow; } catch (e) { return null; } }
  var CALM = '*{animation-duration:.001s!important;animation-iteration-count:1!important;transition-duration:.001s!important}canvas{display:none!important}*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
  var TAP = '@media (max-width:820px){.btn-add,.rc-p,.tp-p,.tpg-pr,#qaAdd,#addBtn,.qa-add,.hc-call,.entry-actions .icon-btn{min-height:44px}}html{overscroll-behavior-y:contain}';
  var saverOn = false;
  function saverNow() { var c = cfg(); if (c.saver === 'on') return true; if (c.saver === 'off') return false; var x = false; try { x = !!(navigator.connection && navigator.connection.saveData); } catch (e) {} return x || saverOn; }
  function apply() {
    var c = cfg(), h = document.documentElement;
    h.classList.toggle('m41-bar', !!c.bar); h.classList.toggle('m41-left', !!c.left);
    var calm = c.calm || saverNow(); h.classList.toggle('m41-calm', calm);
    docs().forEach(function (d) {
      var s = d.getElementById('m41Style'); if (!s) { s = d.createElement('style'); s.id = 'm41Style'; (d.head || d.documentElement).appendChild(s); }
      var want = TAP + (calm ? CALM : ''); if (s.textContent !== want) s.textContent = want;
    });
    barDraw();
  }
  try { if (navigator.getBattery) navigator.getBattery().then(function (b) { function u() { saverOn = !b.charging && b.level < 0.2; apply(); } b.addEventListener('levelchange', u); b.addEventListener('chargingchange', u); u(); }); } catch (e) {}
  // ---- sound tick ----
  var AC = null;
  window.hubTick = function () { if (!cfg().sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 880; g.gain.value = .05; o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + .06); } catch (e) {} try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} };
  var t0 = L.toast; if (t0 && !t0.__m41) { L.toast = function (m) { try { if (/saved|added|done|copied|logged|moved/i.test(String(m))) window.hubTick(); } catch (e) {} return t0.apply(this, arguments); }; L.toast.__m41 = 1; }
  // ---- bottom bar ----
  var bar = null;
  function key(k, extra) { try { document.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true }, extra || {}))); } catch (e) {} }
  var ACT = {
    qa: function () { if (window.hubOpenDayQA) window.hubOpenDayQA(); },
    search: function () { key('k', { ctrlKey: true }); },
    today: function () { try { window.hubEff2.today(); } catch (e) {} },
    tasks: function () { try { window.hubShow('tasks'); } catch (e) {} },
    tpl: function () { try { window.hubTplPage.open(); } catch (e) {} },
    mic: function () { voice(); }
  };
  function barDraw() {
    var c = cfg(); if (!bar) { bar = document.createElement('div'); bar.id = 'm41Bar'; bar.innerHTML = [['qa', '＋', 'Quick add'], ['search', '🔍', 'Search'], ['today', '📅', 'Today'], ['tasks', '✔', 'Tasks'], ['tpl', '✉', 'Templates'], ['mic', '🎤', 'Voice quick add']].map(function (x) { return '<button type="button" data-m="' + x[0] + '" title="' + x[2] + '" aria-label="' + x[2] + '"><i>' + x[1] + '</i><span>' + x[2].split(' ')[0] + '</span></button>'; }).join(''); document.body.appendChild(bar); bar.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; window.hubTick(); ACT[b.getAttribute('data-m')](); }); }
    bar.style.display = c.bar ? '' : 'none';
  }
  // keep the bar clear of the moon when the moon sits in the bottom-left corner
  setInterval(function () { if (!bar) return; var m = document.getElementById('hbMoon'), tb = document.getElementById('hbMoonTab'), l = '8px'; try { if (tb && getComputedStyle(tb).display !== 'none') { var rt = tb.getBoundingClientRect(); if (rt.width > 5 && rt.left < 60 && rt.bottom > innerHeight - 96) l = Math.round(rt.right + 6) + 'px'; } if (l === '8px' && m && getComputedStyle(m).display !== 'none' && getComputedStyle(m).visibility !== 'hidden') { var r = m.getBoundingClientRect(); if (r.width > 20 && r.bottom > innerHeight - 96 && r.left < 150 && r.right < innerWidth * 0.5) l = Math.round(r.right + 6) + 'px'; } } catch (e) {} if (bar.style.left !== l) bar.style.left = l; }, 700);
  // ---- voice quick add ----
  function parseVoice(t) {
    var s = String(t || '').trim(), d = s.replace(/\b(zero|oh)\b/gi, '0').replace(/\bone\b/gi, '1').replace(/\btwo\b/gi, '2').replace(/\bthree\b/gi, '3').replace(/\bfour\b/gi, '4').replace(/\bfive\b/gi, '5').replace(/\bsix\b/gi, '6').replace(/\bseven\b/gi, '7').replace(/\beight\b/gi, '8').replace(/\bnine\b/gi, '9');
    var m = d.match(/(\+?\d[\d\s-]{5,})/), num = m ? m[1].replace(/[\s-]/g, '') : '', rest = (m ? d.replace(m[1], ' ') : d).replace(/\b(add|call|from|number|with|note|notes|and|a|the)\b/gi, ' ').replace(/\s+/g, ' ').trim();
    var fu = rest.match(/follow(?:\s|-)?up\s+(tomorrow|in\s+(\d+)\s+days?|next week)/i), days = 0;
    if (fu) { days = /tomorrow/i.test(fu[1]) ? 1 : /next week/i.test(fu[1]) ? 7 : +fu[2]; rest = rest.replace(fu[0], '').replace(/[,.\s]+$/, '').trim(); }
    return { num: num, notes: rest.replace(/^[,.\s]+/, ''), days: days };
  }
  function ymd(add) { var d = new Date(); d.setDate(d.getDate() + add); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function voice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { L.toast('Voice is not supported in this browser'); return; }
    var r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1; L.toast('Listening… say: add call from 7771234, interested, follow up tomorrow');
    r.onresult = function (e) { var p = parseVoice(e.results[0][0].transcript); if (window.hubOpenDayQA) window.hubOpenDayQA(); setTimeout(function () { try { var fw = frameWin('fDay'), pn = fw.document.getElementById('qaPanel'); var n = pn.querySelector('[data-f=number]'), no = pn.querySelector('[data-f=notes]'); if (n && p.num) { n.value = p.num; n.dispatchEvent(new Event('input', { bubbles: true })); } if (no && p.notes) { no.value = p.notes; no.dispatchEvent(new Event('input', { bubbles: true })); } if (p.days && window.hubTasksAdd) window.hubTasksAdd({ id: 'vc-' + Date.now(), title: 'Follow up' + (p.num ? ' – ' + p.num : ''), notes: p.notes, due: ymd(p.days), time: '', remind: null, priority: 'normal', folder: '', nums: p.num ? [p.num] : [], created: Date.now(), auto: false }); L.toast('Heard: ' + (p.num || '(no number)') + (p.notes ? ' · ' + p.notes : '') + (p.days ? ' · follow up in ' + p.days + 'd' : '')); } catch (x) {} }, 900); };
    r.onerror = function () { L.toast('Could not hear that'); }; try { r.start(); } catch (e) {}
  }
  // ---- "Sent?" check after WhatsApp / email ----
  var o0 = window.open; window.open = function (u) { try { watch(String(u || '')); } catch (e) {} return o0.apply(this, arguments); };
  function watch(u) { var wa = /wa\.me\/|api\.whatsapp\.com|^whatsapp:/i.test(u), em = /^mailto:/i.test(u); if (!wa && !em) return; var m = u.match(/wa\.me\/(\d+)/), em2 = u.match(/^mailto:([^?]+)/i); PEND = { kind: wa ? 'wa' : 'em', num: m ? m[1] : '', mail: em2 ? decodeURIComponent(em2[1]) : '', at: Date.now() }; }
  function hookLinks(d) { if (d.__m41L) return; d.__m41L = 1; d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a) { try { watch(a.getAttribute('href') || ''); } catch (x) {} } }, true); }
  function dealFor(p) { try { var list = window.hubDeals.deals().list, nd = String(p.num || '').slice(-7), me = (p.mail || '').toLowerCase(); return list.filter(function (d) { return (nd && (d.numbers || []).some(function (n) { return String(n).replace(/\D/g, '').slice(-7) === nd; })) || (me && String(d.email || '').toLowerCase() === me); })[0]; } catch (e) { return null; } }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || !PEND || Date.now() - PEND.at < 3000) return; var p = PEND; PEND = null; var d = dealFor(p); if (!d) return;
    var el = document.createElement('div'); el.className = 'm41-sent'; el.innerHTML = '<span>Did the ' + (p.kind === 'wa' ? 'WhatsApp' : 'email') + ' to <b>' + esc(d.name || '') + '</b> go through?</span><button type="button" data-y="1">Sent</button><button type="button" data-y="0">Couldn’t</button><button type="button" data-y="x" aria-label="Dismiss">×</button>'; document.body.appendChild(el);
    el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var y = b.getAttribute('data-y'); try { if (y === '1') { window.hubDeals.markSent(d.key, p.kind === 'wa' ? 'wa' : 'mail'); window.hubDeals.addNote(d.key, p.kind === 'wa' ? 'WhatsApp sent' : 'Email sent'); L.toast('Marked sent'); } else if (y === '0') { window.hubDeals.addNote(d.key, p.kind === 'wa' ? 'Unable to WhatsApp' : 'Unable to email'); L.toast('Marked unable'); } } catch (x) {} el.remove(); });
    setTimeout(function () { el.remove(); }, 25000);
  });
  // ---- pull to refresh (also stops the browser reloading the page) ----
  function hookPull(d) {
    if (d.__m41P) return; d.__m41P = 1; var y0 = null, dy = 0, ind = null, scroller = function () { return d.scrollingElement || d.documentElement; };
    d.addEventListener('touchstart', function (e) { var t = e.target; y0 = scroller().scrollTop <= 0 && !(t.closest && t.closest('textarea,input,select,.tpg-feed,.cm-board,.cm-cards')) ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    d.addEventListener('touchmove', function (e) { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 20 && scroller().scrollTop <= 0) { if (!ind) { ind = document.createElement('div'); ind.className = 'm41-ptr'; document.body.appendChild(ind); } ind.textContent = dy > 90 ? 'Release to sync' : 'Pull to sync'; ind.style.opacity = Math.min(1, dy / 90); } }, { passive: true });
    d.addEventListener('touchend', function () { if (ind) { ind.remove(); ind = null; } if (y0 != null && dy > 90) { try { var p = window.hubCloud && window.hubCloud.syncNow(); L.toast(window.hubCloud ? 'Syncing…' : 'Refreshed'); if (p && p.then) p.then(function () { L.toast('Synced'); }); } catch (e) {} } y0 = null; dy = 0; }, { passive: true });
  }
  // ---- "synced 2 min ago" on the cloud pill ----
  var syncedAt = Date.now();
  setInterval(function () { var p = document.getElementById('cloudPill'); if (!p) return; var s = p.getAttribute('data-s'), lb = p.querySelector('.cl-lb'); if (s === 'synced') { if (!p.__was) syncedAt = Date.now(); p.__was = 1; var m = Math.floor((Date.now() - syncedAt) / 60000); if (lb && /^Synced/.test(lb.textContent)) lb.textContent = 'Synced' + (m >= 1 ? ' · ' + m + 'm ago' : ''); } else p.__was = 0; }, 20000);
  // ---- remember last place + hash routes ----
  function hashGo() {
    var h = (location.hash || '').replace('#', '').toLowerCase(); if (!h) return false;
    var map = { quickadd: ACT.qa, today: ACT.today, search: ACT.search, templates: ACT.tpl, tasks: ACT.tasks };
    if (map[h]) { setTimeout(map[h], 700); return true; } return false;
  }
  function remember() {
    var c = cfg(); if (!c.remember) return; var last = jget(LK, null);
    if (!hashGo() && last && last.v && Date.now() - last.ts < 12 * 3600e3 && last.v !== 'day') { try { window.hubShow(last.v); } catch (e) {} }
  }
  setInterval(function () { try { if (window.current) jset(LK, { v: window.current, ts: Date.now() }); } catch (e) {} }, 4000);
  window.addEventListener('hashchange', hashGo);
  // ---- install as an app (runtime manifest + phone meta) ----
  function install() {
    function meta(n, c) { if (!document.querySelector('meta[name="' + n + '"]')) { var m = document.createElement('meta'); m.name = n; m.content = c; document.head.appendChild(m); } }
    meta('apple-mobile-web-app-capable', 'yes'); meta('mobile-web-app-capable', 'yes'); meta('apple-mobile-web-app-status-bar-style', 'black-translucent'); meta('apple-mobile-web-app-title', 'Abi'); meta('theme-color', '#000000');
    if (document.querySelector('link[rel=manifest]')) return;
    try {
      var svg = "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='192' height='192'><rect width='192' height='192' rx='40' fill='#000'/><circle cx='96' cy='96' r='58' fill='#e11d2e'/><circle cx='118' cy='80' r='50' fill='#000'/></svg>");
      var base = location.href.split('#')[0];
      var man = { name: 'Abi Day End + Deals', short_name: 'Abi', start_url: base, display: 'standalone', background_color: '#000000', theme_color: '#000000', icons: [{ src: svg, sizes: '192x192', type: 'image/svg+xml', purpose: 'any' }], shortcuts: [{ name: 'Quick add', url: base + '#quickadd' }, { name: 'Today', url: base + '#today' }, { name: 'Templates', url: base + '#templates' }, { name: 'Search', url: base + '#search' }] };
      var l = document.createElement('link'); l.rel = 'manifest'; l.href = URL.createObjectURL(new Blob([JSON.stringify(man)], { type: 'application/manifest+json' })); document.head.appendChild(l);
      var ic = document.createElement('link'); ic.rel = 'apple-touch-icon'; ic.href = svg; document.head.appendChild(ic);
    } catch (e) {}
  }
  // ---- Comfort panel + keyboard shortcuts ----
  function panel() {
    var c = cfg(); function row(k, t, sub) { return '<label class="m41-r"><span><b>' + t + '</b><small>' + sub + '</small></span><input type="checkbox" data-k="' + k + '"' + (c[k] ? ' checked' : '') + '></label>'; }
    var o = document.createElement('div'); o.className = 'tpg-ov'; o.innerHTML = '<div class="tpg-sh big"><div class="tpg-h"><b>Comfort and speed</b><button type="button" class="tpg-x" data-x>×</button></div>' +
      row('fu', 'Follow-up chips after saving', 'Tomorrow / 3 days / Next week in one tap') + row('bar', 'Bottom bar (phones)', 'Quick add, Search, Today, Tasks, Templates, Voice') + row('left', 'Buttons on the left', 'Moves the floating + to the left edge') + row('calm', 'Reduce motion', 'Switches off particles, glows and animations') +
      row('sound', 'Sound and vibration on save', 'A soft tick (vibration works on Android only)') + row('remember', 'Remember where I was', 'Reopens the last screen') +
      '<label class="m41-r"><span><b>Data / battery saver</b><small>Auto = when your browser asks for low data or battery is under 20%</small></span><select data-s>' + ['auto', 'on', 'off'].map(function (v) { return '<option value="' + v + '"' + (c.saver === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label>' +
      '<div class="m41-help"><b>Keyboard (PC)</b><span>Alt+Q Quick add · Alt+T Today · Alt+M Templates · Alt+S Search · Ctrl+K Search · Alt+J Jump to… · ? this help</span></div></div>';
    document.body.appendChild(o); o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) o.remove(); });
    o.addEventListener('change', function (e) { var k = e.target.getAttribute('data-k'); if (k) setCfg(k, e.target.checked); else if (e.target.hasAttribute('data-s')) setCfg('saver', e.target.value); });
  }
  document.addEventListener('keydown', function (e) {
    var tg = e.target, typing = tg && /INPUT|TEXTAREA|SELECT/.test(tg.tagName) || (tg && tg.isContentEditable);
    if (e.altKey && !e.ctrlKey && !e.metaKey) { var k = String(e.key).toLowerCase(), f = { q: ACT.qa, t: ACT.today, m: ACT.tpl, s: ACT.search }[k]; if (f) { e.preventDefault(); f(); } }
    else if (e.key === '?' && !typing && !e.ctrlKey) { e.preventDefault(); panel(); }
  });
  var items = window.hubToolsItems = window.hubToolsItems || []; items.push({ label: 'Comfort and speed', icon: '⚙', fn: panel }); items.push({ label: 'Message templates page', icon: '✉', fn: function () { ACT.tpl(); } });
  var st = document.createElement('style');
  st.textContent = '#m41Bar{display:none}@media (max-width:820px){html.m41-bar:not(.hb-onehand) #m41Bar{display:flex!important;position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:6900;gap:2px;justify-content:space-around;padding:4px 6px;background:var(--card-solid,#0a0304);border:1px solid var(--border-strong,var(--border));border-radius:16px;box-shadow:var(--shadow,0 8px 30px rgba(0,0,0,.6));box-sizing:border-box}html.m41-bar:not(.hb-onehand) #hbMoon.show~#m41Bar,html.m41-bar:not(.hb-onehand) #m41Bar{padding-left:6px}html.m41-bar #bkBar,html.m41-bar #tkBulk{bottom:calc(76px + env(safe-area-inset-bottom))!important}body.tpg-open #m41Bar{display:none!important}html.m41-bar #hbFab{bottom:calc(84px + env(safe-area-inset-bottom))!important}html.m41-bar body{padding-bottom:64px}}' +
    '#m41Bar button{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;background:transparent;border:0;color:var(--text);font:inherit;padding:5px 2px;border-radius:10px;cursor:pointer}#m41Bar button:active{background:rgba(var(--accent-rgb),.2)}#m41Bar i{font-style:normal;font-size:1.05rem;line-height:1}#m41Bar span{font-size:.55rem;color:var(--text2)}html.m41-left #hbFab{right:auto!important;left:16px!important}' +
    '.m41-sent{position:fixed;left:8px;right:8px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:2147482400;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;background:var(--card-solid);border:1px solid var(--accent);border-radius:14px;box-shadow:var(--shadow);font-size:.8rem;max-width:520px;margin:0 auto;box-sizing:border-box}.m41-sent span{flex:1 1 200px}.m41-sent button{font:inherit;font-size:.74rem;font-weight:600;padding:6px 12px;border-radius:9px;border:1px solid var(--border);background:transparent;color:var(--text);cursor:pointer}.m41-sent button[data-y="1"]{border-color:var(--green);color:var(--green)}.m41-sent button[data-y="0"]{border-color:var(--rose);color:var(--rose)}' +
    '.m41-ptr{position:fixed;top:calc(8px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2147482400;padding:5px 14px;border-radius:999px;background:var(--card-solid);border:1px solid var(--accent);font-size:.72rem;color:var(--text)}' +
    '.m41-r{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--border)}.m41-r span{display:flex;flex-direction:column;min-width:0}.m41-r small{font-size:.68rem;opacity:.6}.m41-r input[type=checkbox]{width:20px;height:20px;accent-color:var(--accent);flex:0 0 auto}.m41-help{display:flex;flex-direction:column;gap:3px;font-size:.72rem;margin-top:8px}.m41-help span{opacity:.7}';
  document.head.appendChild(st);
  function boot() { install(); apply(); remember(); docs().forEach(function (d) { hookLinks(d); hookPull(d); }); }
  function late() { docs().forEach(function (d) { hookLinks(d); hookPull(d); }); apply(); }
  ['fDay', 'fDeals'].forEach(function (id) { var f = document.getElementById(id); if (f) f.addEventListener('load', late); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  setTimeout(late, 2500); setTimeout(late, 6000);
  window.hubComfort = { cfg: cfg, set: setCfg, panel: panel, parseVoice: parseVoice };
})();
