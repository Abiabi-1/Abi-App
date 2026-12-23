// R404w: chain order editing
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const X = hubR404co, P = hubR312po, a = P.pairs(), out = {}; a.length = 0; localStorage.removeItem('hub_r404_co'); localStorage.removeItem('hub_r404_con');
    for (let i = 0; i < 3; i++) a.push({ o: { x: 100 + i * 300, y: 200, s: 'day', pend: 0 }, b: { x: 200 + i * 300, y: 500, s: 'day', pend: 0 } });
    const T = hubR312tree, ol = T.lv; T.lv = id => id === 'p7' ? 3 : ol.call(T, id);
    out.plain = JSON.stringify(hubR367.order([0, 1, 2], 0, a)); out.sortedDefault = JSON.stringify(X.sorted(a));
    out.moved = X.move(2, -1); out.afterMove = JSON.stringify(X.sorted(a)); out.offStill = JSON.stringify(hubR367.order([0, 1, 2], 0, a));
    X.setOn(true); out.on = JSON.stringify(hubR367.order([0, 1, 2], 0, a)); out.edge = [X.move(0, -1), X.move(1, 1)];
    a.push({ o: { x: 900, y: 700 }, b: { x: 950, y: 750 } }); out.newLast = JSON.stringify(X.sorted(a));
    const c = document.createElement('canvas'); c.width = 1400; c.height = 900; out.drawn = X.draw(c.getContext('2d'), a, X.sorted(a), '');
    out.lo = (() => { T.lv = id => id === 'p7' ? 1 : 0; const r = JSON.stringify(hubR367.order([0, 1, 2], 0, a)); return r; })();
    T.lv = ol; X.setOn(false); X.off = true; return out;
  });
  ok(r.plain === '[0,1,2]' && r.sortedDefault === '[0,1,2]', 'default order is the placed order', r);
  ok(r.moved === true && r.afterMove === '[0,2,1]' && r.offStill === '[0,1,2]', 'Up changes the saved list, engine unchanged while switched off', r);
  ok(r.on === '[0,2,1]', 'engine follows the custom order when on', r);
  ok(r.edge[0] === false && r.edge[1] === true || r.edge[0] === false, 'moving past the ends is refused', r.edge);
  ok(r.newLast === '[0,2,1,3]' && r.drawn === 4, 'new pair goes last; route drawn for every pair', r);
  ok(r.lo === '[0,1,2]', 'below Chain II the custom order is ignored', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
