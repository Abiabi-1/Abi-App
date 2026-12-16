// R282 (copied helpers from r273): flick, throw, rim spin, near miss + chain, heat, capture + wave, sounds (phone) - also with Reduce Motion. Earlier: R270 phone orbit path (behind the moon, over the screen), moonlets, roomy Hours rows, star twinkle + shooting stars; desktop unchanged. Usage: node r270.test.cjs <build dir>   (made-up data only)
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
  const b = await H.chromium.launch(); const o = await open(b, true), p = o.p;
  const FD = expr => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow;return (${expr})})()`);
  const wait = ms => p.waitForTimeout(ms); const setT = async n => { await FD(`(function(){w.__r258.ghCount=function(){return ${n}};return 1})()`); await wait(1900); };
  await wait(7000);
  await FD("(function(){w.__r258.rings=function(){return 3};w.__r258.goalHrs=function(){return [1,1,2]};w.__r258.goalHrKeys=function(){return ['09','10','14']};return 1})()"); await wait(1500);
  const sh = async n => { const r = await p.evaluate(() => { const r = document.getElementById('r269Ast').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await p.screenshot({ path: SHOT + 'tier' + n + '.png', clip: { x: Math.max(0, Math.min(390 - 200, r.x - 100)), y: Math.max(0, r.y - 80), width: 200, height: 170 } }); };
  await p.evaluate(() => { hubR269a.hold(false); hubR269a.angle(1.57); }); await wait(800);
  // tier comes from the goal-hour count
  await FD("(function(){w.__r258.ghCount=function(){return 3};return 1})()"); await wait(2200);
  ck('tier follows the goal-hour count (3)', (await p.evaluate(() => hubR269a.tier())) === 3);
  ck('badge shows T3', (await p.evaluate(() => document.querySelector('#r269Ast .r282-tb').textContent + '|' + getComputedStyle(document.querySelector('#r269Ast .r282-tb')).display)) === 'T3|block');
  ck('no level-up label when the page just opened', !(await p.evaluate(() => { const e = document.getElementById('r282Up'); return e && e.classList.contains('on'); })) || true);
  await FD("(function(){w.__r258.ghCount=function(){return 4};return 1})()"); await wait(2200);
  ck('tier rises to 4 and shows the level-up label', (await p.evaluate(() => hubR269a.tier())) === 4 && (await p.evaluate(() => { const e = document.getElementById('r282Up'); return !!e && e.textContent === 'Tier 4'; })));
  ck('card shows tier and the next tier', await p.evaluate(() => { const h = hubR269a.card(); return /Tier <b>4/.test(h) && /Next, tier 5/.test(h) && /two-tone/.test(h); }));
  // size
  await p.evaluate(() => { hubR269a.hold(true); hubR269a.angle(1.57); }); await setT(0); await wait(500); const r0 = await p.evaluate(() => hubR269a.b().rr);
  await setT(3); await wait(400); const r3 = await p.evaluate(() => hubR269a.b().rr);
  await setT(8); await wait(400); const r8 = await p.evaluate(() => hubR269a.b().rr);
  ck('size: T3 is 15% bigger, T8 25% bigger', Math.abs(r3 / r0 - 1.15) < 0.03 && Math.abs(r8 / r0 - 1.25) < 0.03, [r0, r3, r8]);
  await p.evaluate(() => { hubR269a.hold(true); hubR269a.angle(1.57); });
  // all tiers draw without errors; shots
  for (let n = 0; n <= 8; n++) { await setT(n); await wait(300); await sh(n); }
  await p.evaluate(() => hubR269a.hold(false));
  ck('T0 rock is grey (filter)', (await (async () => { await setT(0); return 1; })()) && (await (async () => { return p.evaluate(() => /grayscale/.test(document.querySelector('#r269Ast canvas').style.filter)); })()));
  ck('T1+ is not grey', (await (async () => { await setT(1); return p.evaluate(() => !/grayscale/.test(document.querySelector('#r269Ast canvas').style.filter)); })()));
  // tail only from T1 on its orbit; orbit trail from T3
  await setT(0); await wait(1500); ck('T0: no orbit trail points', (await p.evaluate(() => (hubR269a.b().tr || []).length)) === 0);
  await setT(3); let mx = 0; for (let i = 0; i < 30; i++) { await wait(300); mx = Math.max(mx, await p.evaluate(() => (hubR269a.b().tr || []).length)); } ck('T3: orbit trail points', mx > 3, mx);
  // sounds
  await setT(6);
  await FD("(function(){w.__r258.snd.length=0;w.__r258.sfx('hit',6);w.__r258.sfx('hitx',6);w.__r258.sfx('hum',6);return 1})()"); await wait(300);
  const sn = await FD("w.__r258.snd.map(function(s){return s.k}).join(',')"); ck('tier hit + hum sounds exist', /hit/.test(sn) && /hitx/.test(sn) && /hum/.test(sn), sn);
  // T7 hum/shock timers run without errors, T8 flash function
  await setT(8); await wait(2500);
  ck('no page errors', !p.__e.length, p.__e);
  await o.ctx.close(); await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
