// ===== Round 352: entry-based stage progress. A saved NEW entry counts once for every equipped Legendary / Mythic item (asteroid, rocket, moonlet, portal skin). Counts are kept per item (hub_r312_shop.ep, synced with the shop key), stay when the item is unequipped and resume when it is equipped again. Stages unlock for good at fixed totals. Nothing is paid, nothing is deducted. Edits, imports, reloads, sync retries and duplicate calls never count: each entry is counted by its own id (hour + section + save time) kept in hub_r312_shop.epl (last 300). No credit for entries saved before this build. Deleting an entry never lowers a count or takes a stage away. =====
(function () {
  var W = window, D = document; if (W.hubR352p) return;
  var TH = { l: [0, 200, 400], m: [0, 200, 400, 600, 800] };   // owner table (22 Dec 2026): cumulative entries while equipped, stage 1 = when obtained, +200 per stage
  var SLOTS = ['ast', 'mlt', 'liv', 'gate', 'gun', 'thm', 'ttl', 'abl'];
  function H() { return W.hubR312; }
  function by(id) { return H() && H().byId && H().byId[id]; }
  function th(item) { return item && TH[item.r] ? TH[item.r] : null; }
  function count(id) { var s = H().shop(); return (s.ep && s.ep[id]) || 0; }
  function stageFor(item, n) { var t = th(item); if (!t) return 1; var st = 1; for (var i = 0; i < t.length; i++) if (n >= t[i]) st = i + 1; return st; }
  function maxStage(item) { var k = W.hubR351l && W.hubR351l.count[item.id]; var t = th(item); return Math.min(k || 1, t ? t.length : 1); }
  function next(item) { var t = th(item), n = count(item.id), st = Math.max(stageFor(item, n), H().shop().us?.[item.id] || 1), mx = maxStage(item); if (!t || st >= mx) return null; return { stage: st + 1, at: t[st], left: t[st] - n }; }
  function need(id, v) { var it = by(id), t = it && th(it); return t && t[v - 1] != null ? t[v - 1] : null; }
  function equipped() {
    // eqId includes the temporary showroom preview. Only saved slots earn progress.
    var ids = new Set();
    SLOTS.forEach(function (slot) { H().eqAll(slot).forEach(function (id) { ids.add(id); }); });
    return Array.from(ids).map(by).filter(function (it) { return it && th(it); });
  }
  var pend = [];   // unlock reveals waiting to be shown
  // the one place that counts: called once per NEW saved entry
  function entry(eid) {
    try {
      if (!H() || !H().shop) return 0; var s = H().shop(); s.epl = s.epl || []; var key = String(eid || ('t' + Date.now()));
      if (s.epl.indexOf(key) >= 0) return 0;   // duplicate delivery / retry
      var eq = equipped(); s.epl.push(key); if (s.epl.length > 300) s.epl = s.epl.slice(-300);
      if (!eq.length) { H().shopSave(s); return 0; }
      s.ep = s.ep || {}; s.us = s.us || {}; var notes = [];
      eq.forEach(function (it) { var before = s.ep[it.id] || 0; s.ep[it.id] = before + 1; var st = Math.min(stageFor(it, s.ep[it.id]), maxStage(it)), u = Math.max(stageFor(it,before), s.us[it.id] || 1); if (st > u) { s.us[it.id] = st; pend.push({ id: it.id, stage: st }); } notes.push(it); });
      H().shopSave(s); chip(notes); if (pend.length > 1 && !cur) receipt(); else reveal(); return eq.length;
    } catch (e) { return 0; }
  }
  // ---- small progress update after a save (top right, never over a control, no pointer events)
  function chip(items) {
    var c = D.getElementById('r352Chip'); if (!c) { c = D.createElement('div'); c.id = 'r352Chip'; c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite'); D.body.appendChild(c); }
    c.innerHTML = items.map(function (it) { var n = count(it.id), nx = next(it); return '<div><b>' + esc(it.n) + '</b> ' + (nx ? n + ' / ' + nx.at + ' for stage ' + nx.stage : n + ' entries · final stage') + '</div>'; }).join('');
    c.classList.add('on'); clearTimeout(c.__t); c.__t = setTimeout(function () { c.classList.remove('on'); }, 2400);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // ---- reveal card: assembles the new stage; Equip new stage / Keep current stage; skippable; replayable from the item
  var cur = null, raf = 0;
  function receipt() {
    var box = D.createElement('section');
    var batch = pend.splice(0);
    cur = box;
    box.id = 'r352Rv';box.setAttribute('aria-label','Evolutions unlocked');
    box.addEventListener('keydown',function(e){if(e.key==='Escape')box.querySelector('[data-play=skip]').click();});
    box.setAttribute('role','dialog');
    box.innerHTML = '<b>Evolutions unlocked</b><div class="r352-b">' + batch.map(function(q,k) {
      return '<button class="r312-b" data-play="'+k+'">'+esc(by(q.id).n)+' · '+q.stage+'</button>';
    }).join('')+'<button class="r312-b" data-play="all">Play all</button><button class="r312-b" data-play="skip">Continue</button></div>';
    box.onclick = function(e) {
      var v = e.target.dataset.play;
      if(v == null) return;
      cur = null; box.remove();
      if(v === 'all') pend.unshift(...batch);
      else if(v !== 'skip') pend.unshift(batch[Number(v)]);
      reveal();
    };
    D.body.appendChild(box);box.querySelector('[data-play=skip]').focus({preventScroll:true});
  }
  function reveal(replay) {
    if (cur) return; var q = replay || pend.shift(); if (!q) return; var it = by(q.id); if (!it) return reveal();
    var A = W.hubR349, el = D.createElement('div'); el.id = 'r352Rv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'New stage unlocked');
    var keep = W.hubR351l ? W.hubR351l.cur(q.id) : 1;
    el.innerHTML = '<canvas width="480" height="340"></canvas><div class="r352-t"><small>' + (it.r === 'm' ? 'Mythic' : 'Legendary') + '</small><b>' + esc(it.n) + ' · stage ' + q.stage + '</b><span>' + esc((W.hubR351l && W.hubR351l.stages[q.id] && W.hubR351l.stages[q.id][q.stage - 1]) || '') + '</span></div><div class="r352-b"><button type="button" class="r312-b" data-r="eq">Equip new stage</button><button type="button" class="r312-b" data-r="keep">Keep current stage (' + keep + ')</button><button type="button" class="r312-b" data-r="skip" aria-label="Skip">Skip</button></div>';
    D.body.appendChild(el); cur = el; var cv = el.querySelector('canvas'), x = cv.getContext('2d'), t0 = performance.now(); x.scale(2, 2);
    function frame(now) { var t = (now - t0) / 1000, a = W.hubMotion?.reduced()?1:Math.min(1, t / (W.hubGL && W.hubGL.ready(q.id) ? 3.2 : it.r === 'm' ? 2.5 : 1.5)); x.clearRect(0, 0, 240, 170); x.fillStyle = '#02030a'; x.fillRect(0, 0, 240, 170);
      var f = (it.r === 'm' ? 0.55 : 0.4) * Math.max(0, 1 - a); if (f > 0) { var g = x.createRadialGradient(120, 85, 0, 120, 85, 110); var c = it.c || [200, 220, 255]; g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + f + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 240, 170); }
      try { if (A) A.paint(x, it, 120, 85, (it.s === "liv" ? 136 : 52) * (it.r === 'm' ? 1.0 : 0.95), t, { stage: q.stage, grow: W.hubGL && W.hubGL.ready(q.id) ? W.hubGLfx.unlock(a, q.stage) : undefined, asm: W.hubGL && W.hubGL.ready(q.id) ? 1 : a, react: a < 1 ? 0.25 * (1 - a) : 0, lean: !!W.__r348lean }); } catch (e) {}
      if ((a < 1 || (W.hubGL && W.hubGL.ready(q.id) && t < 30 && !W.hubMotion?.reduced())) && cur === el) raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    function done() { if(cur !== el) return; cancelAnimationFrame(raf); if (el.parentNode) el.parentNode.removeChild(el); cur = null; if(pend.length) setTimeout(reveal, 250); }
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (!b) return; var k = b.getAttribute('data-r'); if (k === 'eq' && W.hubR351l) { W.hubR351l.setStage(q.id, q.stage); try { H().rerender && H().rerender(); } catch (er) {} } done(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') done(); });
    setTimeout(function () { var b = el.querySelector('[data-r=keep]'); if (b) b.focus({ preventScroll: true }); }, 50);
    return el;
  }
  // ---- progress block (shop showroom panel + Collection card)
  function block(i) {
    var t = th(i); if (!t) return '';
    if (!H().shop().own[i.id]) return '<div class="r352-pg"><b>' + esc(acquire(i)) + '</b><p>Preview any stage. Progress begins when equipped.</p></div>';
    var n = count(i.id), st = W.hubR351l.unlocked(i.id), nx = next(i), mx = maxStage(i), pct = nx ? Math.max(0, Math.min(100, Math.round(100 * (n - t[st - 1]) / (nx.at - t[st - 1])))) : 100, eq = H().eqAll(i.s).includes(i.id);
    var h = '<div class="r352-pg"><div class="r352-pt"><b>Wearing ' + W.hubR351l.cur(i.id) + ' · Unlocked ' + st + '</b><span>' + (!nx ? 'Complete' : eq ? 'Counting now' : 'Paused · equip to count') + '</span></div><div class="r352-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + (nx ? nx.at : n) + '" aria-valuenow="' + n + '"><i style="width:' + pct + '%"></i></div><p>' + n + ' entr' + (n === 1 ? 'y' : 'ies') + ' saved while equipped · ' + (nx ? nx.left + ' more for stage ' + nx.stage + ' (' + nx.at + ' total)' : 'final stage unlocked') + '</p><details class="r352-ls"><summary>All requirements</summary>';
    h += t.slice(0, mx).map(function (v, k) { return 'Stage ' + (k + 1) + ': ' + (v ? v + ' entries' : 'when obtained') + (n >= v ? ' ✓' : ''); }).join(' · ') + '</details>';
    if (st > 1) h += '<button type="button" class="r312-b" data-a="r352_replay" data-i="' + i.id + '">Replay stage ' + st + ' reveal</button>';
    return h + '</div>';
  }
  function acquire(i) { var cr = i.crate || (i.p == null && !i.earn); return cr ? 'Crate only' : (i.p != null ? 'In the shop' : 'Earned'); }
  W.hubR352p = { entry: entry, count: count, stageFor: stageFor, next: next, need: need, block: block, replay: function (id) { var it = by(id); if (!it) return; reveal({ id: id, stage: W.hubR351l.unlocked(id) }); }, reveal: reveal, pending: function () { return pend.length; }, thresholds: TH, acquire: acquire, equipped: equipped };
  // wrap the stage gallery: real thresholds instead of 'awaiting requirements', plus the progress block
  (function wrap() { var G = W.hubR351l; if (!G) return setTimeout(wrap, 300); var g0 = G.gallery; G.gallery = function (i) { var h = g0.apply(this, arguments); try { h = h.replace(/Preview only: stage (\d) cannot be unlocked yet \(how it is earned is not decided\)\. /, function (m, v) { var nd = need(i.id, +v); return 'Preview only: stage ' + v + ' unlocks after ' + nd + ' entries saved while this item is equipped. '; }).replace(/Unlock stage (\d): awaiting requirements/, function (m, v) { return 'Stage ' + v + ' unlocks at ' + need(i.id, +v) + ' entries'; }); h += block(i); } catch (e) {} return h; }; })();
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-a=r352_replay]'); if (b) { e.preventDefault(); W.hubR352p.replay(b.getAttribute('data-i')); } }, true);
  // tiny style
  var st = D.createElement('style'); st.id = 'hubR352pst'; st.textContent = '#r352Chip{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:10px;z-index:2147483000;max-width:min(78vw,320px);padding:8px 12px;border-radius:14px;background:#000;color:#cfd6ea;font:12px/1.35 Sora,system-ui,sans-serif;box-shadow:0 0 16px rgba(120,140,220,.25);opacity:0;transform:translateY(-6px);transition:opacity .2s,transform .2s;pointer-events:none}#r352Chip.on{opacity:1;transform:none}#r352Chip b{color:#fff}' +
    '#r352Rv{position:fixed;overflow:auto;max-height:70dvh;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);transform:translateX(-50%);z-index:2147483100;width:min(92vw,300px);padding:12px;border-radius:22px;background:#000;box-shadow:0 0 28px rgba(140,160,255,.35);text-align:center;color:#dfe5f5;font:13px/1.4 Sora,system-ui,sans-serif}#r352Rv canvas{width:100%;height:auto;border-radius:16px;display:block}#r352Rv .r352-t{margin:8px 0}#r352Rv .r352-t small{display:block;opacity:.65;letter-spacing:.1em;text-transform:uppercase;font-size:10px}#r352Rv .r352-t b{display:block;font-size:15px}#r352Rv .r352-t span{display:block;opacity:.75;font-size:12px}#r352Rv .r352-b{display:flex;flex-direction:column;gap:6px}' +
    '.r352-pg{margin:10px 0;padding:10px;border-radius:16px;background:rgba(255,255,255,.03)}.r352-pt{display:flex;justify-content:space-between;gap:8px;font-size:12px}.r352-pt span{opacity:.7}.r352-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.08);margin:8px 0;overflow:hidden}.r352-bar i{display:block;height:100%;background:linear-gradient(90deg,#7f9bff,#c4a3ff);box-shadow:0 0 10px rgba(150,160,255,.6);border-radius:6px}.r352-pg p{margin:4px 0;font-size:12px}.r352-ls{opacity:.7}';
  D.head.appendChild(st);
})();
