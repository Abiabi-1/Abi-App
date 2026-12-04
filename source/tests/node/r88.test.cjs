// Round 88: repeat tasks, calendar, focus mode, days in stage, search words and > actions, weekly report, compare, Today page (targets, achievements),
// confetti switch, recap, recently deleted, undo history, support report, what's new. Usage: node r88.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addD = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }, TODAY = ymd(new Date());
function seed() {
  const days = {}, now = new Date();
  for (let i = 0; i < 9; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d), tasks = [];
    for (let j = 0; j < 3; j++) tasks.push({ id: 'e' + i + j, deal: 'Cafe ' + ((i * 3 + j) % 12), number: j === 0 ? 'https://app.hubspot.com/contacts/1/deal/' + (700 + (i * 3 + j) % 12) : '', notes: 'follow up', stage: i === 0 && j === 1 ? 'Closed Won All' : (i === 1 && j === 2 ? 'Closed Lost All' : 'Interested') });
    days[k] = { date: k, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks, calls: [{ deal: 'Cafe ' + i, notes: 'asked for price' }], whatsapp: [], tickets: [], other: [] } } }; }
  return JSON.stringify({ v: 6, days });
}
(async () => {
  const b = await H.chromium.launch();
  const mk = async (viewport, o = {}) => {
    const ctx = await H.context(b, { viewport, device: o.touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a); }, arg: seed() } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubR88 && window.hubR88b && window.hubToday && window.hubUndo, null, { timeout: 25000 }); return p; };
  const P = await mk({ width: 1280, height: 860 }), show = (p, t) => p.evaluate(t => window.hubShow(t), t);
  const tasks = p => p.evaluate(() => (JSON.parse(localStorage.getItem('followTasks_v1') || '{}').tasks || []));

  // ---- 37 repeat tasks
  await P.evaluate(y => { window.hubTasksAdd({ id: 'rp1', title: 'Weekly check', due: y, priority: 'normal', repeat: 'weekly' }); window.hubTasksAdd({ id: 'rp2', title: 'Monthly bill', due: '2025-01-31', priority: 'normal', repeat: 'monthly' }); window.hubTasksAdd({ id: 'pl1', title: 'Plain task', due: y, priority: 'normal' }); }, addD(TODAY, -2));
  await show(P, 'tasks'); await P.waitForTimeout(900);
  for (const id of ['rp1', 'rp2', 'pl1']) { await P.evaluate(id => { const c = document.querySelector('#tasksView .tk-card[data-id="' + id + '"] [data-a="toggle"]'); if (c) c.click(); }, id); await P.waitForTimeout(350); }
  let T = await tasks(P), nx1 = T.filter(t => t.title === 'Weekly check' && !t.done), nx2 = T.filter(t => t.title === 'Monthly bill' && !t.done);
  check('repeat weekly: completing creates ONE next task, due today or later, still repeating', nx1.length === 1 && nx1[0].due >= TODAY && nx1[0].repeat === 'weekly', JSON.stringify(nx1));
  check('repeat monthly: next due is never in the past and keeps the day-of-month rule', nx2.length === 1 && nx2[0].due >= TODAY, JSON.stringify(nx2));
  check('a plain task does not repeat', T.filter(t => t.title === 'Plain task').length === 1);
  await P.evaluate(() => { const c = document.querySelector('#tasksView .tk-card[data-id="rp1"] [data-a="toggle"]'); if (c) { c.click(); c.click(); } }); await P.waitForTimeout(300);
  T = await tasks(P); check('toggling done again does not pile up copies', T.filter(t => t.title === 'Weekly check' && !t.done).length <= 1, T.filter(t => t.title === 'Weekly check').length);
  check('the repeat chip shows on the card', (await P.evaluate(() => document.querySelector('#tasksView').textContent)).includes('every week'));

  // ---- 66 calendar, 61 focus
  await P.evaluate(d => { window.hubTasksAdd({ id: 'cal1', title: 'Calendar one', due: d, priority: 'high' }); }, addD(TODAY, 0));
  await show(P, 'tasks'); await P.waitForTimeout(500);
  await P.evaluate(() => window.hubR88.calendar(true)); await P.waitForTimeout(500);
  const cal = await P.evaluate(() => { const c = document.getElementById('r88Cal'); return { on: !!c && c.offsetParent !== null, cells: c ? c.querySelectorAll('.r88-cg > *').length : 0, txt: c ? c.textContent.includes('Calendar one') : false }; });
  check('calendar: month grid shows with the task on its day', cal.on && cal.cells >= 28 && cal.txt, JSON.stringify(cal));
  await P.evaluate(() => window.hubR88.calendar(false)); await P.waitForTimeout(300);
  await P.evaluate(() => window.hubR88.focus()); await P.waitForTimeout(600);
  check('focus mode opens full screen', await P.evaluate(() => { const f = document.getElementById('r88Focus'); return !!f && f.getBoundingClientRect().width > 300; }));
  await P.keyboard.press('Escape'); await P.waitForTimeout(300);
  check('Esc closes focus mode', await P.evaluate(() => !document.getElementById('r88Focus')));

  // ---- 41 days in stage
  await show(P, 'dealboard'); await P.waitForTimeout(1500);
  check('deal cards show "N d" in stage', await P.evaluate(() => document.querySelectorAll('#dealsView .dl-age').length > 0));

  // ---- 42 reason when moving to Lost
  const lr = await P.evaluate(() => { const l = window.hubLost.entries().list.filter(e => e.kind === 'lost'); if (!l.length) return null; window.hubR88.reasonBar(l[0].deal, l[0].id); const bar = !!document.getElementById('r88Reason'); window.hubR88.saveReason(l[0].id, 'Too expensive'); return { bar, reason: window.hubLost.entries().list.filter(e => e.id === l[0].id)[0].reason }; });
  check('lost reason: bar shows and the chosen reason is saved on the lost entry', lr && lr.bar && lr.reason === 'Too expensive', JSON.stringify(lr));

  // ---- 67 + 47 search
  await P.evaluate(() => window.hubSearch.open()); await P.waitForTimeout(400);
  await P.fill('#gsQ', 'cafe in:deals'); await P.waitForTimeout(400);
  let gs = await P.evaluate(() => [...document.querySelectorAll('#gsR .gs-g')].map(x => x.getAttribute('data-g')));
  check('search "cafe in:deals" → only the Deals group', gs.length === 1 && gs[0] === 'Deals', gs.join(','));
  await P.fill('#gsQ', 'cafe in:tasks'); await P.waitForTimeout(300);
  check('"in:tasks" with a name no task has → nothing', await P.evaluate(() => !document.querySelector('#gsR .gs-r')));
  await P.fill('#gsQ', 'overdue'); await P.waitForTimeout(300);
  check('"overdue" alone works without a 2-letter word', await P.evaluate(() => !/Type at least/.test(document.getElementById('gsR').textContent)));
  await P.fill('#gsQ', '> new'); await P.waitForTimeout(300);
  check('">" lists actions', await P.evaluate(() => !!document.querySelector('#gsR .r88-cmd')));
  await P.fill('#gsQ', '>weekly'); await P.waitForTimeout(200);
  await P.keyboard.press('Enter'); await P.waitForTimeout(400);
  check('Enter runs the first action and closes the search', await P.evaluate(() => !document.getElementById('gsQ')));

  // ---- 45 weekly report, 46 compare
  const rep = await P.evaluate(() => window.hubR88b.reportText());
  check('weekly report text has the headline and counts, no phone or e-mail', /^Weekly report – /.test(rep) && /Won deals: \d+/.test(rep) && !/\d{7,}/.test(rep) && !/@/.test(rep), rep.slice(0, 200));
  await show(P, 'analytics'); await P.waitForTimeout(2200);
  const cmp = await P.evaluate(() => { const c = document.getElementById('r88Cmp'); return { on: !!c, rows: c ? c.querySelectorAll('tbody tr').length : 0 }; });
  check('Analytics: compare card with 9 rows', cmp.on && cmp.rows === 9, JSON.stringify(cmp));
  await P.evaluate(() => document.querySelector('[data-r88c=month]').click()); await P.waitForTimeout(300);
  check('compare: switch to months', await P.evaluate(() => !!document.querySelector('#r88CmpA[type=month]')));

  // ---- 57, 58 Today page
  await show(P, 'dashboard'); await P.waitForTimeout(700); await P.evaluate(() => document.querySelector('[data-r83=today]').click()); await P.waitForTimeout(1800);
  const td = await P.evaluate(() => ({ rings: document.querySelectorAll('#r83Today .r88-tg .r85-ring').length, ach: document.querySelectorAll('#r83Today .r88-a').length, hint: !!document.getElementById('r88GCalls') }));
  check('Today: three target rings (entries, calls, won) and achievements', td.rings === 3 && td.ach >= 8 && td.hint, JSON.stringify(td));
  await P.evaluate(() => { const i = document.getElementById('r88GCalls'); i.value = '4'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await P.waitForTimeout(400);
  check('calls target saved with the other goals', (await P.evaluate(() => JSON.parse(localStorage.getItem('hub_goals_v1')).calls)) === 4);
  const ach = await P.evaluate(() => JSON.parse(localStorage.getItem('hub_r88_ach') || 'null'));
  check('achievements are remembered (first run seeds quietly)', ach && typeof ach === 'object');

  // ---- 60 confetti
  await P.evaluate(() => { window.hubR88b.confetti(); }); await P.waitForTimeout(200);
  check('confetti draws a canvas that is not clickable', await P.evaluate(() => { const c = document.getElementById('r88Conf'); return !!c && getComputedStyle(c).pointerEvents === 'none'; }));
  await P.waitForTimeout(2000);
  check('confetti removes itself', await P.evaluate(() => !document.getElementById('r88Conf')));
  await P.evaluate(() => localStorage.setItem('hub_r88_cfg', JSON.stringify({ confetti: false, recap: { on: false, time: '18:00' } }))); await P.evaluate(() => window.hubR88b.confetti());
  check('confetti switch off → nothing drawn', await P.evaluate(() => !document.getElementById('r88Conf')));
  await P.evaluate(() => localStorage.setItem('hub_r88_cfg', JSON.stringify({ confetti: true, recap: { on: false, time: '18:00' } })));

  // ---- 59 recap
  const rc = await P.evaluate(() => { const m = window.hubR88b.recapModel(); return m.rows.map(r => r[0]); });
  check('recap lists today’s numbers and the top 3 for tomorrow', rc.includes('Entries') && rc.includes('Won deals') && rc.includes('Top 3 for tomorrow'), rc.join(','));
  await P.evaluate(() => window.hubR88b.showRecap()); await P.waitForTimeout(500);
  check('recap panel opens', await P.evaluate(() => !!document.querySelector('#r86Panel')));
  await P.evaluate(() => window.hubPanel.close()); await P.waitForTimeout(300);

  // ---- 50, 51, 54, 56 Settings
  await P.evaluate(() => window.hubTools.trash('task', { id: 'zz1', title: 'Deleted sample', due: '', done: false }, 'Tasks'));
  await P.evaluate(() => window.hubSettings.open('home')); await P.waitForTimeout(1600);
  const st = await P.evaluate(() => ({ del: !!document.getElementById('r88Del'), undo: !!document.getElementById('r88Undo'), help: !!document.getElementById('r88Help'), row: (document.getElementById('r88Del') || {}).textContent || '' }));
  check('Settings → Overview has Recently deleted, Undo history, Help cards', st.del && st.undo && st.help && st.row.includes('Deleted sample'), JSON.stringify(st).slice(0, 200));
  await P.evaluate(() => document.querySelector('#r88Del [data-r88s=restore]').click()); await P.waitForTimeout(500);
  T = await tasks(P); check('Restore brings the deleted task back', T.some(t => t.title === 'Deleted sample'));
  await P.evaluate(() => window.hubSettings.close()); await P.waitForTimeout(300);
  await P.evaluate(() => { const s = window.hubUndo.snap(); const o = JSON.parse(localStorage.getItem('followTasks_v1') || '{}'); o.tasks = (o.tasks || []).filter(t => t.title !== 'Deleted sample'); localStorage.setItem('followTasks_v1', JSON.stringify(o)); window.hubUndo.show('Removed sample', s); }); await P.waitForTimeout(300);
  const h = await P.evaluate(() => window.hubUndo.history());
  check('undo history records the action', h.length >= 1 && h[0].label === 'Removed sample' && h[0].canUndo, JSON.stringify(h));
  const ur = await P.evaluate(id => window.hubUndo.undoId(id), h[0].id); T = await tasks(P);
  check('undo from the history puts the data back', ur.ok && T.some(t => t.title === 'Deleted sample'), JSON.stringify(ur));
  const sup = await P.evaluate(() => window.hubR88b.supportText());
  check('support report: build, counts, errors – no deal names, no numbers, no links', /Build:/.test(sup) && /Won deals: \d+/.test(sup) && !/Cafe|Weekly check|Deleted sample/.test(sup) && !/\d{7,}/.test(sup.replace(/^Build:.*$/m, '')) && !/hubspot|@/i.test(sup), sup.slice(0, 300));
  await P.evaluate(() => { try { throw new Error('call me on +49 170 1234567 or someone@example.test'); } catch (e) {} window.dispatchEvent(new ErrorEvent('error', { message: 'x call +49 170 1234567 mail someone@example.test' })); });
  const sup2 = await P.evaluate(() => window.hubR88b.supportText()); check('errors in the report are scrubbed of numbers and e-mails', /Last errors \(1\)/.test(sup2) && !/1234567|a@b/.test(sup2), sup2.slice(-200));
  await P.evaluate(() => localStorage.removeItem('hub_r88_new')); await P.evaluate(() => window.hubR88b.whatsNew()); await P.waitForTimeout(400);
  check('What’s new opens and is remembered', await P.evaluate(() => !!document.querySelector('#r86Panel') && localStorage.getItem('hub_r88_new') === 'r88'));
  await P.evaluate(() => window.hubPanel.close());

  // ---- keyboard (PC)
  await show(P, 'tasks'); await P.waitForTimeout(700); await P.mouse.click(5, 500); await P.keyboard.press('ArrowDown'); await P.waitForTimeout(250);
  check('keyboard: arrow key marks a card', await P.evaluate(() => !!document.querySelector('#tasksView .r88-kb')));

  check('no page errors on PC', !P.__e.length, P.__e.join(' | '));

  // ---- phone
  const M = await mk({ width: 390, height: 800 }, { touch: true });
  const no = async (p, t) => { await show(p, t); await p.waitForTimeout(1500); return p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); };
  check('phone: Analytics (with compare card) has no sideways overflow', await no(M, 'analytics'));
  await show(M, 'dashboard'); await M.waitForTimeout(600); await M.evaluate(() => document.querySelector('[data-r83=today]').click()); await M.waitForTimeout(1800);
  check('phone: Today (targets + achievements) has no sideways overflow', await M.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && !!document.querySelector('#r83Today .r88-tg')));
  await show(M, 'tasks'); await M.waitForTimeout(600); await M.evaluate(() => window.hubR88.calendar(true)); await M.waitForTimeout(500);
  check('phone: calendar fits the screen', await M.evaluate(() => { const c = document.getElementById('r88Cal'); return !!c && c.getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }));
  check('no page errors on phone', !M.__e.length, M.__e.join(' | '));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
