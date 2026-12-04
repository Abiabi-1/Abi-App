// Round 70: two windows share one saved sign-in; the cloud only accepts each refresh token once. Neither window may sign out.
// Usage: node session.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 250))); if (!ok) fails++; };
const loggedOut = p => p.evaluate(() => !!document.getElementById('cloudLogin') && getComputedStyle(document.getElementById('cloudLogin')).display !== 'none' && /session ended/i.test(document.body.innerText)).catch(() => false);
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase(); sb.S.rotate = true;
  const ctx = await H.context(b, { supabase: sb, init: { fn: () => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 70000, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('hub_backup_snooze', String(Date.now() + 864e6)); localStorage.setItem('hub_rem_dismiss', '9999-12-31'); }, arg: {} } });
  const p1 = await ctx.newPage(), p2 = await ctx.newPage(); const errs = []; [p1, p2].forEach(p => p.on('pageerror', e => errs.push(String(e && e.message))));
  // both windows open together; both hold the same token that runs out in a few seconds, so both try to refresh it at about the same time
  await Promise.all([p1.goto('http://legacy.local/index.html'), p2.goto('http://legacy.local/index.html')]); await p1.waitForTimeout(30000);
  await p1.evaluate(() => window.dispatchEvent(new Event('focus'))); await p2.evaluate(() => window.dispatchEvent(new Event('focus'))); await p2.waitForTimeout(6000);
  check('the cloud was asked to refresh (the token really did run out)', sb.S.refreshes >= 1, 'refreshes ' + sb.S.refreshes);
  check('window 1 is still signed in', await p1.evaluate(() => window.hubCloud.signedIn()));
  check('window 2 is still signed in (no "session ended")', await p2.evaluate(() => window.hubCloud.signedIn()) && !(await loggedOut(p2)));
  check('the saved sign-in was not deleted', await p1.evaluate(() => !!localStorage.getItem('cloud_session_v1')));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
