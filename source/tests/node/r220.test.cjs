// R220: signing in as a DIFFERENT account in a browser that held another account's data must not copy that data into the new account. Dummy names only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LK = 'https://app.hubspot.com/contacts/1/record/0-3/';
const day = JSON.stringify({ v: 6, days: { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 'a1', deal: 'Owner Cafe', number: LK + '111111111', notes: 'n', stage: 'Lead' }] } } } } });
const sess = id => JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id, email: id + '@example.test' } });
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', a.s); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { s: sess('u1'), d: day } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const ch = p.locator('[data-c="cloud"]'); if (await ch.count()) { await ch.first().click(); await p.waitForTimeout(2500); }
  await p.waitForTimeout(3000);
  const has = (o, n) => JSON.stringify(o || '').includes(n);
  check('account 1: its data reached the cloud', [...sb.S.rows.values()].some(r => has(r.value, 'Owner Cafe')));
  // a second, fresh account signs in in the same browser
  sb.S.rows = new Map(); sb.S.wsName = 'ws2';
  await p.evaluate(s => { localStorage.setItem('cloud_session_v1', s); }, sess('u2'));
  await p.reload(); await p.waitForTimeout(3500);
  const ch2 = p.locator('[data-c="cloud"]'); if (await ch2.count()) { await ch2.first().click(); await p.waitForTimeout(2500); }
  await p.waitForTimeout(5000);
  check('account 2 got none of account 1 data in the cloud', ![...sb.S.rows.values()].some(r => has(r.value, 'Owner Cafe')), [...sb.S.rows.keys()].join(','));
  const loc = await p.evaluate(() => localStorage.getItem('dayEndReport_v6') || '');
  check('account 2 shows no entries of account 1 on this device', !loc.includes('Owner Cafe'));
  const bk = await p.evaluate(() => localStorage.getItem('hub_preconnect_v1') || '');
  check('a copy of the earlier data is kept in the browser', bk.includes('Owner Cafe'));
  check('no page errors', !p.__errs.length, p.__errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
