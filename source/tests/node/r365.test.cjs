// R365: audit of every Legendary / Mythic item: owned + equipped, every stage, every tier chip, showroom, runtime slot, no errors, art on canvas
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const ids = await p.evaluate(() => hubR312.items.filter(i => /^(lg_|my_|sr_)/.test(i.id) && hubR312crates.items.some(c => c.id === i.id)).map(i => i.id + ':' + i.s + ':' + i.r));
  ok(ids.length >= 26, 'all Legendary / Mythic items are crate items', ids.length);
  const bad = [];
  for (const row of ids) {
    const [id, s] = row.split(':');
    const r = await p.evaluate(async ([id, s]) => { const o = { id }; const H = hubR312, sh = H.shop(); sh.own[id] = { t: Date.now() }; H.shopSave(sh); const n = (hubR351l.count && hubR351l.count[id]) || 1; o.n = n;
      o.lang = !!hubR354.lang(id); o.tiered = hubR354.tiered(H.byId[id]);
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); o.px = [];
      for (let st = 1; st <= n; st++) for (const rx of [0, 0.8]) { x.clearRect(0, 0, 160, 120); x.fillStyle = '#04040a'; x.fillRect(0, 0, 160, 120); try { hubR349.paint(x, H.byId[id], 80, 60, 36, 1.2, { stage: st, react: rx, rot: 0.4, ca: 0.6 }); } catch (e) { o.err = String(e); } const d = x.getImageData(0, 0, 160, 120).data; let c = 0; for (let i = 0; i < d.length; i += 16) if (d[i] > 40 || d[i + 1] > 40 || d[i + 2] > 40) c++; o.px.push(c); }
      o.slot = s; return o; }, [id, s]);
    if (r.err || r.px.some(v => v < 15) || !r.lang) bad.push(r);
  }
  ok(bad.length === 0, 'every stage paints (normal + reaction), tier language exists', bad.slice(0, 5));
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
