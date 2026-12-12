// R223: every backup (manual download) is the All days report with the restorable data inside; Restore reads it back.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const seed = JSON.stringify({ v: 6, days: { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 'a1', deal: 'Backup Cafe', number: '', notes: 'first note', stage: 'Lead' }] } } } } });
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { supabase: H.fakeSupabase() }); await ctx.addInitScript(s => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', s); }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('dialog', d => d.accept());
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  const dlP = p.waitForEvent('download');
  await p.evaluate(() => window.hubBackup.backup());
  const dl = await dlP; const name = dl.suggestedFilename(); const path = await dl.path(); const html = require('fs').readFileSync(path, 'utf8');
  check('manual backup is an All days report page', /^day-end-all-days-backup-.*\.html$/.test(name), name);
  check('it reads as the all days report', /Day End Report – all days/.test(html) && /Backup Cafe/.test(html), html.slice(0, 200));
  const m = /<script type="application\/json" id="hubBackupData">([\s\S]*?)<\/script>/.exec(html); let o = null; try { o = JSON.parse(m[1]); } catch (e) {}
  check('the restorable data is inside the same file', !!o && o.format === 'day-end-report-crm-backup' && !!o.keys.dayEndReport_v6, m && m[1].slice(0, 80));
  await p.evaluate(() => { localStorage.setItem('dayEndReport_v6', JSON.stringify({ v: 6, days: {} })); });
  await p.evaluate(h => { window.hubBackup.restore(new File([h], 'x.html', { type: 'text/html' })); }, html);
  await p.waitForTimeout(4000);
  const back = await p.evaluate(() => localStorage.getItem('dayEndReport_v6'));
  check('Restore reads the .html backup back', /Backup Cafe/.test(back || ''), (back || '').slice(0, 100));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
