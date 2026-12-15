// Round 261: goal reached while the moon is scrolled away -> page scrolls up to the moon and the show plays. Usage: node r261.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [{ id: 't1', deal: 'Old Deal', number: '', notes: 'x', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
async function open(b, goal) {
  const ctx = await H.context(b, { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', a.goal); }, arg: { d: seed(), goal: String(goal) } } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  return { ctx, p };
}
const down = p => p.evaluate(async () => { const w = document.getElementById('fDay').contentWindow; w.scrollTo(0, 99999); await new Promise(r => setTimeout(r, 400)); const r = w.document.getElementById('countdownWrap').getBoundingClientRect(); return { y: w.scrollY, top: Math.round(r.top), h: w.innerHeight, bot: Math.round(r.bottom) }; });
const addNoScroll = (p, n) => p.evaluate(a => { const w = document.getElementById('fDay').contentWindow, d = w.document, bl = d.querySelector('.hour-block[data-hk="08:00"]'); bl.classList.add('open'); const s = bl.querySelector('.section[data-section="tasks"]'); s.querySelector('[data-f="deal"]').value = a; s.querySelector('.btn-add').click(); return true; }, n);
const V = p => p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, r = w.document.getElementById('countdownWrap').getBoundingClientRect(), c = w.document.getElementById('r258Cv'); return { top: Math.round(r.top), bot: Math.round(r.bottom), h: w.innerHeight, y: w.scrollY, act: w.__r258.active(), cv: c ? c.style.display : 'none', log: w.__r258.log.length }; });
(async () => {
  const b = await H.chromium.launch(); let ctx, p, d, v;
  ({ ctx, p } = await open(b, 2)); d = await down(p);
  check('test setup: the moon is scrolled out of view', d.y > 150 && d.bot < 0, JSON.stringify(d));
  await addNoScroll(p, 'Goal hit'); await p.waitForTimeout(2600); v = await V(p);
  check('goal reached: page scrolled up so the whole moon is visible', v.top >= 0 && v.bot <= v.h, JSON.stringify(v));
  check('goal reached: the show plays (rocket in the air, canvas on)', v.act >= 1 && v.cv === 'block' && v.log >= 1, JSON.stringify(v));
  await p.waitForTimeout(11000); v = await V(p); check('show ends and cleans up', v.act === 0 && v.cv === 'none', JSON.stringify(v));
  check('no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  // below goal: unchanged, the page is not moved by us
  ({ ctx, p } = await open(b, 9)); d = await down(p); const y0 = d.y; await addNoScroll(p, 'Plain'); await p.waitForTimeout(1500); v = await V(p);
  check('below goal: we do not scroll to the moon (it stays out of view, no goal show)', v.bot < 0 && v.log === 0, JSON.stringify({ y0, v }));
  check('below goal: no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'FAILS 0'); process.exit(fails ? 1 : 0);
})();
