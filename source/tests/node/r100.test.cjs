// Round 100: one Won count, Achievements section, fix deals from Tasks, moon Quick Add vs the Deals tab. Usage: node r100.test.cjs <build dir>   (made-up data only)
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
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubAch && window.hubLib && window.hubCalls, null, { timeout: 25000 }); await p.waitForTimeout(2500);
    // ---- one Won count
    const wl = await p.evaluate(() => window.hubLib.won().length);
    await p.evaluate(() => window.hubShow('analytics')); await p.waitForTimeout(2800);
    const an = await p.evaluate(() => { const t = document.getElementById('analyticsView').textContent.replace(/\s+/g, ' '); const m = /Lead → Closed Won[^%]*%\s*(\d+) of (\d+) deals/.exec(t); return { m: m ? +m[1] : null, txt: (/Lead → Closed Won.{0,60}/.exec(t) || [''])[0] }; });
    check(name + ': Analytics "Lead → Closed Won" uses the Won Deals list (' + wl + ')', wl === 5 && an.m === wl, JSON.stringify(an));
    // ---- achievements
    const A = await p.evaluate(() => { const L = window.hubAch.compute(); const g = n => L.filter(x => x.name === n)[0]; return { n: L.length, first: g('First win'), wd: g('A day with a win'), w10: g('10 deals won'), e10: g('10 entries in a day'), s3: g('3-day streak'), bad: L.filter(x => !(x.times >= 0) || !x.name).length }; });
    check(name + ': about 70 achievements, all well-formed', A.n >= 60 && !A.bad, JSON.stringify({ n: A.n, bad: A.bad }));
    check(name + ': counts are real – first win earned, 10 deals won not yet (5 of 10), 5 winning days, 10-entry day not yet (best 5), streak counted', A.first.times === 1 && A.w10.times === 0 && A.w10.best === 5 && A.wd.times === 5 && A.e10.times === 0 && A.e10.best >= 5 && A.e10.best < 10 && A.s3.times >= 1, JSON.stringify([A.first.times, A.w10.times + '/' + A.w10.best, A.wd.times, A.e10.times, A.s3.times]));
    await p.evaluate(() => window.hubAch.open()); await p.waitForTimeout(500);
    const U = await p.evaluate(() => ({ cards: document.querySelectorAll('#r100Ach .r100-a').length, n: [...document.querySelectorAll('#r100Ach .r100-n')].some(e => /×\d+/.test(e.textContent)), full: document.getElementById('r100Ach').getBoundingClientRect().width >= innerWidth - 1 }));
    check(name + ': the Achievements section opens full screen and shows "×N" on earned cards', U.cards >= 60 && U.n && U.full, JSON.stringify(U));
    await p.evaluate(() => document.querySelector('#r100Ach [data-r100=show][data-v=earned]').click()); await p.waitForTimeout(200);
    const E = await p.evaluate(() => [...document.querySelectorAll('#r100Ach .r100-a')].every(c => c.classList.contains('on')));
    await p.evaluate(() => document.querySelector('#r100Ach [data-r100=cat][data-v="Won deals"]').click()); await p.waitForTimeout(200);
    const C = await p.evaluate(() => document.querySelectorAll('#r100Ach .r100-a').length);
    check(name + ': filters Earned / group work', E && C > 3 && C < 40, JSON.stringify([E, C]));
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); check(name + ': Esc closes it', await p.evaluate(() => !document.getElementById('r100Ach')));
    // ---- fix deals from Tasks
    await p.evaluate(() => { window.hubTasksAdd({ id: 't1', title: 'Follow up NoStage Co', due: '', priority: 'normal', src: { deal: 'NoStage Co', number: 'https://app.hubspot.com/contacts/1/deal/9100' } }); window.hubTasksAdd({ id: 't2', title: 'Follow up NoLink Co', due: '', priority: 'normal', src: { deal: 'NoLink Co', number: '' } }); });
    await p.evaluate(() => { window.hubCalls.bust && window.hubCalls.bust(); window.hubShow('tasks'); }); await p.waitForTimeout(3200);
    const ch = await p.evaluate(() => [...document.querySelectorAll('#tkFolders .r100-chip')].map(c => c.textContent.replace(/\s+/g, ' ').trim()));
    check(name + ': Tasks has the two smart folders with counts', ch.length === 2 && /No deal stage 1/.test(ch[0]) && /No HubSpot link 1/.test(ch[1]), JSON.stringify(ch));
    await p.evaluate(() => document.querySelector('#r100Fix [data-r100c=stage]').click()); await p.waitForTimeout(600);
    const st = await p.evaluate(() => ({ rows: document.querySelectorAll('#r100Fix .r100-row').length, name: (document.querySelector('#r100Fix .r100-nm b') || {}).textContent, listHidden: getComputedStyle(document.getElementById('tkList')).display === 'none' }));
    check(name + ': "No deal stage" lists the deal and hides the normal list', st.rows === 1 && st.name === 'NoStage Co' && st.listHidden, JSON.stringify(st));
    await p.selectOption('#r100Fix select[data-r100f=stage]', 'Interested'); await p.waitForTimeout(1800);
    const after = await p.evaluate(() => { const d = window.hubDeals.deals().list.filter(x => x.name === 'NoStage Co')[0]; return { stage: d && d.stage, rows: document.querySelectorAll('#r100Fix .r100-row').length }; });
    check(name + ': choosing a stage sets it on the deal (Day End entry) and the row leaves the list', after.stage === 'Interested' && after.rows === 0, JSON.stringify(after));
    await p.evaluate(() => document.querySelector('#tkFolders .r100-chip[data-r100c=link]').click()); await p.waitForTimeout(600);
    await p.fill('#r100Fix input[data-r100f=link]', 'not a link'); await p.click('#r100Fix [data-r100f=savelink]'); await p.waitForTimeout(400);
    check(name + ': a link that is not a HubSpot deal link is refused', await p.evaluate(() => document.querySelectorAll('#r100Fix .r100-row').length === 1));
    await p.fill('#r100Fix input[data-r100f=link]', 'https://app.hubspot.com/contacts/1/deal/55555'); await p.click('#r100Fix [data-r100f=savelink]'); await p.waitForTimeout(2000);
    const lk = await p.evaluate(() => { const d = window.hubDeals.deals().list.filter(x => x.name === 'NoLink Co')[0]; return { links: d && d.links, rows: document.querySelectorAll('#r100Fix .r100-row').length }; });
    check(name + ': a proper link is saved on the deal and the row leaves the list', lk.links && lk.links.some(l => /55555/.test(l)) && lk.rows === 0, JSON.stringify(lk));
    await p.evaluate(() => document.querySelector('#r100Fix [data-r100f=close]').click()); await p.waitForTimeout(400);
    check(name + ': Done brings the normal task list back', await p.evaluate(() => getComputedStyle(document.getElementById('tkList')).display !== 'none'));
    // ---- moon Quick Add in Deals
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1500); await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1800);
    const mq = await p.evaluate(() => ({ tab: getComputedStyle(document.querySelector('#dlQa')).visibility, sheet: document.getElementById('fDay').classList.contains('qa-sheet') }));
    check(name + ': with the moon Quick Add open, the Deals tab steps aside', mq.tab === 'hidden' && mq.sheet, JSON.stringify(mq));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
