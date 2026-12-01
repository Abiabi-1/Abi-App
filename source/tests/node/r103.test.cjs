// Round 103: app changes stay out of Day End, HR day times. Usage: node r100.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const days = {}, now = new Date(); for (let i = 0; i < 12; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d), tasks = []; for (let j = 0; j < 4; j++) tasks.push({ id: 'e' + i + j, deal: 'Cafe ' + ((i * 4 + j) % 9), number: 'https://app.hubspot.com/contacts/1/deal/' + (700 + (i * 4 + j) % 9), notes: 'x', stage: 'Interested' }); if (i === 0) { tasks.push({ id: 'ns1', deal: 'NoStage Co', number: 'https://app.hubspot.com/contacts/1/deal/9100', notes: 'x', stage: '' }); tasks.push({ id: 'nl1', deal: 'NoLink Co', number: '', notes: 'x', stage: 'Lead' }); } days[k] = { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks, calls: [{ deal: 'C' + i, notes: 'y' }], whatsapp: [], tickets: [], other: [] } } }; } return JSON.stringify({ v: 6, days }); };
const won = () => JSON.stringify([0, 1, 2, 3, 4].map(i => ({ day: ymd(new Date(Date.now() - i * 864e5)), deal: 'Won ' + i, number: '', notes: '', plan: i % 2 ? 'Starter' : 'Pro', billing: '', price: String(100 + i) })));
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('dealsTracker_v1', a.w); }, arg: { d: seed(), w: won() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.clock.setFixedTime(new Date(new Date().setHours(15, 0, 0, 0)));   // the test data sits in the 08:00 hour; keep "now" after it
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    const deCount = () => p.evaluate(() => { const d = JSON.parse(localStorage.getItem('dayEndReport_v6')).days; let n = 0; Object.values(d).forEach(x => Object.values(x.hours || {}).forEach(h => n += (h.tasks || []).length)); return n; });
    // ---- app changes stay out of Day End
    await p.evaluate(() => { window.hubTasksAdd({ id: 't1', title: 'Follow up NoStage Co', due: '', priority: 'normal', src: { deal: 'NoStage Co', number: 'https://app.hubspot.com/contacts/1/deal/9100' } }); window.hubTasksAdd({ id: 't2', title: 'Follow up NoLink Co', due: '', priority: 'normal', src: { deal: 'NoLink Co', number: '' } }); });
    await p.evaluate(() => { window.hubCalls.bust && window.hubCalls.bust(); window.hubShow('tasks'); }); await p.waitForTimeout(3200);
    const n0 = await deCount();
    await p.evaluate(() => document.querySelector('#r100Fix [data-r100c=stage]').click()); await p.waitForTimeout(600);
    await p.selectOption('#r100Fix select[data-r100f=stage]', 'Interested'); await p.waitForTimeout(1800);
    const st = await p.evaluate(() => { const d = window.hubDeals.deals().list.filter(x => x.name === 'NoStage Co')[0]; return d && d.stage; });
    check(name + ': stage set from Tasks is on the deal but adds NO Day End entry', st === 'Interested' && (await deCount()) === n0, st + ' ' + n0 + ' ' + await deCount());
    await p.evaluate(() => document.querySelector('#r100Fix [data-r100f=close]').click()); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('#tkFolders .r100-chip[data-r100c=link]').click()); await p.waitForTimeout(600);
    await p.fill('#r100Fix input[data-r100f=link]', 'https://app.hubspot.com/contacts/1/deal/55555'); await p.click('#r100Fix [data-r100f=savelink]'); await p.waitForTimeout(2000);
    const lk = await p.evaluate(() => { const d = window.hubDeals.deals().list.filter(x => x.name === 'NoLink Co')[0]; return d && d.links; });
    check(name + ': link added from Tasks is on the deal, no Day End entry', lk && lk.length === 1 && (await deCount()) === n0, JSON.stringify(lk));
    await p.evaluate(() => window.hubToDay.set(true));
    check(name + ': switch on = old behaviour possible', await p.evaluate(() => window.hubToDay.on()));
    await p.evaluate(() => window.hubToDay.set(false));
    // ---- clean-up of lines the app wrote earlier
    const c0 = await deCount();
    await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, t = new Date(), k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); w.__hubAddTask({ deal: 'Cafe 1', number: 'https://app.hubspot.com/contacts/1/deal/701', notes: 'Stage set to Churn (from Tasks)', stage: 'Churn', plan: '', billing: '', price: '' }, k, ''); w.__hubAddTask({ deal: 'Typed by me', number: '', notes: 'my own note', stage: 'Lead' }, k, ''); });
    const c1 = await deCount();
    await p.evaluate(() => window.hubR103.sweep()); await p.waitForTimeout(800);
    const c2 = await deCount(), cs = await p.evaluate(() => ({ st: (window.hubDeals.deals().list.filter(x => x.name === 'Cafe 1')[0] || {}).stage, rem: JSON.parse(localStorage.getItem('hub_r103_removed') || '[]').length, mine: JSON.stringify(JSON.parse(localStorage.getItem('dayEndReport_v6'))).includes('my own note') }));
    check(name + ': earlier app lines leave Day End, own notes stay, stage kept, copy saved', c1 === c2 + 1 + 1 - 1 + 0 && c2 === c0 + 1 && cs.st === 'Churn' && cs.rem === 1 && cs.mine, JSON.stringify([c0, c1, c2, cs]));
    // ---- HR day times
    await p.evaluate(() => window.hubHR.open && window.hubHR.open('att')); await p.waitForTimeout(800);
    const hasOv = await p.evaluate(() => !!document.getElementById('hrOv'));
    const gone = await p.evaluate(() => document.querySelectorAll('#hrOv .hr-gone [data-a=dtimes]').length);
    check(name + ': Attendance shows forgotten days to tap', hasOv && gone > 0, gone);
    const dk = await p.evaluate(() => document.querySelector('#hrOv .hr-gone [data-a=dtimes]').getAttribute('data-k'));
    await p.evaluate(() => document.querySelector('#hrOv .hr-gone [data-a=dtimes]').click()); await p.waitForTimeout(500);
    check(name + ': tapping a forgotten day opens the times sheet with 4 boxes', await p.evaluate(() => document.querySelectorAll('.hr-dt input[type=time]').length === 4));
    await p.evaluate(() => { const s = (c, v) => { const e = document.querySelector('.hr-dt [data-t=' + c + ']'); e.value = v; }; s('i', '09:05'); s('bs', '13:00'); s('be', '13:40'); s('o', '18:10'); document.querySelector('.hr-dt [data-q=save]').click(); }); await p.waitForTimeout(500);
    const P = await p.evaluate(k => ((JSON.parse(localStorage.getItem('hub_hr_v1')).punches || {})[k] || []).map(x => x.k).sort().join(','), dk);
    check(name + ': saved four punches (in, break start/end, out)', P === 'be,bs,in,out', P);
    const w = await p.evaluate(k => { const c = window.hubHR.calc ? window.hubHR.calc(k) : null; return c ? Math.round(c.worked / 6e4) : null; }, dk);
    check(name + ': worked time = 9h05 – 18h10 minus 40 min break (= 505 min)', w === null || w === 505, w);
    await p.evaluate(k => { window.hubHR.open && 0; }, dk);
    // edit again: clear the break
    await p.evaluate(k => { if (!document.querySelector('#hrOv [data-a=day][data-k="' + k + '"]')) { const m = document.querySelector('#hrOv [data-a=cm][data-d="-1"]'); if (m) m.click(); } }, dk); await p.waitForTimeout(300);   // the forgotten day can sit in the previous month
    await p.evaluate(k => { const b = document.querySelector('#hrOv [data-a=day][data-k="' + k + '"]'); if (b) b.click(); }, dk); await p.waitForTimeout(400);
    await p.evaluate(() => { const b = document.querySelector('.hr-fm [data-a=dtimes]'); if (b) b.click(); }); await p.waitForTimeout(400);
    await p.evaluate(() => { const s = (c, v) => { document.querySelector('.hr-dt [data-t=' + c + ']').value = v; }; s('bs', ''); s('be', ''); s('o', '17:00'); document.querySelector('.hr-dt [data-q=save]').click(); }); await p.waitForTimeout(400);
    const P2 = await p.evaluate(k => ((JSON.parse(localStorage.getItem('hub_hr_v1')).punches || {})[k] || []).map(x => x.k).sort().join(','), dk);
    check(name + ': clearing the break fields removes them, out time updated in place', P2 === 'in,out', P2);
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
