// Round 258: orbit rocket (goal bar -> rocket), Add rocket, shooting stars. Usage: node r258.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [{ id: 't1', deal: 'Old Deal', number: '', notes: 'x', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
async function open(b, vp, goal, touch, extra) {
  const ctx = await H.context(b, Object.assign({ viewport: vp, device: touch ? { hasTouch: true } : undefined, desktopNarrow: vp.width > 820, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', a.goal); if (a.pal) { localStorage.setItem('hub_palette', a.pal); if (a.cu) localStorage.setItem('hub_palette_custom', a.cu); } }, arg: Object.assign({ d: seed(), goal: String(goal) }, extra || {}) } }, {}));
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  if (!touch) await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; setInterval(() => w.scrollTo(0, 0), 40); });   // the hour-block Add scrolls the page down by itself; keep the moon in view like the side Quick Add does
  return { ctx, p };
}
const add = (p, n) => p.evaluate(async n => { const w = document.getElementById('fDay').contentWindow, d = w.document; w.scrollTo(0, 0); const bl = d.querySelector('.hour-block[data-hk="08:00"]') || d.querySelector('.hour-block'); bl.classList.add('open'); const s = bl.querySelector('.section[data-section="tasks"]'); s.querySelector('[data-f="deal"]').value = n; s.querySelector('.btn-add').click(); w.scrollTo(0, 0); return true; }, n);
const S = p => p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, d = w.document, c = d.getElementById('r258Cv'), h = d.getElementById('r258Hide'); let px = 0; if (c && c.style.display === 'block') { const x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < im.length; i += 4 * 37) if (im[i] > 40) px++; } return { act: w.__r258.active(), cv: c ? c.style.display : 'none', pe: c ? getComputedStyle(c).pointerEvents : '', hide: h ? h.textContent.length : 0, px, ss: d.querySelectorAll('.r258ss').length, cnt: d.querySelector('.rk-count').textContent, pend: w.__r126.pending() }; });
(async () => {
  const b = await H.chromium.launch();
  // 1. goal reached (goal 1): bar becomes a rocket, orbits, lands, bar returns
  let { ctx, p } = await open(b, { width: 1280, height: 900 }, 1);
  await add(p, 'Goal A'); await p.waitForTimeout(1000); let s = await S(p);
  check('goal: orbit rocket starts, bar hidden while it is away, overlay ignores touches', s.act >= 1 && s.hide > 10 && s.cv === 'block' && s.pe === 'none', JSON.stringify(s));
  await p.waitForTimeout(2500); s = await S(p); check('goal: something is drawn mid orbit', s.px > 3, JSON.stringify(s));
  await p.waitForTimeout(6500); s = await S(p);
  check('goal: after landing everything is cleaned up, bar back, counter counted', s.act === 0 && s.cv === 'none' && s.hide === 0 && s.cnt === '2' && s.pend === 0, JSON.stringify(s));
  await add(p, 'Goal B'); await p.waitForTimeout(900); s = await S(p); check('goal: every entry after that plays it again', s.act >= 1 && s.hide > 10, JSON.stringify(s));
  await p.waitForTimeout(9000);
  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await ctx.close();
  // 2. goal not reached (goal 9): Add rocket, no bar hiding
  ({ ctx, p } = await open(b, { width: 1280, height: 900 }, 9));
  await add(p, 'Plain'); await p.waitForTimeout(900); s = await S(p);
  check('below goal: Add rocket flies, bar untouched', s.act >= 1 && s.hide === 0 && s.cv === 'block', JSON.stringify(s));
  await p.waitForTimeout(5500); s = await S(p); check('below goal: lands and cleans up', s.act === 0 && s.cv === 'none' && s.cnt === '2', JSON.stringify(s));
  // 3. shooting stars
  await p.evaluate(() => document.getElementById('fDay').contentWindow.__r258.shoot(2)); await p.waitForTimeout(900); s = await S(p); check('shooting stars appear in the Day End sky', s.ss >= 1, JSON.stringify(s));
  let gone = false; for (let i = 0; i < 12 && !gone; i++) { await p.waitForTimeout(700); s = await S(p); gone = s.ss === 0; } check('shooting stars remove themselves', gone, JSON.stringify(s));
  check('below goal: no page errors', p.__e.length === 0, p.__e.join(' | ')); await ctx.close();
  // 4. two colour gradient palette: still runs, no errors
  ({ ctx, p } = await open(b, { width: 1280, height: 900 }, 1, false, { pal: 'custom', cu: JSON.stringify({ c: '#2f6bff', c2: '#ff2a6d' }) }));
  await add(p, 'Grad'); await p.waitForTimeout(2600); s = await S(p); check('gradient palette: orbit runs', s.act >= 1 && s.px > 3, JSON.stringify(s)); await p.waitForTimeout(7500);
  check('gradient palette: no page errors', p.__e.length === 0, p.__e.join(' | ')); await ctx.close();
  // 5. phone: moon not in the desktop sense -> old flight, still lands and counts
  ({ ctx, p } = await open(b, { width: 390, height: 820 }, 1, true));
  await add(p, 'Ph'); await p.waitForTimeout(400); s = await S(p); await p.waitForTimeout(8000); const e = await S(p);
  check('phone: an entry still gets a rocket and the counter counts', e.cnt === '2' && e.pend === 0 && e.act === 0, JSON.stringify([s, e]));
  check('phone: no page errors', p.__e.length === 0, p.__e.join(' | ')); await ctx.close();
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'FAILS 0'); process.exit(fails ? 1 : 0);
})();
