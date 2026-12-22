// R372: item quality brief 201-280, card finish + safety checks: stage chip on staged cards (text, pips, title), no overflow at phone / tablet / PC width, art not clipped on the card canvas, lean mode keeps the silhouette of every staged item, stage preview never changes saved data, selected stage persists
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [390, 820, 1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    await p.evaluate(() => { const H = hubR312, L = hubR351l, sh = H.shop(); sh.us = sh.us || {}; sh.st = sh.st || {}; H.items.forEach(i => { if (L.count[i.id]) { sh.own[i.id] = { t: 1 }; sh.us[i.id] = L.count[i.id]; } }); sh.st.sr_world = 3; sh.us.sr_abyss = 2; sh.st.sr_abyss = 2; H.shopSave(sh); H.open(); });
    await p.waitForTimeout(1800);
    const r = await p.evaluate(() => { const ov = document.querySelector('#r312Shop'), cards = [...ov.querySelectorAll('.r312-c[data-r349]')].filter(c => hubR351l.count[c.getAttribute('data-r349')]); const o = { n: cards.length, noChip: [], clipped: [] };
      cards.forEach(c => { const id = c.getAttribute('data-r349'), ch = c.querySelector('.r372-st'); if (!ch) { o.noChip.push(id); return; } const cv = c.querySelector('canvas'); if (cv) { const x = cv.getContext('2d'), cw = cv.width, h = cv.height, d = x.getImageData(0, 0, cw, h).data; let e = 0; for (let i = 0; i < cw; i++) for (const j of [0, h - 1]) if (d[(j * cw + i) * 4 + 3] > 40) e++; for (let j = 0; j < h; j++) for (const i of [0, cw - 1]) if (d[(j * cw + i) * 4 + 3] > 40) e++; if (e > 6) o.clipped.push(id + ':' + e); } });
      const w3 = ov.querySelector('.r312-c[data-r349="sr_world"]'), ab = ov.querySelector('.r312-c[data-r349="sr_abyss"]');
      o.world = w3 && w3.querySelector('.r372-st') && w3.querySelector('.r372-st').textContent; o.worldTitle = w3 && w3.title; o.pips = w3 && w3.querySelectorAll('.r372-pp i').length; o.sel = w3 && w3.querySelectorAll('.r372-pp i.sl').length; o.abLocked = ab && ab.querySelectorAll('.r372-pp i.lk').length;
      o.overflow = document.documentElement.scrollWidth > innerWidth; return o; });
    ok(r.n >= 5 && r.noChip.length === 0, w + 'px: every staged card has a stage chip', { n: r.n, noChip: r.noChip.slice(0, 4) });
    ok(/Stage 3 of 5/.test(r.world || '') && r.pips === 5 && r.sel === 1 && /stage 3 of 5/.test(r.worldTitle || ''), w + 'px: chip text, five pips, one selected, title text', r);
    ok(r.abLocked === 1, w + 'px: locked stage pip dim (Abyssal: stage 3 locked)', r.abLocked);
    ok(!r.overflow, w + 'px: no horizontal overflow'); ok(r.clipped.length === 0, w + 'px: card art not clipped at the canvas edge', r.clipped.slice(0, 6));
    await ctx.close();
  }
  const ctx = await H.context(b, { viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk2 = p.getByText('Use this device only for now'); if (await sk2.count()) await sk2.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const q = await p.evaluate(() => { const H = hubR312, L = hubR351l, A = hubR349, ids = H.items.filter(i => L.count[i.id]).map(i => i.id), o = { lean: [] };
    const cnt = (id, lean, st, rx) => { window.__r348lean = lean; const it = H.byId[id], cv = document.createElement('canvas'); cv.width = 200; cv.height = 200; const x = cv.getContext('2d'); x.fillStyle = '#04040a'; x.fillRect(0, 0, 200, 200); try { x.save(); if (it.s === 'liv') { x.translate(80, 30); A.hull(x, id, 1.7, { stage: st, fl: 0.6 + rx * 0.4, rot: 0 }); } else if (it.s === 'gate') { x.translate(100, 100); A.portal(x, id, 60, 38, 1.7, 1, rx, 0.3, null, rx); } else A.paint(x, it, 100, 100, 40, 1.7, { stage: st, react: rx, rot: 0.4 }); x.restore(); } catch (e) { window.__r348lean = false; return -1; } window.__r348lean = false; const d = x.getImageData(0, 0, 200, 200).data; let c = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) c++; return c; };
    ids.forEach(id => { const n = L.count[id], a = cnt(id, false, n, 0), b2 = cnt(id, true, n, 0), c = cnt(id, false, n, 0.8), d = cnt(id, true, n, 0.8); if (b2 < a * 0.55 || d < c * 0.55 || b2 < 20) o.lean.push(id + ':' + a + '/' + b2 + ' ' + c + '/' + d); });
    const s0 = JSON.stringify(H.shop()); ids.forEach(id => { L.setView(id, L.count[id]); L.setView(id, 1); }); o.viewSafe = s0 === JSON.stringify(H.shop());
    const sh = H.shop(); sh.own.sr_world = { t: 1 }; sh.us = sh.us || {}; sh.us.sr_world = 5; H.shopSave(sh); L.setStage('sr_world', 4); o.stage = L.cur('sr_world'); o.saved = H.shop().st && H.shop().st.sr_world; o.ids = ids.length; return o; });
  ok(q.ids >= 26 && q.lean.length === 0, 'lean mode keeps each staged item recognisable (>= 55 % of the normal picture)', q.lean.slice(0, 4));
  ok(q.viewSafe, 'stage preview (setView) does not change saved data'); ok(q.stage === 4 && q.saved === 4, 'selected stage is saved', q);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
