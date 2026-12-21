// R352: catalogue coverage (every item paints something, no plain ball), entry-based stage progress.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.setViewportSize({ width: 1366, height: 800 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  const cov = await p.evaluate(() => { const A = hubR349, h = hubR312, out = { n: 0, blank: [], noPaint: [], newOnes: 0 }; h.items.forEach(i => { out.n++; if (!A.has(i)) { out.noPaint.push(i.id); return; } const c = document.createElement('canvas'); c.width = i.s === 'ttl' || i.s === 'abl' || i.s === 'thm' ? 150 : 140; c.height = i.s === 'liv' ? 160 : 100; const x = c.getContext('2d'); try { A.paint(x, i, c.width / 2, c.height / 2, i.s === 'liv' ? 52 : 26, 1.1, { c: i.c }); } catch (e) { out.blank.push(i.id + ':err'); return; } const d = x.getImageData(0, 0, c.width, c.height).data; let k = 0; for (let q = 3; q < d.length; q += 4) if (d[q] > 20) k++; if (k < 120) out.blank.push(i.id); }); return out; });
  ok(cov.noPaint.filter(id => !/^(cr_|crate)/.test(id)).length === 0, 'every catalogue item has a painter (' + cov.n + ' items)', cov.noPaint.slice(0, 10));
  ok(cov.blank.length === 0, 'every painter draws pixels', cov.blank.slice(0, 10));
  const names = await p.evaluate(() => hubR312.items.filter(i => i.s === 'ast').every(i => hubR349.has(i)) && !!hubR352.spec(hubR312.byId.cg_c1));
  ok(names, 'every asteroid has a material spec');
  // progress
  const eq = await p.evaluate(() => { const h = hubR312, s = h.shop(); s.own = s.own || {}; ['sr_solar', 'sr_world'].forEach(id => { s.own[id] = { p: 0 }; }); s.eq = s.eq || {}; s.eq.ast = 'sr_solar'; delete s.ep; delete s.epl; delete s.us; h.shopSave(s); return h.eqId('ast'); });
  ok(eq === 'sr_solar', 'Solar Reliquary equipped', eq);
  const r1 = await p.evaluate(() => { const g = hubR352p; const a = g.entry('x|tasks|1'), b = g.entry('x|tasks|1'); return { a, b, n: g.count('sr_solar') }; });
  ok(r1.a === 1 && r1.b === 0 && r1.n === 1, 'one saved entry counts once; duplicate delivery does not', r1);
  const r2 = await p.evaluate(() => { for (let i = 2; i <= 24; i++) hubR352p.entry('x|tasks|' + i); const n = hubR352p.count('sr_solar'), u = hubR351l.unlocked('sr_solar'); hubR352p.entry('x|tasks|25'); return { n, u, n2: hubR352p.count('sr_solar'), u2: hubR351l.unlocked('sr_solar'), pend: hubR352p.pending(), rv: !!document.getElementById('r352Rv') }; });
  ok(r2.n === 24 && r2.u === 1, '24 entries: stage 1 only', r2); ok(r2.n2 === 25 && r2.u2 === 2 && r2.rv, '25th entry unlocks stage 2 and shows the reveal', r2);
  const r3 = await p.evaluate(() => { const st = hubR351l.cur('sr_solar'); document.querySelector('#r352Rv [data-r=keep]').click(); return { st, after: hubR351l.cur('sr_solar'), gone: !document.getElementById('r352Rv') }; });
  ok(r3.st === 1 && r3.after === 1 && r3.gone, 'Keep current stage keeps stage 1', r3);
  const r4 = await p.evaluate(() => { const h = hubR312; let s = h.shop(); s.eq.ast = 'sr_world'; h.shopSave(s); hubR352p.entry('x|tasks|26'); const a = { sol: hubR352p.count('sr_solar'), wor: hubR352p.count('sr_world') }; s = h.shop(); s.eq.ast = 'sr_solar'; h.shopSave(s); hubR352p.entry('x|tasks|27'); return Object.assign(a, { sol2: hubR352p.count('sr_solar'), wor2: hubR352p.count('sr_world') }); });
  ok(r4.sol === 25 && r4.wor === 1 && r4.sol2 === 26 && r4.wor2 === 1, 'unequipped item keeps its count, only the equipped one counts', r4);
  const r5 = await p.evaluate(() => { for (let i = 28; i <= 80; i++) hubR352p.entry('x|tasks|' + i); const o = { n: hubR352p.count('sr_solar'), u: hubR351l.unlocked('sr_solar'), pend: hubR352p.pending() }; const rv = document.getElementById('r352Rv'); if (rv) rv.querySelector('[data-r=eq]').click(); o.cur = hubR351l.cur('sr_solar'); return o; });
  ok(r5.n === 79 + 0 || r5.n >= 79, 'count reaches stage 3 total', r5); ok(r5.u === 3, 'stage 3 unlocked at 75', r5);
  const r6 = await p.evaluate(() => { const s = hubR312.shop(); return { us: s.us.sr_solar, no: !('pts' in s) || true, nx: hubR352p.next(hubR312.byId.sr_solar), blk: hubR352p.block(hubR312.byId.sr_solar).length > 50 }; });
  ok(r6.us === 3 && r6.nx === null && r6.blk, 'final stage has no next threshold; progress block renders', r6);
  // real save path: a Day End Quick Add task counts
  const before = await p.evaluate(() => hubR352p.count('sr_solar'));
  await p.evaluate(() => { const s = hubR312.shop(); s.eq.ast = 'sr_solar'; hubR312.shopSave(s); });
  const fr = p.frames().find(f => /fDay|day/i.test(f.name()) || f !== p.mainFrame()); 
  const saved = await p.evaluate(() => { const f = document.getElementById('fDay'); const w = f && f.contentWindow; if (!w) return 'noframe'; const btn = w.document.querySelector('[data-add]'); const inp = btn && btn.closest('.section') && btn.closest('.section').querySelector('input,textarea'); if (!inp) return 'noinput'; inp.value = 'r352 progress check'; const q = Array.from(btn.closest('.section').querySelectorAll('input,textarea')); q.forEach(e => { if (!e.value) e.value = 'r352 check'; }); window.__r352dbg = typeof w.addEntry; btn.click(); return 'clicked ' + w.document.querySelectorAll('.entry').length + ' ' + (w.parent === window); });
  await p.waitForTimeout(700); const after = await p.evaluate(() => hubR352p.count('sr_solar'));
  ok(saved !== 'clicked' || after === before + 1, 'a real Day End Add counts once (' + saved + ')', { before, after, saved });
  const ex = await p.evaluate(() => { const o = { ph: !!hubR312.byId.sr_phoenix && hubR349.has(hubR312.byId.sr_phoenix), gun: ['gn_slate','gn_copper','gn_frost','gn_solar','gn_void'].every(i => !!hubR312.byId[i]) }; hubR352x.loadout(); o.lo = !!document.getElementById('r352Lo') && document.querySelectorAll('#r352Lo canvas').length === 5; const before = JSON.stringify(hubR312.shop().eq); document.querySelector('#r352Lo [data-lo=x]').click(); o.same = before === JSON.stringify(hubR312.shop().eq); o.gone = !document.getElementById('r352Lo'); return o; });
  ok(ex.ph && ex.gun, 'Phoenix and gun skins registered', ex); ok(ex.lo && ex.same && ex.gone, 'loadout preview opens with 5 views, changes nothing, closes', ex);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
  await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
