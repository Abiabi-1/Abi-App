// R251: hour chart - stacked section colours, hover card, usual tick, shift dimming, goal line, week heat map.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1400, height: 900 }, supabase: H.fakeSupabase() }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(6000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
  const f = p.frames().find(x => x.name() === 'fDay'); await f.waitForSelector('#blocks .hour-block', { timeout: 15000 });
  await f.evaluate(() => {
    const hk = [...document.querySelectorAll('#blocks .hour-block[data-hk]')].map(x => x.dataset.hk);
    const full = o => Object.assign({ tasks: [], calls: [], whatsapp: [], tickets: [], other: [] }, o);
    state.hours[hk[0]] = full({ tasks: ['a', 'b'], calls: ['c'] });
    state.hours[hk[1]] = full({ tickets: ['t'], whatsapp: ['w'] });
    // two earlier same-weekday days for the usual tick
    const d = new Date(); for (const back of [7, 14]) { const x = new Date(d); x.setDate(x.getDate() - back); const k = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); days[k] = { date: k, shiftStart: '09:00', shiftEnd: '17:00', hours: {} }; days[k].hours[hk[0]] = full({ tasks: ['p', 'q', 'r', 's'] }); }
    saveState(); renderBlocks(); localStorage.removeItem('hub_r215_goal'); localStorage.removeItem('hub_r215_mode'); window.__r215.tick();
  });
  await f.waitForTimeout(600);
  const o = await f.evaluate(() => { const bs = [...document.querySelectorAll('#r215Chart .r215-bar')]; return { n: bs.length, segs0: bs[0].querySelectorAll('.r215-sg').length, cols0: [...bs[0].querySelectorAll('.r215-sg')].map(x => x.style.background), out0: bs[0].classList.contains('out') || bs[0].classList.contains('fut'), in1: !bs[1].classList.contains('out'), us0: !!bs[0].querySelector('.r215-us'), gl: !!bs[0].querySelector('.r215-gl'), tt0: bs[0].dataset.tt.replace(/<[^>]*>/g, ' '), hit1: bs[1].classList.contains('hit') }; });
  check('bars are stacked by type (tasks + calls = 2 segments)', o.segs0 === 2, JSON.stringify(o.cols0));
  check('hours with entries are not dimmed', !o.out0 && o.in1);
  check('usual tick + goal line drawn', o.us0 && o.gl);
  check('hover text lists counts per type and the usual', /Tasks 2/.test(o.tt0) && /Calls 1/.test(o.tt0) && /Usual \d/.test(o.tt0), o.tt0);
  check('goal 1 met on an hour with entries', o.hit1);
  // hover card shows
  const bx = await f.evaluate(() => { const r = document.querySelector('#r215Chart .r215-bar').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const fr = await (await f.frameElement()).boundingBox(); await p.mouse.move(fr.x + bx[0], fr.y + bx[1]); await f.waitForTimeout(250);
  check('hover card visible with the hour text', await f.evaluate(() => { const t = document.querySelector('#r215Chart .r215-tip'); return !t.hidden && /Tasks 2/.test(t.textContent); }));
  // goal stepper
  await f.click('#r215Chart [data-g="1"]'); await f.waitForTimeout(300);
  check('goal + raises it to 2', await f.evaluate(() => document.querySelector('#r215Chart .r215-gb b').textContent === '2'));
  await f.click('#r215Chart [data-g="-1"]'); await f.click('#r215Chart [data-g="-1"]'); await f.waitForTimeout(300);
  check('goal can be switched off (0)', await f.evaluate(() => document.querySelector('#r215Chart .r215-gb b').textContent === 'off' && !document.querySelector('#r215Chart .r215-gl')));
  // week heat map
  await f.click('#r215Chart .r215-seg button[data-m="wk"]'); await f.waitForTimeout(300);
  const w = await f.evaluate(() => ({ cells: document.querySelectorAll('#r215Chart .r215-hc').length, best: (document.querySelector('#r215Chart .r215-ft span') || {}).textContent }));
  check('week heat map has 7 rows of hour cells and a best hour', w.cells >= 7 && /Best:/.test(w.best), JSON.stringify(w));
  await f.click('#r215Chart .r215-seg button[data-m="all"]'); await f.waitForTimeout(300);
  check('back to the day view', await f.evaluate(() => !!document.querySelector('#r215Chart .r215-bars')));
  check('no page errors', errs.length === 0, errs.join(' | '));
  console.log('FAILS ' + fails); await b.close(); process.exit(fails ? 1 : 0);
})();
