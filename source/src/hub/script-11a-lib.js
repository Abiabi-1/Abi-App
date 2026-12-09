// ===== Shared helpers for the newer sections (Lost Deals, Tickets, Deals) =====
// Same price table, Excel file reader/writer, report download and clipboard helpers the Won Deals tracker uses.
(function () {
  'use strict';
  var PLANS = ['Free', 'Starter', 'Professional'], CYCLES = ['Monthly', 'Biannual', 'Annual'];
  var PRICE_TABLE = { Starter: { Monthly: [39, 600], Biannual: [175, 2700], Annual: [350, 5400] }, Professional: { Monthly: [59, 909.78], Biannual: [292, 4500], Annual: [584, 9000] } };
  var REG_PRICE = [20, 300];
  function r2(n) { return Math.round(n * 100) / 100; }
  function isPaid(p) { return p === 'Starter' || p === 'Professional'; }
  function hasRegs(p) { return p === 'Professional'; }
  function regMult(b) { return b === 'Annual' ? 12 : b === 'Biannual' ? 6 : 1; }
  function calcPrice(plan, billing, regs) {
    var t = PRICE_TABLE[plan], b = t && t[billing]; if (!b) return null;
    regs = hasRegs(plan) ? Math.max(0, parseInt(regs, 10) || 0) : 0;
    var k = regs * regMult(billing); return [r2(b[0] + k * REG_PRICE[0]), r2(b[1] + k * REG_PRICE[1])];
  }
  function normPlan(s) { var l = String(s || '').trim().toLowerCase(); if (!l) return ''; if (/^free/.test(l)) return 'Free'; if (/^starter/.test(l)) return 'Starter'; if (/^pro/.test(l)) return 'Professional'; return String(s).trim(); }
  function normCycle(s) { var l = String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); if (!l) return ''; if (/^(bi|semi|half)/.test(l) || /^(6|six)month/.test(l)) return 'Biannual'; if (/^month/.test(l)) return 'Monthly'; if (/^(annual|year|12|twelve)/.test(l)) return 'Annual'; return ''; }
  function num(x) { var n = parseFloat(String(x == null ? '' : x).replace(/,/g, '').replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function toast(m) { var t = document.createElement('div'); t.className = 'bk-toast show'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4200); }
  function W() { var f = document.getElementById('fDeals'); return f && f.contentWindow; }
  function download(name, data, mime) { var b = data instanceof Blob ? data : new Blob([data], { type: mime }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500); }
  function xlsx(rows, widths, sheetName) {
    var w = W(); if (!w || !w.buildXlsx) { toast('Excel export is not ready yet, try again in a moment'); return null; }
    return w.buildXlsx(rows, widths);
  }
  async function readXlsx(file) { var w = W(); if (!w || !w.readXlsx) throw new Error('Excel reader not ready'); return w.readXlsx(await file.arrayBuffer()); }
  function copy(text, msg) {
    var done = function () { toast(msg || 'Copied to clipboard'); }, fb = function () { var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); ok ? done() : toast('Copy failed'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
  }
  function reportHtml(title, sub, text) {
    var theme = document.documentElement.getAttribute('data-theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'), dark = theme !== 'light';
    var bg = dark ? '#000000' : '#eef1f8', fg = dark ? '#f6eceb' : '#1a2135', card = dark ? '#0a0304' : '#ffffff', muted = dark ? '#b9a2a4' : '#4a5470', accent = dark ? '#ef3340' : '#3b6fe0';
    return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + ' — ' + esc(sub) + '</title><style>body{margin:0;font-family:system-ui,sans-serif;background:' + bg + ';color:' + fg + ';padding:32px 18px} .sheet{max-width:760px;margin:0 auto;background:' + card + ';border-radius:16px;padding:28px} h1{color:' + accent + ';margin:0 0 6px} .sub{color:' + muted + ';font-size:.82rem;margin-bottom:22px} pre{font-family:ui-monospace,Menlo,monospace;white-space:pre-wrap;font-size:.82rem;line-height:1.7}</style></head><body><div class="sheet"><h1>' + esc(title) + '</h1><div class="sub">' + esc(sub) + '</div><pre>' + esc(text) + '</pre></div></body></html>';
  }
  // text out of a downloaded report .html (the report lives in its <pre>)
  function textOfReportHtml(html) { var m = html.match(/<pre>([\s\S]*?)<\/pre>/i); if (!m) return ''; var d = document.createElement('textarea'); d.innerHTML = m[1]; return d.value; }
  // picks a file (Excel, .html, .txt, .csv) and hands back { kind:'rows'|'text', rows|text }
  function pickFile(cb) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = '.xlsx,.html,.htm,.txt,.csv,text/plain,text/csv,text/html'; i.style.display = 'none'; document.body.appendChild(i);
    i.addEventListener('change', async function () {
      var f = i.files && i.files[0]; i.remove(); if (!f) return;
      try {
        var n = f.name.toLowerCase();
        if (/\.xlsx$/.test(n)) cb({ kind: 'rows', rows: await readXlsx(f) });
        else if (/\.csv$/.test(n)) cb({ kind: 'rows', rows: parseCsv(await f.text()) });
        else { var t = await f.text(); cb({ kind: 'text', text: /\.html?$/.test(n) ? textOfReportHtml(t) : t }); }
      } catch (e) { toast('Could not read that file: ' + (e && e.message || e)); }
    });
    i.click();
  }
  function parseCsv(t) {
    t = String(t).replace(/^﻿/, ''); var rows = [], r = [], c = '', q = false, i, ch;
    for (i = 0; i < t.length; i++) {
      ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; } else if (ch === '\n') { r.push(c); rows.push(r); r = []; c = ''; } else if (ch !== '\r') c += ch;
    }
    if (c !== '' || r.length) { r.push(c); rows.push(r); } return rows;
  }
  // rows -> objects using the header row (names lower-cased, spaces removed)
  function table(rows) {
    var hi = -1; for (var i = 0; i < Math.min(rows.length, 8); i++) if ((rows[i] || []).filter(function (x) { return String(x).trim(); }).length >= 3) { hi = i; break; }
    if (hi < 0) return [];
    var H = rows[hi].map(function (h) { return String(h).toLowerCase().replace(/[^a-z0-9]/g, ''); });
    return rows.slice(hi + 1).filter(function (r) { return (r || []).some(function (x) { return String(x).trim(); }); }).map(function (r) { var o = {}; H.forEach(function (h, k) { if (h) o[h] = r[k] == null ? '' : r[k]; }); return o; });
  }
  function ask(title, text, onOk, okLabel) {
    var o = document.createElement('div'); o.className = 'ld-ov tc-ov';
    o.innerHTML = '<form class="ld-modal tc-modal"><h3>' + esc(title) + '</h3><textarea rows="10" style="font-family:ui-monospace,Menlo,monospace;font-size:13px"></textarea><div class="ld-mb tc-mb"><button type="button" data-x="1">Cancel</button><button type="submit" class="ld-p tc-p">' + esc(okLabel || 'Import') + '</button></div></form>';
    document.body.appendChild(o); var f = o.querySelector('form'), ta = f.querySelector('textarea'); ta.placeholder = text || ''; setTimeout(function () { ta.focus(); }, 30);
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.getAttribute && e.target.getAttribute('data-x'))) o.remove(); });
    f.addEventListener('submit', function (e) { e.preventDefault(); var v = ta.value; if (!v.trim()) return; o.remove(); onOk(v); });
  }
  window.hubLib = { PLANS: PLANS, CYCLES: CYCLES, isPaid: isPaid, hasRegs: hasRegs, calcPrice: calcPrice, normPlan: normPlan, normCycle: normCycle, num: num, money: money, esc: esc, today: today, toast: toast, download: download, xlsx: xlsx, copy: copy, reportHtml: reportHtml, pickFile: pickFile, table: table, parseCsv: parseCsv, ask: ask, textOfReportHtml: textOfReportHtml,
    // Round 83: the Won Deals page list – the one source for every "won" count (from/to = 'YYYY-MM-DD', both optional)
    won: function (from, to) {   // Round 102: exactly the Won Deals page list (same rows, same day rule), so every "won" number equals the page
      var a = []; try { a = JSON.parse(localStorage.getItem('dealsTracker_v1') || '[]'); } catch (e) {}
      var P = function (n) { return String(n).padStart(2, '0'); };
      return (Array.isArray(a) ? a : []).filter(function (d) { return d && typeof d === 'object' && d.deal; }).map(function (d) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.day || ''))) { var t = new Date(Number(d.ts) || Date.now()); d = Object.assign({}, d, { day: t.getFullYear() + '-' + P(t.getMonth() + 1) + '-' + P(t.getDate()) }); }
        return d;
      }).filter(function (d) { var k = d.day; return (!from || k >= from) && (!to || k <= to); });
    },
    // Round 139: ONE entry per customer. The Won Deals tracker row where there is one, plus every deal whose
    // stage is Closed Won All that has no row (set on the Deals board, or pulled in from HubSpot in R138),
    // deduped by the deal key that deals() already resolves through merge chains. won() above is untouched.
    wonDeals: function (from, to) {
      function nm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
      var rows = [], L = [];
      try { rows = window.hubLib.won(from, to) || []; } catch (e) {}
      try { L = (window.hubDeals.deals().list) || []; } catch (e) {}
      var byName = {}; L.forEach(function (d) { var k = nm(d.name); if (k && !byName[k]) byName[k] = d; });
      var out = {}, order = [];
      rows.forEach(function (r) {
        var d = byName[nm(r.deal)], key = d ? d.key : 'row|' + nm(r.deal);
        if (!out[key]) { out[key] = { key: key, name: (d && d.name) || r.deal, deal: r.deal, day: r.day || '', hk: r.hk || '', number: r.number || '', notes: r.notes || '', plan: r.plan || '', billing: r.billing || '', price: r.price || '', stageOnly: false }; order.push(key); }
        else if (r.day && (!out[key].day || r.day < out[key].day)) out[key].day = r.day;   // the first time this customer was won
      });
      var P = function (n) { return String(n).padStart(2, '0'); };
      function dayOfDeal(d) {
        if (d.imp) return '';   // Round 163: a deal imported from HubSpot has no known win date
        var ts = 0;
        try { var pl = window.hubDeals.placeOf(d.key); if (pl && pl.ts) ts = pl.ts; } catch (e) {}
        if (!ts && d.src === 'manual') ts = Number(d.ts) || 0;   // Round 163: a deal only seen in Day End with the stage Closed Won All was won earlier – the day it was last touched is not its win day
        if (!ts) return '';
        var x = new Date(ts); return x.getFullYear() + '-' + P(x.getMonth() + 1) + '-' + P(x.getDate());
      }
      L.forEach(function (d) {
        if (String(d.stage || '').trim() !== 'Closed Won All') return;
        if (out[d.key]) return;
        var day = dayOfDeal(d);
        if ((from && day && day < from) || (to && day && day > to)) return;
        if (!day && (from || to)) return;                                   // no date, so it cannot be placed in a period
        out[d.key] = { key: d.key, name: d.name, deal: d.name, day: day, hk: '', number: (d.links || [])[0] || '', notes: '', plan: d.plan || '', billing: d.billing || '', price: d.price || '', stageOnly: true };
        order.push(d.key);
      });
      return order.map(function (k) { return out[k]; });
    },
    // Round 139: the win rate must divide deals by deals - lost was counted once per Day End entry (R83 audit 2)
    lostDeals: function (list) {
      function nm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
      var seen = {}, out = [];
      (list || []).forEach(function (e) { var k = nm(e.name || e.deal || e.number || e.notes); if (!k || seen[k]) return; seen[k] = 1; out.push(e); });
      return out;
    } };
})();
