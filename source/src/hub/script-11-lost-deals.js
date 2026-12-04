// ===== Lost Deals (new tab) =====
// Added feature. Lists Day End tasks with the stage "Closed Lost All", with Churn as a subsection (stage "Churn"), plus lost deals added here.
// Day End entries are read live (nothing is copied), so editing or deleting a task in Day End updates this tab at once.
// Stored here (key lostDeals_v1): plan / billing / price / registers / reason / notes you add per entry, hand-added entries, and the reason list.
(function () {
  'use strict';
  var L = window.hubLib, KEY = 'lostDeals_v1', QA_KEY = 'quickAdd_lost_open_v1', $ = function (i) { return document.getElementById(i); }, esc = L.esc, num = L.num, money = L.money, today = L.today, toast = L.toast;
  var DEF_REASONS = ['Too expensive', 'Went to a competitor', 'No longer needed', 'Closed business', 'Poor support experience', 'Missing feature', 'No response', 'Other'];
  var V = { sub: 'lost', per: 'all', day: '', q: '', xs: 'view', fp: '', fb: '', fr: '' };
  function load() {
    var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    o = o && typeof o === 'object' ? o : {};
    return { v: 1, manual: Array.isArray(o.manual) ? o.manual : [], meta: o.meta && typeof o.meta === 'object' ? o.meta : {}, reasons: Array.isArray(o.reasons) && o.reasons.length ? o.reasons : DEF_REASONS.slice() };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { toast('Could not save: storage is full or blocked'); } }
  function fmtDay(k) { var d = new Date(k + 'T00:00:00'); return isNaN(d) ? k : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  var skCache = new Map();
  function stageKind(s) {
    var ck = String(s || ''); if (skCache.has(ck)) return skCache.get(ck);
    var r = stageKindRaw(ck); if (skCache.size >= 400) skCache.clear(); skCache.set(ck, r); return r;
  }
  function stageKindRaw(s) { s = String(s || '').toLowerCase().replace(/[^a-z]/g, ''); return s === 'closedlostall' || s === 'closedlost' || s === 'lost' ? 'lost' : s === 'churn' ? 'churn' : s === 'closedwonall' || s === 'closedwon' || s === 'won' ? 'won' : ''; }
  // Round 144: mkey ran two string rewrites per entry, for every entry in the history, on every
  // render. The two parts are pure, so they are kept by input instead.
  var mkN = new Map(), mkD = new Map();
  function mkNum(x) { var k = String(x || ''); if (mkN.has(k)) return mkN.get(k); var v = k.replace(/\D/g, ''); if (mkN.size >= 4000) mkN.clear(); mkN.set(k, v); return v; }
  function mkDeal(x) { var k = String(x || ''); if (mkD.has(k)) return mkD.get(k); var v = k.trim().toLowerCase(); if (mkD.size >= 4000) mkD.clear(); mkD.set(k, v); return v; }
  function mkey(day, hk, t) { return day + '|' + hk + '|' + mkNum(t.number) + '|' + mkDeal(t.deal); }
  function digits(x) { return String(x || '').replace(/\D/g, ''); }
  function sig(e) { return [e.day, digits(e.number), String(e.deal || '').trim().toLowerCase(), e.kind].join('|'); }
  function priceTxt(e) { return e.price ? '$' + e.price + (e.mvr ? ' (' + e.mvr + ' MVR)' : '') : (e.mvr ? e.mvr + ' MVR' : ''); }
  function planTxt(e) { return e.plan ? e.plan + (e.billing && e.plan !== 'Free' ? ' (' + e.billing + ')' : '') : ''; }
  function ov(m, k, base) { return m && m[k] != null && m[k] !== '' ? m[k] : base; }

  function cleanDeal(v) { try { return window.hubPrivacy && window.hubPrivacy.cfg().block !== false ? window.hubPrivacy.cleanText(v || '') : (v || ''); } catch (e) { return v || ''; } }
  function lnk(s) { s = String(s || '').trim(); return /^(?:https?:\/\/|www\.)\S+$/i.test(s) ? s : ''; }
  function lnkA(s) { s = lnk(s); return s ? '<a class="ld-hs" href="' + esc(/^https?:\/\//i.test(s) ? s : 'https://' + s) + '" target="_blank" rel="noopener" title="Open the HubSpot deal" onclick="event.stopPropagation()">↗ HubSpot</a>' : ''; }
  function entries() {
    var D = load(), out = [], won = [];
    try {
      eachTask(readDays(), function (t, k, hk, i) {
        var kd = stageKind(t.stage); if (!kd) return;
        if (kd === 'won') { won.push({ day: k, hk: hk, deal: String(t.deal || ''), number: lnk(t.number), notes: String(t.notes || ''), plan: t.plan || '', billing: t.billing || '', price: t.price || '' }); return; }
        var id = mkey(k, hk, t), m = D.meta[id] || {};
        out.push({ id: id, src: 'day', kind: kd, day: k, hk: hk, ts: tsOf(k, hk, i), number: lnk(t.number), phones: [], email: '', deal: String(t.deal || ''), notes: String(t.notes || ''),
          plan: ov(m, 'plan', t.plan || ''), billing: ov(m, 'billing', t.billing || ''), regs: ov(m, 'regs', t.regs || ''), price: ov(m, 'price', t.price || ''), mvr: ov(m, 'mvr', t.mvr || ''), reason: m.reason || '', value: m.value || '', note2: m.note || '' });
      });
    } catch (e) {}
    // Round 86: a deal marked lost (or churned) in several Day End entries is ONE lost deal – the latest entry stands for it (was: one per entry, which made the win rate too low)
    (function () { var latest = {}; out.forEach(function (e) { if (e.src !== 'day') return; var nm = String(e.deal || '').trim().toLowerCase(); if (nm.length < 2) return; var k = e.kind + '|' + nm; if (!latest[k] || e.ts > latest[k].ts) latest[k] = e; });
      out = out.filter(function (e) { if (e.src !== 'day') return true; var nm = String(e.deal || '').trim().toLowerCase(); return nm.length < 2 || latest[e.kind + '|' + nm] === e; }); })();
    // Round 83: "won" = the Won Deals page list (one per customer, as merged there), not every Day End task marked won (that double-counted: 66 vs 37)
    try { var W = window.hubLib.won(); won = W.map(function (d) { return { day: String(d.day || ''), hk: d.hk || '', deal: String(d.deal || ''), number: lnk(d.number), notes: String(d.notes || ''), plan: d.plan || '', billing: d.billing || '', price: d.price || '' }; }); } catch (e) {}
    D.manual.forEach(function (m) { out.push({ id: m.id, src: 'manual', kind: m.kind === 'churn' ? 'churn' : 'lost', day: m.day || today(), hk: '', ts: Date.parse((m.day || today()) + 'T12:00:00') || 0, number: lnk(m.number), phones: [], email: '', deal: m.deal || '', notes: m.notes || '', plan: m.plan || '', billing: m.billing || '', regs: m.regs || '', price: m.price || '', mvr: m.mvr || '', reason: m.reason || '', value: m.value || '', note2: '' }); });
    return { list: out, won: won, D: D };
  }
  function inPeriod(day) { var d = V.day || today(); return V.per === 'all' ? true : V.per === 'day' ? day === d : V.per === 'month' ? day.slice(0, 7) === d.slice(0, 7) : day.slice(0, 4) === d.slice(0, 4); }
  function perLabel() { var d = V.day || today(); return V.per === 'all' ? 'All time' : V.per === 'day' ? fmtDay(d) : V.per === 'month' ? new Date(d.slice(0, 7) + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : d.slice(0, 4); }
  function matchQ(e) {
    if (window.hubXF && !window.hubXF.pass('ld', { ts: e.ts, billing: e.billing, email: e.email, created: e.ts, phone: !!String(e.number || (e.phones || [])[0] || '').replace(/\D/g, ''), note: !!e.notes, price: e.price, wa: function () { return window.hubDeals && hubDeals.reachState ? hubDeals.reachState({ numbers: [e.number || (e.phones || [])[0] || ''], email: e.email, meta: {} }, 'wa') : ''; }, mail: function () { return e.email ? 'none' : 'bad'; } })) return false;
    var q = V.q.trim().toLowerCase(); if (!q) return true; var dg = q.replace(/\D/g, '');
    if (dg.length >= 3 && [e.number].concat(e.phones).some(function (n) { return digits(n).indexOf(dg) >= 0; })) return true;
    return [e.deal, e.notes, e.email, e.reason, e.note2, e.plan, e.billing].join(' ').toLowerCase().indexOf(q) >= 0;
  }
  function lostVal(e) { return num(e.price) || num(e.value); }
  function stats(all) { var inP = all.list.filter(function (e) { return inPeriod(e.day); }); return { lost: inP.filter(function (e) { return e.kind === 'lost'; }), churn: inP.filter(function (e) { return e.kind === 'churn'; }), wonN: all.won.filter(function (w) { return inPeriod(w.day); }).length }; }
  function updateBadge() { var b = $('lostBadge'); if (b) { try { b.textContent = String(entries().list.filter(function (e) { return e.kind === 'lost'; }).length); } catch (e) {} } }

  // ---------- entry form (used by Edit and by Quick Add) ----------
  function sel(name, opts, cur, blank) { return '<select name="' + name + '">' + (blank != null ? '<option value="">' + blank + '</option>' : '') + opts.map(function (x) { return '<option' + (x === cur ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>'; }
  function formHtml(e, full) {
    e = e || {}; var D = load();
    return (full ? '<label>Date<input name="day" type="date" value="' + esc(e.day || V.day || today()) + '"></label><div class="ld-row"><label>HubSpot deal link<input name="number" value="' + esc(e.number) + '" inputmode="url" placeholder="Paste the HubSpot deal link"></label><label>Deal name<input name="deal" value="' + esc(e.deal) + '"></label></div>' : '') +
      '<div class="ld-row"><label>Plan' + sel('plan', L.PLANS, e.plan, 'Select plan') + '</label><label data-w="billing">Billing' + sel('billing', L.CYCLES, e.billing, 'Select billing') + '</label></div>' +
      '<div class="ld-regs" data-w="regs"><span>Extra registers</span><button type="button" data-r="-1">▼</button><b data-rv>' + (parseInt(e.regs, 10) || 0) + '</b><button type="button" data-r="1">▲</button><input type="hidden" name="regs" value="' + esc(e.regs || '') + '"></div>' +
      '<div class="ld-row"><label>Price (USD)<input name="price" type="number" step="0.01" value="' + esc(e.price) + '"></label><label>Price (MVR)<input name="mvr" type="number" step="0.01" value="' + esc(e.mvr) + '"></label></div>' +
      '<label>Reason' + sel('reason', D.reasons.concat(e.reason && D.reasons.indexOf(e.reason) < 0 ? [e.reason] : []), e.reason, '—') + '</label>' +
      (full ? '<label>Notes<textarea name="notes" rows="3">' + esc(e.notes) + '</textarea></label>' : '<label>Note (added here)<textarea name="note" rows="3">' + esc(e.note2) + '</textarea></label>');
  }
  // plan / billing / registers drive the price, the way the Won Deals form does
  function wireForm(f, startCustom) {
    var custom = !!startCustom;
    function el(n) { return f.elements[n]; }
    function sync(trigger) {
      var p = el('plan').value, paid = L.isPaid(p);
      f.querySelector('[data-w=billing]').style.display = paid ? '' : 'none'; if (!paid) el('billing').value = '';
      f.querySelector('[data-w=regs]').style.display = L.hasRegs(p) ? '' : 'none';
      if (!L.hasRegs(p) && trigger === 'plan') { el('regs').value = ''; f.querySelector('[data-rv]').textContent = '0'; }
      if (!custom || trigger === 'plan') {
        var c = L.calcPrice(p, el('billing').value, el('regs').value);
        if (c) { el('price').value = c[0]; el('mvr').value = c[1]; custom = false; } else if (trigger === 'plan' && !paid) { el('price').value = ''; el('mvr').value = ''; }
      }
    }
    f.addEventListener('change', function (e) { var n = e.target.name; if (n === 'plan' || n === 'billing') sync(n); });
    f.addEventListener('input', function (e) { if (e.target.name === 'price' || e.target.name === 'mvr') custom = true; });
    f.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-r]'); if (!b) return;
      var v = Math.max(0, (parseInt(el('regs').value, 10) || 0) + (+b.getAttribute('data-r'))); el('regs').value = v ? String(v) : ''; f.querySelector('[data-rv]').textContent = String(v); custom = false; sync('regs');
    });
    sync('init');
    return { reset: function () { custom = false; sync('plan'); } };
  }
  function readForm(f) { var r = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name) r[x.name] = String(x.value || '').trim(); }); if (!L.isPaid(r.plan)) r.billing = ''; if (!L.hasRegs(r.plan)) r.regs = ''; return r; }

  // ---------- list ----------
  function tile(l, n, c, k) { return '<div class="ld-tile' + (c ? ' ' + c : '') + '"' + (k ? ' data-a="tilepop" data-k="' + k + '" style="cursor:pointer"' : '') + '><div class="ld-n">' + n + '</div><div class="ld-l">' + esc(l) + '</div></div>'; }
  function breakdown(rows, title, keyFn) {
    var m = {}; rows.forEach(function (e) { var k = keyFn(e) || '(none)'; m[k] = (m[k] || 0) + 1; });
    var ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }); if (!ks.length) return '';
    return '<div class="ld-bd"><div class="ld-bt">' + esc(title) + '</div>' + ks.map(function (k) { return '<div class="ld-br" data-a="bdpop" data-t="' + esc(title) + '" data-k="' + esc(k) + '" style="cursor:pointer"><span>' + esc(k) + '</span><b>' + m[k] + '</b></div>'; }).join('') + '</div>';
  }
  function card(e) {
    var info = [planTxt(e), e.regs ? '+' + esc(e.regs) + ' registers' : '', priceTxt(e)].filter(Boolean).map(esc).join(' · ');
    return '<div class="ld-card" data-id="' + esc(e.id) + '"><div class="ld-top"><div><b class="ld-deal">' + esc(e.deal || '(no deal name)') + '</b><div class="ld-sub">' + lnkA(e.number) + '</div></div><div class="ld-date">' + esc(fmtDay(e.day)) + (e.hk ? ' · ' + esc(e.hk) : '') + (e.src === 'manual' ? '<span class="ld-tag">added here</span>' : '') + '</div></div>' +
      (info ? '<div class="ld-info">' + info + '</div>' : '') + (e.reason ? '<div class="ld-reason">Reason: ' + esc(e.reason) + '</div>' : '') +
      (e.notes ? '<div class="ld-notes">' + esc(e.notes) + '</div>' : '') + (e.note2 ? '<div class="ld-notes ld-n2"><i>Note:</i> ' + esc(e.note2) + '</div>' : '') +
      '<div class="ld-act"><button type="button" data-a="edit" data-id="' + esc(e.id) + '">Edit</button>' +
      (e.src === 'manual' ? '<button type="button" data-a="del" data-id="' + esc(e.id) + '">Delete</button>' : '<button type="button" data-a="open" data-id="' + esc(e.id) + '" data-day="' + esc(e.day) + '">Open in Day End</button>') + '</div></div>';
  }
  function reasonList(cur) { var m = {}; cur.forEach(function (e) { if (e.reason) m[e.reason] = 1; }); return Object.keys(m).sort(); }
  function popRows(rows, title, sub) {
    window.hubKit.listPopup({ title: title, sub: sub, empty: 'Nothing here.', rows: rows.map(function (e) { return { main: e.deal || '(no deal name)', sub: [planTxt(e), e.reason].filter(Boolean).join(' · '), note: e.notes, side: priceTxt(e), chip: fmtDay(e.day) }; }), foot: 'Total value: $' + money(rows.reduce(function (s, e) { return s + lostVal(e); }, 0)) });
  }
  function curSet() { var all = entries(), S = stats(all); return { all: all, S: S, cur: (V.sub === 'churn' ? S.churn : S.lost) }; }
  function render() {
    var v = $('ldMain'); if (!v) return;
    var C = curSet(), S = C.S, cur = C.cur, rows = cur.filter(matchQ).filter(function (e) { return (!V.fp || (e.plan || '') === V.fp) && (!V.fb || (e.billing || '') === V.fb) && (!V.fr || (e.reason || '') === V.fr); }).sort(function (a, b) { return b.ts - a.ts; });
    var totVal = cur.reduce(function (s, e) { return s + lostVal(e); }, 0), totMvr = cur.reduce(function (s, e) { return s + num(e.mvr); }, 0);
    var winRate = S.wonN + S.lost.length ? Math.round(100 * S.wonN / (S.wonN + S.lost.length)) : null, keepQ = $('ldQ') && document.activeElement === $('ldQ');
    v.innerHTML = '<div class="ld-wrap"><div class="ld-head"><h1>Lost Deals</h1><div class="ld-sub2">From Day End tasks marked Closed Lost All, and Churn</div></div>' +
      '<div class="ld-tabs"><button type="button" class="' + (V.sub === 'lost' ? 'on' : '') + '" data-a="sub" data-v="lost">Lost deals <span>' + S.lost.length + '</span></button><button type="button" class="' + (V.sub === 'churn' ? 'on' : '') + '" data-a="sub" data-v="churn">Churn <span>' + S.churn.length + '</span></button></div>' +
      '<div class="ld-bar"><div class="ld-seg">' + ['day', 'month', 'year', 'all'].map(function (p) { return '<button type="button" class="' + (V.per === p ? 'on' : '') + '" data-a="per" data-v="' + p + '">' + { day: 'Day', month: 'Month', year: 'Year', all: 'All time' }[p] + '</button>'; }).join('') + '</div>' + (V.per !== 'all' ? '<input type="date" id="ldDay" value="' + esc(V.day || today()) + '">' : '') +
      '<input type="search" id="ldQ" placeholder="Search deal, note, reason, plan" value="' + esc(V.q) + '" autocomplete="off"><div class="ld-fsel"><select id="ldFp"><option value="">Any plan</option>' + L.PLANS.map(function (x) { return '<option' + (V.fp === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>' + (window.hubXF ? window.hubXF.ui('ld', ['act', 'created', 'wa', 'price', 'note']) : '') + '<select id="ldFb"><option value="">Any billing</option>' + L.CYCLES.map(function (x) { return '<option' + (V.fb === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select><select id="ldFr"><option value="">Any reason</option>' + reasonList(cur).map(function (x) { return '<option' + (V.fr === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="ld-tiles">' + tile(V.sub === 'churn' ? 'Churned' : 'Lost', cur.length, 'bad', 'all') + tile('Value lost (USD)', '$' + money(totVal), '', 'val') + (totMvr ? tile('Value lost (MVR)', money(totMvr)) : '') + (V.sub === 'lost' ? tile('Won in period', S.wonN, 'good') + tile('Win rate', winRate == null ? '–' : winRate + '%') : '') + '</div>' +
      '<div class="ld-bds">' + breakdown(cur, 'By reason', function (e) { return e.reason; }) + breakdown(cur, 'By plan', function (e) { return e.plan; }) + breakdown(cur.filter(function (e) { return e.billing; }), 'By billing', function (e) { return e.billing; }) + '</div>' +
      '<div class="ld-tools"><button type="button" class="ld-p" data-a="add">+ Add ' + (V.sub === 'churn' ? 'churned customer' : 'lost deal') + '</button><div class="ld-more">' +
      '<select id="ldXs" title="What Export Excel, Download Report and Copy use"><option value="view"' + (V.xs === 'view' ? ' selected' : '') + '>Export: shown</option><option value="lost"' + (V.xs === 'lost' ? ' selected' : '') + '>Export: all lost deals</option><option value="churn"' + (V.xs === 'churn' ? ' selected' : '') + '>Export: all churn</option><option value="all"' + (V.xs === 'all' ? ' selected' : '') + '>Export: everything</option></select>' +
      '<button type="button" data-a="xlsx">Export Excel</button><button type="button" data-a="html">Download Report</button><button type="button" data-a="copy">Copy</button><button type="button" data-a="impf" title="Import an Excel export, a Download Report .html, or a .txt/.csv file">Import file</button><button type="button" data-a="impp">Paste report</button><button type="button" data-a="reasons">Edit reasons</button></div></div>' +
      '<div class="ld-list">' + (rows.length ? rows.map(card).join('') : '<div class="ld-empty">Nothing here for ' + esc(perLabel()) + '. Mark a Day End task as ' + (V.sub === 'churn' ? 'Churn' : 'Closed Lost All') + ', or add one with the buttons above.</div>') + '</div></div>';
    if (keepQ) { var q = $('ldQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    updateBadge();
  }

  // ---------- export / import / report ----------
  function exportSet() {
    var C = curSet(), all = C.all.list.filter(function (e) { return e.kind === 'lost' || e.kind === 'churn'; }), x = V.xs;
    var L2 = x === 'lost' ? all.filter(function (e) { return e.kind === 'lost'; }) : x === 'churn' ? all.filter(function (e) { return e.kind === 'churn'; }) : x === 'all' ? all : C.cur.filter(matchQ);
    return { list: L2.sort(function (a, b) { return a.ts - b.ts; }), tag: x === 'view' ? (V.sub === 'churn' ? 'churn-' : '') : x + '-' };
  }
  var XW = [12, 7, 10, 18, 26, 26, 14, 12, 10, 12, 12, 24, 12, 50, 30];
  function xrows(list) {
    var rows = [['Date', 'Time', 'Type', 'HubSpot link', 'Deal', 'Plan', 'Billing', 'Registers', 'Price (USD)', 'Price (MVR)', 'Reason', 'Value lost', 'Notes', 'Note']];
    list.forEach(function (e) { rows.push([e.day, e.hk, e.kind === 'churn' ? 'Churn' : 'Closed Lost All', e.number, e.deal, e.plan, e.billing, e.regs ? +e.regs : '', e.price !== '' && !isNaN(+e.price) ? +e.price : e.price, e.mvr !== '' && !isNaN(+e.mvr) ? +e.mvr : e.mvr, e.reason, e.value !== '' && !isNaN(+e.value) ? +e.value : e.value, e.notes, e.note2]); });
    return rows;
  }
  function report() {
    var X = exportSet(), list = X.list, onlyChurn = V.xs === 'churn' || (V.xs === 'view' && V.sub === 'churn');
    var out = [(onlyChurn ? 'Churn Report' : 'Lost Deals Report') + ' — ' + (V.xs === 'view' ? perLabel() : 'All time'), 'Total: ' + list.length + (list.some(lostVal) ? ' | Value lost: $' + money(list.reduce(function (s, e) { return s + lostVal(e); }, 0)) : ''), ''];
    list.forEach(function (e) {
      out.push([e.number || '-', e.deal, planTxt(e), e.regs ? '+' + e.regs : '', priceTxt(e), e.reason, e.day].join(' | ') + (e.kind === 'churn' && !onlyChurn ? ' | churn' : ''));
      if (e.notes) e.notes.split('\n').forEach(function (l) { if (l.trim()) out.push('   ' + l.trim()); });
      if (e.note2) out.push('   Note: ' + e.note2.replace(/\s*\n\s*/g, ' / '));
    });
    return out.join('\n');
  }
  function dayFrom(v) {
    if (typeof v === 'number' && v > 20000 && v < 80000) { var d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 10); }
    var s = String(v || '').trim(), m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0];
    m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (m) return m[3] + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
    return '';
  }
  function addImported(items) {
    if (!items.length) return toast('No lost deals found in that file');
    var D = load(), have = {}; entries().list.forEach(function (e) { have[sig(e)] = 1; });
    var made = 0, dup = 0, noDay = 0;
    items.forEach(function (it) {
      if (!it.day) { it.day = V.day || today(); noDay++; }
      if (have[sig(it)]) { dup++; return; } have[sig(it)] = 1;
      D.manual.push({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: it.kind, day: it.day, number: lnk(it.number), deal: cleanDeal(it.deal), email: '', plan: it.plan, billing: it.billing, regs: it.regs, price: it.price, mvr: it.mvr, reason: it.reason, value: it.value || '', notes: it.notes || '' }); made++;
      if (it.reason && D.reasons.indexOf(it.reason) < 0) D.reasons.push(it.reason);
    });
    save(D); render(); toast('Imported ' + made + (made === 1 ? ' entry' : ' entries') + (dup ? ', skipped ' + dup + ' already here' : '') + (noDay ? '. ' + noDay + ' had no date, so added to ' + fmtDay(V.day || today()) : ''));
  }
  function fromRows(rows) {
    return L.table(rows).map(function (r) {
      var type = String(r.type || r.stage || '').toLowerCase();
      var plan = L.normPlan(r.plan), bil = L.normCycle(r.billing), p = r.priceusd !== undefined ? r.priceusd : r.price;
      return { day: dayFrom(r.date || r.day), kind: /churn/.test(type) ? 'churn' : 'lost', number: lnk(r.number), deal: String(r.deal || r.dealname || r.company || '').trim(), email: String('' || '').trim(), plan: plan, billing: L.isPaid(plan) ? bil : '', regs: L.hasRegs(plan) && num(r.registers || r.regs) ? String(num(r.registers || r.regs)) : '', price: p === '' || p == null ? '' : String(p), mvr: r.pricemvr == null || r.pricemvr === '' ? (r.mvr == null ? '' : String(r.mvr)) : String(r.pricemvr), reason: String(r.reason || '').trim(), value: r.valuelost == null ? '' : String(r.valuelost), notes: [r.notes, r.note].filter(Boolean).join('\n').trim() };
    }).filter(function (x) { return x.number || x.deal; });
  }
  function fromText(text) {
    var lines = String(text).replace(/\r/g, '').split('\n'), items = [], kind = 'lost', cur = null, saw = false;
    lines.forEach(function (ln) {
      if (/^(Lost Deals|Churn) Report\s+—/.test(ln)) { saw = true; kind = /^Churn/.test(ln) ? 'churn' : 'lost'; return; }
      var f = ln.split(' | ');
      if (!/^\s/.test(ln) && f.length >= 7 && /^\d{4}-\d{2}-\d{2}$/.test(f[6].trim())) {
        var pm = f[2].match(/^(\w+)(?:\s*\(([^)]*)\))?/), pr = f[4].match(/\$([\d.,]+)/), mv = f[4].match(/([\d.,]+)\s*MVR/);
        var plan = pm ? L.normPlan(pm[1]) : '';
        cur = { day: f[6].trim(), kind: f[7] && /churn/.test(f[7]) ? 'churn' : kind, number: f[0].trim() === '-' ? '' : f[0].trim(), deal: f[1].trim(), plan: plan, billing: pm && pm[2] ? L.normCycle(pm[2]) : '', regs: f[3].replace(/\D/g, ''), price: pr ? pr[1].replace(/,/g, '') : '', mvr: mv ? mv[1].replace(/,/g, '') : '', reason: f[5].trim(), notes: '' };
        items.push(cur); return;
      }
      if (cur && /^\s{2,}\S/.test(ln)) { var t = ln.trim(); if (/^Note:/.test(t)) return; cur.notes += (cur.notes ? '\n' : '') + t; }
    });
    return { saw: saw, items: items };
  }
  function importText(t) { var r = fromText(t); if (!r.saw && !r.items.length) return toast('That does not look like a Lost Deals report from this page'); addImported(r.items); }

  // ---------- actions ----------
  function find(id) { return entries().list.filter(function (e) { return e.id === id; })[0]; }
  function modal(title, body, onSubmit, extraBtn) {
    var o = document.createElement('div'); o.className = 'ld-ov';
    o.innerHTML = '<form class="ld-modal"><h3>' + esc(title) + '</h3>' + body + '<div class="ld-mb"><button type="button" data-x="1">Cancel</button><button type="submit" class="ld-p">Save</button></div></form>';
    document.body.appendChild(o); var f = o.querySelector('form'); wireForm(f, true);
    o.addEventListener('mousedown', function (e) { o._d = e.target === o; }); o.addEventListener('click', function (e) { if ((e.target === o && o._d) || (e.target.getAttribute && e.target.getAttribute('data-x'))) o.remove(); });
    f.addEventListener('submit', function (e) { e.preventDefault(); if (onSubmit(readForm(f)) !== false) o.remove(); });
    return o;
  }
  function setMeta(id, patch) {
    var D = load(), m = D.manual.filter(function (x) { return x.id === id; })[0];
    if (m) Object.keys(patch).forEach(function (k) { m[k === 'note' ? 'notes' : k] = patch[k]; });
    else { D.meta[id] = Object.assign(D.meta[id] || {}, patch); Object.keys(D.meta[id]).forEach(function (k) { if (D.meta[id][k] === '') delete D.meta[id][k]; }); if (!Object.keys(D.meta[id]).length) delete D.meta[id]; }
    save(D); render();
  }
  function addEntry(r, kind) {
    if (!r.number && !r.deal) { toast('Add a deal name or the HubSpot link'); return false; }
    var D = load(); D.manual.push({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind: kind, day: r.day || today(), number: lnk(r.number), deal: cleanDeal(r.deal), email: '', plan: r.plan, billing: r.billing, regs: r.regs, price: r.price, mvr: r.mvr, reason: r.reason, notes: r.notes || r.note || '' }); save(D); render(); return true;
  }
  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT') return; var a = b.getAttribute('data-a'), id = b.getAttribute('data-id'), x;
    if (a === 'sub') { V.sub = b.getAttribute('data-v'); render(); }
    else if (a === 'per') { V.per = b.getAttribute('data-v'); render(); }
    else if (a === 'copy') L.copy(report(), 'Report copied');
    else if (a === 'html') { var X = exportSet(); L.download('lost-deals-report-' + X.tag + today() + '.html', L.reportHtml(V.sub === 'churn' && V.xs === 'view' ? 'Churn Report' : 'Lost Deals Report', V.xs === 'view' ? perLabel() : 'All time', report()), 'text/html;charset=utf-8'); toast('Report HTML downloaded'); }
    else if (a === 'xlsx') { var X2 = exportSet(); if (!X2.list.length) return toast('Nothing to export'); var bl = L.xlsx(xrows(X2.list), XW); if (bl) { L.download('lost-deals-' + X2.tag + today() + '.xlsx', bl); toast('Excel file downloaded · ' + X2.list.length + (X2.list.length === 1 ? ' entry' : ' entries')); } }
    else if (a === 'impf') L.pickFile(function (r) { if (r.kind === 'rows') addImported(fromRows(r.rows)); else importText(r.text); });
    else if (a === 'impp') L.ask('Paste report to import', 'Paste the text copied with Copy (Lost Deals Report — …)', importText);
    else if (a === 'edit') {
      x = find(id); if (!x) return;
      var man = x.src === 'manual';
      modal('Edit ' + (x.deal || 'entry'), (man ? formHtml(x, true) : '<div class="ld-ro"><b>' + esc(x.deal || '(no deal name)') + '</b><br>' + lnkA(x.number) + ' ' + esc(fmtDay(x.day)) + '</div>' + formHtml(x, false)), function (r) {
        if (man) { var D = load(), m = D.manual.filter(function (z) { return z.id === id; })[0]; if (m) { ['day', 'number', 'deal', 'email', 'plan', 'billing', 'regs', 'price', 'mvr', 'reason', 'notes'].forEach(function (k) { m[k] = r[k] == null ? '' : r[k]; }); save(D); render(); } }
        else setMeta(id, { plan: r.plan, billing: r.billing, regs: r.regs, price: r.price, mvr: r.mvr, reason: r.reason, note: r.note });
      });
    }
    else if (a === 'del') { if (confirm('Delete this entry?')) { var D2 = load(); try { if (window.hubTools) window.hubTools.trash('lost', D2.manual.filter(function (m) { return m.id === id; })[0], 'Lost Deals'); } catch (e) {} D2.manual = D2.manual.filter(function (m) { return m.id !== id; }); save(D2); render(); } }
    else if (a === 'open') { window.hubShow('day'); setTimeout(function () { try { var pk = $('fDay').contentDocument.getElementById('dayPick'); if (pk) { pk.value = b.getAttribute('data-day'); pk.dispatchEvent(new Event('change', { bubbles: true })); } } catch (er) {} }, 700); }
    else if (a === 'add') modal('Add ' + (V.sub === 'churn' ? 'churned customer' : 'lost deal'), formHtml({}, true), function (r) { return addEntry(r, V.sub === 'churn' ? 'churn' : 'lost'); });
    else if (a === 'reasons') { var D3 = load(); L.ask('Reason list (one per line)', '', function (t) { var Ls = t.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); if (!Ls.length) Ls = DEF_REASONS.slice(); D3.reasons = Ls.filter(function (s, i) { return Ls.indexOf(s) === i; }); save(D3); render(); }, 'Save'); setTimeout(function () { var ta = document.querySelector('.ld-ov textarea'); if (ta) ta.value = D3.reasons.join('\n'); }, 40); }
  }
  // ---------- Quick Add panel ----------
  function buildQuick() {
    var qa = $('ldQa'); if (!qa) return;
    qa.innerHTML = '<button type="button" id="ldQaTab" class="ld-qatab" aria-label="Quick Add"><span>⚡ Quick Add</span></button><div id="ldQaPanel" class="ld-qapanel"><div class="ld-qah"><b>Quick Add</b><span id="ldQaKind"></span><button type="button" data-q="close" aria-label="Close">✕</button></div><form id="ldQaForm">' + formHtml({ day: today() }, true) + '<button type="submit" class="ld-p ld-go" id="ldQaGo"></button></form></div>';
    var f = $('ldQaForm'), w = wireForm(f, false), open = false; try { open = localStorage.getItem(QA_KEY) === '1'; } catch (e) {}
    function paint() { qa.classList.toggle('open', open); $('ldQaKind').textContent = V.sub === 'churn' ? 'Churn' : 'Lost deal'; $('ldQaGo').textContent = '+ Add ' + (V.sub === 'churn' ? 'churned customer' : 'lost deal'); try { localStorage.setItem(QA_KEY, open ? '1' : '0'); } catch (e) {} }
    qa.addEventListener('click', function (e) { if (e.target.closest('#ldQaTab')) { open = !open; paint(); } else if (e.target.closest('[data-q=close]')) { open = false; paint(); } });
    f.addEventListener('submit', function (e) { e.preventDefault(); var r = readForm(f); if (addEntry(r, V.sub === 'churn' ? 'churn' : 'lost') !== false) { var day = r.day; f.reset(); f.elements.day.value = day; f.querySelector('[data-rv]').textContent = '0'; f.elements.regs.value = ''; w.reset(); f.elements.price.value = ''; f.elements.mvr.value = ''; toast('Added'); } });
    window.__ldQaPaint = paint; paint();
  }
  function onChange(e) {
    var t = e.target; if (t.id === 'ldDay') { V.day = t.value; render(); } else if (t.id === 'ldXs') { V.xs = t.value; }
  }
  var CSS = '#lostView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 80px;font-family:inherit;-webkit-overflow-scrolling:touch}#lostView *{box-sizing:border-box}' +
    '.ld-wrap{max-width:1000px;margin:0 auto}.ld-head h1{margin:0;font-size:1.5rem;letter-spacing:-.01em}.ld-sub2{opacity:.65;font-size:.8rem;margin:2px 0 14px}' +
    '.ld-tabs,.ld-seg{display:inline-flex;gap:4px;background:var(--bar);border:1px solid var(--border);border-radius:999px;padding:3px}.ld-tabs button,.ld-seg button{font:600 .8rem inherit;font-family:inherit;border:0;background:transparent;color:var(--text2);padding:8px 14px;border-radius:999px;cursor:pointer}.ld-tabs button.on,.ld-seg button.on{background:var(--accent);color:var(--on-t,#fff)}.ld-tabs span{opacity:.8;margin-left:4px}' +
    '.ld-bar{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;align-items:center}.ld-bar input{font:inherit;font-size:.82rem;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:9px 14px}.ld-bar input[type=search]{flex:1;min-width:180px}' +
    '.ld-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:6px 0 12px}.ld-tile{background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:12px 14px}.ld-n{font-size:1.4rem;font-weight:700}.ld-l{font-size:.72rem;opacity:.65;margin-top:2px}.ld-tile.bad .ld-n{color:#ef5b5b}.ld-tile.good .ld-n{color:#3ecf8e}' +
    '.ld-bds{display:flex;flex-wrap:wrap;gap:10px}.ld-bd{flex:1;min-width:200px;background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:10px 14px}.ld-bt{font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;opacity:.65;margin-bottom:6px}.ld-br{display:flex;justify-content:space-between;font-size:.82rem;padding:3px 0}' +
    '.ld-tools{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.ld-tools button,.ld-tools select,.ld-act button,.ld-modal button,.ld-qapanel button{font:600 .78rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px 13px;cursor:pointer;min-height:38px}.ld-tools button:hover,.ld-act button:hover{border-color:var(--accent)}button.ld-p{background:var(--accent)!important;border-color:var(--accent)!important;color:var(--on-t,#fff)!important}' +
    '.ld-card{background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:14px 16px;margin-bottom:10px}.ld-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.ld-deal{font-size:1rem}.ld-sub{font-size:.78rem;opacity:.65;margin-top:2px}.ld-date{font-size:.75rem;opacity:.7}.ld-tag{margin-left:8px;font-size:.65rem;border:1px solid var(--border);border-radius:99px;padding:1px 7px}' +
    '.ld-info{font-size:.78rem;margin-top:8px;opacity:.9}.ld-reason{font-size:.78rem;margin-top:6px;color:#f5b942}.ld-notes{font-size:.82rem;margin-top:8px;white-space:pre-wrap;line-height:1.45;opacity:.9;border-left:2px solid var(--accent);padding-left:10px}.ld-n2 i{opacity:.7}.ld-act{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.ld-empty{opacity:.65;padding:30px 10px;text-align:center;font-size:.85rem}.ld-ro{font-size:.85rem;opacity:.85}' +
    '.ld-ov{position:fixed;inset:0;z-index:2147480000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px}.ld-modal{width:100%;max-width:440px;max-height:92vh;overflow:auto;background:var(--bar);color:var(--text);border:1px solid var(--accent);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:10px;font-family:inherit}.ld-modal h3{margin:0}' +
    '.ld-modal label,.ld-qapanel label{display:flex;flex-direction:column;gap:4px;font-size:.75rem;flex:1;min-width:120px}.ld-modal input,.ld-modal textarea,.ld-modal select,.ld-qapanel input,.ld-qapanel textarea,.ld-qapanel select{font:inherit;font-size:16px;background:transparent;color:var(--text);border:1px solid var(--border);border-radius:9px;padding:9px 10px;width:100%}.ld-row{display:flex;gap:10px;flex-wrap:wrap}.ld-mb{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}' +
    '.ld-regs{display:flex;align-items:center;gap:10px;font-size:.78rem}.ld-regs span{flex:1}.ld-regs button{padding:6px 12px!important;min-height:34px!important}.ld-regs b{min-width:20px;text-align:center}' +
    '.ld-qa{position:fixed;z-index:2147470000;right:0;top:0;bottom:0;pointer-events:none}.ld-qa>*{pointer-events:auto}.ld-qatab{position:absolute;right:0;top:38%;background:var(--accent);color:var(--on-t,#fff);border:0;border-radius:12px 0 0 12px;padding:14px 8px;cursor:pointer;writing-mode:vertical-rl;font:700 .8rem inherit;font-family:inherit;box-shadow:0 8px 24px rgba(0,0,0,.35)}.ld-qa.open .ld-qatab{display:none}' +
    '.ld-qapanel{position:absolute;right:0;top:0;bottom:0;width:340px;max-width:100vw;background:var(--bar);border-left:1px solid var(--accent);padding:16px;overflow:auto;transform:translateX(105%);transition:transform .3s cubic-bezier(.22,1,.36,1);display:flex;flex-direction:column;gap:10px;box-shadow:-12px 0 40px rgba(0,0,0,.4)}.ld-qa.open .ld-qapanel{transform:none}.ld-qah{display:flex;align-items:center;gap:8px}.ld-qah span{opacity:.6;font-size:.75rem}.ld-qah button{margin-left:auto}#ldQaForm{display:flex;flex-direction:column;gap:10px}.ld-go{width:100%;padding:12px!important}' +
    '#lostView:not(.on) ~ #ldQaHost{display:none}@media(max-width:640px){#lostView{padding:12px 12px 90px}.ld-qapanel{top:auto;height:86vh;width:100%;border-left:0;border-top:1px solid var(--accent);border-radius:18px 18px 0 0;transform:translateY(105%)}.ld-qa.open .ld-qapanel{transform:none}.ld-qatab{writing-mode:horizontal-tb;top:auto;bottom:18px;right:14px;border-radius:99px;padding:12px 18px}}';
  function init() {
    var v = $('lostView'); if (!v) return;
    if (!$('ldStyle')) { var s = document.createElement('style'); s.id = 'ldStyle'; s.textContent = CSS; document.head.appendChild(s); }
    v.innerHTML = '<div id="ldMain"></div>';
    var qa = document.createElement('div'); qa.id = 'ldQa'; qa.className = 'ld-qa'; qa.style.display = 'none'; document.body.appendChild(qa); buildQuick();
    v.addEventListener('click', onClick); v.addEventListener('change', onChange);
    v.addEventListener('change', function (e) { var id = e.target.id; if (id === 'ldFp') V.fp = e.target.value; else if (id === 'ldFb') V.fb = e.target.value; else if (id === 'ldFr') V.fr = e.target.value; else return; render(); });
    v.addEventListener('click', function (e) {
      var t = e.target.closest('[data-a=tilepop],[data-a=bdpop]'); if (!t) return; var cur = curSet().cur, per = perLabel();
      if (t.getAttribute('data-a') === 'tilepop') { var all = t.getAttribute('data-k') === 'val' ? cur.slice().sort(function (a, b) { return lostVal(b) - lostVal(a); }) : cur.slice().sort(function (a, b) { return b.ts - a.ts; }); popRows(all, (V.sub === 'churn' ? 'Churned' : 'Lost deals'), per); return; }
      var ty = t.getAttribute('data-t'), k = t.getAttribute('data-k'); var f = ty === 'By reason' ? function (e2) { return (e2.reason || '(none)') === k; } : ty === 'By plan' ? function (e2) { return (e2.plan || '(none)') === k; } : function (e2) { return (e2.billing || '(none)') === k; };
      popRows(cur.filter(f).sort(function (a, b) { return b.ts - a.ts; }), ty + ' · ' + k, per);
    });
    v.addEventListener('input', function (e) { if (e.target.id === 'ldQ') { V.q = e.target.value; render(); } });
    var prev = window.hubShow;
    window.hubShow = function (w) {
      if (w === 'lost') {
        try { syncNow(current); } catch (e) {}
        ['fDay', 'fDeals', 'crmView', 'tasksView'].forEach(function (i) { var n = $(i); if (n) n.style.display = 'none'; });
        v.style.display = 'block'; current = 'lost'; qa.style.display = '';
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'lost'); });
        render(); if (window.__ldQaPaint) window.__ldQaPaint(); return;
      }
      v.style.display = 'none'; qa.style.display = 'none';
      return prev.apply(this, arguments);
    };
    updateBadge(); setInterval(function () { if (current !== 'lost') updateBadge(); }, 4000);
    if (window.hubXF) window.hubXF.bind('lostView', 'ld', render);
    window.hubLost = { render: render, entries: entries, fromText: fromText, fromRows: fromRows, report: report };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
