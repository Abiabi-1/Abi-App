// ===== Round 364: wingmen formation (Wingmen) and missile launch side (Missiles) chosen in the tree panel. Key hub_r364_cfg (local); read by script-125 at every launch. =====
(function () {
  var W = window, D = document; if (W.hubR364) return;
  var KC = 'hub_r364_cfg', FORM = [['line', 'Line'], ['vee', 'V shape'], ['file', 'Single file'], ['wide', 'Wide line']], SIDE = [['both', 'Both sides'], ['left', 'Left'], ['right', 'Right'], ['bottom', 'From below']];
  function cfg() { try { var o = JSON.parse(localStorage.getItem(KC) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function set(k, v) { var o = cfg(); o[k] = v; try { localStorage.setItem(KC, JSON.stringify(o)); } catch (e) {} }
  function lv(i) { try { return W.hubR312tree.rawLv ? W.hubR312tree.rawLv(i) : W.hubR312tree.lv(i); } catch (e) { return 0; } }
  function html(sel) {
    var c = cfg(), L = lv(sel); if (!L) return '';
    if (sel === 'r4') { if (L < 2) return '<div class="r364-w r355-ov r118-box"><b>Formation</b> <span>With layer II (3 wingmen) you can choose the formation.</span></div>'; return '<div class="r364-w r355-ov r118-box"><b>Formation</b> <span>How the wingmen fly beside the rocket.</span><div class="r361-b">' + FORM.map(function (f) { return '<button class="r312-b' + ((c.form || 'line') === f[0] ? ' on' : '') + '" data-r364="form" data-v="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div></div>'; }
    if (sel === 'r5') return '<div class="r364-g"><div class="r364-w r355-ov r118-box"><b>Target</b> <span>Moon (default) or the moonlets of today (falls back to the moon when there are none).</span><div class="r361-b">' + [['moon', 'Moon'], ['moonlets', 'Moonlets']].map(function (f) { return '<button class="r312-b' + ((c.tgt || 'moon') === f[0] ? ' on' : '') + '" data-r364="tgt" data-v="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div></div><div class="r364-w r355-ov r118-box"><b>Launch side</b> <span>Where the missiles come from.</span><div class="r361-b">' + SIDE.map(function (f) { return '<button class="r312-b' + ((c.side || 'both') === f[0] ? ' on' : '') + '" data-r364="side" data-v="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div></div></div>';
    return '';
  }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), sel = nd ? nd.getAttribute('data-i') : ''; var old = tp.querySelector('.r364-w');
    var c = cfg(), key = sel + '|' + lv(sel) + '|' + c.form + '|' + c.side + '|' + c.tgt; if (old && old.getAttribute('data-k') === key) return; if (old) old.remove(); if (sel !== 'r4' && sel !== 'r5') return; var h = html(sel); if (!h) return; var w = D.createElement('div'); w.innerHTML = h; var el = w.firstChild; el.setAttribute('data-k', key); el.classList.add('r364-w'); tp.appendChild(el);
  }
  // lean mode (brief 52): lighter effects always, same switch the crash net uses (html.r348lean); takes effect after the next start
  function leanOn() { try { return localStorage.getItem('hub_r364_lean') === '1'; } catch (e) { return false; } }
  function leanBox() { return '<div class="r364-ln r355-ov r118-box"><b>Light effects</b> <span>' + (leanOn() ? 'On: heavy effects stay reduced (starts lighter after a restart).' : 'Off: full effects.') + '</span> <button class="r312-b' + (leanOn() ? ' on' : '') + '" data-r364="lean" data-v="' + (leanOn() ? '0' : '1') + '">' + (leanOn() ? 'Switch off' : 'Switch on') + '</button></div>'; }
  function decLean() { var r = D.getElementById('r312Shop'); if (!r) return; var old = r.querySelector('.r364-ln'), tr = r.querySelector('.r312-tp') || r.querySelector('.r312-sky, .r312-tree'); if (!tr) { return; } var want = String(leanOn()); if (old && old.getAttribute('data-k') === want) return; if (old) old.remove(); var w = D.createElement('div'); w.innerHTML = leanBox(); var el = w.firstChild; el.setAttribute('data-k', want); tr.parentNode.appendChild(el); }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r364]'); if (!b) return; e.stopPropagation(); var t = b.getAttribute('data-r364'); if (t === 'lean') { try { localStorage.setItem('hub_r364_lean', b.getAttribute('data-v')); } catch (e1) {} decLean(); return; } set(t, b.getAttribute('data-v')); decorate(); }, true);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r364) { r.__r364 = 1; var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); decLean(); } catch (e) {} }, 80); }).observe(r, { childList: true, subtree: true }); } decorate(); decLean(); } catch (e) {} }, 700);
  W.hubR364 = { cfg: cfg, set: set, FORM: FORM, SIDE: SIDE, leanOn: leanOn, version: 1 };
})();
