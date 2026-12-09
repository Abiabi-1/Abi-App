// Round 83: one won-deals count everywhere, no empty-state blink / jumping ticket list, no skeleton, Dashboard › Today,
// weekly card, Undo bar, Day End reminder, nav-bar button look, task copy icons off the buttons, full cloud backup + restore.
// Usage: node r83.test.cjs <build dir with index.html>      (fake data only: deal names and HubSpot links, no contact data)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
function seed() {
  const days = {}, now = new Date();
  for (let i = 0; i < 10; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d); const hours = {};
    for (let h = 10; h < 12; h++) hours[pad(h) + ':00'] = { tasks: [0, 1, 2].map(j => ({ deal: 'Cafe ' + ((i * 3 + j) % 9), number: j ? '' : 'https://app.hubspot.com/contacts/1/deal/' + (500 + (i * 3 + j) % 9), notes: 'follow up', stage: (i + j + h) % 4 === 0 ? 'Closed Won All' : (i + j) % 5 === 0 ? 'Closed Lost All' : 'Interested' })), calls: [{ deal: 'Cafe ' + i, notes: 'no answer' }], whatsapp: [], tickets: [{ deal: 'Cafe ' + i, notes: 'printer setup ' + h }], other: [] };
    days[k] = { date: k, shiftStart: '10:00', shiftEnd: '14:00', hours }; }
  return JSON.stringify({ v: 6, days });
}
(async () => {
  const b = await H.chromium.launch();
  const mk = async (viewport, sb) => {
    const ctx = await H.context(b, { viewport, supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_cloud_local', '1'); if (a.sess) localStorage.setItem('cloud_session_v1', a.sess); }, arg: { d: seed(), sess: sb ? JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 36e5, user: { id: 'u1', email: 'someone@example.test' } }) : '' } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2500); }
    await p.waitForFunction(() => window.hubShow && window.hubLib && window.hubToday, null, { timeout: 20000 });
    return p;
  };
  const P = await mk({ width: 1280, height: 860 });
  const show = (p, t) => p.evaluate(t => window.hubShow(t), t);

  // 1. one won count everywhere
  await show(P, 'deals'); await P.waitForTimeout(1500);
  const W = await P.evaluate(() => ({ tracker: JSON.parse(localStorage.getItem('dealsTracker_v1') || '[]').length, lib: window.hubLib.won().length, lost: window.hubLost.entries().won.length, badge: +(document.getElementById('dealBadge') || {}).textContent, tasksWon: (() => { let n = 0; const d = JSON.parse(localStorage.getItem('dayEndReport_v6')).days; Object.values(d).forEach(x => Object.values(x.hours).forEach(h => h.tasks.forEach(t => { if (t.stage === 'Closed Won All') n++; }))); return n; })() }));
  check('the seed really has repeat wins of the same deals (old bug case)', W.tasksWon > W.tracker && W.tracker > 0, JSON.stringify(W));
  check('Won Deals page, Lost Deals/Dashboard/Analytics source and the badge all give the same number', W.lib === W.tracker && W.lost === W.tracker && W.badge === W.tracker, JSON.stringify(W));
  const mon = await P.evaluate(() => { const t = window.hubLib.today(); return window.hubLib.won(t.slice(0, 8) + '01', t).length; });
  await show(P, 'analytics'); await P.waitForTimeout(1800);
  const an = await P.evaluate(() => { const k = [...document.querySelectorAll('#analyticsView *')].find(e => e.children.length === 0 && /^(closed this month|won in [a-z]+)$/i.test(e.textContent.trim())); const box = k && k.parentElement; return box ? box.textContent : ''; });
  check('Analytics "Won in <month>" = wins dated this month (' + mon + ')', new RegExp('(closed this month|won in [a-z]+)\\s*' + mon + '(?!\\d)', 'i').test(an.replace(/\s+/g, ' ')), an.slice(0, 120));

  // 2. tickets list does not jump, lost deals does not blink
  await show(P, 'tickets'); await P.waitForTimeout(1200);
  await P.evaluate(() => document.querySelector('#ticketsView [data-a="mode"][data-v="list"]').click()); await P.waitForTimeout(800);
  const jump = await P.evaluate(() => new Promise(res => { const ys = new Set(); const t = setInterval(() => { const r = document.querySelector('#ticketsView .tc-tr[data-id]'); ys.add(r ? Math.round(r.getBoundingClientRect().top) : -1); }, 50); setTimeout(() => { clearInterval(t); res([...ys]); }, 3000); }));
  check('tickets list view stays still (row top never moves)', jump.length === 1 && jump[0] > 0, JSON.stringify(jump));
  check('no "No tickets" box while tickets are listed', await P.evaluate(() => !document.querySelector('#ticketsView .es59, #ticketsView .es-box')));
  await P.evaluate(() => { window.__fl = 0; new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && /es59|es-box|wf-skwrap/.test(n.className || '')) window.__fl++; }))).observe(document.body, { childList: true, subtree: true }); });
  for (const t of ['lost', 'tickets', 'dealboard', 'lost', 'tasks', 'dashboard']) { await show(P, t); await P.waitForTimeout(700); }
  await show(P, 'lost'); await P.waitForTimeout(2500);
  check('switching sections shows no skeleton bars and no empty-message flash (lost deals has data)', await P.evaluate(() => window.__fl === 0), await P.evaluate(() => window.__fl));

  // 3. Dashboard › Today + weekly card
  await show(P, 'dashboard'); await P.waitForTimeout(1200);
  check('Dashboard has Overview | Today and the weekly card under the title', await P.evaluate(() => !!document.querySelector('#r83Sub [data-r83=today]') && /This week/.test((document.getElementById('r83Week') || {}).textContent || '') && !!document.querySelector('#dbMain #r83Week')));
  await P.click('#r83Sub [data-r83=today]'); await P.waitForTimeout(600);
  const td = await P.evaluate(() => { const v = document.getElementById('dashView'), T = document.getElementById('r83Today'); return { on: v.classList.contains('r83-today'), vis: T && T.offsetHeight > 200, main: document.getElementById('dbMain').offsetHeight, txt: T ? T.textContent : '' }; });
  check('Today shows target ring, compare, high scores, averages and totals; Overview hidden', td.on && td.vis && td.main === 0 && /entries today/.test(td.txt) && /Today vs yesterday/.test(td.txt) && /High scores/.test(td.txt) && /in total/.test(td.txt) && /day streak/.test(td.txt), td.txt.slice(0, 200));
  const S = await P.evaluate(() => { const s = window.hubToday.stats(); return { today: s.P[s.t] && s.P[s.t].entries, streak: s.streak, won: s.tot.won }; });
  check('Today numbers come from the data (10-day streak, today 10 entries, won total = Won Deals)', S.streak === 10 && S.today === 10 && S.won === W.tracker, JSON.stringify(S));
  await P.fill('#r83Goal', '12'); await P.press('#r83Goal', 'Tab'); await P.waitForTimeout(300);
  check('editing the daily target saves it to the shared goal', await P.evaluate(() => JSON.parse(localStorage.getItem('hub_goals_v1')).day === 12 && /10 \/ 12/.test(document.getElementById('r83Today').textContent)));
  const d3 = await P.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 3); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  await P.fill('#r83Cmp', d3); await P.dispatchEvent('#r83Cmp', 'change'); await P.waitForTimeout(300);
  check('compare with any day', await P.evaluate(() => /Today vs (?!yesterday)/.test(document.getElementById('r83Today').textContent)));
  await P.click('#r83Sub [data-r83=overview]'); await P.waitForTimeout(400);
  check('back to Overview', await P.evaluate(() => document.getElementById('dbMain').offsetHeight > 100 && document.getElementById('r83Today').offsetHeight === 0));

  // 4. nav-bar look: Automations / + Folders borderless, + New task keeps its solid look
  await show(P, 'tasks'); await P.waitForTimeout(1200);
  const look = await P.evaluate(() => { const by = re => [...document.querySelectorAll('#tasksView button')].find(b => re.test(b.textContent.trim())); const cs = e => e ? getComputedStyle(e) : null; const a = cs(by(/^Automations$/)), n = cs(by(/^\+ New task$/)); return { a: a && a.backgroundImage + '|' + a.backgroundColor + '|' + a.borderTopColor, n: n && n.backgroundImage + '|' + n.backgroundColor }; });
  check('Automations button is borderless like the nav bar', look.a && /rgba\(0, 0, 0, 0\)\|rgba\(0, 0, 0, 0\)$/.test(look.a.replace(/^none\|/, '')) , look.a);
  check('+ New task keeps its solid accent look', look.n && !/^none\|rgba\(0, 0, 0, 0\)$/.test(look.n), look.n);

  // 5. Undo after a delete
  await P.evaluate(() => window.hubTasksAdd({ id: 'u83', title: 'Undo me', due: '', priority: 'normal' })); await P.waitForTimeout(600);
  const del = async () => { await P.evaluate(() => { const c = document.querySelector('#tasksView .tk-card[data-id="u83"]'); c.querySelector('[data-a="del"]').click(); }); await P.waitForTimeout(300); const c = await P.$('#tasksView .tk-card[data-id="u83"] [data-a="del"]'); if (c) { await c.evaluate(e => e.click()); } };   // Round 86: the old Delete button now lives in the ⋯ menu (hidden), so it is pressed through the DOM
  await del(); await P.waitForTimeout(1200);
  const gone = await P.evaluate(() => !(JSON.parse(localStorage.getItem('followTasks_v1')).tasks || []).some(t => t.id === 'u83'));
  check('task deleted and an Undo bar appears', gone && await P.evaluate(() => !!document.querySelector('#r83Undo .r83-undo')), 'gone=' + gone);
  await P.click('#r83Undo .r83-undo'); await P.waitForTimeout(800);
  check('Undo brings the task back', await P.evaluate(() => (JSON.parse(localStorage.getItem('followTasks_v1')).tasks || []).some(t => t.id === 'u83') && !!document.querySelector('#tasksView .tk-card[data-id="u83"]')));

  // 6. copy icons never cover the task buttons
  await P.evaluate(() => { for (let i = 0; i < 3; i++) window.hubTasksAdd({ id: 'c83' + i, title: 'Call Cafe ' + i + ' about a long subject line that keeps going on', notes: 'notes for the copy chips', due: '', priority: 'high' }); }); await P.waitForTimeout(600);
  const card = await P.$('#tasksView .tk-card[data-id="c831"] .tk-title'); if (card) { await card.scrollIntoViewIfNeeded(); await P.waitForTimeout(300); await P.mouse.move(5, 5); await card.hover(); } await P.waitForTimeout(500);
  const ov = await P.evaluate(() => { const f = document.getElementById('hubRowCopy'); if (!f || !f.classList.contains('show')) return 'no chips'; const c = document.querySelector('#tasksView .tk-card[data-id="c831"]'), bs = [...c.querySelectorAll('.tk-act button,.tk-act select,.tk-act a')].map(x => x.getBoundingClientRect()); const R = [...f.querySelectorAll('button')].map(x => x.getBoundingClientRect()); return R.some(r => bs.some(q => r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom)) ? 'overlap' : 'clear'; });
  check('copy icons sit beside the task buttons, not on them (PC)', ov === 'clear', ov);

  // 7. Day End reminder
  await P.evaluate(() => { localStorage.setItem('hub_r83_rem', JSON.stringify({ on: true, time: '00:00' })); localStorage.removeItem('hub_r83_remshown'); localStorage.removeItem('hub_r83_remdone'); });
  await P.waitForFunction(() => document.getElementById('r83RemBar'), null, { timeout: 40000 }).catch(() => {});
  check('Day End reminder notice appears after the set time', await P.evaluate(() => /Day End time/.test((document.getElementById('r83RemBar') || {}).textContent || '')));
  await P.evaluate(() => document.querySelector('#r83RemBar [data-r83=remdone]').click()); await P.waitForTimeout(300);
  check('"Done for today" hides it for the day', await P.evaluate(() => !document.getElementById('r83RemBar') && localStorage.getItem('hub_r83_remdone') === window.hubLib.today()));
  check('no page errors (PC)', !P.__e.length, P.__e.join(' | '));

  // 8. phone: one Filters button, Today page fits, nothing wider than the screen
  const M = await mk({ width: 390, height: 844 });
  await show(M, 'tasks'); await M.waitForTimeout(1200);
  check('phone: only one Filters button in Tasks', await M.evaluate(() => [...document.querySelectorAll('#tasksView button')].filter(b => b.offsetParent && /Filters/.test(b.textContent)).length === 1));
  await show(M, 'dashboard'); await M.waitForTimeout(800); await M.evaluate(() => document.querySelector('#r83Sub [data-r83=today]').click()); await M.waitForTimeout(600);
  check('phone: Today page has no sideways overflow', await M.evaluate(() => { const T = document.getElementById('r83Today'); return T.scrollWidth <= T.clientWidth + 1 && document.documentElement.scrollWidth <= 391; }), await M.evaluate(() => document.documentElement.scrollWidth));
  check('no page errors (phone)', !M.__e.length, M.__e.join(' | '));

  // 9. cloud backup holds everything and restore adds back what is missing (fake cloud only)
  const sb = H.fakeSupabase(); const C = await mk({ width: 1200, height: 860 }, sb);
  await C.waitForFunction(() => window.hubCloudBackup, null, { timeout: 20000 });
  await C.evaluate(() => window.hubTasksAdd({ id: 'k83', title: 'Kept in the backup', due: '', priority: 'normal' })); await C.waitForTimeout(400);
  const r = await C.evaluate(() => window.hubCloudBackup.run(true).then(x => ({ cloud: x && x.cloud, keys: x ? Object.keys(x.backup.data) : [] })));
  const dk = [...sb.S.rows.keys()].filter(k => /^hourly_alldays_day\d+_/.test(k));
  check('cloud backup holds tasks and tickets too, plus a daily copy', r.cloud && r.keys.includes('followTasks_v1') && r.keys.includes('tickets_v1') && dk.length === 1, JSON.stringify(r) + ' ' + dk);
  await C.evaluate(() => { const o = JSON.parse(localStorage.getItem('followTasks_v1')); o.tasks = o.tasks.filter(t => t.id !== 'k83'); localStorage.setItem('followTasks_v1', JSON.stringify(o)); });
  const res = await C.evaluate(k => window.hubCloudBackup.restore(k), dk[0]);
  check('restoring the daily copy brings the lost task back, nothing removed', res.ok && await C.evaluate(() => JSON.parse(localStorage.getItem('followTasks_v1')).tasks.some(t => t.id === 'k83')), JSON.stringify(res));
  check('the device copy stays the old size (Day End + Won Deals only)', await C.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('hub_hourly_v1')).data).sort().join() === 'dayEndReport_v6,dealsTracker_v1'));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL crashed', e && e.message); process.exit(1); });
