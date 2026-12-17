// R295: T8 flight never repeats, rocket always visible, moonlet/asteroid never crash by themselves. Fake cloud only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(typeof i === 'string' ? i : JSON.stringify(i)).slice(0, 500))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); const h = new Date().getHours(), hk = pad(h) + ':00'; return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { [hk]: { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 1366, height: 800 }, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x && (x.stack || x.message || x)).slice(0, 220)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(6500);
  const wait = ms => p.waitForTimeout(ms);
  const W = () => document.getElementById('fDay').contentWindow;
  // sample: visible rocket pixels on the orbit canvas
  const probe = () => p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, c = w.document.getElementById('r258Cv'); if (!c) return { cv: 0, act: w.__r258.active() }; const x = c.getContext('2d'); let n = 0; try { const d = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 7) if (d[i] > 40) n++; } catch (e) {} return { cv: 1, act: w.__r258.active(), px: n, disp: c.style.display, op: c.style.opacity }; });
  for (const T of [1, 5, 8]) {
    await p.evaluate(T => { const w = document.getElementById('fDay').contentWindow; w.__r258.ghCount = () => T; w.__r258.log.length = 0; }, T);
    const t0 = Date.now(); await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; const h = new Date().getHours(); w.eval("lastAddedEntry={hk:'" + (h < 10 ? '0' : '') + h + ":00',sk:'tasks'}"); w.__r258.go({ from: { x: 300, y: 300 } }); });
    const seen = []; let max = 0, gos = 0;
    for (let i = 0; i < 45; i++) { await wait(1000); const q = await probe(); seen.push(q.act + ':' + (q.px || 0)); }
    const logN = await p.evaluate(() => document.getElementById('fDay').contentWindow.__r258.log.length);
    ck('T' + T + ': flight ends and does not repeat (active 0 in the last 12 s)', seen.slice(-12).every(s => s.split(':')[0] === '0'), seen.join(' '));
    ck('T' + T + ': rocket pixels were drawn while flying', seen.some(s => +s.split(':')[1] > 30), seen.join(' '));
  }
  // twin flight must not start another twin
  await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; w.__r258.ghCount = () => 8; w.__r258.log.length = 0; const h = new Date().getHours(); w.eval("lastAddedEntry={hk:'" + (h < 10 ? '0' : '') + h + ":00',sk:'tasks'}"); w.__r258.go({ twin: true, from: { x: 300, y: 300 } }); });
  await wait(26000); const logT = await p.evaluate(() => document.getElementById('fDay').contentWindow.__r258.log.filter(x => x.T).length);
  ck('a twin flight never spawns another twin (1 flight logged)', logT === 1, logT);
  // crash at T6: moonlets pushed by the shock pass through, only one boom
  const home = () => p.evaluate(() => { const B = window.hubR269a.b(); B.mode = 'orbit'; B.sw = null; });
  for (const T of [6, 8]) {
    await p.evaluate(T => { const w = document.getElementById('fDay').contentWindow; w.__r258.ghCount = () => T; window.hubR269a.setTier(T, false); w.__r258.snd.length = 0; }, T); await wait(2500);
    await p.evaluate(() => window.hubR269a.crash()); await wait(9000);
    const q = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; return { boom: w.__r258.snd.filter(x => x.k === 'boom').length, hitx: w.__r258.snd.filter(x => x.k === 'hitx').length }; });
    ck('T' + T + ': one crash only, no chain of crashes', q.hitx <= 1, q);
    await home(); await wait(2500);
  }
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS: ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
