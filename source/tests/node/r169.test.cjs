// Round 169: pool admin (see FEATURES_V169). Based on the r154 helper. Round 154: shared pool – names + links + phrases are merged through the pool; autofill sees them; contact data never goes out or in.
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
  const P = A.p;
  await P.evaluate(() => window.hubPool.act('create')); await P.waitForTimeout(1500);
  await P.keyboard.press('Control+,'); await P.waitForTimeout(4000);
  await P.waitForSelector('#r154Card', { timeout: 8000 }).catch(() => {});
  await P.waitForTimeout(2500);
  let adm = await P.evaluate(() => window.hubPool.admin());
  check('admin state is read (pool owner = admin)', adm && adm.admin === true && adm.users === 3, JSON.stringify(adm));
  check('card shows the admin line and the two buttons', await P.evaluate(() => { const c = document.getElementById('r154Card'); return !!c && /You are the admin/.test(c.textContent) && !!c.querySelector('[data-r154=people]') && !!c.querySelector('[data-r154=pauto]'); }));
  await P.evaluate(() => document.querySelector('#r154Card [data-r154=people]').click()); await P.waitForTimeout(1200);
  let txt = await P.evaluate(() => document.getElementById('r154Card').textContent);
  check('people list shows the accounts that signed up', /new1@example.test/.test(txt) && /new2@example.test/.test(txt) && /admin@example.test/.test(txt), txt.slice(0, 300));
  check('admin row has no Remove / Add button', await P.evaluate(() => [...document.querySelectorAll('#r154Card .r169-p')].filter(r => /admin@example/.test(r.textContent)).every(r => !r.querySelector('button'))));
  // add without a code
  await P.evaluate(() => document.querySelector('#r154Card [data-r154=padd][data-u="u-1"]').click()); await P.waitForTimeout(1500);
  check('Add to pool puts the account in the pool (no code)', sb.S.pool.users.find(x => x.user_id === 'u-1').in_pool === true && sb.S.pool.calls.includes('pool_admin_add'));
  check('row now offers Remove', await P.evaluate(() => !!document.querySelector('#r154Card [data-r154=prem][data-u="u-1"]')));
  await P.evaluate(() => document.querySelector('#r154Card [data-r154=prem][data-u="u-1"]').click()); await P.waitForTimeout(1500);
  check('Remove takes the account out again', sb.S.pool.users.find(x => x.user_id === 'u-1').in_pool === false);
  // search
  await P.evaluate(() => { const i = document.getElementById('r169Q'); i.focus(); i.value = 'new2'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await P.waitForTimeout(500);
  const vis = await P.evaluate(() => [...document.querySelectorAll('#r154Card .r169-p')].map(r => r.textContent.slice(0, 20)));
  check('search filters the list and keeps focus', vis.length === 1 && /new2/.test(vis[0]) && await P.evaluate(() => document.activeElement && document.activeElement.id === 'r169Q'), JSON.stringify(vis));
  // auto switch
  await P.evaluate(() => document.querySelector('#r154Card [data-r154=pauto]').click()); await P.waitForTimeout(1200);
  check('automatic switch turns on at the server and in the card', sb.S.pool.auto === true && await P.evaluate(() => /automatically: on/.test(document.getElementById('r154Card').textContent)));
  // privacy: e-mails never stored
  const stored = await P.evaluate(() => { const bad = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = localStorage.getItem(k) || ''; if (/(new1|new2|admin)@example\.test/.test(v)) bad.push(k); } return bad.join(','); });
  check('e-mails from the list are not written to storage', !stored, stored);
  const pe = await P.evaluate(() => JSON.stringify(window.hubPool.cfg()));
  check('pool settings copy holds no e-mail', !/@/.test(pe));
  // non-admin sees nothing
  const B = await device(b, sb, 'Beta Cafe', 'https://app.hubspot.com/contacts/1/record/0-3/222222222');
  sb.S.pool.notAdmin = true;
  await B.p.evaluate(() => window.hubPool.act('create')); await B.p.waitForTimeout(1200);
  await B.p.keyboard.press('Control+,'); await B.p.waitForTimeout(6000);
  check('a normal member does not see the people list', await B.p.evaluate(() => { const c = document.getElementById('r154Card'); return !!c && !/You are the admin/.test(c.textContent) && !c.querySelector('[data-r154=people]'); }));
  // old SQL: clear message
  sb.S.pool.notAdmin = false; sb.S.pool.sqlMissing = true;
  await P.evaluate(() => { document.querySelector('#r154Card [data-r154=people]').click(); }); await P.waitForTimeout(300);
  await P.evaluate(() => document.querySelector('#r154Card [data-r154=people]').click()); await P.waitForTimeout(1200);
  check('missing SQL is explained in the card, no crash', await P.evaluate(() => /schema_pool\.sql/.test(document.getElementById('r154Card').textContent)));
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
