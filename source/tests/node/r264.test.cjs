// R264: Tickets mode goal minimum 1; 15+ min ticket time counts as 1
if (process.argv[2]) process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
(async () => {
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!ok) fails++; };
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => {
    const w = document.getElementById('fDay').contentWindow, ls = w.localStorage; ls.setItem('hub_r215_goal', '0'); ls.setItem('hub_r215_mode', 'tk'); await new Promise(r => setTimeout(r, 2500));
    const d = w.document, goalTxt = (d.querySelector('#r215Chart .r215-gb b') || {}).textContent;
    const m = w.__r181 && w.__r181.mins; const t0 = new Date(); const k = t0.getFullYear() + '-' + String(t0.getMonth() + 1).padStart(2, '0') + '-' + String(t0.getDate()).padStart(2, '0');
    return { goalTxt, hasMins: typeof m === 'function', zero: m ? m(k, '03:00') : -1 };
  });
  check('Tickets mode: goal never below 1 (saved 0 shows 1)', r.goalTxt === '1', JSON.stringify(r));
  check('mins() exists and is 0 with no ticket time', r.hasMins && r.zero === 0);
  const r2 = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; w.localStorage.setItem('hub_r215_mode', 'all'); return new Promise(res => setTimeout(() => res((w.document.querySelector('#r215Chart .r215-gb b') || {}).textContent), 2500)); });
  check('All mode: goal 0 still shows off', r2 === 'off', r2);
  check('no page errors', !errs.length, errs.join('|'));
  await b.close(); console.log('FAILS ' + fails);
})();
