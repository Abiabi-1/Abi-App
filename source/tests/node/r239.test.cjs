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
  const m = await p.evaluate(() => ({ layers: document.querySelectorAll('.r232m').length, grad: !!document.getElementById('fDay').contentWindow.__palGrad }));
  ok(m.layers === 0 && m.grad, 'no separate moon layer; gradient lives in the moon pixels (layers ' + m.layers + ', frame has gradient ' + m.grad + ')');
  await p.waitForTimeout(1500);
  const hu = await p.evaluate(() => { const c = document.getElementById('fDay').contentDocument.getElementById('moonCv'), x = c.getContext('2d'), S = c.width, d = x.getImageData(0, 0, S, S).data; function hueAt(px0, px1) { let best = null; for (let y = Math.round(S * 0.3); y < S * 0.7; y += 2) for (let px = px0; px < px1; px++) { const o = (y * S + px) * 4; if (d[o + 3] > 25 && (best === null || d[o + 3] > best[3])) best = [d[o], d[o + 1], d[o + 2], d[o + 3]]; } if (!best) return -1; const r = best[0] / 255, g = best[1] / 255, b = best[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx === mn) return -1; const dl = mx - mn; let h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; return Math.round(((h * 60) + 360) % 360); } return { l: hueAt(2, Math.round(S * 0.16)), r: hueAt(Math.round(S * 0.84), S - 2) }; });
  ok(hu.l >= 0 && hu.r >= 0 && Math.abs(hu.l - hu.r) > 40, 'glow hue differs left vs right inside the moon canvas (' + hu.l + ' / ' + hu.r + ')');
  const f = await p.evaluate(() => { const ov = document.getElementById('r232Ov'), m = ov ? (ov.style.getPropertyValue('mask') || ov.style.getPropertyValue('-webkit-mask') || '') : ''; return { soft: /radial-gradient\(circle closest-side/.test(m) }; });
  ok(f.soft, 'moon is a soft hole in the colour layer');
  // palette popup keeps own colours: opened popup is inside a hole of the colour layer
  await p.evaluate(() => { const b = document.getElementById('hbPal') || document.getElementById('hbPalF'); b && b.click(); });
  await p.waitForTimeout(900);
  const q = await p.evaluate(() => { const pop = document.querySelector('#hbPalPop .pl-s i') || document.getElementById('hbPalPop'); const ov = document.getElementById('r232Ov'); const r = pop && pop.getBoundingClientRect(); return { open: !!(pop && r.width > 8), mask: ov ? (ov.style.getPropertyValue('mask') || ov.style.getPropertyValue('-webkit-mask') || '') : '', x: r && Math.round(r.left - 3), y: r && Math.round(r.top - 3) }; });
  ok(q.open, 'palette popup open');
  ok(q.open && (function(){var re=/(-?\d+)px (-?\d+)px \/ (\d+)px (\d+)px no-repeat/g,m,hit=false;while((m=re.exec(q.mask))){if(+m[1]<=q.x+3&&+m[2]<=q.y+3&&+m[1]+ +m[3]>=q.x+10&&+m[2]+ +m[4]>=q.y+10)hit=true;}return hit;})(), 'palette popup has a hole in the colour layer');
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
