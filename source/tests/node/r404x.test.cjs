// R404t: storm view
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(async () => {
    const S = hubR404st, out = {}, c = document.createElement('canvas'); c.width = 900; c.height = 700; const cx = c.getContext('2d');
    const px = () => { const d = cx.getImageData(0, 0, 900, 700).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) k++; return k; };
    const es = [{ x: 100, y: 100 }, { x: 700, y: 100 }, { x: 300, y: 400 }, { x: 800, y: 500 }], moon = { x: 450, y: 300, R: 60 };
    out.fl = ['left', 'right', 'near', 'last', ''].map(f => { cx.clearRect(0, 0, 900, 700); const n = S.outline(cx, f, es, moon, 900, 700); return [n, px() > 0]; });
    cx.clearRect(0, 0, 900, 700); out.bar = S.bar(cx, .5, 900, 700); out.barPx = px();
    // engine: real storm start / info / end
    const T = hubR312tree, ol = T.lv, P = hubR312po; T.lv = id => id === 'p4' ? 3 : id === 'p1' ? 3 : ol.call(T, id); P.clear(); P.place('o', 200, 200); P.place('b', 600, 300);
    out.before = hubR312fx.stormInfo(); out.started = hubR312fx.startStorm(); const i1 = hubR312fx.stormInfo(); out.left = i1 && i1.left > 9000 && i1.total === 10000;
    await new Promise(r => setTimeout(r, 600)); out.btn = !!document.getElementById('r404StEnd'); document.getElementById('r404StEnd') && document.getElementById('r404StEnd').click();
    out.ended = hubR312fx.stormInfo(); await new Promise(r => setTimeout(r, 400)); out.btnGone = !document.getElementById('r404StEnd'); out.endAgain = hubR312fx.endStorm();
    S.off = true; hubR312fx.startStorm(); await new Promise(r => setTimeout(r, 500)); out.offBtn = !!document.getElementById('r404StEnd'); S.off = false; hubR312fx.endStorm(); P.clear(); T.lv = ol; return out;
  });
  ok(r.fl[0][0] === 1 && r.fl[1][0] === 1 && r.fl[2][0] === 1 && r.fl[3][0] === 2 && r.fl[4][0] === 0, 'outline per focus kind', r.fl);
  ok(r.bar === 1 && r.barPx > 100, 'time bar draws', r);
  ok(r.before === null && r.started === true && r.left === true, 'storm info reports time left', r);
  ok(r.btn === true && r.ended === null && r.btnGone === true && r.endAgain === false, 'End storm button stops it and disappears', r);
  ok(r.offBtn === false, 'off flag hides the view', r.offBtn);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
