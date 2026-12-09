// Round 157: shared pool works for an account that typed nothing; autofill by HubSpot link or deal name also fills the stage.
// Usage: node r157.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LINK = 'https://app.hubspot.com/contacts/1/record/0-3/111111111';
const days = deal => JSON.stringify({ v: 6, days: deal ? { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 'e1', deal, number: LINK, notes: 'n', stage: 'Lead' }] } } } } : {} });
async function device(b, sb, deal) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days: days(deal) } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); return { ctx, p };
}
const fill = (p, field, val) => p.evaluate(async ([field, val]) => { const d = document.getElementById('fDay').contentDocument; const f = d.querySelector('[data-section="tasks"]'); const inp = f.querySelector('[data-f="' + field + '"]'); inp.value = val; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 1200)); const g = x => (f.querySelector('[data-f="' + x + '"]') || {}).value; return { deal: g('deal'), number: g('number'), stage: g('stage') }; }, [field, val]);
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, 'Alpha Mart');
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(1500);
  const rows = JSON.parse(sb.S.pool.rows.get('names').value);
  check('A shared name + link + latest stage', rows.some(x => x[0] === 'Alpha Mart' && /hubspot/.test(x[1]) && x[2] === 'Lead'), JSON.stringify(rows));
  check('Smart text is NOT sent to the pool', !sb.S.pool.rows.has('phrases'));
  await A.p.evaluate(() => window.hubPool.act('invite')); await A.p.waitForTimeout(400);
  const sbC = H.fakeSupabase(); sbC.S.pool = sb.S.pool; const C = await device(b, sbC, null);   // typed nothing at all
  await C.p.waitForTimeout(3000); const nd = await C.p.evaluate(() => ((window.hubDeals && window.hubDeals.deals().list) || []).map(d => d.name)); check('C has no deals of its own', nd.length === 0, JSON.stringify(nd));
  await C.p.evaluate(() => window.hubPool.act('join', 'abcde12345')); await C.p.waitForTimeout(2500);
  const ent = await C.p.evaluate(() => window.hubPool.entries().map(e => [e.name, e.links[0], e.stage]));
  check('C (empty) gets the shared name, link and stage', ent.some(x => x[0] === 'Alpha Mart' && /111111111/.test(x[1]) && x[2] === 'Lead'), JSON.stringify(ent));
  // a deal added by A later reaches C through touch() with no typing by C
  sbC.S.pool.rows.set('names', Object.assign({}, sb.S.pool.rows.get('names'), { value: JSON.stringify(rows.concat([['Later Shop', 'https://app.hubspot.com/contacts/1/record/0-3/444444444', 'Interested', 5]])), version: 9 }));
  await C.p.evaluate(() => { window.hubPool.cfg(); try { const k = Object.keys(localStorage).find(x => /r154/i.test(x)); const o = JSON.parse(localStorage.getItem(k)); o.last = 0; localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} window.hubPool.touch(); }); await C.p.waitForTimeout(2000);
  check('touch() pulls new shared names', (await C.p.evaluate(() => window.hubPool.entries().some(e => e.name === 'Later Shop' && e.stage === 'Interested'))) === true);
  // autofill by deal name (different spelling of case / spaces)
  let r = await fill(C.p, 'deal', 'alpha  MART');
  check('typing the deal name fills link + stage', /111111111/.test(r.number) && r.stage === 'Lead', JSON.stringify(r));
  await C.p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelectorAll('[data-section="tasks"] [data-f]').forEach(x => { if (x.tagName === 'INPUT') x.value = ''; if (x.tagName === 'SELECT') x.value = ''; }); });
  r = await fill(C.p, 'number', LINK);
  check('pasting the HubSpot link fills deal name + stage', r.deal === 'Alpha Mart' && r.stage === 'Lead', JSON.stringify(r));
  check('no page errors', !A.p.__errs.length && !C.p.__errs.length, A.p.__errs.concat(C.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
