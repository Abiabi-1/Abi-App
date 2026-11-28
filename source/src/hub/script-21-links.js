
// ===== hubLinks: Deals <-> Contacts <-> Tickets associations (automatic + manual, HubSpot style) =====
(function () {
  'use strict';
  var KEY = 'links_v1', $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var TYPES = { d: 'Deal', c: 'Contact', t: 'Ticket' }, PLURAL = { d: 'Deals', c: 'Contacts', t: 'Tickets' };
  function load() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} o = o && typeof o === 'object' ? o : {}; return { v: 1, add: Array.isArray(o.add) ? o.add : [], rm: Array.isArray(o.rm) ? o.rm : [] }; }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function pk(a, b) { return a < b ? a + '\n' + b : b + '\n' + a; }
  function dg(x) { return String(x || '').replace(/\D/g, '').slice(-9); }
  function lc(x) { return String(x || '').trim().toLowerCase(); }

  // ---------- the records ----------
  function dealList() { try { return window.hubDeals.deals().list; } catch (e) { return []; } }
  function contactList() { try { return window.hubCRM.all(); } catch (e) { return []; } }
  function ticketList() { try { return window.hubTickets.all(); } catch (e) { return []; } }
  function cName(c) { return (window.hubCRM && window.hubCRM.name) ? window.hubCRM.name(c) : (c.company || (c.phones || [])[0] || 'Unnamed'); }
  function info(ref) {
    var t = ref.charAt(0), id = ref.slice(2), x, i, L;
    if (t === 'd') { L = dealList(); for (i = 0; i < L.length; i++) if (L[i].key === id) { x = L[i]; return { ref: ref, t: t, id: id, title: x.name || (x.numbers || [])[0] || '(no name)', sub: [(x.numbers || [])[0], x.stage].filter(Boolean).join(' · ') }; } }
    else if (t === 'c') { x = window.hubCRM && window.hubCRM.get(id); if (x && !x.archived) return { ref: ref, t: t, id: id, title: cName(x), sub: [(x.phones || [])[0], (x.emails || [])[0]].filter(Boolean).join(' · ') }; }
    else { L = ticketList(); for (i = 0; i < L.length; i++) if (L[i].id === id) { x = L[i]; return { ref: ref, t: t, id: id, title: x.subject || '(no subject)', sub: [x.contact, x.stage && x.closed ? 'closed' : 'open'].filter(Boolean).join(' · ') }; } }
    return null;
  }
  // ---------- automatic links: same number (last 9 digits), same email, same name ----------
  var synced = 0;
  function auto() {
    if (!synced) { synced = 1; try { window.hubCRM.sync(); } catch (e) {} }
    var out = {}, D = dealList(), C = contactList(), T = ticketList(), cn = {}, cm = {}, cc = {}, tn = {}, td = {};
    function ad(m, k, v) { if (k) (m[k] = m[k] || []).push(v); }
    function link(a, b) { out[pk(a, b)] = 1; }
    C.forEach(function (c) { (c.phones || []).forEach(function (p) { ad(cn, dg(p), c.id); }); (c.emails || []).forEach(function (e) { ad(cm, lc(e), c.id); }); ad(cc, lc(c.company), c.id); (c.dealIds || []).forEach(function (k) { link('d:' + k, 'c:' + c.id); }); });
    T.forEach(function (t) { ad(tn, dg(t.number), t.id); ad(td, lc(t.deal), t.id); ad(td, lc(t.contact), t.id); });
    D.forEach(function (d) {
      var r = 'd:' + d.key;
      (d.numbers || []).forEach(function (n) { (cn[dg(n)] || []).forEach(function (id) { link(r, 'c:' + id); }); (tn[dg(n)] || []).forEach(function (id) { link(r, 't:' + id); }); });
      if (d.email) (cm[lc(d.email)] || []).forEach(function (id) { link(r, 'c:' + id); });
      if (lc(d.name)) { (cc[lc(d.name)] || []).forEach(function (id) { link(r, 'c:' + id); }); (td[lc(d.name)] || []).forEach(function (id) { link(r, 't:' + id); }); }
    });
    T.forEach(function (t) {
      var r = 't:' + t.id; (cn[dg(t.number)] || []).forEach(function (id) { link(r, 'c:' + id); }); if (t.email) (cm[lc(t.email)] || []).forEach(function (id) { link(r, 'c:' + id); });
      if (lc(t.contact)) (cc[lc(t.contact)] || []).forEach(function (id) { link(r, 'c:' + id); });
    });
    return out;
  }
  // everything linked to ref: [{ref,t,id,title,sub,auto}]
  function of(ref) {
    var L = load(), A = auto(), seen = {}, res = [], rm = {}; L.rm.forEach(function (p) { rm[pk(p[0], p[1])] = 1; });
    function push(other, isAuto) { if (other === ref || seen[other] || rm[pk(ref, other)]) return; var i = info(other); if (!i) return; seen[other] = 1; i.auto = isAuto; res.push(i); }
    Object.keys(A).forEach(function (k) { var p = k.split('\n'); if (p[0] === ref) push(p[1], true); else if (p[1] === ref) push(p[0], true); });
    L.add.forEach(function (p) { if (p[0] === ref) push(p[1], false); else if (p[1] === ref) push(p[0], false); });
    return res;
  }
  function add(a, b) { var L = load(), k = pk(a, b); L.rm = L.rm.filter(function (p) { return pk(p[0], p[1]) !== k; }); if (!L.add.some(function (p) { return pk(p[0], p[1]) === k; })) L.add.push([a, b]); save(L); }
  function remove(a, b) { var L = load(), k = pk(a, b); L.add = L.add.filter(function (p) { return pk(p[0], p[1]) !== k; }); if (!L.rm.some(function (p) { return pk(p[0], p[1]) === k; })) L.rm.push([a, b]); save(L); }
  function repoint(from, to) { var L = load(), ch = false; [L.add, L.rm].forEach(function (a) { a.forEach(function (p) { if (p[0] === from) { p[0] = to; ch = true; } if (p[1] === from) { p[1] = to; ch = true; } }); }); if (ch) save(L); }
  function linked(a, b) { return of(a).some(function (x) { return x.ref === b; }); }

  // ---------- navigation ----------
  var back = [];
  function closeOverlays() { Array.prototype.forEach.call(document.querySelectorAll('.tc-ov,.kt-ov'), function (o) { o.remove(); }); }
  function go(ref, from) {
    var t = ref.charAt(0), id = ref.slice(2); if (from) back.push(from); closeOverlays();
    if (t === 'd') { window.hubShow('dealboard'); setTimeout(function () { window.hubDeals.open(id); }, 40); }
    else if (t === 'c') { window.hubCRM.open(id); }
    else { window.hubShow('tickets'); setTimeout(function () { window.hubTickets.open(id); }, 40); }
  }

  // ---------- the Associations block ----------
  function groupHtml(ref, t, list) {
    var items = list.filter(function (x) { return x.t === t; });
    return '<div class="hl-g"><div class="hl-gh"><b>' + PLURAL[t] + '</b><span>' + items.length + '</span></div>' + (items.length ? items.map(function (x) {
      return '<div class="hl-r"><button type="button" class="hl-open" data-hl="go" data-ref="' + esc(x.ref) + '"><b>' + esc(x.title) + '</b>' + (x.sub ? '<i>' + esc(x.sub) + '</i>' : '') + '</button>' + (x.auto ? '<span class="hl-tag">auto</span>' : '') + '<button type="button" class="hl-x" data-hl="rm" data-ref="' + esc(x.ref) + '" title="Remove association">✕</button></div>';
    }).join('') : '<div class="hl-none">None yet</div>') + '</div>';
  }
  function blockHtml(ref) {
    var list = of(ref), t = ref.charAt(0), order = t === 'd' ? ['t'] : t === 'c' ? ['d', 't'] : ['d'], bk = back.length ? back[back.length - 1] : null, bi = bk ? info(bk) : null;
    return '<div class="hl-assoc" data-ref="' + esc(ref) + '"><div class="hl-top"><b>Associations</b>' + (bi ? '<button type="button" class="hl-bk" data-hl="back">← Back to ' + esc(bi.title.slice(0, 24)) + '</button>' : '') + '<button type="button" class="hl-mg" data-hl="manage">Manage</button></div><div class="hl-gs">' + order.map(function (x) { return groupHtml(ref, x, list); }).join('') + '</div>' + (t === 'd' ? '<button type="button" class="hl-nt" data-a="newticket">+ New ticket for this deal</button>' : '') + '</div>';
  }
  function refresh() { Array.prototype.forEach.call(document.querySelectorAll('.hl-assoc'), function (b) { var n = document.createElement('div'); n.innerHTML = blockHtml(b.getAttribute('data-ref')); b.parentNode.replaceChild(n.firstChild, b); }); }

  // ---------- Manage popup: search existing / add new ----------
  function manage(ref) {
    var t0 = ref.charAt(0), tabs = ['d', 't'].filter(function (x) { return x !== t0; }), cur = tabs[0], q = '', api, me = info(ref);
    function candidates() {
      var L = cur === 'd' ? dealList().map(function (d) { return 'd:' + d.key; }) : cur === 'c' ? contactList().map(function (c) { return 'c:' + c.id; }) : ticketList().map(function (t) { return 't:' + t.id; });
      var hay = {}; L = L.map(info).filter(Boolean); L.forEach(function (i) { hay[i.ref] = lc(i.title + ' ' + i.sub); });
      var s = lc(q);
      return L.filter(function (i) { return !s || hay[i.ref].indexOf(s) >= 0; }).slice(0, 40);
    }
    function html() {
      var cs = candidates();
      return '<div class="hl-tabs">' + tabs.map(function (x) { return '<button type="button" class="' + (x === cur ? 'on' : '') + '" data-hl="tab" data-t="' + x + '">' + PLURAL[x] + '</button>'; }).join('') + '</div>' +
        '<input type="search" class="hl-q" placeholder="Search existing ' + PLURAL[cur].toLowerCase() + ' by name" value="' + esc(q) + '" autocomplete="off">' +
        '<div class="hl-list">' + (cs.length ? cs.map(function (i) { var on = linked(ref, i.ref); return '<div class="hl-r"><div class="hl-open2"><b>' + esc(i.title) + '</b>' + (i.sub ? '<i>' + esc(i.sub) + '</i>' : '') + '</div><button type="button" class="hl-ab' + (on ? ' on' : '') + '" data-hl="tog" data-ref="' + esc(i.ref) + '">' + (on ? 'Remove' : 'Add') + '</button></div>'; }).join('') : '<div class="hl-none">No matches. Add a new one below.</div>') + '</div>' +
        '<div class="hl-new"><b>+ New ' + TYPES[cur].toLowerCase() + '</b><div class="hl-nf"><input data-f="name" placeholder="' + (cur === 't' ? 'Subject' : cur === 'd' ? 'Deal name' : 'Name / company') + '"></div><button type="button" class="hl-cr" data-hl="create">Create and associate</button></div>';
    }
    api = window.hubKit.popup({ title: 'Manage associations', sub: me ? me.title : '', html: html() });
    function redraw(keepFocus) { var y = api.body.scrollTop; api.body.innerHTML = html(); api.body.scrollTop = y; if (keepFocus) { var i = api.body.querySelector('.hl-q'); if (i) { i.focus(); var l = i.value.length; try { i.setSelectionRange(l, l); } catch (e) {} } } refresh(); }
    api.body.addEventListener('input', function (e) { if (e.target.classList.contains('hl-q')) { q = e.target.value; var y = api.body.querySelector('.hl-list'); var tmp = document.createElement('div'); tmp.innerHTML = html(); y.innerHTML = tmp.querySelector('.hl-list').innerHTML; } });
    api.body.addEventListener('click', function (e) {
      var b = e.target.closest('[data-hl]'); if (!b) return; var a = b.getAttribute('data-hl');
      if (a === 'tab') { cur = b.getAttribute('data-t'); q = ''; redraw(); }
      else if (a === 'tog') { var r = b.getAttribute('data-ref'); if (linked(ref, r)) remove(ref, r); else add(ref, r); redraw(); }
      else if (a === 'create') {
        var f = {}; Array.prototype.forEach.call(api.body.querySelectorAll('.hl-nf input'), function (i) { f[i.getAttribute('data-f')] = i.value.trim(); });
        if (!f.name) { toast('Add a name'); return; } if (window.hubPrivacy) f.name = window.hubPrivacy.cleanText(f.name);
        var id;
        if (cur === 'c') id = window.hubCRM.create(f);
        else if (cur === 'd') id = window.hubDeals.create(f);
        else id = window.hubTickets.create({ subject: f.name || 'New ticket', contact: me ? me.title : '', deal: t0 === 'd' && me ? me.title : '' });
        add(ref, cur + ':' + id); q = ''; toast(TYPES[cur] + ' created and associated'); redraw();
      }
    });
  }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.hl-assoc [data-hl]'); if (!b) return; var a = b.getAttribute('data-hl'), box = b.closest('.hl-assoc'), ref = box.getAttribute('data-ref');
    e.stopPropagation(); e.preventDefault();
    if (a === 'go') go(b.getAttribute('data-ref'), ref);
    else if (a === 'rm') { remove(ref, b.getAttribute('data-ref')); refresh(); }
    else if (a === 'manage') manage(ref);
    else if (a === 'back') { var r = back.pop(); if (r) go(r, null); }
  }, true);
  // the +New ticket button lives inside the deal modal's own handler (data-a="newticket")

  // ---------- injection into the existing screens ----------
  function wrap(ref) { var d = document.createElement('div'); d.innerHTML = blockHtml(ref); return d.firstChild; }
  function inject() {
    // deal record
    Array.prototype.forEach.call(document.querySelectorAll('.dl-rec'), function (m) {
      if (m.querySelector('.hl-assoc')) return; var ov = m.closest('[data-key]'); if (!ov) return;
      var secs = Array.prototype.slice.call(m.querySelectorAll('.dl-sec')), first = null;
      secs.forEach(function (s) { var h = (s.querySelector('b') || {}).textContent || ''; if (/^Associated contacts/.test(h)) { first = first || s; } else if (/^Tickets \(/.test(h)) { first = first || s; } });
      var blk = wrap('d:' + ov.getAttribute('data-key'));
      if (first) { first.parentNode.insertBefore(blk, first); secs.forEach(function (s) { var h = (s.querySelector('b') || {}).textContent || ''; if (/^Associated contacts/.test(h) || /^Tickets \(/.test(h)) s.remove(); }); }
      else m.appendChild(blk);
    });
    // ticket
    Array.prototype.forEach.call(document.querySelectorAll('.tc-ov[data-tid]'), function (ov) {
      if (ov.querySelector('.hl-assoc')) return; var f = ov.querySelector('form'); if (!f) return; var h = f.querySelector('.tc-hist'), blk = wrap('t:' + ov.getAttribute('data-tid'));
      if (h) h.parentNode.insertBefore(blk, h); else { var mb = f.querySelector('.tc-mb'); f.insertBefore(blk, mb); }
    });
    // contact profile
    var cv = $('crmView'), cid = window.hubCRM && window.hubCRM.current && window.hubCRM.current();
    if (cv && cid && cv.style.display !== 'none') { var tabs = cv.querySelector('.cm-tabs'); if (tabs && !cv.querySelector('.hl-assoc')) tabs.parentNode.insertBefore(wrap('c:' + cid), tabs); }
    bars();
  }
  // ---------- Deals · Contacts · Tickets sub-section bar ----------
  var SUBS = [['dealboard', 'Deals', 'dealsView'], ['tickets', 'Tickets', 'ticketsView']];
  function bars() {
    SUBS.forEach(function (s) {
      var v = $(s[2]); if (!v || v.style.display === 'none' || v.querySelector(':scope > .hl-sub')) return;
      var d = document.createElement('div'); d.className = 'hl-sub';
      d.innerHTML = SUBS.map(function (x) { return '<button type="button" class="' + (x[0] === s[0] ? 'on' : '') + '" data-sub="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '';
      var r = document.createElement('div'); r.className = 'hl-rec';
      r.innerHTML = '<span>Records</span><button type="button" data-sub="deals" title="Won Deals">Won Deals</button><button type="button" data-sub="lost" title="Lost Deals">Lost Deals</button>';
      v.insertBefore(r, v.firstChild); v.insertBefore(d, v.firstChild);
    });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.hl-sub [data-sub],.hl-rec [data-sub],.hb-trail [data-sub]'); if (!b) return; e.preventDefault(); closeOverlays(); back = []; window.hubShow(b.getAttribute('data-sub')); });
  var pend = 0; function sched() { if (pend) return; pend = setTimeout(function () { pend = 0; try { inject(); } catch (er) {} }, 30); }
  function init() {
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
    ['dealsView', 'crmView', 'ticketsView'].forEach(function (id) { var v = $(id); if (v) new MutationObserver(sched).observe(v, { childList: true, attributes: true, attributeFilter: ['style'] }); });
    var css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
  }
  var CSS = '.hl-assoc{border:1px solid var(--border);border-radius:var(--r3,14px);background:rgba(var(--accent-rgb),.04);padding:12px 14px;margin:12px 0;font-size:.85rem}' +
    '.hl-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}.hl-top b{font-size:.95rem;margin-right:auto}' +
    '.hl-mg,.hl-bk,.hl-nt,.hl-cr,.hl-ab{font:600 .78rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:6px 14px;cursor:pointer}' +
    '.hl-mg,.hl-cr,.hl-ab.on{background:var(--accent);color:var(--on-t,#fff);border-color:var(--accent)}.hl-ab.on{background:var(--bar);color:var(--accent)}.hl-nt{margin-top:10px}' +
    '.hl-gs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.hl-g{min-width:0;border:1px solid var(--border);border-radius:12px;padding:8px 10px;background:var(--bar)}' +
    '.hl-gh{display:flex;justify-content:space-between;font-size:.8rem;margin-bottom:4px}.hl-gh span{opacity:.6}' +
    '.hl-r{display:flex;align-items:center;gap:6px;padding:5px 0;border-top:1px solid var(--border);min-width:0}.hl-r:first-of-type{border-top:0}' +
    '.hl-open,.hl-open2{flex:1;min-width:0;text-align:left;background:none;border:0;color:var(--text);font:inherit;font-family:inherit;padding:2px 0;cursor:pointer;display:block}.hl-open2{cursor:default}' +
    '.hl-open b,.hl-open2 b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--accent)}.hl-open2 b{color:var(--text)}.hl-open i,.hl-open2 i{display:block;font-style:normal;font-size:.72rem;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.hl-tag{font-size:.62rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;border:1px solid var(--border);border-radius:999px;padding:1px 7px;opacity:.7;flex:none}' +
    '.hl-x{background:none;border:0;color:var(--text);opacity:.45;cursor:pointer;font-size:.8rem;padding:4px 6px;flex:none}.hl-x:hover{opacity:1}.hl-none{opacity:.5;font-size:.78rem;padding:4px 0}' +
    '.hl-tabs{display:flex;gap:6px;margin-bottom:10px}.hl-tabs button{flex:1;font:600 .8rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:8px;cursor:pointer}.hl-tabs button.on{background:var(--accent);color:var(--on-t,#fff);border-color:var(--accent)}' +
    '.hl-q,.hl-nf input{width:100%;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:10px 12px;font:inherit;font-family:inherit;font-size:.88rem}' +
    '.hl-list{max-height:34vh;overflow:auto;margin:8px 0;-webkit-overflow-scrolling:touch}.hl-list .hl-r{padding:7px 0}' +
    '.hl-new{border-top:1px solid var(--border);padding-top:10px}.hl-nf{display:grid;gap:6px;margin:8px 0}' +
    '.hl-sub{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px;padding:4px;border:1px solid var(--border);border-radius:999px;background:var(--bar);width:max-content;max-width:100%}.hl-sub button{font:600 .8rem inherit;font-family:inherit;background:none;color:var(--text);border:0;border-radius:999px;padding:7px 16px;cursor:pointer;opacity:.75}.hl-sub button.on{background:var(--accent);color:var(--on-t,#fff);opacity:1}' +
    '@media(max-width:640px){.hl-sub{width:100%;justify-content:space-between}.hl-sub button{padding:7px 10px;flex:1}}';
  window.hubLinks = { of: of, add: add, remove: remove, repoint: repoint, go: go, manage: manage, info: info, refresh: refresh };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
