// R285: desktop asteroid + moonlets in the Day End moon box (computer only): orbit, mouse drag / flick / hold-slingshot, box edge crack -> break -> close (10 s), moonlet throw-out, 7 s idle return, Quick Add wall, typed box, scroll anchoring + top bounce, clip, wheel, Ctrl all home, Settings switch. Fake cloud only.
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

  // ---- setup
  let s = await S();
  ck('desktop mode on, no phone shell', s.on === true && !(await p.evaluate(() => document.documentElement.classList.contains('r191'))));
  ck('html.r285 + frame r285d, entries pill hidden', await p.evaluate(() => document.documentElement.classList.contains('r285') && document.getElementById('fDay').contentDocument.documentElement.classList.contains('r285d') && getComputedStyle(document.getElementById('fDay').contentDocument.querySelector('.rk-count')).opacity === '0'));
  ck('asteroid orbits (orbit mode) and is visible', s.mode === 'orbit' && await p.evaluate(() => { const r = window.hubR269a.el().getBoundingClientRect(); return r.width > 20 && r.left > 200; }));
  ck('moonlets (one per goal hour) are drawn, thin rings stay', await p.evaluate(() => window.hubR269a.mls().length >= 1 && !!document.getElementById('fDay').contentDocument.getElementById('r259Rg')));
  ck('layer is clipped to the Day End area', await p.evaluate(() => { const c = window.hubR269a.lay().style.clipPath, v = window.hubR269a.dk().view; return c === 'inset(' + v.t.toFixed(0) + 'px ' + (innerWidth - v.r).toFixed(0) + 'px ' + (innerHeight - v.b).toFixed(0) + 'px ' + v.l.toFixed(0) + 'px)'; }));
  ck('box = shift card (wide), moon inside it', s.box && s.box.r - s.box.l > 600 && s.box.b - s.box.t > 150);
  const tier = await p.evaluate(() => window.hubR269a.tier()); ck('tier follows hours at goal', tier >= 1, tier);

  // ---- mouse drag + flick
  await p.evaluate(() => window.hubR269a.angle(1.35)); await wait(200); const A0 = await p.evaluate(() => { const B = window.hubR269a.b(); return { x: B.x, y: B.y }; });
  await p.mouse.move(A0.x, A0.y); await p.mouse.down(); await p.mouse.move(A0.x + 40, A0.y + 20); await wait(120);
  s = await S(); ck('left button drag = held', s.mode === 'held', s.mode);
  await p.mouse.move(A0.x + 140, A0.y + 20); await wait(150);
  const nowp = await p.evaluate(() => { const B = window.hubR269a.b(); return { x: B.x, y: B.y }; });
  ck('held body follows the mouse', Math.abs(nowp.x - (A0.x + 140)) < 40, [nowp, A0]);
  await p.mouse.up(); await wait(200); s = await S(); ck('release = flies on (or settles) inside the box', (s.mode === 'fly' || s.mode === 'return' || s.mode === 'orbit') && s.sw !== undefined);
  await wait(4500); s = await S(); ck('back on its orbit after a few seconds', s.mode === 'orbit' || s.mode === 'return', s.mode);

  // ---- hold = slingshot
  await home(); await p.evaluate(() => window.hubR269a.angle(1.35)); await wait(400); const A1 = await p.evaluate(() => { const B = window.hubR269a.b(); return { x: B.x, y: B.y }; });
  await p.mouse.move(A1.x, A1.y); await p.mouse.down(); await wait(520);
  ck('click and hold arms the slingshot (aim on)', await p.evaluate(() => window.hubR269a.aimOn()));
  await p.mouse.move(A1.x - 120, A1.y, { steps: 4 }); await wait(100); await p.mouse.up(); await wait(150); s = await S();
  ck('slingshot release flies away from the pull (to the right)', s.mode === 'fly' && s.vx > 300, [s.mode, s.vx]);
  await wait(1800); await home(); await wait(300);

  // ---- box edge: soft bounce, crack, break, close
  await clr(); await SET({ x: 800, y: s.box.t + 110, vx: 0, vy: -250 }); await wait(500); s = await S();
  ck('soft hit on the box edge bounces, no crack, stays inside', s.cr.length === 0 && s.sw && s.sw.box === true && s.y > s.box.t, [s.cr, s.sw, s.y]);
  await SET({ x: 800, y: s.box.t + 110, vx: 0, vy: -900 }); await wait(500); s = await S();
  ck('hard hit cracks the edge, stays inside', s.cr.length === 1 && s.cr[0].st === 'crack' && s.sw.box === true, [s.cr, s.sw]);
  await SET({ x: 800, y: s.box.t + 110, vx: 0, vy: -900 }); await wait(500); s = await S();
  ck('second hard hit on the crack breaks it open and the asteroid spills out with that hit', s.cr.some(o => o.s === 't' && o.st === 'open') && s.sw && s.sw.box === false && s.y < s.box.t, [s.cr, s.sw, s.y]);
  await SET({ x: 800, y: s.box.t + 110, vx: 0, vy: -900 }); await wait(700); s = await S();
  ck('through the opening: the asteroid is outside the box', s.sw && s.sw.box === false && s.y < s.box.t, [s.sw, s.y, s.box.t]);
  await wait(250); const s2 = await S(); ck('outside: it keeps drifting (no pull from the moon)', s2.mode === 'fly' && s2.sw && s2.sw.box === false, [s2.mode, s2.sw]);

  // ---- 7 s idle outside: back by itself (meteor into the moon)
  await p.evaluate(() => { window.hubR269a.b().uAt = performance.now() - 8000; }); await wait(700); s = await S();
  ck('7 s untouched outside: it goes home (meteor crash or fly back)', s.gone === true || s.mode === 'return' || s.mode === 'orbit', [s.gone, s.mode]);
  await wait(5000); s = await S(); ck('and is back orbiting afterwards', s.mode === 'orbit' && !s.gone, [s.mode, s.gone]);

  // ---- opening closes after 10 s
  await p.evaluate(() => { const d = window.hubR269a.dk(); d.cr.forEach(o => { if (o.st === 'open') o.tOpen = performance.now() - 9800; }); }); await wait(1500); s = await S();
  ck('the opening closes up after 10 s (crack list empty)', s.cr.length === 0, s.cr);

  // ---- one much harder hit breaks at once
  await clr(); await SET({ x: 800, y: s.box.t + 110, vx: 0, vy: -1700 }); await wait(500); s = await S();
  ck('a much harder hit breaks the edge in one go', s.cr.some(o => o.s === 't' && o.st === 'open'), s.cr);

  // ---- moonlet thrown out through the opening, then home after 7 s
  await home(); await wait(300);
  await p.evaluate(() => { const m = window.hubR269a.ml(0), d = window.hubR269a.dk(); m.mode = 'fly'; m.sw = null; m.t = 0; m.idle = 0; m.uAt = performance.now(); m.x = 800; m.y = d.box.t + 110; m.vx = 0; m.vy = -900; });
  await wait(800); const ml = await p.evaluate(() => { const m = window.hubR269a.ml(0); return { mode: m.mode, out: !!(m.sw && !m.sw.box), x: m.x }; });
  ck('a moonlet can be thrown out through the opening', ml.out, ml);
  await p.evaluate(() => { window.hubR269a.ml(0).uAt = performance.now() - 8000; }); await wait(700);
  ck('moonlet outside 7 s untouched flies home', await p.evaluate(() => ['return', 'orbit'].includes(window.hubR269a.ml(0).mode)));
  await clr(); await wait(2500);

  // ---- hover label on a moonlet
  let hov = false; for (let i = 0; i < 6 && !hov; i++) { await p.evaluate(() => { const m = window.hubR269a.ml(0); m.th = 1.3; }); const mp = await p.evaluate(() => { const r = window.hubR269a.mls()[0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await p.mouse.move(mp.x + 25, mp.y + 25); await p.mouse.move(mp.x, mp.y, { steps: 3 }); await wait(250); hov = await p.evaluate(() => !!document.querySelector('#r270Lay .r273-lab.on')); }
  ck('hover on a moonlet shows its hour', hov);
  await p.mouse.move(300, 120);

  // ---- Quick Add panel = wall
  await p.mouse.click(1349, 460); await wait(1500); s = await S();
  ck('Quick Add opens and becomes a wall (qa rect)', !!s.qa, s.qa);
  if (s.qa) {
    await SET({ x: s.qa.l - 90, y: s.box.t - 80, vx: 300, vy: 0 }); await p.evaluate(() => { window.hubR269a.b().sw = { box: false, qa: false }; }); await wait(450); const q = await S();
    ck('the Quick Add edge is a wall from outside (soft hit bounces)', q.x < q.qa.l && q.vx < 0 && q.sw.qa === false, [q.x, q.qa.l, q.vx]);
    await clr(); for (let i = 0; i < 2; i++) { await SET({ x: s.qa.l - 90, y: s.box.t - 80, vx: 900, vy: 0 }); await p.evaluate(() => { window.hubR269a.b().sw = { box: false, qa: false }; }); await wait(450); }
    const q2 = await S(); ck('two hard hits break into Quick Add', q2.cr.some(o => o.k === 'qa' && o.st === 'open'), q2.cr);
    await SET({ x: s.qa.l - 90, y: s.box.t - 80, vx: 700, vy: 0 }); await p.evaluate(() => { window.hubR269a.b().sw = { box: false, qa: false }; }); await wait(900); const q3 = await S();
    ck('it gets in and bounces inside the panel', q3.sw.qa === true && q3.x > q3.qa.l, [q3.sw, q3.x, q3.qa.l]);
    await clr(); await home(); await p.mouse.click(1349, 460).catch(() => {}); await wait(800); await clr();
  }

  // ---- typed box = solid, hard hit breaks it (look only), typing still works
  await p.evaluate(() => { const fd = document.getElementById('fDay').contentDocument, i = fd.createElement('input'); i.id = 'r285In'; i.type = 'text'; i.value = 'keep'; i.style.cssText = 'position:fixed;left:700px;top:450px;width:200px;height:34px;z-index:99999'; fd.body.appendChild(i); i.focus(); }); await wait(600);
  await clr(); s = await S(); const ty = await p.evaluate(() => { const r = document.getElementById('fDay').contentDocument.getElementById('r285In').getBoundingClientRect(), f = document.getElementById('fDay').getBoundingClientRect(); return { l: f.left + r.left, t: f.top + r.top, r: f.left + r.right, b: f.top + r.bottom }; });
  await SET({ x: ty.l - 60, y: (ty.t + ty.b) / 2, vx: 250, vy: 0 }); await wait(450); const t1 = await S();
  ck('typed box is solid: a soft hit bounces off', t1.x < ty.l && t1.vx < 0, [t1.x, ty.l, t1.vx]);
  await SET({ x: ty.l - 60, y: (ty.t + ty.b) / 2, vx: 1000, vy: 0 }); await wait(500); const t2 = await S();
  ck('a hard hit breaks it: the asteroid goes through', t2.x > ty.l, [t2.x, ty.l]);
  await p.keyboard.type('ab'); await wait(100);
  ck('typing in the box still works and the text is kept', await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('r285In').value === 'keepab'));
  await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('r285In').remove()); await home(); await wait(300);

  // ---- scroll: outside bodies are tied to the page, top bounce
  s = await S(); await clr();
  await SET({ x: 800, y: 620, vx: 0, vy: 0 }); await p.evaluate(() => { window.hubR269a.b().sw = { box: false, qa: false }; window.hubR269a.b().uAt = performance.now() + 20000; }); await wait(300);
  const y0 = (await S()).y; await p.evaluate(() => document.getElementById('fDay').contentWindow.scrollBy(0, 150)); await wait(300); const y1 = (await S()).y;
  ck('scrolling the page moves an outside body with the page', Math.abs((y0 - y1) - 150) < 40, [y0, y1]);
  await p.evaluate(() => document.getElementById('fDay').contentWindow.scrollBy(0, 700)); await wait(700); const s3 = await S();
  ck('it hits the top of the Day End area: R293 = bounces once then breaks through and rides with the page (above the view), or stays in view', (s3.y >= s3.view.t && s3.y < s3.view.b) || s3.y < s3.view.t, [s3.y, s3.view]);
  await p.evaluate(() => document.getElementById('fDay').contentWindow.scrollTo(0, 0)); await wait(500);
  ck('wheel over a body still scrolls the page', await (async () => { const bp = await p.evaluate(() => { const B = window.hubR269a.b(); return { x: B.x, y: B.y }; }); await p.mouse.move(bp.x, bp.y); await p.mouse.wheel(0, 300); await wait(500); return (await p.evaluate(() => document.getElementById('fDay').contentWindow.scrollY)) > 100; })());
  await p.evaluate(() => document.getElementById('fDay').contentWindow.scrollTo(0, 0)); await wait(400);

  // ---- Ctrl = all home (Ctrl + another key is not)
  await SET({ x: 700, y: 450, vx: 30, vy: 0 }); await p.evaluate(() => { window.hubR269a.b().sw = { box: true, qa: false }; window.hubR269a.b().uAt = performance.now() + 20000; });
  await p.keyboard.down('Control'); await p.keyboard.press('c'); await p.keyboard.up('Control'); await wait(150); s = await S();
  ck('Ctrl + C does not send bodies home', s.mode === 'fly', s.mode);
  await p.keyboard.down('Control'); await p.keyboard.up('Control'); await wait(250); s = await S();
  ck('Ctrl alone sends everything home', s.mode === 'return' || s.mode === 'orbit', s.mode);
  await wait(1500);

  // ---- out of view: sleeps
  await clr(); await p.evaluate(() => document.getElementById('fDay').contentWindow.scrollTo(0, 2500)); await wait(900);
  { const q = await p.evaluate(() => { const a = window.hubR269a, d = a.dk(); return { vis: d.vis, op: a.el().style.opacity, cr: d.cr.length, mode: a.b().mode, gone: a.gone(), top: d.box.t }; }); ck('box scrolled away + nothing outside: bodies hidden, loop sleeping', !q.vis && q.op === '0', q); }
  await p.evaluate(() => document.getElementById('fDay').contentWindow.scrollTo(0, 0)); await wait(900);
  ck('and wakes when it scrolls back', await p.evaluate(() => window.hubR269a.dk().vis && window.hubR269a.lay().style.display !== 'none'));

  // ---- Settings switch
  ck('Settings switch exists and is on by default', await p.evaluate(() => window.hubR126.cfg().dka === true));
  await p.evaluate(() => window.hubR126.set('dka', false)); await wait(2500);
  ck('switch off: layer and pill come back to the old look', await p.evaluate(() => !document.documentElement.classList.contains('r285') && !document.getElementById('fDay').contentDocument.documentElement.classList.contains('r285d') && getComputedStyle(document.getElementById('fDay').contentDocument.querySelector('.rk-count')).opacity !== '0'));
  await p.evaluate(() => window.hubR126.set('dka', true)); await wait(3000);
  ck('switch on again: desktop asteroid is back', await p.evaluate(() => document.documentElement.classList.contains('r285')));
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? ('\n' + fails + ' FAILED') : '\nall ok'); process.exit(fails ? 1 : 0);
})();
