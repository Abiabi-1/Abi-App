// Round 259: goal rocket tiers, light trail, shockwave, bar slot. Usage: node r259.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [{ id: 't1', deal: 'Old Deal', number: '', notes: 'x', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
async function open(b, vp, goal, extra, cfg) {
  const ctx = await H.context(b, { viewport: vp, desktopNarrow: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', a.goal); if (a.cfg) localStorage.setItem('hub_r126_cfg', a.cfg); if (a.pal) { localStorage.setItem('hub_palette', a.pal); if (a.cu) localStorage.setItem('hub_palette_custom', a.cu); } }, arg: Object.assign({ d: seed(), goal: String(goal), cfg: cfg || '' }, extra || {}) } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; setInterval(() => w.scrollTo(0, 0), 40); });
  return { ctx, p };
}
const add = (p, n, hk) => p.evaluate(async a => { const w = document.getElementById('fDay').contentWindow, d = w.document; w.scrollTo(0, 0); const bl = d.querySelector('.hour-block[data-hk="' + a.hk + '"]'); bl.classList.add('open'); const s = bl.querySelector('.section[data-section="tasks"]'); s.querySelector('[data-f="deal"]').value = a.n; s.querySelector('.btn-add').click(); w.scrollTo(0, 0); return true; }, { n, hk: hk || '08:00' });
const S = p => p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, d = w.document, c = d.getElementById('r258Cv'), h = d.getElementById('r258Hide'); let px = 0; if (c && c.style.display === 'block') { const x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < im.length; i += 4 * 37) if (im[i] > 40) px++; } return { act: w.__r258.active(), cv: c ? c.style.display : 'none', hide: h ? h.textContent.length : 0, px, log: JSON.parse(JSON.stringify(w.__r258.log)) }; });
(async () => {
  const b = await H.chromium.launch();
  let { ctx, p } = await open(b, { width: 1280, height: 900 }, 2);
  // 1. the rules (pure)
  const R = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, t = w.__r258.tierOf, o = []; for (let n = 3; n <= 14; n++) o.push(t(n, 3, 1).shock ? n : 0); return { shock: o.filter(Boolean), t: [0, 1, 2, 3, 4, 5, 9].map(g => w.__r258.tierOf(3, 3, g).T), hit: w.__r258.tierOf(3, 3, 1).hit, over: w.__r258.tierOf(6, 3, 1).over }; });
  check('shockwave on the goal hit and on every 5th entry after it (goal 3: counts 3, 8, 13)', JSON.stringify(R.shock) === '[3,8,13]', JSON.stringify(R));
  check('tier = goal hours today, limited to 1..5', JSON.stringify(R.t) === '[1,1,2,3,4,5,5]' && R.hit && R.over === 3, JSON.stringify(R));
  // 2. goal hit in hour 08:00 (seed holds 1 entry, goal 2): tier 1, 3 laps, trail drawn, bar slot, bar comes back at touch-down
  await add(p, 'Hit A'); await p.waitForTimeout(1200); let s = await S(p), L = s.log[s.log.length - 1] || {};
  check('goal hit: tier 1, 3 laps, shockwave planned', L.hit && L.T === 1 && L.laps === 3 && L.shock === true && L.over === 0, JSON.stringify(s.log));
  check('goal hit: bar hidden while its rocket is away', s.hide > 10 && s.act >= 1, JSON.stringify(s));
  await p.waitForTimeout(3500); s = await S(p); check('trail ring + rocket drawn mid orbit', s.px > 8, JSON.stringify(s));
  // second hour reaches the goal while the first is still flying: tier 2
  await add(p, 'H2 one', '09:00'); await add(p, 'H2 two', '09:00'); await p.waitForTimeout(800); s = await S(p); L = s.log[s.log.length - 1] || {};
  check('second goal hour: tier 2 and the same 3-lap hit', L.hit && L.T === 2 && L.gh === 2 && L.laps === 3, JSON.stringify(s.log));
  let backAt = null, i = 0; for (; i < 70 && backAt === null; i++) { await p.waitForTimeout(150); const q = await S(p); if (q.hide === 0 && q.act >= 1) backAt = q; if (q.act === 0) break; }
  check('bar comes back at touch-down (rocket still on the moon)', !!backAt, JSON.stringify(s));
  await p.waitForTimeout(6000); s = await S(p); const waves = s.log.filter(x => x.wave);
  check('shockwaves fired: 1 ring (tier 1) + 2 rings (tier 2); stars read for the wave', waves.length >= 2 && waves.some(x => x.T === 1 && x.wave === 1) && waves.some(x => x.T === 2 && x.wave === 2) && waves.every(x => x.stars > 20), JSON.stringify(waves));
  // after the trail fade everything is gone
  let gone = false; for (let k = 0; k < 40 && !gone; k++) { await p.waitForTimeout(400); s = await S(p); gone = s.act === 0 && s.cv === 'none' && s.hide === 0; } check('everything cleaned up after the trail fades', gone, JSON.stringify(s));
  // 3. entry after the goal: 2 laps, no shockwave
  await add(p, 'After A'); await p.waitForTimeout(700); s = await S(p); L = s.log.filter(x => !x.wave).pop() || {};
  check('entry after the goal: 2 laps, no shockwave (over 1)', L.over === 1 && !L.hit && L.shock === false && L.laps === 2 && L.T === 2, JSON.stringify(L));
  await p.waitForTimeout(9500);
  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | ')); await ctx.close();
  // 4. gradient palette + sound switched off: runs, no errors
  ({ ctx, p } = await open(b, { width: 1280, height: 900 }, 2, { pal: 'custom', cu: JSON.stringify({ c: '#2f6bff', c2: '#ff2a6d' }) }, JSON.stringify({ sound: false })));
  await add(p, 'Grad'); await p.waitForTimeout(3500); s = await S(p); check('gradient palette: orbit + trail drawn', s.act >= 1 && s.px > 8, JSON.stringify(s)); await p.waitForTimeout(9500);
  check('gradient palette: no page errors', p.__e.length === 0, p.__e.join(' | ')); await ctx.close();
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'FAILS 0'); process.exit(fails ? 1 : 0);
})();
