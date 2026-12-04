// Round 67: the hourly All-days backup (device + cloud), replaced in place, "fullest copy" kept, restore adds what is missing.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const mkDays = n => { const days = {}; for (let i = 0; i < n; i++) { const d = '2026-11-' + String(16 + i).padStart(2, '0'); days[d] = { date: d, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 't' + i, deal: 'Deal ' + i, notes: 'note ' + i, stage: 'Lead' }, { id: 'u' + i, deal: 'Other ' + i, notes: '', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [] } } }; } return JSON.stringify({ v: 6, days }); };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const mk = async (days) => { const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 36e5, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('hub_backup_snooze', String(Date.now() + 864e6)); localStorage.setItem('hub_rem_dismiss', '9999-12-31'); if (a.days) localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days } } }); const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(e.message)); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const c = p.locator('[data-c="cloud"],[data-c="merge"]'); if (await c.count()) { await c.first().click(); await p.waitForTimeout(2500); } return p; };
  const A = await mk(mkDays(6)); await A.waitForFunction(() => window.hubCloudBackup);
  const rows = () => [...sb.S.rows.keys()].filter(k => k.indexOf('hourly_alldays_') === 0 && !/^hourly_alldays_day\d+_/.test(k));   // Round 83: the 14 daily copies are checked on their own below
  const daily = () => [...sb.S.rows.keys()].filter(k => /^hourly_alldays_day\d+_/.test(k));
  let r = await A.evaluate(() => window.hubCloudBackup.run(true).then(x => ({ cloud: x.cloud, err: x.err, n: x.backup.entries, d: x.backup.days, hasText: /All days/.test(x.backup.text) && /Deal 3/.test(x.backup.text), len: x.backup.text.length })));
  check('a backup is made: 6 days, 12 entries, with the All days report text', r.cloud && r.d === 6 && r.n === 12 && r.hasText, JSON.stringify(r));
  check('it is saved on this device', await A.evaluate(() => { const o = JSON.parse(localStorage.getItem('hub_hourly_v1')); return o.entries === 12 && !!o.data.dayEndReport_v6 && /All days/.test(o.text); }));
  check('and in the cloud as ONE row for this device', rows().length === 1, rows().join(','));
  await A.evaluate(() => window.hubCloudBackup.run(true)); await A.evaluate(() => window.hubCloudBackup.run(true));
  check('every later backup replaces it (still one row; no growth)', rows().length === 1 && sb.S.rows.get(rows()[0]).version >= 3, rows().length + ' v' + (rows()[0] && sb.S.rows.get(rows()[0]).version));
  check('Round 83: one daily copy for today, replaced in place, holding everything that syncs', daily().length === 1 && (() => { const o = JSON.parse(sb.S.rows.get(daily()[0]).value); return o.entries === 12 && o.data && 'dayEndReport_v6' in o.data; })(), daily().join(','));
  check('not repeated within the hour unless asked', await A.evaluate(() => window.hubCloudBackup.run(false)) === null);
  // the app's normal sync never downloads the backup rows
  const B = await mk(null); await B.waitForTimeout(2500);
  check('the other device does not pull the backup rows into its storage', await B.evaluate(() => !Object.keys(localStorage).some(k => /hourly_alldays/.test(k))));
  await A.waitForFunction(() => window.hubCloudBackup);
  // a shrink: A's data loses 4 days; the next backup replaces "latest", the fullest copy is kept
  await A.evaluate(() => { const d = JSON.parse(localStorage.getItem('dayEndReport_v6')); Object.keys(d.days).slice(0, 4).forEach(k => delete d.days[k]); localStorage.setItem('dayEndReport_v6', JSON.stringify(d)); });
  await A.evaluate(() => window.hubCloudBackup.run(true));
  check('after the data shrinks: latest holds 4 entries and the fullest copy (12) is kept', rows().length === 2 && rows().some(k => /best_/.test(k) && JSON.parse(sb.S.rows.get(k).value).entries === 12) && rows().some(k => !/best_/.test(k) && JSON.parse(sb.S.rows.get(k).value).entries === 4), rows().map(k => k + '=' + JSON.parse(sb.S.rows.get(k).value).entries).join(' '));
  await A.evaluate(() => window.hubCloudBackup.run(true)); await A.evaluate(() => window.hubCloudBackup.run(true));
  check('later hours do not overwrite the fullest copy with smaller ones', rows().some(k => /best_/.test(k) && JSON.parse(sb.S.rows.get(k).value).entries === 12) && rows().length === 2);
  // restore from the fullest copy: the days that were lost come back, nothing is removed
  const list = await A.evaluate(() => window.hubCloudBackup.list());
  check('the cloud list shows both copies (plus the daily copy)', list.filter(x => !x.daily).length === 2 && list.some(x => x.daily) && list.some(x => x.best && x.entries === 12), JSON.stringify(list));
  const key = list.find(x => x.best).key;
  const res = await A.evaluate(k => window.hubCloudBackup.restore(k), key);
  const after = await A.evaluate(() => { const d = JSON.parse(localStorage.getItem('dayEndReport_v6')); return Object.keys(d.days).length; });
  check('restore adds the missing days (back to 6) and reports it', res.ok && res.added >= 4 && after === 6, JSON.stringify(res) + ' days=' + after);
  const res2 = await A.evaluate(k => window.hubCloudBackup.restore(k), key);
  check('restoring again adds nothing (no duplicates)', res2.ok && res2.added === 0, JSON.stringify(res2));
  // settings panel shows it
  await A.evaluate(() => window.hubSettings.open('sync')); await A.waitForFunction(() => /every hour/.test((document.querySelector('#st6-hb') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  const txt = await A.evaluate(() => (document.querySelector('#st6-hb') || {}).textContent || '');
  check('Settings → Sync & devices shows the hourly backup with a Back up now button', /every hour/.test(txt) && /Back up now/.test(txt) && /6 days/.test(txt), txt.slice(0, 200));
  check('no page errors', !A.__e.length && !B.__e.length, A.__e.concat(B.__e).join('|'));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
