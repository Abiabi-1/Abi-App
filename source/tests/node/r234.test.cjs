process.env.LEGACY_DIST = process.argv[2]; const H = require('./_h.cjs'); let f = 0;
(async () => { const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1280, height: 760 }, supabase: H.fakeSupabase() }); const p = await ctx.newPage();
await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5000);
await p.evaluate(() => { localStorage.setItem('dealsTracker_v1', JSON.stringify([{ deal: 'A one', day: '2026-12-01' }, { deal: 'B two', day: '2026-12-02' }])); });
for (const s of ['deals', 'day', 'dashboard']) { await p.evaluate(s => window.hubShow(s), s); await p.waitForTimeout(800);
const n = await p.evaluate(() => document.getElementById('dealBadge').textContent); const ok = n === '2'; if (!ok) f++; console.log((ok ? 'ok   ' : 'FAIL ') + s + ' badge=' + n); }
console.log('FAILS ' + f); await b.close(); process.exit(f ? 1 : 0); })();
