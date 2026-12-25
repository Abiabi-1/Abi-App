// R454: phones never start 3D (they still draw every look); PC keeps it. Usage: node r454.test.cjs <build dir>. Fake cloud / no cloud only.
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
const PH = { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' };
(async () => {
  const b = await H.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [name, opts] of [['phone', { viewport: { width: 390, height: 844 }, device: PH }], ['phone turned sideways', { viewport: { width: 932, height: 430 }, device: PH }], ['PC', { viewport: { width: 1366, height: 800 } }]]) {
    const c = await H.context(b, opts), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.addInitScript(() => { window.__r437soft = 1; });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
    const r = await p.evaluate(async () => {
      const G = hubGL, blank = [];
      for (const id of Object.keys(G.looks)) {
        const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d');
        let n = 0; for (let k = 0; k < 30 && !n; k++) { hubMotion.draw(x, id, 100, 100, 40, 1, {}); const q = x.getImageData(0, 0, 200, 200).data; for (let i = 3; i < q.length; i += 4) if (q[i] > 12) n++; if (!n) await new Promise(s => setTimeout(s, 100)); if (!G.on()) continue; break; }
        if (!n && !G.on()) blank.push(id);
      }
      return { on: G.on(), ready: G.ready('ast_aurora'), progs: G.progs(), looks: Object.keys(G.looks).length, blank };
    });
    if (name === 'PC') H.check('PC keeps 3D', r.on, JSON.stringify(r));
    else H.check(name + ': no 3D, no shader ever built, every look still drawn', !r.on && !r.ready && r.progs === 0 && r.looks > 60 && !r.blank.length, JSON.stringify(r));
    H.check(name + ': no page errors', !errs.length, errs.join(' | '));
    await c.close();
  }
  await b.close(); H.done();
})();
