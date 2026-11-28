
// ===== hubCharts: one chart toolkit for Dashboard widgets and Analytics (accent colour only, light + dark) =====
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SHAPES = [['number', 'Big number'], ['bars', 'Horizontal bars'], ['cols', 'Columns'], ['line', 'Line'], ['area', 'Area'], ['donut', 'Donut'], ['ring', 'Progress ring'], ['table', 'Table'], ['list', 'List'], ['compare', 'Compare periods']];
  var SERIES = ['rgba(var(--accent-rgb),1)', '#d9a255', '#6f9cf0', '#4fbf98', '#a893e6', '#8d97a6', '#d77a8c', '#c8b968'];
  function shade(i, n) { return n < 2 ? 'rgba(var(--accent-rgb),1)' : SERIES[i % SERIES.length]; }
  function short(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  // g = [{k, v, rows}]; o = {fmt: function(v), base: number (ring)}
  function mark(x) { return ' data-w="grp" data-k="' + esc(x.k) + '"'; }
  function bars(g, o) {
    var mx = Math.max.apply(null, [1].concat(g.map(function (x) { return x.v; })));
    return g.length ? '<div class="hc-hb">' + g.map(function (x) { return '<div class="dbw-b hc-b"' + mark(x) + '><span title="' + esc(x.k) + '">' + esc(x.k) + '</span><i style="width:' + Math.max(2, Math.round(100 * x.v / mx)) + '%"></i><b>' + o.fmt(x.v) + '</b></div>'; }).join('') + '</div>' : none();
  }
  function cols(g, o) {
    if (!g.length) return none(); var mx = Math.max.apply(null, [1].concat(g.map(function (x) { return x.v; })));
    return '<div class="hc-cols">' + g.map(function (x) { return '<div class="hc-col"' + mark(x) + ' title="' + esc(x.k + ': ' + o.fmt(x.v)) + '"><em>' + o.fmt(x.v) + '</em><i style="height:' + Math.max(3, Math.round(100 * x.v / mx)) + '%"></i><span>' + esc(short(x.k, 9)) + '</span></div>'; }).join('') + '</div>';
  }
  function line(g, o, area) {
    if (!g.length) return none(); var W = 320, H = 130, px = 10, py = 14, mx = Math.max.apply(null, [1].concat(g.map(function (x) { return x.v; }))), n = g.length;
    var pts = g.map(function (x, i) { return [px + (n < 2 ? (W - 2 * px) / 2 : i * (W - 2 * px) / (n - 1)), H - py - (H - 2 * py) * x.v / mx, x]; });
    var d = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    return '<div class="hc-line"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img">' +
      '<line x1="' + px + '" y1="' + (H - py) + '" x2="' + (W - px) + '" y2="' + (H - py) + '" class="hc-ax"/>' +
      (area ? '<polygon points="' + px + ',' + (H - py) + ' ' + d + ' ' + pts[n - 1][0].toFixed(1) + ',' + (H - py) + '" class="hc-ar"/>' : '') +
      '<polyline points="' + d + '" class="hc-ln"/>' + pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" class="hc-pt"' + mark(p[2]) + '><title>' + esc(p[2].k + ': ' + o.fmt(p[2].v)) + '</title></circle>'; }).join('') + '</svg>' +
      '<div class="hc-lx"><span>' + esc(short(g[0].k, 12)) + '</span>' + (n > 2 ? '<span>' + esc(short(g[Math.floor(n / 2)].k, 12)) + '</span>' : '') + (n > 1 ? '<span>' + esc(short(g[n - 1].k, 12)) + '</span>' : '') + '</div></div>';
  }
  function donut(g, o) {
    var t = g.reduce(function (s, x) { return s + x.v; }, 0); if (!g.length || !t) return none();
    var R = 42, C = 2 * Math.PI * R, off = 0, n = g.length;
    var segs = g.map(function (x, i) { var len = C * x.v / t, s = '<circle r="' + R + '" cx="60" cy="60" fill="none" stroke-width="18" style="stroke:' + shade(i, n) + '" stroke-dasharray="' + Math.max(0, len - 1.5).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 60 60)"' + mark(x) + '><title>' + esc(x.k + ': ' + o.fmt(x.v)) + '</title></circle>'; off += len; return s; }).join('');
    return '<div class="hc-do"><svg viewBox="0 0 120 120" role="img">' + segs + '<text x="60" y="64" text-anchor="middle" class="hc-dt">' + esc(o.fmt(t)) + '</text></svg><div class="hc-lg">' + g.map(function (x, i) { return '<div' + mark(x) + '><s style="background:' + shade(i, n) + '"></s><span>' + esc(short(x.k, 18)) + '</span><b>' + Math.round(100 * x.v / t) + '%</b></div>'; }).join('') + '</div></div>';
  }
  function ring(o) {
    var base = o.base || 0, v = o.value || 0, p = base > 0 ? Math.min(100, Math.round(100 * v / base)) : 0, R = 42, C = 2 * Math.PI * R;
    return '<div class="hc-rg" data-w="open"><svg viewBox="0 0 120 120" role="img"><circle r="' + R + '" cx="60" cy="60" fill="none" stroke-width="12" class="hc-rt"/><circle r="' + R + '" cx="60" cy="60" fill="none" stroke-width="12" stroke-linecap="round" class="hc-rv" stroke-dasharray="' + (C * p / 100).toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle" class="hc-dt">' + p + '%</text></svg><div class="hc-rc"><b>' + esc(o.fmt(v)) + '</b><span>of ' + esc(o.fmtBase || String(base)) + '</span></div></div>';
  }
  function table(g, o) {
    if (!g.length) return none(); var t = g.reduce(function (s, x) { return s + x.v; }, 0);
    return '<table class="hc-tb"><thead><tr><th></th><th>Items</th><th>Value</th><th>%</th></tr></thead><tbody>' + g.map(function (x) { return '<tr' + mark(x) + '><td>' + esc(x.k) + '</td><td>' + x.rows.length + '</td><td>' + o.fmt(x.v) + '</td><td>' + (t ? Math.round(100 * x.v / t) : 0) + '%</td></tr>'; }).join('') + '</tbody></table>';
  }
  function compare(o) {
    var c = o.value, p = o.prev, d = p ? Math.round(100 * (c - p) / p) : (c ? 100 : 0), up = d >= 0;
    return '<div class="hc-cmp" data-w="open"><b>' + esc(o.fmt(c)) + '</b><span class="hc-d' + (up ? ' up' : ' dn') + '">' + (up ? '▲' : '▼') + ' ' + Math.abs(d) + '%</span><i>previous period: ' + esc(o.fmt(p)) + '</i></div>';
  }
  function none() { return '<div class="tc-note">Nothing matches.</div>'; }
  function draw(shape, g, o) {
    o = o || {}; o.fmt = o.fmt || String;
    if (shape === 'cols') return cols(g, o); if (shape === 'line') return line(g, o, false); if (shape === 'area') return line(g, o, true);
    if (shape === 'donut') return donut(g, o); if (shape === 'table') return table(g, o); if (shape === 'ring') return ring(o); if (shape === 'compare') return compare(o);
    return bars(g, o);
  }
  // small preview icon for the shape picker
  function icon(s) {
    var a = 'rgba(var(--accent-rgb),1)', b = 'rgba(var(--accent-rgb),.35)', p = {
      number: '<text x="20" y="27" text-anchor="middle" font-size="20" font-weight="700" fill="' + a + '">12</text>',
      bars: '<rect x="4" y="6" width="30" height="5" rx="2" fill="' + a + '"/><rect x="4" y="16" width="22" height="5" rx="2" fill="' + b + '"/><rect x="4" y="26" width="14" height="5" rx="2" fill="' + b + '"/>',
      cols: '<rect x="6" y="18" width="6" height="14" rx="2" fill="' + b + '"/><rect x="17" y="8" width="6" height="24" rx="2" fill="' + a + '"/><rect x="28" y="14" width="6" height="18" rx="2" fill="' + b + '"/>',
      line: '<polyline points="4,28 14,16 23,22 36,7" fill="none" stroke="' + a + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
      area: '<polygon points="4,32 4,26 14,15 23,21 36,8 36,32" fill="' + b + '"/><polyline points="4,26 14,15 23,21 36,8" fill="none" stroke="' + a + '" stroke-width="2"/>',
      donut: '<circle cx="20" cy="20" r="11" fill="none" stroke="' + b + '" stroke-width="7"/><circle cx="20" cy="20" r="11" fill="none" stroke="' + a + '" stroke-width="7" stroke-dasharray="30 70" transform="rotate(-90 20 20)"/>',
      ring: '<circle cx="20" cy="20" r="12" fill="none" stroke="' + b + '" stroke-width="4"/><circle cx="20" cy="20" r="12" fill="none" stroke="' + a + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="52 80" transform="rotate(-90 20 20)"/>',
      table: '<rect x="4" y="7" width="32" height="5" rx="1.5" fill="' + a + '"/><rect x="4" y="16" width="32" height="4" rx="1.5" fill="' + b + '"/><rect x="4" y="24" width="32" height="4" rx="1.5" fill="' + b + '"/>',
      list: '<circle cx="7" cy="10" r="2" fill="' + a + '"/><rect x="13" y="8" width="22" height="4" rx="2" fill="' + b + '"/><circle cx="7" cy="20" r="2" fill="' + a + '"/><rect x="13" y="18" width="22" height="4" rx="2" fill="' + b + '"/><circle cx="7" cy="30" r="2" fill="' + a + '"/><rect x="13" y="28" width="22" height="4" rx="2" fill="' + b + '"/>',
      compare: '<text x="14" y="25" text-anchor="middle" font-size="15" font-weight="700" fill="' + a + '">9</text><polygon points="26,26 31,16 36,26" fill="' + b + '"/>'
    };
    return '<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">' + (p[s] || p.bars) + '</svg>';
  }
  var CSS = '.hc-hb{display:block}.hc-b{display:grid;grid-template-columns:minmax(56px,110px) 1fr auto;gap:8px;align-items:center;margin:5px 0;font-size:.8rem;cursor:pointer}.hc-b span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hc-b i{display:block;height:9px;border-radius:5px;background:linear-gradient(90deg,var(--accent),var(--accent2,var(--accent)))}' +
    '.hc-cols{display:flex;align-items:flex-end;gap:6px;height:150px;padding-top:4px;overflow-x:auto}.hc-col{flex:1 0 28px;max-width:70px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;cursor:pointer;min-width:0}.hc-col i{display:block;width:70%;min-height:3px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,var(--accent),rgba(var(--accent-rgb),.55))}.hc-col em{font-style:normal;font-size:.66rem;opacity:.75}.hc-col span{font-size:.64rem;opacity:.65;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.hc-line svg{width:100%;height:130px;display:block}.hc-ax{stroke:var(--border);stroke-width:1}.hc-ln{fill:none;stroke:var(--accent);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.hc-ar{fill:rgba(var(--accent-rgb),.16)}.hc-pt{fill:var(--bar);stroke:var(--accent);stroke-width:2;cursor:pointer}.hc-lx{display:flex;justify-content:space-between;font-size:.66rem;opacity:.65;margin-top:2px}' +
    '.hc-do{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.hc-do svg{width:128px;height:128px;flex:none}.hc-do circle{cursor:pointer}.hc-dt{font-size:15px;font-weight:700;fill:var(--text)}.hc-lg{flex:1;min-width:130px}.hc-lg div{display:grid;grid-template-columns:12px 1fr auto;gap:8px;align-items:center;font-size:.78rem;padding:3px 0;cursor:pointer}.hc-lg s{display:block;width:10px;height:10px;border-radius:3px}.hc-lg span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.hc-rg{display:flex;align-items:center;gap:14px;cursor:pointer}.hc-rg svg{width:110px;height:110px;flex:none}.hc-rt{stroke:rgba(var(--accent-rgb),.15)}.hc-rv{stroke:var(--accent)}.hc-rc b{display:block;font-size:1.5rem;color:var(--accent)}.hc-rc span{font-size:.76rem;opacity:.7}' +
    '.hc-tb{width:100%;border-collapse:collapse;font-size:.8rem}.hc-tb th{font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;opacity:.6;text-align:right;padding:4px 6px}.hc-tb th:first-child,.hc-tb td:first-child{text-align:left}.hc-tb td{padding:6px;border-top:1px solid var(--border);text-align:right}.hc-tb tbody tr{cursor:pointer}.hc-tb tbody tr:hover{background:rgba(var(--accent-rgb),.08)}.hc-tb td:first-child{max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.hc-cmp{cursor:pointer}.hc-cmp b{display:block;font-size:1.7rem;color:var(--accent)}.hc-d{display:inline-block;font-size:.8rem;font-weight:700;border:1px solid var(--border);border-radius:99px;padding:1px 10px;margin:2px 8px 2px 0}.hc-cmp i{font-style:normal;font-size:.76rem;opacity:.7}' +
    '@media(max-width:560px){.hc-do svg{width:104px;height:104px}.hc-cols{height:130px}}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  window.hubCharts = { draw: draw, icon: icon, SHAPES: SHAPES, shade: shade };
})();
