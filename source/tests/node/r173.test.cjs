// R173: quiet top button, per-area scroll bars, base box design, Day End top box + Quick Add borderless
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (x === undefined ? '' : typeof x === 'string' ? x : JSON.stringify(x)))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(6500);
  const go = async k => { await p.evaluate(k => document.querySelector('#navDrawer .nv-i[data-nv="' + k + '"]').click(), k); await p.waitForTimeout(1500); };
  await p.waitForSelector('#r172Side',{state:'attached',timeout:20000}); await p.waitForTimeout(500);
  // top button
  let r = await p.evaluate(() => { const b = document.getElementById('r172Side'), s = b.querySelector('svg'); return { op: getComputedStyle(s).opacity, paths: (s.querySelector('path').getAttribute('d').match(/M/g) || []).length }; });
  ck('Top button: icon hidden at rest, double arrows', r.op === '0' && r.paths === 2, r);
  const bb = await p.evaluate(() => { const r = document.getElementById('r172Side').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.move(bb[0] + 90, bb[1]); await p.waitForTimeout(300);
  const near = await p.evaluate(() => +document.getElementById('r172Side').style.getPropertyValue('--r173p'));
  await p.mouse.move(bb[0], bb[1]); await p.waitForTimeout(400);
  const on = await p.evaluate(() => ({ op: getComputedStyle(document.querySelector('#r172Side svg')).opacity, p: +document.getElementById('r172Side').style.getPropertyValue('--r173p') }));
  ck('Top button: glow brightens when the pointer is near; icon shows on hover', near > 0 && on.p > near && on.op === '1', { near, on });
  // scroll bars: only the moving area
  await go('analytics');
  r = await p.evaluate(async () => {
    const a = document.createElement('div'), c = document.createElement('div');
    [a, c].forEach(e => { e.style.cssText = 'position:fixed;top:100px;width:100px;height:100px;overflow:auto;z-index:1'; e.innerHTML = '<div style="height:400px"></div>'; document.body.appendChild(e); });
    a.style.left = '300px'; c.style.left = '500px'; a.id = 'sbA'; c.id = 'sbC';
    a.scrollTop = 50; await new Promise(r => setTimeout(r, 200));
    const o = { a: a.hasAttribute('data-r173s'), c: c.hasAttribute('data-r173s'), html: document.documentElement.hasAttribute('data-r128s') };
    await new Promise(r => setTimeout(r, 1300)); o.after = a.hasAttribute('data-r173s'); a.remove(); c.remove(); return o;
  });
  ck('Scroll bar: only the scrolled area is marked, mark goes away', r.a && !r.c && !r.after, r);
  // base boxes
  for (const [k, sels] of [['analytics', ['.an-c', '.an-k']], ['lost', ['.ld-tile']], ['tasks', ['.tk-bar']], ['dealboard', ['.cm-col']]]) {
    await go(k);
    const o = await p.evaluate(sels => sels.map(s => { const e = document.querySelector(s); if (!e) return s + ' none'; const c = getComputedStyle(e); return (c.borderTopWidth === '0px' && /url/.test(c.backgroundImage) && c.boxShadow !== 'none') ? 'ok' : s + ' ' + c.borderTopWidth + ' ' + c.boxShadow.slice(0, 30); }), sels);
    ck(k + ': boxes use the Dashboard design (no border, filigree, glow)', o.every(x => x === 'ok'), o);
  }
  // day end top box + quick add
  await go('day');
  r = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, e = d.querySelector('.day-card'), c = getComputedStyle(e); return { b: c.borderTopWidth, sh: c.boxShadow }; });
  ck('Day End top box: borderless, no glow', r.b === '0px' && r.sh === 'none', r);
  await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaTab').click()); await p.waitForTimeout(1200);
  r = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; return [...d.querySelectorAll('#qaPanel input:not([type=hidden]),#qaPanel select')].filter(e => e.getBoundingClientRect().width > 20).map(e => { const c = getComputedStyle(e); return c.borderTopWidth + '|' + c.boxShadow; }).filter(x => x !== '0px|none'); });
  ck('Quick Add: inputs borderless, no glow', r.length === 0, r);
  ck('no page errors', errs.length === 0, errs);
  console.log('FAILS ' + fails); await b.close();
})();
