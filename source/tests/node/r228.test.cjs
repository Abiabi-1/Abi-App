// R228: Time clock pop-up: punch times can be changed; mini moon replaces the ring; no lag. Usage: node r228.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {});
  await ctx.addInitScript(() => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1');
    const n = new Date(), t = (h, m) => new Date(n.getFullYear(), n.getMonth(), n.getDate(), h, m, 0).getTime();
    localStorage.setItem('hub_hr_v1', JSON.stringify({ set: {}, punches: { [n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0')]: [{ id: 'a', k: 'in', at: t(0, 1) }, { id: 'b', k: 'bs', at: t(0, 10), bt: 'meal' }, { id: 'c', k: 'be', at: t(0, 20) }] } })); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  await p.evaluate(() => { window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
  const t0 = Date.now(); await p.evaluate(() => window.hubHR.openClock()); await p.waitForTimeout(1500);
  const sheet = await p.evaluate(() => ({ btns: document.querySelectorAll('.hr-pl .r227-pe').length, moon: !!document.querySelector('.hr-sh .r227-moon canvas'), ring: !!document.querySelector('.hr-sh .r85-ring'), txt: (document.querySelector('.r227-t') || {}).textContent, painted: (() => { const c = document.querySelector('.r227-moon canvas'); if (!c || !c.width) return false; const d = c.getContext('2d').getImageData(c.width / 2 | 0, c.height / 2 | 0, 1, 1).data; return d[3] > 0; })() }));
  check('3 punch times are buttons', sheet.btns === 3, sheet);
  check('mini moon canvas painted, shows hours + "of 8h today", ring gone', sheet.moon && sheet.painted && !sheet.ring && /h/.test(sheet.txt) && /of 8h today/i.test(sheet.txt), sheet);
  await p.screenshot({ path: '/tmp/r228_sheet.png' });
  // change the break end 00:20 -> 00:25
  await p.click('.hr-pl .r227-pe >> nth=2'); await p.waitForTimeout(400);
  await p.fill('.hr-fm input[name=time]', '00:25'); await p.fill('.hr-fm input[name=why]', 'test'); await p.click('.hr-fm button[type=submit]'); await p.waitForTimeout(600);
  let r = await p.evaluate(() => window.hubHR.calc(window.hubHR.today()).punches.map(x => x.k + ':' + new Date(x.at).getHours() + ':' + new Date(x.at).getMinutes()));
  check('break end changed to 00:25', r.join() === 'in:0:1,bs:0:10,be:0:25', r.join());
  const listed = await p.evaluate(() => [...document.querySelectorAll('.hr-pl .r227-pe')].map(e => e.textContent.trim()));
  check('list refreshed with the new time', /12:25/.test(listed[2]), listed.join('|'));
  // out of order: clock in 00:01 -> 00:15 (after break start 00:10) must be refused
  await p.click('.hr-pl .r227-pe >> nth=0'); await p.waitForTimeout(300);
  await p.fill('.hr-fm input[name=time]', '00:15'); await p.click('.hr-fm button[type=submit]'); await p.waitForTimeout(500);
  r = await p.evaluate(() => window.hubHR.calc(window.hubHR.today()).punches.map(x => new Date(x.at).getMinutes()).join());
  check('out-of-order time refused (clock in stays 00:01)', r === '1,10,25', r);
  // future time refused
  await p.evaluate(() => { const f = document.querySelector('.hr-fm [data-x]'); if (f) f.click(); }); await p.waitForTimeout(300);
  await p.click('.hr-pl .r227-pe >> nth=2'); await p.waitForTimeout(300);
  await p.fill('.hr-fm input[name=time]', '23:59'); await p.click('.hr-fm button[type=submit]'); await p.waitForTimeout(400);
  r = await p.evaluate(() => window.hubHR.calc(window.hubHR.today()).punches.map(x => new Date(x.at).getMinutes()).join());
  check('future time refused', r === '1,10,25' || new Date().getHours() === 23, r);
  // lag: sheet open for 12 s, then longtasks
  await p.evaluate(() => { const f = document.querySelector('.hr-fm [data-x]'); if (f) f.click(); });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => { window.__lt = []; }); await p.waitForTimeout(12000);
  const lt = await p.evaluate(() => window.__lt);
  check('no long task over 400 ms in 12 s with the sheet open (4x slowdown)', !lt.some(x => x > 400), lt.join());
  const ms = await p.evaluate(async () => { const t = performance.now(); for (let i = 0; i < 20; i++) { window.hubHR.closeClock && window.hubHR.closeClock(); window.hubHR.openClock(); await new Promise(r => requestAnimationFrame(r)); } return (performance.now() - t) / 20; });
  check('opening the pop-up takes under 120 ms each (4x slowdown)', ms < 120, ms);
  check('no page errors', !errs.length, errs.join('|'));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
