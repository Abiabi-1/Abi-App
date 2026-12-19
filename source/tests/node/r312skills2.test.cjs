const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 220))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6500);
  const r = await p.evaluate(async () => { const h = window.hubR312, t = window.hubR312tree, m = window.hubR312mt, o = {};
    document.getElementById('fDay').contentWindow.__r300.points = () => ({ total: 30000 });
    o.buy = ['e1','e2','e3','a4','p5'].map(i => t.buy(i)); o.lv = ['e1','e2','e3','a4','p5'].map(i => t.lv(i));
    const th = h.byId.th_deco; o.base = th.p; h.buy('th_deco'); const s = h.shop(); o.own = !!s.own.th_deco;
    o.undoOld = (s.own.th_deco.t = Date.now() - 1200000, h.undo('th_deco'));   // 20 min old: e3 lvl1 = 30 min -> still undoable
    o.called = m.call(400, 400); await new Promise(r => setTimeout(r, 300)); o.n1 = m.count(); o.again = m.call(400, 400);
    await new Promise(r => setTimeout(r, 2500)); o.n2 = m.count(); m.exit(300, 300); o.n3 = m.count(); await new Promise(r => setTimeout(r, 1500)); o.n4 = m.count();
    const od = h.byId.th_crystal; o.cry = od.p; return o; });
  ck('nodes buyable and leveled', r.buy.every(Boolean) && r.lv.join() === '1,1,1,1,1', r);
  ck('longer undo (30 min) lets a 20 min old buy be undone', r.undoOld === true, r);
  ck('meteor call spawns rocks, 8 s cool-down blocks a second', r.called && r.n1 > 0 && r.again === false, r);
  ck('shower ends (no leftovers), exit shower adds sparks then ends', r.n2 === 0 && r.n3 > 0 && r.n4 === 0, r);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
