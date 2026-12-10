// Round 169: every colour palette on PC and phone - no errors, no overflow, theme tokens set, moon artwork + glow follow the palette. Usage: node r169pal.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const HUE = { red: 355, blue: 219, purple: 268, green: 146, yellow: 63, pink: 328 };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp] of [['PC', { width: 1280, height: 760 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await H.context(b, { viewport: vp, supabase: H.fakeSupabase() }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5000);
    const L = await p.evaluate(() => window.hubPalette.list());
    check(name + ': 8 palettes listed incl. purple and pink', L.length === 8 && L.some(x => x.id === 'purple') && L.some(x => x.id === 'pink'), JSON.stringify(L.map(x => x.id)));
    for (const pal of L) {
      await p.evaluate(i => window.hubPalette.apply(i), pal.id); await p.waitForTimeout(2600);
      let bad = [];
      for (const sec of ['dashboard', 'dealboard', 'tasks', 'reports', 'analytics', 'day']) {
        await p.evaluate(s => window.hubShow(s), sec); await p.waitForTimeout(700);
        const o = await p.evaluate(() => ({ ov: document.documentElement.scrollWidth - window.innerWidth, t1: getComputedStyle(document.documentElement).getPropertyValue('--t1-rgb').trim() }));
        if (o.ov > 2) bad.push(sec + ' overflow ' + o.ov);
        if (!o.t1) bad.push(sec + ' no --t1-rgb');
      }
      check(name + ' ' + pal.id + ': sections render without overflow, tokens set', !bad.length, bad.join('; '));
      const m = await p.evaluate(async () => {
        const u = window.__moonURL; let hue = null;
        if (u) { const im = new Image(); im.src = u; await im.decode().catch(() => {}); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data; let sx = 0, sy = 0, w = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const r = d[i] / 255, g = d[i + 1] / 255, bb = d[i + 2] / 255, mx = Math.max(r, g, bb), mn = Math.min(r, g, bb), dd = mx - mn; if (dd < .08 || mx < .15) continue; let h = mx === r ? ((g - bb) / dd) % 6 : mx === g ? (bb - r) / dd + 2 : (r - g) / dd + 4; h *= 60; if (h < 0) h += 360; sx += Math.cos(h * Math.PI / 180) * dd; sy += Math.sin(h * Math.PI / 180) * dd; w += dd; } hue = w ? Math.round((Math.atan2(sy, sx) * 180 / Math.PI + 360) % 360) : null; }
        return { hue, has: !!u };
      });
      if (HUE[pal.id] != null) { const dh = Math.min(Math.abs(m.hue - HUE[pal.id]), 360 - Math.abs(m.hue - HUE[pal.id])); check(name + ' ' + pal.id + ': moon artwork hue follows the palette', m.hue != null && dh <= 25, JSON.stringify(m)); }
      else check(name + ' ' + pal.id + ': moon artwork is neutral', m.has && m.hue === null, JSON.stringify(m));
      // floating moon in Deals (PC) / Day End moon rim glow token
      await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(500);
      const hb = await p.evaluate(() => { const e = document.getElementById('hbMoon'); if (!e) return null; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return { d: c.display, v: c.visibility, w: Math.round(r.width) }; });
      if (name === 'PC') check(name + ' ' + pal.id + ': floating moon visible in Deals', hb && hb.d !== 'none' && hb.v === 'visible' && hb.w >= 90, JSON.stringify(hb));
      if (pal.id !== 'red') {
        await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(900);
        const red = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, e = d.querySelector('.shift-card'); if (!e) return 'nocard'; const bi = d.defaultView.getComputedStyle(e).backgroundImage; return /rgba?\(255,\s*150,\s*150|rgba?\(70,\s*0,\s*12/.test(bi) ? 'red-left' : 'ok'; });
        check(name + ' ' + pal.id + ': Day End moon card has no leftover red', red === 'ok', red);
      }
    }
    check(name + ': no page errors across all palettes', !errs.length, errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
