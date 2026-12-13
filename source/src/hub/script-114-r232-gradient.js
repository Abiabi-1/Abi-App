// ===== R232: second colour of the custom palette = gradient partner of the first colour, only where the first colour is painted =====
// Reads the page's own style sheets and writes an override sheet (#r232g) in which every gradient / glow / solid fill / shadow list that is painted in the first colour
// runs from the first colour to the second one instead. Nothing in the original sheets is changed; with no second colour the override sheet does not exist.
(function () {
  'use strict';
  var FAM = { 't1': 'b', 'accent': 'b', 'btn1': 'b', 't2': 'l', 't4': 'l', 't0': 'd', 't3': 'd', 'accent2': 'd', 'btn2': 'd' };
  var TOK = /var\(\s*--(t[0-4]|accent2|accent|btn[12])-rgb(?:\s*,[^)]*)?\)|var\(\s*--(t[0-4]|accent2|accent|btn[12])(?:\s*,[^)]*)?\)/g;
  function famOf(m) { var n = (m[1] || m[2]).replace(/^btn1$/, 'btn1'); return FAM[n === 'accent2' ? 'accent2' : n]; }
  function mixTok(m, k, n) { var f = FAM[m[1] || m[2]]; if (!f) return m[0]; var q = n > 1 ? Math.round(k / (n - 1) * 4) : 0, v = '--mx' + f + q + '-rgb'; return m[1] ? 'var(' + v + ')' : 'rgb(var(' + v + '))'; }
  // replace first-colour tokens inside ONE list (a gradient call or a comma list of shadows): k-th of n tokens gets the k/(n-1) mix of first -> second
  function mixList(txt) {
    var ms = [], m; TOK.lastIndex = 0; while ((m = TOK.exec(txt))) ms.push({ i: m.index, s: m[0], m: [m[0], m[1], m[2]] });
    if (ms.length < 2) return txt; var out = '', at = 0;
    ms.forEach(function (x, k) { out += txt.slice(at, x.i) + mixTok(x.m, k, ms.length); at = x.i + x.s.length; });
    return out + txt.slice(at);
  }
  function endOf(s, i) { var d = 0; for (var j = i; j < s.length; j++) { var c = s[j]; if (c === '(') d++; else if (c === ')') { d--; if (d === 0) return j; } } return s.length - 1; }
  function xGradients(v) {
    var re = /(?:repeating-)?(?:linear|radial|conic)-gradient\(/g, out = '', at = 0, m, hit = 0;
    while ((m = re.exec(v))) { var st = m.index, en = endOf(v, st + m[0].length - 1), g = v.slice(st, en + 1), g2 = mixList(g); if (g2 !== g) hit = 1; out += v.slice(at, st) + g2; at = en + 1; re.lastIndex = en + 1; }
    return hit ? out + v.slice(at) : '';
  }
  function splitTop(s, ch) { var o = [], d = 0, b = 0, a = 0; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if (c === ch && d === 0) { o.push(s.slice(a, i)); a = i + 1; } } o.push(s.slice(a)); return o; }
  function bump(sel) {   // more specific than the original: html[data-grad][data-grad] ...
    sel = sel.trim(); if (/(^|[^(])\[data-theme\s*=\s*["']?light/.test(sel.replace(/:not\(\[data-theme\s*=\s*["']?light["']?\]\)/g, ''))) return '';
    var m = sel.match(/^(html|:root)(?![\w-])/); if (m) return m[1] + '[data-grad][data-grad]' + sel.slice(m[1].length);
    return 'html[data-grad][data-grad] ' + sel;
  }
  var PLAIN = /^\s*(?:var\(\s*--(?:t[0-4]|accent2?|btn[12])\s*(?:,[^)]*)?\)|rgba?\(\s*var\(\s*--t[0-4]-rgb(?:\s*,[^)]*)?\)\s*(?:,\s*[\d.]+\s*)?\))\s*$/;
  function solidGrad(v) { var a = v.trim(), m, f; TOK.lastIndex = 0; m = TOK.exec(a); if (!m) return ''; f = FAM[m[1] || m[2]]; if (!f) return ''; var c0 = a.replace(TOK, function (x, p1, p2) { return p1 ? 'var(--mx' + f + '0-rgb)' : 'rgb(var(--mx' + f + '0-rgb))'; }), c1 = a.replace(TOK, function (x, p1, p2) { return p1 ? 'var(--mx' + f + '4-rgb)' : 'rgb(var(--mx' + f + '4-rgb))'; }); return 'linear-gradient(135deg,' + c0 + ',' + c1 + ')'; }
  // box-shadow list: 2+ first-colour shadows run first -> second; one plain glow (x offset 0) is split into a first-colour half (left) and a second-colour half (right)
  // each half of a split glow carries about half the strength, so the two together are as strong as the one glow was (no brighter rim)
  function half(c) { return c.replace(/,\s*(\d*\.?\d+)\s*\)\s*$/, function (x, a) { return ',' + (+(parseFloat(a) * 0.55).toFixed(3)) + ')'; }); }
  function shadows(sh) {
    var items = splitTop(sh, ','), n = 0; items.forEach(function (it) { TOK.lastIndex = 0; if (TOK.test(it)) n++; }); TOK.lastIndex = 0;
    if (n >= 2) return mixList(sh);
    var out = [], hit = 0;
    items.forEach(function (it) {
      TOK.lastIndex = 0; if (!TOK.test(it)) { out.push(it); return; } TOK.lastIndex = 0;
      var m = it.trim().match(/^(inset\s+)?(-?[\d.]+)(px)?\s+(-?[\d.]+)(px)?\s+([\d.]+px)(?:\s+(-?[\d.]+px))?\s+(.+)$/);
      if (!m || parseFloat(m[2]) !== 0) { out.push(it); return; }
      var blur = parseFloat(m[6]), k = Math.max(1, Math.min(4, Math.round(blur / 8))), rest = (m[7] ? ' ' + m[7] : ''), col = m[8], ins = m[1] || '';
      var c0 = col.replace(TOK, function (x, a, b) { var f = FAM[a || b]; return a ? 'var(--mx' + f + '0-rgb)' : 'rgb(var(--mx' + f + '0-rgb))'; }), c4 = col.replace(TOK, function (x, a, b) { var f = FAM[a || b]; return a ? 'var(--mx' + f + '4-rgb)' : 'rgb(var(--mx' + f + '4-rgb))'; });
      out.push(ins + (-k) + 'px ' + m[4] + 'px ' + m[6] + rest + ' ' + half(c0), ins + k + 'px ' + m[4] + 'px ' + m[6] + rest + ' ' + half(c4)); hit = 1;
    });
    return hit ? out.join(',') : '';
  }
  // declarations of one rule body (parsed from the style sheet's own text: the CSS object model hides shorthands that hold var())
  function declsOf(body) {
    var o = {}; splitTop(body, ';').forEach(function (x) { var k = x.indexOf(':'); if (k < 0) return; var n = x.slice(0, k).trim().toLowerCase(), v = x.slice(k + 1).replace(/!important\s*$/i, '').trim(); if (n === 'background' || n === 'background-image' || n === 'background-color' || n === 'box-shadow') o[n] = v; });
    return o;
  }
  // the image of every layer of a background shorthand (position / size / clip stay with the original rule); '' when a layer is not a plain image
  function imagesOf(v) {
    var out = [], ok = true;
    splitTop(v, ',').forEach(function (L) {
      L = L.trim(); var m = L.match(/^(?:(?:repeating-)?(?:linear|radial|conic)-gradient\()/);
      if (m) { out.push(L.slice(0, endOf(L, m[0].length - 1) + 1)); return; }
      var u = L.match(/^(url\([^)]*\)|var\(\s*--(?:gly|fil)\s*\)|none)/); if (u) { out.push(u[1]); return; } ok = false;
    });
    return ok ? out.join(',') : '';
  }
  function ruleDecl(body) {
    var D = declsOf(body), d = [], bg = D['background'] || '', bgi = D['background-image'] || '', bgc = D['background-color'] || '', sh = D['box-shadow'] || '';
    if (bg && TOK.test(bg)) { TOK.lastIndex = 0; var x = xGradients(bg); if (x) { var im = imagesOf(x); if (im) d.push('background-image:' + im + '!important'); } else if (PLAIN.test(bg)) { var g = solidGrad(bg); if (g) d.push('background-image:' + g + '!important'); } }
    TOK.lastIndex = 0;
    if (bgi && TOK.test(bgi)) { TOK.lastIndex = 0; var y = xGradients(bgi); if (y) d.push('background-image:' + y + '!important'); }
    TOK.lastIndex = 0;
    if (bgc && !bg && !bgi && PLAIN.test(bgc)) { var g2 = solidGrad(bgc); if (g2) d.push('background-image:' + g2 + '!important'); }
    TOK.lastIndex = 0;
    if (sh && TOK.test(sh)) { TOK.lastIndex = 0; var z = shadows(sh); if (z && z !== sh) d.push('box-shadow:' + z + '!important'); }
    TOK.lastIndex = 0; return d.join(';');
  }
  // tiny CSS reader: rules, @media / @supports blocks (nested), everything else (@keyframes, @font-face, @import ...) skipped
  function parse(css, out, depth) {
    var i = 0, n = css.length;
    while (i < n) {
      var a = css.indexOf('{', i); if (a < 0) break; var head = css.slice(i, a).trim(), d = 1, j = a + 1;
      while (j < n && d > 0) { var c = css.charCodeAt(j); if (c === 123) d++; else if (c === 125) d--; j++; }
      var body = css.slice(a + 1, j - 1); i = j;
      var semi = head.lastIndexOf(';'); if (semi >= 0) head = head.slice(semi + 1).trim();   // drop preceding @import / @charset
      if (!head) continue;
      if (head.charAt(0) === '@') { if (/^@(media|supports)\b/i.test(head) && depth < 3) { var inner = []; parse(body, inner, depth + 1); if (inner.length) out.push(head + '{' + inner.join('') + '}'); } continue; }
      var cs = ruleDecl(body); if (!cs) continue;
      var sels = splitTop(head, ',').map(bump).filter(Boolean); if (!sels.length) continue;
      out.push(sels.join(',') + '{' + cs + '}');
    }
  }
  window.__r232Css = function (doc) {
    var out = [];
    try { var nodes = doc.querySelectorAll('style'); for (var i = 0; i < nodes.length; i++) { var nd = nodes[i]; if (nd.id === 'r232g') continue; var t = nd.textContent || ''; if (t.indexOf('--t') < 0 && t.indexOf('--accent') < 0 && t.indexOf('--btn') < 0) continue; parse(t.replace(/\/\*[\s\S]*?\*\//g, ''), out, 0); } } catch (e) {}
    return out.join('\n');
  };
})();
