// Round 101: days off (Friday) – streaks, reminders, repeat tasks, markers, setting; nav never keeps a ring. Usage: node r101.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const N = 14;   // entries on every day of the last 14 days EXCEPT Fridays
const seed = () => { const days = {}, now = new Date(); for (let i = 0; i < N; i++) { const d = new Date(now); d.setDate(d.getDate() - i); if (d.getDay() === 5) continue; const k = ymd(d); days[k] = { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '09:00': { tasks: [{ id: 'e' + i, deal: 'Cafe ' + i, number: '', notes: 'x', stage: 'Interested' }], calls: [], whatsapp: [], tickets: [], other: [] } } }; } return JSON.stringify({ v: 6, days }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a); localStorage.setItem('hub_goals_v1', JSON.stringify({ day: 1 })); }, arg: seed() } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubOff && window.hubToday && window.hubAch, null, { timeout: 25000 }); await p.waitForTimeout(2200);
    // expected streak = calendar days from the oldest day with entries to today (Fridays in between are free)
    const exp = await p.evaluate(() => { const P = window.hubToday.perDay(), ks = Object.keys(P).filter(k => P[k].entries > 0).sort(), a = new Date(ks[0] + 'T12:00:00'), n = Math.round((new Date().setHours(12, 0, 0, 0) - a.getTime()) / 864e5) + 1; return n; });
    check(name + ': Friday is off by default', await p.evaluate(() => window.hubOff.days().join() === '5' && window.hubOff.isOff('2026-11-27') && !window.hubOff.isOff('2026-11-28')));
    const s1 = await p.evaluate(() => ({ streak: window.hubToday.stats().streak, best: window.hubToday.stats().bestStreak }));
    check(name + ': streak counts through Fridays with no entries (' + exp + ' days)', s1.streak === exp && s1.best === exp, JSON.stringify([s1, exp]));
    await p.evaluate(() => window.hubOff.set([])); const s2 = await p.evaluate(() => window.hubToday.stats().streak);
    check(name + ': with no days off the same data breaks at the first Friday (so the setting matters)', s2 < exp, JSON.stringify([s2, exp]));
    await p.evaluate(() => window.hubOff.set([5]));
    const ach = await p.evaluate(() => { const L = window.hubAch.compute(), g = n => L.filter(x => x.name === n)[0]; return { s7: g('7-day streak'), s14: g('14-day streak'), best: Math.max(...L.filter(x => /-day streak$/.test(x.name)).map(x => x.best)) }; });
    check(name + ': achievements streaks also run through Fridays', ach.s7.times >= 1 && ach.best === exp, JSON.stringify([ach.s7.times, ach.best, exp]));
    // Analytics goals streak (goal 1 entry a day)
    await p.evaluate(() => window.hubShow('analytics')); await p.waitForTimeout(2800);
    const gs = await p.evaluate(() => { const m = /Streak:\s*(\d+)\s*day/.exec(document.getElementById('analyticsView').textContent.replace(/\s+/g, ' ')); return m ? +m[1] : null; });
    check(name + ': Analytics goals streak also counts through Fridays', gs === exp, JSON.stringify([gs, exp]));
    // reminders: recap does not fire on a day off
    await p.evaluate(() => { localStorage.setItem('hub_r88_cfg', JSON.stringify({ confetti: false, recap: { on: true, time: '00:01' } })); localStorage.removeItem('hub_r88_recapdone'); const d = new Date().getDay(); window.hubOff.set([d]); window.hubR88b.recapCheck(); });
    check(name + ': no end-of-day recap on a day off', await p.evaluate(() => !document.getElementById('r88RecapBar') && !localStorage.getItem('hub_r88_recapdone')));
    await p.evaluate(() => { window.hubOff.set([]); window.hubR88b.recapCheck(); });
    check(name + ': … and it does fire on a working day', await p.evaluate(() => !!document.getElementById('r88RecapBar')));
    await p.evaluate(() => { const b = document.getElementById('r88RecapBar'); if (b) b.remove(); localStorage.setItem('hub_r88_cfg', JSON.stringify({ confetti: false, recap: { on: false, time: '18:00' } })); });
    // repeating daily task skips a day off
    const rp = await p.evaluate(() => { const t = new Date(), tm = new Date(t.getTime() + 864e5), key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); window.hubOff.set([tm.getDay()]); window.hubTasksAdd({ id: 'rd1', title: 'Daily thing', due: key(t), priority: 'normal', repeat: 'daily' }); return { tm: key(tm), after: key(new Date(t.getTime() + 2 * 864e5)) }; });
    await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(1000); await p.evaluate(() => { const c = document.querySelector('#tasksView .tk-card[data-id="rd1"] [data-a="toggle"]'); if (c) c.click(); }); await p.waitForTimeout(600);
    const nx = await p.evaluate(() => (JSON.parse(localStorage.getItem('followTasks_v1')).tasks || []).filter(t => t.title === 'Daily thing' && !t.done).map(t => t.due));
    check(name + ': "every day" task skips the day off (next due is the day after tomorrow)', nx.length === 1 && nx[0] === rp.after, JSON.stringify([nx, rp]));
    await p.evaluate(() => window.hubOff.set([5]));
    // Settings card
    await p.evaluate(() => window.hubSettings.open('home')); await p.waitForTimeout(1800);
    const sc = await p.evaluate(() => ({ btns: document.querySelectorAll('#r101Off [data-r101d]').length, fri: document.querySelector('#r101Off [data-r101d="5"]').classList.contains('on') }));
    check(name + ': Settings → Overview has "Days off" with Friday on', sc.btns === 7 && sc.fri, JSON.stringify(sc));
    await p.evaluate(() => document.querySelector('#r101Off [data-r101d="6"]').click()); await p.waitForTimeout(300);
    check(name + ': tapping a day switches it on and saves', await p.evaluate(() => window.hubOff.days().join() === '5,6' && JSON.parse(localStorage.getItem('hub_r101_off')).days.length === 2));
    await p.evaluate(() => { window.hubOff.set([5]); window.hubSettings.close(); });
    // markers
    await p.evaluate(() => { localStorage.removeItem('hub_r85_x'); window.hubShow('dashboard'); }); await p.waitForTimeout(900); await p.evaluate(() => document.querySelector('[data-r83=today]').click()); await p.waitForTimeout(1500);
    check(name + ': the week strip marks Friday as off', await p.evaluate(() => document.querySelectorAll('#r83Today .r85-week .r101-off').length === 1));
    await p.evaluate(() => { window.hubOff.set([new Date().getDay()]); window.hubShow('day'); }); await p.waitForTimeout(3500);
    check(name + ': Day End shows a "Day off" tag on an off day', await p.evaluate(() => !!document.getElementById('fDay').contentDocument.getElementById('r101Tag')));
    await p.evaluate(() => window.hubOff.set([5]));
    // white pill: no ring on non-selected nav, and a mouse click leaves no focus on the tab
    await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(800);
    if (!touch) { const t = (await p.$('#tabScroll .tab[data-t=dashboard]:visible')) || (await p.$('#navDrawer .nv-i[data-nv=dashboard]')); if (t) { await t.click(); await p.waitForTimeout(500); } check('PC: clicking a tab (or the side menu item) does not leave focus on it', await p.evaluate(() => !document.activeElement || !(document.activeElement.classList.contains('tab') || document.activeElement.classList.contains('nv-i')))); }
    const ring = await p.evaluate(() => [...document.querySelectorAll('#bar .tab:not(.active)')].filter(e => e.getClientRects().length).map(e => { const c = getComputedStyle(e); return (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || (parseFloat(c.borderTopWidth) > 0 && c.borderTopColor !== 'rgba(0, 0, 0, 0)') || /inset 0px 0px 0px [1-9]/.test(c.boxShadow); }).filter(Boolean).length);
    check(name + ': no non-selected tab has an outline, border or ring', ring === 0, ring);
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
