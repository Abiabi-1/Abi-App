// R239: moon glow layer has no square edge and follows the moon; palette popup keeps its own colours; Filter label only on hover.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 1280, height: 760 }, supabase: H.fakeSupabase() });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000);
  try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
  await p.waitForTimeout(6000);
  await p.evaluate(() => { hubPalette.custom.live('#ffd400', '#ff00a0'); hubPalette.custom.commit(); });
  await p.waitForTimeout(3000);
  const m = await p.evaluate(() => { const e = document.querySelector('.r232m'); if (!e) return null; const cs = getComputedStyle(e); return { mask: (cs.webkitMaskImage || cs.maskImage || ''), w: e.getBoundingClientRect().width }; });
  ok(m && /closest-side/.test(m.mask), 'moon layer mask ends at the canvas edge (closest-side)');
  // follows the moon: scroll the Day End frame, compare after two frames
  const f = await p.evaluate(async () => { const fr = document.getElementById('fDay'), d = fr.contentDocument, mc = d.getElementById('moonCv'), sc = d.scrollingElement; const before = mc.getBoundingClientRect().top; sc.scrollTop = Math.min(120, sc.scrollHeight); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))); const fb = fr.getBoundingClientRect(), mr = mc.getBoundingClientRect(), L = document.querySelector('.r232m'); const lr = L.getBoundingClientRect(); return { moved: Math.abs(before - mr.top) > 5, diff: Math.abs((mr.top + fb.top) - lr.top) + Math.abs((mr.left + fb.left) - lr.left) }; });
  ok(f.diff < 2, 'moon layer sits on the moon right after a scroll (diff ' + f.diff.toFixed(1) + 'px, moved ' + f.moved + ')');
  // palette popup keeps own colours: opened popup is inside a hole of the colour layer
  await p.evaluate(() => { const b = document.getElementById('hbPal') || document.getElementById('hbPalF'); b && b.click(); });
  await p.waitForTimeout(900);
  const q = await p.evaluate(() => { const pop = document.getElementById('hbPalPop'); const ov = document.getElementById('r232Ov'); const r = pop && pop.getBoundingClientRect(); return { open: !!(pop && r.width > 20), mask: ov ? (ov.style.getPropertyValue('mask') || ov.style.getPropertyValue('-webkit-mask') || '') : '', x: r && Math.round(r.left - 12), y: r && Math.round(r.top - 12) }; });
  ok(q.open, 'palette popup open');
  ok(q.open && q.mask.indexOf(q.x + 'px ' + q.y + 'px') >= 0, 'palette popup has a hole in the colour layer');
  await p.screenshot({ path: '/tmp/r239_pop.png' });
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  await ctx.close();
  // Filter label
  const c2 = await H.context(b, { viewport: { width: 1280, height: 760 }, supabase: H.fakeSupabase() });
  const p2 = await c2.newPage(); await p2.goto('http://legacy.local/index.html'); await p2.waitForTimeout(3000);
  try { await p2.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p2.waitForTimeout(6000);
  const lab = await p2.evaluate(async () => { const d = document.getElementById('fDay').contentDocument, t = d.querySelector('.cx-bar .cx-t'); if (!t) return null; return { off: getComputedStyle(t).opacity }; });
  ok(lab && lab.off === '0', 'Filter label hidden until hover (opacity ' + (lab && lab.off) + ')');
  await c2.close(); await b.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
