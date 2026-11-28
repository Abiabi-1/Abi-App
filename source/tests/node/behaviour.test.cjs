// Round 64: the same actions on the old build (embedded pages) and the new one (one whole app) must give the same result.
// Usage: node behaviour.test.cjs <old dist dir> <new dist dir>
const path = require('path');
const fx = require(path.join(__dirname, 'fixture_legacy.json'));
const [, , OLD, NEW] = process.argv;
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
function harness(dist) { process.env.LEGACY_DIST = dist; const p = require.resolve('./_h.cjs'); delete require.cache[p]; return require('./_h.cjs'); }
const T0 = Date.UTC(2026, 10, 28, 7, 30, 0);   // 12:30 in the Maldives (UTC+5): inside the 10:00–14:00 shift of the fixture

async function scenario(dist, kind, vp) {
  const H = harness(dist); const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: vp, init: { fn: o => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); Object.keys(o).forEach(k => localStorage.setItem(k, o[k])); localStorage.setItem('hub_backup_snooze', String(Date.now() + 864e6)); localStorage.setItem('hub_rem_dismiss', '9999-12-31'); }, arg: fx } });
  await ctx.addInitScript(t0 => { const RD = Date, s0 = RD.now(); class D extends RD { constructor(...a) { if (!a.length) super(t0 + (RD.now() - s0)); else super(...a); } static now() { return t0 + (RD.now() - s0); } } window.Date = D; }, T0);
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://legacy.local' }).catch(() => {});
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4000);
  const F = async id => (kind === 'old' ? (await (await p.$('#' + id)).contentFrame()) : p.locator('#' + id));
  const R = {};
  // 1. a Day End task entry through the open hour block
  let day = await F('fDay');
  if (!(await day.locator('.hour-block.open').count())) { await day.locator('.hour-block .hour-head, .hour-block > div').first().click().catch(() => {}); await p.waitForTimeout(400); }
  const sec = day.locator('.hour-block.open .section[data-section="tasks"]').first();
  await sec.locator('[data-f="deal"]').fill('Omega Bistro'); await sec.locator('[data-f="notes"]').fill('Interested, sent the price list');
  await sec.locator('select[data-f="stage"]').selectOption('Interested').catch(() => {});
  await sec.locator('.btn-add').first().click({ force: true }); await p.waitForTimeout(400);
  R.report = (await day.locator('#reportPreview').textContent()).split('\n').filter(l => /Omega/.test(l)).join('|').replace(/\[[^\]]*\]/g, '[time]');
  // 2. a support call entry
  const calls = day.locator('.hour-block.open .section[data-section="calls"]').first();
  await calls.locator('input').first().fill('Zeta Shop'); await calls.locator('input').nth(1).fill('Printer not printing');
  await calls.locator('.btn-add').first().click({ force: true }); await p.waitForTimeout(300);
  R.report2 = (await day.locator('#reportPreview').textContent()).split('\n').filter(l => /Zeta/.test(l)).join('|').replace(/\[[^\]]*\]/g, '[time]');
  // 3. Day End Quick Add (Alt+Q inside the page)
  await sec.locator('[data-f="deal"]').click({ force: true }); await p.keyboard.press('Alt+KeyQ'); await p.waitForTimeout(500);
  R.qaOpen = await day.locator('#qaPanel.open, .qa-panel.open, #qaPanel[open]').count().catch(() => -1);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.evaluate(() => { const f = document.getElementById('fDay'); const d = f.contentDocument; const q = d.getElementById('qaPanel'); if (q) q.classList.remove('open'); const b = document.getElementById('rmBanner'); if (b) b.remove(); });
  // 4. Smart text learns a sentence and suggests it
  const notes = sec.locator('[data-f="notes"]');
  await notes.click({ force: true }); await notes.fill(''); await p.keyboard.type('Customer asked about the loyalty programme today.'); await sec.locator('[data-f="deal"]').click({ force: true }); await p.waitForTimeout(300);
  await notes.click({ force: true }); await notes.fill(''); await p.keyboard.type('Customer asked'); await p.waitForTimeout(500);
  R.smart = await p.evaluate(() => { const all = [...document.querySelectorAll('*')]; const f = document.getElementById('fDay'); const docs = [document, f.contentDocument]; return docs.some(d => { try { return [...d.querySelectorAll('.st-pop .st-it, .st-it, [class*="st-"] li')].some(e => /loyalty/.test(e.textContent) && e.offsetParent !== null); } catch (e) { return false; } }); });
  await p.keyboard.press('Escape');
  // 5. Snippets: ".np " expands in the notes
  await notes.fill(''); await notes.click({ force: true }); await p.keyboard.type('.np '); await p.waitForTimeout(300);
  R.snip = await notes.inputValue();
  await notes.fill('');
  // 6. Won Deals: add a deal
  await p.evaluate(() => window.hubShow('deals')); await p.waitForTimeout(700);
  const deals = await F('fDeals');
  await deals.locator('#deal, [id="deal"], input[placeholder="Deal name"]').first().fill('Kappa Cafe');
  await deals.locator('select').first().selectOption({ index: 1 }).catch(() => {});
  await deals.locator('#addBtn, .btn-add').first().click({ force: true }); await p.waitForTimeout(500);
  R.won = (await deals.locator('body, .vf-body').first().textContent()).indexOf('Kappa Cafe') >= 0;
  // 7. back to Day End: the entry is still there; theme toggle reaches the main page
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(500);
  day = await F('fDay');
  R.still = (await day.locator('#reportPreview').textContent()).indexOf('Omega Bistro') >= 0;
  await day.locator('#themeToggle').click({ force: true }); await p.waitForTimeout(500);
  R.theme = await p.evaluate(() => document.getElementById('fDay').contentDocument.documentElement.getAttribute('data-theme'));
  await day.locator('#themeToggle').click({ force: true }); await p.waitForTimeout(300);
  // 8. moon hold opens Day End Quick Add from another section
  await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(500);
  const moon = p.locator('#hbMoon, .hb-moon, #moonFloat').first();
  if (await moon.count()) { const bb = await moon.boundingBox(); if (bb) { await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(600); } }
  R.moonQa = await p.evaluate(() => { const c = window.current; return c; });
  // 9. colour palette reaches the sections; Day End Quick Add from anywhere; calm mode
  await p.evaluate(() => { try { window.hubPalette.apply('blue'); } catch (e) {} }); await p.waitForTimeout(700);
  R.palDay = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; return getComputedStyle(d.documentElement).getPropertyValue('--accent').trim(); });
  R.palDeals = await p.evaluate(() => { const d = document.getElementById('fDeals').contentDocument; return getComputedStyle(d.documentElement).getPropertyValue('--accent').trim(); });
  await p.evaluate(() => { try { window.hubPalette.apply('crimson'); } catch (e) {} }); await p.waitForTimeout(400);
  await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(400);
  await p.evaluate(() => { try { window.hubOpenDayQA(); } catch (e) {} }); await p.waitForTimeout(800);
  R.qaAnywhere = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const q = d.getElementById('qaPanel'); return !!(q && q.classList.contains('open')) + '/' + window.current; });
  // stored data (the important part)
  const ls = await p.evaluate(() => { const o = {}; ['dayEndReport_v6', 'dealsTracker_v1', 'smartText_v1'].forEach(k => o[k] = localStorage.getItem(k)); return o; });
  const norm = s => String(s || '').replace(/"(at|ts|t|updated|created|last|lastAt|time)":\d{9,}/g, '"$1":0').replace(/"id":"[^"]+"/g, '"id":"x"').replace(/\d{13}/g, '0');
  R.days = norm(ls.dayEndReport_v6).length; R.dayHasOmega = /Omega Bistro/.test(ls.dayEndReport_v6 || ''); R.dealsHasKappa = /Kappa Cafe/.test(ls.dealsTracker_v1 || '') || /Kappa Cafe/.test(ls.dayEndReport_v6 || '');
  R.errs = errs;
  await b.close(); return R;
}
(async () => {
  for (const [vn, vp] of [['PC', { width: 1280, height: 860 }], ['phone', { width: 390, height: 844 }]]) {
    const A = await scenario(OLD, 'old', vp), B = await scenario(NEW, 'new', vp);
    for (const k of Object.keys(A)) if (k !== 'errs') check(vn + ': ' + k + ' is the same as before', JSON.stringify(A[k]) === JSON.stringify(B[k]), 'old=' + JSON.stringify(A[k]) + ' new=' + JSON.stringify(B[k]));
    check(vn + ': the entry was saved', B.dayHasOmega); check(vn + ': the won deal was saved', B.dealsHasKappa);
    check(vn + ': no page errors (new)', !B.errs.length, B.errs.join(' | '));
  }
  console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
