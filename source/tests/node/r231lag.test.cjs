// R231: lag / freeze budget for the custom colour picker + extra sections leftover-red check. Usage: node r231lag.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 600))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp] of [['PC', { width: 1280, height: 760 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await H.context(b, { viewport: vp, supabase: H.fakeSupabase() }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 140)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5000);
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => { window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
    await p.evaluate(() => hubPalette.openPicker()); await p.waitForTimeout(600);
    const sv = await p.locator('#r231Pick .r231-sv').boundingBox(), hb = await p.locator('#r231Pick .r231-hue').boundingBox();
    const t0 = Date.now();
    await p.mouse.move(hb.x + 4, hb.y + 10); await p.mouse.down(); for (let i = 0; i < 120; i++) await p.mouse.move(hb.x + 4 + (i / 119) * (hb.width - 8), hb.y + 10); await p.mouse.up();
    await p.mouse.move(sv.x + 4, sv.y + 4); await p.mouse.down(); for (let i = 0; i < 120; i++) await p.mouse.move(sv.x + 4 + (i / 119) * (sv.width - 8), sv.y + 4 + (i / 119) * (sv.height - 8)); await p.mouse.up();
    const dragMs = Date.now() - t0;
    const mid = await p.evaluate(() => window.__lt.slice());
    await p.waitForTimeout(3500);   // artwork tint finishes
    const all = await p.evaluate(() => window.__lt.slice()); const big = all.filter(x => x[1] > 1500), mx = all.reduce((a, c) => Math.max(a, c[1]), 0);
    console.log('info ' + name + ' @4x CPU: 240 drag moves took ' + dragMs + ' ms; long tasks: ' + all.length + ', longest ' + mx + ' ms, all: ' + JSON.stringify(all.slice(0, 12)));
    check(name + ': no freeze (no task over 1.5 s at 4x CPU slowdown (one whole-app repaint is ~0.6 s there, like any palette switch) while dragging + tint)', !big.length, JSON.stringify(big));
    check(name + ': dragging stays responsive (240 moves under 25 s at 4x)', dragMs < 25000, dragMs);
    // repeated colour changes: memory of tint cache stays small
    const cache = await p.evaluate(async () => { for (let i = 0; i < 40; i++) { hubPalette.custom.live('#' + ((i * 6553601) & 0xffffff).toString(16).padStart(6, '0'), ''); await new Promise(r => setTimeout(r, 30)); } return performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1; });
    await p.waitForTimeout(2500); console.log('info ' + name + ' heap MB after 40 quick changes: ' + cache);
    await p.mouse.click(5, 5); await p.waitForTimeout(500);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    // rest of the app in green: extra sections + overlays: leftover red
    await p.evaluate(() => { hubPalette.custom.live('#00e676', '#00b0ff'); hubPalette.custom.commit(); }); await p.waitForTimeout(2500);
    const RED = () => { const out = {}, docs = [document].concat(['fDay', 'fDeals'].map(i => { try { return document.getElementById(i).contentDocument; } catch (e) { return null; } }).filter(Boolean)); const red = c => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (!m) return null; const a = m[4] === undefined ? 1 : +m[4]; if (a < 0.25) return null; const r = +m[1] / 255, g = +m[2] / 255, bb = +m[3] / 255, mx = Math.max(r, g, bb), mn = Math.min(r, g, bb), d = mx - mn; if (!d || mx < 0.3) return null; const h = mx === r ? ((g - bb) / d + (g < bb ? 6 : 0)) * 60 : 0; return (mx === r && (h < 12 || h > 345) && d / mx > 0.55) ? 1 : null; };
      docs.forEach((d, di) => { const w = d.defaultView; d.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const cs = w.getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return; for (const pr of ['color', 'backgroundColor', 'borderTopColor', 'fill', 'stroke', 'backgroundImage', 'boxShadow']) { if (pr === 'borderTopColor' && cs.borderTopWidth === '0px') continue; const v = cs[pr] || ''; const ms = v.match(/rgba?\([^)]*\)/g) || []; if (ms.some(red)) { const k = (di ? 'frame ' : 'hub ') + pr + ' ' + (e.id ? '#' + e.id : '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ')[0]); out[k] = 1; } } }); }); return out; };
    const base = {}; // default-palette baseline
    await p.evaluate(() => hubPalette.apply('red')); await p.waitForTimeout(2200);
    const spots = [['lost', () => hubShow('lost')], ['tickets', () => hubShow('tickets')], ['crm', () => hubShow('crm')], ['deals', () => hubShow('deals')], ['hr', () => hubHR.open()], ['settings', () => hubSettings.open()]];
    for (const [n, f] of spots) { try { await p.evaluate(f); } catch (e) {} await p.waitForTimeout(1200); Object.assign(base, await p.evaluate(RED)); try { await p.keyboard.press('Escape'); } catch (e) {} }
    await p.evaluate(() => { hubPalette.custom.live('#00e676', '#00b0ff'); hubPalette.custom.commit(); }); await p.waitForTimeout(2500);
    const left = {};
    for (const [n, f] of spots) { try { await p.evaluate(f); } catch (e) {} await p.waitForTimeout(1200); const o = await p.evaluate(RED); Object.keys(o).forEach(k => { if (!base[k]) left[n + ': ' + k] = 1; }); const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (ov > 2) left[n + ': overflow ' + ov] = 1; try { await p.keyboard.press('Escape'); } catch (e) {} }
    check(name + ': lost / tickets / crm / deals / HR / settings have no default-red leftovers or overflow in green', !Object.keys(left).length, Object.keys(left).join(' ; '));
    check(name + ': no page errors', !errs.length, errs.slice(0, 3).join(' | ')); await ctx.close();
  }
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
