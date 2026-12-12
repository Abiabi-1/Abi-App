// R212: a NEW account with no deals of its own sees ALL shared names in the Deal name autofill (it used to stop at 1,500) and finds its pool without waiting.
// Usage: node r212.test.cjs <build dir>   (dummy names only, no contact data)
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
  const A = await device(b, sb, [{ id: 'a1', deal: 'Alpha Mart', number: LK + '111111111', notes: 'n', stage: 'Demo Completed' }]);
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(1500);
  const names = []; for (let i = 0; i < 2600; i++) names.push(['Shared Shop ' + String(i).padStart(4, '0'), LK + (200000000 + i), i % 2 ? 'Interested' : 'Lead', 0]);
  const rw = sb.S.pool.rows.get('names'); rw.value = JSON.stringify(names); rw.version = (rw.version || 1) + 1;
  const B = await device(b, sb, []);
  await B.p.evaluate(() => window.hubPool.sync(true)); await B.p.waitForTimeout(1500);
  const n = await B.p.evaluate(() => window.hubPool.cfg().names.length);
  check('B pulled all 2,600 shared names', n >= 2600, n);
  const r = await B.p.evaluate(async () => {
    const d = document.getElementById('fDay').contentDocument; const sec = d.querySelector('[data-section="tasks"]'); const el = sec.querySelector('[data-f="deal"]');
    el.focus(); el.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); await new Promise(r => setTimeout(r, 600));
    const dl = d.getElementById('dpNames'); const vals = dl ? Array.from(dl.options).map(o => o.value) : [];
    return { n: vals.length, hasLast: vals.includes('Shared Shop 2599'), hasFirst: vals.includes('Shared Shop 0000') };
  });
  check('Deal name list holds every shared name (not cut at 1,500)', r.n >= 2600 && r.hasLast && r.hasFirst, JSON.stringify(r));
  const f = await B.p.evaluate(async () => {
    const d = document.getElementById('fDay').contentDocument; const sec = d.querySelector('[data-section="tasks"]'); const g = x => sec.querySelector('[data-f="' + x + '"]');
    g('deal').focus(); g('deal').value = 'shared shop 2599'; g('deal').dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 900)); return { link: g('number').value, stage: g('stage').value };
  });
  check('typing a late shared name fills link + stage', /200002599$/.test(f.link) && f.stage === 'Interested', JSON.stringify(f));
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
