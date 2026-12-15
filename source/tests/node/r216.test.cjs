// R216: copy, cut and drag of selected page text carry only text/plain (hub, Day End, Won Deals).
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1280, height: 760 }, supabase: H.fakeSupabase() }); const p = await ctx.newPage();
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(6000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(1300);
  for (const [nm, f] of [['hub', p], ['Day End', p.frames().find(x => x.name() === 'fDay')]]) {
    const r = await f.evaluate(() => {
      const d = document.createElement('div'); d.style.cssText = 'font-family:Georgia;font-size:30px;color:red'; d.textContent = 'Hello Deal One'; document.body.appendChild(d);
      const rg = document.createRange(); rg.selectNodeContents(d); const s = getSelection(); s.removeAllRanges(); s.addRange(rg);
      const o = {}; for (const t of ['copy', 'cut']) { const dt = new DataTransfer(); const ev = new ClipboardEvent(t, { clipboardData: dt, bubbles: true, cancelable: true }); d.dispatchEvent(ev); o[t] = [dt.getData('text/plain'), dt.getData('text/html'), ev.defaultPrevented]; }
      const dt2 = new DataTransfer(); dt2.setData('text/html', '<b style="font-family:Georgia">x</b>'); const dg = new DragEvent('dragstart', { dataTransfer: dt2, bubbles: true, cancelable: true }); d.dispatchEvent(dg); o.drag = [dt2.getData('text/plain'), dt2.getData('text/html')];
      d.remove(); return o;
    });
    check(nm + ': copy plain only', r.copy[0] === 'Hello Deal One' && !r.copy[1] && r.copy[2], JSON.stringify(r.copy));
    check(nm + ': cut plain only', r.cut[0] === 'Hello Deal One' && !r.cut[1] && r.cut[2], JSON.stringify(r.cut));
    check(nm + ': drag plain only', r.drag[0] === 'Hello Deal One' && !r.drag[1], JSON.stringify(r.drag));
  }
  const d = await p.frames().find(x => x.name() === 'fDeals').evaluate(() => !!window.__r214pc); check('Won Deals: installed', d);
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
