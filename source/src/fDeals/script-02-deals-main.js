
var $ = function (id) { return document.getElementById(id); };
var deals = [];
var col = null;          // Firestore-style collection when signed in; null = in-memory only
var editingId = null;
var loaded = false;
var selDay = dayKey();   // the day currently open (YYYY-MM-DD)

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function toast(msg) {
  var t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
}
function setSync(text, cls) { var s = $('sync'); s.textContent = text; s.className = 'sync ' + (cls || ''); }
function sorted() {
  return deals.slice().sort(function (a, b) { return (a.ts - b.ts) || String(a.id).localeCompare(String(b.id)); });
}
function dayKey() {
  var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function armed(btn, label, action) {
  btn.addEventListener('click', function () {
    if (btn.dataset.armed) { clearTimeout(btn._t); delete btn.dataset.armed; action(); return; }
    var old = btn.textContent; btn.dataset.armed = '1'; btn.textContent = label;
    btn._t = setTimeout(function () { delete btn.dataset.armed; btn.textContent = old; }, 3500);
  });
}

// ---- Merge deals: search by number or deal name; the earlier Closed Won All stays the deal, the other goes into its note history ----
var mergingId = null, mergeQ = '';
function hubApi() { try { return window.parent !== window ? window.parent : null; } catch (e) { return null; } }
function digitsOf(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }
// ---- Round 47: no phone numbers / emails. The first box holds a HubSpot deal link (↗ opens it). ----
function PV() { try { return window.hubPrivacy || (window.parent && window.parent.hubPrivacy) || null; } catch (e) { return window.hubPrivacy || null; } }
function privOn() { var p = PV(); return !p || p.cfg().block !== false; }
function cleanT(s) { var p = PV(); return p && privOn() ? p.cleanText(s) : s; }
function cleanL(s) { var p = PV(); return p ? p.cleanLink(s) : ''; }
function linkUrl(s) { var p = PV(); return p ? p.openUrl(s) : ''; }
function linkInReport() { try { return PV() && PV().cfg().linkInReport; } catch (e) { return false; } }
function mergeMatches(d, q) {
  var t = String(q || '').trim().toLowerCase(); if (!t) return true;
  return String(d.deal || '').toLowerCase().indexOf(t) >= 0;
}
function afterHubChange(r) { toast(r && r.msg ? r.msg : 'Done'); mergingId = null; mergeQ = ''; deals = loadLocal(); render(); }
function doMerge(a, b) {
  var api = hubApi(); if (!api || !api.hubMergeDeals) { toast('Merging works in the combined app only'); return; }
  afterHubChange(api.hubMergeDeals(a.id, b.id));
}
function splitHist(tid) {
  var api = hubApi(); if (!api || !api.hubSplitTask) { toast('This works in the combined app only'); return; }
  afterHubChange(api.hubSplitTask(tid));
}
function historyBox(d) {
  var hist = el('div', 'hist'); hist.append(el('div', 'hist-title', 'Note history (' + d.history.length + ')'));
  d.history.forEach(function (h) {
    var it = el('div', 'hist-item'), bits = [];
    it.append(el('span', 'when', fmtDay(h.day)));
    if (h.stage) it.append(el('span', 'stg', h.stage));
    if (h.deal && h.deal !== d.deal) bits.push(h.deal);
    if (h.notes) bits.push(h.notes);
    var info = [h.plan ? planLabel(h) : '', hasVal(h.price) ? priceText(h) : ''].filter(Boolean).join(' · ');
    if (info) bits.push(info);
    it.append(document.createTextNode(bits.join(' — ') || (h.won ? 'Closed Won All again' : 'Updated')));
    if (h.tid) { var sp = el('button', 'icon-btn', h.won ? 'Make separate deal' : 'Remove'); armed(sp, 'Sure?', function () { splitHist(h.tid); }); it.append(sp); }
    hist.append(it);
  });
  return hist;
}
function mergePanel(d) {
  var box = el('div', 'merge-panel');
  box.append(el('div', 'hist-title', 'Merge with another deal (the earlier Closed Won All stays, the other goes into its note history)'));
  var inp = el('input'); inp.type = 'search'; inp.placeholder = 'Search by deal name'; inp.autocomplete = 'off'; inp.value = mergeQ;
  var res = el('div', 'merge-list');
  function fill() {
    mergeQ = inp.value; res.replaceChildren();
    var list = sorted().filter(function (x) { return x.id !== d.id && mergeMatches(x, inp.value); }).slice(0, 8);
    if (!list.length) { res.append(el('div', 'hist-item', 'No other deals match.')); return; }
    list.forEach(function (x) {
      var r = el('div', 'merge-res'), tx = el('div', '');
      tx.append(el('b', '', x.deal || '(no name)'));
      tx.append(el('small', '', fmtDay(dayOf(x))));
      var go = el('button', 'icon-btn', 'Merge'); armed(go, 'Sure?', function () { doMerge(d, x); });
      r.append(tx, go); res.append(r);
    });
  }
  inp.addEventListener('input', fill);
  var close = el('button', 'icon-btn', 'Close'); close.addEventListener('click', function () { mergingId = null; mergeQ = ''; render(); });
  box.append(inp, res, close); fill();
  return box;
}

function render() {
  var list = dayList();
  renderDays();
  $('count').textContent = list.length;
  var box = $('entries'); box.replaceChildren();
  if (!list.length) box.append(el('div', 'empty', loaded ? 'No deals for this day yet. Add one above.' : 'Loading…'));
  list.forEach(function (d, i) {
    var row = el('div', 'entry' + (d.id === editingId ? ' editing' : ''));
    row.dataset.id = d.id;
    row.append(el('div', 'entry-num', String(i + 1)));
    var main = el('div', 'entry-main');
    main.append(el('div', 'entry-title', d.deal || ''));
    var lk = linkUrl(d.number);
    if (lk) { var ma = el('div', 'entry-meta'), a = el('a', 'entry-link', '↗ HubSpot'); a.href = lk; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Open the HubSpot deal'; ma.append(a); main.append(ma); }
    if (d.plan) { var p = el('div', 'entry-line'); p.append(el('b', '', 'Plan'), document.createTextNode(planLabel(d))); main.append(p); }
    if (d.notes) { var n = el('div', 'entry-line'); n.append(el('b', '', 'Notes'), document.createTextNode(d.notes)); main.append(n); }
    if (d.price) { var pr = el('div', 'entry-line'); pr.append(el('b', '', 'Price'), document.createTextNode(priceText(d))); main.append(pr); }
    if (regsOf(d)) { var rg = el('div', 'entry-line'); rg.append(el('b', '', 'Registers'), document.createTextNode('+' + regsOf(d) + ' extra')); main.append(rg); }
    if (d.history && d.history.length) { var stl = el('div', 'entry-line'); stl.append(el('b', '', 'Stage'), document.createTextNode(d.status || 'Closed Won All')); main.append(stl, historyBox(d)); }
    if (d.id === mergingId) main.append(mergePanel(d));
    row.append(main);
    var acts = el('div', 'entry-actions');
    var ed = el('button', 'icon-btn', 'Edit'); ed.addEventListener('click', function () { startEdit(d.id); });
    var del = el('button', 'icon-btn del', 'Delete'); armed(del, 'Sure?', function () { removeDeal(d.id); });
    var fu = window.__fuDealBtn && window.__fuDealBtn(d); if (fu) acts.append(fu); var mg = el('button', 'icon-btn', 'Merge'); mg.addEventListener('click', function () { mergingId = mergingId === d.id ? null : d.id; mergeQ = ''; render(); var mi = box.querySelector('.merge-panel input'); if (mi) mi.focus(); });
    acts.append(ed, mg, del); row.append(acts); box.append(row);
  });
  renderStats();
  renderPeriod();
  renderReport(list);
  if (!col && loaded) saveLocal();
}

function reportText(list) {
  var dateStr = fmtDay(selDay, true);
  var lines = ['Deals Report — ' + dateStr, ''];
  if (!list.length) { lines.push('No deals logged yet'); lines.push(''); }
  else {
    lines.push('Deals: ' + list.length);
    list.forEach(function (d, i) {
      lines.push((i + 1) + '. ' + d.deal);
      if (d.number && linkInReport()) lines.push('  • Link: ' + d.number);
      if (d.plan) lines.push('  • Plan: ' + planLabel(d));
      if (d.notes) lines.push('  • Notes: ' + d.notes);
      if (d.price) lines.push('  • Price: ' + priceText(d));
      if (regsOf(d)) lines.push('  • Registers: +' + regsOf(d));
      lines.push('');
    });
  }
  lines.push('─────────────────────');
  lines.push('Totals');
  lines.push('Deals: ' + list.length);
  lines.push('All days: ' + deals.length);
  if (list.length) { lines.push(''); planLines(list).forEach(function (l) { lines.push(l); }); }
  return lines.join('\n');
}
function renderReport(list) { $('reportPreview').textContent = reportText(list || dayList()); }

function clearForm() {
  ['fNumber', 'fEmail', 'fDeal', 'fPlan', 'fBilling', 'fPrice', 'fMvr', 'fRegs', 'fPricing', 'fNotes'].forEach(function (id) { $(id).value = ''; delete $(id).dataset.auto; });
  $('regsVal').textContent = '0'; clearPhones();
  var cu = $('fPlan').querySelector('option[data-custom]'); if (cu) cu.remove();
  syncBilling(); syncPricingUi();
  editingId = null; $('addBtn').textContent = 'Add'; $('cancelBtn').style.display = 'none';
}
function startEdit(id) {
  var d = deals.find(function (x) { return x.id === id; }); if (!d) return;
  editingId = id;
  $('fNumber').value = cleanL(d.number || ''); $('fEmail').value = ''; $('fDeal').value = d.deal || '';
  setPlanField(d); $('fNotes').value = d.notes || ''; $('fPrice').value = d.price || '';
  $('fMvr').value = d.mvr || ''; $('fRegs').value = regsOf(d) ? String(regsOf(d)) : ''; $('regsVal').textContent = String(regsOf(d));
  $('fPricing').value = inferPricing(d); delete $('fPrice').dataset.auto; delete $('fMvr').dataset.auto;
  clearPhones(); phonesOf(d).forEach(function (n) { addPhoneInput(n); }); syncPricingUi();
  $('addBtn').textContent = 'Save changes'; $('cancelBtn').style.display = '';
  $('form').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('fDeal').focus(); render();
}

async function submitDeal() {
  var rawLink = $('fNumber').value.trim(), cutOut = false;
  var data = {
    number: cleanL(rawLink), email: '', deal: cleanT($('fDeal').value.trim()),
    notes: cleanT(phFinalNotes($('phoneList'), $('fNumber'), $('fNotes'))), plan: $('fPlan').value.trim(),
    billing: '', price: $('fPrice').value.trim(), mvr: $('fMvr').value.trim(), regs: '', pricing: $('fPricing').value === 'custom' ? 'custom' : '', phones: []
  };
  if (rawLink && !data.number) cutOut = true;
  if (privOn() && ((($('fDeal').value || '') !== data.deal) || (($('fNotes').value || '') !== data.notes && PV() && PV().hasPII($('fNotes').value || '')))) cutOut = true;
  if (cutOut) toast('Phone numbers & emails aren’t stored – they were left out');
  if (data.plan === 'Starter' || data.plan === 'Professional') { data.billing = $('fBilling').value; data.regs = $('fRegs').value; }
  if (!data.price && !data.mvr) data.pricing = '';
  if (data.price && isNaN(parsePrice(data.price))) { toast('Price should be a number'); $('fPrice').focus(); return; }
  if (data.mvr && isNaN(parsePrice(data.mvr))) { toast('MVR price should be a number'); $('fMvr').focus(); return; }
  if (!data.deal) { toast('Missing: deal name'); $('fDeal').focus(); return; }
  var id = editingId;
  try { if (window.hubQn39) hubQn39.saved($('fNotes'), data.number, data.deal, data.notes); } catch (e) {}
  clearForm(); $('fNumber').focus();
  try {
    if (col) {
      if (id) await col.doc(id).update(data);
      else await col.add(Object.assign({ ts: Date.now(), day: selDay }, data));
    } else if (id) {
      var d = deals.find(function (x) { return x.id === id; }); if (d) Object.assign(d, data);
    } else {
      deals.push(Object.assign({ id: 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2), ts: Date.now(), day: selDay }, data));
    }
    if (!col) render();
  } catch (e) { toast('Couldn’t save that. Please try again.'); }
}
async function removeDeal(id) {
  if (editingId === id) clearForm();
  try {
    if (col) await col.doc(id).delete();
    else { deals = deals.filter(function (x) { return x.id !== id; }); render(); }
  } catch (e) { toast('Couldn’t delete that. Please try again.'); }
}
async function resetAll() {
  clearForm();
  try {
    if (col) { var ids = dayList().map(function (d) { return d.id; }); for (var i = 0; i < ids.length; i++) await col.doc(ids[i]).delete(); }
    else { deals = deals.filter(function (x) { return dayOf(x) !== selDay; }); render(); }
    toast('Day reset');
  } catch (e) { toast('Reset didn’t finish. Please try again.'); }
}

function downloadBlob(filename, contents, mime) {
  var blob = new Blob([contents], { type: mime });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
}

function exportExcel(allDays) {
  var list = allDays ? sorted() : dayList();
  if (!list.length) { toast(allDays ? 'Nothing to export yet' : 'No deals on this day to export'); return; }
  list = list.slice();
  list.sort(function (a, b) { var x = dayOf(a), y = dayOf(b); return x < y ? -1 : x > y ? 1 : 0; });
  var rows = dealRows(list);
  try {
    downloadBlob(allDays ? 'deals-all-days-' + dayKey() + '.xlsx' : 'deals-' + selDay + '.xlsx', buildXlsx(rows, XLSX_WIDTHS), XLSX_MIME);
    toast('Excel file downloaded');
  } catch (e) { toast('Export failed. Please try again.'); }
}

// ==XLSX-START== (self-contained .xlsx writer/reader: no libraries, works offline)
var XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
var CRC_T = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; } return t; })();
function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function utf8(s) { return new TextEncoder().encode(s); }
function xmlEsc(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function zipStore(files) {
  var parts = [], central = [], offset = 0;
  files.forEach(function (f) {
    var name = utf8(f.name), data = f.data, crc = crc32(data);
    var lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
    lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
    lh.setUint16(26, name.length, true);
    parts.push(new Uint8Array(lh.buffer), name, data);
    var ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true);
    ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + data.length;
  });
  var csize = 0; central.forEach(function (p) { csize += p.length; });
  var end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, csize, true); end.setUint32(16, offset, true);
  return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: XLSX_MIME });
}
function colLetter(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
function buildXlsx(rows, widths, extra) {
  var H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  var NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  var RN = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var PR = 'http://schemas.openxmlformats.org/package/2006/relationships';
  function sheetXml(rows, widths) {
    var sheet = H + '<worksheet xmlns="' + NS + '"><cols>' + widths.map(function (w, i) {
      return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
    }).join('') + '</cols><sheetData>';
    rows.forEach(function (r, ri) {
      sheet += '<row r="' + (ri + 1) + '">';
      r.forEach(function (v, ci) {
        var ref = colLetter(ci) + (ri + 1);
        if (typeof v === 'number') sheet += '<c r="' + ref + '"><v>' + v + '</v></c>';
        else if (v !== '' && v !== null && v !== undefined) sheet += '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>';
      });
      sheet += '</row>';
    });
    return sheet + '</sheetData></worksheet>';
  }
  var sheets = [{ name: 'Deals', rows: rows, widths: widths }];
  if (extra) sheets.push(extra);
  var files = [
    { name: '[Content_Types].xml', data: utf8(H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + sheets.map(function (s, i) {
      return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    }).join('') + '</Types>') },
    { name: '_rels/.rels', data: utf8(H + '<Relationships xmlns="' + PR + '"><Relationship Id="rId1" Type="' + RN + '/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
    { name: 'xl/workbook.xml', data: utf8(H + '<workbook xmlns="' + NS + '" xmlns:r="' + RN + '"><sheets>' + sheets.map(function (s, i) {
      return '<sheet name="' + xmlEsc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
    }).join('') + '</sheets></workbook>') },
    { name: 'xl/_rels/workbook.xml.rels', data: utf8(H + '<Relationships xmlns="' + PR + '">' + sheets.map(function (s, i) {
      return '<Relationship Id="rId' + (i + 1) + '" Type="' + RN + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
    }).join('') + '</Relationships>') }
  ];
  sheets.forEach(function (s, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: utf8(sheetXml(s.rows, s.widths)) }); });
  return zipStore(files);
}
async function inflateRaw(raw) {
  var s = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
async function unzip(buf) {
  var u8 = new Uint8Array(buf), dv = new DataView(buf), out = {}, i = u8.length - 22;
  while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) throw new Error('not a zip');
  var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true), dec = new TextDecoder();
  for (var k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('bad zip');
    var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    var nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    var name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    var start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    var raw = u8.subarray(start, start + csize);
    if (method === 0) out[name] = raw;
    else if (method === 8) out[name] = await inflateRaw(raw);
    else throw new Error('unsupported zip');
    p += 46 + nlen + elen + clen;
  }
  return out;
}
function xmlDec(s) {
  return s.replace(/&#x([0-9a-fA-F]+);/g, function (m, h) { return String.fromCodePoint(parseInt(h, 16)); })
    .replace(/&#(\d+);/g, function (m, d) { return String.fromCodePoint(+d); })
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}
function xmlAttr(tag, name) { var m = tag.match(new RegExp('\\s' + name + '="([^"]*)"')); return m ? xmlDec(m[1]) : ''; }
function xmlText(inner) {
  inner = inner.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '');
  var out = '', re = /<t\b[^>]*>([\s\S]*?)<\/t>/g, m;
  while ((m = re.exec(inner))) out += xmlDec(m[1]);
  return out;
}
async function readXlsx(buf) {
  var files = await unzip(buf), dec = new TextDecoder();
  var get = function (n) { return files[n] ? dec.decode(files[n]) : ''; };
  var wbXml = get('xl/workbook.xml'), relXml = get('xl/_rels/workbook.xml.rels');
  var sheets = (wbXml.match(/<sheet\b[^>]*>/g) || []).map(function (t) { return { name: xmlAttr(t, 'name'), rid: xmlAttr(t, 'r:id') }; });
  if (!sheets.length) throw new Error('no sheets');
  var pick = sheets.filter(function (x) { return x.name === 'Deals'; })[0] || sheets[0];
  var target = '';
  (relXml.match(/<Relationship\b[^>]*>/g) || []).forEach(function (t) { if (xmlAttr(t, 'Id') === pick.rid) target = xmlAttr(t, 'Target'); });
  if (!target) throw new Error('no sheet target');
  var path = target.charAt(0) === '/' ? target.slice(1) : 'xl/' + target;
  var sheetXml = get(path);
  if (!sheetXml) throw new Error('sheet missing');
  var sst = [];
  var ssXml = get('xl/sharedStrings.xml');
  if (ssXml) (ssXml.match(/<si\b[^>]*>[\s\S]*?<\/si>|<si\b[^>]*\/>/g) || []).forEach(function (si) { sst.push(xmlText(si)); });
  var rows = [], re = /<c\b([^>]*?)(\/>|>([\s\S]*?)<\/c>)/g, m;
  while ((m = re.exec(sheetXml))) {
    var attrs = ' ' + m[1], inner = m[3] || '', ref = xmlAttr(attrs, 'r'), t = xmlAttr(attrs, 't');
    var rm = ref.match(/^([A-Z]+)(\d+)$/); if (!rm) continue;
    var ci = 0; for (var q = 0; q < rm[1].length; q++) ci = ci * 26 + (rm[1].charCodeAt(q) - 64);
    ci--; var ri = +rm[2] - 1;
    var vm = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/), v = vm ? xmlDec(vm[1]) : '', val;
    if (t === 'inlineStr') val = xmlText(inner);
    else if (t === 's') val = sst[+v] !== undefined ? sst[+v] : '';
    else if (t === 'str' || t === 'e') val = v;
    else if (t === 'b') val = v === '1' ? 'TRUE' : 'FALSE';
    else val = v === '' ? '' : (isNaN(Number(v)) ? v : Number(v));
    if (!rows[ri]) rows[ri] = [];
    rows[ri][ci] = val;
  }
  for (var r = 0; r < rows.length; r++) {
    rows[r] = rows[r] || [];
    for (var c = 0; c < rows[r].length; c++) if (rows[r][c] === undefined) rows[r][c] = '';
  }
  return rows;
}
// ==XLSX-END==

// ---- Storage: this browser's localStorage (no login needed) ----
var storageOK = true;
try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); } catch (e) { storageOK = false; }
// Round 144: loadLocal dropped every stored row without a `deal` field, and render() then wrote the
// filtered list straight back, so those rows were deleted from storage for good. In a test, 390
// tracker rows written in an older shape went to 0 within half a second of opening the page - four
// saves during the first render, each one of an empty list. The page still shows only the rows it
// understands, exactly as before, but the ones it does not are now set aside and written back
// untouched, so a row the loader cannot read is no longer a row that gets destroyed.
var asideRows = [];
// Round 439: this page saves its whole list from memory. If the stored list changed since this page last read or saved it (an update
// from the cloud, another section), saving would erase that change. Then both are combined with the cloud's own three-way merge.
var stSeen = { raw: null, base: null };
function safeWrite(key, mine) {
  var raw = localStorage.getItem(key), out = mine;
  if (raw !== null && stSeen.base !== null && raw !== stSeen.raw) { try { out = window.parent.hubCloud.mergeStr(stSeen.base, mine, raw, []); } catch (e) { out = mine; } }
  localStorage.setItem(key, out);
  stSeen = { raw: out === mine ? localStorage.getItem(key) : null, base: mine };   // raw null: this page has not read the other side's rows yet, so the next save combines again
}
function loadLocal() {
  try {
    var raw0 = localStorage.getItem('dealsTracker_v1'), a = JSON.parse(raw0 || '[]'); stSeen = { raw: raw0, base: raw0 };
    if (!Array.isArray(a)) { asideRows = []; return []; }
    var ok = function (x) { return x && typeof x === 'object' && x.deal; };
    asideRows = a.filter(function (x) { return !ok(x); });
    return a.filter(ok).map(function (x, i) {
      x.id = String(x.id || ('local-restored-' + i)); x.ts = Number(x.ts) || 0; return x;
    });
  } catch (e) { asideRows = []; return []; }
}
function saveLocal() {
  try { safeWrite('dealsTracker_v1', JSON.stringify(asideRows.length ? deals.concat(asideRows) : deals)); }
  catch (e) { if (!saveLocal.warned) { saveLocal.warned = true; toast('Couldn’t save on this device. Export to Excel to keep a copy.'); } }
}

// ---- Days ----
function pad(n) { return String(n).padStart(2, '0'); }
function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function isKey(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
// Deals saved before days existed have no day: use the date they were created.
function dayOf(d) { return isKey(d.day) ? d.day : keyOf(new Date(d.ts || Date.now())); }
function parseKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function fmtDay(k, long) {
  return parseKey(k).toLocaleDateString('en-GB', long
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
function shiftDay(k, n) { var d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); }
function dayList() { return sorted().filter(function (d) { return dayOf(d) === selDay; }); }
function setDay(k) { if (!isKey(k)) { renderDays(); return; } selDay = k; clearForm(); render(); }
function renderDays() {
  $('dayPick').value = selDay;
  $('dayLabel').textContent = fmtDay(selDay, true) + (selDay === dayKey() ? ' · Today' : '');
  var counts = {};
  deals.forEach(function (d) { var k = dayOf(d); counts[k] = (counts[k] || 0) + 1; });
  var keys = Object.keys(counts);
  if (keys.indexOf(selDay) < 0) keys.push(selDay);
  keys.sort().reverse();
  var box = $('dayChips'); box.replaceChildren();
  keys.forEach(function (k) {
    var b = el('button', 'day-chip' + (k === selDay ? ' active' : ''), fmtDay(k) + ' · ' + (counts[k] || 0));
    b.addEventListener('click', function () { setDay(k); });
    box.append(b);
  });
}

// ---- Import ----
function cellStr(v) { if (v === null || v === undefined) return ''; return typeof v === 'number' ? String(v) : String(v).trim(); }
function normDay(v) {
  if (v instanceof Date) return keyOf(v);
  if (typeof v === 'number' && v > 20000) {
    var dt = new Date(Math.round((v - 25569) * 86400000));
    return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
  }
  var m = cellStr(v).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]) : '';
}
function headKey(h) {
  var s = String(h).toLowerCase().replace(/[^a-z0-9]/g, '');
  if (s === 'day' || s === 'date') return 'day';
  if (s === 'number' || s === 'hubspotlink' || s === 'link' || s === 'dealurl' || s === 'hubspot') return 'number';
  if (s === 'dealname' || s === 'deal') return 'deal';
  if (s === 'notes' || s === 'note') return 'notes';
  if (s === 'plan') return 'plan';
  if (s === 'billing' || s === 'billingcycle' || s === 'cycle' || s === 'term' || s === 'period') return 'billing';
  if (s === 'price' || s === 'amount' || s === 'planprice' || s === 'priceusd' || s === 'usd') return 'price';
  if (s === 'pricemvr' || s === 'mvr') return 'mvr';
  if (s === 'extraregisters' || s === 'registers' || s === 'regs') return 'regs';
  return '';
}
function sig(day, d) { return [day, cellStr(d.number), cellStr(d.email), cellStr(d.deal), cellStr(d.notes), cellStr(d.plan), cellStr(d.billing), cellStr(d.price)].join('\u0001'); }

async function importExcel(file) {
  var rows;
  try { rows = await readXlsx(await file.arrayBuffer()); }
  catch (e) { toast('Couldn’t read that file. Use an Excel file exported from this page.'); return; }
  var hi = -1, map = {}, r;
  for (r = 0; r < rows.length && hi < 0; r++) {
    var m = {}, hasDeal = false;
    (rows[r] || []).forEach(function (h, c) { var k = headKey(h); if (k && !(k in m)) { m[k] = c; if (k === 'deal') hasDeal = true; } });
    if (hasDeal) { hi = r; map = m; }
  }
  if (hi < 0) { toast('Couldn’t find a “Deal Name” column in that file'); return; }
  var existing = {};
  deals.forEach(function (d) { existing[sig(dayOf(d), d)] = 1; });
  var items = [], dup = 0, noDeal = 0, noDay = 0;
  for (r = hi + 1; r < rows.length; r++) {
    var row = rows[r] || [];
    var get = function (k) { return (k in map) ? row[map[k]] : ''; };
    var deal = cellStr(get('deal'));
    if (!deal) { if (row.some(function (v) { return cellStr(v) !== ''; })) noDeal++; continue; }
    var day = ('day' in map) ? normDay(get('day')) : '';
    if (!day) { day = selDay; noDay++; }
    var rawPlan = cellStr(get('plan')), plan = normPlan(rawPlan), billing = '';
    if (plan === 'Starter' || plan === 'Professional') billing = normCycle(cellStr(get('billing'))) || cycleOf({ plan: rawPlan });
    var item = { day: day, number: cleanL(cellStr(get('number'))), email: '', deal: cleanT(deal), notes: cleanT(cellStr(get('notes'))), plan: plan, billing: billing, price: cellStr(get('price')), mvr: cellStr(get('mvr')), regs: cellStr(get('regs')), phones: [] };
    item.pricing = inferPricing(item);
    if (existing[sig(day, item)]) { dup++; continue; }
    items.push(item);
  }
  var base = Date.now(), done = 0;
  try {
    for (var i = 0; i < items.length; i++) {
      items[i].ts = base + i;
      if (col) await col.add(items[i]);
      else deals.push(Object.assign({ id: 'local-' + base + '-' + i }, items[i]));
      done++;
    }
  } catch (e) { toast('Import stopped after ' + done + ' of ' + items.length + ' deals. Import the file again to add the rest.'); if (!col) render(); return; }
  if (!col) render();
  var msg = 'Imported ' + done + ' deal' + (done === 1 ? '' : 's');
  if (dup) msg += ', skipped ' + dup + ' already here';
  if (noDeal) msg += ', skipped ' + noDeal + ' with no deal name';
  if (noDay) msg += '. ' + noDay + ' had no day, so added to ' + fmtDay(selDay);
  toast(msg);
}

// ---- Plans, billing, price ----
var PLANS = ['Free', 'Starter', 'Professional'], CYCLES = ['Monthly', 'Biannual', 'Annual'];
var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var XLSX_WIDTHS = [12, 5, 18, 24, 28, 28, 60, 16, 12, 12, 12, 10];
var statScope = 'all', periodMode = 'month', periodY = 0, periodM = 0;

function normPlan(s) {
  var t = String(s || '').trim(); if (!t) return '';
  var l = t.toLowerCase();
  if (/^free/.test(l)) return 'Free';
  if (/^starter/.test(l)) return 'Starter';
  if (/^pro/.test(l)) return 'Professional';
  return t;
}
function normCycle(s) {
  var l = String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!l) return '';
  if (/^(bi|semi|half)/.test(l) || /^(6|six)month/.test(l)) return 'Biannual';
  if (/^month/.test(l)) return 'Monthly';
  if (/^(annual|year|12|twelve)/.test(l)) return 'Annual';
  return '';
}
function cycleOf(d) {
  var c = normCycle(d.billing); if (c) return c;
  var l = String(d.plan || '').toLowerCase();
  if (/bi-?\s?annual|semi|half|6\s?-?month|six\s?month/.test(l)) return 'Biannual';
  if (/month/.test(l)) return 'Monthly';
  if (/annual|year|12\s?-?month/.test(l)) return 'Annual';
  return '';
}
function planLabel(d) {
  var c = (d.billing && normPlan(d.plan) !== 'Free') ? d.billing : '';
  return d.plan + (c ? ' (' + c + ')' : '');
}
function parsePrice(v) {
  if (v === undefined || v === null || v === '') return NaN;
  if (typeof v === 'number') return v;
  var s = String(v).trim();
  s = /^\D*\d+,\d{1,2}\D*$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  var m = s.match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN;
}
function fmtNum(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
function priceCell(v) { return /^-?\d+(\.\d+)?$/.test(String(v || '').trim()) ? Number(v) : (v || ''); }
// ===== Pricing (USD default, MVR alongside), extra registers, extra numbers =====
var PRICE_TABLE = { Starter: { Monthly: [39, 600], Biannual: [175, 2700], Annual: [350, 5400] },
                    Professional: { Monthly: [59, 909.78], Biannual: [292, 4500], Annual: [584, 9000] } };
var REG_PRICE = [20, 300], MVR_RATE = 15.42;
function r2(n) { return Math.round(n * 100) / 100; }
function numStr(n) { return String(r2(n)); }
function isPaid(plan) { return plan === 'Starter' || plan === 'Professional'; }
function hasRegs(plan) { return plan === 'Professional'; }
function regMult(b) { return b === 'Annual' ? 12 : b === 'Biannual' ? 6 : 1; }
function calcPrice(plan, billing, regs) {
  var t = PRICE_TABLE[plan], b = t && t[billing]; if (!b) return null;
  regs = hasRegs(plan) ? Math.max(0, parseInt(regs, 10) || 0) : 0;
  var k = regs * regMult(billing);
  return [r2(b[0] + k * REG_PRICE[0]), r2(b[1] + k * REG_PRICE[1])];
}
function moneyUsd(v) { var n = parsePrice(v); return isNaN(n) ? String(v) : '$' + fmtNum(n); }
function hasVal(v) { return v !== undefined && v !== null && String(v).trim() !== ''; }
function priceText(e) {
  if (!hasVal(e.price)) return '';
  var m = parsePrice(e.mvr);
  return moneyUsd(e.price) + (hasVal(e.mvr) && !isNaN(m) ? ' (' + fmtNum(m) + ' MVR)' : '');
}
function totText(usd, mvr, pn, mn) { return '$' + fmtNum(usd) + (pn && pn === mn ? ' (' + fmtNum(mvr) + ' MVR)' : ''); }
function splitPriceText(s) {
  var m = String(s).match(/^\s*\$?\s*(-?[\d,]*\.?\d+)\s*(?:\(\s*(-?[\d,]*\.?\d+)\s*MVR\s*\))?\s*$/i);
  if (!m) return { price: String(s).trim(), mvr: '' };
  return { price: m[1].replace(/,/g, ''), mvr: (m[2] || '').replace(/,/g, '') };
}
function phonesOf(e) { return (Array.isArray(e.phones) ? e.phones : []).map(function (x) { return String(x).trim(); }).filter(Boolean); }
function regsOf(e) { return Math.max(0, parseInt(e.regs, 10) || 0); }
function inferPricing(e) {
  if (e.pricing === 'custom') return 'custom';
  if (!hasVal(e.price)) return '';
  var c = calcPrice(normPlan(e.plan), normCycle(e.billing), e.regs), pr = parsePrice(e.price);
  if (c && Math.abs(c[0] - pr) < 0.005 && (!hasVal(e.mvr) || Math.abs(c[1] - parsePrice(e.mvr)) < 0.005)) return '';
  return 'custom';
}
// A = { get(n), set(n, v), auto(n, v?), ro(bool) } for n in plan, billing, regs, pricing, price, mvr
function pricingSync(A, trigger) {
  if (trigger === 'plan' || trigger === 'billing') A.set('pricing', '');
  var plan = A.get('plan'), custom = A.get('pricing') === 'custom', std = isPaid(plan) && !custom;
  if (std) {
    var c = calcPrice(plan, A.get('billing'), A.get('regs'));
    A.set('price', c ? numStr(c[0]) : ''); A.set('mvr', c ? numStr(c[1]) : '');
    A.auto('price', false); A.auto('mvr', false);
  } else if (trigger === 'plan' && !custom) {
    A.set('price', ''); A.set('mvr', ''); A.auto('price', false); A.auto('mvr', false);
  } else if (trigger === 'pricing' && custom) {
    A.auto('price', true); A.auto('mvr', true);
  } else if (trigger === 'price' || trigger === 'mvr') {
    var other = trigger === 'price' ? 'mvr' : 'price', n = parsePrice(A.get(trigger));
    A.auto(trigger, false);
    if (A.get(other) === '' || A.auto(other)) {
      A.set(other, isNaN(n) ? '' : numStr(trigger === 'price' ? n * MVR_RATE : n / MVR_RATE));
      A.auto(other, true);
    }
  }
  A.ro(std);
}
function regsStep(A, delta) {
  if (!hasRegs(A.get('plan'))) return;
  var cur = Math.max(0, parseInt(A.get('regs'), 10) || 0), next = Math.max(0, cur + delta);
  if (next === cur) return;
  A.set('regs', next ? String(next) : '');
  if (A.get('pricing') === 'custom' || !isPaid(A.get('plan'))) {
    var d = (next - cur) * regMult(A.get('billing')), p = parsePrice(A.get('price')), m = parsePrice(A.get('mvr'));
    if (!isNaN(p)) A.set('price', numStr(Math.max(0, p + d * REG_PRICE[0])));
    if (!isNaN(m)) A.set('mvr', numStr(Math.max(0, m + d * REG_PRICE[1])));
  }
  pricingSync(A, 'regs');
}

function dealAcc() {
  var ids = { plan: 'fPlan', billing: 'fBilling', regs: 'fRegs', pricing: 'fPricing', price: 'fPrice', mvr: 'fMvr' };
  return {
    get: function (n) { return $(ids[n]).value; },
    set: function (n, v) { $(ids[n]).value = v; if (n === 'regs') $('regsVal').textContent = v || '0'; },
    auto: function (n, v) { var e = $(ids[n]); if (v === undefined) return e.dataset.auto === '1'; e.dataset.auto = v ? '1' : ''; },
    ro: function (on) { ['fPrice', 'fMvr'].forEach(function (id) { $(id).readOnly = on; $(id).classList.toggle('ro', on); }); }
  };
}
function syncPricingUi(trigger) {
  var p = $('fPlan').value;
  $('pricingField').classList.toggle('hidden', !p);
  $('regsField').classList.toggle('hidden', !hasRegs(p));
  if (!p) $('fPricing').value = '';
  if (!hasRegs(p) && $('fRegs').value && trigger === 'plan') { $('fRegs').value = ''; $('regsVal').textContent = '0'; }
  pricingSync(dealAcc(), trigger);
}
function addPhoneInput(val) {
  var row = el('div', 'ph-row'), inp = el('input');
  inp.type = 'tel'; inp.className = 'ph-extra'; inp.placeholder = 'Extra number'; inp.autocomplete = 'off'; inp.value = val || '';
  var note = el('input'); note.type = 'text'; note.className = 'ph-note'; note.placeholder = 'Note for this number'; note.autocomplete = 'off';
  var onEnter = function (e) { if (e.key === 'Enter') { e.preventDefault(); submitDeal(); } };
  inp.addEventListener('keydown', onEnter); note.addEventListener('keydown', onEnter);
  var x = el('button', 'ph-x', '✕'); x.type = 'button'; x.title = 'Remove';
  x.addEventListener('click', function () { row.remove(); $('phoneField').classList.toggle('hidden', !$('phoneList').children.length); });
  row.append(inp, note, x, phNoteTools(function () { return $('phoneList'); }, function () { return $('fNumber'); }, function () { return $('fNotes'); })); $('phoneList').append(row); $('phoneField').classList.remove('hidden');
  if (!val) inp.focus();
}
function getPhones() { return Array.prototype.map.call($('phoneList').querySelectorAll('input.ph-extra'), function (i) { return i.value.trim(); }).filter(Boolean); }
// number + note boxes stay separate; with extra numbers the saved note / copy is "Number - Note" per line (first number included)
function phCombined(list, numEl, noteEl) {
  var ex = [];
  Array.prototype.forEach.call(list.querySelectorAll('.ph-row'), function (r) {
    var n = r.querySelector('.ph-extra'), t = r.querySelector('.ph-note');
    var num = n ? n.value.trim() : '', note = t ? t.value.trim() : '';
    if (num || note) ex.push([num, note]);
  });
  if (!ex.length) return '';
  var num1 = numEl.value.trim(), note1 = noteEl.value.trim();
  if (ex.every(function (x) { return x[0] && note1.indexOf(x[0]) >= 0; })) return '';   // note is already in this format (e.g. editing a saved deal)
  function line(num, note, i) { return (num || 'Number ' + i) + (note ? ' - ' + note : ''); }
  var out = [];
  if (num1 || note1) out.push(line(num1, note1, 1));
  ex.forEach(function (x, i) { out.push(line(x[0], x[1], i + 2)); });
  return out.join('\n');
}
function phFinalNotes(list, numEl, noteEl) { return phCombined(list, numEl, noteEl) || noteEl.value.trim(); }
function phCopy(text) {
  function fb() {
    try { var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove(); toast(ok ? 'Copied to clipboard' : 'Copy failed'); }
    catch (e) { toast('Copy failed'); }
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast('Copied to clipboard'); }, fb); else fb();
}
function phNoteTools(getList, getNum, getNote) {
  var d = document.createElement('div'); d.className = 'ph-tools';
  var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Copy notes';
  b.title = 'Copy the notes of all numbers as one note (Number 1 - Note, Number 2 - Note)';
  b.addEventListener('click', function () {
    var n0 = getNote && getNote(), t = phCombined(getList(), getNum(), getNote()) || (n0 && n0.value ? n0.value.trim() : '');   // Round 32: no extra numbers -> copy the notes box itself
    if (!t) { toast('Nothing to copy yet'); return; }
    phCopy(t);
  });
  /* Round 51: no Copy notes button in Deals (the deal-name copy button stays) */
  return d;
}
function clearPhones() { $('phoneList').replaceChildren(); $('phoneField').classList.add('hidden'); }
function syncBilling() {
  var p = $('fPlan').value, paid = (p === 'Starter' || p === 'Professional');
  $('billingField').classList.toggle('hidden', !paid);
  if (!paid) $('fBilling').value = '';
}
function setPlanField(d) {
  var sel = $('fPlan'), old = sel.querySelector('option[data-custom]'); if (old) old.remove();
  var p = normPlan(d.plan);
  if (p && PLANS.indexOf(p) < 0) { var o = el('option', '', d.plan); o.value = d.plan; o.setAttribute('data-custom', '1'); sel.append(o); p = d.plan; }
  sel.value = p; syncBilling();
  $('fBilling').value = (p === 'Starter' || p === 'Professional') ? cycleOf(d) : '';
}
function planStats(list) {
  var S = { total: list.length, price: 0, priced: 0, mvr: 0, mvrN: 0, groups: {}, other: { n: 0 }, none: { n: 0 } };
  PLANS.forEach(function (p) {
    S.groups[p] = { n: 0, price: 0, pn: 0, mvr: 0, mn: 0, nocyc: 0, cyc: { Monthly: { n: 0 }, Biannual: { n: 0 }, Annual: { n: 0 } } };
  });
  list.forEach(function (d) {
    var p = normPlan(d.plan), pr = parsePrice(d.price), has = !isNaN(pr);
    var mv = parsePrice(d.mvr), hasM = has && hasVal(d.mvr) && !isNaN(mv);
    if (has) { S.price += pr; S.priced++; if (hasM) { S.mvr += mv; S.mvrN++; } }
    if (!p) { S.none.n++; return; }
    var g = S.groups[p]; if (!g) { S.other.n++; return; }
    g.n++; if (has) { g.price += pr; g.pn++; if (hasM) { g.mvr += mv; g.mn++; } }
    if (p !== 'Free') { var c = cycleOf(d); if (c) g.cyc[c].n++; else g.nocyc++; }
  });
  return S;
}
function planLines(list) {
  var S = planStats(list), L = ['Plans'];
  PLANS.forEach(function (p) {
    var g = S.groups[p], line = '  ' + p + ': ' + g.n;
    if (p !== 'Free' && g.n) {
      line += ' (Monthly ' + g.cyc.Monthly.n + ' · Biannual ' + g.cyc.Biannual.n + ' · Annual ' + g.cyc.Annual.n + (g.nocyc ? ' · No billing set ' + g.nocyc : '') + ')';
    }
    L.push(line);
  });
  if (S.other.n) L.push('  Other: ' + S.other.n);
  if (S.none.n) L.push('  No plan: ' + S.none.n);
  if (S.priced) L.push('Total price: ' + totText(S.price, S.mvr, S.priced, S.mvrN));
  return L;
}
function dealRows(list) {
  var rows = [['Day', '#', 'HubSpot link', 'Deal Name', 'Notes', 'Plan', 'Billing', 'Price', 'Price (MVR)', 'Extra Registers']], seq = {};
  list.forEach(function (d) {
    var k = dayOf(d); seq[k] = (seq[k] || 0) + 1;
    rows.push([k, seq[k], d.number || '', d.deal || '', d.notes || '', d.plan || '', d.billing || '', priceCell(d.price), priceCell(d.mvr), regsOf(d) || '']);
  });
  return rows;
}

function renderStats() {
  var list;
  if (statScope === 'day') list = dayList();
  else if (statScope === 'month') list = deals.filter(function (d) { return dayOf(d).slice(0, 7) === selDay.slice(0, 7); });
  else if (statScope === 'year') list = deals.filter(function (d) { return dayOf(d).slice(0, 4) === selDay.slice(0, 4); });
  else list = deals.slice();
  var label = statScope === 'day' ? fmtDay(selDay) : statScope === 'month' ? MONTHS[+selDay.slice(5, 7) - 1] + ' ' + selDay.slice(0, 4) : statScope === 'year' ? selDay.slice(0, 4) : 'All days';
  $('statsSub').textContent = label + ' · ' + list.length + ' deal' + (list.length === 1 ? '' : 's');
  Array.prototype.forEach.call($('statScope').children, function (b) { b.classList.toggle('active', b.dataset.s === statScope); });
  var S = planStats(list), grid = $('statGrid'); grid.replaceChildren();
  PLANS.forEach(function (p) {
    var g = S.groups[p], t = el('div', 'stat-tile');
    t.append(el('div', 'stat-name', p), el('div', 'stat-big', String(g.n)));
    if (p !== 'Free') {
      var sub = el('div', 'stat-sub');
      CYCLES.forEach(function (c) { var m = el('div', 'mini'); m.append(el('b', '', String(g.cyc[c].n)), el('span', '', c)); sub.append(m); });
      t.append(sub);
      if (g.nocyc) t.append(el('div', 'stat-note', g.nocyc + ' with no billing set'));
    }
    if (g.price) t.append(el('div', 'stat-price', 'Total price · ' + totText(g.price, g.mvr, g.pn, g.mn)));
    grid.append(t);
  });
  var foot = ['Total deals: ' + S.total];
  if (S.other.n) foot.push('Other plans: ' + S.other.n);
  if (S.none.n) foot.push('No plan: ' + S.none.n);
  if (S.priced) foot.push('Total price: ' + totText(S.price, S.mvr, S.priced, S.mvrN));
  $('statFoot').textContent = foot.join('   ·   ');
}

// ---- Monthly / yearly reports ----
function periodTitle() { return periodMode === 'all' ? 'All days' : periodMode === 'month' ? MONTHS[periodM - 1] + ' ' + periodY : String(periodY); }
function periodPrefix() { return periodMode === 'all' ? '' : periodMode === 'month' ? periodY + '-' + pad(periodM) : String(periodY); }
function periodList() {
  var pre = periodPrefix();
  return sorted().filter(function (d) { return dayOf(d).indexOf(pre) === 0; }).sort(function (a, b) { var x = dayOf(a), y = dayOf(b); return x < y ? -1 : x > y ? 1 : 0; });
}
function periodReportText(list) {
  var lines = ['Deals Report — ' + periodTitle(), ''];
  if (!list.length) { lines.push('No deals logged for this period'); lines.push(''); }
  else {
    lines.push('Deals: ' + list.length);
    var groups = [], idx = {};
    list.forEach(function (d) {
      var k = periodMode === 'month' ? dayOf(d) : dayOf(d).slice(0, 7);
      if (!(k in idx)) { idx[k] = groups.length; groups.push({ k: k, items: [] }); }
      groups[idx[k]].items.push(d);
    });
    groups.forEach(function (g) {
      lines.push('');
      lines.push('— ' + (periodMode === 'month' ? fmtDay(g.k, true) : MONTHS[+g.k.slice(5) - 1] + ' ' + g.k.slice(0, 4)) + ' (' + g.items.length + ')');
      g.items.forEach(function (d, i) {
        lines.push((i + 1) + '. ' + d.deal);
        if (periodMode !== 'month') lines.push('  • Day: ' + fmtDay(dayOf(d)));
        if (d.number && linkInReport()) lines.push('  • Link: ' + d.number);
        if (d.plan) lines.push('  • Plan: ' + planLabel(d));
        if (d.notes) lines.push('  • Notes: ' + d.notes);
        if (d.price) lines.push('  • Price: ' + priceText(d));
        if (regsOf(d)) lines.push('  • Registers: +' + regsOf(d));
        lines.push('');
      });
    });
  }
  lines.push('─────────────────────');
  lines.push('Totals');
  lines.push('Deals: ' + list.length);
  if (periodMode !== 'month' && list.length) {
    var mc = {}; list.forEach(function (d) { var m = +dayOf(d).slice(5, 7); mc[m] = (mc[m] || 0) + 1; });
    lines.push('By month: ' + Object.keys(mc).map(Number).sort(function (a, b) { return a - b; }).map(function (m) { return MONTHS[m - 1].slice(0, 3) + ' ' + mc[m]; }).join(' · '));
  }
  if (list.length) { lines.push(''); planLines(list).forEach(function (l) { lines.push(l); }); }
  return lines.join('\n');
}
function renderPeriod() {
  if (!periodY) { var n = new Date(); periodY = n.getFullYear(); periodM = n.getMonth() + 1; }
  var ys = {}; ys[periodY] = 1; ys[new Date().getFullYear()] = 1;
  deals.forEach(function (d) { ys[+dayOf(d).slice(0, 4)] = 1; });
  var sy = $('pYear'); sy.replaceChildren();
  Object.keys(ys).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) { var o = el('option', '', String(y)); o.value = y; sy.append(o); });
  sy.value = periodY;
  var sm = $('pMonth');
  if (!sm.children.length) MONTHS.forEach(function (m, i) { var o = el('option', '', m); o.value = i + 1; sm.append(o); });
  sm.value = periodM; sm.style.display = periodMode === 'month' ? '' : 'none'; sy.style.display = periodMode === 'all' ? 'none' : '';
  Array.prototype.forEach.call($('periodMode').children, function (b) { b.classList.toggle('active', b.dataset.m === periodMode); });
  $('periodPreview').textContent = periodReportText(periodList());
}
function periodFile(ext) { return 'deals-' + (periodPrefix() || 'all-days') + '.' + ext; }
function exportPeriodExcel() {
  var list = periodList();
  if (!list.length) { toast('No deals in ' + periodTitle() + ' to export'); return; }
  var S = planStats(list), sum = [['Report', periodTitle()], ['Total deals', S.total]];
  if (S.priced) sum.push(['Total price (USD)', Math.round(S.price * 100) / 100]);
  if (S.priced && S.priced === S.mvrN) sum.push(['Total price (MVR)', Math.round(S.mvr * 100) / 100]);
  sum.push([], ['Plan', 'Deals', 'Monthly', 'Biannual', 'Annual', 'No billing set', 'Total price (USD)', 'Total price (MVR)']);
  PLANS.forEach(function (p) {
    var g = S.groups[p];
    sum.push([p, g.n, p === 'Free' ? '' : g.cyc.Monthly.n, p === 'Free' ? '' : g.cyc.Biannual.n, p === 'Free' ? '' : g.cyc.Annual.n, p === 'Free' ? '' : g.nocyc, g.price ? Math.round(g.price * 100) / 100 : '', g.pn && g.pn === g.mn ? Math.round(g.mvr * 100) / 100 : '']);
  });
  if (S.other.n) sum.push(['Other', S.other.n]);
  if (S.none.n) sum.push(['No plan', S.none.n]);
  if (periodMode !== 'month') {
    var mc = {}; list.forEach(function (d) { var m = +dayOf(d).slice(5, 7); mc[m] = (mc[m] || 0) + 1; });
    sum.push([], ['Month', 'Deals']);
    Object.keys(mc).map(Number).sort(function (a, b) { return a - b; }).forEach(function (m) { sum.push([MONTHS[m - 1], mc[m]]); });
  }
  try {
    downloadBlob(periodFile('xlsx'), buildXlsx(dealRows(list), XLSX_WIDTHS, { name: 'Summary', rows: sum, widths: [18, 12, 12, 12, 12, 16, 14] }), XLSX_MIME);
    toast('Excel file downloaded');
  } catch (e) { toast('Export failed. Please try again.'); }
}
async function copyPeriod() {
  var text = $('periodPreview').textContent;
  try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); return; } catch (e) {}
  try {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove();
    toast(ok ? 'Copied to clipboard' : 'Copy failed');
  } catch (e) { toast('Copy failed'); }
}

async function copyReport() {
  var text = $('reportPreview').textContent;
  try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); return; } catch (e) {}
  try {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove();
    toast(ok ? 'Copied to clipboard' : 'Copy failed');
  } catch (e) { toast('Copy failed'); }
}

// ---- Report download (HTML) and import from report files ----
function escapeHtml(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function downloadReportHtml() {
  var text = $('reportPreview').textContent;
  var dateStr = fmtDay(selDay, true);
  var theme = document.documentElement.getAttribute('data-theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  var dark = theme !== 'light';
  var bg = dark ? '#000000' : '#eef1f8', fg = dark ? '#f6eceb' : '#1a2135', card = dark ? '#0a0304' : '#ffffff';
  var muted = dark ? '#b9a2a4' : '#4a5470', accent = dark ? '#ef3340' : '#3b6fe0';
  var html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Deals Report — ' +
    escapeHtml(dateStr) + '</title><style>body{margin:0;font-family:system-ui,sans-serif;background:' + bg +
    ';color:' + fg + ';padding:32px 18px} .sheet{max-width:760px;margin:0 auto;background:' + card +
    ';border-radius:16px;padding:28px} h1{color:' + accent + ';margin:0 0 6px} .sub{color:' + muted +
    ';font-size:.82rem;margin-bottom:22px} pre{font-family:ui-monospace,Menlo,monospace;white-space:pre-wrap;font-size:.82rem;line-height:1.7}</style></head><body><div class="sheet"><h1>Deals Report</h1><div class="sub">' +
    escapeHtml(dateStr) + '</div><pre>' + escapeHtml(text) + '</pre></div></body></html>';
  downloadBlob('deals-report-' + selDay + '.html', html, 'text/html;charset=utf-8');
  toast('Report HTML downloaded');
}

function reportDayFromText(s) {
  var m = String(s).match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!m) return '';
  var w = m[2].toLowerCase(), mi = MONTHS.findIndex(function (x) { x = x.toLowerCase(); return x === w || x.slice(0, 3) === w; });
  return mi < 0 ? '' : m[3] + '-' + pad(mi + 1) + '-' + pad(+m[1]);
}
async function addReportDeals(items, noDay) {
  var existing = {}, dup = 0;
  deals.forEach(function (d) { existing[sig(dayOf(d), d)] = 1; });
  var fresh = [];
  items.forEach(function (it) { if (existing[sig(it.day, it)]) dup++; else fresh.push(it); });
  var base = Date.now(), done = 0;
  try {
    for (var i = 0; i < fresh.length; i++) {
      fresh[i].ts = base + i;
      if (col) await col.add(fresh[i]);
      else deals.push(Object.assign({ id: 'local-' + base + '-' + i }, fresh[i]));
      done++;
    }
  } catch (e) { toast('Import stopped after ' + done + ' of ' + fresh.length + ' deals. Import the file again to add the rest.'); if (!col) render(); return; }
  if (!col) render();
  var msg = 'Imported ' + done + ' deal' + (done === 1 ? '' : 's');
  if (dup) msg += ', skipped ' + dup + ' already here';
  if (noDay) msg += '. ' + noDay + ' had no day, so added to ' + fmtDay(selDay);
  toast(msg);
}
function importReportText(text) {
  var lines = String(text).replace(/\r/g, '').split('\n');
  var items = [], day = '', saw = false, cur = null;
  function flush() { if (cur && cur.deal) { cur.pricing = inferPricing(cur); items.push(cur); } cur = null; }
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i], m;
    if (/^─{5,}/.test(line)) break;
    if ((m = line.match(/^Deals Report\s+—\s+(.*)$/))) { saw = true; flush(); day = reportDayFromText(m[1]); continue; }
    if ((m = line.match(/^—\s+(.*?)\s+\(\d+\)\s*$/))) { saw = true; flush(); day = reportDayFromText(m[1]); continue; }
    if ((m = line.match(/^\d+\.\s+(.*)$/))) { flush(); cur = { day: day, number: '', email: '', deal: cleanT(m[1].trim()), notes: '', plan: '', billing: '', price: '', mvr: '', regs: '', phones: [] }; continue; }
    if (cur && (m = line.match(/^\s*•\s+(Day|Number|Link|Extra numbers|Email|Plan|Notes|Price|Registers):\s?(.*)$/))) {
      var k = m[1], v = m[2].trim();
      if (k === 'Day') { var dd = reportDayFromText(v); if (dd) cur.day = dd; }
      else if (k === 'Link') cur.number = cleanL(v);
      else if (k === 'Number' || k === 'Email' || k === 'Extra numbers') { /* Round 47: not stored */ }
      else if (k === 'Notes') cur.notes = cleanT(v);
      else if (k === 'Price') { var sp = splitPriceText(v); cur.price = sp.price; cur.mvr = sp.mvr; }
      else if (k === 'Registers') cur.regs = (v.match(/\d+/) || [''])[0];
      else if (k === 'Plan') { var pm = v.match(/^(.*?)(?: \((Monthly|Biannual|Annual)\))?$/); cur.plan = normPlan(pm[1]); cur.billing = pm[2] || ''; }
    }
  }
  flush();
  if (!saw) { toast('That doesn’t look like a report from this page'); return; }
  if (!items.length) { toast('No deals found in that report'); return; }
  var noDay = 0;
  items.forEach(function (it) { if (!it.day) { it.day = selDay; noDay++; } });
  addReportDeals(items, noDay);
}
async function importAny(f) {
  var n = (f.name || '').toLowerCase();
  if (/\.xlsx$/.test(n) || /spreadsheetml/.test(f.type || '')) { importExcel(f); return; }
  var text;
  try { text = await f.text(); } catch (e) { toast('Couldn’t read that file'); return; }
  if (/\.html?$/.test(n) || /^\s*<(!doctype|html)/i.test(text)) {
    var pre = new DOMParser().parseFromString(text, 'text/html').querySelector('pre');
    if (!pre) { toast('No report found in that HTML. Use a file from Download Report.'); return; }
    text = pre.textContent;
  }
  importReportText(text);
}

// Wiring
$('dateLabel').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
$('addBtn').addEventListener('click', submitDeal);
$('cancelBtn').addEventListener('click', function () { clearForm(); render(); });
['fNumber', 'fEmail', 'fDeal', 'fPlan', 'fPrice'].forEach(function (id) {
  $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submitDeal(); } });
});
$('excelBtn').addEventListener('click', function () { exportExcel(true); });
$('fPlan').addEventListener('change', function () { syncBilling(); syncPricingUi('plan'); });
$('fBilling').addEventListener('change', function () { syncPricingUi('billing'); });
$('fPricing').addEventListener('change', function () { syncPricingUi('pricing'); });
$('fPrice').addEventListener('input', function () { syncPricingUi('price'); });
$('fMvr').addEventListener('input', function () { syncPricingUi('mvr'); });
$('regUp').addEventListener('click', function () { regsStep(dealAcc(), 1); });
$('regDn').addEventListener('click', function () { regsStep(dealAcc(), -1); });
$('openLinkBtn').addEventListener('click', function () { var u = linkUrl($('fNumber').value); if (u) window.open(u, '_blank', 'noopener'); else { toast('Paste the HubSpot deal link first'); $('fNumber').focus(); } });
$('fNumber').addEventListener('change', function () { var v = this.value; if (!v) return; var u = cleanL(v); if (u !== v) { this.value = u; toast(u ? 'Link cleaned' : 'Only a HubSpot link is kept here – phone numbers aren’t stored'); } });
window.__hubReload = function () { deals = loadLocal(); render(); };
$('statScope').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.dataset.s) { statScope = b.dataset.s; renderStats(); } });
$('periodMode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.dataset.m) { periodMode = b.dataset.m; renderPeriod(); } });
$('pMonth').addEventListener('change', function (e) { periodM = +e.target.value; renderPeriod(); });
$('pYear').addEventListener('change', function (e) { periodY = +e.target.value; renderPeriod(); });
$('pExcelBtn').addEventListener('click', exportPeriodExcel);
$('pCopyBtn').addEventListener('click', copyPeriod);
$('pTxtBtn').addEventListener('click', function () { downloadBlob(periodFile('txt'), $('periodPreview').textContent, 'text/plain;charset=utf-8'); toast('Report downloaded'); });
$('saveAppBtn').addEventListener('click', function () {
  if (window.parent !== window && window.parent.hubSaveApp) { window.parent.hubSaveApp(); return; }
  downloadBlob('deals-tracker.html', '<!DOCTYPE html>' + document.documentElement.outerHTML, 'text/html;charset=utf-8');
  toast('App HTML saved');
});
$('excelDayBtn').addEventListener('click', function () { exportExcel(false); });
$('copyBtn').addEventListener('click', copyReport);
$('downloadBtn').addEventListener('click', downloadReportHtml);
$('prevDay').addEventListener('click', function () { setDay(shiftDay(selDay, -1)); });
$('nextDay').addEventListener('click', function () { setDay(shiftDay(selDay, 1)); });
$('todayBtn').addEventListener('click', function () { setDay(dayKey()); });
$('dayPick').addEventListener('change', function (e) { setDay(e.target.value); });
$('importBtn').addEventListener('click', function () { $('importFile').click(); });
$('importFile').addEventListener('change', function (e) {
  var f = e.target.files && e.target.files[0]; e.target.value = '';
  if (f) importAny(f);
});

// ---- Paste report: paste the Final Report text (the Copy button output) and import it ----
function pasteReportClean(t) {
  return String(t).replace(/\r/g, '').replace(/ /g, ' ').split('\n').map(function (l) { return l.trim(); }).join('\n');
}
function closePasteImport() { var o = $('pasteOv'); if (o) o.remove(); }
function openPasteImport() {
  if ($('pasteOv')) return;
  var ov = document.createElement('div'); ov.id = 'pasteOv';
  ov.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:190;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)';
  var box = document.createElement('div');
  box.style.cssText = 'width:100%;max-width:680px;max-height:92vh;display:flex;flex-direction:column;gap:10px;box-sizing:border-box;background:var(--card-solid);color:var(--text);border:1px solid var(--border-strong);border-radius:16px;padding:18px;box-shadow:0 24px 70px rgba(0,0,0,.5)';
  var h = document.createElement('div'); h.textContent = 'Paste report to import';
  h.style.cssText = 'font-size:1rem;font-weight:700';
  var sub = document.createElement('div'); sub.textContent = 'Paste the text copied from the Final, Monthly, Yearly or All days report (the Copy button). Entries already here are skipped.';
  sub.style.cssText = 'font-size:.78rem;color:var(--text2)';
  var ta = document.createElement('textarea'); ta.setAttribute('data-st-off', '1'); ta.setAttribute('spellcheck', 'false'); ta.setAttribute('aria-label', 'Report text');
  ta.placeholder = 'Deals Report — …';
  ta.style.cssText = 'width:100%;min-height:260px;flex:1;resize:vertical;box-sizing:border-box;background:var(--bg);color:var(--text);border:1px solid var(--border-strong);border-radius:10px;padding:12px;font:12.5px/1.6 ui-monospace,Menlo,Consolas,monospace';
  var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end';
  var cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancel';
  var go = document.createElement('button'); go.type = 'button'; go.className = 'btn btn-copy'; go.textContent = 'Import';
  row.appendChild(cancel); row.appendChild(go);
  box.appendChild(h); box.appendChild(sub); box.appendChild(ta); box.appendChild(row); ov.appendChild(box);
  cancel.addEventListener('click', closePasteImport);
  ov.addEventListener('mousedown', function (e) { if (e.target === ov) closePasteImport(); });
  ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closePasteImport(); } });
  go.addEventListener('click', function () {
    var t = pasteReportClean(ta.value);
    if (!t.trim()) { toast('Paste a report first'); return; }
    var ok = t.split('\n').some(function (l) { return /^Deals Report\s+—\s+/.test(l) || /^—\s+(.*?)\s+\(\d+\)\s*$/.test(l); });
    if (!ok) { toast('That doesn’t look like a report from this page'); return; }
    closePasteImport();
    importReportText(t);
  });
  document.body.appendChild(ov);
  ta.focus();
}
(function () { var pb = $('pasteBtn'); if (pb) pb.addEventListener('click', openPasteImport); })();

// ---- Monthly / Yearly / All days: Download HTML, Import file, Paste report ----
function downloadPeriodHtml() {
  var text = $('periodPreview').textContent, ttl = periodTitle();
  var theme = document.documentElement.getAttribute('data-theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  var dark = theme !== 'light';
  var bg = dark ? '#000000' : '#eef1f8', fg = dark ? '#f6eceb' : '#1a2135', card = dark ? '#0a0304' : '#ffffff';
  var muted = dark ? '#b9a2a4' : '#4a5470', accent = dark ? '#ef3340' : '#3b6fe0';
  var html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Deals Report — ' +
    escapeHtml(ttl) + '</title><style>body{margin:0;font-family:system-ui,sans-serif;background:' + bg +
    ';color:' + fg + ';padding:32px 18px} .sheet{max-width:760px;margin:0 auto;background:' + card +
    ';border-radius:16px;padding:28px} h1{color:' + accent + ';margin:0 0 6px} .sub{color:' + muted +
    ';font-size:.82rem;margin-bottom:22px} pre{font-family:ui-monospace,Menlo,monospace;white-space:pre-wrap;font-size:.82rem;line-height:1.7}</style></head><body><div class="sheet"><h1>Deals Report</h1><div class="sub">' +
    escapeHtml(ttl) + '</div><pre>' + escapeHtml(text) + '</pre></div></body></html>';
  downloadBlob(periodFile('html'), html, 'text/html;charset=utf-8');
  toast('Report HTML downloaded');
}
(function () {
  var a = $('pHtmlBtn'), b = $('pImportBtn'), c = $('pPasteBtn');
  if (a) a.addEventListener('click', downloadPeriodHtml);
  if (b) b.addEventListener('click', function () { $('importFile').click(); });
  if (c) c.addEventListener('click', openPasteImport);
})();


armed($('resetBtn'), 'Click again to confirm', resetAll);
$('themeToggle').addEventListener('click', function () {
  var cur = document.documentElement.getAttribute('data-theme') ||
    (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  var next = cur === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('deals-theme', next); } catch (e) {}
});
try { var th = localStorage.getItem('deals-theme'); if (th === 'light' || th === 'dark') document.documentElement.setAttribute('data-theme', th); } catch (e) {}

render();

// Startup: load deals saved in this browser
deals = loadLocal(); loaded = true;
if (storageOK) setSync('Saved on this device', 'ok');
else { setSync('Not saving — storage blocked', 'warn'); $('offlineNote').style.display = ''; }
render();
