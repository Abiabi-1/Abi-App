// R293: scroll fix (bounce once then break through, orbit never pushed, big jumps, tail), milestones, tiers. Fake cloud only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(typeof i === 'string' ? i : JSON.stringify(i)).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')], whatsapp: [], tickets: [], other: [] }, '09:00': { tasks: [], calls: [], whatsapp: [e('w1', 'E')], tickets: [], other: [e('o1', 'F')] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 1366, height: 800 }, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x && (x.stack || x.message || x)).slice(0, 220)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(6500);
  const wait = ms => p.waitForTimeout(ms);
  const S = () => p.evaluate(() => { const a = window.hubR269a, d = a.dk(), B = a.b(); return { x: B.x, y: B.y, vx: B.vx, vy: B.vy, mode: B.mode, sw: B.sw, cr: d.cr.map(o => ({ k: o.k, s: o.s, st: o.st })), gone: a.gone(), box: d.box, view: d.view, qa: d.qa, on: d.on, kick: d.kick }; });
  const SET = (o) => p.evaluate(o => { const B = window.hubR269a.b(); B.mode = 'fly'; B.sw = null; B.t = 0; B.idle = 0; B.pk = 0; B.uAt = performance.now(); B.tr = []; Object.assign(B, o); }, o);
  const clr = () => p.evaluate(() => { const d = window.hubR269a.dk(); d.cr.length = 0; });
  const home = () => p.evaluate(() => { const B = window.hubR269a.b(); B.mode = 'orbit'; B.sw = null; });

  const fr = () => document.getElementById('fDay').contentWindow;
  const scr = (dy) => p.evaluate(d => document.getElementById('fDay').contentWindow.scrollBy(0, d), dy);
  const scrTo = (y) => p.evaluate(d => document.getElementById('fDay').contentWindow.scrollTo(0, d), y);
  const FREE = (o) => p.evaluate(o => { const B = window.hubR269a.b(); B.mode = 'fly'; B.sw = { box: false, qa: false }; B.t = 0; B.idle = 0; B.pk = 0; B.uAt = performance.now(); B.tr = []; B.br = null; B.bn = null; Object.assign(B, o); }, o);
  let s = await S(); ck('desktop mode on', s.on === true);
  // ---- orbit never pushed by scrolling
  await scrTo(0); await wait(600);
  const mx = []; for (let i = 0; i < 6; i++) { await scr(120); await wait(90); mx.push(await p.evaluate(() => window.hubR269a.b().mode)); }
  ck('orbiting asteroid stays in orbit while the page scrolls', mx.every(m => m === 'orbit'), mx);
  await scrTo(0); await wait(600);
  // ---- free body: bounce once, then break through, rides with the page
  const v0 = (await S()).view; await FREE({ x: 700, y: v0.t + 250, vx: 0, vy: 0 }); await wait(150);
  const trace = []; for (let i = 0; i < 8; i++) { await scr(90); await wait(100); const q = await p.evaluate(() => { const B = window.hubR269a.b(); return { y: B.y, vy: B.vy, br: B.br, mode: B.mode }; }); trace.push(q); }
  ck('scroll down: free body reaches the ceiling and breaks through (br = t)', trace.some(q => q.br === 't'), trace);
  ck('no scroll kick: speed stays small', trace.every(q => Math.abs(q.vy) < 700), trace.map(q => q.vy));
  ck('stays free (fly), not sent home at once', trace.every(q => q.mode === 'fly'), trace.map(q => q.mode));
  await wait(1500); const y2 = (await S()).y; ck('broken-through body went above the view', y2 < v0.t, [y2, v0.t]);
  ck('a view crack exists', await p.evaluate(() => window.hubR269a.dk().vc.length >= 1));
  // box in view again -> goes home
  await scrTo(0); await wait(2500); s = await S(); ck('scroll back to the box: the edge closes behind it (br cleared), still in play', await p.evaluate(() => !window.hubR269a.b().br), s.mode); await p.evaluate(() => { window.hubR269a.b().uAt = performance.now() - 8000; }); await wait(1500); s = await S(); ck('then it flies home', s.mode === 'return' || s.mode === 'orbit', s.mode);
  await wait(2000);
  // ---- bounce then heal when scrolling stops
  await scrTo(0); await wait(500); await FREE({ x: 700, y: v0.t + 40, vx: 0, vy: -300 }); await wait(250);
  const b1 = await p.evaluate(() => { const B = window.hubR269a.b(); return { bn: !!B.bn, br: B.br, y: B.y }; }); ck('hit the ceiling without scrolling = one soft bounce, no break', b1.bn && !b1.br, b1);
  await wait(1900); const b2 = await p.evaluate(() => { const B = window.hubR269a.b(); return { bn: !!B.bn, br: B.br, vc: window.hubR269a.dk().vc.length }; }); ck('bounce state clears, crack heals', !b2.br && b2.vc === 0, b2);
  await home(); await wait(300);
  // ---- big jump moves a free body with the page
  await scrTo(0); await wait(400); await FREE({ x: 700, y: v0.t + 300, vx: 0, vy: 0 }); await wait(200);
  const yb = (await S()).y; await scr(2000); await wait(500); const ya = (await S()).y;
  ck('big scroll jump (2000 px) moves the body with the page (it is above the view)', ya < yb - 1500, [yb, ya]);
  await scrTo(0); await wait(1200); await home(); await wait(300);
  // ---- bottom edge when scrolling up
  await scrTo(800); await wait(500); const vv = (await S()).view; await FREE({ x: 700, y: vv.b - 200, vx: 0, vy: 0 }); await wait(200);
  const tb = []; for (let i = 0; i < 8; i++) { await scr(-90); await wait(100); tb.push(await p.evaluate(() => window.hubR269a.b().br)); }
  ck('scroll up: bottom edge bounce then break through (br = b)', tb.includes('b'), tb);
  await scrTo(0); await wait(1500); await home(); await wait(300);
  // ---- switch off
  await p.evaluate(() => localStorage.setItem('hub_r126_cfg', JSON.stringify({ brk: false }))); await wait(1300);
  await scrTo(0); await wait(400); await FREE({ x: 700, y: v0.t + 250, vx: 0, vy: 0 }); await wait(150);
  const ts = []; for (let i = 0; i < 8; i++) { await scr(90); await wait(100); ts.push(await p.evaluate(() => window.hubR269a.b().br)); }
  ck('switch off: no break-through', ts.every(x => !x), ts);
  await p.evaluate(() => localStorage.setItem('hub_r126_cfg', JSON.stringify({ msz: 0.9 }))); await wait(1300);
  ck('meteor size setting is read', await p.evaluate(() => Math.abs(window.hubR269a.dk().msz - 0.9) < 0.001));
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS: ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
