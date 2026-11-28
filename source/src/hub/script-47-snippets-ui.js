// ===== Round 30: Snippets manager (hub) — add / edit / duplicate / delete / folders / search / import / export / starter pack =====
(function () {
  'use strict';
  var S = function () { return window.hubSnippets; }, api = null, Q = '', FO = '', editing = null;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(m) { try { window.hubKit && hubKit.toast ? hubKit.toast(m) : (window.toast && window.toast(m)); } catch (e) {} var t = document.createElement('div'); t.className = 'sf-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1600); }
  function uid() { return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  var CMDS = [['{date}', 'Today'], ['{date+1}', 'Tomorrow'], ['{date-1}', 'Yesterday'], ['{date+7}', 'Next week'], ['{time}', 'Time'], ['{weekday}', 'Weekday'], ['{month}', 'Month'], ['{ask:Label}', 'Ask me'], ['{choose:A|B|C}', 'Choose'], ['{clipboard}', 'Clipboard'], ['{number}', 'Number'], ['{deal}', 'Deal'], ['{cursor}', 'Cursor']];
  function folders() { var m = {}; S().get().items.forEach(function (s) { m[s.folder || 'General'] = 1; }); return Object.keys(m).sort(); }
  function list() {
    var st = S().get(), q = Q.trim().toLowerCase(), fo = FO;
    var items = st.items.filter(function (s) { return (!fo || (s.folder || 'General') === fo) && (!q || (s.trigger + ' ' + s.text + ' ' + (s.folder || '')).toLowerCase().indexOf(q) >= 0); });
    return items.map(function (s) {
      return '<div class="sn-row' + (s.on === false ? ' off' : '') + '" data-id="' + esc(s.id) + '"><code>' + esc(s.trigger) + '</code><span class="sn-pv" title="' + esc(s.text) + '">' + esc(S().preview(s.text).replace(/\n/g, ' ↵ ')) + '</span><small>' + esc(s.folder || 'General') + (s.imm ? ' · instant' : '') + '</small>' +
        '<label class="cz-sw" title="Turn this shortcut on or off"><input type="checkbox" data-a="sw"' + (s.on === false ? '' : ' checked') + '><i></i></label><button class="kt-btn" data-a="edit">Edit</button><button class="kt-btn" data-a="dup">Duplicate</button><button class="kt-btn d" data-a="del">Delete</button></div>';
    }).join('') || '<div class="tk-empty">No shortcuts match.</div>';
  }
  function form(s) {
    var n = !s.id;
    return '<div class="sn-f"><label>Shortcut (what you type)<input id="snTr" value="' + esc(s.trigger || '.') + '" placeholder=".np" autocomplete="off"></label><label>Folder<input id="snFo" list="snFol" value="' + esc(s.folder || 'General') + '"><datalist id="snFol">' + folders().map(function (f) { return '<option value="' + esc(f) + '">'; }).join('') + '</datalist></label>' +
      '<label class="wide">Text it becomes<textarea id="snTx" rows="5" placeholder="Did not pick up. Will try again {date+1}.">' + esc(s.text || '') + '</textarea></label>' +
      '<div class="wide sn-cmds">' + CMDS.map(function (c) { return '<button type="button" class="kt-btn" data-ins="' + esc(c[0]) + '" title="Insert ' + esc(c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') + '</div>' +
      '<label class="cz-sw" style="margin-left:0"><input type="checkbox" id="snIm"' + (s.imm ? ' checked' : '') + '><i></i><span>Expand instantly (no space needed)</span></label>' +
      '<div class="wide sn-pre"><small>Preview</small><div id="snPv"></div></div><div class="wide tp-hint">Commands: {date} {date+3} {date:DD MMMM YYYY} {time} {weekday} {month} {year} {tomorrow} {ask:Label} {ask:Label=default} {choose:A|B} {clipboard} {number} {deal} {email} {cursor} {upper:text}. Tip: in any text box, backspace right after an expansion undoes it.</div>' +
      '<div class="wide" style="display:flex;gap:8px;justify-content:flex-end"><button class="kt-btn" data-a="cancel">Cancel</button><button class="kt-btn p" data-a="save">' + (n ? 'Add shortcut' : 'Save') + '</button></div></div>';
  }
  function draw() {
    if (!api) return; var st = S().get(), b = api.body.querySelector('#snBody'); if (!b) return;
    if (editing) { b.innerHTML = form(editing); upd(); return; }
    b.innerHTML = '<div class="sn-top"><input id="snQ" placeholder="Search shortcuts" value="' + esc(Q) + '"><select id="snFi"><option value="">All folders</option>' + folders().map(function (f) { return '<option' + (f === FO ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select>' +
      '<label class="cz-sw" title="Turn every shortcut on or off"><input type="checkbox" data-a="all"' + (st.on === false ? '' : ' checked') + '><i></i><span>' + (st.on === false ? 'All off' : 'Enabled') + '</span></label></div>' +
      '<div class="sn-bar"><button class="kt-btn p" data-a="new">+ New shortcut</button><button class="kt-btn" data-a="imp">Import</button><button class="kt-btn" data-a="exp">Export</button><button class="kt-btn" data-a="rest" title="Bring back any starter shortcuts you deleted">Restore starter pack</button><span class="tp-hint">' + st.items.length + ' shortcuts · works in every text box in the app</span></div><div class="sn-list">' + list() + '</div>';
  }
  function upd() { var t = api && api.body.querySelector('#snTx'), p = api && api.body.querySelector('#snPv'); if (t && p) p.textContent = S().preview(t.value); }
  function open() {
    if (api && api.pop && document.body.contains(api.pop)) api.close(); Q = ''; FO = ''; editing = null;
    api = hubKit.popup({ title: 'Snippets — text shortcuts', sub: 'Type a shortcut (like .np) followed by a space and it becomes the full text. Works everywhere you type.', wide: true, html: '<div id="snBody"></div>' });
    draw();
    var P = api.pop;
    P.addEventListener('input', function (e) { var t = e.target; if (t.id === 'snQ') { Q = t.value; P.querySelector('.sn-list').innerHTML = list(); } else if (t.id === 'snTx') upd(); });
    P.addEventListener('change', function (e) {
      var t = e.target; if (t.id === 'snFi') { FO = t.value; draw(); return; } var a = t.getAttribute('data-a'); if (!a) return; var st = S().get();
      if (a === 'all') { st.on = t.checked; S().save(); draw(); }
      if (a === 'sw') { var id = t.closest('.sn-row').getAttribute('data-id'), s = st.items.filter(function (x) { return x.id === id; })[0]; if (s) { s.on = t.checked; S().save(); t.closest('.sn-row').classList.toggle('off', !t.checked); } }
    });
    P.addEventListener('click', function (e) {
      var ins = e.target.closest('[data-ins]'); if (ins) { var ta = P.querySelector('#snTx'), v = ins.getAttribute('data-ins'), p0 = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, p0) + v + ta.value.slice(ta.selectionEnd || p0); ta.focus(); ta.setSelectionRange(p0 + v.length, p0 + v.length); upd(); return; }
      var b = e.target.closest('[data-a]'); if (!b || b.type === 'checkbox') return; var a = b.getAttribute('data-a'), st = S().get(), row = b.closest('.sn-row'), id = row && row.getAttribute('data-id'), s = id && st.items.filter(function (x) { return x.id === id; })[0];
      if (a === 'new') { editing = { trigger: '.', text: '', folder: FO || 'General' }; draw(); }
      else if (a === 'edit' && s) { editing = Object.assign({}, s); draw(); }
      else if (a === 'cancel') { editing = null; draw(); }
      else if (a === 'dup' && s) { st.items.splice(st.items.indexOf(s) + 1, 0, Object.assign({}, s, { id: uid(), trigger: s.trigger + '2', std: 0 })); S().save(); draw(); toast('Duplicated — change the new shortcut'); }
      else if (a === 'del' && s) { if (b.dataset.sure === '1') { st.items.splice(st.items.indexOf(s), 1); S().save(); draw(); } else { b.dataset.sure = '1'; b.textContent = 'Sure?'; setTimeout(function () { b.dataset.sure = ''; b.textContent = 'Delete'; }, 2500); } }
      else if (a === 'save') {
        var tr = P.querySelector('#snTr').value.trim(), tx = P.querySelector('#snTx').value, fo = P.querySelector('#snFo').value.trim() || 'General', im = P.querySelector('#snIm').checked;
        if (!tr || /\s/.test(tr)) return toast('The shortcut cannot be empty or contain spaces'); if (!tx) return toast('Write the text it should become');
        if (st.items.some(function (x) { return x.trigger === tr && x.id !== editing.id; })) return toast('Another shortcut already uses ' + tr);
        if (editing.id) { var cur = st.items.filter(function (x) { return x.id === editing.id; })[0]; if (cur) Object.assign(cur, { trigger: tr, text: tx, folder: fo, imm: im }); }
        else st.items.unshift({ id: uid(), trigger: tr, text: tx, folder: fo, on: true, imm: im });
        S().save(); editing = null; draw(); toast('Saved');
      }
      else if (a === 'exp') { var blob = new Blob([JSON.stringify({ snippets: st.items }, null, 2)], { type: 'application/json' }), u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'snippets.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 500); }
      else if (a === 'imp') { var f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = function () { var r = new FileReader(); r.onload = function () { try { var j = JSON.parse(r.result), arr = Array.isArray(j) ? j : j.snippets || j.items; var n = 0; (arr || []).forEach(function (x) { if (!x || !x.trigger || !x.text) return; var ex = st.items.filter(function (y) { return y.trigger === x.trigger; })[0]; if (ex) { Object.assign(ex, { text: x.text, folder: x.folder || ex.folder }); } else st.items.push({ id: uid(), trigger: String(x.trigger), text: String(x.text), folder: x.folder || 'Imported', on: x.on !== false, imm: !!x.imm }); n++; }); S().save(); draw(); toast('Imported ' + n + ' shortcuts'); } catch (er) { toast('That file is not a snippets export'); } }; r.readAsText(f.files[0]); }; f.click(); }
      else if (a === 'rest') { var have = {}; st.items.forEach(function (x) { have[x.trigger] = 1; }); var add = S().starter().filter(function (x) { return !have[x.trigger]; }); add.forEach(function (x, i) { x.id = uid() + i; }); st.items = st.items.concat(add); S().save(); draw(); toast(add.length ? 'Restored ' + add.length + ' starter shortcuts' : 'All starter shortcuts are already there'); }
    });
  }
  window.hubSnippetsUI = { open: open };
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Snippets (text shortcuts)', icon: '⌨', fn: open });
  var g = 0; document.addEventListener('keydown', function (e) { if (/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName) || (e.target && e.target.isContentEditable)) return; var k = (e.key || '').toLowerCase(); if (Date.now() - g < 1500 && k === 's') { g = 0; e.preventDefault(); open(); } else if (k === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey) g = Date.now(); else g = 0; });
  var css = document.createElement('style'); css.id = 'snUiStyle'; css.textContent =
    '.sn-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}.sn-top input{flex:1 1 180px}.sn-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px}.sn-list{max-height:52vh;overflow:auto}' +
    '.sn-row{display:grid;grid-template-columns:minmax(64px,auto) 1fr auto auto auto auto auto;gap:8px;align-items:center;padding:7px 4px;border-bottom:1px solid rgba(255,255,255,.08)}.sn-row.off{opacity:.5}.sn-row code{font:700 .82rem var(--dv-mono,monospace);color:var(--accent2,#fe5968);background:rgba(var(--accent-rgb,225,42,57),.12);padding:2px 8px;border-radius:7px}' +
    '.sn-pv{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.84rem}.sn-row small{opacity:.65;white-space:nowrap}@media(max-width:640px){.sn-row{grid-template-columns:auto 1fr auto;grid-auto-flow:row}.sn-row small{display:none}}' +
    '.sn-f{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sn-f .wide{grid-column:1/-1}.sn-f label{display:flex;flex-direction:column;gap:4px;font-size:.78rem}.sn-cmds{display:flex;gap:5px;flex-wrap:wrap}.sn-pre #snPv{white-space:pre-wrap;border:1px dashed rgba(var(--accent-rgb,225,42,57),.4);border-radius:10px;padding:8px 10px;min-height:2.2em}';
  document.head.appendChild(css);
})();
