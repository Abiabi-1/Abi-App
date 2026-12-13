// R231: custom colour picker. Usage: node r231.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 500))); if (!ok) fails++; };
const rd = (p, v) => p.evaluate(v => getComputedStyle(document.documentElement).getPropertyValue(v).trim(), v);
// live repaints are paced (adaptive throttle), so wait until the value settles
const settle = async (p, v) => { let a = await rd(p, v), n = 0; while (n++ < 40) { await p.waitForTimeout(900); const c = await rd(p, v); if (c === a && n > 3) break; a = c; } return a; };
const t1 = p => settle(p, '--t1-rgb'), t3 = p => settle(p, '--t3-rgb');
async function boot(b, vp) {
  const ctx = await H.context(b, { viewport: vp, supabase: H.fakeSupabase() }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5000);
  return { ctx, p, errs };
}
const setHex = async (p, h) => { await p.fill('#r231Pick .r231-hex', h); await p.waitForTimeout(120); };
(async () => {
  const b = await H.chromium.launch();
  // ---------- PC ----------
  let { ctx, p, errs } = await boot(b, { width: 1280, height: 760 });
  check('list() still has the 8 palettes, listAll has Custom', await p.evaluate(() => hubPalette.list().length === 8 && hubPalette.listAll().length === 9));
  await p.click('#hbPal'); await p.waitForTimeout(300);
  check('PC pop-up has Custom tile', await p.locator('#hbPalPop [data-cpick]').count() === 1);
  await p.click('#hbPalPop [data-cpick]'); await p.waitForTimeout(400);
  check('picker opens from PC pop-up', await p.locator('#r231Pick .r231-card').count() === 1);
  await setHex(p, 'ff8800'); await p.waitForTimeout(200);
  check('hex ff8800 sets --t1-rgb 255,136,0', (await t1(p)) === '255,136,0', await t1(p));
  check('data-pal=custom on page and both frames', await p.evaluate(() => document.documentElement.dataset.pal === 'custom' && ['fDay', 'fDeals'].every(i => document.getElementById(i).contentDocument.documentElement.dataset.pal === 'custom')));
  await p.click('#r231Pick [data-r231t="c2"]'); await setHex(p, '00ffcc'); await p.waitForTimeout(200);
  check('gradient (R232): second colour no longer sets --t3-rgb alone', (await t3(p)) !== '0,255,204', await t3(p));
  // drag on the colour field and the hue bar
  const sv = await p.locator('#r231Pick .r231-sv').boundingBox(), hb = await p.locator('#r231Pick .r231-hue').boundingBox();
  await p.click('#r231Pick [data-r231t="c"]');
  const before = await t1(p);
  await p.mouse.move(hb.x + 5, hb.y + 10); await p.mouse.down(); for (let i = 0; i < 20; i++) await p.mouse.move(hb.x + 5 + i * (hb.width - 10) / 20, hb.y + 10); await p.mouse.up(); await p.waitForTimeout(200);
  const afterHue = await t1(p); check('dragging the hue bar changes the colour', afterHue !== before, before + ' -> ' + afterHue);
  await p.mouse.move(sv.x + 5, sv.y + 5); await p.mouse.down(); await p.mouse.move(sv.x + sv.width - 5, sv.y + sv.height - 5, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(200);
  const dark = await t1(p); check('dragging to the dark corner keeps a visible colour (lifted, not black)', dark.split(',').map(Number).reduce((a, c) => a + c, 0) > 150, dark);
  await setHex(p, '000000'); await p.waitForTimeout(900);
  const blk = (await t1(p)).split(',').map(Number); check('black pick is lifted to a visible grey', Math.min(...blk) >= 60, blk.join());
  await setHex(p, 'ffffff'); await p.waitForFunction(() => /101010/.test(getComputedStyle(document.documentElement).getPropertyValue('--on-t')), null, { timeout: 4000 }).catch(() => {});
  const onT = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--on-t').trim()); check('white pick: readable dark text on it (--on-t)', /101010/.test(onT), onT);
  await setHex(p, '12ab34'); await p.waitForTimeout(100);
  await p.click('#r231Pick [data-r231="x"]'); await p.waitForTimeout(1500);
  check('picker closes with Done', await p.locator('#r231Pick').count() === 0);
  const sv0 = await p.evaluate(() => ({ pal: localStorage.getItem('hub_palette'), cu: localStorage.getItem('hub_palette_custom'), moon: !!window.__moonURL }));
  check('saved: hub_palette=custom, spec stored with last colours', sv0.pal === 'custom' && /12ab34/i.test(sv0.cu) && /rec/.test(sv0.cu), JSON.stringify(sv0));
  const keep = await t1(p);
  await p.reload(); await p.waitForTimeout(8000);
  check('restored after reload', (await t1(p)) === keep, keep + ' vs ' + (await t1(p)));
  // Settings > Look tile
  await p.evaluate(() => window.hubSettings.open()); await p.waitForFunction(() => document.getElementById('r117Look'), null, { timeout: 12000 }).catch(() => {}); await p.waitForTimeout(500);
  check('Settings > Look has the Custom tile and it opens the picker', await p.locator('#r117Look [data-id="custom"]').count() === 1 && (await p.evaluate(() => { document.querySelector('#r117Look [data-id="custom"]').click(); return !!document.getElementById('r231Pick'); })));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  // reset
  await p.evaluate(() => hubPalette.openPicker()); await p.waitForTimeout(300); await p.click('#r231Pick [data-r231="reset"]'); await p.waitForTimeout(1500);
  check('Reset returns to Blood red (no data-pal)', await p.evaluate(() => !document.documentElement.dataset.pal && localStorage.getItem('hub_palette') === 'red'));
  check('PC: no page errors', !errs.length, errs.join(' | ')); await ctx.close();
  // ---------- phone ----------
  ({ ctx, p, errs } = await boot(b, { width: 390, height: 844 }));
  await p.evaluate(() => hubNav.open()); await p.waitForTimeout(500);
  await p.click('.nv-palbtn'); await p.waitForTimeout(400);
  check('phone pop-up has Custom tile', await p.locator('#nvPalPop [data-nvp="custom"]').count() === 1);
  await p.click('#nvPalPop [data-nvp="custom"]'); await p.waitForTimeout(400);
  const bb = await p.locator('#r231Pick .r231-card').boundingBox();
  check('phone: picker is a sheet inside the screen, no overflow', bb && bb.x >= -1 && bb.x + bb.width <= 391 && bb.y >= 0 && bb.y + bb.height <= 845, JSON.stringify(bb));
  await setHex(p, '7a3cff'); await p.waitForTimeout(200); check('phone: colour applied', (await t1(p)) === '122,60,255', await t1(p));
  await p.keyboard.press('Escape'); await p.waitForTimeout(500); check('phone: Esc closes', await p.locator('#r231Pick').count() === 0);
  check('phone: no page errors', !errs.length, errs.join(' | ')); await ctx.close();
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
