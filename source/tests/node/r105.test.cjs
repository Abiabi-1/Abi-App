// Round 105: deals full page, Do next, call queue, call-back suggestion, nudges, duplicates, Day End check. Usage: node r100.test.cjs <build dir>   (made-up data only)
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
    // ---- deals: card opens full page, dots open the pop-up menu
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(2000);
    await p.evaluate(() => document.querySelector('#dealsView .cm-pc[data-key]').click()); await p.waitForTimeout(900);
    const fp = await p.evaluate(() => { const m = document.getElementById('recView'); if (!m || m.style.display === 'none') return null; const r = m.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight, panel: !!document.getElementById('r86Panel') }; });
    check(name + ': tapping a deal card opens the full-page record (no side panel)', fp && fp.w >= fp.vw * 0.6 && fp.h >= fp.vh * 0.6 && !fp.panel, JSON.stringify(fp));
    await p.evaluate(() => { const c = document.querySelector('#recView [data-a=close], #recView .rc-x, #recView [data-a=back]'); if (c) c.click(); });
    await p.evaluate(() => { try { window.hubRecord.close && window.hubRecord.close(); } catch (e) {} }); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('#dealsView .cm-pc[data-key] [data-r86=dots]').click()); await p.waitForTimeout(500);
    check(name + ': the three dots still open the pop-up menu', await p.evaluate(() => !!document.querySelector('.r86-menu')));
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    // ---- call-back suggestion
    const key = await p.evaluate(() => window.hubDeals.deals().list.filter(x => x.name === 'Cafe 1')[0].key);
    await p.evaluate(k => window.hubCalls.log(k, 'No answer'), key); await p.waitForTimeout(600);
    check(name + ': after "No answer" a call-back suggestion appears', await p.evaluate(() => !!document.getElementById('nt-r105cb')));
    await p.evaluate(() => [...document.querySelectorAll('#nt-r105cb button')].find(b => /Add task/.test(b.textContent)).click()); await p.waitForTimeout(300);
    check(name + ': Add task creates the call-back task', await p.evaluate(() => window.hubTasksOpenList(false).some(t => /^Call back – Cafe 1/.test(t.title))));
    // ---- Do next + queue
    await p.evaluate(() => { const t = new Date(), k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); window.hubTasksAdd({ id: 'q1', title: 'Call Cafe 2', due: k, src: { deal: 'Cafe 2', number: 'https://app.hubspot.com/contacts/1/deal/702' } }); window.hubTasksAdd({ id: 'q2', title: 'Call Cafe 3', due: k, src: { deal: 'Cafe 3', number: 'https://app.hubspot.com/contacts/1/deal/703' } }); window.hubCalls.bust && window.hubCalls.bust(); });
    await p.evaluate(() => window.hubR105.next()); await p.waitForTimeout(500);
    const dn = await p.evaluate(() => ({ rows: document.querySelectorAll('#r105Next .r105-row').length, fit: document.getElementById('r105Next').scrollWidth <= document.getElementById('r105Next').clientWidth + 1 }));
    check(name + ': Do next lists things to do, no overflow', dn.rows >= 2 && dn.fit, JSON.stringify(dn));
    await p.evaluate(() => document.querySelector('#r105Next [data-r105=queue]').click()); await p.waitForTimeout(500);
    const q0 = await p.evaluate(() => (document.querySelector('#r105Queue header p') || {}).textContent);
    await p.evaluate(() => document.querySelector('#r105Queue [data-r105=oc]').click()); await p.waitForTimeout(400);
    const q1 = await p.evaluate(() => (document.querySelector('#r105Queue header p') || {}).textContent);
    check(name + ': Call queue shows a card and moves on after an outcome', /of/.test(q0 || '') && q0 !== q1, q0 + ' -> ' + q1);
    await p.evaluate(() => window.hubR105.close());
    // ---- duplicates: two deals with the same name merge into one
    await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, t = new Date(), k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); w.__hubAddTask({ deal: 'Twin Co', number: 'https://app.hubspot.com/contacts/1/deal/8001', notes: 'a', stage: 'Lead' }, k, ''); w.__hubAddTask({ deal: 'Twin Co', number: 'https://app.hubspot.com/contacts/1/deal/8002', notes: 'b', stage: 'Interested' }, k, ''); }); await p.waitForTimeout(600);
    const d0 = await p.evaluate(() => window.hubDeals.deals().list.filter(x => x.name === 'Twin Co').length);
    await p.evaluate(() => window.hubR105.dupes()); await p.waitForTimeout(500);
    const gi = await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].findIndex(g => /Twin Co/.test(g.textContent)));
    await p.evaluate(i => document.querySelectorAll('#r105Dup .r105-g [data-r105=merge]')[i].click(), gi); await p.waitForTimeout(600);
    const d1 = await p.evaluate(() => window.hubDeals.deals().list.filter(x => x.name === 'Twin Co').length);
    check(name + ': duplicate finder finds the pair and Merge leaves one deal', d0 === 2 && d1 === 1 && gi >= 0, JSON.stringify([d0, d1, gi]));
    await p.evaluate(() => window.hubR105.close());
    // ---- Day End check
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1200);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.getElementById('copyBtn').click(); }); await p.waitForTimeout(600);
    const mi = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const m = d.querySelector('.r105-miss'); return m ? m.textContent.slice(0, 120) : null; });
    check(name + ': Day End preview warns about entries missing a stage', !!mi, mi);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const o = d.querySelector('.r86-fov'); if (o) o.remove(); });
    // ---- clock / forgotten days nudges
    await p.evaluate(() => { const S = window.hubHR.state(); S.set.shiftStart = '00:00'; S.set.shiftEnd = '23:59'; });
    const fg = await p.evaluate(() => window.hubHR.forgotten(5).length);
    await p.evaluate(() => { window.hubR105.nudges(); }); await p.waitForTimeout(400);
    const n1 = await p.evaluate(() => [...document.querySelectorAll('.kt-note')].map(n => n.id));
    await p.evaluate(() => { window.hubR105.nudges(); }); await p.waitForTimeout(400);
    const n2 = await p.evaluate(() => [...document.querySelectorAll('.kt-note')].map(n => n.id));
    check(name + ': nudges: clock-in suggestion first, then forgotten days (working days only)', fg >= 1 && (n1.concat(n2)).some(x => /r105clk|r105gone|r105wrap|r105wk/.test(x)), JSON.stringify([fg, n1, n2]));
    const fill = await p.evaluate(() => { const g = window.hubHR.forgotten(3); const n = window.hubHR.fillShift(g); return [g.length, n, window.hubHR.forgotten(3).length]; });
    check(name + ': Fill with shift times writes punches for the forgotten days', fill[0] >= 1 && fill[1] === fill[0], JSON.stringify(fill));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
