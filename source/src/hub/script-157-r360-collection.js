// ===== Round 360: Collection tab extras: set map (41/94/141/191), trophy shelf arrange + background (38/92), showcase PNG export (42/95/142/192). Local only, key hub_r360_cfg. =====
(function () {
  var W = window, D = document; if (W.hubR360) return;
  var KEY = 'hub_r360_cfg', CATS = [['ast', 'Asteroids'], ['liv', 'Rockets'], ['thm', 'Themes'], ['ttl', 'Titles'], ['abl', 'Abilities'], ['mlt', 'Moonlets'], ['gate', 'Portal skins'], ['gun', 'Gun skins']], RK = ['c', 'r', 'e', 'l', 'm'], RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' }, RC = { c: '154,164,178', r: '90,169,255', e: '179,107,255', l: '255,180,58', m: '255,90,122' };
  var BG = [['Night', '#04040a', '#0b0b1c'], ['Ember', '#0a0404', '#241010'], ['Forest', '#040a06', '#10241a'], ['Violet', '#07040f', '#1c1038']];
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cfg() { var o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} if (!Array.isArray(o.shelf)) o.shelf = []; if (typeof o.bg !== 'number') o.bg = 0; return o; }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function cap() { try { return [0, 3, 6, 9][W.hubR312tree.lv('f2')]; } catch (e) { return 0; } }
  function data() { var H = W.hubR312, s = H.shop(), its = H.items; var map = {}; CATS.forEach(function (c) { map[c[0]] = { c: 0, r: 0, e: 0, l: 0, m: 0, oc: 0, or: 0, oe: 0, ol: 0, om: 0 }; }); its.forEach(function (i) { var m = map[i.s]; if (!m || !RN[i.r]) return; m[i.r]++; if (s.own[i.id]) m['o' + i.r]++; }); return { map: map, own: s.own, by: H.byId }; }
  function shelfIds(o, d) { var cp = cap(); return o.shelf.filter(function (id) { return d.own[id] && d.by[id]; }).slice(0, cp); }
  function setMap(d) {
    var h = '<div class="r360-sm"><div class="r360-r r360-hd"><i></i>' + RK.map(function (k) { return '<b style="color:rgb(' + RC[k] + ')">' + ({c:'Com',r:'Rare',e:'Epic',l:'Leg',m:'Myth'})[k] + '</b>'; }).join('') + '</div>', to = 0, tn = 0;
    CATS.forEach(function (c) { var m = d.map[c[0]]; h += '<div class="r360-r"><i>' + c[1] + '</i>' + RK.map(function (k) { var n = m[k], o = m['o' + k]; to += o; tn += n; return '<span '+(n?'tabindex="0" role="button" aria-label="'+RN[k]+' '+c[1]+' '+o+' of '+n+'" data-map430="'+c[0]+' '+k+'"':'')+' class="' + (n && o === n ? 'full' : o ? 'part' : '') + '" style="--rc:' + RC[k] + '">' + (n ? o + '/' + n : '–') + '</span>'; }).join('') + '</div>'; });
    return '<div class="r312-xb col r360-w" data-r360w="1"><b>Set map</b> <span>' + to + ' of ' + tn + ' owned</span>' + h + '</div></div>';
  }
  function shelfBox(d, o) {
    var cp = cap(); if (!cp) return '<div class="r312-xb col r360-w"><b>Trophy shelf</b><span>Unlock the Trophy shelf skill to arrange items here.</span></div>';
    var ids = shelfIds(o, d), rest = Object.keys(d.own).filter(function (id) { return d.by[id] && ids.indexOf(id) < 0; }).sort(function (a, b) { return RK.indexOf(d.by[b].r) - RK.indexOf(d.by[a].r); }).slice(0, 30);
    var h = '<div class="r312-xb col r360-w"><b>Arrange shelf</b> <span>' + ids.length + ' of ' + cp + ' places</span><div class="r360-sh r360-bg' + o.bg + '">';
    h += ids.length ? ids.map(function (id, k) { var i = d.by[id]; return '<span class="r360-it" style="--rc:' + RC[i.r] + '"><em>' + esc(i.n) + '</em><button data-r360="l" data-i="' + k + '" aria-label="Move left">◀</button><button data-r360="r" data-i="' + k + '" aria-label="Move right">▶</button><button data-r360="x" data-i="' + k + '" aria-label="Remove">✕</button></span>'; }).join('') : '<span>Shelf is empty.</span>';
    h += '</div><div class="r360-bgs">' + BG.map(function (b, k) { return '<button class="r312-b' + (o.bg === k ? ' on' : '') + '" data-r360="bg" data-i="' + k + '">' + b[0] + '</button>'; }).join('') + '</div>';
    if (ids.length < cp && rest.length) h += '<div class="r360-add">' + rest.map(function (id) { var i = d.by[id]; return '<button class="r312-b" style="--rc:' + RC[i.r] + '" data-r360="a" data-i="' + id + '">+ ' + esc(i.n) + '</button>'; }).join('') + '</div>';
    return h + '</div>';
  }
  function exportBox() { return '<div class="r312-xb col r360-w"><b>Showcase</b> <span>Saves a picture of your shelf (or best items) and your set progress.</span><div><button class="r312-b" data-r360="png">Save showcase picture</button></div></div>'; }
  function build() { var d = data(), o = cfg(); return setMap(d) + shelfBox(d, o) + exportBox(); }
  function curTab() { var b = D.querySelector('#r312Shop .r312-tb.on'); return b ? b.textContent.trim() : ''; }
  function decorate() {
    var root = D.getElementById('r312Shop'); if (!root) return; var old = root.querySelector('.r360-host'); if (curTab() !== 'Collection') { if (old) old.remove(); return; }
    var d = data(), o = cfg(), key = JSON.stringify([Object.keys(d.own).length, o.shelf, o.bg, cap()]); if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    var w = D.createElement('div'); w.className = 'r360-host'; w.setAttribute('data-k', key); w.innerHTML = build(); var anchor = root.querySelector('.r312-xb') || root.querySelector('.r312-cat'); if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(w, anchor); else root.appendChild(w);
  }
  function pngItems(d, o) { var ids = shelfIds(o, d); if (!ids.length) ids = Object.keys(d.own).filter(function (id) { return d.by[id]; }).sort(function (a, b) { return RK.indexOf(d.by[b].r) - RK.indexOf(d.by[a].r); }).slice(0, 9); return ids.map(function (id) { return d.by[id]; }); }
  function exportPng() {
    var d = data(), o = cfg(), its = pngItems(d, o), Wd = 1200, cols = 3, rows = Math.max(1, Math.ceil(its.length / cols)), Hh = 220 + rows * 260 + 40, cv = D.createElement('canvas'); cv.width = Wd; cv.height = Hh; var x = cv.getContext('2d'), bg = BG[o.bg] || BG[0];
    var g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, bg[1]); g.addColorStop(1, bg[2]); x.fillStyle = g; x.fillRect(0, 0, Wd, Hh);
    x.fillStyle = '#fff'; x.font = '600 44px system-ui,sans-serif'; x.fillText('My showcase', 50, 80); var to = 0, tn = 0; CATS.forEach(function (c) { RK.forEach(function (k) { to += d.map[c[0]]['o' + k]; tn += d.map[c[0]][k]; }); }); x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '24px system-ui,sans-serif'; x.fillText(to + ' of ' + tn + ' looks collected', 50, 122);
    RK.forEach(function (k, n) { var t = 0, ow = 0; CATS.forEach(function (c) { t += d.map[c[0]][k]; ow += d.map[c[0]]['o' + k]; }); x.fillStyle = 'rgb(' + RC[k] + ')'; x.font = '20px system-ui,sans-serif'; x.fillText(RN[k] + ' ' + ow + '/' + t, 50 + n * 220, 170); });
    var t0 = performance.now() / 1000; its.forEach(function (it, n) { var cx = 50 + (n % cols) * 380, cy = 210 + Math.floor(n / cols) * 260, rc = RC[it.r] || RC.c; x.fillStyle = 'rgba(' + rc + ',.10)'; x.strokeStyle = 'rgba(' + rc + ',.55)'; x.lineWidth = 2; x.beginPath(); x.roundRect ? x.roundRect(cx, cy, 340, 230, 22) : x.rect(cx, cy, 340, 230); x.fill(); x.stroke();
      try { if (W.hubR349 && W.hubR349.paint && /^(ast|mlt|liv|gate)$/.test(it.s)) { x.save(); x.beginPath(); x.rect(cx, cy, 340, 170); x.clip(); W.hubR349.paint(x, it, cx + 170, cy + 88, 62, t0, { rot: 0.4 }); x.restore(); } } catch (e) {}
      x.fillStyle = '#fff'; x.font = '600 24px system-ui,sans-serif'; x.fillText(String(it.n).slice(0, 24), cx + 20, cy + 196); x.fillStyle = 'rgb(' + rc + ')'; x.font = '18px system-ui,sans-serif'; x.fillText(RN[it.r] || '', cx + 20, cy + 220); });
    cv.toBlob(function (b) { if (!b) return; var u = URL.createObjectURL(b), a = D.createElement('a'); a.href = u; a.download = 'showcase.png'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, 'image/png');
    return cv;
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r360]'); if (!b) return; e.stopPropagation(); var a = b.getAttribute('data-r360'), i = b.getAttribute('data-i'), o = cfg(), d = data(), ids = shelfIds(o, d), k = i | 0;
    if (a === 'png') { exportPng(); return; }
    if (a === 'bg') o.bg = k; else if (a === 'a') { if (ids.length < cap() && ids.indexOf(i) < 0) ids.push(i); o.shelf = ids; } else if (a === 'x') { ids.splice(k, 1); o.shelf = ids; } else if (a === 'l' && k > 0) { var t = ids[k]; ids[k] = ids[k - 1]; ids[k - 1] = t; o.shelf = ids; } else if (a === 'r' && k < ids.length - 1) { var t2 = ids[k]; ids[k] = ids[k + 1]; ids[k + 1] = t2; o.shelf = ids; }
    save(o); decorate();
  }, true);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r360) { r.__r360 = 1; var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 80); }).observe(r, { childList: true, subtree: true }); } decorate(); } catch (e) {} }, 700);
  W.hubR360 = { data: data, cfg: cfg, cap: cap, exportPng: exportPng, build: build, version: 1 };
})();
