// R183: choose the start time before Start; moving start / pause / finish moves the hour entries. Usage: node r183.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
  let F = null; for (const f of p.frames()) { if (await f.$('#qaForm .input-row')) F = f; }
  const fe = (fn, a) => F.evaluate(fn, a);
  await fe(() => { state.shiftStart = '00:00'; state.shiftEnd = '23:59'; saveState(); renderBlocks(); document.querySelector('[data-type="tickets"]').click(); });
  await p.waitForTimeout(600);
  const set = (n, v) => fe(([n, v]) => { const i = document.querySelector('#qaForm [data-f="' + n + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [n, v]);
  const dlg = (val) => fe((v) => { const i = document.querySelector('.clk-ov input'); i.value = v; document.querySelector('.clk-ov [data-ok]').click(); }, val);
  const hrs = () => fe(() => { const o = []; Object.keys(days).forEach(k => Object.keys(days[k].hours || {}).forEach(hk => (days[k].hours[hk].tickets || []).forEach(e => { if (e && e.tid) o.push(k + ' ' + hk.slice(0, 2) + (e.at ? ' at' : '')); }))); return o.sort(); });
  await set('type', '[Support]'); await set('deal', 'Abi Zed');
  const now = new Date(); const h = now.getHours(); if (h < 4) { console.log('skip: too early in the day for this test'); await b.close(); process.exit(0); }
  const pad = n => String(n).padStart(2, '0'); const dstr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  // pre-start time 2 hours ago
  await fe(() => document.querySelector('#qaForm [data-ttc="pre"]').click()); await p.waitForTimeout(300);
  ck('dialog is date + time', await fe(() => document.querySelector('.clk-ov input').type === 'datetime-local'), 'type');
  await dlg(`${dstr}T${pad(h - 2)}:15:00`); await p.waitForTimeout(300);
  ck('chip shows chosen time', /Start at/.test(await fe(() => document.querySelector('#qaForm .tt-strip').textContent)) && !/now/.test(await fe(() => document.querySelector('#qaForm [data-ttc="pre"] b').textContent)), 'chip');
  await fe(() => document.querySelector('#qaForm [data-tta="start"]').click()); await p.waitForTimeout(500);
  let H1 = await hrs(); ck('entries from start hour to now, first has the exact time', H1.length === 3 && H1[0] === `${dstr} ${pad(h - 2)} at`, H1);
  // move start one hour earlier -> new first hour
  await fe(() => document.querySelector('#qaForm [data-ttc="start"]').click()); await p.waitForTimeout(300);
  await dlg(`${dstr}T${pad(h - 3)}:40:00`); await p.waitForTimeout(400);
  H1 = await hrs(); ck('start moved: 4 hours, exact time on the new first hour only', H1.length === 4 && H1[0] === `${dstr} ${pad(h - 3)} at` && H1.filter(x => /at/.test(x)).length === 1, H1);
  // move start later -> early hours disappear
  await fe(() => document.querySelector('#qaForm [data-ttc="start"]').click()); await p.waitForTimeout(300);
  await dlg(`${dstr}T${pad(h - 1)}:05:00`); await p.waitForTimeout(400);
  H1 = await hrs(); ck('start moved later: only 2 hours left', H1.length === 2 && H1[0] === `${dstr} ${pad(h - 1)} at`, H1);
  // pause at a chosen time
  await fe(() => document.querySelector('#qaForm [data-ttc="pause"]').click()); await p.waitForTimeout(300);
  await dlg(`${dstr}T${pad(h - 1)}:45:00`); await p.waitForTimeout(400);
  H1 = await hrs(); ck('paused at chosen time: single hour', H1.length === 1, H1);
  // future start refused
  await fe(() => document.querySelector('#qaForm [data-tta="finish"]').click()); await p.waitForTimeout(300);
  await set('deal', 'Other One');
  await fe(() => document.querySelector('#qaForm [data-ttc="pre"]').click()); await p.waitForTimeout(300);
  await dlg(`${dstr}T23:59:00`); await p.waitForTimeout(300);
  ck('future time refused (chip stays "now")', /now/.test(await fe(() => document.querySelector('#qaForm [data-ttc="pre"] b').textContent)) || h >= 23, 'chip');
  ck('no page errors', errs.length === 0, errs.join('|'));
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
