// ===== Round 41: Message Templates page – categories you can scroll, copy, use, move (phone + PC) =====
(function () {
  'use strict';
  var L = window.hubLib, esc = L.esc, TK = 'tools_v1', PK = 'hub_templates', MK = 'hub_tplmeta_v1';
  var FIELDS = ['name', 'deal', 'number', 'plan', 'price', 'stage', 'date'];
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function T() { var o = jget(TK, {}); if (!o || typeof o !== 'object') o = {}; o.templates = Array.isArray(o.templates) ? o.templates : []; o.tcats = Array.isArray(o.tcats) ? o.tcats : []; return o; }
  function P() { try { return window.hubTemplates.list(); } catch (e) { return []; } }
  function meta() { var m = jget(MK, {}); return m && typeof m === 'object' ? m : {}; }
  function all() {
    var m = meta(), out = [];
    T().templates.forEach(function (t) { var u = 't:' + t.id; out.push({ u: u, src: 't', id: t.id, name: t.name || '', text: t.text || '', subject: '', ch: 'any', cat: t.cat || '', m: m[u] || {} }); });
    P().forEach(function (t) { var u = 'p:' + t.id; out.push({ u: u, src: 'p', id: t.id, name: t.name || '', text: t.body || '', subject: t.subject || '', ch: t.ch === 'mail' ? 'mail' : 'wa', cat: t.cat || '', m: m[u] || {} }); });
    return out;
  }
  function cats() { return T().tcats; }
  function catOk(id) { return !!id && cats().some(function (c) { return c.id === id; }); }
  function setMeta(u, fn) { var m = meta(); m[u] = m[u] || {}; fn(m[u]); jset(MK, m); }
  function writeItem(it) {
    if (it.src === 't') { var D = T(), x = D.templates.filter(function (z) { return z.id === it.id; })[0]; if (!x) { x = { id: it.id }; D.templates.push(x); } x.name = it.name; x.text = it.text; x.cat = it.cat; jset(TK, D); }
    else { var A = P().map(function (z) { return Object.assign({}, z); }), y = A.filter(function (z) { return z.id === it.id; })[0]; if (!y) { y = { id: it.id }; A.push(y); } y.name = it.name; y.body = it.text; y.subject = it.subject; y.ch = it.ch === 'mail' ? 'mail' : 'wa'; y.cat = it.cat; jset(PK, A); }
  }
  function removeItem(it) {
    if (it.src === 't') { var D = T(); D.templates = D.templates.filter(function (z) { return z.id !== it.id; }); jset(TK, D); }
    else jset(PK, P().filter(function (z) { return z.id !== it.id; }));
  }
  function mkNew(cat, ch) { var id = uid(ch === 'any' ? 'tp' : 'tp'); return { u: (ch === 'any' ? 't:' : 'p:') + id, src: ch === 'any' ? 't' : 'p', id: id, name: '', text: '', subject: '', ch: ch, cat: cat || '', m: {} }; }
  function ctxFill(text, c) { return String(text || '').replace(/\{(\w+)\}/g, function (m, k) { return c && c[k] != null && c[k] !== '' ? c[k] : (c && FIELDS.indexOf(k) >= 0 ? '' : m); }); }

  var S = { cat: '', q: '', sel: false, picked: {}, ctx: null, ctxName: '', spy: true }, host = null, feed = null, chipsEl = null;
  function ensure() {
    if (host) return host; host = document.createElement('div'); host.id = 'tpgView'; host.className = 'tpg'; host.style.display = 'none';
    host.innerHTML = '<div class="tpg-top"><button type="button" class="tpg-b" data-a="back" aria-label="Back">←</button><b class="tpg-t">Message templates</b><span class="tpg-sp"></span><button type="button" class="tpg-b" data-a="sel">Select</button><button type="button" class="tpg-b tpg-pr" data-a="new">+ New</button></div>' +
      '<div class="tpg-sub"><input id="tpgQ" type="search" placeholder="Search templates" autocomplete="off"><button type="button" class="tpg-b" data-a="ctx" id="tpgCtx">Fill for: nobody</button></div>' +
      '<div class="tpg-body"><div class="tpg-chips" id="tpgChips"></div><div class="tpg-feed" id="tpgFeed"></div></div><div class="tpg-selbar" id="tpgSel"></div>';
    document.body.appendChild(host); feed = host.querySelector('#tpgFeed'); chipsEl = host.querySelector('#tpgChips');
    host.addEventListener('click', onClick); host.addEventListener('input', function (e) { if (e.target.id === 'tpgQ') { S.q = e.target.value; draw(); } });
    feed.addEventListener('scroll', spy, { passive: true });
    host.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.tpg-card'); if (!c) return; try { e.dataTransfer.setData('text/plain', c.getAttribute('data-u')); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} c.classList.add('drag'); });
    host.addEventListener('dragend', function (e) { host.querySelectorAll('.drag,.over').forEach(function (n) { n.classList.remove('drag', 'over'); }); });
    host.addEventListener('dragover', function (e) { var c = e.target.closest && e.target.closest('[data-drop]'); if (c) { e.preventDefault(); host.querySelectorAll('.over').forEach(function (n) { n.classList.remove('over'); }); c.classList.add('over'); } });
    host.addEventListener('drop', function (e) { var c = e.target.closest && e.target.closest('[data-drop]'); if (!c) return; e.preventDefault(); var u = ''; try { u = e.dataTransfer.getData('text/plain'); } catch (x) {} var it = all().filter(function (z) { return z.u === u; })[0]; if (it) { moveTo([it], c.getAttribute('data-drop')); } host.querySelectorAll('.over').forEach(function (n) { n.classList.remove('over'); }); });
    return host;
  }
  function groups() {
    var q = S.q.toLowerCase(), l = all().filter(function (t) { return !q || (t.name + ' ' + t.text + ' ' + t.subject).toLowerCase().indexOf(q) >= 0; }), g = [];
    var fav = l.filter(function (t) { return t.m.fav; }), rec = l.filter(function (t) { return t.m.last; }).sort(function (a, b) { return b.m.last - a.m.last; }).slice(0, 5);
    if (!q && fav.length) g.push({ id: '__fav', name: '★ Favourites', items: fav, noDrop: 1 });
    if (!q && rec.length) g.push({ id: '__rec', name: '🕘 Recent', items: rec, noDrop: 1 });
    cats().forEach(function (c) { var it = l.filter(function (t) { return t.cat === c.id; }); if (it.length || !q) g.push({ id: c.id, name: (c.ic ? c.ic + ' ' : '') + c.name, items: it, cat: c }); });
    var un = l.filter(function (t) { return !catOk(t.cat); }); if (un.length || !q) g.push({ id: '', name: 'Uncategorised', items: un });
    return g;
  }
  function hl(t) { var q = S.q.trim(); var s = esc(t); if (!q) return s; try { return s.replace(new RegExp('(' + esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); } catch (e) { return s; } }
  function badge(t) { return t.ch === 'wa' ? '<span class="tpg-bd wa">WhatsApp</span>' : t.ch === 'mail' ? '<span class="tpg-bd em">Email</span>' : '<span class="tpg-bd">Any</span>'; }
  function card(t) {
    var txt = S.ctx ? ctxFill(t.text, S.ctx) : t.text;
    return '<div class="tpg-card' + (S.picked[t.u] ? ' pk' : '') + '" draggable="' + (S.sel ? 'false' : 'true') + '" data-u="' + esc(t.u) + '">' +
      '<div class="tpg-ch">' + (S.sel ? '<button type="button" class="tpg-ck' + (S.picked[t.u] ? ' on' : '') + '" data-a="pick" data-u="' + esc(t.u) + '" aria-label="Select">' + (S.picked[t.u] ? '✓' : '') + '</button>' : '') + '<b>' + hl(t.name || 'Untitled') + '</b>' + badge(t) + '<button type="button" class="tpg-st' + (t.m.fav ? ' on' : '') + '" data-a="fav" data-u="' + esc(t.u) + '" aria-label="Favourite">' + (t.m.fav ? '★' : '☆') + '</button></div>' +
      (t.subject ? '<div class="tpg-subj">' + hl(S.ctx ? ctxFill(t.subject, S.ctx) : t.subject) + '</div>' : '') +
      '<div class="tpg-tx">' + hl(txt) + '</div>' +
      '<div class="tpg-ft"><button type="button" class="tpg-b tpg-pr" data-a="copy" data-u="' + esc(t.u) + '">Copy</button><button type="button" class="tpg-b" data-a="use" data-u="' + esc(t.u) + '">Use</button><button type="button" class="tpg-b" data-a="move" data-u="' + esc(t.u) + '">Move</button><button type="button" class="tpg-b" data-a="edit" data-u="' + esc(t.u) + '">Edit</button>' + ((t.m.uses || 0) ? '<span class="tpg-use">Used ' + t.m.uses + '×</span>' : '') + '</div></div>';
  }
  function chipHtml(g, i) { return '<button type="button" class="tpg-c' + (S.cat === g.id ? ' on' : '') + '" data-a="jump" data-id="' + esc(g.id) + '"' + (g.noDrop ? '' : ' data-drop="' + esc(g.id) + '"') + '>' + esc(g.name) + ' <em>' + g.items.length + '</em></button>'; }
  function draw() {
    ensure(); var g = groups(), keep = feed.scrollTop;
    chipsEl.innerHTML = g.map(chipHtml).join('') + '<button type="button" class="tpg-c add" data-a="catnew">+ Category</button>' + '<button type="button" class="tpg-c add" data-a="catmgr">⚙ Categories</button>';
    feed.innerHTML = g.map(function (x) {
      return '<section class="tpg-sec" id="tpgS' + esc(x.id || '_u') + '" data-id="' + esc(x.id) + '"' + (x.noDrop ? '' : ' data-drop="' + esc(x.id) + '"') + '><h3>' + esc(x.name) + ' <em>' + x.items.length + '</em></h3>' + (x.items.length ? '<div class="tpg-grid">' + x.items.map(card).join('') + '</div>' : '<div class="tpg-none">Nothing here yet. Drag a template here or use Move.</div>') + '</section>';
    }).join('') || '<div class="tpg-none">No templates yet. Tap + New.</div>';
    if (!cats().length && !S.q) feed.insertAdjacentHTML('afterbegin', '<div class="tpg-starter"><b>Organise your templates</b><span>Add starter categories (Follow-ups, Payments, Greetings, Demos, General) and sort the ones you have.</span><button type="button" class="tpg-b tpg-pr" data-a="starter">Add starter categories</button></div>');
    feed.scrollTop = keep; selBar();
    var c = host.querySelector('#tpgCtx'); c.textContent = 'Fill for: ' + (S.ctx ? (S.ctxName || 'contact') : 'nobody'); c.classList.toggle('on', !!S.ctx); host.querySelector('[data-a=sel]').textContent = S.sel ? 'Done' : 'Select';
  }
  function spy() {
    if (!S.spy) return; var top = feed.getBoundingClientRect().top + 24, cur = null;
    feed.querySelectorAll('.tpg-sec').forEach(function (s) { if (s.getBoundingClientRect().top <= top) cur = s.getAttribute('data-id'); });
    if (cur != null && cur !== S.cat) { S.cat = cur; chipsEl.querySelectorAll('.tpg-c[data-id]').forEach(function (c) { var on = c.getAttribute('data-id') === cur; c.classList.toggle('on', on); if (on && c.scrollIntoView) { var r = c.getBoundingClientRect(), pr = chipsEl.getBoundingClientRect(); if (chipsEl.scrollWidth > chipsEl.clientWidth && (r.left < pr.left || r.right > pr.right)) chipsEl.scrollLeft += r.left - pr.left - 20; } }); }
  }
  function selBar() { var b = host.querySelector('#tpgSel'), n = Object.keys(S.picked).length; b.classList.toggle('open', S.sel); b.innerHTML = S.sel ? '<span>' + n + ' selected</span><button type="button" class="tpg-b tpg-pr" data-a="movesel"' + (n ? '' : ' disabled') + '>Move to…</button><button type="button" class="tpg-b" data-a="delsel"' + (n ? '' : ' disabled') + '>Delete</button><button type="button" class="tpg-b" data-a="selall">All</button>' : ''; }
  // ---- sheets ----
  function sheet(html, cls) { closeSheet(); var o = document.createElement('div'); o.className = 'tpg-ov'; o.innerHTML = '<div class="tpg-sh ' + (cls || '') + '" role="dialog">' + html + '</div>'; document.body.appendChild(o); o.addEventListener('click', function (e) { if (e.target === o) closeSheet(); }); return o.firstChild; }
  function closeSheet() { document.querySelectorAll('.tpg-ov').forEach(function (n) { n.remove(); }); }
  function byU(u) { return all().filter(function (z) { return z.u === u; })[0]; }
  function moveTo(items, cat) { items.forEach(function (it) { it.cat = cat; writeItem(it); }); var nm = (cats().filter(function (c) { return c.id === cat; })[0] || {}).name || 'Uncategorised'; L.toast('Moved ' + items.length + ' to ' + nm); S.picked = {}; draw(); }
  function movePicker(items) {
    var h = '<div class="tpg-h"><b>Move to category</b><button type="button" class="tpg-x" data-s="x">×</button></div><div class="tpg-list">' + cats().map(function (c) { return '<button type="button" class="tpg-opt" data-s="to" data-id="' + esc(c.id) + '">' + esc((c.ic ? c.ic + ' ' : '') + c.name) + '</button>'; }).join('') + '<button type="button" class="tpg-opt" data-s="to" data-id="">Uncategorised</button><button type="button" class="tpg-opt add" data-s="newcat">+ New category</button></div>';
    var sh = sheet(h); sh.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b) return; var s = b.getAttribute('data-s'); if (s === 'x') closeSheet(); else if (s === 'to') { closeSheet(); moveTo(items, b.getAttribute('data-id')); } else if (s === 'newcat') { var id = addCat(); if (id) { closeSheet(); moveTo(items, id); } } });
  }
  function addCat() { var n = prompt('Category name'); if (!n || !n.trim()) return ''; var D = T(); if (D.tcats.some(function (c) { return c.name.toLowerCase() === n.trim().toLowerCase(); })) { L.toast('That category exists'); return ''; } var id = uid('tc'); D.tcats.push({ id: id, name: n.trim().slice(0, 24) }); jset(TK, D); return id; }
  function catMgr() {
    function body() { var C = cats(); return '<div class="tpg-h"><b>Categories</b><button type="button" class="tpg-x" data-s="x">×</button></div><div class="tpg-list">' + (C.map(function (c, i) { return '<div class="tpg-cr"><input data-s="ic" data-i="' + i + '" value="' + esc(c.ic || '') + '" maxlength="2" placeholder="🙂" aria-label="Emoji"><input data-s="nm" data-i="' + i + '" value="' + esc(c.name) + '" maxlength="24" aria-label="Name"><button type="button" class="tpg-b" data-s="up" data-i="' + i + '"' + (i ? '' : ' disabled') + '>↑</button><button type="button" class="tpg-b" data-s="dn" data-i="' + i + '"' + (i < C.length - 1 ? '' : ' disabled') + '>↓</button><button type="button" class="tpg-b" data-s="rm" data-i="' + i + '" aria-label="Remove">✕</button></div>'; }).join('') || '<div class="tpg-none">No categories yet.</div>') + '</div><div class="tpg-act"><button type="button" class="tpg-b" data-s="add">+ Add</button><button type="button" class="tpg-b tpg-pr" data-s="x">Done</button></div>'; }
    var sh = sheet(body());
    sh.addEventListener('input', function (e) { var k = e.target.getAttribute('data-s'), i = +e.target.getAttribute('data-i'); if (k !== 'nm' && k !== 'ic') return; var D = T(); if (!D.tcats[i]) return; if (k === 'nm') D.tcats[i].name = e.target.value.slice(0, 24); else D.tcats[i].ic = e.target.value; jset(TK, D); });
    sh.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b || b.tagName === 'INPUT') return; var s = b.getAttribute('data-s'), i = +b.getAttribute('data-i'), D = T();
      if (s === 'x') { closeSheet(); draw(); return; }
      if (s === 'add') { addCat(); } else if (s === 'up' && i > 0) { D.tcats.splice(i - 1, 0, D.tcats.splice(i, 1)[0]); jset(TK, D); } else if (s === 'dn' && i < D.tcats.length - 1) { D.tcats.splice(i + 1, 0, D.tcats.splice(i, 1)[0]); jset(TK, D); }
      else if (s === 'rm') { var c = D.tcats[i]; if (c && confirm('Remove "' + c.name + '"? Its templates stay, as Uncategorised.')) { D.templates.forEach(function (t) { if (t.cat === c.id) t.cat = ''; }); var A = P().map(function (z) { return Object.assign({}, z); }); A.forEach(function (t) { if (t.cat === c.id) t.cat = ''; }); jset(PK, A); D.tcats.splice(i, 1); jset(TK, D); } }
      sh.innerHTML = body(); });
  }
  function editor(it, isNew) {
    var h = '<div class="tpg-h"><b>' + (isNew ? 'New template' : 'Edit template') + '</b><button type="button" class="tpg-x" data-s="x">×</button></div><div class="tpg-form"><input id="tgN" placeholder="Template name" value="' + esc(it.name) + '" maxlength="40" autocomplete="off">' +
      '<div class="tpg-two"><select id="tgC" aria-label="Category"><option value="">Uncategorised</option>' + cats().map(function (c) { return '<option value="' + esc(c.id) + '"' + (it.cat === c.id ? ' selected' : '') + '>' + esc((c.ic ? c.ic + ' ' : '') + c.name) + '</option>'; }).join('') + '</select>' +
      '<select id="tgH" aria-label="Channel"' + (!isNew && it.src === 't' ? ' disabled' : '') + '><option value="any"' + (it.ch === 'any' ? ' selected' : '') + '>Any channel</option><option value="wa"' + (it.ch === 'wa' ? ' selected' : '') + '>WhatsApp</option><option value="mail"' + (it.ch === 'mail' ? ' selected' : '') + '>Email</option></select></div>' +
      '<input id="tgS" placeholder="Email subject" value="' + esc(it.subject) + '" style="display:' + (it.ch === 'mail' ? '' : 'none') + '"><textarea id="tgT" rows="7" placeholder="Message. Use {name} {deal} {plan} {price} {stage} {date}">' + esc(it.text) + '</textarea>' +
      '<div class="tpg-ins">' + FIELDS.map(function (f) { return '<button type="button" class="tpg-c" data-s="ins" data-k="' + f + '">{' + f + '}</button>'; }).join('') + '<span class="tpg-cc" id="tgCC"></span></div></div>' +
      '<div class="tpg-act">' + (isNew ? '' : '<button type="button" class="tpg-b" data-s="dup">Duplicate</button><button type="button" class="tpg-b" data-s="del">Delete</button>') + '<button type="button" class="tpg-b" data-s="x">Cancel</button><button type="button" class="tpg-b tpg-pr" data-s="save">Save</button></div>';
    var sh = sheet(h, 'big'), ta = sh.querySelector('#tgT'), cc = sh.querySelector('#tgCC'); function count() { cc.textContent = ta.value.length + ' characters'; } count(); ta.addEventListener('input', count);
    sh.querySelector('#tgH').addEventListener('change', function (e) { sh.querySelector('#tgS').style.display = e.target.value === 'mail' ? '' : 'none'; });
    sh.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b || /INPUT|SELECT|TEXTAREA/.test(b.tagName)) return; var s = b.getAttribute('data-s');
      if (s === 'x') closeSheet();
      else if (s === 'ins') { var k = '{' + b.getAttribute('data-k') + '}', p = ta.selectionStart == null ? ta.value.length : ta.selectionStart; ta.value = ta.value.slice(0, p) + k + ta.value.slice(ta.selectionEnd == null ? p : ta.selectionEnd); ta.focus(); ta.selectionStart = ta.selectionEnd = p + k.length; count(); }
      else if (s === 'save' || s === 'dup') {
        var nm = sh.querySelector('#tgN').value.trim(), tx = ta.value.trim(); if (!nm || !tx) return L.toast('Add a name and a message');
        var ch = sh.querySelector('#tgH').value, want = ch === 'any' ? 't' : 'p', cat = sh.querySelector('#tgC').value, sub = sh.querySelector('#tgS').value.trim(), n2;
        if (s === 'dup') { n2 = mkNew(cat, ch); nm = nm + ' (copy)'; } else if (isNew || it.src === want) n2 = isNew ? mkNew(cat, ch) : it; else { n2 = mkNew(cat, ch); removeItem(it); }
        n2.name = nm; n2.text = tx; n2.cat = cat; n2.subject = ch === 'mail' ? sub : ''; n2.ch = ch; writeItem(n2); closeSheet(); L.toast(s === 'dup' ? 'Duplicated' : 'Saved'); S.q = ''; host.querySelector('#tpgQ').value = ''; draw();
      } else if (s === 'del') { var snap = { src: it.src, id: it.id, name: it.name, text: it.text, subject: it.subject, ch: it.ch, cat: it.cat }; removeItem(it); closeSheet(); draw(); try { window.hubKit.undo('Template deleted', function () { writeItem(snap); draw(); }); } catch (x) { L.toast('Deleted'); } }
    });
    setTimeout(function () { var n = sh.querySelector('#tgN'); if (n && isNew) n.focus(); }, 60);
  }
  // ---- contact + use ----
  function dealsList() { try { return (window.hubDeals.deals().list || []).map(function (d) { return { key: d.key, name: d.name || '', num: (d.numbers || [])[0] || '' }; }); } catch (e) { return []; } }
  function pickContact(then) {
    var D = dealsList();
    var sh = sheet('<div class="tpg-h"><b>Fill templates for…</b><button type="button" class="tpg-x" data-s="x">×</button></div><input id="tgQ" type="search" placeholder="Search a deal" autocomplete="off"><div class="tpg-list" id="tgL"></div>');
    function list() { var q = sh.querySelector('#tgQ').value.toLowerCase(), l = D.filter(function (d) { return !q || (d.name + ' ' + d.num).toLowerCase().indexOf(q) >= 0; }).slice(0, 40); sh.querySelector('#tgL').innerHTML = '<button type="button" class="tpg-opt" data-s="none">Nobody (show raw text)</button>' + l.map(function (d, i) { return '<button type="button" class="tpg-opt" data-s="d" data-k="' + esc(d.key) + '">' + esc(d.name || d.num) + (d.num ? ' <em>' + esc(d.num) + '</em>' : '') + '</button>'; }).join('') || ''; }
    list(); sh.querySelector('#tgQ').addEventListener('input', list);
    sh.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b || b.tagName === 'INPUT') return; var s = b.getAttribute('data-s'); if (s === 'x') closeSheet(); else if (s === 'none') { S.ctx = null; S.ctxKey = ''; closeSheet(); draw(); if (then) then(); } else if (s === 'd') { var k = b.getAttribute('data-k'); try { var c = window.hubTemplates.ctx('d', k); S.ctx = c; S.ctxKey = k; S.ctxName = c.name || c.deal || ''; } catch (x) { S.ctx = null; } closeSheet(); draw(); if (then) then(); } });
  }
  function note(it) { setMeta(it.u, function (m) { m.uses = (m.uses || 0) + 1; m.last = Date.now(); }); }
  function use(it) {
    if (!S.ctx) return pickContact(function () { if (S.ctx) use(it); });
    var c = S.ctx, body = ctxFill(it.text, c), subj = ctxFill(it.subject, c), dig = String(c.number || '').replace(/\D/g, '');
    var sh = sheet('<div class="tpg-h"><b>' + esc(it.name) + ' → ' + esc(S.ctxName || c.name) + '</b><button type="button" class="tpg-x" data-s="x">×</button></div>' + (it.ch !== 'wa' ? '<div class="tpg-subj">Subject: <input id="tgSu" value="' + esc(subj || it.name) + '"></div>' : '') + '<textarea id="tgB" rows="8">' + esc(body) + '</textarea>' +
      '<div class="tpg-act"><button type="button" class="tpg-b" data-s="copy">Copy</button>' + (it.ch !== 'mail' ? '<button type="button" class="tpg-b tpg-pr" data-s="wa"' + (dig ? '' : ' disabled') + '>WhatsApp</button>' : '') + (it.ch !== 'wa' ? '<button type="button" class="tpg-b tpg-pr" data-s="em"' + (c.email ? '' : ' disabled') + '>Email</button>' : '') + '</div>' + (dig || it.ch === 'mail' ? '' : '<div class="tpg-warn">No phone number on this record.</div>') + (c.email || it.ch === 'wa' ? '' : '<div class="tpg-warn">No email on this record.</div>'));
    function log(kind) { try { window.hubDeals.markSent(S.ctxKey, kind); window.hubDeals.addNote(S.ctxKey, (kind === 'wa' ? 'WhatsApp' : 'Email') + ' template “' + it.name + '” sent'); } catch (x) {} note(it); }
    sh.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b || /INPUT|TEXTAREA/.test(b.tagName)) return; var s = b.getAttribute('data-s'), t = sh.querySelector('#tgB').value;
      if (s === 'x') closeSheet(); else if (s === 'copy') { L.copy(t); note(it); L.toast('Copied'); draw(); }
      else if (s === 'wa') { window.open('https://wa.me/' + dig + '?text=' + encodeURIComponent(t), '_blank', 'noopener'); log('wa'); closeSheet(); draw(); }
      else if (s === 'em') { var su = (sh.querySelector('#tgSu') || {}).value || it.name; window.open('mailto:' + c.email + '?subject=' + encodeURIComponent(su) + '&body=' + encodeURIComponent(t), '_blank', 'noopener'); log('mail'); closeSheet(); draw(); } });
  }
  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), u = b.getAttribute('data-u'), it = u ? byU(u) : null;
    if (a === 'back') close();
    else if (a === 'new') { var first = (S.cat && S.cat !== '__fav' && S.cat !== '__rec') ? S.cat : ''; editor(mkNew(first, 'any'), true); }
    else if (a === 'sel') { S.sel = !S.sel; S.picked = {}; draw(); }
    else if (a === 'pick') { if (S.picked[u]) delete S.picked[u]; else S.picked[u] = 1; draw(); }
    else if (a === 'selall') { all().forEach(function (t) { S.picked[t.u] = 1; }); draw(); }
    else if (a === 'movesel') { var l = Object.keys(S.picked).map(byU).filter(Boolean); if (l.length) movePicker(l); }
    else if (a === 'delsel') { var l2 = Object.keys(S.picked).map(byU).filter(Boolean); if (!l2.length || !confirm('Delete ' + l2.length + ' templates?')) return; var snaps = l2.map(function (z) { return { src: z.src, id: z.id, name: z.name, text: z.text, subject: z.subject, ch: z.ch, cat: z.cat }; }); l2.forEach(removeItem); S.picked = {}; draw(); try { window.hubKit.undo(snaps.length + ' deleted', function () { snaps.forEach(writeItem); draw(); }); } catch (x) {} }
    else if (a === 'fav' && it) { setMeta(it.u, function (m) { m.fav = !m.fav; }); draw(); }
    else if (a === 'copy' && it) { L.copy((it.subject ? (S.ctx ? ctxFill(it.subject, S.ctx) : it.subject) + '\n\n' : '') + (S.ctx ? ctxFill(it.text, S.ctx) : it.text)); note(it); L.toast('Copied'); b.textContent = 'Copied ✓'; setTimeout(function () { draw(); }, 900); }
    else if (a === 'use' && it) use(it);
    else if (a === 'move' && it) movePicker([it]);
    else if (a === 'edit' && it) editor(it, false);
    else if (a === 'ctx') pickContact();
    else if (a === 'starter') { var D = T(), mk = function (n, ic) { var id = uid('tc'); D.tcats.push({ id: id, name: n, ic: ic }); return id; }, fu = mk('Follow-ups', '🔁'), pay = mk('Payments', '💳'), gr = mk('Greetings', '👋'), dm = mk('Demos', '🎯'); mk('General', '📌'); D.templates.forEach(function (t) { var n = (t.name + ' ' + t.text).toLowerCase(); t.cat = /pay|renew|invoice|price/.test(n) ? pay : /follow/.test(n) ? fu : /demo/.test(n) ? dm : /hi |hello|thank|welcome|intro/.test(n) ? gr : t.cat; }); jset(TK, D); var A = P().map(function (z) { return Object.assign({}, z); }); A.forEach(function (t) { var n = (t.name + ' ' + t.body).toLowerCase(); t.cat = /pay|renew|invoice|price/.test(n) ? pay : /follow/.test(n) ? fu : /demo/.test(n) ? dm : /thank|welcome|intro/.test(n) ? gr : t.cat; }); jset(PK, A); L.toast('Categories added'); draw(); }
    else if (a === 'catnew') { var id = addCat(); if (id) draw(); }
    else if (a === 'catmgr') catMgr();
    else if (a === 'jump') { var id2 = b.getAttribute('data-id'), s = feed.querySelector('.tpg-sec[data-id="' + id2.replace(/"/g, '') + '"]'); S.cat = id2; S.spy = false; if (s) feed.scrollTo({ top: s.offsetTop - feed.offsetTop - 4, behavior: 'smooth' }); chipsEl.querySelectorAll('.tpg-c[data-id]').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-id') === id2); }); setTimeout(function () { S.spy = true; }, 700); }
  }
  function open(cat) { ensure(); host.style.display = 'flex'; document.body.classList.add('tpg-open'); S.picked = {}; S.sel = false; draw(); if (cat) { var b = chipsEl.querySelector('.tpg-c[data-id="' + cat + '"]'); if (b) b.click(); } try { history.replaceState(null, '', '#templates'); } catch (e) {} }
  function close() { if (!host) return; host.style.display = 'none'; document.body.classList.remove('tpg-open'); closeSheet(); try { if (location.hash === '#templates') history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && host && host.style.display !== 'none' && !document.querySelector('.tpg-ov')) close(); else if (e.key === 'Escape' && document.querySelector('.tpg-ov')) closeSheet(); });
  var items = window.hubToolsItems = window.hubToolsItems || []; items.forEach(function (i) { if (i.label === 'Message templates') i.fn = function () { open(); }; });
  window.hubTplPage = { open: open, close: close, isOpen: function () { return !!host && host.style.display !== 'none'; } };
  var st = document.createElement('style');
  st.textContent = '.tpg{position:fixed;inset:0;z-index:6;display:none;flex-direction:column;background:var(--bg,#000);color:var(--text);box-sizing:border-box;padding-top:env(safe-area-inset-top)}' +
    '.tpg-top{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--border);flex:0 0 auto}.tpg-t{font-size:1rem}.tpg-sp{flex:1}' +
    '.tpg-sub{display:flex;gap:8px;padding:8px 12px;flex:0 0 auto;align-items:center}.tpg-sub input{flex:1 1 0;min-width:0}.tpg input,.tpg-sh input,.tpg-sh textarea,.tpg-sh select{font-family:inherit;font-size:.85rem;padding:8px 10px;border-radius:9px;border:1px solid var(--border);background:var(--input-bg,var(--card-solid,#0a0304));color:inherit;box-sizing:border-box;max-width:100%}' +
    '.tpg-b{font:inherit;font-size:.74rem;font-weight:600;padding:6px 12px;border-radius:9px;border:1px solid var(--border);background:transparent;color:var(--text);cursor:pointer;white-space:nowrap}.tpg-b:hover{border-color:var(--accent)}.tpg-b:disabled{opacity:.4}.tpg-b.on{border-color:var(--accent);background:rgba(var(--accent-rgb),.16)}.tpg-pr{background:linear-gradient(135deg,var(--btn1,var(--accent)),var(--btn2,var(--accent)));border-color:transparent;color:#fff}' +
    '.tpg-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}.tpg-chips{display:flex;gap:6px;overflow-x:auto;padding:6px 12px 8px;flex:0 0 auto;scrollbar-width:none}.tpg-chips::-webkit-scrollbar{display:none}' +
    '.tpg-c{font:inherit;font-size:.72rem;padding:4px 11px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);cursor:pointer;white-space:nowrap;flex:0 0 auto;opacity:.85}.tpg-c em{font-style:normal;opacity:.6;margin-left:3px}.tpg-c:hover{border-color:var(--accent);opacity:1}.tpg-c.on{border-color:var(--accent);background:rgba(var(--accent-rgb),.2);opacity:1}.tpg-c.add{border-style:dashed}.over{outline:2px dashed var(--accent);outline-offset:-2px;background:rgba(var(--accent-rgb),.1)}' +
    '.tpg-feed{flex:1 1 auto;min-height:0;overflow-y:auto;padding:4px 12px 90px;scroll-behavior:auto}.tpg-sec{margin:0 0 16px;border-radius:12px}.tpg-sec h3{margin:6px 0 8px;font-size:.78rem;text-transform:uppercase;letter-spacing:.09em;color:var(--text3,var(--text2));position:sticky;top:0;background:var(--bg,#000);padding:4px 0;z-index:1}.tpg-sec h3 em{font-style:normal;opacity:.6}' +
    '.tpg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}.tpg-card{background:var(--card-solid);border:1px solid var(--border);border-radius:12px;padding:12px 14px;min-width:0;display:flex;flex-direction:column;gap:6px}.tpg-card.drag{opacity:.45}.tpg-card.pk{border-color:var(--accent)}' +
    '.tpg-ch{display:flex;align-items:center;gap:6px;min-width:0}.tpg-ch b{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.88rem}.tpg-bd{font-size:.58rem;text-transform:uppercase;letter-spacing:.06em;padding:2px 7px;border-radius:999px;border:1px solid var(--border);color:var(--text2)}.tpg-bd.wa{color:var(--green);border-color:rgba(74,222,128,.4)}.tpg-bd.em{color:var(--amber);border-color:rgba(251,191,36,.4)}' +
    '.tpg-st{background:transparent;border:0;color:var(--text2);font-size:1.05rem;cursor:pointer;padding:0 2px}.tpg-st.on{color:var(--amber)}.tpg-ck{width:22px;height:22px;border-radius:7px;border:1px solid var(--border);background:transparent;color:#fff;cursor:pointer;flex:0 0 auto;font-size:.8rem;line-height:1;padding:0}.tpg-ck.on{background:var(--accent);border-color:var(--accent)}' +
    '.tpg-tx{font-size:.8rem;line-height:1.45;color:var(--text2);white-space:pre-wrap;overflow-wrap:anywhere;max-height:9.5em;overflow-y:auto}.tpg-subj{font-size:.74rem;color:var(--text);opacity:.85}.tpg-tx mark,.tpg-ch mark{background:rgba(var(--accent-rgb),.35);color:inherit;border-radius:3px}' +
    '.tpg-ft{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:2px}.tpg-use{margin-left:auto;font-size:.66rem;opacity:.55}.tpg-none{font-size:.78rem;color:var(--text3,var(--text2));padding:10px 4px}' +
    '.tpg-selbar{display:none;position:fixed;left:8px;right:8px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:8;gap:8px;align-items:center;background:var(--card-solid);border:1px solid var(--accent);border-radius:14px;padding:8px 12px;box-shadow:var(--shadow);box-sizing:border-box}.tpg-selbar.open{display:flex}.tpg-selbar span{flex:1;font-size:.8rem}' +
    '.tpg-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;box-sizing:border-box}.tpg-sh{box-sizing:border-box;width:min(100%,460px);max-height:86vh;overflow-y:auto;background:var(--card-solid);color:var(--text);border:1px solid var(--accent);border-bottom:0;border-radius:16px 16px 0 0;padding:12px 14px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px}.tpg-sh.big{width:min(100%,560px)}' +
    '.tpg-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.tpg-h b{font-size:.92rem}.tpg-x{background:transparent;border:0;color:var(--text2);font-size:1.4rem;cursor:pointer;line-height:1}.tpg-list{display:flex;flex-direction:column;gap:6px;max-height:50vh;overflow-y:auto}.tpg-opt{font:inherit;font-size:.82rem;text-align:left;padding:10px 12px;border-radius:10px;border:1px solid var(--border);background:transparent;color:var(--text);cursor:pointer}.tpg-opt:hover{border-color:var(--accent)}.tpg-opt.add{border-style:dashed;color:var(--accent)}.tpg-opt em{font-style:normal;opacity:.55;margin-left:6px;font-size:.72rem}' +
    '.tpg-form{display:flex;flex-direction:column;gap:8px}.tpg-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tpg-ins{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.tpg-cc{margin-left:auto;font-size:.66rem;opacity:.55}.tpg-act{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.tpg-cr{display:flex;gap:5px;align-items:center}.tpg-cr input[data-s=ic]{width:46px;text-align:center}.tpg-cr input[data-s=nm]{flex:1;min-width:0}.tpg-warn{font-size:.72rem;color:var(--amber)}' +
    '@media (min-width:900px){.tpg-body{flex-direction:row}.tpg-chips{flex-direction:column;overflow-x:hidden;overflow-y:auto;width:230px;padding:8px 8px 20px 12px;flex:0 0 230px}.tpg-chips .tpg-c{text-align:left;border-radius:10px;width:100%;padding:7px 12px}.tpg-feed{padding-right:16px}.tpg-ov{align-items:center}.tpg-sh{border-radius:16px;border-bottom:1px solid var(--accent)}}' +
    '.tpg-starter{display:flex;flex-direction:column;gap:6px;align-items:flex-start;padding:12px 14px;margin:6px 0 12px;border:1px dashed var(--accent);border-radius:12px;font-size:.8rem}.tpg-starter span{opacity:.75}body.tpg-open{overflow:hidden}body.tpg-open #hbFab,body.tpg-open .qa-fab{display:none!important}';
  document.head.appendChild(st);
})();
