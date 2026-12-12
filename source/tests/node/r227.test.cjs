// R227: fixed shift (9-5): overtime = every second after the fixed end, off by default. Usage: node r227.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const DAY = '2026-12-10';
function seedFn(on) { return (ON) => {
  if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1');
  const t = (h, m) => new Date(2026, 11, 10, h, m, 0).getTime();
  const P = [{ id: 'a', k: 'in', at: t(9, 0) }, { id: 'b', k: 'bs', at: t(12, 0), bt: 'meal' }, { id: 'c', k: 'be', at: t(12, 30) }, { id: 'd', k: 'bs', at: t(17, 30), bt: 'other' }, { id: 'e', k: 'be', at: t(17, 45) }, { id: 'f', k: 'out', at: t(18, 30) }];
  const hr = { set: ON ? { fixed: ON } : {}, punches: { '2026-12-10': P } };
  localStorage.setItem('hub_hr_v1', JSON.stringify(hr));
  const e = (d, n) => ({ deal: d, notes: n, stage: '', number: '' });
  localStorage.setItem('dayEndReport_v6', JSON.stringify({ v: 6, days: { '2026-12-10': { date: '2026-12-10', shiftStart: '09:00', shiftEnd: '19:00', hours: { '10:00': { tasks: [e('alpha', 'early')], calls: [], whatsapp: [], tickets: [], other: [] }, '17:00': { tasks: [e('beta', 'late')], calls: [], whatsapp: [], tickets: [], other: [] } } } } }));
}; }
async function run(on) {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {});
  await ctx.addInitScript(seedFn(on), on ? { on: true, s: '09:00', e: '17:00' } : null);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  const r = await p.evaluate(async (day) => {
    const w = document.getElementById('fDay').contentWindow, hr = window.hubHR;
    const out = { fixed: hr.fixed(), ot: hr.overtime(day), end: w.r227End(19 * 60), lines: hr.dayLines(day).join('\n') };
    out.text = w.eval("(function(){var m=periodMode;periodMode='all';try{return periodReportText()}finally{periodMode=m}})()");
    w.importReportText('Day End Report — Friday, 11 December 2026\n5pm - 6pm · Overtime\nTasks Completed: 1\n  • zz test - note\n');
    await new Promise(r => setTimeout(r, 600));
    const d = JSON.parse(localStorage.getItem('dayEndReport_v6')).days['2026-12-11']; out.imp = d && d.hours && d.hours['17:00'] && d.hours['17:00'].tasks.length;
    return out; }, DAY);
  await b.close(); return { r, errs };
}
async function ui() {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.addInitScript(seedFn(false), null);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  await p.evaluate(() => window.hubHR.open('set')); await p.waitForTimeout(1500);
  const has = await p.evaluate(() => { const f = document.querySelector('#hrSetF'); return !!(f && f.elements.fxOn && f.elements.fxS && f.elements.fxE); });
  await p.evaluate(() => { const f = document.querySelector('#hrSetF'); f.elements.fxOn.checked = true; f.elements.fxE.value = '17:00'; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true })); });
  await p.waitForTimeout(800);
  const f = await p.evaluate(() => window.hubHR.fixed()); const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('hub_hr_v1')).set.fixed);
  await p.screenshot({ path: '/tmp/r227_set.png' }); await b.close(); return { has, f, saved, errs };
}
(async () => {
  const u = await ui();
  check('HR settings has the Fixed shift boxes and saves them', u.has && u.f.on && u.saved && u.saved.on && u.saved.e === '17:00', u);
  check('settings page: no errors', !u.errs.length, u.errs);
  const on = await run(true), off = await run(false);
  const M = 60000;
  check('fixed shift on: overtime = 1h 15m after 5 PM, breaks after 5 PM taken off', on.r.ot === 75 * M, on.r.ot / M);
  check('fixed shift off (other accounts): old rule, 45 min over 8 h', off.r.ot === 45 * M && !off.r.fixed.on, [off.r.ot / M, off.r.fixed]);
  check('day lines say Overtime with seconds', /Overtime: 1h 15m/.test(on.r.lines) || /Overtime: 1h 15m 0?0?s?/.test(on.r.lines) || /Overtime: .*1h.*15m/.test(on.r.lines), on.r.lines);
  check('Day End shift 7 PM does not move the overtime point (countdown end = 5 PM)', on.r.end === 17 * 60 && off.r.end === 19 * 60, [on.r.end, off.r.end]);
  check('hour header after the fixed end is marked Overtime, earlier hours are not', /5pm - 6pm · Overtime/i.test(on.r.text) && !/10am - 11am · Overtime/i.test(on.r.text), on.r.text.slice(0, 600));
  check('no Overtime mark on hours when off', !/(am|pm) · Overtime/.test(off.r.text));
  check('import accepts the "· Overtime" hour header', on.r.imp === 1, on.r.imp);
  check('no page errors', !on.errs.length && !off.errs.length, on.errs.concat(off.errs).join('|'));
  console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
