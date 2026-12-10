// Round 198: phone date / time pickers never double (no native focus, native box untouchable, one app picker).
// Usage: node r198.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const ctx = await H.context(b, { supabase: sb, viewport: { width: 390, height: 844 }, device: { hasTouch: true, isMobile: true } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(8000);
  await p.evaluate(() => { const l = document.getElementById('cloudLogin'); if (l) l.remove(); });
  await p.evaluate(() => window.hubShow('analytics')); await p.waitForTimeout(1800);
  const info = await p.evaluate(() => { const i = document.querySelector('#analyticsView input[type=date]'); if (!i) return null; const r = i.getBoundingClientRect(); i.scrollIntoView({ block: 'center' }); const r2 = i.getBoundingClientRect(); return { np: document.documentElement.classList.contains('r92-np'), pe: getComputedStyle(i).pointerEvents, x: r2.x + r2.width / 2, y: r2.y + r2.height / 2, v: i.value }; });
  check('phone mode class + native date box untouchable', info && info.np && info.pe === 'none', JSON.stringify(info));
  // native focus is a no-op
  const nf = await p.evaluate(() => { const i = document.querySelector('#analyticsView input[type=date]'); i.focus(); return document.activeElement === i; });
  check('native focus() on a date box does nothing in phone mode', nf === false);
  await p.touchscreen.tap(info.x, info.y); await p.waitForTimeout(700);
  const st = await p.evaluate(() => ({ pops: document.querySelectorAll('.r92-pop').length, active: document.activeElement && document.activeElement.type, cal: !!document.querySelector('.r92-pop .r92-d') }));
  check('one tap opens exactly one app picker', st.pops === 1 && st.cal, JSON.stringify(st));
  check('the native date box was not focused', st.active !== 'date', JSON.stringify(st));
  // pick a day
  const before = info.v;
  const picked = await p.evaluate(() => { const d = [...document.querySelectorAll('.r92-pop .r92-d')].find(x => !x.classList.contains('on') && !x.classList.contains('dis') && /^\d+$/.test(x.textContent.trim())); if (!d) return null; d.click(); return d.textContent.trim(); });
  await p.waitForTimeout(500);
  const after = await p.evaluate(() => ({ v: document.querySelector('#analyticsView input[type=date]').value, pops: document.querySelectorAll('.r92-pop').length }));
  check('picking a day writes the box and closes the picker', picked && after.v !== before && after.pops === 0, JSON.stringify({ picked, before, after }));
  // time box: create one in the page the way the app does (clock dialog style) and tap it
  const tinfo = await p.evaluate(() => { const i = document.createElement('input'); i.type = 'time'; i.value = '09:30'; i.id = 'tTest'; i.style.cssText = 'position:fixed;left:60px;top:300px;width:160px;height:44px;z-index:9999'; document.body.appendChild(i); return new Promise(r => setTimeout(() => r({ pe: getComputedStyle(i).pointerEvents }), 300)); });
  check('a time box added later is untouchable too', tinfo.pe === 'none', JSON.stringify(tinfo));
  await p.touchscreen.tap(140, 322); await p.waitForTimeout(700);
  const ts = await p.evaluate(() => ({ pops: document.querySelectorAll('.r92-pop').length, active: document.activeElement && document.activeElement.id, clock: !!document.querySelector('.r92-pop .r92-d') }));
  check('tap on the time box opens one app time picker, native box not focused', ts.pops === 1 && ts.active !== 'tTest' && ts.clock, JSON.stringify(ts));
  await p.evaluate(() => window.hubR92 && window.hubR92.close());
  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
