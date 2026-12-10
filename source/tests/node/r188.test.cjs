// Round 188: an account that was ADDED to the pool (never pressed Create / Join) still gets the shared names, and the normal Day End boxes autofill link + stage from them.
// Usage: node r188.test.cjs <build dir>   (dummy names only, no contact data)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LK = 'https://app.hubspot.com/contacts/1/record/0-3/';
const mk = tasks => JSON.stringify({ v: 6, days: { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks } } } } });
async function device(b, sb, tasks, joined) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days: mk(tasks) } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); return { ctx, p };
}
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, [{ id: 'a1', deal: 'Alpha Mart', number: LK + '111111111', notes: 'n', stage: 'Demo Completed' }, { id: 'a2', deal: 'Gamma Shop', number: LK + '333333333', notes: 'n', stage: 'Going Live' }]);
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(1500);
  // B = a member added by the admin: never pressed Create / Join, has a deal of its own WITHOUT a link
  const B = await device(b, sb, [{ id: 'b1', deal: 'Gamma Shop', notes: 'typed by hand', stage: '' }]);
  check('B starts without a pool id', !(await B.p.evaluate(() => window.hubPool.cfg().pid)));
  await B.p.evaluate(() => window.hubPool.sync(true)); await B.p.waitForTimeout(1500);
  const cfg = await B.p.evaluate(() => window.hubPool.cfg());
  check('B found its pool by itself and pulled the shared names', cfg.pid === 'p1' && cfg.names.some(x => x[0] === 'Alpha Mart'), JSON.stringify(cfg).slice(0, 200));
  const rem = JSON.parse(sb.S.pool.rows.get('names').value).map(x => x[0]);
  check('B shared its own names back', rem.includes('Gamma Shop'), JSON.stringify(rem));
  // normal Day End box (not Quick Add): type the name
  const fill = await B.p.evaluate(async (LK) => {
    const d = document.getElementById('fDay').contentDocument, w = document.getElementById('fDay').contentWindow;
    const sec = d.querySelector('[data-section="tasks"]'); const get = f => sec.querySelector('[data-f="' + f + '"]');
    const type = (el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    const out = {};
    type(get('deal'), 'alpha  MART'); await new Promise(r => setTimeout(r, 900)); out.byName = { link: get('number').value, stage: get('stage').value };
    get('deal').value = ''; get('number').value = ''; get('stage').value = ''; get('deal').removeAttribute('data-clr'); get('number').removeAttribute('data-clr');
    type(get('number'), LK + '111111111'); await new Promise(r => setTimeout(r, 900)); out.byLink = { deal: get('deal').value, stage: get('stage').value };
    get('deal').value = ''; get('number').value = ''; get('stage').value = '';
    type(get('deal'), 'Gamma Shop'); await new Promise(r => setTimeout(r, 900)); out.own = { link: get('number').value, stage: get('stage').value };
    return out;
  }, LK);
  check('typing a shared name fills link + stage (normal box)', fill.byName.link === LK + '111111111' && fill.byName.stage === 'Demo Completed', JSON.stringify(fill.byName));
  check('pasting a shared HubSpot link fills deal name + stage', fill.byLink.deal === 'Alpha Mart' && fill.byLink.stage === 'Demo Completed', JSON.stringify(fill.byLink));
  check('own deal without a link takes the shared link + stage', fill.own.link === LK + '333333333' && fill.own.stage === 'Going Live', JSON.stringify(fill.own));
  // removed by the admin: the account lets go of the pool
  sb.S.pool.memberOf = false; await B.p.evaluate(() => { const c = window.hubPool.cfg(); c.dAt = 0; localStorage.setItem('hub_r154_pool', JSON.stringify(c)); return window.hubPool.sync(true); }); await B.p.waitForTimeout(800);
  const c2 = await B.p.evaluate(() => window.hubPool.cfg());
  check('after removal the account drops the pool', !c2.pid && !c2.names.length, JSON.stringify(c2).slice(0, 160));
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
