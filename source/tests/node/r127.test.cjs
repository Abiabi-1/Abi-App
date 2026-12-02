// Round 127: no glow on a pressed button. Usage: node r127.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.evaluate(() => { const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:30px;top:120px;z-index:99999;background:#000;padding:10px'; h.innerHTML = '<button id="r127b" style="width:120px;height:40px;border-radius:999px;border:0;background:#111;color:#fff">Press me</button>'; document.body.appendChild(h); });
  const bx = await p.locator('#r127b').boundingBox(); await p.mouse.move(bx.x + 20, bx.y + 20); await p.mouse.down(); await p.waitForTimeout(250);
  const sh = await p.evaluate(() => ({ s: getComputedStyle(document.getElementById('r127b')).boxShadow, act: document.getElementById('r127b').matches(':active') }));
  check('PC: a pressed button has no inset glow', sh.act && !/inset/.test(sh.s), JSON.stringify(sh)); await p.mouse.up();
  check('PC: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await ctx.close(); await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
