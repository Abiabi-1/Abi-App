// Round 346: PC only - in a PC window of 820 px or less the Day End Quick Add keeps the normal side size (350 px), it does not stretch. Phones unchanged. Usage: node r346.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase(); const errs = [];
  async function page(w, opts) {
    const ctx = await H.context(b, Object.assign({ supabase: sb, viewport: { width: w, height: 800 } }, opts || {}));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e))); await p.setViewportSize({ width: w, height: 800 });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
    try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
    await p.waitForTimeout(1500); return { ctx, p };
  }
  const G = p => p.evaluate(() => { const f = document.getElementById('fDay'), d = f.contentDocument, pn = d.getElementById('qaPanel'), r = pn.getBoundingClientRect(), fr = f.getBoundingClientRect(), sb = d.querySelector('#qaPanel .qa-submit'), tb = d.getElementById('qaTab'); return { open: pn.classList.contains('open'), pw: Math.round(r.width), pr: Math.round(r.right), ph: Math.round(r.height), vw: innerWidth, tab: tb ? tb.offsetWidth : -1, pad: Math.round(parseFloat(getComputedStyle(d.body).paddingRight) || 0), btn: sb ? Math.round(sb.getBoundingClientRect().height) : 0, hub: document.documentElement.classList.contains('r346pc'), fr: d.documentElement.classList.contains('r346pc'), sheet: f.classList.contains('qa-sheet'), fx: Math.round(fr.left), fw: Math.round(fr.width), fh: Math.round(fr.height), dock: document.body.classList.contains('r99-dock'), frR: Math.round(innerWidth - document.getElementById('frames').getBoundingClientRect().right) }; });
  // wide reference
  let { ctx, p } = await page(1366);
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1200);
  await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaTab').click()); await p.waitForTimeout(1500);
  const wide = await G(p);
  check('1366 px (reference): side panel 350 px, no r346pc', wide.open && wide.pw === 350 && !wide.hub && !wide.fr, JSON.stringify(wide));
  await ctx.close();
  // PC narrow
  for (const w of [780, 600]) {
    ({ ctx, p } = await page(w, { desktopNarrow: true }));
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1200);
    let g = await G(p);
    check(w + ' px PC: marked as PC narrow (hub + page)', g.hub && g.fr, JSON.stringify(g));
    check(w + ' px PC: Quick Add pull tab is shown', g.tab > 20, JSON.stringify(g));
    await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaTab').click()); await p.waitForTimeout(1500);
    g = await G(p);
    check(w + ' px PC: Quick Add is the same size as in a big window (350 px), at the right edge, full height', g.open && g.pw === wide.pw && Math.abs(g.pr - g.vw) <= 1 && g.ph >= 600, JSON.stringify(g));
    check(w + ' px PC: page squeezes so nothing is covered', g.pad >= g.pw, JSON.stringify(g));
    check(w + ' px PC: Add button has the big-window height', g.btn === wide.btn, JSON.stringify([g.btn, wide.btn]));
    await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaClose').click()); await p.waitForTimeout(1200);
    g = await G(p);
    check(w + ' px PC: closing hides the panel again', !g.open && g.pad < 40, JSON.stringify(g));
    // sheet over another section
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1200);
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(2200);
    g = await G(p);
    check(w + ' px PC: Quick Add sheet over Deals is a 350 px column at the right', g.sheet && g.fw === 350 && g.fx === g.vw - 350 && g.tab === 0, JSON.stringify(g));
    check(w + ' px PC: the page beside the sheet shrinks (not covered)', g.dock && g.frR >= 340, JSON.stringify(g));
    await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaClose').click()); await p.waitForTimeout(1500);
    g = await G(p);
    check(w + ' px PC: sheet closed, page full width again', !g.sheet && !g.dock && g.frR < 20, JSON.stringify(g));
    if (w === 780) {
      await p.setViewportSize({ width: 1366, height: 800 }); await p.waitForTimeout(1600);
      g = await G(p); check('Window made wide: PC-narrow mark removed', !g.hub && !g.fr, JSON.stringify(g));
    }
    await ctx.close();
  }
  // phone unchanged (narrow window acting as a phone)
  ({ ctx, p } = await page(390));
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1200);
  let g = await G(p);
  check('Phone (390 px): not marked as PC narrow', !g.hub && !g.fr, JSON.stringify(g));
  await ctx.close();
  // narrow window forced to phone mode: same
  ({ ctx, p } = await page(780, { desktopNarrow: true }));
  await p.evaluate(() => { localStorage.setItem('hub_phone_force', '1'); }); await p.waitForTimeout(1500);
  g = await G(p);
  check('780 px with phone mode forced: not marked as PC narrow', !g.hub, JSON.stringify(g));
  await ctx.close();
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
