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
  ck('R296 scroll down: free body stays on screen, the ceiling pushes it down (never breaks through)', trace.every(q => !q.br && q.y >= v0.t) && trace.some(q => q.vy > 50), trace);
  ck('no scroll kick: speed stays small', trace.every(q => Math.abs(q.vy) < 1000), trace.map(q => q.vy));
  ck('stays free (fly), not sent home at once', trace.every(q => q.mode === 'fly'), trace.map(q => q.mode));
  await wait(1500); const y2 = (await S()).y; ck('R296 body is still inside the view', y2 >= v0.t - 1, [y2, v0.t]);
  // box in view again -> goes home
  await scrTo(0); await wait(2500); s = await S(); ck('scroll back to the box: the edge closes behind it (br cleared), still in play', await p.evaluate(() => !window.hubR269a.b().br), s.mode); await p.evaluate(() => { window.hubR269a.b().uAt = performance.now() - 8000; }); await wait(1500); s = await S(); ck('then it flies home', s.mode === 'return' || s.mode === 'orbit', s.mode);
  await wait(2000);
  // ---- bounce then heal when scrolling stops
  await scrTo(0); await wait(500); await FREE({ x: 700, y: v0.t + 40, vx: 0, vy: -300 }); await wait(250);
  const b1 = await p.evaluate(() => { const B = window.hubR269a.b(); return { bn: !!B.bn, br: B.br, y: B.y }; }); ck('hit the ceiling without scrolling = one soft bounce, no break', b1.bn && !b1.br, b1);
  let b2 = null; for (let k = 0; k < 14; k++) { await wait(500); b2 = await p.evaluate(() => { const B = window.hubR269a.b(); return { bn: !!B.bn, br: B.br, vc: window.hubR269a.dk().vc.length }; }); if (b2.vc === 0) break; } ck('bounce state clears, crack heals', !b2.br && b2.vc === 0, b2);
  await home(); await wait(300);
  // ---- big jump moves a free body with the page
  await scrTo(0); await wait(400); await FREE({ x: 700, y: v0.t + 300, vx: 0, vy: 0 }); await wait(200);
  const yb = (await S()).y; await scr(2000); await wait(500); const ya = (await S()).y;
  ck('R296 big scroll jump (2000 px): the body is pushed back in, stays on screen', ya >= v0.t - 1, [yb, ya]);
  await scrTo(0); await wait(1200); await home(); await wait(300);
  // ---- bottom edge when scrolling up
  await scrTo(800); await wait(500); const vv = (await S()).view; await FREE({ x: 700, y: vv.b - 200, vx: 0, vy: 0 }); await wait(200);
  const tb = []; for (let i = 0; i < 8; i++) { await scr(-90); await wait(100); tb.push(await p.evaluate(vv => { const B = window.hubR269a.b(); return B.br ? 'br' : (B.y <= vv.b ? 'in' : 'out'); }, vv)); }
  ck('R296 scroll up: floor pushes it up, stays on screen', tb.every(x => x === 'in'), tb);
  await scrTo(0); await wait(1500); await home(); await wait(300);
  // ---- switch off
  await p.evaluate(() => localStorage.setItem('hub_r126_cfg', JSON.stringify({ brk: false }))); await wait(1300);
  await scrTo(0); await wait(400); await FREE({ x: 700, y: v0.t + 250, vx: 0, vy: 0 }); await wait(150);
  const ts = []; for (let i = 0; i < 8; i++) { await scr(90); await wait(100); ts.push(await p.evaluate(() => window.hubR269a.b().br)); }
  ck('switch off: no break-through', ts.every(x => !x), ts);
  await p.evaluate(() => localStorage.setItem('hub_r126_cfg', JSON.stringify({ msz: 0.9 }))); await wait(2600);
  ck('meteor size setting is read', await p.evaluate(() => Math.abs(window.hubR269a.dk().msz - 0.9) < 0.001));
  // ---- milestones (frame side), tiers, break-through per tier
  await scrTo(0); await wait(500); await home(); await wait(300);
  await p.evaluate(() => localStorage.removeItem('hub_r293_ms'));
  const MS = (n) => p.evaluate(n => { const w = document.getElementById('fDay').contentWindow; w.__r268.total = () => n; w.__r293.poll(); return w.__r293.ms().map(q => q.n + ':' + (q.t ? 1 : 0)); }, n);
  await MS(10); await MS(10); let l = await MS(49); ck('no milestone below 50', l.length === 0, l);
  l = await MS(50); ck('50 reached: recorded with a time', l.join() === '50:1', l); await wait(300);
  ck('50: star ring runs', await p.evaluate(() => document.getElementById('fDay').contentWindow.__r293.fx() >= 1));
  ck('counter turns gold', await p.evaluate(() => document.getElementById('fDay').contentWindow.document.querySelector('.rk-count').classList.contains('rk-gold')));
  l = await MS(99); ck('99 = still only 50', l.join() === '50:1', l);
  l = await MS(100); ck('100 reached', l.join() === '50:1,100:1', l); await wait(500);
  l = await MS(110); ck('110 reached (every 10 above 100)', l.join() === '50:1,100:1,110:1', l);
  l = await MS(109); l = await MS(110); ck('going down and up again does not repeat a milestone', l.length === 3, l);
  l = await MS(125); ck('125: 120 added, nothing else', l.join() === '50:1,100:1,110:1,120:1', l);
  await wait(900); ck('hub shows gold ticks on the meteor', await p.evaluate(() => !!document.querySelector('#r269Ast .r293-t i')));
  ck('card lists the milestones with times', await p.evaluate(() => { window.hubR269a.open(); const h = document.getElementById('r269Card').innerHTML; window.hubR269a.close(); return /50 entries/.test(h) && /100 entries/.test(h); }));
  ck('gold ring day mark exists after 100', await p.evaluate(() => document.getElementById('fDay').contentWindow.__r293.has(100)));
  await p.evaluate(() => localStorage.removeItem('hub_r293_ms'));
  const names = []; for (let T = 0; T <= 8; T++) { await p.evaluate(T => { document.getElementById('fDay').contentWindow.__r258.ghCount = () => T; window.hubR269a.setTier(T, true); }, T); await wait(150); names.push(await p.evaluate(() => window.hubR269a.card().replace(/<[^>]+>/g, ' ').slice(0, 60))); }
  ck('tier names on the card', /Ember/.test(names[1]) && /Dust/.test(names[2]) && /Swell/.test(names[3]) && /Companion/.test(names[4]) && /Hum/.test(names[5]) && /Shock/.test(names[6]) && /Crown/.test(names[7]) && /Gold/.test(names[8]), names);
  const bt = []; for (let T = 0; T <= 8; T++) { await p.evaluate(T => { document.getElementById('fDay').contentWindow.__r258.ghCount = () => T; window.hubR269a.setTier(T, false); }, T); await scrTo(0); await wait(400); await FREE({ x: 700, y: v0.t + 250, vx: 0, vy: 0 }); await wait(100); for (let i = 0; i < 6; i++) { await scr(90); await wait(90); } bt.push(await p.evaluate(v0t => { const B = window.hubR269a.b(); return !B.br && B.y >= v0t - 1 ? 'in' : 'out'; }, v0.t)); await home(); await scrTo(0); await wait(300); }
  ck('R296 at every tier T0-T8 the asteroid stays on screen while scrolling', bt.every(q => q === 'in'), bt);
  ck('no page errors after tiers and milestones', errs.length === 0, errs);
  // ---- R294: crash per tier
  const cr = []; for (let T = 0; T <= 8; T++) {
    await p.evaluate(T => { document.getElementById('fDay').contentWindow.__r258.ghCount = () => T; window.hubR269a.setTier(T, false); document.getElementById('fDay').contentWindow.__r258.snd.length = 0; }, T); await wait(2500);
    const ok = await p.evaluate(() => window.hubR269a.crash()); await wait(450);
    cr.push(await p.evaluate(() => { const f = window.hubR269a.fx(), w = document.getElementById('fDay').contentWindow; return { ok: 1, balls: f.balls.length, k: f.balls[0] && f.balls[0].k, scars: f.scars.length, cracks: f.scars.some(s => s.cr), halo: f.halo.length, snd: w.__r258.snd.filter(x => x.k === 'crash').length }; }));
    await wait(2500); await home(); await p.evaluate(() => { const B = window.hubR269a.b(); B.mode = 'orbit'; B.sw = null; }); await wait(2300);
  }
  ck('crash sound at every tier', cr.every(q => q.snd >= 1), cr.map(q => q.snd));
  ck('fireball grows with the tier', cr[8].k > cr[1].k && cr[8].k >= 2.2, cr.map(q => q.k));
  ck('T3+ crater has cracks, below it has none', cr[3].cracks && !cr[2].cracks, cr.map(q => q.cracks));
  ck('T5+ has the second-colour shock halo, T8 gold', cr[5].halo >= 1 && cr[8].halo >= 2, cr.map(q => q.halo));
  ck('no page errors after crashes', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS: ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
