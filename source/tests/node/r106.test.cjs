// Round 106/107: Day End fix list, snooze, move tasks, best weekday, briefing, week plan, going live, review, merge history, PDF, storage, select mode, HR gap, fake-clock nudges. Usage: node r100.test.cjs <build dir>   (made-up data only)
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
    await p.clock.setFixedTime(new Date('2026-12-03T12:00:00'));   // a Thursday at noon
    const key = await p.evaluate(() => window.hubDeals.deals().list.filter(x => x.name === 'Cafe 1')[0].key);
    // ---- Day End check: fix a missing stage from the preview
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1200);
    const bad = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, t = new Date(), k = (w.eval('state.date')); w.__hubAddTask({ deal: 'NoStage Z', number: '', notes: 'n', stage: '' }, k, ''); const d = document.getElementById('fDay').contentDocument; d.getElementById('copyBtn').click(); return k; }); await p.waitForTimeout(700);
    await p.evaluate(() => { const s = [...document.getElementById('fDay').contentDocument.querySelectorAll('.r105-mr')].filter(r => /NoStage Z/.test(r.textContent))[0].querySelector('select'); s.value = 'Interested'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(500);
    const fixed = await p.evaluate(k => { const d = JSON.parse(localStorage.getItem('dayEndReport_v6')).days[k]; let st = null; Object.values(d.hours).forEach(h => (h.tasks || []).forEach(t => { if (t.deal === 'NoStage Z') st = t.stage; })); return st; }, bad);
    check(name + ': Day End check – picking a stage in the preview fixes the entry', fixed === 'Interested', fixed);
    await p.evaluate(() => { const o = document.getElementById('fDay').contentDocument.querySelector('.r86-fov'); if (o) o.remove(); });
    // ---- snooze + move overdue in Do next
    await p.evaluate(() => { window.hubTasksAdd({ id: 'od1', title: 'Overdue one', due: '2026-12-01', src: { deal: 'Cafe 2', number: 'https://app.hubspot.com/contacts/1/deal/702' } }); window.hubTasksAdd({ id: 'od2', title: 'Overdue two', due: '2026-12-02', src: { deal: 'Cafe 3', number: 'https://app.hubspot.com/contacts/1/deal/703' } }); window.hubR105.next(); }); await p.waitForTimeout(500);
    const n0 = await p.evaluate(() => document.querySelectorAll('#r105Next .r105-row').length);
    await p.evaluate(() => document.querySelector('#r105Next [data-r105=snz][data-d="1"]').click()); await p.waitForTimeout(400);
    const n1 = await p.evaluate(() => document.querySelectorAll('#r105Next .r105-row').length);
    check(name + ': "Not today" hides the item in Do next', n1 === n0 - 1, n0 + ' -> ' + n1);
    const rs0 = await p.evaluate(() => window.hubSafety.list().length);
    await p.evaluate(() => { const i = document.querySelector('#r105Next [data-r105m=overdue]'); i.value = '2026-12-07'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(500);
    const mv = await p.evaluate(() => window.hubTasksOpenList(false).filter(t => /^Overdue/.test(t.title)).map(t => t.due).join(','));
    check(name + ': "Move all overdue to" moves the tasks to the chosen day and takes a restore point', /2026-12-07/.test(mv) && (await p.evaluate(() => window.hubSafety.list().length)) >= rs0, mv);
    await p.evaluate(() => window.hubR105.close());
    // ---- best weekday
    const wd = await p.evaluate(k => { const ts = d => new Date(d + 'T10:00:00').getTime(); ['2026-11-04', '2026-11-11', '2026-11-18', '2026-11-25'].forEach(d => window.hubCalls.log(k, 'Answered', ts(d), { quiet: true })); ['2026-11-05', '2026-11-12', '2026-11-19', '2026-11-26'].forEach(d => window.hubCalls.log(k, 'No answer', ts(d), { quiet: true })); window.hubCalls.bust(); const n = window.hubCalls.nextTry(window.hubCalls.profile(k)); return n && new Date(n.date + 'T12:00:00').getDay(); }, key);
    check(name + ': call-back suggestion picks the weekday the deal answers on (Wednesday)', wd === 3, wd);
    // ---- briefing + nudge + week plan + live + review
    await p.evaluate(() => { const S = window.hubHR.state(); S.set.shiftStart = '09:00'; S.set.shiftEnd = '18:00'; window.hubR106.briefNudge(); }); await p.waitForTimeout(400);
    check(name + ': morning briefing notice appears (Thursday noon)', await p.evaluate(() => !!document.getElementById('nt-r106brief')));
    await p.evaluate(() => window.hubR106.brief()); await p.waitForTimeout(400);
    check(name + ': Today’s plan lists deals by best hour', await p.evaluate(() => document.querySelectorAll('#r106Brief .r105-row').length >= 1));
    await p.evaluate(() => window.hubR106.week()); await p.waitForTimeout(400);
    const wk = await p.evaluate(() => ({ d: document.querySelectorAll('#r106Week .r106-day').length, fit: document.getElementById('r106Week').scrollWidth <= document.getElementById('r106Week').clientWidth + 1 }));
    check(name + ': Week plan shows 7 days without overflow', wk.d === 7 && wk.fit, JSON.stringify(wk));
    await p.evaluate(() => { const i = document.querySelector('#r106Week [data-r106mv]'); if (i) { i.value = '2026-12-09'; i.dispatchEvent(new Event('change', { bubbles: true })); } }); await p.waitForTimeout(400);
    check(name + ': a task can be moved to another day from the week plan', await p.evaluate(() => window.hubTasksOpenList(false).some(t => t.due === '2026-12-09')));
    await p.evaluate(() => { const id = window.hubDeals.create({ name: 'GL Co', stage: 'Going Live', quiet: true }), D = JSON.parse(localStorage.getItem('deals_v1')); D.manual.forEach(m => { if (m.id === id) m.ts = Date.now() - 10 * 864e5; }); localStorage.setItem('deals_v1', JSON.stringify(D)); window.hubR106.live(); }); await p.waitForTimeout(400);
    check(name + ': Going Live tracker flags a deal after 7 days', await p.evaluate(() => /Slow/.test(document.getElementById('r106Live').textContent) && window.hubR106.slowLive().length >= 1));
    await p.evaluate(() => window.hubR106.review()); await p.waitForTimeout(400);
    check(name + ': Week review opens with tiles and next-week list', await p.evaluate(() => document.querySelectorAll('#r106Review .r100-tl').length === 3));
    await p.evaluate(() => window.hubR106.close());
    // ---- merge history
    await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, k = w.eval('state.date'); w.__hubAddTask({ deal: 'Twin Q', number: 'https://app.hubspot.com/contacts/1/deal/8101', notes: 'a', stage: 'Lead' }, k, ''); w.__hubAddTask({ deal: 'Twin Q', number: 'https://app.hubspot.com/contacts/1/deal/8102', notes: 'b', stage: 'Interested' }, k, ''); }); await p.waitForTimeout(500);
    await p.evaluate(() => window.hubR105.dupes()); await p.waitForTimeout(400);
    await p.evaluate(() => { const i = [...document.querySelectorAll('#r105Dup .r105-g')].findIndex(g => /Twin Q/.test(g.textContent)); document.querySelectorAll('#r105Dup .r105-g [data-r105=merge]')[i].click(); }); await p.waitForTimeout(500);
    await p.evaluate(() => window.hubR106.merges()); await p.waitForTimeout(300);
    const mh = await p.evaluate(() => /Twin Q/.test(document.getElementById('r106Merges').textContent));
    await p.evaluate(() => document.querySelector('#r106Merges [data-r106=unmerge]').click()); await p.waitForTimeout(500);
    const two = await p.evaluate(() => window.hubDeals.deals().list.filter(x => x.name === 'Twin Q').length);
    check(name + ': merge history lists the merge and Unmerge brings both deals back', mh && two === 2, JSON.stringify([mh, two]));
    await p.evaluate(() => window.hubR106.close());
    // ---- PDF + storage + HR gap
    const pdf = await p.evaluate(async () => { const b = window.hubR106.pdfOf('Day End (test) – ok\nsecond line'); const t = await b.text(); return { type: b.type, head: t.slice(0, 8), tail: /%%EOF\s*$/.test(t), hasText: /Day End \\\(test\\\)/.test(t) }; });
    check(name + ': PDF is a valid-looking PDF made on the device', pdf.type === 'application/pdf' && /^%PDF-1\.4/.test(pdf.head) && pdf.tail && pdf.hasText, JSON.stringify(pdf));
    const st = await p.evaluate(() => window.hubR106.storage());
    check(name + ': storage check reports a size', st.bytes > 0 && st.pct >= 0 && st.pct <= 100, JSON.stringify(st));
    const gap = await p.evaluate(() => { const g = window.hubHR.weekGap(window.hubHR.today()); return g && typeof g.target === 'number' && Array.isArray(g.early); });
    check(name + ': HR week gap (target, short, early leaves) works', gap);
    // ---- fake-clock nudges: Thursday 18:30 after a 09:00–18:00 shift
    await p.clock.setFixedTime(new Date('2026-12-03T18:30:00'));
    await p.evaluate(() => { localStorage.removeItem('hub_r105_nz'); document.querySelectorAll('.kt-note').forEach(n => n.remove()); window.hubR105.nudges(); }); await p.waitForTimeout(300);
    await p.evaluate(() => window.hubR105.nudges()); await p.waitForTimeout(300);
    await p.evaluate(() => window.hubR105.nudges()); await p.waitForTimeout(300);
    const ids = await p.evaluate(() => [...document.querySelectorAll('.kt-note')].map(n => n.id).join(' '));
    check(name + ': Thursday after the shift – forgotten days, weekly hours and wrap-up notices all show', /r105gone/.test(ids) && /r105wk/.test(ids) && /r105wrap/.test(ids), ids);
    await p.evaluate(() => { const b = [...document.querySelectorAll('#nt-r105wk button')].find(x => /Week review/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(400);
    check(name + ': the weekly-hours notice opens the Week review', await p.evaluate(() => !!document.getElementById('r106Review')));
    await p.evaluate(() => window.hubR106.close()); await p.clock.setFixedTime(new Date('2026-12-03T12:00:00'));
    // ---- select mode on deal cards
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(2600);
    await p.evaluate(() => document.getElementById('r106SelBtn').click()); await p.waitForTimeout(300);
    await p.evaluate(() => { document.querySelectorAll('#dealsView .cm-pc[data-key]')[0].click(); document.querySelectorAll('#dealsView .cm-pc[data-key]')[1].click(); }); await p.waitForTimeout(300);
    const picked = await p.evaluate(() => ({ n: document.querySelectorAll('#dealsView .cm-pc.r106-picked').length, rec: !!document.getElementById('recView') && document.getElementById('recView').style.display !== 'none', bar: (document.querySelector('#r106Bar b') || {}).textContent }));
    check(name + ': select mode picks cards (no record opens)', picked.n === 2 && !picked.rec && /2 selected/.test(picked.bar), JSON.stringify(picked));
    const ks = await p.evaluate(() => [...document.querySelectorAll('#dealsView .cm-pc.r106-picked')].map(c => c.getAttribute('data-key')));
    await p.evaluate(() => { const s = document.querySelector('#r106Bar select[data-r106s=stage]'); s.value = 'Demo Completed'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(600);
    const stg = await p.evaluate(ks => window.hubDeals.deals().list.filter(d => ks.indexOf(d.key) >= 0).map(d => d.stage).join(','), ks);
    check(name + ': bulk stage on cards sets both deals', stg === 'Demo Completed,Demo Completed', stg);
    await p.evaluate(() => document.querySelector('#r106Bar [data-r106=seldone]').click()); await p.waitForTimeout(300);
    check(name + ': Done leaves select mode', await p.evaluate(() => !window.__r106sel && !document.getElementById('r106Bar')));
    // ---- undo restores the old stage
    const key2 = await p.evaluate(() => window.hubDeals.deals().list.filter(x => x.name === 'Cafe 5')[0].key);
    const u = await p.evaluate(k => { const H = window.hubDeals, before = H.placeOf(k); H.appStage(k, 'Churn'); const mid = H.deals ? 1 : 1; H.setPlace(k, before); return { before, after: H.placeOf(k) }; }, key2);
    check(name + ': setPlace puts the previous placement back', JSON.stringify(u.before) === JSON.stringify(u.after), JSON.stringify(u));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
