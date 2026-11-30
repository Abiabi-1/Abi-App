// Round 102: no double quick-note bar, Won number = Won Deals page, grouped achievements. Usage: node r102.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const days = {}, now = new Date(); for (let i = 0; i < 12; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d), tasks = []; for (let j = 0; j < 4; j++) tasks.push({ id: 'e' + i + j, deal: 'Cafe ' + ((i * 4 + j) % 9), number: 'https://app.hubspot.com/contacts/1/deal/' + (700 + (i * 4 + j) % 9), notes: 'x', stage: 'Interested' }); if (i === 0) { tasks.push({ id: 'ns1', deal: 'NoStage Co', number: 'https://app.hubspot.com/contacts/1/deal/9100', notes: 'x', stage: '' }); tasks.push({ id: 'nl1', deal: 'NoLink Co', number: '', notes: 'x', stage: 'Lead' }); } days[k] = { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks, calls: [{ deal: 'C' + i, notes: 'y' }], whatsapp: [], tickets: [], other: [] } } }; } return JSON.stringify({ v: 6, days }); };
const odd = () => JSON.stringify([{ day: ymd(new Date()), deal: 'A', plan: 'Pro', price: '1' }, { deal: 'NoDay', ts: Date.now(), plan: 'Pro', price: '2' }, { day: '2020-01-05', deal: 'Old', plan: 'Pro', price: '3' }, { day: ymd(new Date()), plan: 'x' }]);
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('dealsTracker_v1', a.w); }, arg: { d: seed(), w: odd() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubAch && window.hubLib && window.hubOpenDayQA, null, { timeout: 25000 }); await p.waitForTimeout(2500);
    // ---- won = Won Deals page
    const pg = await p.evaluate(async () => { window.hubShow('dealboard'); await new Promise(r => setTimeout(r, 1500)); const d = document.getElementById('fDeals').contentDocument; const all = [...d.querySelectorAll('#statScope button')].find(x => x.dataset.s === 'all'); return { lib: window.hubLib.won().length, libOld: window.hubLib.won('2020-01-01', '').length, ach: window.hubAch.compute().filter(x => x.name === 'First win')[0].best }; });
    check(name + ': won list = rows with a deal name (3), also with a date range, achievements agree', pg.lib === 3 && pg.libOld === 3 && pg.ach === 3, JSON.stringify(pg));
    // ---- achievements grouped
    await p.evaluate(() => window.hubAch.open()); await p.waitForTimeout(500);
    const g = await p.evaluate(() => ({ grp: document.querySelectorAll('#r100Ach .r100-grp').length, tiles: document.querySelectorAll('#r100Ach .r100-tl').length, cards: document.querySelectorAll('#r100Ach .r100-a').length, ov: document.getElementById('r100Ach').scrollWidth <= document.getElementById('r100Ach').clientWidth + 1 }));
    check(name + ': achievements in groups with summary tiles, no sideways overflow', g.grp >= 6 && g.tiles === 3 && g.cards >= 60 && g.ov, JSON.stringify(g));
    await p.evaluate(() => document.querySelector('#r100Ach .r100-gh').click()); await p.waitForTimeout(200);
    const c = await p.evaluate(() => ({ col: document.querySelectorAll('#r100Ach .r100-grp.col').length, grid: document.querySelector('#r100Ach .r100-grp.col .r100-grid') }));
    check(name + ': a group header collapses its cards', c.col === 1 && !c.grid, JSON.stringify(c));
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    // ---- quick notes never double (Day End Quick Add + Deals Quick Add)
    await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(800);
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1800);
    const fd = p.frames().find(f => f.url() === 'about:srcdoc' && f.evaluate(() => !!document.querySelector('#qaForm')).catch(() => false));
    let before = null;
    for (const f of p.frames()) { const n = await f.evaluate(() => { if (!document.querySelector('#qaForm [data-qnadd]')) return null; window.prompt = () => 'Zed note'; const f0 = document.querySelector('#qaForm'); const cnt = () => f0.querySelectorAll('.qn-row:not(.qn-tpl):not(.rc-row):not(.hc-oc)').length; const b0 = cnt(); const n = f0.querySelector('[data-f=notes]'); const host = n.parentNode; const wrap = document.createElement('div'); n.insertAdjacentElement('beforebegin', wrap); wrap.appendChild(n); f0.querySelector('[data-qnadd]').click(); return { b0, a: cnt(), chips: f0.querySelector('.qn-row:not(.qn-tpl):not(.rc-row):not(.hc-oc)').children.length }; }).catch(() => null); if (n) { before = n; break; } }
    check(name + ': Day End – adding a quick note leaves exactly one bar (even when the box got wrapped)', before && before.b0 === 1 && before.a === 1 && before.chips >= 8, JSON.stringify(before));
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(800);
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('#dlQaTab').click()); await p.waitForTimeout(1500);
    let q = null;
    for (const f of p.frames()) { const n = await f.evaluate(() => { const a = document.querySelector('[data-q=addchip]'); if (!a) return null; window.prompt = () => 'Zed note 2'; const cnt = () => document.querySelectorAll('.q39-wrap[data-q39=q]').length; const b0 = cnt(); a.click(); return { b0, a: cnt() }; }).catch(() => null); if (n) { q = n; break; } }
    await p.waitForTimeout(500);
    check(name + ': Won Deals – adding a quick note leaves one bar', q && q.b0 === 1 && q.a === 1, JSON.stringify(q));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
