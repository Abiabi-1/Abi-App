const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 240))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6500);
  const r = await p.evaluate(async () => { const h = window.hubR312, ab = window.hubR312ab, mt = window.hubR312mt, c = window.hubR312crates, o = {};
    o.inPool = c.items.filter(i => i.s === 'abl').length; o.reg = !!h.byId.ab_wake; o.slot = h.byId.ab_wake.s;
    o.none = (ab.ev('launch', 300, 300), mt.count());
    h.grant('ab_wake'); h.equip('ab_wake'); ab.ev('launch', 300, 300); o.fx = mt.count(); ab.ev('land', 300, 300); o.wrong = mt.count() === o.fx;
    await new Promise(r => setTimeout(r, 1500)); o.end = mt.count();
    h.grant('ab_rain'); h.equip('ab_rain'); ab.ev('land', 300, 300); o.rain = mt.count(); h.grant('ab_aurora'); h.equip('ab_aurora'); ab.ev('land', 400, 400); o.glow = !!document.querySelector('#aurora430,div[style*="radial-gradient(ellipse at 50% 100%"]'); return o; });
  ck('ability items registered into crate pool, slot Ability', r.inPool === 9 && r.reg && r.slot === 'abl', r);
  ck('nothing worn = no effect; worn item reacts only to its event', r.none === 0 && r.fx > 0 && r.wrong, r);
  ck('effects end; shower and aurora work', r.end === 0 && r.rain > 0 && r.glow, r);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
