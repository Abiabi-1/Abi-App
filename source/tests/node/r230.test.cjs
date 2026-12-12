// R230: (1) a weekday that is really worked is not "all overtime"; (2) copying today's report clocks you out. Usage: node r230.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const SAT = ['2026-11-14', '2026-11-21', '2026-11-28', '2026-12-05'], FRI = '2026-12-04', SUN = '2026-12-06';
function seed(opts) { return (o) => {
  if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1');
  const e = [{ deal: 'x', notes: 'n', stage: '', number: '' }];
  const days = {}; o.entries.forEach(k => { days[k] = { date: k, shiftStart: '11:00', shiftEnd: '19:00', hours: { '12:00': { tasks: e, calls: [], whatsapp: [], tickets: [], other: [] } } }; });
  localStorage.setItem('dayEndReport_v6', JSON.stringify({ v: 6, days }));
  const P = {}; o.punch.forEach(k => { const [y, m, d] = k.split('-').map(Number), t = (h, mi) => new Date(y, m - 1, d, h, mi, 0).getTime();
    P[k] = [{ id: 'a' + k, k: 'in', at: t(11, 0) }, { id: 'b' + k, k: 'bs', at: t(14, 0), bt: 'meal' }, { id: 'c' + k, k: 'be', at: t(14, 30) }, { id: 'd' + k, k: 'out', at: t(19, 0) }]; });
  localStorage.setItem('hub_hr_v1', JSON.stringify({ set: o.set || {}, punches: P }));
}; }
async function run(arg) {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.addInitScript(seed(), arg);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  const r = await p.evaluate(() => { const h = window.hubHR, o = {}; ['2026-12-05', '2026-12-04', '2026-12-06'].forEach(k => { o[k] = { w: h.calc(k).worked / 36e5, ot: h.overtime(k) / 36e5, work: h.isWork(k) }; }); return o; });
  await b.close(); return { r, errs };
}
(async () => {
  const A = await run({ entries: SAT.concat([FRI, SUN]), punch: ['2026-12-05', FRI, SUN] });
  check('Saturday worked on 4 dates, week never saved: normal day, 7.5 h = no overtime', A.r['2026-12-05'].work && A.r['2026-12-05'].ot === 0 && A.r['2026-12-05'].w === 7.5, JSON.stringify(A.r['2026-12-05']));
  check('Friday (day off) still all overtime', !A.r[FRI].work && A.r[FRI].ot === 7.5, JSON.stringify(A.r[FRI]));
  check('Sunday normal, no overtime', A.r[SUN].ot === 0, JSON.stringify(A.r[SUN]));
  const B = await run({ entries: ['2026-12-05'], punch: ['2026-12-05'] });
  check('only one Saturday with entries: not enough evidence, stays a day off (all overtime)', B.r['2026-12-05'].ot === 7.5, JSON.stringify(B.r['2026-12-05']));
  const C = await run({ entries: SAT, punch: ['2026-12-05'], set: { week: [0, 1, 2, 3, 4], weekSet: true } });
  check('work week saved in HR Settings without Saturday: respected (all overtime)', C.r['2026-12-05'].ot === 7.5, JSON.stringify(C.r['2026-12-05']));
  check('no page errors', !A.errs.length && !B.errs.length && !C.errs.length, A.errs.concat(B.errs, C.errs).join('|'));
  // copy -> clock out
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://legacy.local' });
  await ctx.addInitScript(() => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); const n = new Date(), key = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); localStorage.setItem('hub_hr_v1', JSON.stringify({ set: {}, punches: { [key]: [{ id: 'a', k: 'in', at: new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, 1, 0).getTime() }] } })); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  const before = await p.evaluate(() => window.hubHR.status().state);
  const doCopy = async () => { await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('copyBtn').click()); await p.waitForTimeout(800); await p.evaluate(() => { const b = document.getElementById('fDay').contentDocument.querySelector('.r86-fbox .p'); if (b) b.click(); }); await p.waitForTimeout(1500); };
  await doCopy();
  const o = await p.evaluate(async () => { const h = window.hubHR, c = h.calc(h.today()), f = document.getElementById('fDay').contentWindow; return { state: h.status().state, last: c.ses.length && c.ses[0].e ? 1 : 0, prev: f.document.getElementById('reportPreview').textContent, toast: (f.document.querySelector('.toast,#toast') || {}).textContent }; });
  check('was clocked in before the copy', before === 'work', before);
  check('Copy clocked out and the report holds the clock-out time', o.state === 'out' && o.last === 1 && /Clock out: \d/.test(o.prev), JSON.stringify([o.state, o.last, /Clock out/.test(o.prev)]));
  check('toast says clocked out', /clocked out at/.test(o.toast), o.toast);
  const n0 = await p.evaluate(() => window.hubHR.calc(window.hubHR.today()).punches.length);
  await doCopy();
  const n1 = await p.evaluate(() => window.hubHR.calc(window.hubHR.today()).punches.length);
  check('copying again does not add punches', n0 === n1, [n0, n1]);
  check('no page errors', !errs.length, errs.join('|'));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
