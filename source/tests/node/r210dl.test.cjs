// R210: on a phone an input with a browser suggestion list (list=) is converted to the app's own list. Usage: node r210dl.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + JSON.stringify(x))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 390, height: 800 }, device: { hasTouch: true, isMobile: true } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  await p.evaluate(() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:100px;left:10px;width:300px;z-index:99990;background:#000'; d.innerHTML = '<input id="tdl" list="tdlL" style="width:280px;height:40px"><datalist id="tdlL"><option value="Acme Hotel"><option value="Beach Villa"><option value="Acme Resort"></datalist>'; document.body.appendChild(d); });
  await p.touchscreen.tap(100, 120); await p.waitForTimeout(300);
  const a = await p.evaluate(() => { const i = document.getElementById('tdl'); return { list: i.hasAttribute('list'), dl: i.getAttribute('data-dl') }; });
  ck('list attribute removed on touch, kept as data-dl', !a.list && a.dl === 'tdlL', a);
  await p.keyboard.type('acm'); await p.waitForTimeout(300);
  const n = await p.evaluate(() => Array.from(document.querySelectorAll('.r92-dl button')).map(x => x.textContent));
  ck('app list shows 2 matches', n.length === 2 && n.indexOf('Acme Hotel') >= 0, n);
  await p.evaluate(() => document.querySelector('.r92-dl button').click()); await p.waitForTimeout(200);
  const v = await p.evaluate(() => ({ v: document.getElementById('tdl').value, open: !!document.querySelector('.r92-dl') }));
  ck('tap fills the box and closes the list', /Acme/.test(v.v) && !v.open, v);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
