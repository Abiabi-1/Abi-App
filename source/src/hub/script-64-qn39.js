// Round 39: the Day End quick notes / templates / Contact row (with automatic WhatsApp Today & Email Today tasks), for any notes box.
// Used by Won Deals (form + Quick Add) and the hub record note box. API: hubQn39.mount({notes:fn,num:fn,name:fn})  hubQn39.saved(scopeKey,num,name,notes)
(function () {
  'use strict';
  if (window.__hubQn39) return; window.__hubQn39 = true;
  var PAR = window; try { if (window.parent && window.parent !== window && window.parent.document) PAR = window.parent; } catch (e) { PAR = window; }
  var UN_WA = /\b(?:unable|can.?t|cannot|could ?n.?t|couldn.?t|failed|fail(?:ed)? to|not able)\b[^.\n]{0,40}\bwhats ?app|\bwhats ?app\b[^.\n]{0,40}\b(?:unable|failed|not (?:available|working|installed|registered)|no account|blocked)\b|\b(?:not|isn.?t|no)\s+(?:on|in|using|have|has)\s+whats ?app\b|\bno whats ?app\b/i;
  var UN_EM = /\b(?:unable|can.?t|cannot|could ?n.?t|couldn.?t|failed|fail(?:ed)? to|not able|no way)\b[^.\n]{0,40}\be-?mail|\be-?mail\b[^.\n]{0,40}\b(?:bounc\w*|invalid|wrong|not working|unable|failed|undeliverable|doesn.?t exist|does not exist|rejected)\b|\bno e-?mail\b/i;
  var TO_WA = /\b(?:to|will|need to|needs to|must|should|going to|gonna|have to|has to|remember to|plan to)\s+(?:send\s+)?(?:(?:a|an|the)\s+)?(?:\w+\s+)?whats ?app\b|\bwhats ?app\s+(?:later|today|tomorrow|him|her|them|back|again)\b|\bsend\s+(?:it\s+)?(?:on\s+|via\s+|through\s+)?whats ?app\b/i;
  var TO_EM = /\b(?:to|will|need to|needs to|must|should|going to|gonna|have to|has to|remember to|plan to)\s+(?:send\s+)?(?:(?:a|an|the)\s+)?(?:\w+\s+)?e-?mail\b|\be-?mail\s+(?:later|today|tomorrow|him|her|them|back|again)\b|\bsend\s+(?:it\s+|an?\s+)?(?:by\s+|via\s+)?e-?mail\b/i;
  var SENT_EM = /\bemailed\b|\bmailed\b|\be-?mail\s+(?:was\s+)?sent\b|\bsent\s+(?:(?:an?|the|him|her|them)\s+)?(?:\w+\s+)?e-?mail\b|\be-?mail(?:ed)?\s+(?:to|him|her|them)\b/i;
  var FOLD = { wa: ['WhatsApp Today', '💬'], em: ['Email Today', '✉️'] };
  var PH = { wa: 'WhatsApp sent', nwa: 'Unable to WhatsApp', twa: 'WhatsApp today', em: 'Email sent', nem: 'Unable to email', tem: 'Email today' };
  var GROUP = { wa: ['wa', 'nwa', 'twa'], nwa: ['wa', 'nwa', 'twa'], twa: ['wa', 'nwa', 'twa'], em: ['em', 'nem', 'tem'], nem: ['em', 'nem', 'tem'], tem: ['em', 'nem', 'tem'] };
  var ROW = [['wa', 'WhatsApped'], ['nwa', 'No WhatsApp'], ['twa', 'WhatsApp today'], ['em', 'Emailed'], ['nem', 'No email'], ['tem', 'Email today']];
  var DEF_CHIPS = ['No answer', 'Left message', 'Call back later', 'Interested', 'Not interested', 'Sent details'];
  var DEF_TPL = [{ n: 'Demo booked', notes: 'Demo booked' }, { n: 'Going live', notes: 'Going live – setup in progress' }, { n: 'Follow up tomorrow', notes: 'Follow up tomorrow' }, { n: 'Paid', notes: 'Paid' }];
  function get(k, def) { try { var a = JSON.parse(localStorage.getItem(k) || 'null'); if (Array.isArray(a)) return a; } catch (e) {} return JSON.parse(JSON.stringify(def)); }
  function put(k, a) { try { localStorage.setItem(k, JSON.stringify(a)); } catch (e) {} }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function strip(t) { return String(t || '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, ' '); }
  function flags(text) { var t = strip(text), f = {}; f.nwa = UN_WA.test(t); f.nem = UN_EM.test(t); f.twa = !f.nwa && TO_WA.test(t); f.tem = !f.nem && TO_EM.test(t); f.wa = !f.nwa && !f.twa && /\bwhats ?app(?:ed|ped)?\b/i.test(t); f.em = !f.nem && !f.tem && SENT_EM.test(t); return f; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function keyOf(num, name) { var d = digits(num).slice(-9); return d.length >= 6 ? d : String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30); }
  function folderId(kind) {
    if (!PAR.hubRules) return ''; var nm = FOLD[kind][0], L = []; try { L = PAR.hubRules.folders() || []; } catch (e) {}
    var f = L.filter(function (x) { return x.name === nm; })[0]; if (f) return f.id;
    try { f = PAR.hubRules.addFolder(nm, null, FOLD[kind][1]); return (f && f.id) || (PAR.hubRules.folders().filter(function (x) { return x.name === nm; })[0] || {}).id || ''; } catch (e) { return ''; }
  }
  function addTask(kind, num, name, notes) {
    if (!PAR.hubTasksAdd) return; var k = keyOf(num, name); if (!k) return; var fid = folderId(kind); if (!fid) return; var d = today();
    PAR.hubTasksAdd({ id: 'cx-' + kind + '-' + k + '-' + d, title: (kind === 'wa' ? 'WhatsApp – ' : 'Email – ') + (name || num), notes: String(notes || '').slice(0, 200), due: d, time: '', remind: null, priority: 'normal', folder: fid, nums: num ? [num] : [], created: Date.now(), auto: false });
  }
  function complete(kind, num, name, unable) {
    if (!PAR.hubTasksOpenList || !PAR.hubTasksPatch) return; var k = keyOf(num, name); if (!k) return; var fid = folderId(kind);
    PAR.hubTasksOpenList(false).forEach(function (t) { if (t.folder !== fid || t.done) return; if (keyOf((t.nums || [])[0], '') === k || (!(t.nums || [])[0] && String(t.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '').indexOf(k) >= 0)) PAR.hubTasksPatch(t.id, { done: true, notes: unable ? ((t.notes ? t.notes + ' · ' : '') + (kind === 'wa' ? 'Unable to WhatsApp' : 'Unable to email')) : t.notes }); });
  }
  function saved(n, num, name, notes) {
    var picks = String(n && n.dataset.cx || '').split(',').filter(Boolean), f = flags(notes); picks.forEach(function (k) { f[k] = true; });
    if (num || name) { if (f.twa) addTask('wa', num, name, notes); if (f.tem) addTask('em', num, name, notes); if (f.wa || f.nwa) complete('wa', num, name, f.nwa); if (f.em || f.nem) complete('em', num, name, f.nem); }
    if (n) { n.dataset.cx = ''; var h = n.parentNode && n.parentNode.querySelector('.q39-cx'); if (h) { h.querySelectorAll('.q39-c').forEach(function (b) { b.classList.remove('on'); }); syncPairs(h, []); } }
  }
  function setPhrase(nt, ph, on) {
    var v = nt.value || '', rx = new RegExp('(?:^|\\.\\s*)' + ph.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.?', 'i');
    if (on) { if (!rx.test(v)) nt.value = v ? v.replace(/\s+$/, '') + '. ' + ph : ph; } else nt.value = v.replace(rx, '').replace(/^[.\s]+/, '').trim();
    nt.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // Round 48: WhatsApp + Email icons with ONE confirmation button beneath each (not toggled / tick / cross)
  var CXI = { wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5zM9.2 8.6c.1 2.4 2.3 4.6 4.6 4.7l1-1.1 1.9.8v1.2c0 .5-.4.9-.9.9-3.3-.2-6-2.9-6.2-6.2 0-.5.4-.9.9-.9h1.2l.8 1.9z"/></svg>', em: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>' }, CXL = { wa: 'WhatsApp', em: 'Email' }, CXT = { y: '\u2713', n: '\u2717', '': '' };
  function pairsHtml() { return '<span class="q39-pairs">' + ['wa', 'em'].map(function (k) { return '<span class="q39-pr" data-ch="' + k + '"><span class="q39-pi" title="' + CXL[k] + '">' + CXI[k] + '</span><button type="button" class="q39-tk" data-ch="' + k + '" data-s="" title="' + CXL[k] + ': not marked (tap to confirm)" aria-label="' + CXL[k] + ' confirmation"></button></span>'; }).join('') + '</span>'; }
  function syncPairs(w, set) { w.querySelectorAll('.q39-tk').forEach(function (b) { var ch = b.getAttribute('data-ch'), st = set.indexOf(ch) >= 0 ? 'y' : set.indexOf('n' + ch) >= 0 ? 'n' : ''; b.setAttribute('data-s', st); b.textContent = CXT[st]; b.title = CXL[ch] + ': ' + (st === 'y' ? 'confirmed (tap for \u2717)' : st === 'n' ? 'not possible (tap to clear)' : 'not marked (tap to confirm)'); }); }
  var CFG = [];
  function rowList() { try { if (PAR.hubQaCfg) return PAR.hubQaCfg.contacts().map(function (c) { return [c.k, c.l]; }); } catch (e) {} return ROW; }
  function rowsFor(c) {
    var n = c.notes(); if (!n || !document.documentElement.contains(n)) return;
    var dup = (n.closest('form,.field,body') || n.parentNode).querySelectorAll('.q39-wrap[data-q39="' + c.id + '"]'); if (dup.length) { for (var di = 1; di < dup.length; di++) dup[di].remove(); return; }   // Round 102: one bar per box, wherever it sits
    var w = document.createElement('div'); w.className = 'q39-wrap'; w.setAttribute('data-q39', c.id);
    w.innerHTML = '<div class="q39-row q39-ch">' + get('hub_chips_v1', DEF_CHIPS).map(function (t) { return '<button type="button" class="q39-c" data-q="chip">' + esc(t) + '</button>'; }).join('') + '<button type="button" class="q39-c" data-q="addchip" title="Add your own quick note">+</button><button type="button" class="q39-c q39-ed" data-q="edchips" title="Edit or remove quick notes" aria-label="Edit quick notes">✎</button></div>' +
      (c.tpl === false ? '' : '<div class="q39-row q39-tpl"><span class="q39-lb">Templates</span>' + get('hub_etpl_v1', DEF_TPL).map(function (t, i) { return '<button type="button" class="q39-c q39-t" data-q="tpl" data-ti="' + i + '">' + esc(t.n) + '</button>'; }).join('') + '<button type="button" class="q39-c q39-t" data-q="addtpl" title="Save the current notes as a template">+</button><button type="button" class="q39-c q39-ed" data-q="edtpl" title="Edit or remove templates" aria-label="Edit templates">✎</button></div>') +
      '<div class="q39-row q39-cx"><span class="q39-lb">Contact</span>' + pairsHtml() + '<span class="q39-chips">' + rowList().map(function (r) { return '<button type="button" class="q39-c" data-q="cx" data-k="' + r[0] + '">' + esc(r[1]) + '</button>'; }).join('') + '</span>' + '<button type="button" class="q39-c q39-ed2" data-qed="contact" title="Edit or remove contact shortcuts" aria-label="Edit contact shortcuts">\u270E</button></div>';
    w._cfg = c; w._n = n; n.insertAdjacentElement('afterend', w);
    var set = String(n.dataset.cx || '').split(','); w.querySelectorAll('[data-q=cx]').forEach(function (b) { b.classList.toggle('on', set.indexOf(b.getAttribute('data-k')) >= 0); }); syncPairs(w, set);
  }
  function redraw() { document.querySelectorAll('.q39-wrap').forEach(function (w) { w.remove(); }); scan(); }
  window.addEventListener('storage', function (e) { if (e.key === 'hub_qa_cfg_v1' || e.key === null) redraw(); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-qed]'); if (!b) return; e.preventDefault(); e.stopPropagation(); try { PAR.hubQaCfg.open(b.getAttribute('data-qed')); } catch (x) {} }, true);
  var T = 0; function scan() { T = 0; CFG.forEach(function (c) { try { rowsFor(c); } catch (e) {} }); }
  function soon() { if (!T) T = setTimeout(scan, 160); }
  function edit(kind) {
    var isT = kind === 'tpl', key = isT ? 'hub_etpl_v1' : 'hub_chips_v1', cur = get(key, isT ? DEF_TPL : DEF_CHIPS);
    var ov = document.createElement('div'); ov.className = 'qe-ov'; var box = document.createElement('div'); box.className = 'qe-box'; ov.appendChild(box);
    box.innerHTML = '<h4>' + (isT ? 'Edit templates' : 'Edit quick notes') + '</h4><p>' + (isT ? 'Change the name or the note text, or remove what you do not use.' : 'Change the wording or remove notes you do not use.') + '</p><div class="qe-list"></div><div class="qe-act"><button type="button" data-a="add">+ Add</button><button type="button" data-a="reset">Reset</button><button type="button" data-a="cancel">Cancel</button><button type="button" class="qe-done" data-a="done">Save</button></div>';
    var list = box.querySelector('.qe-list');
    function row(v) { var r = document.createElement('div'); r.className = 'qe-r'; if (isT) { r._o = v; r.innerHTML = '<input class="qe-n" maxlength="24" placeholder="Name" value="' + esc(v.n) + '"><input class="qe-v" placeholder="Note text" value="' + esc(v.notes) + '"><button type="button" data-a="del" aria-label="Remove">✕</button>'; } else r.innerHTML = '<input class="qe-v" maxlength="40" placeholder="Quick note" value="' + esc(v) + '"><button type="button" data-a="del" aria-label="Remove">✕</button>'; list.appendChild(r); return r; }
    function fill(a) { list.innerHTML = ''; a.forEach(row); } fill(cur);
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { ov.remove(); return; } var b = e.target.closest && e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'del') b.parentNode.remove(); else if (a === 'add') { var r = row(isT ? { n: '', notes: '' } : ''); r.querySelector('input').focus(); list.scrollTop = list.scrollHeight; }
      else if (a === 'reset') fill(isT ? DEF_TPL : DEF_CHIPS); else if (a === 'cancel') ov.remove();
      else if (a === 'done') { var out = []; list.querySelectorAll('.qe-r').forEach(function (r) { var v = (r.querySelector('.qe-v').value || '').trim(); if (isT) { var nn = (r.querySelector('.qe-n').value || '').trim() || v.slice(0, 24); if (!nn && !v) return; var o = { n: nn.slice(0, 24), notes: v }; if (r._o && r._o.stage) o.stage = r._o.stage; out.push(o); } else if (v) out.push(v.slice(0, 40)); }); put(key, out); ov.remove(); redraw(); }
    });
    ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') ov.remove(); });
    document.body.appendChild(ov);
  }
  function smart(n) { try { var d = n.ownerDocument; if (d.__stActivate) d.__stActivate(n); } catch (e) {} }   // Round 54: quick notes / templates open Smart text
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.q39-c,.q39-tk,.q39-pi'); if (!b) return; var w = b.closest('.q39-wrap'); if (!w) return; e.preventDefault(); var n = w._n, q = b.classList.contains('q39-c') ? b.getAttribute('data-q') : 'tk'; if (q === 'tk' && !b.classList.contains('q39-tk')) b = b.parentNode.querySelector('.q39-tk');
    if (q === 'chip') { n.value = n.value ? n.value.replace(/\s+$/, '') + '. ' + b.textContent : b.textContent; n.dispatchEvent(new Event('input', { bubbles: true })); n.focus(); smart(n); }
    else if (q === 'addchip') { var t = prompt('New quick note'); if (t && t.trim()) { var A = get('hub_chips_v1', DEF_CHIPS); A.push(t.trim().slice(0, 40)); put('hub_chips_v1', A); redraw(); } }
    else if (q === 'tpl') { var tp = get('hub_etpl_v1', DEF_TPL)[+b.getAttribute('data-ti')]; if (tp && tp.notes) { n.value = n.value ? n.value.replace(/\s+$/, '') + '. ' + tp.notes : tp.notes; n.dispatchEvent(new Event('input', { bubbles: true })); n.focus(); smart(n); } }
    else if (q === 'addtpl') { var nm = prompt('Template name'); if (nm && nm.trim() && n.value.trim()) { var B = get('hub_etpl_v1', DEF_TPL); B.push({ n: nm.trim().slice(0, 24), notes: n.value.trim() }); put('hub_etpl_v1', B); redraw(); } }
    else if (q === 'edchips') edit('chips'); else if (q === 'edtpl') edit('tpl');
    else if (q === 'tk') {
      var ch = b.getAttribute('data-ch'), st0 = String(n.dataset.cx || '').split(',').filter(Boolean), cur = st0.indexOf(ch) >= 0 ? 'y' : st0.indexOf('n' + ch) >= 0 ? 'n' : '', kk = cur === '' ? ch : cur === 'y' ? 'n' + ch : '';
      (GROUP[ch] || [ch]).forEach(function (g) { var i = st0.indexOf(g); if (i >= 0) { st0.splice(i, 1); setPhrase(n, PH[g], false); } });
      if (kk) { st0.push(kk); setPhrase(n, PH[kk], true); } n.dataset.cx = st0.join(',');
      w.querySelectorAll('[data-q=cx]').forEach(function (x) { x.classList.toggle('on', st0.indexOf(x.getAttribute('data-k')) >= 0); }); syncPairs(w, st0);
    }
    else if (q === 'cx') {
      var k = b.getAttribute('data-k'), set = String(n.dataset.cx || '').split(',').filter(Boolean), was = set.indexOf(k) >= 0;
      (GROUP[k] || [k]).forEach(function (g) { var i = set.indexOf(g); if (i >= 0) { set.splice(i, 1); setPhrase(n, PH[g], false); } });
      if (!was) { set.push(k); setPhrase(n, PH[k], true); } n.dataset.cx = set.join(',');
      w.querySelectorAll('[data-q=cx]').forEach(function (x) { x.classList.toggle('on', set.indexOf(x.getAttribute('data-k')) >= 0); }); syncPairs(w, set);
    }
  }, true);
  var st = document.createElement('style');
  st.textContent = '.q39-ft{box-sizing:border-box;width:34px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,.45));background:transparent;color:var(--text3,#9a8f92);cursor:pointer;padding:0;font:inherit;font-size:.8rem}.q39-ft svg{width:16px;height:16px}.q39-ft:hover{border-color:var(--accent,#e11d2e)}.q39-ft[data-s="g"]{color:var(--green,#4ade80);border-color:rgba(74,222,128,.65);background:rgba(74,222,128,.15)}.q39-ft[data-s="r"]{color:var(--rose,#f87171);border-color:rgba(248,113,113,.65);background:rgba(248,113,113,.15)}' +
    '.q39-chips{display:contents}.q39-pairs{display:inline-flex;gap:10px;align-items:flex-start}.q39-pr{display:inline-flex;flex-direction:column;align-items:center;gap:3px}.q39-pi{display:inline-flex;color:var(--text3,#9a8f92);cursor:pointer}.q39-pi svg{width:15px;height:15px}' +
    '.q39-tk{box-sizing:border-box;width:26px;height:14px;padding:0;border-radius:7px;border:1px solid var(--border,rgba(128,128,128,.45));background:transparent;color:var(--text3,#9a8f92);font-weight:700;font-size:.6rem;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.q39-tk:hover{border-color:var(--accent,#e11d2e)}.q39-tk[data-s="y"]{color:var(--green,#4ade80);border-color:rgba(74,222,128,.6);background:rgba(74,222,128,.14)}.q39-tk[data-s="n"]{color:var(--rose,#f87171);border-color:rgba(248,113,113,.6);background:rgba(248,113,113,.14)}.q39-pr:has(.q39-tk[data-s="y"]) .q39-pi{color:var(--green,#4ade80)}.q39-pr:has(.q39-tk[data-s="n"]) .q39-pi{color:var(--rose,#f87171)}' +
    '.q39-row{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0 2px;align-items:center;min-width:0}.q39-lb{font-size:.62rem;opacity:.55;text-transform:uppercase;letter-spacing:.06em;margin-right:2px}' +
    '.q39-c{font:inherit;font-size:.68rem;padding:3px 8px;border-radius:999px;border:1px solid var(--border,rgba(128,128,128,.45));background:transparent;color:inherit;cursor:pointer;opacity:.8;max-width:100%}.q39-c:hover{opacity:1;border-color:var(--accent,#e11d2e)}.q39-t{border-style:dashed}.q39-c.on{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.2);opacity:1}.q39-ed{padding:3px 7px}' +
    '.qe-ov{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}.qe-box{box-sizing:border-box;width:min(100%,380px);max-height:min(78vh,560px);display:flex;flex-direction:column;border-radius:14px;border:1px solid var(--accent,#e11d2e);background:var(--card-solid,#1b1b1f);color:var(--text,#f2f2f2);padding:12px;overflow:hidden}' +
    '.qe-box h4{margin:0 0 4px;font-size:.9rem}.qe-box p{margin:0 0 8px;font-size:.7rem;opacity:.65}.qe-list{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:6px;padding-right:2px}.qe-r{display:flex;gap:5px;align-items:center;min-width:0}' +
    '.qe-r input{flex:1 1 0;min-width:0;box-sizing:border-box;font:inherit;font-size:.8rem;padding:5px 8px;border-radius:8px;border:1px solid var(--border,rgba(128,128,128,.5));background:transparent;color:inherit}.qe-r .qe-n{flex:0 1 38%}.qe-box button{font:inherit;font-weight:600;font-size:.72rem;padding:4px 10px;border-radius:8px;border:1px solid var(--border,rgba(128,128,128,.5));background:transparent;color:var(--accent,#e11d2e);cursor:pointer;flex:0 0 auto}.qe-r button{padding:3px 8px}.qe-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center}.qe-act .qe-done{margin-left:auto;background:var(--accent,#e11d2e);color:#fff;border-color:transparent}';
  document.head.appendChild(st);
  window.hubQn39 = { mount: function (c) { CFG.push(c); scan(); soon(); }, saved: saved, flags: flags, addTask: addTask, complete: complete, redraw: redraw };
  var D = document;
  window.hubQn39.mount({ id: 'f', notes: function () { return D.getElementById('fNotes'); } });
  window.hubQn39.mount({ id: 'q', notes: function () { return D.getElementById('qNotes'); } });
  window.hubQn39.mount({ id: 'rc', tpl: false, notes: function () { var t = D.getElementById('rcT'); return t && t.tagName === 'TEXTAREA' ? t : null; } });

  // Won Deals: filter the day's deals by contact status (same wording rules as Day End)
  (function () {
    var E = document.getElementById('entries'); if (!E || !document.getElementById('dayChips')) return;
    // Round 49: icon toggles (WhatsApp / Email), off -> green -> red -> off; all toggled filters must match
    var cur = (function () { var f = { wa: '', em: '' }; try { var o = JSON.parse(localStorage.getItem('hub_fl_deals2') || 'null') || {}; ['wa', 'em'].forEach(function (k) { if (o[k] === 'g' || o[k] === 'r') f[k] = o[k]; }); } catch (e) {} return f; })(), bar = document.createElement('div'); bar.className = 'q39-row q39-fb'; bar.id = 'q39Fb';
    E.parentNode.insertBefore(bar, E);
    function notesOf(r) { var t = ''; r.querySelectorAll('.entry-line').forEach(function (l) { var b = l.querySelector('b'); if (b && /^Notes/i.test(b.textContent)) t += ' ' + l.textContent.replace(/^Notes/i, ''); }); return t; }
    var busy = 0;
    function apply() {
      if (busy) return; busy = 1; var rows = E.querySelectorAll('.entry'), shown = 0, on = !!(cur.wa || cur.em);
      rows.forEach(function (r) { var f = flags(notesOf(r)), st = { wa: f.nwa ? 'r' : f.wa ? 'g' : '', em: f.nem ? 'r' : f.em ? 'g' : '' }; var show = (!cur.wa || st.wa === cur.wa) && (!cur.em || st.em === cur.em); r.style.display = show ? '' : 'none'; if (show) shown++; });
      function tg(k) { var v = cur[k]; return '<button type="button" class="q39-ft" data-f="' + k + '" data-s="' + v + '" aria-pressed="' + (v ? 'true' : 'false') + '" title="' + CXL[k] + ': ' + (v === 'g' ? 'green (tap for red)' : v === 'r' ? 'red (tap to switch off)' : 'off (tap for green)') + '" aria-label="' + CXL[k] + ' filter">' + CXI[k] + '</button>'; }
      var h = '<span class="q39-lb">Filter</span>' + tg('wa') + tg('em') + (on ? '<span class="q39-lb">' + shown + ' of ' + rows.length + '</span><button type="button" class="q39-ft" data-f="clear" aria-label="Clear the filter" title="Clear the filter">✕</button>' : '');
      if (bar.getAttribute('data-h') !== h) { bar.setAttribute('data-h', h); bar.innerHTML = h; }
      bar.style.display = rows.length ? '' : 'none'; busy = 0;
    }
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var k = b.getAttribute('data-f'); if (k === 'clear') cur = { wa: '', em: '' }; else cur[k] = cur[k] === '' ? 'g' : cur[k] === 'g' ? 'r' : ''; try { localStorage.setItem('hub_fl_deals2', JSON.stringify(cur)); } catch (x) {} apply(); });
    try { new MutationObserver(function () { apply(); }).observe(E, { childList: true }); } catch (e) {} apply();
  })();
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { setInterval(soon, 900); }
})();
