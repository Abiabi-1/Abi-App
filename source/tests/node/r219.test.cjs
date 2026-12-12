// R219: with the default Compact suggestions, names shared through the pool show in the Matches row while typing. Dummy names only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LK = 'https://app.hubspot.com/contacts/1/record/0-3/';
const mk = tasks => JSON.stringify({ v: 6, days: { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks } } } } });
async function device(b, sb, tasks) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days: mk(tasks) } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); return { ctx, p };
}
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, [{ id: 'a1', deal: 'Shared Cafe', number: LK + '111111111', notes: 'n', stage: 'Demo Completed' }]);
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(2000);
  const B = await device(b, sb, []);
  await B.p.evaluate(() => window.hubPool.sync(true)); await B.p.waitForTimeout(1500);
  const mode = await B.p.evaluate(() => window.hubQaCfg.get().sugg);
  check('B (nothing saved) is on Compact with Recent off', mode === 'chips' && !(await B.p.evaluate(() => hubQaCfg.get().rows.recent)), mode);
  const f = B.p.frames().find(x => x !== B.p.mainFrame() && x.name() === 'fDay') || B.p.frames()[1];
  await f.evaluate(() => { const i = document.querySelector('#qaForm [data-f="deal"]'); i.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); });
  await B.p.waitForTimeout(1500);
  const o = await f.evaluate(() => { const i = document.querySelector('#qaForm [data-f="deal"]'), dl = document.getElementById('dpNames'); return { list: i.getAttribute('list'), has: !!dl && [...dl.options].some(x => x.value === 'Shared Cafe') }; });
  check('deal box is attached to the list', o.list === 'dpNames', JSON.stringify(o));
  check('the list holds the shared name', o.has, JSON.stringify(o));
  // Recent row switched ON: Compact keeps its own matches row, no browser list
  await B.p.evaluate(() => { const c = hubQaCfg.get(); hubQaCfg.set({ rows: Object.assign({}, c.rows, { recent: true }) }); });
  await B.p.waitForTimeout(1500);
  const l2 = await f.evaluate(() => document.querySelector('#qaForm [data-f="deal"]').getAttribute('list'));
  check('Recent row on: no browser list (Compact as before)', !l2, l2);
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
