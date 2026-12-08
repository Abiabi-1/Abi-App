// R147: data beyond the 5 MB localStorage limit goes to IndexedDB. Usage: node r135.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const E0 = () => ({ tasks: [], calls: [], whatsapp: [], tickets: [], other: [] });
const seed = () => { const k = ymd(new Date()); const h = { '09:00': E0() }; h['09:00'].tasks = [{ id: 't1', deal: 'Big Co', notes: 'x'.repeat(12e6), stage: 'Lead' }]; return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '09:00', shiftEnd: '21:00', hours: h } } }); };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 1200, height: 900 } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  check('normal boot: nothing spilled, app up', await p.evaluate(() => window.__hubKV && window.__hubKV.spilled().length === 0 && !!document.getElementById('fDay').contentDocument.getElementById('blocks')));
  const big = await p.evaluate(() => { const v = 'a'.repeat(12e6); let threw = false; try { localStorage.setItem('big_probe', v); } catch (e) { threw = true; } return { threw, same: localStorage.getItem('big_probe') === v, spilled: window.__hubKV.spilled(), list: localStorage.getItem('hub_idb_spill'), len: localStorage.length }; });
  check('a 12 MB value does not throw and reads back', !big.threw && big.same && big.spilled.includes('big_probe') && big.list === null, JSON.stringify(big).slice(0, 200));
  await p.waitForTimeout(1500);
  const fromFrame = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; const v = 'b'.repeat(12e6); let threw = false; try { w.localStorage.setItem('big_frame', v); } catch (e) { threw = true; } return { threw, same: w.localStorage.getItem('big_frame') === v, hub: localStorage.getItem('big_frame') === v }; });
  check('same from the Day End page, and the hub sees it', !fromFrame.threw && fromFrame.same && fromFrame.hub, JSON.stringify(fromFrame));
  await p.waitForTimeout(1500);
  await p.reload(); await p.waitForTimeout(4500);
  const after = await p.evaluate(() => ({ a: (localStorage.getItem('big_probe') || '').length, b: (localStorage.getItem('big_frame') || '').length, fb: (document.getElementById('fDay').contentWindow.localStorage.getItem('big_frame') || '').length, up: !!document.getElementById('fDay').contentDocument.getElementById('blocks'), sp: window.__hubKV.spilled().length }));
  check('after reload the spilled keys are back (hub + page) and the app starts', after.a === 12e6 && after.b === 12e6 && after.fb === 12e6 && after.up && after.sp === 2, JSON.stringify(after));
  await p.evaluate(() => { localStorage.removeItem('big_probe'); localStorage.removeItem('big_frame'); }); await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(4000);
  const gone = await p.evaluate(() => ({ a: localStorage.getItem('big_probe'), sp: window.__hubKV.spilled().length, hasStub: localStorage.getItem('big_frame') }));
  check('remove really removes it (also after reload)', gone.a === null && gone.sp === 0 && gone.hasStub === null, JSON.stringify(gone));
  // the real data key itself too big
  await p.evaluate(d => { localStorage.setItem('dayEndReport_v6', d); }, seed()); await p.waitForTimeout(1500);
  check('the day data itself can be bigger than 5 MB', await p.evaluate(() => window.__hubKV.spilled().includes('dayEndReport_v6')));
  await p.reload(); await p.waitForTimeout(5000);
  const day = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; let n = -1; try { n = w.eval('Object.keys(state.hours).length'); } catch (e) {} const v = localStorage.getItem('dayEndReport_v6') || ''; return { n, len: v.length, ok: /Big Co/.test(v.slice(0, 400)) }; });
  check('after reload the big day data is loaded and the page shows it', day.len > 12e6 && day.ok && day.n >= 1, JSON.stringify(day));
  // the phone layout must still start normally while something is spilled (start-up waits for the data)
  const ctx2 = await H.context(b, { viewport: { width: 390, height: 780 }, device: { hasTouch: true } }); const p2 = await ctx2.newPage(); p2.__e = []; p2.on('pageerror', e => p2.__e.push(String(e).slice(0, 200)));
  await p2.goto('http://legacy.local/index.html'); await p2.waitForTimeout(3500); const sk2 = p2.getByText('Use this device only for now'); if (await sk2.count()) { await sk2.first().click().catch(() => {}); await p2.waitForTimeout(2200); }
  await p2.evaluate(() => { localStorage.setItem('big_probe', 'a'.repeat(12e6)); }); await p2.waitForTimeout(1500); await p2.reload(); await p2.waitForTimeout(4500);
  await p2.evaluate(() => window.hubShow('dealboard')); await p2.waitForTimeout(3500);
  const ph = await p2.evaluate(() => ({ spilled: window.__hubKV.spilled().length, board: (document.querySelector('#dealsView .cm-board') || {}).className, off: document.querySelectorAll('.r128-off').length, dot: !!document.getElementById('r128NoticeDot') }));
  check('phone layout starts while something is spilled', ph.spilled === 1 && /r128-board/.test(ph.board || '') && ph.off === 4 && p2.__e.length === 0, JSON.stringify(ph) + p2.__e.join('|'));
  check('no page errors', p.__e.length === 0, p.__e.join(' | '));
  await b.close(); process.exit(fails ? 1 : 0);
})();
