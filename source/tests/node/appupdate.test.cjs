// Round 69: an open app notices that a newer version is online and offers "Update now" (fake cloud, never the real one).
// Usage: node appupdate.test.cjs <deploy dir>   (the dir is copied; the copy is changed to play the "new version")
const fs = require('fs'), os = require('os'), path = require('path');
const src = process.argv[2], dir = fs.mkdtempSync(path.join(os.tmpdir(), 'upd-'));
for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(dir, f));
process.env.LEGACY_DIST = dir;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 200))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { supabase: H.fakeSupabase() }); const p = await ctx.newPage();
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(10000);
  check('same version online: no update bar', !(await p.$('#appUpdBar')));
  const f = path.join(dir, 'index.html'); let h = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, h.replace(/name="app-build" content="[a-f0-9]+"/, 'name="app-build" content="aaaaaaaaaaaa"'));
  await p.waitForTimeout(125000); await p.evaluate(() => window.dispatchEvent(new Event('focus'))); await p.waitForTimeout(2500);
  check('a newer version online: the update bar appears', !!(await p.$('#appUpdBar')));
  await p.evaluate(() => document.querySelector('#appUpdBar button').click()); await p.waitForTimeout(4000);
  check('Update now reloads onto the new version', await p.evaluate(() => document.querySelector('meta[name=app-build]').content) === 'aaaaaaaaaaaa');
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
