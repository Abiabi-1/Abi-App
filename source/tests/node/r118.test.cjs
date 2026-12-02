// Round 118: one base for every box. Usage: node r118.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp] of [['PC', { width: 1280, height: 900 }], ['phone', { width: 390, height: 820 }]]) {
    const ctx = await H.context(b, { viewport: vp });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    check(name + ': box base loaded (style + selector)', await p.evaluate(() => !!document.getElementById('hubR118') && /r86-card/.test(window.hubBoxSel || '') && /db-tile/.test(window.hubBoxSel)));
    // test boxes of the newer kinds, in the hub
    const r = await p.evaluate(async () => {
      const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:20px;top:20px;width:300px;z-index:99999;background:#000'; document.body.appendChild(h);
      const cls = ['r86-card', 'r88-card', 'r100-a', 'r105-row', 'r106-day', 'hr-card', 'r86-nc', 'tk-card', 'r118-box'];
      cls.forEach(c => { const d = document.createElement(c === 'r86-nc' ? 'button' : 'div'); d.className = c; d.style.cssText = 'height:50px;margin:6px;color:#fff'; d.textContent = 'Box ' + c; d.dataset.c = c; h.appendChild(d); });
      return cls;
    });
    const out = [], CONT = ['r86-card', 'r88-card', 'hr-card', 'r118-box'];   // Round 122: containers do not light their writing, interactive boxes do
    for (const c of r) {
      const sel = '[data-c="' + c + '"]'; const bx = await p.locator(sel).boundingBox();
      if (name === 'PC') { await p.mouse.move(bx.x + 30, bx.y + 20); await p.mouse.move(bx.x + 40, bx.y + 22); await p.waitForTimeout(450); }
      const v = await p.evaluate(s => { const e = document.querySelector(s); const a = getComputedStyle(e, e.classList.contains('r86-nc') ? '::before' : '::after'); return { mx: e.style.getPropertyValue('--mx'), op: a.opacity, ts: getComputedStyle(e).textShadow, bg: a.backgroundImage }; }, sel);
      if (name === 'PC') out.push([c, !!v.mx && v.op === '1' && /radial-gradient/.test(v.bg) && (CONT.indexOf(c) >= 0 ? v.ts === 'none' : v.ts !== 'none')]);
      else out.push([c, /radial-gradient/.test(v.bg)]);
    }
    out.forEach(([c, ok]) => check(name + ': ' + c + (name === 'PC' ? ' follows the cursor; writing glows only if interactive' : ' carries the spotlight layer'), ok));
    // old boxes still work
    const old = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'db-tile'; document.body.appendChild(d); const t = getComputedStyle(d, '::after').backgroundImage; d.remove(); return t; });
    check(name + ': old dashboard tiles still have their spotlight', /radial-gradient/.test(old), old);
    // frames get the sheet
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const fr = await p.evaluate(() => ['fDay', 'fDeals'].map(id => { const f = document.getElementById(id), d = f && f.contentDocument; return !!(d && d.getElementById('r118Fr')); }));
    check(name + ': Day End and Won Deals pages receive the base', fr[0] && fr[1], JSON.stringify(fr));
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
