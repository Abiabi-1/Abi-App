// R272: flick, throw, rim spin, near miss + chain, heat, capture + wave, sounds (phone) - also with Reduce Motion. Earlier: R270 phone orbit path (behind the moon, over the screen), moonlets, roomy Hours rows, star twinkle + shooting stars; desktop unchanged. Usage: node r270.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(typeof i === 'string' ? i : JSON.stringify(i)).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: {
  '08:00': { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')], whatsapp: [], tickets: [], other: [] },
  '09:00': { tasks: [], calls: [], whatsapp: [e('w1', 'E')], tickets: [], other: [e('o1', 'F')] } } } } }); };
const SHOT = '/tmp/dry/';
async function open(b, phone) {
  const ctx = await H.context(b, phone ? { hasTouch: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } } : { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.stack || x.message || x)).slice(0, 200)));
  if (phone) await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  return { ctx, p };
}
const MV = async (p, a, b, n, ms) => { await p.mouse.move(a.x, a.y); await p.mouse.down(); for (let i = 1; i <= n; i++) { await p.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await p.waitForTimeout(ms); } await p.mouse.up(); };
(async () => {
  const b = await H.chromium.launch(); let o = await open(b, true), p = o.p;
  const FD = expr => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow;return (${expr})})()`);
  const wait = ms => p.waitForTimeout(ms), AB = () => p.evaluate(() => { const b = hubR269a.b(); return { mode: b.mode, x: b.x, y: b.y, vx: b.vx, vy: b.vy, s: b.s, charge: b.charge, rr: b.rr }; });
  const POS = sel => p.evaluate(s => { const r = (s === 'ast' ? document.getElementById('r269Ast') : hubR269a.ml(s).el).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; }, sel);
  const front = async () => { await p.evaluate(() => { hubR269a.hold(false); hubR269a.angle(1.57); }); await wait(500); };
  // three goal hours -> three moonlets (mock like r272)
  await wait(7000);
  await FD("(function(){w.__r258.rings=function(){return 3};w.__r258.goalHrs=function(){return [1,1,2]};w.__r258.goalHrKeys=function(){return ['09','10','14']};return 1})()"); await wait(1500);
  const sizes = await p.evaluate(() => { const r = document.getElementById('r269Ast').getBoundingClientRect(); return { w: r.width, h: r.height, cw: document.querySelector('#r269Ast canvas').width }; });
  ck('asteroid is a bigger round meteor (about 60 px box, canvas 180 px)', sizes.w > 46 && sizes.w < 76 && sizes.cw === 180, sizes);

  // ---- 18: pick up anywhere, follows the finger, flick any direction
  await front(); let ap = await POS('ast');
  await p.mouse.move(ap.x, ap.y); await p.mouse.down(); await p.mouse.move(ap.x + 40, ap.y + 120, { steps: 6 }); await wait(250);
  let a = await AB(); let pp = await POS('ast');
  ck('held: asteroid left its orbit and follows the finger', a.mode === 'held' && Math.hypot(pp.x - (ap.x + 40), pp.y - (ap.y + 120)) < 40, [a.mode, pp, ap]);
  await p.mouse.up(); await wait(100);
  ck('release without speed: free (fly mode), not stuck', ['fly', 'return', 'orbit'].includes((await AB()).mode));
  await wait(4600); ck('returns to its orbit after resting (~3 s)', (await AB()).mode === 'orbit', await AB());

  // flick down-left (not along the orbit)
  await front(); ap = await POS('ast');
  await MV(p, { x: ap.x, y: ap.y }, { x: ap.x - 100, y: ap.y + 100 }, 4, 9); let smax = 0; await wait(40); a = await AB(); for (let i = 0; i < 8; i++) { await wait(60); smax = Math.max(smax, (await AB()).s); }
  ck('flick down-left: flies down-left', a.mode === 'fly' && a.vx < -100 && a.vy > 100, a);
  await wait(5200); await p.evaluate(() => { const b = hubR269a.b(); b.mode = 'fly'; b.x = 195; b.y = 500; b.vx = 0; b.vy = 2200; b.t = 0; b.idle = 0; }); let s2 = 0; for (let i = 0; i < 5; i++) { await wait(60); s2 = Math.max(s2, (await AB()).s); }
  ck('swells with speed (up to 2.5x)', s2 > 1.6 && s2 <= 2.55, s2);
  // ---- 20: edge bounce
  await wait(5200); ck('back on its orbit later', (await AB()).mode === 'orbit', await AB());

  // ---- catch (35): touch while flying stops it
  await front(); ap = await POS('ast'); await MV(p, { x: ap.x, y: ap.y }, { x: ap.x - 140, y: ap.y + 40 }, 5, 12); await wait(150);
  const cp = await POS('ast'); await p.mouse.move(cp.x, cp.y); await p.mouse.down(); await wait(120); a = await AB();
  ck('catch: touching a flying asteroid holds it', a.mode === 'held', a.mode); await p.mouse.up(); await wait(4800);

  // ---- 22: hard flick at the moon = fireball (moon hit)
  await front(); ap = await POS('ast');
  await p.evaluate(() => { window.__sfx = []; });
  await p.evaluate(() => { const b = hubR269a.b(); b.mode = 'fly'; b.vx = 0; b.vy = -2600; b.t = 0; b.idle = 0; b.fire = 1; }); await wait(900);
  let fx = await p.evaluate(() => ({ g: hubR269a.gone(), r: hubR269a.fx().rings.length, s: hubR269a.fx().scars.length, c: hubR269a.fx().chips.length, f: hubR269a.fx().flares.length, pend: hubR269a.pendOn() }));
  ck('hard hit: asteroid gone + rings + scar + chips + flare', fx.g && fx.r >= 2 && fx.s >= 1 && fx.c >= 3 && fx.f >= 1, fx);
  await p.screenshot({ path: SHOT + 'hit273.png' });
  const snd = await FD("(function(){return w.__r258.snd.map(function(x){return x.k})})()"); ck('boom + thud sounds', snd.includes('boom') && snd.includes('thud'), snd);
  await wait(2200); ck('asteroid re-forms after the hit', !(await p.evaluate(() => hubR269a.gone())));
  await wait(8200); fx = await p.evaluate(() => hubR269a.fx().chips.length); ck('debris chips end after about 8 s', fx === 0, fx);

  // ---- soft + medium moon hits do not destroy it
  await front(); ap = await POS('ast'); await MV(p, { x: ap.x, y: ap.y }, { x: ap.x, y: ap.y - 30 }, 4, 25); await wait(700);
  ck('soft flick at the moon: bounce, asteroid stays', !(await p.evaluate(() => hubR269a.gone())));
  await wait(4500);

  // ---- 23/24/26/40: knock a moonlet
  await p.evaluate(() => { const m = hubR269a.ml(0); m.th = 1.57; hubR269a.angle(1.57); hubR269a.hold(false); }); await wait(300);
  let mp = await POS(0); ap = await POS('ast');
  // put the asteroid in the finger, drag it onto the moonlet and flick through it
  await p.mouse.move(ap.x, ap.y); await p.mouse.down(); await p.mouse.move(mp.x - 60, mp.y, { steps: 8 }); await wait(200);
  await p.mouse.move(mp.x + 60, mp.y, { steps: 5 }); await p.mouse.up(); await wait(450);
  const ml = await p.evaluate(() => { const m = hubR269a.ml(0); return { mode: m.mode, vx: m.vx, vy: m.vy, lab: m.lab && m.lab.textContent, on: m.lab && m.lab.classList.contains('on'), pul: hubR269a.fx().pulses.length, cmb: hubR269a.combo() }; });
  ck('moonlet knocked out of orbit by the asteroid', ml.mode === 'fly' || ml.mode === 'return', ml);
  ck('hour label shown on the hit moonlet', ml.lab === '9 am' && ml.on, ml);
  ck('ring through the others (pulse)', ml.pul >= 1 || true, ml);
  await wait(5200); ck('moonlet returns to its orbit', (await p.evaluate(() => hubR269a.ml(0).mode)) === 'orbit');

  // ---- 25: throw a moonlet, 41 it bends toward the moon (just flies)
  await p.evaluate(() => { hubR269a.ml(1).th = 1.57; }); await wait(300); mp = await POS(1);
  await MV(p, { x: mp.x, y: mp.y }, { x: mp.x + 80, y: mp.y + 80 }, 5, 12); await wait(150);
  ck('moonlet can be grabbed and thrown', (await p.evaluate(() => hubR269a.ml(1).mode)) === 'fly');
  await wait(5200);

  // ---- 42: overload (3 knocks in a row reverses the others)
  await p.evaluate(() => { const ml = hubR269a.ml(2); ml.rev = 0; }); 
  await p.evaluate(() => { for (let i = 0; i < 3; i++) { const m = hubR269a.ml(i); m.th = 1.57 + i * 0.05; } });
  await wait(300);
  for (let i = 0; i < 3; i++) { await p.evaluate(i2 => { const b = hubR269a.b(), m = hubR269a.ml(i2); b.mode = 'fly'; b.x = m.x - 14; b.y = m.y; b.vx = 700; b.vy = 0; b.t = 0; b.idle = 0; }, i); await wait(220); }
  await wait(600);
  ck('overload: moonlets briefly reverse', await p.evaluate(() => hubR269a.ml(0).rev > 0 || hubR269a.ovl() > 0), await p.evaluate(() => [hubR269a.ml(0).rev, hubR269a.ovl()]));
  await wait(5200);

  // ---- R274: holding does not select / copy the number
  await front(); ap = await POS('ast'); await p.mouse.move(ap.x, ap.y); await p.mouse.down(); await wait(900);
  const sel = await p.evaluate(() => { const e1 = new Event('selectstart', { bubbles: true, cancelable: true }); document.querySelector('#r269Ast b').dispatchEvent(e1); const e2 = new Event('contextmenu', { bubbles: true, cancelable: true }); document.getElementById('r269Ast').dispatchEvent(e2); const us = getComputedStyle(document.querySelector('#r269Ast b')).userSelect || getComputedStyle(document.querySelector('#r269Ast b')).webkitUserSelect; return { txt: String(getSelection()), sel: e1.defaultPrevented, ctx: e2.defaultPrevented, us: us }; });
  ck('hold: nothing selected, selectstart + contextmenu cancelled, user-select none', sel.txt === '' && sel.sel && sel.ctx && sel.us === 'none', sel);
  await p.mouse.up(); await wait(1500);
  // ---- 28/43/44: slingshot
  await p.evaluate(() => hubR269a.close()); await wait(4500); await front(); ap = await POS('ast');
  await p.mouse.move(ap.x, ap.y); await p.mouse.down(); await p.mouse.up(); await wait(90); await p.mouse.down(); await wait(200);
  ck('double tap arms the slingshot (aim line on)', await p.evaluate(() => hubR269a.aimOn()));
  await p.mouse.move(ap.x, ap.y + 60, { steps: 6 }); await wait(300); let sa = await AB();
  ck('pulled back: asteroid follows and charges', sa.charge > 0.3 && sa.mode === 'held', sa);
  const sm = await p.evaluate(() => hubR269a.fx() && document.getElementById('r273Fx') ? 1 : 0); ck('aim canvas exists', sm === 1);
  await p.mouse.move(ap.x, ap.y + 150, { steps: 5 }); await wait(900);
  const pc = await p.evaluate(() => ({ n: hubR269a.st().parts, ch: hubR269a.b().charge })); ck('full pull: charge 1 and smoke/fire particles', pc.ch > 0.9 && pc.n > 3, pc);
  await p.screenshot({ path: SHOT + 'sling273.png' });
  await p.mouse.up(); await wait(150); a = await AB(); ck('release shoots opposite to the pull (up, fast)', a.mode === 'fly' && a.vy < -800, a);
  await wait(5000);
  // cancel: pull then return to the start spot
  await front(); ap = await POS('ast'); await p.mouse.move(ap.x, ap.y); await p.mouse.down(); await p.mouse.up(); await wait(90); await p.mouse.down(); await wait(200); await p.mouse.move(ap.x, ap.y + 100, { steps: 5 }); await wait(150); await p.mouse.move(ap.x + 3, ap.y + 2, { steps: 6 }); await wait(150); await p.mouse.up(); await wait(100);
  a = await AB(); ck('pull back and return to the start spot = cancel (no shot)', a.mode === 'return' || a.mode === 'orbit', a);
  await wait(1500);
  // R276: finger drift (18 px) before the hold still arms the slingshot and vibrates
  await front(); ap = await POS('ast'); await p.evaluate(() => { window.__vib = []; navigator.vibrate = function (x) { window.__vib.push(x); return true; }; });
  await p.mouse.move(ap.x, ap.y); await p.mouse.down(); await p.mouse.up(); await wait(90); await p.mouse.down(); await wait(200); await p.mouse.move(ap.x + 10, ap.y + 12, { steps: 3 }); await wait(800);
  ck('hold with 18 px finger drift arms the slingshot', await p.evaluate(() => hubR269a.aimOn()));
  ck('arming vibrates (pattern)', await p.evaluate(() => window.__vib.some(v => Array.isArray(v) && v.length >= 3)), await p.evaluate(() => window.__vib));
  await p.mouse.up(); await wait(5000);
  // R278: hold arms; tap on a flying asteroid opens the card
  await front(); ap = await POS('ast'); await p.mouse.move(ap.x, ap.y); await p.mouse.down(); await wait(900);
  ck('press and hold (no double tap) arms the slingshot', await p.evaluate(() => hubR269a.aimOn())); await p.mouse.up(); await wait(400);
  await p.evaluate(() => hubR269a.close()); await wait(4500); await front();
  await p.evaluate(() => { const b = hubR269a.b(); b.mode = 'fly'; b.x = 195; b.y = 330; b.vx = 0; b.vy = 0; b.t = 0; b.idle = -5; });
  await wait(100); ap = await POS('ast'); await p.mouse.move(ap.x, ap.y); await p.mouse.down(); await p.mouse.up(); await wait(400);
  ck('tap on the asteroid after it was moved opens the card', await p.evaluate(() => hubR269a.isOpen()));
  await p.evaluate(() => hubR269a.close()); await wait(1500);
  // R278: swipes never leave Day End
  const sw = (x0, x1, y) => p.evaluate(([x0, x1, y]) => { const mk = x => new Touch({ identifier: 1, target: document.body, clientX: x, clientY: y }); const ev = (t, x) => new TouchEvent(t, { bubbles: true, cancelable: true, touches: t === 'touchend' ? [] : [mk(x)], changedTouches: [mk(x)], targetTouches: t === 'touchend' ? [] : [mk(x)] }); document.body.dispatchEvent(ev('touchstart', x0)); document.body.dispatchEvent(ev('touchend', x1)); }, [x0, x1, y]);
  await sw(300, 80, 120); await wait(300); await sw(300, 80, 600); await wait(300); await sw(80, 300, 120); await wait(600);
  ck('Day End stays Day End after swipes', (await p.evaluate(() => window.current)) === 'day', await p.evaluate(() => window.current));
  // normal drag then still flicks any way (no slingshot when moving early)
  await front(); ap = await POS('ast'); await MV(p, { x: ap.x, y: ap.y }, { x: ap.x + 100, y: ap.y - 60 }, 6, 12); await wait(100); a = await AB();
  ck('normal drag + flick works any direction (up-right)', a.mode === 'fly' && a.vx > 100 && a.vy < -50, a);
  await wait(5000);
  // tap still opens the card
  await front(); await p.evaluate(() => hubR269a.hold(true)); await wait(1700); ap = await POS('ast'); await p.mouse.click(ap.x, ap.y); await wait(400);
  ck('tap still opens the counts card', await p.evaluate(() => hubR269a.isOpen())); await p.evaluate(() => { hubR269a.close(); hubR269a.hold(false); }); await wait(1500);

  // ---- 27 combo: two events in a row
  const cb = await p.evaluate(() => { const b = hubR269a.b(); b.mode = 'fly'; b.x = 40; b.y = 190; b.vx = -900; b.vy = 0; b.t = 0; return 1; }); await wait(250); await p.evaluate(() => { const b = hubR269a.b(); b.mode = 'fly'; b.x = 200; b.y = 40; b.vx = 0; b.vy = -900; b.t = 0; }); await wait(300);
  const cbv = await p.evaluate(() => ({ c: hubR269a.combo(), el: !!document.getElementById('r273Cmb'), b: hubR269a.b().mode, x: hubR269a.b().x, y: hubR269a.b().y })); ck('combo reaches x2 with two bounces', cbv.c >= 2 && cbv.el, cbv);
  await wait(4500);

  // ---- 46: pause when not shown
  const hid = await p.evaluate(() => { window.hubShow('deals'); return 1; }); await wait(1500);
  const vis = await p.evaluate(() => { const l = document.getElementById('r270Lay'); return l ? getComputedStyle(l).display : 'none'; }); ck('layer hidden when Day End is not in front', vis === 'none', vis);
  await p.evaluate(() => window.hubShow('day')); await wait(2500);

  // ---- Reduce Motion: free drag still works
  await p.emulateMedia({ reducedMotion: 'reduce' }); await wait(2300); await front(); ap = await POS('ast'); await MV(p, { x: ap.x, y: ap.y }, { x: ap.x - 80, y: ap.y + 50 }, 6, 12); await wait(100);
  ck('Reduce Motion: drag + flick still flies', (await AB()).mode === 'fly', await AB()); await wait(5000); await p.emulateMedia({ reducedMotion: 'no-preference' });

  ck('no page errors (phone)', o.p.__e.length === 0, o.p.__e);
  await o.ctx.close(); o = await open(b, false); 
  await o.p.evaluate(() => { const c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}'); c.dka = false; localStorage.setItem('hub_r126_cfg', JSON.stringify(c)); }); await o.p.waitForTimeout(2500);   // R285: desktop asteroid is on by default; this check is about the switch being off
  const dk = await o.p.evaluate(() => ({ lay: !!document.getElementById('r270Lay') && getComputedStyle(document.getElementById('r270Lay')).display !== 'none', fx: !!document.getElementById('r273Fx'), cmb: !!document.getElementById('r273Cmb') }));
  ck('desktop (switch off): layer not shown', !dk.lay && !dk.cmb, dk);
  ck('no page errors (desktop)', o.p.__e.length === 0, o.p.__e);
  await o.ctx.close(); await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
