// ===== Won Deals: revenue, due dates, activation date, renewals (additive) =====
(function () {
  var KEY = 'billing_v1';
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function months(b) { return b === 'Annual' ? 12 : b === 'Biannual' ? 6 : b === 'Monthly' ? 1 : 0; }
  function addM(k, n) { var x = new Date(k + 'T00:00:00'); var day = x.getDate(); x.setMonth(x.getMonth() + n); if (x.getDate() !== day) x.setDate(0); return keyOf(x); }
  function today() { return keyOf(new Date()); }
  function diff(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
  function info(d, B) {
    var m = months(d.billing), b = (B || load())[d.id] || {};
    var paid = (d.plan === 'Starter' || d.plan === 'Professional') && m;
    var usd = parsePrice(d.price), mv = parsePrice(d.mvr);
    var out = { b: b, paid: !!paid, m: m, act: b.act || '', start: b.act || dayOf(d), mrr: 0, mrrMvr: 0, due: '' };
    if (paid) { out.mrr = isNaN(usd) ? 0 : usd / m; out.mrrMvr = isNaN(mv) ? 0 : mv / m; out.due = b.ren || addM(out.start, m); }
    return out;
  }
  function sumMonth(list, key) { var u = 0, v = 0; list.forEach(function (d) { if (dayOf(d).slice(0, 7) === key) { var a = parsePrice(d.price), c = parsePrice(d.mvr); if (!isNaN(a)) u += a; if (!isNaN(c)) v += c; } }); return [u, v]; }
  function money(u, v) { return '$' + fmtNum(u) + (v ? ' (' + fmtNum(v) + ' MVR)' : ''); }
  function chip(inf) {
    if (!inf.due) return null; var t = today(), n = diff(t, inf.due);
    return n < 0 ? { t: 'Overdue ' + (-n) + 'd', k: 'od' } : n <= 30 ? { t: 'Due in ' + n + 'd', k: 'soon' } : { t: 'Due ' + inf.due, k: 'later' };
  }
  function style() {
    if (document.getElementById('bl-style')) return; var s = document.createElement('style'); s.id = 'bl-style';
    s.textContent = '.bl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.bl-t{border:1px solid var(--border,rgba(128,128,128,.3));border-radius:12px;padding:10px 12px;cursor:pointer;background:transparent;color:inherit;text-align:left;font:inherit}.bl-t b{display:block;font-size:18px}.bl-t span{font-size:12px;opacity:.7}.bl-bars{display:flex;align-items:flex-end;gap:6px;height:90px;margin-top:12px}.bl-bar{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:10px;opacity:.95;cursor:pointer}.bl-bar i{display:block;width:100%;background:var(--accent,#c0392b);border-radius:4px 4px 0 0;min-height:2px}.bl-chip{display:inline-block;padding:1px 8px;border-radius:99px;font-size:11px;font-weight:600;margin-left:6px;border:1px solid var(--accent);color:var(--accent)}.bl-chip.od{background:linear-gradient(135deg,var(--accent),var(--accent2,var(--accent)));color:var(--on-t,#fff)}.bl-chip.later{border-color:var(--border,rgba(128,128,128,.4));color:inherit;opacity:.75}.bl-act{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}.bl-act input{font:inherit;padding:4px 6px;border-radius:8px;border:1px solid var(--border,rgba(128,128,128,.4));background:transparent;color:inherit}';
    document.head.appendChild(s);
  }
  function pop(title, sub, rows) { var K = parent.hubKit; if (K && K.listPopup) K.listPopup({ title: title, sub: sub, rows: rows, empty: 'Nothing here.' }); }
  function allRows() { var B = load(); return deals.map(function (d) { return { d: d, i: info(d, B) }; }); }
  function panel() {
    style();
    var host = $('statGrid') && $('statsCard'); if (!host) return;
    var box = document.getElementById('blPanel');
    if (!box) { box = document.createElement('div'); box.id = 'blPanel'; box.className = 'deals-card'; host.parentNode.insertBefore(box, host); }
    var all = allRows(), t = today(), mk = t.slice(0, 7);
    var tm = sumMonth(deals, mk), mrr = 0, mrrV = 0, due30 = [], over = [];
    all.forEach(function (x) { if (!x.i.paid) return; mrr += x.i.mrr; mrrV += x.i.mrrMvr; var n = diff(t, x.i.due); if (n < 0) over.push(x); else if (n <= 30) due30.push(x); });
    var bars = [], i, max = 1;
    for (i = 11; i >= 0; i--) { var dt = new Date(); dt.setDate(1); dt.setMonth(dt.getMonth() - i); var k = keyOf(dt).slice(0, 7), s = sumMonth(deals, k); bars.push({ k: k, u: s[0], v: s[1], lbl: dt.toLocaleString('en', { month: 'short' }) }); if (s[0] > max) max = s[0]; }
    box.innerHTML = '<div class="card-head"><div><div class="section-title">Revenue &amp; Renewals</div><div class="section-sub">Press a box to see the deals</div></div></div><div class="card-body"><div class="bl-grid">' +
      '<button class="bl-t" data-k="month"><b>' + money(tm[0], tm[1]) + '</b><span>Won this month</span></button>' +
      '<button class="bl-t" data-k="mrr"><b>' + money(r2(mrr), r2(mrrV)) + '</b><span>Monthly revenue (MRR)</span></button>' +
      '<button class="bl-t" data-k="arr"><b>' + money(r2(mrr * 12), r2(mrrV * 12)) + '</b><span>Yearly (ARR)</span></button>' +
      '<button class="bl-t" data-k="due"><b>' + due30.length + '</b><span>Due in 30 days</span></button>' +
      '<button class="bl-t" data-k="over"><b>' + over.length + '</b><span>Overdue</span></button></div>' +
      '<div class="bl-bars">' + bars.map(function (b) { return '<div class="bl-bar" data-m="' + b.k + '" title="' + b.k + ': $' + fmtNum(b.u) + '"><i style="height:' + Math.round(70 * b.u / max) + 'px"></i>' + b.lbl + '</div>'; }).join('') + '</div></div>';
    function rowsOf(list) { return list.map(function (x) { var c = chip(x.i); return { main: x.d.deal, sub: planLabel(x.d) + (x.d.number ? ' · ' + x.d.number : ''), side: priceText(x.d), note: x.i.due ? 'Due ' + x.i.due : '', chip: c ? c.t : '' }; }); }
    box.onclick = function (e) {
      var t0 = e.target.closest('[data-k]'), m = e.target.closest('[data-m]');
      if (m) { var mm = m.getAttribute('data-m'); pop('Won in ' + mm, '', rowsOf(all.filter(function (x) { return dayOf(x.d).slice(0, 7) === mm; }))); return; }
      if (!t0) return; var k = t0.getAttribute('data-k');
      if (k === 'month') pop('Won this month', mk, rowsOf(all.filter(function (x) { return dayOf(x.d).slice(0, 7) === mk; })));
      else if (k === 'mrr' || k === 'arr') pop(k === 'mrr' ? 'Monthly revenue' : 'Yearly revenue', 'Active paid plans', rowsOf(all.filter(function (x) { return x.i.paid; })));
      else if (k === 'due') pop('Due in 30 days', '', rowsOf(due30)); else pop('Overdue renewals', '', rowsOf(over));
    };
  }
  function decorate() {
    var list = dayList(), rows = document.querySelectorAll('#entries .entry'), B = load();
    list.forEach(function (d, i) {
      var row = rows[i]; if (!row || row.querySelector('.bl-act')) return; var inf = info(d, B), main = row.querySelector('.entry-main'); if (!main) return;
      row.dataset.id = d.id;
      if (inf.paid) { var l = document.createElement('div'); l.className = 'entry-line'; var c = chip(inf), bb = document.createElement('b'); bb.textContent = 'Revenue'; l.append(bb, document.createTextNode('$' + fmtNum(r2(inf.mrr)) + (inf.mrrMvr ? ' (' + fmtNum(r2(inf.mrrMvr)) + ' MVR)' : '') + ' / month · due ' + inf.due)); if (c) { var sp = document.createElement('span'); sp.className = 'bl-chip'; sp.className = 'bl-chip ' + c.k; sp.textContent = c.t; l.append(sp); } main.append(l); }
      var a = document.createElement('div'); a.className = 'bl-act';
      var lab = document.createElement('label'); lab.textContent = 'Activation date '; var inp = document.createElement('input'); inp.type = 'date'; inp.value = inf.act; lab.append(inp); a.append(lab);
      inp.addEventListener('change', function () { var o = load(); o[d.id] = o[d.id] || {}; o[d.id].act = inp.value; delete o[d.id].ren; if (!inp.value) delete o[d.id].act; save(o); render(); });
      if (inf.paid) { var mr = document.createElement('button'); mr.className = 'icon-btn'; mr.textContent = 'Mark renewed'; mr.addEventListener('click', function () { var o = load(); o[d.id] = o[d.id] || {}; o[d.id].ren = addM(inf.due, inf.m); o[d.id].renewedOn = today(); save(o); render(); }); a.append(mr);
        var dd = document.createElement('input'); dd.type = 'date'; dd.title = 'Set due date'; dd.value = inf.due; dd.addEventListener('change', function () { var o = load(); o[d.id] = o[d.id] || {}; o[d.id].ren = dd.value; save(o); render(); }); var l2 = document.createElement('label'); l2.textContent = 'Due '; l2.append(dd); a.append(l2); }
      main.append(a);
    });
  }
  var r0 = window.render;
  window.render = function () { var r = r0.apply(this, arguments); try { decorate(); panel(); } catch (e) { if (window.console) console.warn('billing', e); } return r; };
  var t0 = window.reportText;
  window.reportText = function (list) {
    var s = t0.apply(this, arguments), B = load(), extra = [];
    (list || []).forEach(function (d) { var i = info(d, B); if (i.paid) extra.push(d.deal + ': ' + (i.act ? 'activated ' + i.act + ', ' : '') + 'due ' + i.due); });
    return extra.length ? s + '\n\nRenewals\n' + extra.join('\n') : s;
  };
  window.__billing = { load: load, info: info };
  if (typeof loaded !== 'undefined' && loaded) window.render();
})();
