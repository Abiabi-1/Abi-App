// ===== Round 36: edit history + restore, stuck alerts, ticket chip, objection tag, greetings + renewal message, snooze with time, swipe, focus mode, one-hand dock, empty states =====
(function () {
  'use strict';
  if (window.hubWork2) return;
  var HK = 'hub_hist_v1', BK = 'hub_bday_v1', GK = 'hub_greet_v1', OH = 'hub_onehand';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function buzz(ms) { try { if (window.hubExtras) window.hubExtras.buzz(ms); } catch (e) {} }
  function deals() { try { return window.hubDeals.deals().list || []; } catch (e) { return []; } }
  function dealBy(k) { var r = null; deals().some(function (d) { if (d.key === k) { r = d; return true; } }); return r; }
  function nm(d) { return String(d && d.name || '').replace(/^\[[^\]]*\]\s*/, '').trim() || (d && d.numbers && d.numbers[0]) || 'Deal'; }
  function closed(d) { return /Closed|Churn/.test(d.stage || ''); }
  function overlay(title, html, wide) {
    var o = document.createElement('div'); o.className = 'cal-ov w2-ov'; o.innerHTML = '<div class="cal-sh w2-sh' + (wide ? ' w2-wide' : '') + '" role="dialog" aria-label="' + esc(title) + '"><div class="cal-h"><b>' + esc(title) + '</b><button type="button" data-x aria-label="Close">✕</button></div><div class="w2-body">' + html + '</div></div>';
    document.body.appendChild(o); o.addEventListener('click', function (e) { if (e.target === o || (e.target.hasAttribute && e.target.hasAttribute('data-x'))) o.remove(); });
    function k(e) { if (e.key === 'Escape') { o.remove(); document.removeEventListener('keydown', k); } } document.addEventListener('keydown', k); return o;
  }

  // =========================================================== CSS
  var st = document.createElement('style');
  st.textContent =
    '.w2-sh{width:min(560px,100%)}.w2-wide{width:min(760px,100%)}.w2-body{font-size:.86rem}.w2-body p{margin:6px 0;line-height:1.5}.w2-note{font-size:.74rem;opacity:.7}' +
    '.w2-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--border,rgba(255,255,255,.1))}.w2-row>div{min-width:0}.w2-row b{display:block;overflow-wrap:anywhere}.w2-row i{display:block;font-style:normal;font-size:.74rem;opacity:.68;overflow-wrap:anywhere}' +
    '.w2-b{font:inherit;font-size:.78rem;padding:6px 13px;border-radius:999px;border:1px solid var(--border,rgba(255,255,255,.22));background:transparent;color:inherit;cursor:pointer;flex:0 0 auto;min-height:32px}.w2-b:hover,.w2-b:focus-visible{border-color:var(--accent,#e12a39)}.w2-b.pri{background:var(--accent,#e12a39);border-color:var(--accent,#e12a39);color:#fff}' +
    '.w2-in{font:inherit;font-size:.86rem;width:100%;box-sizing:border-box;padding:9px 10px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,.22));background:transparent;color:inherit;margin:6px 0}textarea.w2-in{min-height:96px;resize:vertical}' +
    '.w2-chip{display:inline-flex;align-items:center;gap:4px;font-size:.66rem;font-weight:700;padding:2px 8px;border-radius:999px;margin-left:4px;white-space:nowrap;vertical-align:middle;border:1px solid transparent}.w2-chip.amber{color:#fbbf24;background:rgba(251,191,36,.12);border-color:rgba(251,191,36,.4)}.w2-chip.red{color:#f87171;background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.45)}.w2-chip.tix{color:#fb923c;background:rgba(251,146,60,.12);border-color:rgba(251,146,60,.4)}' +
    ':root[data-theme="light"] .w2-chip.amber{color:#92400e}:root[data-theme="light"] .w2-chip.red{color:#b91c1c}:root[data-theme="light"] .w2-chip.tix{color:#9a3412}' +
    '.w2-card{margin:10px 0;padding:12px 14px;border:1px solid var(--border,rgba(255,255,255,.14));border-radius:14px}.w2-card h4{margin:0 0 6px;font-size:.78rem;letter-spacing:.04em;text-transform:uppercase;opacity:.75}' +
    '.w2-df{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;font-size:.78rem;margin:2px 0 6px}.w2-df s{text-decoration:none;opacity:.6}.w2-df del{opacity:.55}' +
    '.hc-ob{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px 2px}.hc-ob small{flex:1 0 100%;font-size:.66rem;opacity:.65;text-transform:uppercase;letter-spacing:.04em}.hc-ob button{font:inherit;font-size:.72rem;padding:5px 10px;border-radius:999px;border:1px solid var(--border,rgba(255,255,255,.22));background:transparent;color:inherit;cursor:pointer}.hc-ob button.on{background:var(--accent,#e12a39);border-color:var(--accent,#e12a39);color:#fff}.hc-tw{margin:6px 12px 2px;padding:7px 10px;border-radius:10px;font-size:.76rem;color:#fb923c;background:rgba(251,146,60,.12);border:1px solid rgba(251,146,60,.4)}' +
    /* swipe */
    '.sw-on{touch-action:pan-y;position:relative;will-change:transform}.sw-hint{position:absolute;top:0;bottom:0;display:flex;align-items:center;padding:0 16px;font-size:.78rem;font-weight:700;pointer-events:none;border-radius:14px;opacity:0}.sw-hint.l{left:0;background:rgba(34,197,94,.22);color:#4ade80}.sw-hint.r{right:0;background:rgba(251,191,36,.2);color:#fbbf24}' +
    /* focus */
    '.fc-ov{position:fixed;inset:0;z-index:2147482600;background:var(--bg,#000);color:var(--text,#f4eded);display:flex;flex-direction:column;padding:calc(14px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));box-sizing:border-box;overflow:auto}.fc-top{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:.8rem;opacity:.85}.fc-bar{height:4px;border-radius:4px;background:rgba(255,255,255,.12);margin:10px 0 18px;overflow:hidden}.fc-bar i{display:block;height:100%;background:var(--accent,#e12a39);transition:width .3s}' +
    '.fc-main{flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px;max-width:640px;width:100%;margin:0 auto}.fc-t{font-size:clamp(1.3rem,5vw,2rem);font-weight:700;line-height:1.25;overflow-wrap:anywhere}.fc-s{font-size:.9rem;opacity:.75;line-height:1.5;overflow-wrap:anywhere}.fc-tm{font-variant-numeric:tabular-nums;font-size:.9rem;opacity:.7}' +
    '.fc-act{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:640px;width:100%;margin:16px auto 0}.fc-act button{font:inherit;font-size:1rem;padding:16px 10px;border-radius:16px;border:1px solid var(--border,rgba(255,255,255,.22));background:transparent;color:inherit;cursor:pointer;min-height:56px}.fc-act button.pri{grid-column:1/-1;background:var(--accent,#e12a39);border-color:var(--accent,#e12a39);color:#fff;font-weight:700}' +
    /* one-hand */
    '.oh-dock{display:none}@media (max-width:820px){html.hb-onehand .oh-dock{display:flex;position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:7000;gap:6px;padding:8px;background:var(--bar,#0a0a0c);border:1px solid var(--border,rgba(255,255,255,.18));border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.5)}html.hb-onehand body{padding-bottom:calc(86px + env(safe-area-inset-bottom))}.oh-dock button{flex:1;min-width:0;font:inherit;font-size:.7rem;padding:10px 2px;border-radius:14px;border:0;background:transparent;color:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px}.oh-dock button b{font-size:1.1rem;line-height:1}.oh-dock button:active,.oh-dock button:focus-visible{background:rgba(var(--accent-rgb,225,42,57),.2)}}' +
    /* HR top bar on small phones: icon buttons so nothing is clipped */
    '@media (max-width:520px){#hrOv .hr-top{gap:6px;padding-left:8px;padding-right:8px;flex-wrap:nowrap;min-width:0}#hrOv .hr-top>b{font-size:.92rem;white-space:nowrap;flex:0 1 auto;min-width:0}#hrOv .hr-top .hr-chipb{white-space:nowrap;flex:0 0 auto}#hrOv .hr-top [data-a=pal],#hrOv .hr-top [data-a=thm],#hrOv .hr-top [data-a=close]{font-size:0;min-width:40px;min-height:40px;padding:8px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}#hrOv .hr-top [data-a=thm]::before{content:"\\25D0";font-size:1.05rem}#hrOv .hr-top [data-a=close]::before{content:"\\2715";font-size:1.05rem}}' +
    '@media (hover:none){html #hubRowCopy.show.touch{display:flex!important}html #hubRowCopy.touch button{padding:9px 11px;border-radius:10px;min-width:40px;min-height:40px;justify-content:center;align-items:center}}' +
    /* empty */
    '.es59{margin:22px auto;max-width:360px;text-align:center;padding:24px 18px;border:1px dashed var(--border,rgba(255,255,255,.2));border-radius:18px;font-size:.86rem;line-height:1.5}.es59 b{display:block;font-size:.98rem;margin-bottom:4px}.es59 span{display:block;opacity:.72;margin-bottom:12px}';
  document.head.appendChild(st);

  // =========================================================== N1 edit history
  function snapOf(d) {
    var o = ''; try { o = window.hubOwners ? window.hubOwners.get('d', d.key) : ''; } catch (e) {}
    return { stage: d.stage || '', follow: (d.meta && d.meta.follow) || '', tags: (d.tags || []).slice().sort(), owner: o || '', email: d.email || '', name: d.name || '', plan: d.plan || '', price: String(d.price == null ? '' : d.price), numbers: (d.numbers || []).join(', ') };
  }
  var LAB = { stage: 'Stage', follow: 'Follow-up', tags: 'Tags', owner: 'Owner', email: 'Email', name: 'Name', plan: 'Plan', price: 'Price', numbers: 'Numbers' }, RESTORE = { stage: 1, follow: 1, tags: 1, owner: 1 };
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function diff(a, b) { var out = []; Object.keys(LAB).forEach(function (k) { if (!same(a[k], b[k])) out.push(k); }); return out; }
  function hist() { var h = jget(HK, null); if (!h || typeof h.d !== 'object') h = { v: 1, d: {} }; return h; }
  var sweeping = false;
  function sweep() {
    if (sweeping) return; sweeping = true; try {
      var h = hist(), L = deals(), ch = false, now = Date.now(); L.forEach(function (d) { var s = snapOf(d), a = h.d[d.key] = h.d[d.key] || [], last = a[a.length - 1]; if (!last) { a.push({ ts: now, s: s, b: 1 }); ch = true; } else if (diff(last.s, s).length) { a.push({ ts: now, s: s }); if (a.length > 30) a.splice(1, a.length - 30); ch = true; } });
      var ks = Object.keys(h.d); if (ks.length > 600) { var live = {}; L.forEach(function (d) { live[d.key] = 1; }); ks.forEach(function (k) { if (!live[k]) delete h.d[k]; }); }
      if (ch) jset(HK, h);
    } catch (e) {} sweeping = false;
  }
  function fmtV(k, v) { if (k === 'tags') return (v || []).join(', ') || '—'; return v === '' || v == null ? '—' : String(v); }
  function when(ts) { var d = new Date(ts); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function histCard(d) {
    var a = (hist().d[d.key] || []).slice(); if (a.length < 2) return '<div class="w2-card hs-card" data-hs="' + esc(d.key) + '"><h4>Edit history</h4><p class="w2-note">Changes to stage, follow-up, tags, owner, email, plan and price are recorded from now on. Nothing changed yet.</p></div>';
    var rows = []; for (var i = a.length - 1; i >= 1 && rows.length < 8; i--) { var df = diff(a[i - 1].s, a[i].s); if (!df.length) continue; rows.push('<div class="w2-row"><div><i>' + esc(when(a[i].ts)) + '</i><div class="w2-df">' + df.map(function (k) { return '<s>' + LAB[k] + '</s><span><del>' + esc(fmtV(k, a[i - 1].s[k])) + '</del> → ' + esc(fmtV(k, a[i].s[k])) + '</span>'; }).join('') + '</div></div>' + (df.some(function (k) { return RESTORE[k]; }) ? '<button type="button" class="w2-b" data-hs-restore="' + (i - 1) + '" data-key="' + esc(d.key) + '">Restore before</button>' : '') + '</div>'); }
    return '<div class="w2-card hs-card" data-hs="' + esc(d.key) + '"><h4>Edit history</h4>' + (rows.join('') || '<p class="w2-note">No changes recorded.</p>') + '<p class="w2-note">Restore brings back stage, follow-up date, tags and owner. Plan and price come from Day End entries, so edit those there.</p></div>';
  }
  function restore(key, idx) {
    var a = hist().d[key] || [], t = a[idx]; if (!t) return; var d = dealBy(key); if (!d) return; var s = t.s, cur = snapOf(d);
    try { if (s.stage !== cur.stage && s.stage) window.hubDeals.moveTo(key, s.stage); } catch (e) {}
    try { if (s.follow !== cur.follow) window.hubDeals.setFollow(key, s.follow, ''); } catch (e) {}
    try { if (!same(s.tags, cur.tags)) { var D = jget('deals_v1', {}); D.meta = D.meta || {}; D.meta[key] = D.meta[key] || {}; D.meta[key].tags = s.tags.slice(); jset('deals_v1', D); window.hubDeals.render(); } } catch (e) {}
    try { if (s.owner !== cur.owner && window.hubOwners) window.hubOwners.set('d', key, s.owner); } catch (e) {}
    sweep(); toast('Restored to ' + when(t.ts)); mountRec();
  }

  // =========================================================== N28 stuck + N30 ticket chip + wrapped pill
  var dw = null, dwAt = 0;
  function dwell() {
    if (dw && Date.now() - dwAt < 60000) return dw; var by = {}; deals().forEach(function (d) { var es = (d.entries || []).filter(function (e) { return e.stage; }).sort(function (a, b) { return a.ts - b.ts; }), s0 = null, t0 = 0; es.forEach(function (e) { if (e.stage !== s0) { if (s0 && e.ts > t0) (by[s0] = by[s0] || []).push((e.ts - t0) / 864e5); s0 = e.stage; t0 = e.ts; } }); });
    var med = {}; Object.keys(by).forEach(function (k) { var a = by[k].sort(function (x, y) { return x - y; }); if (a.length >= 5) med[k] = a[Math.floor(a.length / 2)]; }); dw = med; dwAt = Date.now(); return med;
  }
  function stuckLevel(d) {
    if (!d || closed(d) || !d.ts) return 0; var base = 7; try { base = +jget('hub_stuck_days', 7) || 7; } catch (e) {} var m = dwell()[d.stage], usual = m ? Math.max(2, m) : base, days = (Date.now() - d.ts) / 864e5; return days >= usual * 2 ? 2 : days >= usual ? 1 : 0;
  }
  function stuckDays(d) { return Math.floor((Date.now() - (d.ts || Date.now())) / 864e5); }
  function chips(d) {
    if (!d) return ''; var h = '', lv = stuckLevel(d); if (lv) h += '<span class="w2-chip ' + (lv === 2 ? 'red' : 'amber') + '" title="No activity for ' + stuckDays(d) + ' days in ' + esc(d.stage || 'this stage') + '">Stuck ' + stuckDays(d) + 'd</span>';
    try { var t = window.hubIns2 ? window.hubIns2.tix(d) : 0; if (t) h += '<span class="w2-chip tix" title="Open tickets – check before you call">' + t + ' open ticket' + (t === 1 ? '' : 's') + '</span>'; } catch (e) {} return h;
  }
  (function wrapPill() {
    var C = window.hubCalls; if (!C || C.__w2) return; C.__w2 = 1; var p0 = C.pill; C.pill = function (x) { var d = typeof x === 'string' ? C.dealByKey && C.dealByKey(x) : x; return p0.apply(this, arguments) + chips(d); };
  })();
  function stuckPanel() {
    var L = deals().filter(function (d) { return stuckLevel(d); }).sort(function (a, b) { return stuckLevel(b) - stuckLevel(a) || (a.ts || 0) - (b.ts || 0); });
    var o = overlay('Stuck deals', (L.length ? L.slice(0, 40).map(function (d) { return '<div class="w2-row"><div><b>' + esc(nm(d)) + '</b><i>' + esc(d.stage || 'No stage') + ' · quiet for ' + stuckDays(d) + ' days</i></div><span class="w2-chip ' + (stuckLevel(d) === 2 ? 'red' : 'amber') + '">' + (stuckLevel(d) === 2 ? 'Red' : 'Amber') + '</span><button type="button" class="w2-b" data-open="' + esc(d.key) + '">Open</button></div>'; }).join('') : '<p>Nothing is stuck. Every open deal had activity within its usual time.</p>') + '<p class="w2-note">Amber = quiet for your usual time in that stage (the median from your own history, or ' + (jget('hub_stuck_days', 7) || 7) + ' days until there is enough data). Red = twice that.</p>');
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (b) { o.remove(); try { window.hubRecord.open('d', b.getAttribute('data-open')); } catch (x) {} } });
  }

  // =========================================================== N29 objection + ticket warning in outcome menu
  function augmentMenu(m) {
    if (!m || m.__w2) return; m.__w2 = 1; var key = m.getAttribute('data-key'), d = key && dealBy(key); if (!d) return;
    var t = 0; try { t = window.hubIns2.tix(d); } catch (e) {} var first = m.querySelector('.hc-mg'); if (!first) return;
    if (t) { var w = document.createElement('div'); w.className = 'hc-tw'; w.textContent = t + ' open ticket' + (t === 1 ? '' : 's') + ' for this customer – check it before you call.'; m.insertBefore(w, first); }
    var ob = document.createElement('div'); ob.className = 'hc-ob'; var names = []; try { names = window.hubIns2.objections; } catch (e) {} if (!names.length) return;
    ob.innerHTML = '<small>Objection heard (optional)</small>' + names.map(function (n) { return '<button type="button" data-w2obj="' + esc(n) + '">' + esc(n) + '</button>'; }).join(''); first.parentNode.insertBefore(ob, first.nextSibling);
    ob.addEventListener('click', function (e) { var b = e.target.closest('[data-w2obj]'); if (!b) return; e.stopPropagation(); try { window.hubIns2.objLog(key, b.getAttribute('data-w2obj')); b.classList.add('on'); buzz(10); } catch (x) {} });
  }
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.classList && n.classList.contains('hc-menu')) augmentMenu(n); }); }); }).observe(document.body, { childList: true });

  // =========================================================== N4/N5 greetings + renewal message
  function greet() { var g = jget(GK, null); if (!g) g = {}; return { bday: g.bday || 'Happy birthday {name}! Wishing you a great year ahead. – Abi', renew: g.renew || 'Hi {name}, your {plan} plan ({price}) renews on {date}. Would you like to renew it? I can help with it today.' }; }
  function bdays() { return jget(BK, {}); }
  function nextOcc(mmdd) { var n = new Date(), y = n.getFullYear(), p = mmdd.split('-'), d = new Date(y, +p[0] - 1, +p[1]); d.setHours(0, 0, 0, 0); var t = new Date(); t.setHours(0, 0, 0, 0); if (d < t) d = new Date(y + 1, +p[0] - 1, +p[1]); return d; }
  function daysTo(d) { var t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((d - t) / 864e5); }
  function fill(tpl, v) { return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null && v[k] !== '' ? v[k] : m; }); }
  function greetItems() {
    var out = [], B = bdays(); Object.keys(B).forEach(function (k) { var dd = daysTo(nextOcc(B[k])); if (dd <= 7) { var d = dealBy(k); out.push({ t: 'b', k: k, name: d ? nm(d) : k.split('|').slice(-1)[0], days: dd, num: d && d.numbers && d.numbers[0] || '', plan: d && d.plan || '', price: d && d.price || '' }); } });
    try { window.hubRenew.all().forEach(function (r) { var dt = new Date(String(r.due).slice(0, 10) + 'T00:00:00'); if (isNaN(dt)) return; var dd = daysTo(dt); if (dd >= -3 && dd <= 14) out.push({ t: 'r', k: r.id, name: r.name, days: dd, num: r.number, plan: r.plan, price: r.price, date: String(r.due).slice(0, 10) }); }); } catch (e) {}
    return out.sort(function (a, b) { return a.days - b.days; });
  }
  function msgFor(it) { var g = greet(); return fill(it.t === 'b' ? g.bday : g.renew, { name: it.name, plan: it.plan, price: it.price, date: it.date || '' }); }
  function wa(num, text) { var d = String(num || '').replace(/\D/g, ''); if (d.length === 7) d = '960' + d; return 'https://wa.me/' + d + '?text=' + encodeURIComponent(text); }
  function greetPanel() {
    var L = greetItems(), g = greet();
    var html = (L.length ? L.map(function (it, i) { return '<div class="w2-row"><div><b>' + (it.t === 'b' ? 'Birthday – ' : 'Renewal – ') + esc(it.name) + '</b><i>' + (it.days === 0 ? 'today' : it.days < 0 ? Math.abs(it.days) + ' day' + (it.days === -1 ? '' : 's') + ' ago' : 'in ' + it.days + ' day' + (it.days === 1 ? '' : 's')) + (it.plan ? ' · ' + esc(it.plan) : '') + '</i></div><button type="button" class="w2-b" data-g="' + i + '">Message</button></div>'; }).join('') : '<p>No birthdays this week and no renewals in the next 14 days.</p>') + '<div class="w2-card"><h4>Message templates</h4><label class="w2-note">Birthday</label><textarea class="w2-in" data-gt="bday">' + esc(g.bday) + '</textarea><label class="w2-note">Renewal</label><textarea class="w2-in" data-gt="renew">' + esc(g.renew) + '</textarea><p class="w2-note">Use {name} {plan} {price} {date}. Birthdays are added on a deal or contact page.</p></div>';
    var o = overlay('Greetings and renewals', html, true); o.__L = L;
    o.addEventListener('change', function (e) { var t = e.target.closest('[data-gt]'); if (!t) return; var x = jget(GK, {}); x[t.getAttribute('data-gt')] = t.value; jset(GK, x); toast('Template saved'); });
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; var it = o.__L[+b.getAttribute('data-g')]; msgBox(it); });
  }
  function msgBox(it) {
    var o = overlay('Message to ' + it.name, '<textarea class="w2-in" data-mt>' + esc(msgFor(it)) + '</textarea><div class="w2-row" style="border:0"><button type="button" class="w2-b" data-m="copy">Copy</button>' + (it.num ? '<button type="button" class="w2-b pri" data-m="wa">WhatsApp</button>' : '') + '</div>');
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; var tx = o.querySelector('[data-mt]').value; if (b.getAttribute('data-m') === 'copy') { try { navigator.clipboard.writeText(tx); toast('Copied'); } catch (x) {} } else window.open(wa(it.num, tx), '_blank', 'noopener'); });
  }
  function bdayCard(d) {
    var v = bdays()[d.key] || '', val = v ? (new Date().getFullYear() + '-' + v) : ''; var r = null; try { r = window.hubRenew.forName(d.name); } catch (e) {}
    return '<div class="w2-card bd-card" data-bd="' + esc(d.key) + '"><h4>Greetings</h4><label class="w2-note" for="bd_' + esc(d.key) + '">Birthday</label><input type="date" class="w2-in" id="bd_' + esc(d.key) + '" data-bday="' + esc(d.key) + '" value="' + esc(val) + '"><div class="w2-row" style="border:0;padding-top:0"><button type="button" class="w2-b" data-bd-msg="b">Birthday message</button>' + (r ? '<button type="button" class="w2-b" data-bd-msg="r">Renewal message</button>' : '') + '</div></div>';
  }
  function dealCardMsg(d, kind) {
    if (kind === 'b') return msgBox({ t: 'b', name: nm(d), num: d.numbers && d.numbers[0], plan: d.plan, price: d.price });
    var r = null; try { r = window.hubRenew.all().filter(function (x) { return String(x.name).trim().toLowerCase() === String(d.name).trim().toLowerCase(); })[0]; } catch (e) {} if (r) msgBox({ t: 'r', name: r.name, num: r.number || (d.numbers && d.numbers[0]), plan: r.plan, price: r.price, date: String(r.due).slice(0, 10) });
  }
  var GT = 0; function dailyNudge() {
    var k = 'hub_greet_seen'; if (jget(k, '') === ymd(new Date())) return; var L = greetItems().filter(function (i) { return i.days === 0; }); if (!L.length) return; jset(k, ymd(new Date())); toast(L.length + ' birthday/renewal today – Tools → Greetings');
  }

  // =========================================================== record page: mount cards
  function mountRec() {
    var host = document.getElementById('recView'); if (!host || host.style.display === 'none') return; var cur; try { cur = window.hubRecord.current(); } catch (e) { return; } if (!cur || cur.kind !== 'd') return; var aside = host.querySelector('.rc-l'); if (!aside) return; var d = dealBy(cur.id); if (!d) return;
    var html = bdayCard(d), old = aside.querySelector('.bd-card');
    if (!old || old.getAttribute('data-bd') !== d.key) { if (old) old.remove(); var t = document.createElement('div'); t.innerHTML = html; aside.appendChild(t.firstChild); }
    var hh = histCard(d), ho = aside.querySelector('.hs-card'); var sig = String((hist().d[d.key] || []).length);
    if (!ho || ho.getAttribute('data-hs') !== d.key || ho.getAttribute('data-n') !== sig) { if (ho) ho.remove(); var t2 = document.createElement('div'); t2.innerHTML = hh; var el = t2.firstChild; el.setAttribute('data-n', sig); aside.appendChild(el); }
  }
  var RT = null; new MutationObserver(function () { var h = document.getElementById('recView'); if (!h || h.style.display === 'none') return; if (!RT) RT = setTimeout(function () { RT = 0; mountRec(); }, 120); }).observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hs-restore]'); if (b) { restore(b.getAttribute('data-key'), +b.getAttribute('data-hs-restore')); return; }
    b = e.target.closest && e.target.closest('[data-bd-msg]'); if (b) { var c = b.closest('[data-bd]'), d = c && dealBy(c.getAttribute('data-bd')); if (d) dealCardMsg(d, b.getAttribute('data-bd-msg')); return; }
    b = e.target.closest && e.target.closest('.w2-ov [data-open]'); if (b) { var ov = b.closest('.w2-ov'); if (ov) ov.remove(); try { window.hubRecord.open('d', b.getAttribute('data-open')); } catch (x) {} }
  });
  document.addEventListener('change', function (e) { var t = e.target && e.target.closest && e.target.closest('[data-hc-bt]'); if (t) { try { window.hubTasksFilter('bt', t.value); } catch (x) {} } });
  document.addEventListener('change', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-bday')) { var B = bdays(), k = t.getAttribute('data-bday'); if (t.value) B[k] = t.value.slice(5); else delete B[k]; jset(BK, B); toast(t.value ? 'Birthday saved' : 'Birthday removed'); } });

  // =========================================================== N6 snooze with time of day
  function bestHour() { try { var t = window.hubCalls.topHours(1)[0]; return t ? t.h : 10; } catch (e) { return 10; } }
  function nextWorkDay(from) { if (window.hubOff) return window.hubOff.next(from); var d = new Date(from.getTime() + 864e5); if (d.getDay() === 5) d = new Date(d.getTime() + 864e5); return d; }
  function at(d, h, m) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m || 0, 0, 0); return x; }
  function snoozeOptions() {
    var n = new Date(), o = [], later = new Date(n.getTime() + 2 * 36e5); if (later.getDate() === n.getDate() && later.getHours() < 22) o.push(['Later today (+2 h)', later]);
    if (n.getHours() < 17) o.push(['This evening 5 pm', at(n, 17)]);
    var nd = nextWorkDay(n), bh = bestHour(); o.push(['Tomorrow 9 am', at(nd, 9)]); o.push(['Tomorrow at best hour (' + (window.hubCalls ? window.hubCalls.slotLabel(bh) : bh + ':00') + ')', at(nd, bh)]);
    var mon = new Date(n); do { mon = new Date(mon.getTime() + 864e5); } while (mon.getDay() !== 6); o.push(['Next Saturday 9 am', at(mon, 9)]); return o;
  }
  function snoozeMenu(id, label) {
    var o = overlay('Snooze' + (label ? ' – ' + label : ''), snoozeOptions().map(function (x, i) { return '<button type="button" class="w2-b" style="display:block;width:100%;text-align:left;margin:6px 0;padding:11px 14px" data-sn="' + i + '">' + esc(x[0]) + '</button>'; }).join('') + '<label class="w2-note" style="display:block;margin-top:10px">Pick date and time</label><input type="datetime-local" class="w2-in" data-sn-c><button type="button" class="w2-b pri" data-sn-go>Snooze until then</button>'); var opts = snoozeOptions();
    function apply(dt) { var ok = false; try { ok = window.hubTasksPatch(id, { due: ymd(dt), time: pad(dt.getHours()) + ':' + pad(dt.getMinutes()), remindAt: dt.getTime(), reminded: false }); } catch (e) {} o.remove(); if (ok) { toast('Snoozed to ' + dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + pad(dt.getHours()) + ':' + pad(dt.getMinutes())); buzz(10); } else toast('Could not snooze this item'); }
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-sn]'); if (b) return apply(opts[+b.getAttribute('data-sn')][1]); if (e.target.closest('[data-sn-go]')) { var v = o.querySelector('[data-sn-c]').value; if (!v) return toast('Pick a date and time first'); apply(new Date(v)); } });
  }

  // =========================================================== N2 swipe
  var SW = null;
  function swSetup() {
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return; var el = e.target.closest && e.target.closest('#tkList .tk-card, #dealsView .dl-tr:not(.dl-th)'); if (!el || e.target.closest('button,input,select,textarea,a')) return; var isT = el.classList.contains('tk-card'); if (isT && el.classList.contains('done')) return;
      SW = { el: el, x: e.clientX, y: e.clientY, dx: 0, lock: 0, task: isT, id: pid(el) }; el.classList.add('sw-on');
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (!SW) return; var dx = e.clientX - SW.x, dy = e.clientY - SW.y; if (!SW.lock) { if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.6) SW.lock = 1; else if (Math.abs(dy) > 10) { reset(); return; } else return; }
      SW.dx = Math.max(-140, Math.min(140, dx)); SW.el.style.transform = 'translateX(' + SW.dx + 'px)'; hint();
    }, true);
    function end() { if (!SW) return; var s = SW; if (s.lock && Math.abs(s.dx) >= 80) { var dir = s.dx > 0 ? 'r' : 'l'; reset(); act(s, dir); } else reset(); }
    document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', reset, true);
  }
  function pid(el) { return el.getAttribute('data-id') || el.getAttribute('data-key') || (el.querySelector('[data-key]') ? el.querySelector('[data-key]').getAttribute('data-key') : ''); }
  function hint() {
    var s = SW; if (!s) return; var h = s.el.querySelector('.sw-hint.' + (s.dx > 0 ? 'l' : 'r')); if (!h) { h = document.createElement('span'); h.className = 'sw-hint ' + (s.dx > 0 ? 'l' : 'r'); h.textContent = s.task ? (s.dx > 0 ? 'Done' : 'Snooze') : (s.dx > 0 ? 'Log call' : 'Open'); s.el.appendChild(h); } h.style.opacity = Math.min(1, Math.abs(s.dx) / 80);
  }
  function reset() { if (!SW) return; var el = SW.el; el.style.transition = 'transform .18s'; el.style.transform = ''; setTimeout(function () { el.style.transition = ''; el.classList.remove('sw-on'); el.querySelectorAll('.sw-hint').forEach(function (h) { h.remove(); }); }, 200); SW = null; }
  function act(s, dir) {
    buzz(14);
    if (s.task) { if (dir === 'r') { var c = s.el.querySelector('.tk-chk'); if (c) c.click(); } else snoozeMenu(s.id, (s.el.querySelector('.tk-title') || {}).textContent || ''); return; }
    var key = s.id; if (dir === 'r') { try { window.hubCalls.openMenu(s.el, key); } catch (e) {} } else { try { window.hubRecord.open('d', key); } catch (e) {} }
  }

  // =========================================================== N26 focus mode
  var FC = null;
  function focusList() {
    var L = []; try { L = window.hubTasksOpenList(); } catch (e) {} var today = ymd(new Date()); L = L.filter(function (t) { return !t.due || t.due <= today; });
    try { L = window.hubCalls.ORD.by(L, 'tasks', function (t) { return window.hubCalls.dealForTask(t); }, 'auto'); } catch (e) {}
    var over = L.filter(function (t) { return t.due && t.due < today; }), rest = L.filter(function (t) { return !(t.due && t.due < today); }); return over.concat(rest);
  }
  function openFocus() {
    if (FC) return; var list = focusList(), total = list.length, doneN = 0, idx = 0, t0 = Date.now(), skipped = {}, tm;
    var o = document.createElement('div'); o.className = 'fc-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Focus mode'); document.body.appendChild(o); FC = o;
    function cur() { return list.filter(function (t) { return !skipped[t.id]; })[0]; }
    function close() { clearInterval(tm); o.remove(); FC = null; document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    function draw() {
      var t = cur(); if (!t) { o.innerHTML = '<div class="fc-top"><b>Focus</b><button type="button" class="w2-b" data-f="x">Close</button></div><div class="fc-main"><div class="fc-t">' + (total ? 'All clear.' : 'Nothing due.') + '</div><div class="fc-s">' + (total ? doneN + ' done' + (Object.keys(skipped).length ? ', ' + Object.keys(skipped).length + ' skipped' : '') + '. Nice work.' : 'No open tasks are due today or earlier.') + '</div></div>'; return; }
      var d = null; try { d = window.hubCalls.dealForTask(t); } catch (e) {} var num = (t.src && t.src.number) || (d && d.numbers && d.numbers[0]) || '', pill = ''; try { if (d) pill = window.hubCalls.pill(d); } catch (e) {}
      o.innerHTML = '<div class="fc-top"><span>' + (doneN + 1) + ' of ' + total + '</span><span class="fc-tm" data-tm>0:00</span><button type="button" class="w2-b" data-f="x">Exit</button></div><div class="fc-bar"><i style="width:' + (total ? Math.round(doneN / total * 100) : 0) + '%"></i></div><div class="fc-main"><div class="fc-t">' + esc(t.title || 'Task') + '</div><div class="fc-s">' + esc((t.src && t.src.deal) || '') + (num ? ' · ' + esc(num) : '') + (t.due ? ' · due ' + esc(t.due) : '') + '</div><div>' + pill + '</div>' + (t.notes ? '<div class="fc-s">' + esc(t.notes) + '</div>' : '') + '</div><div class="fc-act"><button type="button" class="pri" data-f="done">Done</button>' + (num ? '<button type="button" data-f="call">Call</button><button type="button" data-f="wa">WhatsApp</button>' : '') + (d ? '<button type="button" data-f="oc">Log outcome</button>' : '') + '<button type="button" data-f="snooze">Snooze</button><button type="button" data-f="skip">Skip</button></div>'; t0 = Date.now();
    }
    tm = setInterval(function () { var e = o.querySelector('[data-tm]'); if (e) { var s = Math.floor((Date.now() - t0) / 1000); e.textContent = Math.floor(s / 60) + ':' + pad(s % 60); } }, 1000);
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]'); if (!b) return; var a = b.getAttribute('data-f'), t = cur(); if (a === 'x') return close(); if (!t) return;
      var d = null; try { d = window.hubCalls.dealForTask(t); } catch (x) {} var num = String((t.src && t.src.number) || (d && d.numbers && d.numbers[0]) || '').replace(/\D/g, ''); if (num.length === 7) num = '960' + num;
      if (a === 'done') { try { window.hubTasksPatch(t.id, { done: true }); } catch (x) {} skipped[t.id] = 1; doneN++; buzz(16); draw(); }
      else if (a === 'skip') { skipped[t.id] = 1; draw(); }
      else if (a === 'call') location.href = 'tel:+' + num; else if (a === 'wa') window.open('https://wa.me/' + num, '_blank', 'noopener');
      else if (a === 'oc' && d) { try { window.hubCalls.openMenu(b, d.key); } catch (x) {} }
      else if (a === 'snooze') { snoozeMenu(t.id, t.title); var chk = setInterval(function () { if (!document.querySelector('.w2-ov')) { clearInterval(chk); var u = []; try { u = window.hubTasksOpenList().filter(function (z) { return z.id === t.id; }); } catch (x2) {} if (u[0] && u[0].due > ymd(new Date())) skipped[t.id] = 1; if (FC) draw(); } }, 300); }
    });
    draw();
  }

  // =========================================================== N3 one-hand dock
  function ohOn() { return jget(OH, false) === true; }
  function ohApply() { document.documentElement.classList.toggle('hb-onehand', ohOn()); var d = document.querySelector('.oh-dock'); if (ohOn() && !d) { d = document.createElement('div'); d.className = 'oh-dock'; d.setAttribute('role', 'toolbar'); d.setAttribute('aria-label', 'Quick actions'); d.innerHTML = '<button type="button" data-oh="day"><b>＋</b>Day End</button><button type="button" data-oh="tasks"><b>✓</b>Tasks</button><button type="button" data-oh="focus"><b>◎</b>Focus</button><button type="button" data-oh="deal"><b>▦</b>Deals</button><button type="button" data-oh="log"><b>✆</b>Call</button>'; document.body.appendChild(d); d.addEventListener('click', function (e) { var b = e.target.closest('[data-oh]'); if (!b) return; var a = b.getAttribute('data-oh'); buzz(8); if (a === 'day') window.hubShow('day'); else if (a === 'tasks') window.hubShow('tasks'); else if (a === 'deal') window.hubShow('dealboard'); else if (a === 'focus') openFocus(); else if (a === 'log') { try { window.hubCalls.pick(); } catch (x) {} } }); } else if (!ohOn() && d) d.remove(); }
  function ohToggle() { jset(OH, !ohOn()); ohApply(); toast(ohOn() ? 'One-hand mode on (phone: dock at the bottom)' : 'One-hand mode off'); }

  // =========================================================== N14 empty states
  var ES = [
    ['#crmView', 'tbody tr, .cm-card, .cm-row', 'No contacts here yet', 'Add a contact or import a list. Clear the filters if you expected some.', 'Add contact', function () { var b = document.querySelector('#crmView [data-a="add"], #crmView .cm-add, #crmView button[id*="Add"]'); if (b) b.click(); }],
    ['#ticketsView', '.tk-row, tbody tr, .tc-card, .cm-card, .cm-pc[data-id], .tc-tr[data-id]', 'No tickets', 'Open tickets will appear here. Clear the filters if you expected some.', null],
    ['#lostView', 'tbody tr, .ld-row, .cm-card, .ld-card', 'No lost deals', 'Deals marked Closed Lost or Churn are listed here with the reason.', null]
  ];
  function emptyScan() {
    ES.forEach(function (c) { var v = document.querySelector(c[0]); if (!v || v.offsetParent === null) return; var has = v.querySelector(c[1]), txt = v.querySelector('.tc-empty,.tk-empty,.cm-empty,.dl-empty,.ld-empty,.es-box')   /* Round 83: not .es59 itself – counting its own box made it remove and re-add itself every 0.5 s (the blink / jumping list) */, host = v.querySelector('.cm-body,.cm-wrap,tbody,.ld-body') || v; var old = v.querySelector('.es59');
      if (has || txt) { if (old) old.remove(); return; } if (old || v.querySelector('table') && v.querySelector('table tbody tr')) return; var e = document.createElement('div'); e.className = 'es59'; e.innerHTML = '<b>' + esc(c[2]) + '</b><span>' + esc(c[3]) + '</span>' + (c[5] ? '<button type="button" class="w2-b pri" data-es>' + esc(c[4]) + '</button>' : ''); var par = host.tagName === 'TBODY' ? v : host; par.appendChild(e); if (c[5]) e.querySelector('[data-es]').addEventListener('click', c[5]); });
  }
  var ET = null; new MutationObserver(function () { if (!ET) ET = setTimeout(function () { ET = 0; emptyScan(); }, 500); }).observe(document.body, { childList: true, subtree: true });

  // labels for the icon-only HR top buttons (phones)
  function hrLabels() { document.querySelectorAll('#hrOv .hr-top [data-a=pal],#hrOv .hr-top [data-a=thm],#hrOv .hr-top [data-a=close]').forEach(function (b) { if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', { pal: 'Colour palette', thm: 'Switch light or dark', close: 'Close HR' }[b.getAttribute('data-a')]); }); }
  var HT = null; new MutationObserver(function () { if (!HT) HT = setTimeout(function () { HT = 0; hrLabels(); }, 200); }).observe(document.body, { childList: true });
  // =========================================================== N12 copy chips on touch (long-press a hub row)
  (function () {
    var ROWS = '#dealsView .dl-tr:not(.dl-th)[data-key], #dealsView .cm-pc[data-key], #dealboardView .dl-tr:not(.dl-th)[data-key], #dealboardView .cm-pc[data-key], #crmView tbody tr[data-a="open"], #crmView .cm-pc[data-id], #ticketsView .tc-card, #tkList .tk-card', tm = 0, sx = 0, sy = 0, shown = false;
    function fl() { return document.getElementById('hubRowCopy'); }
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return; var f = fl(); if (f && f.contains(e.target)) return; if (shown && f) { f.classList.remove('show', 'touch'); shown = false; }
      var row = e.target.closest && e.target.closest(ROWS); if (!row || e.target.closest('button,input,select,textarea,a')) return; sx = e.clientX; sy = e.clientY; clearTimeout(tm);
      tm = setTimeout(function () { var f2 = fl(); if (!f2) return; row.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); if (f2.classList.contains('show')) { f2.classList.add('touch'); shown = true; buzz(14); } }, 450);
    }, true);
    document.addEventListener('pointermove', function (e) { if (tm && (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8)) { clearTimeout(tm); tm = 0; } }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { clearTimeout(tm); tm = 0; }, true); });
    document.addEventListener('contextmenu', function (e) { if (shown && e.target.closest && e.target.closest(ROWS)) e.preventDefault(); }, true);
    window.addEventListener('scroll', function () { shown = false; var f = fl(); if (f) f.classList.remove('touch'); }, true);
  })();

  // renewal message on the Renewals board
  function rnMsg(host) { host.querySelectorAll('.rn-c').forEach(function (c) { if (c.querySelector('[data-rn-msg]')) return; var rb = c.querySelector('[data-ren]'); if (!rb) return; var m = document.createElement('button'); m.type = 'button'; m.className = 'hr-b'; m.setAttribute('data-rn-msg', rb.getAttribute('data-ren')); m.textContent = 'Message'; rb.parentNode.insertBefore(m, rb.nextSibling); }); }
  var RM = 0; new MutationObserver(function () { if (RM) return; RM = setTimeout(function () { RM = 0; document.querySelectorAll('.rn-board').forEach(rnMsg); }, 150); }).observe(document.body, { childList: true });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-rn-msg]'); if (!b) return; e.stopPropagation(); var id = b.getAttribute('data-rn-msg'), r = null; try { r = window.hubRenew.all().filter(function (x) { return String(x.id) === id; })[0]; } catch (x) {} if (r) msgBox({ t: 'r', name: r.name, num: r.number, plan: r.plan, price: r.price, date: String(r.due).slice(0, 10) }); }, true);

  // ---------- init
  setTimeout(function () { sweep(); ohApply(); dailyNudge(); swSetup(); }, 3500); setInterval(sweep, 45000); document.addEventListener('hubcalls', function () { setTimeout(sweep, 200); });
  var items = window.hubToolsItems = window.hubToolsItems || [];
  items.push({ label: 'Focus mode', icon: '◎', fn: openFocus }); items.push({ label: function () { return 'One-hand mode' + (ohOn() ? ' (on)' : ''); }, icon: '⇲', fn: ohToggle }); items.push({ label: 'Stuck deals', icon: '◷', fn: stuckPanel }); items.push({ label: 'Greetings and renewals', icon: '❀', fn: greetPanel });
  window.hubWork2 = { msgBox: msgBox, rnMsg: rnMsg, sweep: sweep, hist: hist, snapOf: snapOf, restore: restore, histCard: histCard, stuckLevel: stuckLevel, chips: chips, greetItems: greetItems, msgFor: msgFor, openFocus: openFocus, focusList: focusList, snoozeMenu: snoozeMenu, snoozeOptions: snoozeOptions, ohToggle: ohToggle, ohApply: ohApply, emptyScan: emptyScan, stuckPanel: stuckPanel, greetPanel: greetPanel, mountRec: mountRec, swipe: function () { return SW; } };
})();
