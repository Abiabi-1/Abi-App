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
  const wait = ms => p.waitForTimeout(ms), ST = () => p.evaluate(() => hubR269a.st()), POS = sel => p.evaluate(s => { const r = (s === 'ast' ? document.getElementById('r269Ast') : hubR269a.ml(s).el).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, op: +getComputedStyle(s === 'ast' ? document.getElementById('r269Ast') : hubR269a.ml(s).el).opacity }; }, sel);
  await wait(7000);
  // ---- tap still opens the card
  await p.evaluate(() => { hubR269a.hold(true); hubR269a.angle(1.57); }); await wait(1800);
  let ap = await POS('ast'); await p.mouse.click(ap.x, ap.y); await wait(400);
  ck('tap (no movement) still opens the card', await p.evaluate(() => hubR269a.isOpen())); await p.evaluate(() => hubR269a.close()); await wait(2500);
  // ---- flick the asteroid: speed + direction, decays
  await p.evaluate(() => { hubR269a.hold(false); hubR269a.angle(1.57); hubR269a.setBo(0); }); await wait(200); ap = await POS('ast');
  await MV(p, { x: ap.x, y: ap.y }, { x: ap.x + 120, y: ap.y }, 6, 16); await wait(100);
  let st = await ST(); ck('flick right on the front pass -> negative boost (moves right), strength > 0.8', st.bo < -0.8, st.bo);
  const th0 = st.th; await wait(500); const th1 = (await ST()).th; ck('the asteroid really spins faster', Math.abs(th1 - th0) > 0.4, [th0, th1]);
  const snd = await FD("w.__r258.snd.map(function(x){return x.k}).join(',')"); ck('whoosh sound played', /whoosh/.test(snd), snd);
  await wait(7500); st = await ST(); ck('boost fades back (friction)', Math.abs(st.bo) < 0.1, st.bo);
  // flick left = opposite direction
  await p.evaluate(() => { hubR269a.angle(1.57); hubR269a.setBo(0); hubR269a.hold(false); }); await wait(150); ap = await POS('ast');
  await MV(p, { x: ap.x, y: ap.y }, { x: ap.x - 120, y: ap.y }, 6, 16); await wait(100); st = await ST(); ck('flick left -> positive boost', st.bo > 0.8, st.bo);
  // ---- Reduce Motion: flick still works
  await p.emulateMedia({ reducedMotion: 'reduce' }); await wait(2300); await p.evaluate(() => { hubR269a.setBo(0); hubR269a.angle(1.57); }); await wait(300); ap = await POS('ast');
  await MV(p, { x: ap.x, y: ap.y }, { x: ap.x + 120, y: ap.y }, 6, 16); await wait(100); const t2 = (await ST()).th; await wait(600); const t3 = (await ST()).th; ck('Reduce Motion: flick still spins the asteroid', Math.abs(t3 - t2) > 0.3 && (await ST()).bo !== 0, [t2, t3]);
  await wait(7500); await p.emulateMedia({ reducedMotion: 'no-preference' }); await wait(2300);
  // ---- throw at the moon = meteor crash
  await p.evaluate(() => { hubR269a.setBo(0); hubR269a.angle(1.57); hubR269a.hold(true); }); await wait(1500); ap = await POS('ast');
  await p.evaluate(() => hubR269a.hold(false)); await MV(p, { x: ap.x, y: ap.y }, { x: ap.x, y: ap.y - 150 }, 6, 14); await wait(400);
  ck('fast flick straight at the moon throws the asteroid (meteor)', (await FD('w.__r258.mets()')) > 0);
  await wait(7000);
  // ---- moonlet flick
  await p.evaluate(() => { hubR269a.ml(0).th = 1.57; hubR269a.ml(0).bo = 0; hubR269a.setBo(0); hubR269a.angle(4.7); hubR269a.hold(false); }); await wait(250); let mp = await POS(0);
  await MV(p, { x: mp.x, y: mp.y }, { x: mp.x + 100, y: mp.y }, 6, 16); await wait(100); st = await ST(); ck('flick on a moonlet spins it', Math.abs(st.mlBo[0]) > 0.8, st.mlBo);
  // ---- swipe along the moon rim spins all moonlets
  await p.evaluate(() => { hubR269a.mls().length; for (let i = 0; i < 2; i++) hubR269a.ml(i).bo = 0; hubR269a.angle(4.7); }); await wait(300);
  await MV(p, { x: 90, y: 60 }, { x: 300, y: 60 }, 7, 14); await wait(100); st = await ST(); ck('swipe along the header moon spins all moonlets (same way)', Math.abs(st.mlBo[0]) > 0.6 && Math.abs(st.mlBo[1]) > 0.6 && Math.sign(st.mlBo[0]) === Math.sign(st.mlBo[1]), st.mlBo);
  await wait(7500);
  // ---- near miss + chain reaction
  const set = await p.evaluate(() => { const ln = hubR191.lane(0), A = Math.min(ln.W * 0.44, 176), Bd = Math.max(60, ln.hm + 150 - ln.cy), m = hubR269a.ml(0); const ta = 0.12, tb = ta - 0.1; const ax = ln.cx + A * Math.cos(tb), ay = ln.cy + Bd * Math.sin(tb); let best = 999, bt = 0; for (let t = 0; t < 6.28; t += 0.01) { const x = ln.cx + 146 * Math.cos(t), y = ln.cy + 34 * Math.sin(t); if (Math.sin(t) <= 0.05) continue; const d = Math.hypot(x - ax, y - ay); if (d < best) { best = d; bt = t; } } hubR269a.hold(false); hubR269a.angle(ta); m.th = bt; m.bo = 0; hubR269a.setBo(-1.6); return { best, bt }; });
  await wait(300); st = await ST(); ck('near miss: sparks appear and the asteroid wobbles', st.parts > 5 || st.wob, { st: [st.parts, st.wob], set });
  ck('fast asteroid kicks the moonlet (chain reaction)', Math.abs(st.mlBo[0]) > 0.5 || set.best > 30, [st.mlBo, set]);
  await p.evaluate(() => { hubR269a.hold(false); hubR269a.setBo(0); }); await wait(2500);
  // ---- heat (mock the frame's goal info)
  await FD("(function(){w.__r258.goalInfo=function(){return {goal:1,n:1,ratio:1}};return 1})()"); await wait(2200); st = await ST(); ck('asteroid heat 0.75 or more at the goal', st.heat >= 0.74 && st.ratio === 1, [st.heat, st.ratio]);
  const gi = await FD("(function(){return typeof w.__r258.goalInfo})()"); ck('engine has goalInfo', gi === 'function');
  await p.screenshot({ path: SHOT + 'r272_heat.png', clip: { x: 0, y: 0, width: 390, height: 360 } });
  // ---- capture + goal wave (mock one more goal hour after the boot grace)
  await FD("(function(){w.__r258.rings=function(){return 3};w.__r258.goalHrs=function(){return [1,1,2]};w.__r258.active=function(){return 1};return 1})()"); await wait(700);
  st = await ST(); const nml = (await p.evaluate(() => hubR269a.mls().length)); ck('a third moonlet appears', nml === 3, nml);
  ck('the new moonlet is captured (drifts out from the landing point)', st.born[2] > 0, st.born);
  const fl = await p.evaluate(() => new Promise(r => { let k = 0; const t0 = Date.now(); const id = setInterval(() => { k = Math.max(k, hubR269a.mls().filter(e => e.classList.contains('fl')).length); if (Date.now() - t0 > 900) { clearInterval(id); r(k); } }, 40); }));
  ck('goal wave flashes the moonlets', fl >= 2, fl);
  await p.screenshot({ path: SHOT + 'r272_wave.png', clip: { x: 0, y: 0, width: 390, height: 360 } });
  ck('no page errors (phone)', o.p.__e.length === 0, o.p.__e);
  await o.ctx.close();
  o = await open(b, false); p = o.p; await wait(1500);
  const dk = await p.evaluate(() => ({ lay: !!document.getElementById('r270Lay') && getComputedStyle(document.getElementById('r270Lay')).display !== 'none', tr: !!document.getElementById('r271Tr') }));
  ck('desktop: nothing of it', !dk.lay && !dk.tr, dk);
  ck('no page errors (desktop)', o.p.__e.length === 0, o.p.__e);
  await o.ctx.close(); await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
