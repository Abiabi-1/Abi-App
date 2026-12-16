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
  const wait = ms => p.waitForTimeout(ms); await wait(7000);
  const FD2 = expr => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow;return (${expr})})()`);
  const cdp = await p.context().newCDPSession(p);
  const vis = () => p.evaluate(() => { const f = document.getElementById('fDay'); return f && f.offsetWidth > 0 ? 'day' : 'other'; });
  const flick = async (x0, y0, x1, y1) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] }); for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 8, y: y0 + (y1 - y0) * i / 8 }] }); await wait(20); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(900); };
  await p.evaluate(() => window.hubShow('dashboard')); await wait(1200); await p.evaluate(() => window.hubShow('day')); await wait(1500);
  await flick(8, 100, 160, 105); ck('Day End: left-edge flick in the header stays in Day End', (await vis()) === 'day');
  await flick(10, 90, 250, 96); ck('Day End: left-edge rim swipe stays', (await vis()) === 'day');
  await p.evaluate(() => window.hubShow('tasks')); await wait(800); await p.evaluate(() => window.hubShow('dashboard')); await wait(1200);
  const cur0 = await p.evaluate(() => window.current);
  await flick(8, 300, 200, 305); const cur1 = await p.evaluate(() => window.current);
  ck('other sections still swipe back from the left edge', cur1 !== cur0, [cur0, cur1]);
  await p.evaluate(() => window.hubShow('day')); await wait(1500);
  await p.evaluate(() => { try { window.hubNav.close(); } catch (e) {} document.body.classList.remove('nv-open'); const d = document.getElementById('navDrawer'); if (d) d.classList.remove('open'); }); await wait(500);
  await FD2("(function(){w.__r191go.page(6);return 1})()"); await wait(1500);
  const cs = await FD2("JSON.stringify([getComputedStyle(d.documentElement).overflowX,getComputedStyle(d.body).overflowX,getComputedStyle(d.documentElement).touchAction,getComputedStyle(d.getElementById('r215Chart')).touchAction])");
  ck('hours page: overflow-x clip, touch-action pan-y', cs === '["clip","clip","pan-y","pan-y"]', cs);
  const se = () => FD2("d.scrollingElement.scrollTop");
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 500 }] }); for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: 500 - i * 25 }] }); await wait(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(700);
  ck('hours page scrolls by touch', (await se()) > 100, await FD2("d.documentElement.className+'|'+d.scrollingElement.scrollTop+'/'+d.scrollingElement.scrollHeight+'/'+d.scrollingElement.clientHeight"));
  ck('no page errors', p.__e.length === 0, p.__e);
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})();
