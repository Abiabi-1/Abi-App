// R285 lag check: main-thread busy time and long tasks with a 4x CPU slowdown, Day End idle with the desktop asteroid off / on / busy (bodies thrown around) / box scrolled away, plus other sections. Fake cloud only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')], whatsapp: [], tickets: [], other: [] }, '09:00': { tasks: [], calls: [], whatsapp: [e('w1', 'E')], tickets: [], other: [e('o1', 'F')] }, '10:00': { tasks: [e('t3', 'G')], calls: [], whatsapp: [], tickets: [], other: [e('o2', 'H')] }, '11:00': { tasks: [e('t4', 'I'), e('t5', 'J')], calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 1366, height: 800 }, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x).slice(0, 200)));
  await p.addInitScript(() => { window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(x => window.__lt.push(Math.round(x.duration)))).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(7000);
  const cdp = await p.context().newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const met = async () => { const m = (await cdp.send('Performance.getMetrics')).metrics, g = n => (m.find(x => x.name === n) || {}).value || 0; return { task: g('TaskDuration'), script: g('ScriptDuration'), t: g('Timestamp') }; };
  async function run(name, ms, act) { await p.evaluate(() => { window.__lt.length = 0; }); const a = await met(); if (act) act(); await p.waitForTimeout(ms); const c = await met(); const busy = (c.task - a.task) / (c.t - a.t) * 100, scr = (c.script - a.script) / (c.t - a.t) * 100, lt = await p.evaluate(() => window.__lt.slice()); console.log(name.padEnd(46), 'busy ' + busy.toFixed(1) + '%  script ' + scr.toFixed(1) + '%  long tasks ' + lt.length + ' max ' + (lt.length ? Math.max(...lt) : 0) + ' ms'); return { busy, scr, lt }; }
  await p.evaluate(() => window.hubR126.set('dka', false)); await p.waitForTimeout(2500);
  const off = await run('Day End idle, desktop asteroid OFF (old)', 6000);
  await p.evaluate(() => window.hubR126.set('dka', true)); await p.waitForTimeout(3000);
  const on = await run('Day End idle, desktop asteroid ON', 6000);
  const busyAct = await run('bodies thrown around + cracks (continuous)', 6000, () => { p.evaluate(() => { window.__iv = setInterval(() => { const a = window.hubR269a, d = a.dk(), B = a.b(); B.mode = 'fly'; B.sw = null; B.t = 0; B.uAt = performance.now(); B.x = 800; B.y = d.box.t + 110; B.vx = (Math.random() - 0.5) * 600; B.vy = -(900 + Math.random() * 800); a.mls().forEach((el, i) => { const m = a.ml(i); m.mode = 'fly'; m.sw = null; m.t = 0; m.uAt = performance.now(); m.x = 700 + i * 40; m.y = d.box.t + 160; m.vx = (Math.random() - 0.5) * 900; m.vy = -(500 + Math.random() * 700); }); }, 1400); }); });
  await p.evaluate(() => { clearInterval(window.__iv); window.hubR269a.home(); }); await p.waitForTimeout(3000);
  const away = await run('Day End, moon box scrolled away (loop sleeps)', 5000, () => { p.evaluate(() => { document.getElementById('fDay').contentWindow.scrollTo(0, 2600); }); });
  await p.evaluate(() => { document.getElementById('fDay').contentWindow.scrollTo(0, 0); });
  await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(3000);
  const dash = await run('Dashboard idle (asteroid hidden)', 5000);
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const scroll = await run('Day End: scroll the page up and down', 5000, () => { p.evaluate(() => { let y = 0, dir = 1; window.__sv = setInterval(() => { y += dir * 60; if (y > 1500 || y < 0) dir = -dir; document.getElementById('fDay').contentWindow.scrollTo(0, y); }, 40); }); });
  await p.evaluate(() => { clearInterval(window.__sv); document.getElementById('fDay').contentWindow.scrollTo(0, 0); });
  const ok = (n, c) => console.log((c ? 'ok   ' : 'FAIL ') + n);
  ok('asteroid ON idle: script time at most 8 points above OFF (4x slowdown)', on.scr - off.scr < 8);
  ok('asteroid ON idle: script time below 15%', on.scr < 15);
  ok('no long task above 400 ms while idle or being thrown around', Math.max(0, ...on.lt, ...busyAct.lt) < 400);
  ok('scrolled away: script time not above OFF + 3', away.scr < off.scr + 3);
  ok('no page errors', errs.length === 0);
  console.log('errors', errs.slice(0, 3));
  await b.close();
})();
