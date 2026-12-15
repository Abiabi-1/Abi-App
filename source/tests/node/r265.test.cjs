// R265: ticket hour = purple pulsing bar at the goal line
if (process.argv[2]) process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
(async () => {
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!ok) fails++; };
  const k = new Date(), pad = n => String(n).padStart(2, '0'), key = k.getFullYear() + '-' + pad(k.getMonth() + 1) + '-' + pad(k.getDate());
  const hours = {}; for (let h = 8; h <= 10; h++) hours[pad(h) + ':00'] = { tasks: h === 9 ? [{ id: 't', deal: 'Dummy', number: '', notes: 'x', stage: 'Lead' }] : [], calls: [], whatsapp: [], tickets: h === 8 ? [{ deal: 'Dummy ticket', number: '', notes: 'x' }] : [], other: [] };
  const seed = JSON.stringify({ v: 6, days: { [key]: { date: key, shiftStart: '00:00', shiftEnd: '23:59', hours } } });
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1280, height: 900 }, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  const r = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, d = w.document; w.localStorage.setItem('hub_r215_goal', '2'); w.localStorage.setItem('hub_r215_mode', 'all'); return new Promise(res => setTimeout(() => { const bars = [...d.querySelectorAll('#r215Chart .r215-bar')]; const o = {}; bars.forEach(b => { const hk = b.getAttribute('data-hk'); const t = b.querySelector('.r215-tg'); o[hk] = t ? { h: t.style.height, an: getComputedStyle(t).animationName, gl: (b.querySelector('.r215-gl') || {}).style && b.querySelector('.r215-gl').style.bottom, hit: b.classList.contains('hit') } : null; }); res(o); }, 2500)); });
  const t8 = r['08:00'], t9 = r['09:00'];
  check('ticket hour has the purple bar, pulsing', !!t8 && /r265Tg/.test(t8.an), JSON.stringify(t8));
  check('bar height = goal line level', !!t8 && t8.h === t8.gl, JSON.stringify(t8));
  check('ticket hour counts as met', !!t8 && t8.hit);
  check('hour without ticket has no purple bar', t9 === null, JSON.stringify(r));
  check('no page errors', !errs.length, errs.join('|'));
  if (process.env.SHOT) await p.frameLocator('#fDay').locator('#r215Chart').screenshot({ path: process.env.SHOT }).catch(() => {}); await b.close(); console.log('FAILS ' + fails);
})();
