// Round 46: Settings hub (organised), feature switches, Quick Add customising, Tools menu preferences, devices UI, split double numbers.
// Shared with the two frames through window.parent.hubFeat / hubQaCfg.
(function () {
  'use strict';
  if (window.__hubSettings46) return; window.__hubSettings46 = true;
  var $ = function (i) { return document.getElementById(i); };
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function poke(k) { try { window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: localStorage.getItem(k), storageArea: window.localStorage })); } catch (e) {} }
  function docs() { var out = [document]; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.documentElement) out.push(f.contentDocument); } catch (e) {} }); return out; }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }

  // ================= feature switches =================
  var FK = 'hub_feat_v1';
  var FEATS = [
    ['dup', 'Duplicate warning', 'Warns "Already saved …" when the same HubSpot link or deal name was saved in the last 10 minutes. Off: saving is never interrupted.'],
    ['fu', 'Follow-up prompt after saving', 'The small "Follow up with …? Tomorrow / 3 days / Next week" prompt.'],
    ['promise', 'Promise tracker', 'Notes like "will send price list" automatically become a task for today.'],
    ['msgtick', '✗ / ✓ send buttons on entries', 'The hover buttons next to the WhatsApp / Email buttons of an entry in Day End.'],
    ['hint', 'Call hints', 'The "Best time to call …" line under the call outcome row.'],
    ['copychips', 'Copy chips on entries', 'The small copy buttons shown on each saved entry.'],
    ['hold', 'Hold to jump (Quick Add)', 'Holding an hour or a type in Quick Add scrolls Day End to it.'],
    ['moonhold', 'Hold the moon for Quick Add', 'Holding the moon for 1 second opens Quick Add.'],
    ['typing', 'Typing preview', 'The box that shows long text while you type.'],
    ['calltile', 'Call outcome tile on deals', 'The small “Log call outcome” tile on deal cards, rows and the deal page. Off: it is gone everywhere (use Settings → Quick Add → Call outcome to hide the row in Quick Add too).']
  ];
  var FCSS = { msgtick: '.entry-tk{display:none!important}', hint: '.hc-hint{display:none!important}', copychips: '.cp-chip{display:none!important}', calltile: '.hc-tile{display:none!important}' };
  var FDEF = { calltile: false };   // R170: the Call outcome tile on deals is off by default
  function featOn(k) { var v = jget(FK, {})[k]; return v === undefined ? FDEF[k] !== false : v !== false; }
  function featSet(k, on) { var o = jget(FK, {}); if (on && FDEF[k] === false) o[k] = true; else if (on) delete o[k]; else o[k] = false; jset(FK, o); poke(FK); styles(); }
  window.hubFeat = { on: featOn, set: featSet, list: FEATS };

  // ================= Quick Add configuration =================
  var QK = 'hub_qa_cfg_v1';
  var OUT_DEF = ['Answered', 'No answer', 'Busy', 'Voicemail', 'Call back', 'Wrong number'];
  var CON_DEF = [['wa', 'WhatsApped'], ['nwa', 'No WhatsApp'], ['twa', 'WhatsApp today'], ['em', 'Emailed'], ['nem', 'No email'], ['tem', 'Email today']];
  var ROWS = [['recent', 'Recent', 'Your latest deals (tap to fill the boxes)'], ['notes', 'Quick notes', 'No answer, Left message … (go into Notes)'], ['tpl', 'Templates', 'Entry templates: note + stage presets (Demo booked, Paid …). Not your WhatsApp / email message templates.'], ['outcome', 'Call outcome', 'Logs how a call went'], ['contact', 'Contact', 'WhatsApp / Email buttons that feed the automatic message tasks']];
  var QDEF = { rows: { recent: false, notes: true, tpl: false, outcome: false, contact: false } };   // R170
  function qaGet() {
    var s = {}, rows = {}, outs = [], cons = [], i;   // R221/R223: Quick Add settings are the same for every account and cannot be changed (saved values are ignored); Compact + the app's own name list (no browser list)
    ROWS.forEach(function (r) { var sv = s.rows && s.rows[r[0]]; rows[r[0]] = typeof sv === 'boolean' ? sv : QDEF.rows[r[0]]; });   // R170: defaults = the owner's own set-up (Recent, Call outcome, Contact off)
    var so = Array.isArray(s.outcomes) ? s.outcomes : [];
    so.forEach(function (o) { if (o && OUT_DEF.indexOf(o.v) >= 0 && !outs.some(function (x) { return x.v === o.v; })) outs.push({ v: o.v, l: String(o.l || o.v).slice(0, 24), on: o.on === true }); });
    OUT_DEF.forEach(function (v) { if (!outs.some(function (x) { return x.v === v; })) outs.push({ v: v, l: v, on: false }); });
    var sc = Array.isArray(s.contacts) ? s.contacts : [];
    sc.forEach(function (o) { if (o && CON_DEF.some(function (d) { return d[0] === o.k; }) && !cons.some(function (x) { return x.k === o.k; })) cons.push({ k: o.k, l: String(o.l || '').slice(0, 24) || labelOfCon(o.k), on: o.on !== false }); });
    CON_DEF.forEach(function (d) { if (!cons.some(function (x) { return x.k === d[0]; })) cons.push({ k: d[0], l: d[1], on: true }); });
    return { rows: rows, outcomes: outs, contacts: cons, compact: s.compact !== false, cstyle: ['icons', 'text', 'both'].indexOf(s.cstyle) >= 0 ? s.cstyle : 'icons', labels: s.labels !== false, maxOut: Math.max(0, Math.min(6, s.maxOut == null ? 2 : (parseInt(s.maxOut, 10) || 0))), sugg: 'chips', last: ['rows', 'under', 'float'].indexOf(s.last) >= 0 ? s.last : 'rows', typing: ['near', 'dock'].indexOf(s.typing) >= 0 ? s.typing : 'near' };
  }
  function labelOfCon(k) { for (var i = 0; i < CON_DEF.length; i++) if (CON_DEF[i][0] === k) return CON_DEF[i][1]; return k; }
  function qaSave(c) { jset(QK, c); poke(QK); styles(); }
  // Round 49: per-device Quick Add rows. Kept only on THIS device (never synced), so turning Call outcome / Contact off on the phone leaves the computer alone.
  var DK = 'hub_qa_dev_v1';
  function devName() { try { return window.matchMedia('(max-width:820px)').matches ? 'phone' : 'computer'; } catch (e) { return 'computer'; } }
  function devGet() { var o = jget(DK, {}) || {}; return o[devName()] || {}; }
  function devSet(row, on) { var o = jget(DK, {}) || {}, n = devName(); o[n] = o[n] || {}; if (on === null) delete o[n][row]; else o[n][row] = !!on; jset(DK, o); styles(); }
  window.hubDevQa = { get: devGet, set: devSet, name: devName };
  // Round 47: the Templates row is off by default; saved settings from Round 46 that had it on are switched off once (turn it on again in Settings → Quick Add)
  try { if (!localStorage.getItem('hub_qa47_done')) { var q0 = jget(QK, null); if (q0 && q0.rows && q0.rows.tpl !== false) { q0.rows.tpl = false; jset(QK, q0); } localStorage.setItem('hub_qa47_done', '1'); } } catch (e) {}
  function qaSet(patch) { var c = qaGet(); Object.keys(patch || {}).forEach(function (k) { if (k === 'rows') Object.keys(patch.rows).forEach(function (r) { c.rows[r] = !!patch.rows[r]; }); else c[k] = patch[k]; }); qaSave(c); }
  window.hubQaCfg = {
    get: qaGet, set: qaSet, rowsList: ROWS,
    outcomes: function () { return qaGet().outcomes.filter(function (o) { return o.on; }); },
    contacts: function () { return qaGet().contacts.filter(function (o) { return o.on; }); },
    reset: function () { try { localStorage.removeItem(QK); } catch (e) {} poke(QK); styles(); },
    open: function (focus) { openSettings('qa', focus); }
  };

  // ================= styles pushed into the hub and both frames =================
  var RCSS = { recent: '.rc-row{display:none!important}', notes: '.qn-row:not(.qn-tpl):not(.rc-row):not(.hc-oc),.q39-ch{display:none!important}', tpl: '.qn-tpl,.q39-tpl{display:none!important}', outcome: '.hc-oc{display:none!important}', contact: '.cx-co,.q39-cx{display:none!important}' };
  function styles() {
    var css = '', c = qaGet();
    Object.keys(FCSS).forEach(function (k) { if (!featOn(k)) css += FCSS[k]; });
    Object.keys(RCSS).forEach(function (k) { if (!c.rows[k]) css += RCSS[k]; });
    var dv = devGet(); Object.keys(RCSS).forEach(function (k) { if (dv[k] === false && c.rows[k]) css += RCSS[k]; });
    if (c.cstyle === 'icons') css += '.cx-chips,.q39-chips{display:none!important}'; else if (c.cstyle === 'text') css += '.cx-pairs,.q39-pairs{display:none!important}';
    if (!c.labels) css += '.cx-co .qn-lb,.hc-oc .qn-lb,.qn-row .qn-lb,.q39-lb{display:none!important}';
    if (c.maxOut) css += '.hc-oc .hc-o:nth-of-type(n+' + (c.maxOut + 1) + '){display:none!important}';
    if (c.compact) css += '.qn-row,.cx-co,.hc-oc,.q39-row{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.qn-row::-webkit-scrollbar,.cx-co::-webkit-scrollbar,.hc-oc::-webkit-scrollbar,.q39-row::-webkit-scrollbar{display:none}.qn-row>*,.cx-co>*,.hc-oc>*,.q39-row>*{flex:0 0 auto!important}.hc-oc .hc-hint{flex:0 0 auto!important;white-space:nowrap}';
    docs().forEach(function (d) { var s = d.getElementById('hubUi46'); if (!s) { s = d.createElement('style'); s.id = 'hubUi46'; (d.head || d.documentElement).appendChild(s); } if (s.textContent !== css) s.textContent = css; });
  }
  setInterval(styles, 2500); setTimeout(styles, 300); setTimeout(styles, 1500);
  ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { setTimeout(styles, 50); setTimeout(styles, 600); }); });

  // ================= Tools menu preferences =================
  var TK = 'hub_tools_cfg_v1';
  function tcGet() { var c = jget(TK, {}) || {}; return { pin: Array.isArray(c.pin) ? c.pin : [], use: c.use && typeof c.use === 'object' ? c.use : {}, byUse: !!c.byUse }; }
  function tcSave(c) { jset(TK, c); }
  function lab(it) { try { return window.hubNavCfg ? window.hubNavCfg.itemLabel(it) : String(typeof it.label === 'function' ? it.label() : it.label); } catch (e) { return ''; } }
  window.hubToolsCfg = {
    get: tcGet,
    isPinned: function (l) { return tcGet().pin.indexOf(l) >= 0; },
    pin: function (l, on) { var c = tcGet(), i = c.pin.indexOf(l); if (on && i < 0) c.pin.push(l); if (!on && i >= 0) c.pin.splice(i, 1); tcSave(c); },
    move: function (l, d) { var c = tcGet(), i = c.pin.indexOf(l), j = i + d; if (i < 0 || j < 0 || j >= c.pin.length) return; c.pin.splice(j, 0, c.pin.splice(i, 1)[0]); tcSave(c); },
    setByUse: function (on) { var c = tcGet(); c.byUse = !!on; tcSave(c); },
    bump: function (l) { if (!l) return; var c = tcGet(); c.use[l] = (c.use[l] || 0) + 1; tcSave(c); },
    order: function (items) {
      var c = tcGet(), base = items.map(function (it, i) { return { it: it, i: i, l: lab(it) }; });
      base.sort(function (a, b) {
        var pa = c.pin.indexOf(a.l), pb = c.pin.indexOf(b.l);
        if (pa >= 0 || pb >= 0) return pa >= 0 && pb >= 0 ? pa - pb : (pa >= 0 ? -1 : 1);
        if (c.byUse) { var d = (c.use[b.l] || 0) - (c.use[a.l] || 0); if (d) return d; }
        return a.i - b.i;
      });
      return base.map(function (x) { return x.it; });
    }
  };

  // Round 47: phone numbers are no longer stored, so there is nothing to split any more.
  function scanDouble() { return []; }
  function reloadFrame(id) { try { var f = $(id); if (f && f.contentWindow) f.contentWindow.location.reload(); } catch (e) {} }
  window.hubSplitNums = { scan: scanDouble, apply: function () { return 0; }, split: function () { return null; } };

  // ================= UI =================
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true; var s = document.createElement('style'); s.id = 'st6Style';
    s.textContent = '.st6{display:grid;grid-template-columns:168px minmax(0,1fr);gap:14px;min-height:340px}.st6-nav{display:flex;flex-direction:column;gap:4px}' +
      '.st6-nav button{text-align:left;border:1px solid transparent;background:transparent;color:inherit;font:600 .84rem inherit;font-family:inherit;padding:9px 11px;border-radius:10px;cursor:pointer;white-space:nowrap}' +
      '.st6-nav button.on{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.14)}.st6-nav button:hover{background:rgba(var(--accent-rgb,225,42,57),.08)}' +
      '.st6-main{min-width:0}.st6-main h4{margin:2px 0 6px;font-size:.95rem}.st6-main .st6-d{font-size:.76rem;opacity:.7;margin:0 0 10px;line-height:1.4}' +
      '.st6-r{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--border,rgba(128,128,128,.3));font-size:.84rem}.st6-r .m{min-width:0;flex:1}.st6-r .m b{display:block;font-weight:600}.st6-r .m i{display:block;font-style:normal;font-size:.72rem;opacity:.65;margin-top:1px}' +
      '.st6-r .s{display:flex;align-items:center;gap:6px;flex:none}.st6-r input[type=text]{width:130px;max-width:38vw;padding:5px 8px;border-radius:8px;border:1px solid var(--border,rgba(128,128,128,.4));background:transparent;color:inherit;font:inherit}' +
      '.st6-sub{font-size:.7rem;text-transform:uppercase;letter-spacing:.07em;opacity:.6;margin:14px 0 2px}.st6-b{border:1px solid var(--border,rgba(128,128,128,.45));background:transparent;color:inherit;border-radius:99px;padding:6px 12px;font:600 .78rem inherit;font-family:inherit;cursor:pointer;min-height:32px}.st6-b.p{border-color:var(--accent,#e11d2e);color:var(--accent,#e11d2e)}.st6-b.d{border-color:#c0392b;color:#c0392b}.st6-b:disabled{opacity:.4;cursor:default}' +
      '.st6-sel{padding:6px 8px;border-radius:8px;border:1px solid var(--border,rgba(128,128,128,.4));background:var(--bar,#111);color:inherit;font:inherit;max-width:48vw}.st6-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#2ecc71;margin-right:6px}.st6-dot.off{background:rgba(128,128,128,.6)}' +
      '.st6-chip{font-size:.66rem;border:1px solid var(--accent,#e11d2e);color:var(--accent,#e11d2e);border-radius:99px;padding:1px 7px;margin-left:6px}.st6-note{font-size:.76rem;border:1px dashed var(--border,rgba(128,128,128,.5));border-radius:10px;padding:9px 11px;margin:8px 0;opacity:.85}' +
      '#toolsMenu button.tl-pn::after{content:"\\2605";margin-left:auto;font-size:.7rem;opacity:.55}#toolsMenu .tl-q{margin:6px 8px;width:calc(100% - 16px);box-sizing:border-box;padding:7px 10px;border-radius:9px;border:1px solid var(--border,rgba(128,128,128,.4));background:transparent;color:inherit;font:inherit}' +
      '@media (max-width:640px){.st6{grid-template-columns:minmax(0,1fr)}.st6-nav{flex-direction:row;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:4px;gap:6px}.st6-nav button{border-color:var(--border,rgba(128,128,128,.4));border-radius:99px}.st6-r input[type=text]{width:100px}}';
    document.head.appendChild(s);
  }
  function sw(id, on, label) { return '<label class="cz-sw"><input type="checkbox" data-sw="' + id + '"' + (on ? ' checked' : '') + '><i></i><span>' + esc(label || (on ? 'On' : 'Off')) + '</span></label>'; }
  function mv(act, key, i, n) { return '<button type="button" class="kt-btn st6-b" data-mv="' + act + '|' + esc(key) + '|up" aria-label="Move up"' + (i ? '' : ' disabled') + '>↑</button><button type="button" class="kt-btn st6-b" data-mv="' + act + '|' + esc(key) + '|dn" aria-label="Move down"' + (i < n - 1 ? '' : ' disabled') + '>↓</button>'; }
  var SECS = [['home', 'Overview'], ['qa', 'Quick Add'], ['feat', 'Features on / off'], ['tools', 'Tools menu'], ['menus', 'Menus & sections'], ['sync', 'Sync & devices'], ['auto', 'Automations'], ['look', 'Appearance & phone'], ['priv', 'Privacy'], ['data', 'Data & safety']];
  var api = null, cur = 'home', focusKey = '', devState = null, split = null;

  function selOpts(list, val) { return list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function secQa() {
    return '<h4>Quick Add</h4><p class="st6-d">Quick Add is set up the same way for every account (your own set-up). These settings are permanent and cannot be changed.</p>';
    var c = qaGet(), h = '<h4>Quick Add</h4><p class="st6-d">What shows in Quick Add and in every Day End / Won Deals form. One setting for all of them. Hiding a row only hides it – nothing is deleted.</p><div class="st6-sub">Rows</div>';
    ROWS.forEach(function (r) { h += '<div class="st6-r"><div class="m"><b>' + esc(r[1]) + '</b><i>' + esc(r[2]) + '</i></div><div class="s">' + sw('row|' + r[0], c.rows[r[0]]) + '</div></div>'; });
    var dn = devName(), dv = devGet();
    h += '<div class="st6-sub">On this ' + dn + ' only</div><p class="st6-d">These switches only change this ' + dn + '. The setting above applies to every device; here you can switch a row off on just this one (for example the Call outcome and Contact rows on the phone, to keep tasks quick to enter).</p>';
    [['recent', 'Recent deals'], ['notes', 'Quick notes'], ['outcome', 'Call outcome'], ['contact', 'Contact (WhatsApp / Email)']].forEach(function (r) { h += '<div class="st6-r"><div class="m"><b>' + esc(r[1]) + ' on this ' + dn + '</b></div><div class="s">' + sw('dev|' + r[0], dv[r[0]] !== false, dv[r[0]] !== false ? 'Shown' : 'Hidden') + '</div></div>'; });
    var outAll = c.rows.outcome || featOn('calltile');
    h += '<div class="st6-sub">Call outcome – everywhere</div><div class="st6-r"><div class="m"><b>Call outcome shortcuts</b><i>One switch for all of them: the row in Quick Add, the Day End and Won Deals forms, and the log-call tile on deals. Off hides every one; your logged calls and call statistics are untouched.</i></div><div class="s">' + sw('outall', outAll, outAll ? 'On' : 'Off') + '</div></div>' +
      '<div class="st6-r"><div class="m"><b>Shortcuts shown per row</b><i>Show only the first few call outcomes (the rest stay available under Settings).</i></div><div class="s"><select class="st6-sel" data-sel="maxOut">' + selOpts([['0', 'All'], ['2', 'First 2'], ['3', 'First 3'], ['4', 'First 4'], ['5', 'First 5']], String(c.maxOut)) + '</select></div></div>';
    h += '<div class="st6-sub" id="st6-out">Call outcome shortcuts</div>';
    c.outcomes.forEach(function (o, i) { h += '<div class="st6-r"><div class="m"><b>' + esc(o.v) + '</b></div><div class="s"><input type="text" data-lb="out|' + esc(o.v) + '" value="' + esc(o.l) + '" maxlength="24" aria-label="Shown as">' + mv('out', o.v, i, c.outcomes.length) + sw('out|' + o.v, o.on, o.on ? 'Shown' : 'Hidden') + '</div></div>'; });
    h += '<div class="st6-note">The name on the button can be changed; the call is still logged under its original outcome so your call statistics stay correct.</div>';
    h += '<div class="st6-sub">Contact buttons</div><div class="st6-r"><div class="m"><b>Style</b><i>Icons: the WhatsApp and Email icons with a ✓ / ✗ button beneath (default, not toggled). Written: the text shortcuts below. Both: show both.</i></div><div class="s"><select class="st6-sel" data-sel="cstyle">' + selOpts([['icons', 'Icons with ✓ / ✗ (default)'], ['text', 'Written shortcuts'], ['both', 'Both']], c.cstyle) + '</select></div></div>' +
      '<div class="st6-r"><div class="m"><b>Row labels</b><i>The small words “Contact”, “Templates”, “Call outcome” in front of each row.</i></div><div class="s">' + sw('labels', c.labels) + '</div></div>';
    h += '<div class="st6-sub" id="st6-con">Written contact shortcuts (used when the style is Written or Both)</div>';
    c.contacts.forEach(function (o, i) { h += '<div class="st6-r"><div class="m"><b>' + esc(labelOfCon(o.k)) + '</b></div><div class="s"><input type="text" data-lb="con|' + esc(o.k) + '" value="' + esc(o.l) + '" maxlength="24" aria-label="Shown as">' + mv('con', o.k, i, c.contacts.length) + sw('con|' + o.k, o.on, o.on ? 'Shown' : 'Hidden') + '</div></div>'; });
    h += '<div class="st6-sub">Behaviour</div>' +
      '<div class="st6-r"><div class="m"><b>Compact rows</b><i>Every row of shortcuts becomes one line you can scroll sideways (saves space on a phone). The Recent row is always one line.</i></div><div class="s">' + sw('compact', c.compact) + '</div></div>' +
      '<div class="st6-r"><div class="m"><b>Deal suggestions</b><i>Compact: the Recent row filters while you type. Old drop-down: the browser list of all deals.</i></div><div class="s"><select class="st6-sel" data-sel="sugg">' + selOpts([['chips', 'Compact (recommended)'], ['list', 'Old drop-down'], ['off', 'Off']], c.sugg) + '</select></div></div>' +
      '<div class="st6-r"><div class="m"><b>“Use last details” bar</b><i>Where the “Already in Deals · Use last details” bar appears.</i></div><div class="s"><select class="st6-sel" data-sel="last">' + selOpts([['rows', 'With the rows (recommended)'], ['under', 'Right under the number box'], ['float', 'Floating (old)']], c.last) + '</select></div></div>' +
      '<div class="st6-r"><div class="m"><b>Typing preview position</b><i>Beside the box like Smart Text, or the old bar at the bottom.</i></div><div class="s"><select class="st6-sel" data-sel="typing">' + selOpts([['near', 'Beside the box (recommended)'], ['dock', 'Old bottom bar']], c.typing) + '</select></div></div>' +
      '<div style="margin-top:12px"><button type="button" class="st6-b" data-act="qareset">Reset Quick Add to the original</button></div>';
    return h;
  }
  function secFeat() {
    var h = '<h4>Features on / off</h4><p class="st6-d">Switch a whole feature off if you do not use it. Off means it does not run and does not show. Your data is untouched, and you can switch it back on any time.</p>';
    var mc = true; try { mc = window.hubMsgAuto.cfg().on !== false; } catch (e) {}
    h += '<div class="st6-r"><div class="m"><b>WhatsApp / Email message tasks</b><i>Automatic tasks from entries that say you will WhatsApp / email (and the “unable” folders).</i></div><div class="s">' + sw('msg', mc) + '</div></div>';
    FEATS.forEach(function (f) { h += '<div class="st6-r"><div class="m"><b>' + esc(f[1]) + '</b><i>' + esc(f[2]) + '</i></div><div class="s">' + sw('feat|' + f[0], featOn(f[0])) + '</div></div>'; });
    h += '<div class="st6-r"><div class="m"><b>Tasks for deals without a HubSpot link</b><i>Makes one task (folder “Add HubSpot link”) for every deal that has no link. Automatic: checks once a minute. The button makes them right now.</i></div><div class="s">' + (window.hubLinkTasks ? sw('hlauto', window.hubLinkTasks.auto()) : '') + '<button type="button" class="st6-b p" data-act="hlrun">Make now</button></div></div>';
    return h;
  }
  function secTools() {
    var items = (window.hubToolsItems || []).filter(function (it) { return lab(it) && !/^(Customize sections|Settings)/.test(lab(it)); }), c = tcGet(), th = (window.hubNavCfg && window.hubNavCfg.toolsHidden()) || [];
    var h = '<h4>Tools menu</h4><p class="st6-d">Pin the tools you use most (★ they go to the top), hide the ones you never use, or let the menu put the most used first. “Settings” and “Customize sections” always stay.</p>' +
      '<div class="st6-r"><div class="m"><b>Most used first</b><i>The menu orders itself by how often you open each tool (pinned ones stay on top).</i></div><div class="s">' + sw('byuse', c.byUse) + '</div></div><div class="st6-sub">Pinned</div>';
    var pinned = c.pin.filter(function (l) { return items.some(function (it) { return lab(it) === l; }); });
    h += pinned.length ? pinned.map(function (l, i) { return '<div class="st6-r"><div class="m"><b>★ ' + esc(l) + '</b></div><div class="s">' + mv('pin', l, i, pinned.length) + '<button type="button" class="st6-b" data-pin="' + esc(l) + '">Unpin</button></div></div>'; }).join('') : '<div class="st6-note">Nothing pinned yet. Tap ☆ Pin on a tool below.</div>';
    h += '<div class="st6-sub">All tools</div>';
    items.forEach(function (it) { var l = lab(it), pn = c.pin.indexOf(l) >= 0; h += '<div class="st6-r"><div class="m"><b>' + esc(l) + '</b>' + (c.use[l] ? '<i>Opened ' + c.use[l] + '×</i>' : '') + '</div><div class="s">' + (pn ? '' : '<button type="button" class="st6-b" data-pin="' + esc(l) + '">☆ Pin</button>') + sw('toolshow|' + l, th.indexOf(l) < 0, th.indexOf(l) < 0 ? 'Shown' : 'Hidden') + '</div></div>'; });
    return h;
  }
  function secMenus() {
    return '<h4>Menus & sections</h4><p class="st6-d">Choose what the top bar, the side menu and the Tools menu show, and in what order.</p>' +
      '<div class="st6-r"><div class="m"><b>Top bar sections</b><i>Show, hide and reorder the tabs along the top.</i></div><div class="s"><button type="button" class="st6-b p" data-act="cz|top">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Bottom bar (this phone)</b><i>The navigation bar at the bottom of the phone: add any section or tool, reorder, remove. Press and hold the bar to open this too. Each device keeps its own.</i></div><div class="s"><button type="button" class="st6-b p" data-act="cz|dock">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Top bar extras (this computer)</b><i>Add any section action or tool next to Search in the top bar.</i></div><div class="s"><button type="button" class="st6-b p" data-act="cz|dockpc">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Side menu</b></div><div class="s"><button type="button" class="st6-b p" data-act="cz|side">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Tools menu (show / hide)</b><i>Pinning and most-used order are under “Tools menu” here.</i></div><div class="s"><button type="button" class="st6-b p" data-act="cz|tools">Open</button></div></div>';
  }
  function ago(t) { var m = Math.floor((Date.now() - new Date(t).getTime()) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.floor(m / 60); if (h < 24) return h + ' h ago'; return Math.floor(h / 24) + ' d ago'; }
  function secSync() {
    var C = window.hubCloud, h = '<h4>Sync & devices</h4>';
    if (!C || !C.signedIn()) return h + '<p class="st6-d">You are not signed in to the cloud on this device. Use the cloud pill at the top to sign in.</p><div class="st6-sub">Hourly backup</div><div id="st6-hb"><div class="st6-note">Loading…</div></div>';
    h += '<p class="st6-d">Signed in as <b>' + esc(C.email()) + '</b> · status: ' + esc(C.status()) + (C.live() ? ' · live connection on' : '') + '</p>' +
      '<div class="st6-r"><div class="m"><b>Apply updates automatically when I pause</b><i>Updates from your other device are applied in place, never while you type. Off: they wait until you tap “Apply now”.</i></div><div class="s">' + sw('auto', C.autoOn()) + '</div></div>' +
      '<div class="st6-r"><div class="m"><b>Sync now</b></div><div class="s"><button type="button" class="st6-b p" data-act="syncnow">Sync now</button></div></div>' +
      '<div class="st6-sub">Sync check</div><div id="st6-ck"><div class="st6-r"><div class="m"><b>Is this device the same as the cloud?</b><i>Shows, for every part of the app, whether this device and the cloud agree, and why an update is waiting. Do it on the phone and on the PC.</i></div><div class="s"><button type="button" class="st6-b p" data-act="chk">Check now</button></div></div></div>' +
      '<div class="st6-sub">Hourly backup</div><div id="st6-hb"><div class="st6-note">Loading…</div></div>' +
      '<div class="st6-sub">Devices signed in</div><div id="st6-dev"><div class="st6-note">Loading…</div></div>';
    return h;
  }
  // Round 67: the hourly backup of the All days report (this device + cloud), download and restore
  function hbWhen(t) { if (!t) return 'not yet'; var d = new Date(t); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); }
  function drawBackup() {
    var box = $('st6-hb'); if (!box) return; var B = window.hubCloudBackup; if (!B) { box.innerHTML = '<div class="st6-note">Not available.</div>'; return; }
    var i = B.info(), cloud = B.signedIn() ? (i.cloudOk ? 'saved in the cloud' : (i.cloudErr ? 'cloud: ' + esc(i.cloudErr) : 'cloud: waiting')) : 'cloud: sign in to keep a copy in the cloud too';
    box.innerHTML = '<div class="st6-r"><div class="m"><b>The All days report is saved every hour</b><i>Last backup: <b>' + esc(hbWhen(i.at)) + '</b> · ' + i.days + ' days · ' + i.entries + ' entries · on this device · ' + cloud + '. Each backup replaces the one before, so it never fills up. The cloud also keeps the fullest copy that was replaced.</i></div><div class="s"><button type="button" class="st6-b p" data-act="hbnow">Back up now</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Download</b><i>The All days report as text, or the data to rebuild it.</i></div><div class="s"><button type="button" class="st6-b" data-act="hbhtml"' + (i.hasReport ? '' : ' disabled') + '>Report (.html)</button> <button type="button" class="st6-b" data-act="hbtxt"' + (i.hasReport ? '' : ' disabled') + '>Report (.txt)</button> <button type="button" class="st6-b" data-act="hbjson"' + (i.hasData ? '' : ' disabled') + '>Data (.json)</button></div></div>' +
      (function () { var f = B.fileInfo ? B.fileInfo() : null; if (!f) return ''; return '<div class="st6-r"><div class="m"><b>Hourly HTML file</b><i>' + (f.supported ? (f.name ? 'Every hourly backup rewrites <b>' + esc(f.name) + '</b> (the same file, replaced – never copies). ' + (f.at ? 'Last written: <b>' + esc(hbWhen(f.at)) + '</b>. ' : '') + (f.need ? 'It needs your OK again – tap Write now. ' : '') + (f.err ? 'Problem: ' + esc(f.err) : '') : 'Choose a file once; after that the app replaces it with the latest All days report every hour (while the app is open).') : 'This browser cannot replace a file by itself (phones and some browsers). The app keeps the latest report ready, replaced every hour; Report (.html) above downloads it with the same file name each time.') + '</i></div><div class="s">' + (f.supported ? '<button type="button" class="st6-b p" data-act="hbfpick">' + (f.name ? 'Change file…' : 'Choose file…') + '</button>' + (f.name ? ' <button type="button" class="st6-b" data-act="hbfnow">Write now</button>' : '') : '') + '</div></div>'; })() +
      (B.signedIn() ? '<div class="st6-r"><div class="m"><b>Restore from a cloud backup</b><i>Adds the days, entries and Won Deals that are missing. Nothing that is there now is removed, and this device is backed up first.</i></div><div class="s"><button type="button" class="st6-b" data-act="hblist">Show cloud backups</button></div></div><div id="st6-hbl"></div>' : '');
  }
  // Round 68: sync check – where this device and the cloud differ
  var CK_NAME = { dayEndReport_v6: 'Day End Report', dealsTracker_v1: 'Won Deals', crm_v1: 'CRM', followTasks_v1: 'Follow-up tasks', lostDeals_v1: 'Lost deals', tickets_v1: 'Tickets', smartText_v1: 'Smart text', deals_v1: 'Deals' };
  var ckLast = null;
  function drawCheck(r) {
    var box = $('st6-ck'); if (!box) return; ckLast = r;
    if (!r) { box.innerHTML = '<div class="st6-note">Checking…</div>'; return; }
    if (!r.ok) { box.innerHTML = '<div class="st6-note">' + esc(r.err || r.msg || 'Could not check') + '</div><div class="st6-r"><div class="m"></div><div class="s"><button type="button" class="st6-b p" data-act="chk">Try again</button></div></div>'; return; }
    var bad = r.rows.filter(function (x) { return !x.same; }), h = '<div class="st6-r"><div class="m"><b>' + (bad.length ? bad.length + ' part' + (bad.length === 1 ? ' differs' : 's differ') + ' from the cloud' : 'Everything on this device matches the cloud') + '</b><i>Account group <b>' + esc(r.ws) + '</b> · device <b>' + esc(r.device) + '</b> · status ' + esc(r.status) + (r.live ? ' · live connection on' : ' · live connection off') + (r.auto ? '' : ' · automatic apply is OFF') + (r.why ? '<br>An update is waiting because: <b>' + esc(r.why) + '</b>' : '') + '<br>The “Account group” code must be the same on every device. If it differs, the devices are signed in to different accounts.</i></div><div class="s"><button type="button" class="st6-b p" data-act="fixnow">Fix now</button> <button type="button" class="st6-b" data-act="chk">Check again</button> <button type="button" class="st6-b" data-act="chkcopy">Copy report</button></div></div>';
    h += r.rows.map(function (x) { return '<div class="st6-r"><div class="m"><b>' + esc(CK_NAME[x.key] || x.key) + (x.same ? ' · same' : '') + '</b><i>' + (x.same ? esc(x.here) : 'This device: ' + esc(x.here) + ' · cloud: ' + esc(x.cloud) + '<br>' + esc(x.state)) + '</i></div></div>'; }).join('');
    box.innerHTML = h;
  }
  function runCheck(fix) { drawCheck(null); (fix ? window.hubCloud.fixNow() : window.hubCloud.check()).then(drawCheck).catch(function () { drawCheck({ ok: false, err: 'Could not check' }); }); }
  function ckText() { var r = ckLast; if (!r || !r.ok) return ''; return ['Sync check ' + new Date().toISOString(), 'group ' + r.ws + ' device ' + r.device + ' status ' + r.status + ' live ' + r.live + ' auto ' + r.auto + (r.why ? ' waiting: ' + r.why : '')].concat(r.rows.map(function (x) { return x.key + ' | ' + x.state + ' | here ' + x.here + ' | cloud ' + x.cloud + ' | v' + x.ver + ' base ' + x.base; })).join('\n'); }
  function drawBackupList() {
    var box = $('st6-hbl'); if (!box) return; box.innerHTML = '<div class="st6-note">Loading…</div>';
    window.hubCloudBackup.list().then(function (L) {
      box = $('st6-hbl'); if (!box) return;
      box.innerHTML = L.length ? L.map(function (x, n) { return '<div class="st6-r"><div class="m"><b>' + (x.best ? 'Fullest copy' : x.daily ? 'Daily copy' : 'Latest') + (x.mine ? '' : ' · other device') + (x.name ? ' · ' + esc(x.name) : '') + '</b><i>' + esc(hbWhen(x.at)) + ' · ' + x.days + ' days · ' + x.entries + ' entries' + (x.hasData ? '' : ' · report only') + '</i></div><div class="s"><button type="button" class="st6-b' + (x.hasData ? '' : '" disabled="disabled') + '" data-act="hbrest|' + esc(x.key) + '">Restore missing</button>' + (x.hasData ? ' <button type="button" class="st6-b" data-r86s="pick" data-key="' + esc(x.key) + '">Pick items…</button>' : '') + '</div></div>'; }).join('') : '<div class="st6-note">No cloud backup yet. The first one is made within an hour (or press Back up now).</div>';
    }).catch(function () { box = $('st6-hbl'); if (box) box.innerHTML = '<div class="st6-note">Could not read the cloud backups (offline?).</div>'; });
  }
  function drawDevices() {
    var box = $('st6-dev'); if (!box) return; var C = window.hubCloud; if (!C) return;
    C.devices.list().then(function (r) {
      box = $('st6-dev'); if (!box) return; devState = r;
      if (!r.ok) { box.innerHTML = '<div class="st6-note">' + (r.reason === 'table' ? 'The device list needs one more step in your cloud: open Supabase → SQL Editor, paste the new block at the end of <b>cloud/schema.sql</b> and run it (safe to run again). Until then only this device is known.' : r.reason === 'offline' ? 'Offline – the list will appear when you are back online.' : 'Could not load devices: ' + esc(r.msg || '')) + '</div><div class="st6-r"><div class="m"><b>' + esc(C.devices.info().name) + '</b><i>This device</i></div><div class="s"><button type="button" class="st6-b" data-act="rename">Rename</button></div></div>'; return; }
      var me = r.me, rows = r.rows.filter(function (x) { return !x.removed; }), now = Date.now(), html = '';
      rows.forEach(function (x) {
        var on = now - new Date(x.last_seen).getTime() < 150000, mine = x.device_id === me;
        html += '<div class="st6-r"><div class="m"><b><span class="st6-dot' + (on ? '' : ' off') + '"></span>' + esc(x.name || 'Device') + (mine ? '<span class="st6-chip">This device</span>' : '') + '</b><i>' + (on ? 'Online now' : 'Last seen ' + ago(x.last_seen)) + ' · first signed in ' + esc(String(x.first_seen || '').slice(0, 10)) + '</i></div><div class="s">' + (mine ? '<button type="button" class="st6-b" data-act="rename">Rename</button>' : '') + '<button type="button" class="st6-b d" data-rmdev="' + esc(x.device_id) + '">' + (mine ? 'Sign out here' : 'Sign out') + '</button></div></div>';
      });
      if (!rows.length) html = '<div class="st6-note">No devices registered yet. This device registers within a minute.</div>';
      if (rows.filter(function (x) { return x.device_id !== me; }).length) html += '<div style="margin-top:10px"><button type="button" class="st6-b d" data-act="rmothers">Sign out all other devices</button></div>';
      html += '<div class="st6-note">Signing a device out stops it syncing and shows its sign-in screen; the data on that device stays on it. “Sign out all other devices” also ends their login with the cloud service.</div>';
      box.innerHTML = html;
    });
  }
  function secAuto() {
    var mc = true; try { mc = window.hubMsgAuto.cfg().on !== false; } catch (e) {}
    return '<h4>Automations</h4><p class="st6-d">Everything that makes tasks and does things by itself.</p>' +
      '<div class="st6-r"><div class="m"><b>WhatsApp / Email message tasks</b></div><div class="s">' + sw('msg', mc) + '</div></div>' +
      '<div class="st6-r"><div class="m"><b>Automation Studio</b><i>Build your own automations.</i></div><div class="s"><button type="button" class="st6-b p" data-act="auto|studio">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Rules</b><i>Phrases that put tasks in folders.</i></div><div class="s"><button type="button" class="st6-b p" data-act="auto|rules">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Smart rules</b></div><div class="s"><button type="button" class="st6-b p" data-act="auto|smart">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Folders</b></div><div class="s"><button type="button" class="st6-b p" data-act="auto|folders">Open</button></div></div>';
  }
  function secLook() {
    return '<h4>Appearance & phone</h4><p class="st6-d">Colours, theme and phone comfort options.</p>' +
      '<div class="st6-r"><div class="m"><b>Palette and theme</b></div><div class="s"><button type="button" class="st6-b p" data-act="pal">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Phone comfort</b><i>Bottom bar, left-hand mode, calm animations, battery saver.</i></div><div class="s"><button type="button" class="st6-b p" data-act="comfort">Open</button></div></div>';
  }
  var privScan = null;
  function secPriv() {
    var P = window.hubPrivacy, c = P ? P.cfg() : { block: true, linkInReport: false };
    var h = '<h4>Privacy</h4><p class="st6-d">Phone numbers and e-mail addresses are not stored anywhere in this app. Deal names, ticket names, notes and your HubSpot deal links are kept.</p>';
    h += '<div class="st6-r"><div class="m"><b>Block phone numbers &amp; e-mails</b><i>Cut them out of anything you save (notes, names, imports). Only links are accepted in the HubSpot link box.</i></div><div class="s">' + sw('priv|block', c.block !== false) + '</div></div>';
    h += '<div class="st6-r"><div class="m"><b>Include the HubSpot link in copied reports</b><i>Off: reports list the deal name and notes only.</i></div><div class="s">' + sw('priv|link', !!c.linkInReport) + '</div></div>';
    h += '<div class="st6-sub">Scan &amp; clear</div>';
    if (!privScan) h += '<p class="st6-d">Looks through Day End, Won Deals, tickets, lost deals, tasks, notes and the safety copies on this device for phone numbers and e-mails, and removes them. Nothing is changed until you press Clear.</p><button type="button" class="st6-b p" data-act="privscan">Scan now</button>';
    else {
      var st = privScan.stats || {}, ks = Object.keys(st).filter(function (k) { return st[k] > 0 && !(privScan.tmplAreas && privScan.tmplAreas[k]); });
      if (!privScan.total) h += '<div class="st6-note">Nothing found – no phone numbers or e-mails are stored.</div><button type="button" class="st6-b" data-act="privscan">Scan again</button>';
      else {
        h += '<div class="st6-note">Found <b>' + privScan.total + '</b> to remove:<br>' + ks.map(function (k) { return esc(k) + ': ' + st[k]; }).join('<br>') + '</div>';
        h += '<button type="button" class="st6-b p" data-act="privgo">Clear now</button> <button type="button" class="st6-b" data-act="privscan">Rescan</button>';
      }
    }
    var tn = privScan && privScan.tmplFound ? privScan.tmplFound : 0;
    h += '<div class="st6-sub">Templates &amp; snippets</div><p class="st6-d">Message templates, snippets, quick notes and Smart Text are not changed automatically (they may hold your own business number).' + (tn ? ' The last scan found <b>' + tn + '</b> in them.' : '') + '</p><button type="button" class="st6-b" data-act="privtpl">Remove numbers / e-mails from templates too</button>';
    h += '<p class="st6-d" style="margin-top:14px">Not reachable from the app: old copies in your cloud history / backups and exported files. See SETUP_CLOUD.md for wiping old cloud versions.</p>';
    return h;
  }
  function privDo(withTpl) {
    var P = window.hubPrivacy; if (!P) return 0;
    try { if (window.hubSafety) { /* no restore point: it would keep the numbers */ } } catch (e) {}
    var r = P.scan({ migrate: true, templates: !!withTpl }); try { P.scrubIdb(); } catch (e) {}
    try { poke('dayEndReport_v6'); poke('dealsTracker_v1'); } catch (e) {}
    reloadFrame('fDay'); reloadFrame('fDeals');
    try { if (window.hubCloud && window.hubCloud.syncNow) window.hubCloud.syncNow(); } catch (e) {}
    return r.total;
  }
  function secData() {
    var h = '<h4>Data & safety</h4><p class="st6-d">Tools for keeping your records tidy and safe.</p>';
    h += '<div class="st6-sub">Backups</div><div class="st6-r"><div class="m"><b>Restore points</b><i>Go back to an earlier state.</i></div><div class="s"><button type="button" class="st6-b p" data-act="rp">Open</button></div></div>' +
      '<div class="st6-r"><div class="m"><b>Download a backup</b></div><div class="s"><button type="button" class="st6-b p" data-act="bk">Download</button></div></div>';
    return h;
  }
  function secHome() { try { return window.hubR86b.settingsHome(); } catch (e) { return '<h4>Overview</h4><p class="st6-d">Pick a group on the left.</p>'; } }   // Round 86
  var DRAW = { home: secHome, qa: secQa, feat: secFeat, tools: secTools, menus: secMenus, sync: secSync, auto: secAuto, look: secLook, priv: secPriv, data: secData };
  function paint() {
    if (!api || !api.el.parentNode) return; var main = api.body.querySelector('.st6-main'); if (!main) return;
    var keep = main.scrollTop; main.innerHTML = DRAW[cur]();
    api.body.querySelectorAll('.st6-nav button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === cur); });
    if (cur === 'sync') { drawBackup(); drawDevices(); }
    if (cur === 'home') { try { window.hubR86b.settingsHomeAfter(main); } catch (e) {} }
    if (focusKey) { var t = main.querySelector('#st6-' + focusKey); if (t && t.scrollIntoView) t.scrollIntoView({ block: 'start' }); focusKey = ''; } else main.scrollTop = keep;
  }
  function openSettings(sec, focus) {
    css(); if (sec && DRAW[sec]) cur = sec; focusKey = focus === 'outcome' ? 'out' : focus === 'contact' ? 'con' : '';
    if (api && api.el.parentNode) { paint(); return; }
    if (!window.hubKit) return;
    api = window.hubKit.popup({ title: 'Settings', sub: 'Everything you can customise, in one place', wide: true, html: '<div class="st6"><nav class="st6-nav" aria-label="Settings groups">' + SECS.map(function (s) { return '<button type="button" data-s="' + s[0] + '">' + esc(s[1]) + '</button>'; }).join('') + '</nav><div class="st6-main"></div></div>' });
    api.pop.addEventListener('click', onClick); api.pop.addEventListener('change', onChange); api.pop.addEventListener('input', onInput);
    paint();
  }
  function conMove(list, key, dir) { var i = -1; list.forEach(function (o, n) { if ((o.v || o.k) === key) i = n; }); var j = dir === 'up' ? i - 1 : i + 1; if (i < 0 || j < 0 || j >= list.length) return false; list.splice(j, 0, list.splice(i, 1)[0]); return true; }
  function onClick(e) {
    var b = e.target.closest('button'); if (!b) return;
    var s = b.getAttribute('data-s'); if (s) { cur = s; paint(); return; }
    var mvk = b.getAttribute('data-mv');
    if (mvk) { var p = mvk.split('|'), c = qaGet(); if (p[0] === 'out') { if (conMove(c.outcomes, p[1], p[2])) qaSave(c); } else if (p[0] === 'con') { if (conMove(c.contacts, p[1], p[2])) qaSave(c); } else if (p[0] === 'pin') window.hubToolsCfg.move(p[1], p[2] === 'up' ? -1 : 1); paint(); return; }
    var pn = b.getAttribute('data-pin'); if (pn) { window.hubToolsCfg.pin(pn, !window.hubToolsCfg.isPinned(pn)); paint(); return; }
    var rm = b.getAttribute('data-rmdev');
    if (rm) { if (b.getAttribute('data-sure') !== '1') { b.setAttribute('data-sure', '1'); b.textContent = 'Tap again to confirm'; setTimeout(function () { if (b.parentNode) { b.removeAttribute('data-sure'); b.textContent = rm === window.hubCloud.devices.id() ? 'Sign out here' : 'Sign out'; } }, 4000); return; } b.disabled = true; window.hubCloud.devices.remove(rm).then(function () { toast('Device signed out'); drawDevices(); }, function () { toast('Could not sign that device out'); b.disabled = false; }); return; }
    var a = b.getAttribute('data-act'); if (!a) return; var ap = a.split('|');
    if (a === 'qareset') { window.hubQaCfg.reset(); paint(); toast('Quick Add reset'); }
    else if (a === 'hlrun') { var hn = 0; try { hn = window.hubLinkTasks.run(); } catch (x) {} toast(hn ? hn + ' task' + (hn === 1 ? '' : 's') + ' made' : 'Every deal already has a link or a task'); }
    else if (a === 'hbnow') { toast('Backing up…'); window.hubCloudBackup.run(true).then(function (r) { toast(r ? (r.cloud ? 'Backed up (device + cloud)' : 'Backed up on this device' + (r.err ? ' · cloud: ' + r.err : '')) : 'Nothing to back up'); drawBackup(); }); }
    else if (a === 'hbhtml') { if (!window.hubCloudBackup.download('html')) toast('No backup yet'); }
    else if (a === 'hbfpick') { window.hubCloudBackup.filePick().then(function (r) { toast(r.ok ? 'Saved – the file is replaced every hour' : (r.why === 'cancelled' ? 'No file chosen' : 'Not saved: ' + r.why)); drawBackup(); }); }
    else if (a === 'hbfnow') { window.hubCloudBackup.fileWrite().then(function (r) { toast(r.ok ? 'File updated' : 'Not updated: ' + r.why); drawBackup(); }); }
    else if (a === 'hbtxt') { if (!window.hubCloudBackup.download('txt')) toast('No backup yet'); }
    else if (a === 'hbjson') { if (!window.hubCloudBackup.download('json')) toast('No backup yet'); }
    else if (a === 'hblist') { drawBackupList(); }
    else if (a.indexOf('hbrest|') === 0) { var hk = a.slice(7); if (confirm('Add the days, entries and Won Deals that are missing from this backup? Nothing that is there now is removed.')) window.hubCloudBackup.restore(hk).then(function (r) { if (!r.ok) return toast(r.msg); toast(r.added || r.won ? 'Restored: ' + r.added + ' entries/days and ' + r.won + ' Won Deals added – reloading' : 'Nothing was missing'); if (r.added || r.won) setTimeout(function () { location.reload(); }, 1200); }); }
    else if (a === 'chk') { runCheck(false); }
    else if (a === 'fixnow') { runCheck(true); }
    else if (a === 'chkcopy') { var ct = ckText(); try { navigator.clipboard.writeText(ct).then(function () { toast('Report copied'); }, function () { toast('Could not copy'); }); } catch (x) { toast('Could not copy'); } }
    else if (a === 'syncnow') { window.hubCloud.syncNow().then(function () { toast('Synced'); paint(); }); }
    else if (a === 'rename') { var nm = window.prompt('Name this device', window.hubCloud.devices.info().name); if (nm != null) window.hubCloud.devices.rename(nm).then(drawDevices); }
    else if (a === 'rmothers') { if (b.getAttribute('data-sure') !== '1') { b.setAttribute('data-sure', '1'); b.textContent = 'Tap again to sign out all others'; return; } b.disabled = true; window.hubCloud.devices.removeOthers().then(function () { toast('Other devices signed out'); drawDevices(); }, function () { toast('Could not sign them out'); b.disabled = false; }); }
    else if (ap[0] === 'cz') { try { api.close(); window.hubCustomize(ap[1]); } catch (x) {} }
    else if (ap[0] === 'auto') { try { api.close(); window.hubAuto.open(ap[1]); } catch (x) {} }
    else if (a === 'pal') { try { api.close(); var pb = document.getElementById('hbPal'); if (pb) pb.click(); } catch (x) {} }
    else if (a === 'comfort') { try { api.close(); window.hubComfort.panel(); } catch (x) {} }
    else if (a === 'rp') { try { api.close(); window.hubSafety.panel(); } catch (x) {} }
    else if (a === 'privscan') { var rs = window.hubPrivacy.scan({ dry: true, templates: true }), tA = window.hubPrivacy.areas.templates, tmpl = 0, ta = {}; Object.keys(rs.stats).forEach(function (k) { Object.keys(tA).forEach(function (kk) { if (tA[kk] === k) { ta[k] = 1; tmpl += rs.stats[k]; } }); }); var rs2 = window.hubPrivacy.scan({ dry: true }); privScan = { stats: rs2.stats, total: rs2.total, tmplAreas: ta, tmplFound: tmpl }; paint(); }
    else if (a === 'privgo') { var n = privDo(false); privScan = null; toast(n ? n + ' removed' : 'Nothing to remove'); paint(); }
    else if (a === 'privtpl') { var n2 = privDo(true); privScan = null; toast(n2 ? 'Removed from data and templates' : 'Nothing to remove'); paint(); }
    else if (a === 'bk') { try { var bb = document.getElementById('bkBackup'); if (bb) bb.click(); } catch (x) {} }
  }
  function onChange(e) {
    var t = e.target; if (t.getAttribute('data-sel')) { var o = {}, sk = t.getAttribute('data-sel'); o[sk] = sk === 'maxOut' ? (parseInt(t.value, 10) || 0) : t.value; qaSet(o); return; }
    var id = t.getAttribute('data-sw'); if (!id) return; var p = id.split('|'), on = t.checked;
    if (p[0] === 'dev') { devSet(p[1], on ? null : false); }
    else if (p[0] === 'row') { var r = {}; r[p[1]] = on; qaSet({ rows: r }); }
    else if (p[0] === 'out' || p[0] === 'con') { var c = qaGet(), list = p[0] === 'out' ? c.outcomes : c.contacts; list.forEach(function (x) { if ((x.v || x.k) === p[1]) x.on = on; }); qaSave(c); }
    else if (p[0] === 'hlauto') { try { window.hubLinkTasks.setAuto(on); } catch (x) {} }
    else if (p[0] === 'compact') qaSet({ compact: on });
    else if (p[0] === 'labels') qaSet({ labels: on });
    else if (p[0] === 'outall') { qaSet({ rows: { outcome: on } }); featSet('calltile', on); }
    else if (p[0] === 'priv') { var pc = {}; pc[p[1] === 'block' ? 'block' : 'linkInReport'] = on; window.hubPrivacy.setCfg(pc); }
    else if (p[0] === 'feat') featSet(p[1], on);
    else if (p[0] === 'msg') { try { window.hubMsgAuto.setCfg({ on: on }); } catch (x) {} }
    else if (p[0] === 'byuse') window.hubToolsCfg.setByUse(on);
    else if (p[0] === 'toolshow') { var th = (window.hubNavCfg && window.hubNavCfg.toolsHidden()) || [], ix = th.indexOf(p[1]); if (on && ix >= 0) th.splice(ix, 1); if (!on && ix < 0) th.push(p[1]); jset('hub_tools_hidden_v1', th); }
    else if (p[0] === 'auto') { window.hubCloud.setAuto(on); }
    paint();
  }
  var lbT = 0;
  function onInput(e) {
    var t = e.target, lb = t.getAttribute && t.getAttribute('data-lb'); if (!lb) return; var p = lb.split('|'); clearTimeout(lbT);
    lbT = setTimeout(function () { var c = qaGet(), list = p[0] === 'out' ? c.outcomes : c.contacts; list.forEach(function (x) { if ((x.v || x.k) === p[1]) x.l = String(t.value || '').trim().slice(0, 24) || (x.v || labelOfCon(x.k)); }); qaSave(c); }, 350);
  }
  window.hubSettings = { open: openSettings, close: function () { if (api && api.el.parentNode) api.close(); }, scan: scanDouble };
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Settings', icon: '⚙', fn: function () { openSettings(); } });
  document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === ',') { e.preventDefault(); openSettings(); } });

  // one-time quiet notice after the privacy clean-up (counts only, never the data itself)
  setTimeout(function () {
    try {
      var P = window.hubPrivacy; if (!P || window.__cloudApplying) return; var nt = P.note(); if (!nt) return;
      if (!nt.total) { P.clearNote(); return; }
      var bn = document.createElement('div'); bn.className = 'cl-banner'; bn.id = 'privNote';
      bn.innerHTML = '<span>Privacy clean-up: ' + nt.total + ' phone number' + (nt.total === 1 ? '' : 's') + ' / e-mail' + (nt.total === 1 ? '' : 's') + ' removed.</span><button type="button" class="cb p" data-a="r">Details</button><button type="button" class="cb" data-a="x">OK</button>';
      document.body.appendChild(bn);
      bn.addEventListener('click', function (ev) { var a = ev.target.getAttribute && ev.target.getAttribute('data-a'); if (!a) return; bn.remove(); if (a === 'x') P.clearNote(); if (a === 'r') openSettings('priv'); });
    } catch (e) {}
  }, 4000);
})();
