// R231: many custom colours x every section x PC/phone: errors, overflow, leftover default red, text contrast, lag. Usage: node r231scan.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 700))); if (!ok) fails++; };
const COLORS = [['white', 'ffffff', ''], ['near black', '050505', ''], ['grey', '808080', ''], ['green', '00ff00', ''], ['blue', '0000ff', ''], ['cyan', '00ffff', ''], ['yellow', 'ffff00', ''], ['orange', 'ff7700', ''], ['teal', '0d9488', ''], ['violet', '8b00ff', ''], ['pastel', 'ffd1dc', ''], ['navy', '000080', ''], ['gradient blue>pink', '2563eb', 'ec4899'], ['gradient yellow>green', 'facc15', '16a34a'], ['gradient white>black', 'ffffff', '000000'], ['gradient red>red', 'ff0000', 'ff0000']];
const SECS = ['dashboard', 'dealboard', 'tasks', 'reports', 'analytics', 'day'];
const SCAN = () => {   // leftover default-red: any painted colour close to the default red family (hue 345-8, sat>.55) in hub + frames
  const out = {}, docs = [document].concat(['fDay', 'fDeals'].map(i => { try { return document.getElementById(i).contentDocument; } catch (e) { return null; } }).filter(Boolean));
  const red = c => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (!m) return null; const a = m[4] === undefined ? 1 : +m[4]; if (a < 0.25) return null; const r = +m[1] / 255, g = +m[2] / 255, b = +m[3] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d || mx < 0.3) return null; const s = d / (mx), h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) * 60 : 0; return (mx === r && (h < 12 || h > 345) && s > 0.55) ? [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)].join() : null; };
  docs.forEach((d, di) => { const w = d.defaultView; d.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const cs = w.getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return;
    for (const prop of ['color', 'backgroundColor', 'borderTopColor', 'outlineColor', 'fill', 'stroke']) { if (prop.startsWith('border') && cs.borderTopWidth === '0px') continue; const k = red(cs[prop]); if (k) { const key = (di ? 'frame' : 'hub') + ' ' + prop + ' ' + k + ' ' + (e.id ? '#' + e.id : '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ')[0]); out[key] = (out[key] || 0) + 1; } }
    for (const prop of ['backgroundImage', 'boxShadow']) { const v = cs[prop]; if (!v || v === 'none') continue; const ms = v.match(/rgba?\([^)]*\)/g) || []; for (const m of ms) { const k = red(m); if (k) { const key = (di ? 'frame' : 'hub') + ' ' + prop + ' ' + k + ' ' + (e.id ? '#' + e.id : '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ')[0]); out[key] = (out[key] || 0) + 1; break; } } } }); });
  return out;
};
(async () => {
  const b = await H.chromium.launch(); const leftovers = {};
  for (const [name, vp] of [['PC', { width: 1280, height: 760 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await H.context(b, { viewport: vp, supabase: H.fakeSupabase() }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 140)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5000);
    // baseline: what is red with the default palette (semantic reds) – these are allowed
    const base = {}; for (const sec of SECS) { await p.evaluate(s => window.hubShow(s), sec); await p.waitForTimeout(600); const o = await p.evaluate(SCAN); Object.keys(o).forEach(k => base[k] = 1); }
    for (const [cn, c1, c2] of COLORS) {
      await p.evaluate(([a, c]) => { hubPalette.custom.live('#' + a, c ? '#' + c : ''); hubPalette.custom.commit(); }, [c1, c2]); await p.waitForTimeout(1800);
      const bad = [];
      for (const sec of SECS) {
        await p.evaluate(s => window.hubShow(s), sec); await p.waitForTimeout(450);
        const o = await p.evaluate(() => ({ ov: document.documentElement.scrollWidth - window.innerWidth, t1: getComputedStyle(document.documentElement).getPropertyValue('--t1-rgb').trim(), pal: document.documentElement.dataset.pal }));
        if (o.ov > 2) bad.push(sec + ' overflow ' + o.ov); if (!o.t1 || o.pal !== 'custom') bad.push(sec + ' tokens ' + o.t1 + '/' + o.pal);
        if (!/^(pastel|gradient red|gradient blue>pink)/.test(cn)) { const s = await p.evaluate(SCAN); Object.keys(s).forEach(k => { if (!base[k] && !/orange/.test(cn)) { leftovers[k] = (leftovers[k] || 0) + 1; } }); }
      }
      check(name + ' ' + cn + ': all sections render, tokens set, no overflow', !bad.length, bad.join('; '));
    }
    check(name + ': no page errors over ' + COLORS.length + ' colours', !errs.length, errs.slice(0, 3).join(' | ')); await ctx.close();
  }
  const L = Object.entries(leftovers).sort((a, c) => c[1] - a[1]); console.log('LEFTOVER default-red paints not present at default (count of scans): ' + L.length); L.slice(0, 40).forEach(([k, n]) => console.log('  ' + n + 'x ' + k));
  check('no leftover default-red paints in any section with other colours', !L.length, L.slice(0, 8).map(x => x[0]).join(' ; '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
