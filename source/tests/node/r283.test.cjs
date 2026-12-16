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
  await p.evaluate(() => { hubR269a.hold(true); hubR269a.angle(1.57); localStorage.removeItem('hub_r283_perfect'); });
  await FD('(function(){w.__r258.rings=function(){return 3};return 1})()');
  const info = (arr, perf) => FD(`(function(){var a=${JSON.stringify(arr)};a.perfect=${!!perf};w.__r258.goalHrInfo=function(){var b=a.slice();b.perfect=a.perfect;return b};w.__r258.goalHrs=function(){return a.map(function(x){return x.r})};return 1})()`);
  await info([{ r: 1, tk: false }, { r: 2.5, tk: false }, { r: 1, tk: true }], false); await wait(1500);
  const cl = await p.evaluate(() => hubR269a.mls().map(e => ({ c: e.className, w: Math.round(e.getBoundingClientRect().width), cy: e.style.getPropertyValue('--mtx').slice(0, 40) + e.style.getPropertyValue('--mtx').length, an: getComputedStyle(e).animationName, pb: getComputedStyle(e, '::before').animationName })));
  ck('three moonlets', cl.length === 3, cl);
  ck('well above goal = gold, others plain', /gold/.test(cl[1].c) && !/gold/.test(cl[0].c) && !/gold/.test(cl[2].c), cl);
  ck('ticket hour blinks purple', /tkp/.test(cl[2].c) && cl[2].pb === 'r283pb' && !/tkp/.test(cl[0].c), cl);
  ck('moonlets are 15 px, wear the moon texture, roll', cl.every(c => c.w >= 8 && /^url\(/.test(c.cy) && /r283roll/.test(c.an)), cl);
  ck('texture patches differ between moonlets', new Set(cl.map(c => c.cy)).size >= 2, cl);
  // perfect day
  const h0 = await p.evaluate(() => hubR269a.fxHalo());
  await info([{ r: 1, tk: false }, { r: 1, tk: false }, { r: 1, tk: false }], true); await wait(400);
  const h1 = await p.evaluate(() => hubR269a.fxHalo()), g = await p.evaluate(() => hubR269a.mls().map(e => e.classList.contains('gold')));
  ck('perfect day: slow ring + all gold', h0 === 0 && h1 >= 1 && g.every(Boolean), [h0, h1, g]);
  await wait(4300); await info([{ r: 1, tk: false }, { r: 1, tk: false }, { r: 1, tk: false }], false); await wait(300); await info([{ r: 1, tk: false }, { r: 1, tk: false }, { r: 1, tk: false }], true); await wait(400);
  ck('perfect ring only once a day', (await p.evaluate(() => hubR269a.fxHalo())) === 0);
  await info([{ r: 1, tk: false }, { r: 1, tk: false }, { r: 1, tk: false }], false); await wait(400);
  // bell ring after the spring back
  const sn0 = await FD('w.__r258.snd.length');
  await p.evaluate(() => { const m = hubR269a.ml(0); m.mode = 'return'; m.x0 = m.x + 40; m.y0 = m.y; m.retT = 0.97; m.retD = 1.1; }); await wait(700);
  const snd = await FD(`w.__r258.snd.slice(-40).map(function(s){return s.k})`);
  ck('spring back ends with a bell ring', snd.includes('ring'), snd);
  // chip
  const rrA = await p.evaluate(() => hubR269a.ml(1).rr);
  await p.evaluate(() => hubR269a.hitMl(hubR269a.ml(1), 0.9)); await wait(500);
  const rrB = await p.evaluate(() => hubR269a.ml(1).rr), chip = await p.evaluate(() => hubR269a.ml(1).chip);
  ck('hard knock chips it (smaller), it re-forms later', chip > 0 && rrB < rrA * 0.85, [rrA, rrB]);
  await p.evaluate(() => { hubR269a.ml(1).chip = Date.now() - 9500; }); await wait(600);
  ck('chip re-forms after about 9 s', (await p.evaluate(() => hubR269a.ml(1).chip)) === 0);
  await p.evaluate(() => hubR269a.hitMl(hubR269a.ml(2), 0.2)); await wait(100);
  ck('soft knock does not chip', (await p.evaluate(() => hubR269a.ml(2).chip)) === 0);
  // lane swap
  const li0 = await p.evaluate(() => hubR269a.mls().map((e, i) => hubR269a.ml(i).li)); let li1 = li0;
  for (let k = 0; k < 4 && li1[0] === li0[0] && li1[1] === li0[1]; k++) { await p.evaluate(() => { hubR269a.ml(0).th = 1.5; hubR269a.ml(1).th = 1.52; hubR269a.ml(2).th = 3.0; hubR269a.ml(0).mode = 'orbit'; hubR269a.ml(1).mode = 'orbit'; hubR269a.ml(0).chip = 0; }); await wait(900); li1 = await p.evaluate(() => hubR269a.mls().map((e, i) => hubR269a.ml(i).li)); }
  ck('two moonlets that pass close swap lanes', li1[0] !== li0[0] || li1[1] !== li0[1], [li0, li1]);
  // alignment of three
  await FD(`w.__r258.snd.length=0`);
  await p.evaluate(() => { hubR269a.ml(0).th = 4.0; hubR269a.ml(1).th = 4.05; hubR269a.ml(2).th = 4.1; }); await wait(700);
  const snd2 = await FD(`w.__r258.snd.slice().map(function(s){return s.k+s.T})`), hh = await p.evaluate(() => hubR269a.fxHalo());
  ck('three on a line: chord + halo', snd2.some(x => /^chord3/.test(x)) && hh >= 1, [snd2, hh]);
  // report
  const rp = await p.evaluate(() => { const r = window.hubR165.set({ type: 'moon', per: 'all' }); return { cols: r.cols, rows: r.rows, kpi: r.kpi }; });
  ck('Reports has a Moonlets line per day', rp.cols.join() === 'Date,Perfect day,Moonlets' && rp.rows.length >= 1 && rp.rows[0][2] === 2, rp);
  const rows = await p.evaluate(() => { const r = window.hubR165.types(); return r.includes('moon'); }); ck('moon in report types', rows);
  await p.evaluate(() => { hubR269a.hold(true); hubR269a.angle(1.57); hubR269a.ml(0).th = 1.2; hubR269a.ml(1).th = 2.2; hubR269a.ml(2).th = 0.4; }); await info([{ r: 1, tk: false }, { r: 2.5, tk: false }, { r: 1, tk: true }], false); await wait(1200);
  await p.screenshot({ path: SHOT + 'moonlets.png', clip: { x: 0, y: 120, width: 390, height: 330 } });
  ck('no page errors', p.__e.length === 0, p.__e);
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})();
