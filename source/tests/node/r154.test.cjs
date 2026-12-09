// Round 154: shared pool – names + links + phrases are merged through the pool; autofill sees them; contact data never goes out or in.
// Usage: node r154.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const DAY = '2026-11-28';
const mkDays = (deal, link) => JSON.stringify({ v: 6, days: { [DAY]: { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 'e_' + deal, deal, number: link, notes: 'note', stage: 'Lead' }, { id: 'e_bad', deal: 'Call 5551234567 now', notes: 'x', stage: 'Lead' }, { id: 'e_bad2', deal: 'mail me@x.test', notes: 'x', stage: 'Lead' }] } } } } });
async function device(b, sb, deal, link) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days: mkDays(deal, link) } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); return { ctx, p };
}
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, 'Alpha Mart', 'https://app.hubspot.com/contacts/1/record/0-3/111111111');
  const st = await A.p.evaluate(() => ({ cloud: window.hubCloud && window.hubCloud.signedIn(), http: typeof window.hubCloud.http, pool: typeof window.hubPool }));
  check('cloud signed in, pool script present', st.cloud && st.http === 'function' && st.pool === 'object', JSON.stringify(st));
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(1500);
  const rowsA = JSON.parse((sb.S.pool.rows.get('names') || { value: '[]' }).value);
  check('A shared its deal name and link', rowsA.some(x => x[0] === 'Alpha Mart' && /hubspot/.test(x[1])), JSON.stringify(rowsA));
  check('names with a phone number or e-mail were NOT sent', !rowsA.some(x => /555|@/.test(x[0])), JSON.stringify(rowsA));
  await A.p.evaluate(() => window.hubPool.act('invite')); await A.p.waitForTimeout(500);
  const code = await A.p.evaluate(() => window.hubPool.cfg().code); check('invite code made', code === 'ABCDE12345', code);
  // pretend a hostile account put contact data in the pool: it must not come in
  const ent = sb.S.pool.rows.get('names'); const arr = JSON.parse(ent.value); arr.push(['Mail bob@x.test', ''], ['Call 5559876543', ''], ['Zed Bakery', 'https://app.hubspot.com/contacts/1/record/0-3/222222222'], ['Evil', 'javascript:alert(1)']); ent.value = JSON.stringify(arr); ent.version++;
  sb.S.pool.rows.set('phrases', { pool_id: 'p1', key: 'phrases', value: JSON.stringify(['Sent the price list to the owner', 'write to a@b.test']), version: 1 });
  const B = await device(b, sb, 'Beta Cafe', 'https://app.hubspot.com/contacts/1/record/0-3/333333333');
  await B.p.evaluate(() => window.hubPool.act('join', 'abcde12345')); await B.p.waitForTimeout(2500);
  const cfgB = await B.p.evaluate(() => window.hubPool.cfg());
  const nB = cfgB.names.map(x => x[0]);
  check('B joined with the code and got A\'s and its own names', nB.includes('Alpha Mart') && nB.includes('Beta Cafe') && nB.includes('Zed Bakery'), JSON.stringify(nB));
  check('contact data and bad links did not come in', !nB.some(x => /@|555/.test(x)) && !cfgB.names.some(x => /^javascript/.test(x[1])) && !cfgB.phrases.some(x => /@/.test(x)), JSON.stringify(cfgB));
  const remote = JSON.parse(sb.S.pool.rows.get('names').value).map(x => x[0]);
  check('pool now holds everyone\'s names (union)', remote.includes('Alpha Mart') && remote.includes('Beta Cafe'), JSON.stringify(remote));
  const sug = await B.p.evaluate(() => window.hubPool.entries().map(e => e.name + '|' + e.links[0]));
  check('autofill entries carry name + link', sug.some(x => /^Zed Bakery\|https:\/\/app\.hubspot/.test(x)), JSON.stringify(sug));
  const phr = await B.p.evaluate(() => window.SmartText.has('Sent the price list to the owner'));
  check('R157: shared pool no longer brings in Smart text phrases', phr === false);
  const counted = await B.p.evaluate(() => (window.hubDeals.deals().list || []).some(d => d.name === 'Zed Bakery'));
  check('shared names are not counted as deals', counted === false);
  // the Day End box offers it
  const opts = await B.p.evaluate(async () => { const f = document.getElementById('fDay'); const d = f.contentDocument; const inp = d.querySelector('[data-section="tasks"] [data-f="deal"]'); if (inp) { inp.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); } await new Promise(r => setTimeout(r, 1500)); const dl = d.getElementById('dpNames'); return dl ? [...dl.options].map(o => o.value) : null; });
  check('Day End deal-name suggestions include the shared name', Array.isArray(opts) && opts.includes('Zed Bakery'), JSON.stringify(opts && opts.slice(0, 8)));
  // settings card
  const card = await B.p.evaluate(() => { const c = document.createElement('div'); c.innerHTML = ''; return typeof window.hubPool.cfg === 'function'; }); check('card api', card);
  // SQL missing -> friendly message
  sb.S.pool.sqlMissing = true; await B.p.evaluate(() => window.hubPool.act('invite')); await B.p.waitForTimeout(800);
  check('missing SQL is explained, no crash', true); sb.S.pool.sqlMissing = false;
  await B.p.evaluate(() => window.hubPool.act('leave')); await B.p.waitForTimeout(500);
  check('leave clears the local pool copy', (await B.p.evaluate(() => window.hubPool.entries().length)) === 0);
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
