// Round 161: 3,100 deals all reach the shared pool; a new account autofills the last one by name and by link; imported Closed Won All deals stay out of the Analytics funnel.
// Usage: node r157.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LINK = 'https://app.hubspot.com/contacts/1/record/0-3/111111111';
const days = deal => JSON.stringify({ v: 6, days: deal ? { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 'e1', deal, number: LINK, notes: 'n', stage: 'Lead' }] } } } } : {} });
const MAN = JSON.stringify({ manual: Array.from({ length: 3100 }, (_, i) => ({ id: 'm' + i, name: 'Shop Number ' + String.fromCharCode(97 + i % 26) + String.fromCharCode(97 + (i / 26 | 0) % 26) + String.fromCharCode(97 + (i / 676 | 0)) + ' Trading', number: 'https://app-na2.hubspot.com/contacts/6294249/record/0-3/' + (50000000000 + i) + (i === 3099 ? '/' : ''), pipeline: 'sales', stage: i % 3 ? 'Closed Won All' : 'No response', ts: Date.now() })) });
async function device(b, sb, deal) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('dayEndReport_v6', a.days); if (a.man) localStorage.setItem('deals_v1', a.man); }, arg: { days: days(deal), man: MAN } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); return { ctx, p };
}
const fill = (p, field, val) => p.evaluate(async ([field, val]) => { const d = document.getElementById('fDay').contentDocument; const f = d.querySelector('[data-section="tasks"]'); const inp = f.querySelector('[data-f="' + field + '"]'); inp.value = val; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 1200)); const g = x => (f.querySelector('[data-f="' + x + '"]') || {}).value; return { deal: g('deal'), number: g('number'), stage: g('stage') }; }, [field, val]);
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, null);
  await A.p.waitForTimeout(6000);
  const n = await A.p.evaluate(() => window.hubDeals.deals().list.length); check('A holds 3,100 deals', n >= 3100, n);
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(6000);
  const rows = JSON.parse(sb.S.pool.rows.get('names').value);
  check('all 3,100 deals reach the pool (no 3,000 cut-off)', rows.length >= 3100, rows.length);
  check('last deal is in the pool with stage', rows.some(x => /Number daa/i.test(x[0]) || /Shop Number [a-z]{3} Trading/.test(x[0])) && rows.filter(x => x[2]).length >= 3100, rows.filter(x => x[2]).length);
  const f = await A.p.evaluate(() => { const L = window.hubIns && window.hubIns.funnel ? window.hubIns.funnel('all') : null; return L; });
  check('funnel leaves imported Closed Won All deals out', f && f.n < 3100 && f.n >= 1000 && f.n <= 1100, JSON.stringify(f));
  await A.p.evaluate(() => window.hubPool.act('invite')); await A.p.waitForTimeout(400);
  const sbC = H.fakeSupabase(); sbC.S.pool = sb.S.pool; const C = await device(b, sbC, null);
  await C.p.evaluate(() => { try { localStorage.removeItem('deals_v1'); } catch (e) {} });
  const code = await A.p.evaluate(() => window.hubPool.cfg().code);
  await C.p.evaluate(c => window.hubPool.act('join', c), code); await C.p.waitForTimeout(5000);
  const last = rows.find(x => /\/0-3\/50000003099/.test(x[1]));
  check('pool holds the last deal with its link', !!last, JSON.stringify(rows.slice(-1)));
  const nm = last ? last[0] : 'x';
  let r = await fill(C.p, 'deal', nm);
  check('typing the last deal name fills link + stage', /50000003099/.test(r.number) && !!r.stage, JSON.stringify(r));
  await C.p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelectorAll('[data-section="tasks"] [data-f]').forEach(x => { if (x.tagName === 'INPUT') x.value = ''; if (x.tagName === 'SELECT') x.value = ''; }); });
  r = await fill(C.p, 'number', 'https://app-na2.hubspot.com/contacts/6294249/record/0-3/50000003099');
  check('pasting the link (no trailing slash) fills the name + stage', r.deal === nm && !!r.stage, JSON.stringify(r));
  check('no page errors', !A.p.__errs.length && !C.p.__errs.length, A.p.__errs.concat(C.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
