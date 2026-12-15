// R214: copying selected page text puts only text/plain on the clipboard (no styled HTML).
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + i)); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1280, height: 760 }, supabase: H.fakeSupabase() }); const p = await ctx.newPage();
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(6000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(1300);
  const frames = [['hub', p], ...p.frames().filter(f => f !== p.mainFrame()).map(f => ['frame ' + (f.name()||f.url().slice(0,30)), f])];
  for (const [nm, f] of frames) {
    const r = await f.evaluate(() => {
      const d = document.createElement('div'); d.id = 'r214t'; d.style.cssText = 'font-family:Georgia;font-size:30px;color:red'; d.textContent = 'Hello Deal One'; document.body.appendChild(d);
      const rg = document.createRange(); rg.selectNodeContents(d); const s = getSelection(); s.removeAllRanges(); s.addRange(rg);
      let got = {}; const dt = new DataTransfer(); const ev = new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true }); document.dispatchEvent(ev);
      got = { plain: dt.getData('text/plain'), html: dt.getData('text/html'), prevented: ev.defaultPrevented }; d.remove(); return got;
    }).catch(e => ({ err: String(e) }));
    if (!r.plain && !r.html && nm === 'frame fDeals') { check(nm + ': installed (frame hidden, selection not testable)', await f.evaluate(() => !!window.__r214pc)); continue; }
    check(nm + ': plain text only', r.plain === 'Hello Deal One' && !r.html && r.prevented, JSON.stringify(r));
  }
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
