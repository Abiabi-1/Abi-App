// Round 128: Day End hour slots stay closed until their hour. Usage: node r128.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: {} } } }); };
async function open(b, vp, touch, at) {
  const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
  if (at) { const d = new Date(); d.setHours(at[0], at[1], at[2], 0); await p.clock.install({ time: d }); }
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  return { ctx, p };
}
const S = p => p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const bs = [...d.querySelectorAll('.hour-block')]; return { n: bs.length, open: bs.filter(b => b.classList.contains('open')).map(b => b.dataset.hk), now: (bs.filter(b => b.classList.contains('is-now'))[0] || {}).dataset && bs.filter(b => b.classList.contains('is-now'))[0].dataset.hk }; });
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    let { ctx, p } = await open(b, vp, touch);
    let s = await S(p); check(name + ': only the current hour is open on start', s.open.length === 1 && s.open[0] === s.now, JSON.stringify(s));
    // open a future slot by hand, reload: it stays open
    const fut = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, f = [...d.querySelectorAll('.hour-block.is-future')][2] || [...d.querySelectorAll('.hour-block:not(.is-now)')][0]; f.querySelector('.hour-head').click(); return f.dataset.hk; });
    await p.waitForTimeout(300); s = await S(p); check(name + ': tapping a slot opens it', s.open.indexOf(fut) >= 0, JSON.stringify(s));
    await p.reload(); await p.waitForTimeout(2500); await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500); s = await S(p);
    check(name + ': a slot you opened stays open after a reload', s.open.indexOf(fut) >= 0 && s.open.indexOf(s.now) >= 0 && s.open.length === 2, JSON.stringify(s));
    // close the current hour by hand: a redraw keeps it closed
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelector('.hour-block.is-now .hour-head').click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('fDay').contentWindow.eval('renderBlocks()')); await p.waitForTimeout(400); s = await S(p);
    check(name + ': the current hour you closed stays closed after a redraw', s.open.indexOf(s.now) < 0 && s.open.indexOf(fut) >= 0, JSON.stringify(s));
    // hold an hour in Quick Add opens it
    const target = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const q = d.getElementById('qaTab'); q && q.click(); const hs = [...d.querySelectorAll('#qaHours [data-hk]')]; return hs.length ? hs[hs.length - 1].dataset.hk : null; });
    await p.waitForTimeout(500);
    if (target) {
      const closed0 = await p.evaluate(hk => !document.getElementById('fDay').contentDocument.querySelector('.hour-block[data-hk="' + hk + '"]').classList.contains('open'), target);
      await p.evaluate(hk => { const d = document.getElementById('fDay').contentDocument, el = d.querySelector('#qaHours [data-hk="' + hk + '"]'); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 10, clientY: 10, pointerType: 'touch', button: 0 })); }, target);
      await p.waitForTimeout(800); s = await S(p);
      check(name + ': holding an hour in Quick Add opens that slot (was closed: ' + closed0 + ')', s.open.indexOf(target) >= 0, JSON.stringify(s) + ' ' + target);
    } else check(name + ': Quick Add hours exist', false);
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  // the hour changes: the new hour opens, the one that passed closes again
  const o = await open(b, { width: 390, height: 820 }, true, [10, 59, 30]);
  let s = await S(o.p); check('phone clock 10:59: hour 10 is open', s.now === '10:00' && s.open.length === 1 && s.open[0] === '10:00', JSON.stringify(s));
  await o.p.clock.fastForward(60000); await o.p.waitForTimeout(1800); s = await S(o.p);
  check('phone clock 11:00: hour 11 opened by itself, hour 10 closed again', s.now === '11:00' && s.open.indexOf('11:00') >= 0 && s.open.indexOf('10:00') < 0, JSON.stringify(s));
  await o.ctx.close();
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
