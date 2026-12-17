// ===== Round 128: Dark mode switch + comfort switches (calm, quiet, compact, follow phone) + sync dot + haptics =====
(function () {
  'use strict';
  if (window.hubDark) return;
  var D = document, LK = 'hub_r128_look', CK = 'hub_r128_cfg';
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function cfg() { var c = {}; try { c = JSON.parse(lg(CK) || '{}') || {}; } catch (e) {} return { calm: !!c.calm, quiet: !!c.quiet, compact: !!c.compact, follow: !!c.follow, warm: c.warm !== false, dstyle: c.dstyle || 'vercel' }; }
  function setCfg(k, v) { var c = cfg(); c[k] = v; ls(CK, JSON.stringify(c)); apply(); }
  function sysDark() { try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } }
  function on() { var c = cfg(); return c.follow ? sysDark() : lg(LK) === 'dark'; }   // follow = the phone's own dark setting (never the time of day)
  function docs() { var a = [D]; ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.documentElement) a.push(d); } catch (e) {} }); return a; }
  function apply() {
    var c = cfg(), dk = on();
    docs().forEach(function (d) {
      var h = d.documentElement; if (dk) h.setAttribute('data-look', 'dark'); else h.removeAttribute('data-look');
      h.classList.toggle('r135-warm', dk && c.warm && c.dstyle === 'warm'); h.classList.toggle('r128-calm', c.calm); h.classList.toggle('r128-quiet', c.quiet); h.classList.toggle('r128-compact', c.compact);
      if (!d.__r128s) { d.__r128s = 1; var t = 0; d.addEventListener('scroll', function () { if (!h.hasAttribute('data-r128s')) h.setAttribute('data-r128s', '1'); clearTimeout(t); t = setTimeout(function () { h.removeAttribute('data-r128s'); }, 900); }, true); }   // an attribute, not a class: page observers watch class changes }
    });
    var b = D.getElementById('hbDark'); if (b) b.setAttribute('aria-pressed', dk ? 'true' : 'false');
    docs().forEach(function (d) { var f = d.getElementById('hbDarkF'); if (f) f.setAttribute('aria-pressed', dk ? 'true' : 'false'); });
    try { var m = D.querySelector('meta[name=theme-color]'); if (m) m.content = '#000000'; } catch (e) {}
  }
  function set(v) { ls(LK, v ? 'dark' : ''); if (cfg().follow) setCfg('follow', false); apply(); try { haptic(8); } catch (e) {} }
  function toggle() { set(!on()); }
  // ---------- haptics helper (9): respects Quiet mode and the rocket's vibration switch ----------
  function haptic(p) { try { if (cfg().quiet) return; var r = {}; try { r = JSON.parse(lg('hub_r126_cfg') || '{}') || {}; } catch (e) {} if (r.vib === false) return; if (navigator.vibrate) navigator.vibrate(p); else tick(); } catch (e) {} }
  var tk = null;
  function tick() { try { if (!tk) { tk = D.createElement('label'); tk.setAttribute('aria-hidden', 'true'); tk.style.cssText = 'position:fixed;left:-60px;top:-60px;width:1px;height:1px;opacity:0;pointer-events:none'; tk.innerHTML = '<input type="checkbox" switch>'; D.body.appendChild(tk); } tk.click(); } catch (e) {} }
  var ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor" stroke="none"/></svg>';
  function mountTop() {
    var right = D.getElementById('barRight'), pal = D.getElementById('hbPal'); if (!right || D.getElementById('hbDark')) return !!D.getElementById('hbDark'); if (!pal) return false;
    var b = D.createElement('button'); b.type = 'button'; b.id = 'hbDark'; b.className = 'hb-btn'; b.title = 'Dark mode'; b.setAttribute('aria-label', 'Dark mode'); b.innerHTML = '<span>' + ICON + '</span><span class="hb-lb">Dark mode</span>';
    b.addEventListener('click', toggle); right.insertBefore(b, pal); return true;
  }
  function mountFrame(id) {
    try { var f = D.getElementById(id), d = f && f.contentDocument; if (!d || !d.getElementById('themeToggle') || d.getElementById('hbDarkF')) return !!(d && d.getElementById('hbDarkF'));
      var t = d.getElementById('themeToggle'), b = d.createElement('button'); b.type = 'button'; b.id = 'hbDarkF'; b.className = 'theme-toggle'; b.title = 'Dark mode'; b.setAttribute('aria-label', 'Dark mode'); b.innerHTML = ICON; b.style.marginRight = '8px'; b.addEventListener('click', toggle);
      t.parentNode.insertBefore(b, t); return true; } catch (e) { return false; }
  }
  // dock / menu item (phone): "Dark mode"
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Dark mode', icon: '◐', fn: toggle });
  // ---------- sync dot (39) + offline counter (65) ----------
  var dot = null, offN = 0;
  function dotState() {
    if (!dot) { var bar = D.getElementById('barRight') || D.getElementById('bar'); if (!bar) return; dot = D.createElement('i'); dot.id = 'r128Dot'; dot.setAttribute('aria-hidden', 'true'); bar.insertBefore(dot, bar.firstChild); }
    var off = navigator.onLine === false, pill = D.getElementById('cloudPill'), tx = pill ? pill.textContent.toLowerCase() : '', busy = /sync(ing)?\b|saving|pull|push/.test(tx) && !/synced|up to date/.test(tx);
    var st = off ? 'off' : busy ? 'busy' : 'ok', tt = off ? 'Offline – saved on this device' + (offN ? ' (' + offN + ' waiting to sync)' : '') : busy ? 'Syncing…' : 'Synced';
    if (dot.getAttribute('data-s') !== st) dot.setAttribute('data-s', st); if (dot.title !== tt) dot.title = tt;   // only when it changed (no needless page mutations)
  }
  window.addEventListener('offline', function () { offN = 0; dotState(); }); window.addEventListener('online', function () { setTimeout(function () { offN = 0; dotState(); }, 3000); });
  D.addEventListener('click', function (e) { if (navigator.onLine === false && e.target.closest && e.target.closest('.btn-add,.qa-submit')) offN++; }, true);
  // ---------- Settings card ----------
  function sw(k, label, note) { var c = cfg(); return '<div class="st6-d" style="margin:8px 0 2px">' + label + (note ? ' <small>' + note + '</small>' : '') + '</div><div class="r101-days"><button type="button" data-r128="' + k + '" data-v="1" class="' + (c[k] ? 'on' : '') + '">On</button><button type="button" data-r128="' + k + '" data-v="0" class="' + (c[k] ? '' : 'on') + '">Off</button></div>'; }
  function card() { return '<h5>Look and comfort</h5><p class="st6-d">Dark mode, calm mode, quiet mode and density.</p><div class="st6-d" style="margin:8px 0 2px">Dark mode</div><div class="r101-days"><button type="button" data-r128="dark" data-v="1" class="' + (on() ? 'on' : '') + '">On</button><button type="button" data-r128="dark" data-v="0" class="' + (on() ? '' : 'on') + '">Off</button></div>' + sw('follow', 'Follow the phone\'s dark setting', '(never by time of day)') + sw('warm', 'Warm look', '(new Dark mode look \u2013 off = pure black and white)') + sw('calm', 'Calm mode', '(stars and particles hidden)') + sw('quiet', 'Quiet mode', '(no sounds, vibration, rocket or animations)') + sw('compact', 'Compact density'); }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = D.getElementById('r128Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r128Card'; c.className = 'r86-card r88-card'; c.innerHTML = card(); cards.appendChild(c); }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r128]'); if (!b) return; var k = b.getAttribute('data-r128'), v = b.getAttribute('data-v') === '1'; e.preventDefault();
    if (k === 'dark') set(v); else setCfg(k, v); var c = D.getElementById('r128Card'); if (c) c.innerHTML = card();
  }, true);
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (cfg().follow) apply(); }); } catch (e) {}
  apply(); var n = 0, iv = setInterval(function () { mountTop(); mountFrame('fDay'); mountFrame('fDeals'); apply(); if (++n > 30) clearInterval(iv); }, 700);
  setInterval(function () { if (!D.hidden) { place(); dotState(); } }, 1500);
  ['fDay', 'fDeals'].forEach(function (id) { var f = D.getElementById(id); if (f) f.addEventListener('load', function () { setTimeout(function () { mountFrame(id); apply(); }, 150); }); });
  window.hubDark = { on: on, set: set, toggle: toggle, cfg: cfg, setCfg: setCfg, haptic: haptic };
  window.hubHaptic = haptic;
})();

;
// ===== Round 128: one Undo / Redo for the last action (desktop + phone). Undo = the toast's own undo function; Redo = the data as it was before that undo. =====
(function () {
  'use strict';
  var K = window.hubKit; if (!K || K.__r128) return; K.__r128 = 1;
  var orig = K.undo, stack = [], redo = [], BAD = /^(hub_snaps|hub_hourly|hub_mirror|supabase|sb-|__|hub_install|hub_hb_|hub_hbfile)/;
  function snap() { var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (BAD.test(k)) continue; var v = localStorage.getItem(k); if (v != null && v.length < 3e6) o[k] = v; } } catch (e) {} return o; }
  function run(rec) {
    if (!rec || rec.done) return false; rec.done = true; var s = snap(); try { rec.fn(); } catch (e) {}
    var after = snap(), diff = {}; Object.keys(s).forEach(function (k) { if (after[k] !== s[k]) diff[k] = s[k]; });
    var i = stack.indexOf(rec); if (i >= 0) stack.splice(i, 1); if (Object.keys(diff).length) { redo.push({ msg: rec.msg, diff: diff }); if (redo.length > 20) redo.shift(); }
    return true;
  }
  function record(msg, fn, toast) {
    var rec = { msg: msg, fn: fn, done: false }; stack.push(rec); if (stack.length > 30) stack.shift(); redo.length = 0;
    if (toast) orig.call(K, msg, function () { run(rec); });
    return rec;
  }
  K.undo = function (msg, fn) { return record(msg, fn, true); };   // every existing undo toast is recorded too
  function undo() { for (var i = stack.length - 1; i >= 0; i--) if (!stack[i].done) { var m = stack[i].msg; if (run(stack[i])) { try { notice('Undone: ' + m); } catch (e) {} return true; } } return false; }
  function doRedo() {
    var r = redo.pop(); if (!r) return false; var cur = snap(), back = {};
    Object.keys(r.diff).forEach(function (k) { back[k] = cur[k]; try { localStorage.setItem(k, r.diff[k]); } catch (e) {} });
    stack.push({ msg: r.msg, fn: function () { Object.keys(back).forEach(function (k) { try { if (back[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, back[k]); } catch (e) {} }); setTimeout(function () { location.reload(); }, 50); }, done: false });
    setTimeout(function () { location.reload(); }, 60); return true;
  }
  function notice(t) { if (K.notice) K.notice(t); }
  window.hubR128 = { record: record, undo: undo, redo: doRedo, canUndo: function () { return stack.some(function (r) { return !r.done; }); }, canRedo: function () { return redo.length > 0; } };
})();
