// R215: Day End desktop - Needs you strip, hour chart, customize layout. Dummy names only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1400, height: 900 }, supabase: H.fakeSupabase() }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(6000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
  const f = p.frames().find(x => x.name() === 'fDay'); await f.waitForSelector('#blocks .hour-block', { timeout: 15000 });
  const LK = 'https://app.hubspot.com/contacts/1/record/0-3/';
  await f.evaluate((LK) => {
    const hk = [...document.querySelectorAll('#blocks .hour-block[data-hk]')].map(x => x.dataset.hk);
    const full = o => Object.assign({ tasks: [], calls: [], whatsapp: [], tickets: [], other: [] }, o);
    state.hours[hk[0]] = full({ tasks: [{ number: '', deal: 'Alpha Shop', notes: 'n', stage: 'Interested' }, { number: LK + '111111111', deal: 'Beta Cafe', notes: 'n', stage: '' }, { number: LK + '222222222', deal: 'Gamma Mart', notes: 'n', stage: 'Lead' }], calls: ['plain call'] });
    state.hours[hk[1]] = full({ tickets: ['one ticket'], whatsapp: ['w'] });
    saveState(); renderBlocks(); window.__r215.tick();
  }, LK);
  await f.waitForTimeout(500);
  const needs = await f.evaluate(() => [...document.querySelectorAll('#r215Needs .r215-row')].map(x => x.textContent));
  check('needs: no link line', needs.some(t => /1 deal has no HubSpot link/.test(t)), JSON.stringify(needs));
  check('needs: no stage line', needs.some(t => /1 deal has no stage/.test(t)), JSON.stringify(needs));
  const bars = await f.evaluate(() => [...document.querySelectorAll('#r215Chart .r215-bar')].map(x => x.title));
  check('chart has bars with counts', bars.length >= 2 && /- 4$/.test(bars[0]) && /- 2$/.test(bars[1]), JSON.stringify(bars.slice(0, 3)));
  await f.evaluate(() => { document.querySelectorAll('#blocks .hour-block.open').forEach(b => b.classList.remove('open')); });
  await f.click('#r215Chart .r215-bar:nth-child(2)'); await f.waitForTimeout(400);
  check('bar click opens that hour', await f.evaluate(() => document.querySelectorAll('#blocks .hour-block')[1].classList.contains('open')));
  await f.click('#r215Chart .r215-seg button[data-m="tk"]'); await f.waitForTimeout(300);
  const tb = await f.evaluate(() => [...document.querySelectorAll('#r215Chart .r215-bar')].map(x => x.title));
  check('Tickets switch counts ticket entries only', /- 0$/.test(tb[0]) && /- 1$/.test(tb[1]), JSON.stringify(tb.slice(0, 2)));
  // layout
  const same = await f.evaluate(() => !document.querySelector('.wrap').classList.contains('r215-lay'));
  check('page unchanged before Layout is used', same);
  await f.click('#r215LayBtn'); await f.waitForSelector('#r215Menu .r215-mi');
  await f.click('#r215Menu .r215-mi[data-k="stats"] button[data-a="eye"]'); await f.waitForTimeout(200);
  check('hide Deal Stage Breakdown', await f.evaluate(() => getComputedStyle(document.getElementById('statsCard')).display === 'none'));
  await f.click('#r215Menu .r215-mi[data-k="hours"] button[data-a="up"]'); await f.waitForTimeout(200);
  const ord = await f.evaluate(() => ['#blocks', '#r215Chart'].map(s => +document.querySelector(s).style.order));
  check('move Hours above Hour chart', ord[0] < ord[1], JSON.stringify(ord));
  await f.click('#r215Menu button[data-a="reset"]'); await f.waitForTimeout(200);
  check('Reset restores the page', await f.evaluate(() => !document.querySelector('.wrap').classList.contains('r215-lay') && getComputedStyle(document.getElementById('statsCard')).display !== 'none'));
  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
