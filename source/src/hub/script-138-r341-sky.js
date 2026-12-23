// ===== Round 341: "Sky" tab in the shop. Singularity (an hour with 3x the goal collapses the moon into a black hole; the day gets a badge), Day replay (any day as a 30 s film with a slider), Expedition (send a rocket away for 30 min, costs 50 shop points, loot depends on the entries made meanwhile). =====
(function () {
  var W = window, D = document; if (W.hubR341) return; var KE = 'hub_r341_exp', KS = 'hub_r341_sing';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rd(k, d) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : d; } catch (e) { return d; } }
  function wr(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fr() { try { var f = D.getElementById('fDay'); return f && f.contentWindow; } catch (e) { return null; } }
  function goal() { try { return Math.max(0, parseInt(localStorage.getItem('hub_r215_goal'), 10) || 0); } catch (e) { return 0; } }
  function info(k) { try { var w = fr(); return w && w.__r300 ? w.__r300.dayInfo(k) : null; } catch (e) { return null; } }
  function dayKeys() { try { var w = fr(), ds = w && (w.days || w.eval('typeof days !== "undefined" ? days : null')); return Object.keys(ds || {}).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort().reverse(); } catch (e) { return []; } }
  function hoursOf(k) { var i = info(k), o = []; if (!i) return o; Object.keys(i.hours).sort().forEach(function (hk) { var h = i.hours[hk]; if (h && h.n > 0) o.push({ hk: hk, n: h.n }); }); return o; }
  // Singularity: hours of a day that reached 3 x the goal (the goal must be set)
  function sing(k) { var g = goal(); if (g < 1) return []; return hoursOf(k).filter(function (h) { return h.n >= 3 * g; }).map(function (h) { return h.hk; }); }
  function hl(hk) { var m = /(\d{1,2})/.exec(hk); return m ? pad(+m[1]) + ':00' : hk; }
  function hnum(hk) { var m = /(\d{1,2})/.exec(hk); return m ? +m[1] : 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hsh(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // ---- drawing helpers shared by the live collapse and the replay
  function blackHole(c, x, y, R, f, now) {   // f 0..1: how far the moon has collapsed
    var r = R * (1 - 0.82 * f), rg = R * (0.9 + 0.7 * f);
    c.save(); c.translate(x, y);
    var g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, rg * 2.4); g.addColorStop(0, 'rgba(0,0,0,' + (0.9 * f) + ')'); g.addColorStop(0.3, 'rgba(255,170,90,' + (0.5 * f) + ')'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rg * 2.4, 0, 6.283); c.fill();
    if (r > 1) { c.fillStyle = '#000'; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill(); }
    c.rotate(now / 420); c.lineWidth = 2 + 3 * f; c.shadowColor = 'rgba(255,160,70,1)'; c.shadowBlur = 16; c.strokeStyle = 'rgba(255,200,130,' + (0.35 + 0.5 * f) + ')'; c.beginPath(); c.ellipse(0, 0, rg * 1.5, rg * 0.5, 0, 0, 6.283); c.stroke(); c.rotate(1.1); c.strokeStyle = 'rgba(255,120,60,' + (0.3 + 0.4 * f) + ')'; c.beginPath(); c.ellipse(0, 0, rg * 1.2, rg * 0.38, 0, 0, 6.283); c.stroke(); c.restore();
  }
  function moon(c, x, y, R, f) {
    if (f >= 0.98) return; c.save(); c.globalAlpha = 1 - f; c.translate(x, y); var g = c.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R); g.addColorStop(0, '#e9e9ef'); g.addColorStop(1, '#6e6e7c'); c.shadowColor = 'rgba(200,210,255,.6)'; c.shadowBlur = 30; c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * (1 - 0.7 * f), 0, 6.283); c.fill(); c.restore();
  }
  // ---- live collapse (once per day, when an hour reaches 3 x goal)
  var live = null, lcv = null;
  function moonRect() {
    try { var f = D.getElementById('fDay'), fr0 = f && f.getBoundingClientRect(), cw = f && f.contentDocument && f.contentDocument.getElementById('countdownWrap'); if (cw && fr0) { var r = cw.getBoundingClientRect(); if (r.width > 10 && r.bottom > 0 && r.top < innerHeight) return { x: r.left + fr0.left + r.width / 2, y: r.top + fr0.top + r.height / 2, R: Math.min(r.width, r.height) / 2 }; } } catch (e) {}
    var m = D.getElementById('r191Moon'); if (m) { var q = m.getBoundingClientRect(); if (q.width > 10) return { x: q.left + q.width / 2, y: q.top + q.height / 2, R: Math.min(q.width, q.height) / 2 }; }
    return { x: innerWidth / 2, y: Math.min(220, innerHeight / 3), R: 70 };
  }
  function playLive() {
    if (live) return; var cv = D.createElement('canvas'); cv.id = 'r341Live'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9'; cv.width = innerWidth; cv.height = innerHeight; D.body.appendChild(cv); lcv = cv; var c = cv.getContext('2d'), t0 = performance.now(), mr = moonRect(); live = true;
    (function fr1(now) { var t = (now - t0) / 7000; c.clearRect(0, 0, cv.width, cv.height); if (t >= 1) { cv.remove(); lcv = null; live = null; return; } var f = t < 0.35 ? t / 0.35 : t > 0.8 ? Math.max(0, (1 - t) / 0.2) : 1; mr = moonRect(); moon(c, mr.x, mr.y, mr.R, Math.min(1, f)); blackHole(c, mr.x, mr.y, mr.R, f, now); requestAnimationFrame(fr1); })(t0);
  }
  function liveCheck() { try { var k = today(), s = rd(KS, {}); if (s[k] || !sing(k).length) return; s[k] = 1; wr(KS, s); playLive(); } catch (e) {} }
  setInterval(liveCheck, 6000);
  // ---- Day replay overlay
  var ov = null, rp = null;
  function build(k) {
    var hs = hoursOf(k); if (!hs.length) return null; var g = goal(), first = hnum(hs[0].hk), last = hnum(hs[hs.length - 1].hk), span = Math.max(1, last - first + 1), ev = [], R = rng(hsh('replay' + k)), sg = {}; sing(k).forEach(function (h) { sg[hnum(h)] = 1; });
    hs.forEach(function (h) { var hn = hnum(h.hk), cap = Math.min(h.n, 60); for (var i = 0; i < cap; i++) ev.push({ t: ((hn - first) + (i + 0.5) / cap) / span, x: R(), h: hn }); });
    return { k: k, hs: hs, first: first, last: last, span: span, ev: ev, g: g, sg: sg, max: Math.max.apply(null, hs.map(function (h) { return h.n; })), sh: [0, 1, 2, 3, 4, 5, 6].map(function () { return { t: R(), x: R(), y: R() * 0.5 }; }) };
  }
  function frame(c, w, h, t, d, now) {   // t 0..1
    c.clearRect(0, 0, w, h); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); var r = rng(7); for (var i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.6) + ')'; c.fillRect(r() * w, r() * h * 0.8, 1.4, 1.4); }
    var mx = w / 2, my = h * 0.36, MR = Math.min(w, h) * 0.17, hn = d.first + Math.min(d.span - 1, Math.floor(t * d.span)), f = 0;
    d.hs.forEach(function (x) { var q = hnum(x.hk); if (d.sg[q]) { var a = (q - d.first) / d.span, b = (q - d.first + 1) / d.span; if (t >= a) f = Math.max(f, t < b ? Math.min(1, (t - a) / (b - a) * 3) : Math.max(0, 1 - (t - b) * d.span * 0.6)); } });
    moon(c, mx, my, MR, f); if (f > 0) blackHole(c, mx, my, MR, f, now);
    var FL = 0.045; d.ev.forEach(function (e) { var u = (t - e.t) / FL; if (u < 0 || u > 1.25) return; var sx = w * (0.15 + 0.7 * e.x), sy = h * 0.8, p = Math.min(1, u), x = sx + (mx - sx) * p, y = sy + (my - sy) * p; if (u <= 1) { c.save(); c.translate(x, y); c.rotate(Math.atan2(my - sy, mx - sx) + Math.PI / 2); c.shadowColor = 'rgba(255,170,80,.9)'; c.shadowBlur = 10; c.fillStyle = '#e8e8f0'; c.beginPath(); c.moveTo(0, -9); c.lineTo(5, 6); c.lineTo(-5, 6); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,150,60,.9)'; c.beginPath(); c.moveTo(-3, 6); c.lineTo(3, 6); c.lineTo(0, 6 + 8 + 4 * Math.sin(now / 50)); c.fill(); c.restore(); } else { var a = 1 - (u - 1) / 0.25; c.strokeStyle = 'rgba(255,220,160,' + a + ')'; c.lineWidth = 2; c.beginPath(); c.arc(mx, my, MR * (1 + (u - 1) * 1.2), 0, 6.283); c.stroke(); } });
    d.hs.forEach(function (x, i) { if (d.g > 0 && x.n >= d.g) { var s = d.sh[i % d.sh.length], a = (hnum(x.hk) - d.first + 0.2) / d.span, u = (t - a) / 0.06; if (u > 0 && u < 1) { c.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(w * (0.2 + s.x * 0.7) - u * 120, h * s.y * 0.8 + u * 60); c.lineTo(w * (0.2 + s.x * 0.7) - u * 120 + 50, h * s.y * 0.8 + u * 60 - 25); c.stroke(); } } });
    var bx = w * 0.08, bw = w * 0.84, by = h * 0.86, bh = h * 0.1, n = d.span, cw = bw / n; for (var j = 0; j < n; j++) { var q = d.first + j, row = d.hs.filter(function (z) { return hnum(z.hk) === q; })[0], v = row ? row.n : 0, tt = (j + 1) / n, show = Math.max(0, Math.min(1, (t - j / n) / (1 / n))); c.fillStyle = d.sg[q] ? 'rgba(255,170,90,.9)' : 'rgba(180,200,255,.75)'; var bh2 = bh * (v / d.max) * show; c.fillRect(bx + j * cw + cw * 0.15, by + bh - bh2, cw * 0.7, bh2); }
    c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '600 ' + Math.round(Math.min(w, h) * 0.04) + 'px Sora,system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(d.k + '  ' + pad(hn) + ':00' + (f > 0.5 ? '  Singularity' : ''), w / 2, h * 0.1);
  }
  function openReplay(k) {
    var d = build(k); if (!d) return; closeReplay(); ov = D.createElement('div'); ov.id = 'r341Rp'; ov.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:#000;display:flex;flex-direction:column';
    ov.innerHTML = '<canvas style="flex:1;min-height:0;width:100%"></canvas><div style="display:flex;gap:10px;align-items:center;padding:10px 14px calc(14px + env(safe-area-inset-bottom));"><button type="button" data-p="1" style="min-width:72px;height:38px;border-radius:12px;background:#0a0a0a;color:#fff;border:0;box-shadow:0 0 12px rgba(255,255,255,.18)">Pause</button><input type="range" min="0" max="1000" value="0" style="flex:1;accent-color:#ff8c28"><button type="button" data-x="1" style="min-width:72px;height:38px;border-radius:12px;background:#0a0a0a;color:#fff;border:0;box-shadow:0 0 12px rgba(255,255,255,.18)">Close</button></div>';
    D.body.appendChild(ov); var cv = ov.querySelector('canvas'), sl = ov.querySelector('input'), pb = ov.querySelector('[data-p]'), c = cv.getContext('2d'); rp = { d: d, t: 0, play: true, last: performance.now(), raf: 0 };
    function fit() { var r = cv.getBoundingClientRect(), q = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(r.width * q); cv.height = Math.round(r.height * q); c.setTransform(q, 0, 0, q, 0, 0); cv._w = r.width; cv._h = r.height; } fit(); rp.fit = fit; W.addEventListener('resize', fit);
    sl.addEventListener('input', function () { rp.t = sl.value / 1000; rp.play = false; pb.textContent = 'Play'; });
    pb.addEventListener('click', function () { if (rp.t >= 1) rp.t = 0; rp.play = !rp.play; pb.textContent = rp.play ? 'Pause' : 'Play'; });
    ov.querySelector('[data-x]').addEventListener('click', closeReplay);
    (function loop(now) { if (!rp) return; if (rp.play) { rp.t += (now - rp.last) / 30000; if (rp.t >= 1) { rp.t = 1; rp.play = false; pb.textContent = 'Play'; } } rp.last = now; sl.value = Math.round(rp.t * 1000); frame(c, cv._w, cv._h, rp.t, rp.d, now); rp.raf = requestAnimationFrame(loop); })(performance.now());
  }
  function closeReplay() { if (rp) { cancelAnimationFrame(rp.raf); W.removeEventListener('resize', rp.fit); } rp = null; if (ov) ov.remove(); ov = null; }
  // ---- Expedition
  var EXP_MS = 30 * 60000, EXP_COST = 50;
  function total(k) { var i = info(k); return i ? i.n : 0; }
  function expState() { return rd(KE, {}); }
  function expStart() { var s = expState(); if (s.on) return false; try { if (!W.hubR312 || !W.hubR312.spend || !W.hubR312.spend(EXP_COST)) return false; } catch (e) { return false; } wr(KE, { on: 1, t: Date.now(), n0: total(today()), day: today() }); return true; }
  function expCollect() {
    var s = expState(); if (!s.on || Date.now() - s.t < EXP_MS) return null; var diff = Math.max(0, total(s.day) - s.n0), pts = 30 + 8 * Math.min(diff, 21), crate = diff >= 20 ? 'e' : diff >= 10 ? 'r' : '';
    try { W.hubR312.spend(-pts); if (crate && W.hubR312crates) W.hubR312crates.give(crate); } catch (e) {} var o = { on: 0, last: { pts: pts, crate: crate, n: diff, t: Date.now() } }; wr(KE, o); return o.last;
  }
  function mm(ms) { var m = Math.max(0, Math.ceil(ms / 60000)); return m + ' min'; }
  // ---- tab
  var RC = 'border-radius:16px;padding:14px;background:#050505;box-shadow:0 0 16px rgba(255,255,255,.07);margin:0 0 12px';
  function html() {
    var h = '<div style="padding:4px 2px 16px;display:grid;gap:12px">', s = expState(), left = s.on ? Math.max(0, EXP_MS - (Date.now() - s.t)) : 0;
    h += '<div style="' + RC + '"><b>Expedition</b><div style="opacity:.75;margin:6px 0 10px">Send a rocket away for 30 minutes (' + EXP_COST + ' points). It comes back with loot that depends on the entries you make meanwhile: 30 points + 8 per entry (up to 21), a Rare crate at 10 entries, an Epic crate at 20.</div>';
    if (s.on && left > 0) h += '<div>Rocket away, back in ' + mm(left) + '.</div>'; else if (s.on) h += '<button class="r312-b" data-a="rp_collect">Collect loot</button>'; else { h += '<button class="r312-b" data-a="rp_exp">Send rocket (' + EXP_COST + ' points)</button>'; if (s.last) h += '<div style="opacity:.75;margin-top:8px">Last trip: ' + s.last.n + ' entries, +' + s.last.pts + ' points' + (s.last.crate ? ', ' + (s.last.crate === 'e' ? 'Epic' : 'Rare') + ' crate' : '') + '.</div>'; }
    h += '</div><div style="' + RC + '"><b>Days</b><div style="opacity:.75;margin:6px 0 10px">Replay a day as a 30 s film. A Singularity badge marks a day where an hour reached 3 times the goal' + (goal() < 1 ? ' (set an hourly goal first).' : '.') + '</div>';
    var ks = dayKeys().slice(0, 21), any = 0; ks.forEach(function (k) { var i = info(k); if (!i || !i.n) return; any = 1; var sg = sing(k).length; h += '<div style="display:flex;align-items:center;gap:10px;padding:6px 0"><span style="flex:1">' + esc(k) + ' · ' + i.n + ' entries' + (sg ? ' <span style="color:#ffb43a;border:1px solid #ffb43a;border-radius:10px;padding:1px 8px;margin-left:6px;font-size:.85em">Singularity' + (sg > 1 ? ' x' + sg : '') + '</span>' : '') + '</span><button class="r312-b" data-a="rp_play" data-i="' + esc(k) + '">Replay</button></div>'; });
    if (!any) h += '<div style="opacity:.6">No days with entries yet.</div>'; return h + '</div></div>';
  }
  function act(a, i) { if (a === 'rp_play') openReplay(i); else if (a === 'rp_exp') expStart(); else if (a === 'rp_collect') { var r = expCollect(); if (r) { try { W.hubR341.lastLoot = r; } catch (e) {} } } }

  // ---- Raid defence (R341): every goal hour reached sends a wave of n + n x n hostile rocks and ships at the moon (n = goals reached that day, at most 40 at once). Destroy them by tapping / clicking them or by hitting them with the flying asteroid. No penalty; each kill pays shop points.
  var KR = 'hub_r341_raid', rcv = null, rcx = null, foes = [], rraf = 0, bursts = [], rewardAcc = 0, hostile = { sent: 0, killed: 0, hit: 0 };
  function raidSize(n) { return Math.min(40, n + n * n); }
  function ensureR() { if (rcv) return; rcv = D.createElement('canvas'); rcv.id = 'r341Raid'; rcv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9'; D.body.appendChild(rcv); rcx = rcv.getContext('2d'); rsz(); W.addEventListener('resize', rsz); }
  function rsz() { if (!rcv) return; var d = Math.min(2, W.devicePixelRatio || 1); rcv.width = Math.round(innerWidth * d); rcv.height = Math.round(innerHeight * d); rcx.setTransform(d, 0, 0, d, 0, 0); }
  function startRaid(n) {
    var cnt = raidSize(n), R = rng(hsh('raid' + today() + n)); ensureR(); var shipsN = Math.floor(cnt / 2);
    for (var i = 0; i < cnt; i++) { var side = Math.floor(R() * 3), x = side === 0 ? -30 : side === 1 ? innerWidth + 30 : R() * innerWidth, y = side === 2 ? innerHeight + 30 : R() * innerHeight * 0.9, ship = i < shipsN; foes.push({ x: x, y: y, ship: ship, sp: (ship ? 55 : 38) + R() * 25, ph: R() * 6.28, rot: R() * 6.28, delay: i * 350, hp: 1, stop: ship ? 150 + R() * 60 : 0, shot: 0, born: performance.now() }); }
    hostile.sent += cnt; if (!rraf) rraf = requestAnimationFrame(rloop);
  }
  function kill(f, now) { if (f.dead) return; f.dead = 1; hostile.killed++; bursts.push({ x: f.x, y: f.y, t: now || performance.now(), ship: f.ship }); rewardAcc += f.ship ? 3 : 2; if (!foes.some(function (q) { return !q.dead && !q.gone; })) rewardAcc += 5; }   // clearing a whole wave: +5
  function payout() { var n = Math.floor(rewardAcc); if (n > 0) { rewardAcc -= n; try { W.hubR312 && W.hubR312.spend(-n); } catch (e) {} } }
  function rloop(now) {
    rraf = 0; if (!rcx) return; rcx.clearRect(0, 0, innerWidth, innerHeight); var mr = moonRect(), ab = null; try { ab = W.hubR269a && W.hubR269a.b && W.hubR269a.b(); if (ab && ab.mode !== 'fly') ab = null; } catch (e) { ab = null; }
    foes.forEach(function (f) {
      if (f.dead || f.gone) return; if (now - f.born < f.delay) return; var dx = mr.x - f.x, dy = mr.y - f.y, d = Math.hypot(dx, dy) || 1, dt = 0.016;
      if (!(f.ship && d < f.stop + mr.R)) { f.x += dx / d * f.sp * dt; f.y += dy / d * f.sp * dt; } else if (now - f.shot > 1400) { f.shot = now; bursts.push({ x: f.x + dx / d * 20, y: f.y + dy / d * 20, t: now, bolt: { tx: mr.x, ty: mr.y } }); }
      f.rot += dt * (f.ship ? 0 : 1.5);
      if (d < mr.R * 0.9) { f.gone = 1; hostile.hit++; bursts.push({ x: f.x, y: f.y, t: now, hitMoon: 1 }); if (!foes.some(function (q) { return !q.dead && !q.gone; })) rewardAcc += 5; return; }
      if (ab && Math.hypot(ab.x - f.x, ab.y - f.y) < (ab.rr || 14) + 16) kill(f, now);
      var c = rcx; c.save(); c.translate(f.x, f.y); c.shadowColor = 'rgba(255,60,70,.9)'; c.shadowBlur = 14;
      if (f.ship) { c.rotate(Math.atan2(dy, dx)); c.fillStyle = '#12090a'; c.strokeStyle = 'rgba(255,70,80,.95)'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -10); c.lineTo(-5, 0); c.lineTo(-10, 10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,70,80,.95)'; c.beginPath(); c.arc(4, 0, 2.4, 0, 6.283); c.fill(); }
      else { c.rotate(f.rot); c.fillStyle = '#1a1010'; c.strokeStyle = 'rgba(255,90,70,.9)'; c.lineWidth = 2; c.beginPath(); for (var k = 0; k < 9; k++) { var a = k / 9 * 6.283, r = 11 + ((k * 7 + Math.round(f.ph * 3)) % 5); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
      c.restore();
    });
    bursts = bursts.filter(function (b) { var u = Math.max(0, (now - b.t) / (b.bolt ? 350 : 500)); if (u >= 1) return false; var c = rcx; c.save(); if (b.bolt) { c.strokeStyle = 'rgba(255,80,90,' + (1 - u) + ')'; c.lineWidth = 3; c.shadowColor = 'rgba(255,60,70,1)'; c.shadowBlur = 10; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + (b.bolt.tx - b.x) * u * 0.5, b.y + (b.bolt.ty - b.y) * u * 0.5); c.stroke(); } else { c.strokeStyle = (b.hitMoon ? 'rgba(255,200,120,' : 'rgba(255,255,255,') + (1 - u) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, 6 + u * (b.ship ? 40 : 28), 0, 6.283); c.stroke(); } c.restore(); return true; });
    foes = foes.filter(function (f) { return !f.dead && !f.gone; }); payout();
    if (foes.length || bursts.length) rraf = requestAnimationFrame(rloop); else rcx.clearRect(0, 0, innerWidth, innerHeight);
  }
  function foeAt(x, y) { var best = null, bd = 30; foes.forEach(function (f) { if (f.dead || f.gone) return; var d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } }); return best; }
  function raidHit(e, off) { if (!foes.length) return false; var f = foeAt(e.clientX + off[0], e.clientY + off[1]); if (!f) return false; kill(f); e.stopPropagation(); e.preventDefault(); if (!rraf) rraf = requestAnimationFrame(rloop); return true; }
  function wireRaid(doc) { if (doc.__r341r) return; doc.__r341r = 1; doc.addEventListener('pointerdown', function (e) { var o = [0, 0]; try { var fe = doc.defaultView.frameElement; if (fe) { var r = fe.getBoundingClientRect(); o = [r.left, r.top]; } } catch (x) {} raidHit(e, o); }, true); }
  function wireRaids() { wireRaid(D); try { [].forEach.call(D.querySelectorAll('iframe'), function (f) { try { if (f.contentDocument && f.contentDocument.body) wireRaid(f.contentDocument); } catch (e) {} }); } catch (e) {} }
  wireRaids(); setInterval(wireRaids, 2000);
  function raidCheck() {   // a new goal hour today = a new wave
    try { var k = today(), i = info(k); if (!i) return; var n = i.goal | 0, s = rd(KR, {}); if (s.day !== k) s = { day: k, n: 0 }; if (n > s.n) { s.n = n; wr(KR, s); startRaid(n); } else if (s.day !== (rd(KR, {}).day)) wr(KR, s); } catch (e) {}
  }
  setInterval(raidCheck, 4000);
    W.hubR341 = { raid: startRaid, raidSize: raidSize, foes: function () { return foes; }, kill: kill, raidStats: function () { return hostile; }, raidCheck: raidCheck, html: html, act: act, sing: sing, hours: hoursOf, replay: openReplay, closeReplay: closeReplay, live: playLive, liveCheck: liveCheck, expStart: expStart, expCollect: expCollect, expState: expState, replayState: function () { return rp; }, build: build };
})();
