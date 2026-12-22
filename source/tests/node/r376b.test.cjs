// R376b (item 273): readable contrast of shop card text, state words, buttons and rarity colours on every palette (and a low-contrast custom pick).
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  await p.evaluate(() => { document.querySelector('#fDay').contentWindow.__r300.points = () => ({ total: 100000 }); hubR312.open(); }); await p.waitForTimeout(1500);
  const pals = await p.evaluate(() => hubPalette.list().map(x => x.id).concat(['custom-dim']));
  for (const id of pals) {
    if (id === 'custom-dim') await p.evaluate(() => { hubPalette.custom.live('#141414', ''); }); else await p.evaluate(id => hubPalette.apply(id), id);
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const P = c => { const m = String(c).match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
      const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
      const bgOf = el => { let e = el, acc = { r: 0, g: 0, b: 0 }; const st = []; while (e && e.nodeType === 1) { const c = P(getComputedStyle(e).backgroundColor); if (c.a > 0) { st.push(c); if (c.a >= .99) break; } e = e.parentElement; } let base = { r: 0, g: 0, b: 0 }; for (let i = st.length - 1; i >= 0; i--) { const c = st[i]; base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) }; } return base; };
      const cr = (fg, bg) => { const a = L(fg), b = L(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
      const out = {}; const sh = document.querySelector('#r312Shop');
      const chk = (name, sel) => { const els = [...sh.querySelectorAll(sel)].filter(e => e.offsetParent && e.textContent.trim()); let worst = 99, ex = ''; els.slice(0, 40).forEach(e => { const f = P(getComputedStyle(e).color); const bg = bgOf(e); const c = cr({ r: f.r, g: f.g, b: f.b }, bg); if (c < worst) { worst = c; ex = e.textContent.trim().slice(0, 20); } }); out[name] = [Math.round(worst * 10) / 10, ex, els.length]; };
      chk('state', '.r373-sv'); chk('name', '.r312-t b'); chk('rarity', '.r312-r'); chk('button', '.r312-c .r312-b:not([disabled])'); chk('tab', '.r312-tb');
      return out;
    });
    for (const k of Object.keys(r)) if (r[k][2]) ok(r[k][0] >= 3, id + ': ' + k + ' contrast ' + r[k][0] + ' ("' + r[k][1] + '")', r[k]);
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
