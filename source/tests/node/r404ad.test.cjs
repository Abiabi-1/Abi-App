// R404y: wingmen / missile visuals
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(async () => {
    const X = hubR404wm, out = {}, c = document.createElement('canvas'); c.width = 600; c.height = 400; const cx = c.getContext('2d');
    const cnt = () => { const d = cx.getImageData(0, 0, 600, 400).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
    out.flame = X.flame(cx, 300, 200, 0, '255,170,120', 1000) > 5; out.flamePx = cnt() > 20; cx.clearRect(0, 0, 600, 400);
    out.padOn = X.pad(cx, 100, 100, 100, '255,170,120') === true; out.padPx = cnt() > 10; out.padEnd = X.pad(cx, 100, 100, 700, '1,1,1') === false; cx.clearRect(0, 0, 600, 400);
    out.pathOn = X.pathPrev(cx, 10, 10, 500, 300, 100, 800, '255,170,120') === true; out.pathPx = cnt() > 30; out.pathEnd = X.pathPrev(cx, 10, 10, 500, 300, 900, 800, '1,1,1') === false;
    // live: push bodies into the real list and draw frame
    const A = hubR312rk.bodies(), T = hubR312tree, ol = T.lv; T.lv = id => (id === 'r4' || id === 'r5') ? 3 : ol.call(T, id);
    A.push({ k: 'w', x0: 100, y0: 800, tx: 600, ty: 200, o: 0, t: 0.1, T: 1.6, tr: [100, 800, 110, 790, 130, 770] }, { k: 'm', x: 1200, y: 700, vx: -300, vy: -200, tx: 600, ty: 200, R: 40, w: 0, tr: [], L: 0 });
    await new Promise(r => setTimeout(r, 300)); const cv = document.getElementById('r404Wm'); out.canvas = !!cv;
    const cc = cv ? cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data : []; let n = 0; for (let i = 3; i < cc.length; i += 4) if (cc[i]) n++; out.live = n > 50;
    A.length = 0; T.lv = ol; await new Promise(r => setTimeout(r, 400)); const c2 = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let m = 0; for (let i = 3; i < c2.length; i += 4) if (c2[i]) m++; out.cleared = m === 0; X.off = true; return out;
  });
  ok(r.flame && r.flamePx, 'engine flame draws', r);
  ok(r.padOn && r.padPx && r.padEnd, 'launch pad ring fades out', r);
  ok(r.pathOn && r.pathPx && r.pathEnd, 'dashed path preview fades out', r);
  ok(r.canvas && r.live && r.cleared, 'live overlay draws on bodies and clears when empty', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
