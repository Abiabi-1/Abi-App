// R404s: portal pair selector
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const S = hubR404pp, T = hubR312tree, ol = T.lv; T.lv = id => id === 'p1' ? 3 : ol.call(T, id); const out = {};
    const pairs = [{ o: { x: 100, y: 100, t: 5 }, b: { x: 200, y: 100, t: 6 } }, { o: { x: 300, y: 300, t: 1 }, b: { x: 400, y: 300, t: 9 } }];
    S.set(-1); out.autoT = S.target('o', pairs); out.autoW = S.willReplace('o', pairs, 2); out.autoWb = S.willReplace('b', pairs, 2);
    S.set(0); out.selT = S.target('b', pairs) === pairs[0]; out.selW = S.willReplace('b', pairs, 2);
    S.set(5); out.badT = S.target('o', pairs); S.set(-1);
    out.addOnly = S.willReplace('o', [{ b: { x: 1, y: 1, t: 1 } }], 2);
    const c = document.createElement('canvas'); c.width = 500; c.height = 500; const cx = c.getContext('2d'); out.n = S.draw(cx, out.autoW); out.none = S.draw(cx, null);
    T.lv = id => id === 'p1' ? 2 : ol.call(T, id); S.set(0); out.low = S.target('o', pairs); S.set(-1); T.lv = ol; S.off = true; out.off = S.target('o', pairs); S.off = false; out.stored = localStorage.getItem('hub_r404_pp');
    // engine: with pair 1 selected, a new orange shot lands in pair 1 (replacing its orange end)
    T.lv = id => ({ p1: 3, p2: 1 }[id] || ol.call(T, id)); const P = hubR312po; P.clear(); P.place('o', 50, 50); P.place('b', 80, 80); P.place('o', 500, 500); P.place('b', 530, 530); const before = P.pairs().length;
    S.set(0); const had = P.pairs()[0].o.x; P.place('o', 700, 700); out.engine = [P.pairs()[0].o.x, P.pairs()[1].o.x, before]; S.set(-1); P.clear(); T.lv = ol; return out;
  });
  ok(r.autoT === null && r.autoW && r.autoW.i === 1 && r.autoW.c === 'o', 'auto = old rule (oldest of the colour)', r.autoW);
  ok(r.selT === true && r.selW && r.selW.i === 0 && r.selW.c === 'b', 'selected pair is the target and the replaced end', r.selW);
  ok(r.badT === null && r.low === null && r.off === null && r.stored === null, 'bad index / below level III / off = old rule', r);
  ok(r.addOnly === null && r.n === 1 && r.none === 0, 'adding an end replaces nothing; ring draws', r);
  ok(r.engine && r.engine[0] === 700 && r.engine[1] === 500, 'engine place() honours the selected pair', r.engine);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
