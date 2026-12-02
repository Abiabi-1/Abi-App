// Round 121: no cursor glow in Day End only. Usage: node r121.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp] of [['PC', { width: 1280, height: 900 }], ['phone', { width: 390, height: 820 }]]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
    const r = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const el = d.createElement('div'); el.className = 'hour-block'; el.style.cssText = 'height:60px;position:relative'; d.body.appendChild(el); const a = getComputedStyle(el, '::after'); const o = { cls: d.documentElement.classList.contains('r118-nospot'), op: a.opacity, bg: a.backgroundImage }; el.remove(); return o; });
    check(name + ': Day End page is marked no-spotlight and its box layer is off', r.cls && r.op === '0' && r.bg === 'none', JSON.stringify(r));
    if (name === 'PC') { const mv = await p.evaluate(async () => { const d = document.getElementById('fDay').contentDocument, el = d.querySelector('.hour-block'); if (!el) return 'none'; const rc = el.getBoundingClientRect(), f = document.getElementById('fDay').getBoundingClientRect(); el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: rc.left + 20, clientY: rc.top + 10, pointerType: 'mouse' })); await new Promise(r => setTimeout(r, 200)); return el.style.getPropertyValue('--mx') || ''; }); check('PC: moving the mouse in Day End sets no glow position', mv === '' || mv === 'none', mv); }
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1500);
    const hub = await p.evaluate(() => { const el = document.createElement('div'); el.className = 'r105-row'; el.style.cssText = 'position:fixed;left:10px;top:10px;width:200px;height:40px;z-index:99999'; document.body.appendChild(el); const a = getComputedStyle(el, '::after').backgroundImage; el.remove(); return a; });
    check(name + ': other sections keep the glow layer', /radial-gradient/.test(hub), hub);
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
