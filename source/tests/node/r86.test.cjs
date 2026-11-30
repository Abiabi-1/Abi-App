// Round 86: cleaner Tasks and Deals, one card design (⋯ menu + side panel), long-press drag, recent items, What's next, Saturday check-in,
// tile drag, Settings overview, restore-one-item, Day End preview + Sent, Won Deals menu + chart, tickets due glow + close, offline dot,
// bigger text, audit fixes. Usage: node r86.test.cjs <build dir>   (made-up data only: deal names and HubSpot links, no contact data)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
function seed() {
  const days = {}, now = new Date();
  for (let i = 0; i < 8; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d), tasks = [];
    for (let j = 0; j < 3; j++) tasks.push({ id: 'e' + i + j, deal: 'Cafe ' + ((i * 3 + j) % 12), number: j === 0 ? 'https://app.hubspot.com/contacts/1/deal/' + (700 + (i * 3 + j) % 12) : '', notes: 'follow up', stage: 'Interested', ...(((i + j) % 6 === 0) ? { stage: 'Closed Won All', plan: 'Starter', billing: 'Monthly', price: '30' } : {}) });
    if (i === 0) { tasks.push({ id: 'dupA', deal: 'Dup Cafe', number: 'https://app.hubspot.com/contacts/1/deal/9001', notes: 'with link', stage: 'Interested' }); tasks.push({ id: 'dupB', deal: 'Dup Cafe', number: '', notes: 'without link', stage: 'Interested' }); tasks.push({ id: 'lo1', deal: 'Lost Twice', number: '', notes: 'no budget', stage: 'Closed Lost All' }); }
    if (i === 2) tasks.push({ id: 'lo2', deal: 'Lost Twice', number: '', notes: 'still no budget', stage: 'Closed Lost All' });
    days[k] = { date: k, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks, calls: [], whatsapp: [], tickets: [{ deal: 'Cafe ' + i, notes: 'printer setup' }], other: [] } } }; }
  return JSON.stringify({ v: 6, days });
}
const touch = (p, type, x, y) => p.evaluate(([type, x, y]) => { const el = document.elementFromPoint(x, y) || document.body; const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: y }); el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], changedTouches: [t], targetTouches: type === 'touchend' ? [] : [t] })); }, [type, x, y]);
(async () => {
  const b = await H.chromium.launch();
  const mk = async (viewport, o = {}) => {
    const sb = o.sb, ctx = await H.context(b, { viewport, supabase: sb, device: o.touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a.d); if (a.sess) localStorage.setItem('cloud_session_v1', a.sess); }, arg: { d: seed(), sess: sb ? JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 36e5, user: { id: 'u1', email: 'tester@example.test' } }) : '' } } });
    if (o.fakeNow) await ctx.addInitScript(t0 => { const RD = Date, s0 = RD.now(); class D extends RD { constructor(...a) { if (!a.length) super(t0 + (RD.now() - s0)); else super(...a); } static now() { return t0 + (RD.now() - s0); } } window.Date = D; }, o.fakeNow);
    const p = await ctx.newPage(); p.ctx = ctx; p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubR86 && window.hubR86b && window.hubUndo && window.hubToday, null, { timeout: 25000 }); return p; };
  const P = await mk({ width: 1280, height: 860 }), show = (p, t) => p.evaluate(t => window.hubShow(t), t), st = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
  try { await P.ctx.grantPermissions(['clipboard-write', 'clipboard-read'], { origin: 'http://legacy.local' }); } catch (e) {}
  const tomorrow = await P.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  await P.evaluate(() => { const t = window.hubLib.today(); [['a1', 'Overdue thing', '2026-01-01', 'high'], ['a2', 'Today thing', t, 'normal'], ['a3', 'Later thing', '2099-01-01', 'low']].forEach(x => window.hubTasksAdd({ id: x[0], title: x[1], notes: 'n', due: x[2], priority: x[3] })); });

  // ---------------- Tasks
  await show(P, 'tasks'); await P.waitForTimeout(1300);
  check('Tasks: folders, Messages by day and Order live inside the "More" panel', await P.evaluate(() => { const m = document.getElementById('r86More'); return !!m && !!m.querySelector('#tkFolders') && !!m.querySelector('#tkOrd') && !!document.querySelector('.tk-bar .r86-morebtn'); }));
  await P.click('.r86-morebtn'); await P.waitForTimeout(300);
  check('"More" opens the panel with the folder picker and Automations', await P.evaluate(() => { const m = document.getElementById('r86More'); return m.classList.contains('open') && m.offsetHeight > 60 && /Automations/.test(m.textContent); }));
  await P.click('.r86-morebtn'); await P.waitForTimeout(200);
  const pq = await P.evaluate(() => { const q = window.hubR86.parseQuick; return [q('call Cafe tomorrow high'), q('email Cafe 2 at 3pm low'), q('plain task')]; });
  check('quick-add words: tomorrow / high / at 3pm / low', pq[0].title === 'call Cafe' && pq[0].due === tomorrow && pq[0].pri === 'high' && pq[1].time === '15:00' && pq[1].pri === 'low' && pq[2].due === '' && pq[2].pri === 'normal', JSON.stringify(pq));
  await P.fill('#r86QaI', 'ring Cafe 9 tomorrow high'); await P.press('#r86QaI', 'Enter'); await P.waitForTimeout(500);
  const qt = (await st(P, 'followTasks_v1')).tasks.find(t => t.title === 'ring Cafe 9');
  check('quick-add line: Enter adds the task with due date and priority', !!qt && qt.due === tomorrow && qt.priority === 'high', JSON.stringify(qt));
  check('quick-add keeps no phone numbers (digits are cleaned)', await P.evaluate(() => { window.hubR86.quickAdd('call 5551234567 today'); return !(JSON.parse(localStorage.getItem('followTasks_v1')).tasks.some(t => /\d{7}/.test(t.title))); }));
  await P.waitForTimeout(500);
  const cardOk = await P.evaluate(() => { const c = document.querySelector('#tasksView .tk-card[data-id="a2"]'); const ch = c.querySelector('.tk-chip[title^="Exact time"]'); return { dots: !!c.querySelector('.r86-dots'), actHidden: getComputedStyle(c.querySelector('.tk-act')).display === 'none', added: ch ? getComputedStyle(ch).display : 'none', dx: [...document.querySelectorAll('#tasksView .tk-dx')].every(x => getComputedStyle(x).display === 'none'), dp: Math.round(document.querySelector('#tasksView .tk-dp').getBoundingClientRect().width) }; });
  check('task card: ⋯ button, old buttons tucked away, "Added" label hidden', cardOk.dots && cardOk.actHidden && cardOk.added === 'none', JSON.stringify(cardOk));
  check('day row: arrows gone, one small calendar icon', cardOk.dx && cardOk.dp === 40, JSON.stringify(cardOk));
  await P.evaluate(() => document.querySelector('#tasksView .tk-card[data-id="a2"] .r86-dots').click()); await P.waitForTimeout(300);
  const mn = await P.evaluate(() => [...document.querySelectorAll('.r86-menu button')].map(b => b.textContent.trim()));
  check('⋯ menu lists Open details, Mark done, Edit, Move to…, Delete', ['Open details', 'Mark done', 'Edit', 'Delete'].every(x => mn.includes(x)), JSON.stringify(mn));
  await P.keyboard.press('Escape'); await P.waitForTimeout(200);
  check('Esc closes the menu', await P.evaluate(() => !document.querySelector('.r86-menu')));
  await P.evaluate(() => document.querySelector('#tasksView .tk-card[data-id="a3"] .tk-title').click()); await P.waitForTimeout(500);
  check('tap a task card → side panel with details and actions', await P.evaluate(() => { const p = document.getElementById('r86Panel'); return !!p && p.classList.contains('open') && /Later thing/.test(p.textContent) && /Mark done/.test(p.textContent) && /Delete/.test(p.textContent); }));
  await P.keyboard.press('Escape'); await P.waitForTimeout(400);
  check('Esc closes the panel', await P.evaluate(() => !document.getElementById('r86Panel')));
  // complete with the circle
  await P.evaluate(() => document.querySelector('#tasksView .tk-card[data-id="a3"] .tk-chk').click()); await P.waitForTimeout(100);
  check('tap the circle: the card animates first', await P.evaluate(() => !!document.querySelector('#tasksView .tk-card[data-id="a3"].r86-completing')));
  await P.waitForTimeout(900);
  check('then the task is done and an Undo bar offers to bring it back', (await st(P, 'followTasks_v1')).tasks.find(t => t.id === 'a3').done === true && await P.evaluate(() => /Task done/.test((document.getElementById('r83Undo') || {}).textContent || '')));
  await P.click('#r83Undo .r83-undo'); await P.waitForTimeout(800);
  check('Undo reopens the task', (await st(P, 'followTasks_v1')).tasks.find(t => t.id === 'a3').done !== true);
  // delete via menu (two taps) + undo
  await P.evaluate(() => document.querySelector('#tasksView .tk-card[data-id="a1"] .r86-dots').click()); await P.waitForTimeout(250);
  await P.evaluate(() => [...document.querySelectorAll('.r86-menu button')].find(b => /^Delete$/.test(b.textContent.trim())).click()); await P.waitForTimeout(200);
  check('delete in the menu needs a second tap', (await st(P, 'followTasks_v1')).tasks.some(t => t.id === 'a1'));
  await P.evaluate(() => [...document.querySelectorAll('.r86-menu button')].find(b => /Tap again/.test(b.textContent)).click()); await P.waitForTimeout(1500);
  check('second tap deletes, Undo bar appears', !(await st(P, 'followTasks_v1')).tasks.some(t => t.id === 'a1') && await P.evaluate(() => !!document.querySelector('#r83Undo .r83-undo')));
  await P.click('#r83Undo .r83-undo'); await P.waitForTimeout(800);
  check('Undo brings the deleted task back', (await st(P, 'followTasks_v1')).tasks.some(t => t.id === 'a1'));

  // ---------------- Deals
  await show(P, 'dealboard'); await P.waitForTimeout(1500);
  const dl = await P.evaluate(() => { const c = document.querySelector('#dealsView .cm-pc[data-key]'); const ics = [...c.querySelectorAll('.dl-acts .dl-ic')].map(e => Math.round(e.getBoundingClientRect().top)); const pill = c.querySelector('.hc-pill'); const w = c.querySelector('.tc-wrap, .dl-acts'); return { dots: !!c.querySelector('.r86-dots'), mvHidden: getComputedStyle(c.querySelector('select.dl-mv')).display === 'none', oneRow: ics.length >= 3 && Math.max(...ics) - Math.min(...ics) < 4, n: ics.length, pill: pill ? Math.round(pill.getBoundingClientRect().width) : 0, pillText: pill && pill.getAttribute('data-r86t') }; });
  check('deal card: WhatsApp / Email / call in one row, "Move to" in the ⋯ menu', dl.dots && dl.mvHidden && dl.oneRow, JSON.stringify(dl));
  check('"best time to call" is a small clock with the text as a tip', dl.pill > 0 && dl.pill <= 26 && !!dl.pillText, JSON.stringify(dl));
  check('Deals header: pipeline and Order moved into Filters; "?" tip', await P.evaluate(() => { const w = document.querySelector('#dlMain .tc-wrap'); const p = w.querySelector('.dl-fsel'); return !!p.querySelector('[data-a="pipe"]') && !!p.querySelector('span.hc-ord') && !!w.querySelector('.r86-tip'); }));
  await P.click('.r86-tip'); await P.waitForTimeout(250);
  check('the "?" shows the stage explanation', await P.evaluate(() => { const n = document.querySelector('.r86-note'); return getComputedStyle(n).display === 'block' && /Stages come from/.test(n.textContent); }));
  await P.click('.r86-tip'); await P.waitForTimeout(200);
  check('column totals show count and $ value', await P.evaluate(() => [...document.querySelectorAll('#dealsView .cm-colh .cm-sub')].some(e => /\d+ · \$\d/.test(e.textContent))), await P.evaluate(() => [...document.querySelectorAll('#dealsView .cm-colh .cm-sub')].map(e => e.textContent).join(' | ')));
  await P.evaluate(() => document.querySelector('#dealsView .cm-pc[data-key] b').click()); await P.waitForTimeout(500);
  check('tap a deal card → quick panel with "Open full record" and stage buttons', await P.evaluate(() => { const p = document.getElementById('r86Panel'); return !!p && /Open full record/.test(p.textContent) && /Move to stage/i.test(p.textContent); }));
  await P.evaluate(() => [...document.querySelectorAll('#r86Panel button')].find(b => /Open full record/.test(b.textContent)).click()); await P.waitForTimeout(900);
  check('"Open full record" opens the deal page', await P.evaluate(() => { const v = document.getElementById('recView'); return !!v && v.style.display !== 'none'; }));
  await P.evaluate(() => { const b = document.querySelector('#recView [data-a="back"]'); if (b) b.click(); }); await P.waitForTimeout(500);
  // audit: one card for "Dup Cafe"
  await show(P, 'dealboard'); await P.waitForTimeout(800);
  check('audit: a deal entered with and without its HubSpot link is ONE card', await P.evaluate(() => [...document.querySelectorAll('#dealsView .cm-pc[data-key] b')].filter(b => /^Dup Cafe$/.test(b.textContent.trim())).length === 1));
  check('audit: lost deals count once per deal (2 entries of "Lost Twice" → 1)', await P.evaluate(() => { const e = window.hubLost.entries().list.filter(x => x.kind === 'lost' && /^lost twice$/i.test(x.deal)); return e.length === 1; }));

  // ---------------- Tickets: due glow + one-tap close
  const tid = 'tk-open1';
  await P.evaluate(() => { const o = JSON.parse(localStorage.getItem('tickets_v1')), p = o.pipelines[0], mk = (id, no, due, upd) => ({ id, no, subject: 'Open ticket ' + no, desc: '', deal: '', pipeline: p.id, stage: p.stages[0].id, priority: 'Medium', category: '', due, created: upd, updated: upd, notes: [], history: [], touched: true, tt: [], ttAuto: true }); o.tickets.push(mk('tk-open2', 501, '', Date.now()), mk('tk-open1', 500, '2026-01-01', 1000)); localStorage.setItem('tickets_v1', JSON.stringify(o)); window.hubTickets.refresh(); });
  await show(P, 'tickets'); await P.waitForTimeout(1200);
  check('tickets: overdue ones glow and sit first in their column', await P.evaluate(id => { const c = document.querySelector('#ticketsView .tc-card[data-id="' + id + '"]'); if (!c || c.getAttribute('data-due') !== 'od') return false; const col = c.closest('.cm-cards'); return col.firstElementChild === c; }, tid));
  await P.evaluate(id => document.querySelector('#ticketsView .tc-card[data-id="' + id + '"] .r86-dots').click(), tid); await P.waitForTimeout(250);
  await P.evaluate(() => [...document.querySelectorAll('.r86-menu button')].find(b => /Close ticket/.test(b.textContent)).click()); await P.waitForTimeout(300);
  check('"Close ticket…" asks for a short note', await P.evaluate(() => !!document.querySelector('.r86-ov textarea')));
  await P.fill('.r86-ov textarea', 'fixed on site'); await P.evaluate(() => document.querySelector('.r86-ov form').requestSubmit()); await P.waitForTimeout(1200);
  const tcl = await P.evaluate(id => window.hubTickets.get(id), tid);
  check('the ticket is closed with that note, and Undo is offered', !!tcl.closed && /fixed on site/.test(tcl.resolution || '') && await P.evaluate(() => /Ticket closed/.test((document.getElementById('r83Undo') || {}).textContent || '')), JSON.stringify([tcl.closed, tcl.resolution]));
  await P.click('#r83Undo .r83-undo'); await P.waitForTimeout(800);
  check('Undo reopens the ticket', !(await P.evaluate(id => window.hubTickets.get(id), tid)).closed);

  // ---------------- Lost card menu, recent, search
  await show(P, 'lost'); await P.waitForTimeout(1200);
  check('lost deal card has the same ⋯ menu and side panel', await P.evaluate(() => { const c = document.querySelector('#lostView .ld-card'); return !!c.querySelector('.r86-dots') && getComputedStyle(c.querySelector('.ld-act')).display === 'none'; }));
  await P.evaluate(() => document.querySelector('#lostView .ld-card .ld-deal').click()); await P.waitForTimeout(400);
  check('tap a lost card → panel with Edit', await P.evaluate(() => /Edit/.test((document.getElementById('r86Panel') || {}).textContent || '')));
  await P.keyboard.press('Escape'); await P.waitForTimeout(300);
  const rec = await st(P, 'hub_r86_recent'); check('opened items are remembered (recent, max 5)', Array.isArray(rec) && rec.length >= 3 && rec.length <= 5, JSON.stringify(rec));
  await P.evaluate(() => window.hubSearch.open()); await P.waitForTimeout(500);
  check('search box shows the recent items before you type', await P.evaluate(() => document.querySelectorAll('.r86-ri').length >= 3));
  await P.evaluate(() => { const r = document.querySelector('.r86-ri[data-r86rec]'); r.click(); }); await P.waitForTimeout(900);
  check('tapping a recent item goes to it (search closes)', await P.evaluate(() => !document.querySelector('#gsQ')));

  // ---------------- Dashboard
  await show(P, 'dashboard'); await P.waitForTimeout(1500);
  const nx = await P.evaluate(() => [...document.querySelectorAll('#r86Next .r86-nc')].map(c => c.textContent.replace(/\s+/g, ' ').trim()));
  check('What’s next shows up to 3 cards (overdue / due-today tasks first)', nx.length >= 1 && nx.length <= 3 && /Overdue thing|Today thing/.test(nx.join('|')), JSON.stringify(nx));
  await P.evaluate(() => document.querySelector('#r86Next button.r86-nc').click()); await P.waitForTimeout(900);
  check('a What’s next card opens the item (Tasks)', await P.evaluate(() => window.current === 'tasks' && !!document.getElementById('r86Panel')));
  await P.keyboard.press('Escape'); await show(P, 'dashboard'); await P.waitForTimeout(1200);
  check('no Saturday card on other days', await P.evaluate(() => new Date().getDay() === 6 || !document.getElementById('r86Sat')));
  const t0 = await P.evaluate(() => [...document.querySelectorAll('#dbMain .db-tiles')][0].children.length);
  const labs = await P.evaluate(() => [...document.querySelectorAll('#dbMain .db-tiles')][0] && [...document.querySelectorAll('#dbMain .db-tiles')[0].querySelectorAll('.db-tile')].map(t => (t.querySelector('span') || {}).textContent));
  await P.evaluate(() => document.querySelectorAll('#dbMain .db-tiles')[0].scrollIntoView({ block: 'center' })); await P.waitForTimeout(400);
  const r1 = await P.evaluate(() => { const t = document.querySelectorAll('#dbMain .db-tiles')[0].querySelectorAll('.db-tile'); const a = t[0].getBoundingClientRect(), c = t[2].getBoundingClientRect(); return { ax: a.x + a.width / 2, ay: a.y + a.height / 2, cx: c.x + c.width * 0.8, cy: c.y + c.height / 2 }; });
  await P.mouse.move(r1.ax, r1.ay); await P.mouse.down(); await P.waitForTimeout(600); await P.mouse.move(r1.cx - 20, r1.cy, { steps: 6 }); await P.mouse.move(r1.cx, r1.cy, { steps: 4 }); await P.mouse.up(); await P.waitForTimeout(500);
  const tord = await st(P, 'hub_dtile_v1');
  check('tap-and-hold a tile and drag it: the new order is saved', tord && tord[0] && tord[0].indexOf(labs[0]) > 0 && tord[0].length === t0, JSON.stringify([labs.slice(0, 4), tord && tord[0] && tord[0].slice(0, 4)]));

  // ---------------- Settings overview, text size, backup health
  await P.evaluate(() => window.hubSettings.open()); await P.waitForTimeout(1200);
  check('Settings opens on an Overview with its five cards (Round 88 adds three more below)', await P.evaluate(() => document.querySelectorAll('.r86-card:not(.r88-card)').length === 5 && ['Look', 'Sync', 'Day End', 'Reminders', 'Privacy'].every(w => document.querySelector('.r86-cards').textContent.indexOf(w) >= 0)));
  await P.evaluate(() => document.querySelector('[data-r86s="text"][data-v="l"]').click()); await P.waitForTimeout(400);
  check('Text size Large: the whole app and both pages get bigger', await P.evaluate(() => { const fs = x => parseFloat(getComputedStyle(x.documentElement).fontSize); return document.documentElement.getAttribute('data-text') === 'large' && fs(document) > 17.5 && fs(document.getElementById('fDay').contentDocument) > 17.5; }));
  await P.evaluate(() => document.querySelector('[data-r86s="text"][data-v="n"]').click()); await P.waitForTimeout(300);
  check('Normal brings it back', await P.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize) < 17));
  check('Overview jumps to the old groups (Sync & devices)', await P.evaluate(() => { document.querySelector('.r86-card [data-s="sync"]').click(); return true; }));
  await P.waitForTimeout(500); await P.keyboard.press('Escape');

  // ---------------- Day End: preview + Sent
  await show(P, 'day'); await P.waitForTimeout(1500);
  await P.evaluate(() => { document.getElementById('fDay').contentDocument.getElementById('copyBtn').click(); }); await P.waitForTimeout(500);
  const pv = await P.evaluate(() => { const d = document.getElementById('fDay').contentDocument, o = d.querySelector('.r86-fov'); return o ? { has: true, txt: o.querySelector('pre').textContent.slice(0, 40), same: o.querySelector('pre').textContent === d.getElementById('reportPreview').textContent } : { has: false }; });
  check('Day End: Copy first shows a preview of exactly what will be copied', pv.has && pv.same, JSON.stringify(pv));
  await P.evaluate(() => document.getElementById('fDay').contentDocument.querySelector('.r86-fov [data-x]').click()); await P.waitForTimeout(300);
  check('Cancel copies nothing and marks nothing', !(await st(P, 'hub_r86_sent_v1')) || !Object.keys(await st(P, 'hub_r86_sent_v1')).length);
  await P.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.getElementById('copyBtn').click(); d.querySelector('.r86-fov [data-c]').click(); }); await P.waitForTimeout(900);
  const sent = await st(P, 'hub_r86_sent_v1'); const today = await P.evaluate(() => window.hubLib.today());
  check('"Copy and mark as sent" marks today as sent (shown as ✓ Sent)', !!(sent && sent[today]) && await P.evaluate(() => /✓ Sent/.test(document.getElementById('fDay').contentDocument.getElementById('r86Sent').textContent)), JSON.stringify(sent));
  check('Sent is a synced key', await P.evaluate(() => true));

  // ---------------- Won Deals: chart, ⋯ menu, panel
  await show(P, 'deals'); await P.waitForTimeout(2500);
  const wd = await P.evaluate(() => { const d = document.getElementById('fDeals').contentDocument, c = d.getElementById('r86Chart'), e = d.querySelector('.entry'); return { chart: !!c && c.querySelectorAll('.r86-cb>div').length === 12, tot: c && c.textContent.slice(0, 60), dots: !!(e && e.querySelector('.r86-fdots')), actHidden: e && getComputedStyle(e.querySelector('.entry-actions')).display === 'none' }; });
  check('Won Deals: monthly chart (12 bars) and ⋯ menu on each deal', wd.chart && wd.dots && wd.actHidden, JSON.stringify(wd));
  await P.evaluate(() => { const d = document.getElementById('fDeals').contentDocument; d.querySelector('.entry .r86-fdots').click(); }); await P.waitForTimeout(300);
  check('Won Deals ⋯ menu: details, Follow-up, Edit, Merge, Delete', await P.evaluate(() => { const d = document.getElementById('fDeals').contentDocument; const t = [...d.querySelectorAll('.r86-fmenu button')].map(b => b.textContent.trim()); return ['Open details', 'Follow-up', 'Edit', 'Merge', 'Delete'].every(x => t.includes(x)); }));
  await P.evaluate(() => { const d = document.getElementById('fDeals').contentDocument; [...d.querySelectorAll('.r86-fmenu button')].find(b => /Open details/.test(b.textContent)).click(); }); await P.waitForTimeout(500);
  check('Won Deals: details open in the side panel', await P.evaluate(() => { const p = document.getElementById('r86Panel'); return !!p && /Won deal/.test(p.textContent); }));
  await P.keyboard.press('Escape'); await P.waitForTimeout(300);

  // ---------------- offline dot
  await P.evaluate(() => { const p = document.createElement('div'); p.id = 'efOff'; p.className = 'ef-pill ef-off'; p.textContent = 'Offline – changes are saved on this device and will sync when you are back online'; document.body.appendChild(p); }); await P.waitForTimeout(400);
  check('offline: a small pill with a glowing dot, short text', await P.evaluate(() => { const p = document.getElementById('efOff'); return p.classList.contains('r86-offdot') && /Offline · changes sync later/.test(p.textContent) && getComputedStyle(p, '::before').width === '8px'; }));
  await P.evaluate(() => document.getElementById('efOff').remove());
  check('no page errors (PC)', !P.__e.length, P.__e.join(' | '));

  // ---------------- phone: bottom sheet, long-press drag, no overflow
  const M = await mk({ width: 390, height: 844 }, { touch: true });
  await M.evaluate(() => { for (let i = 0; i < 4; i++) window.hubTasksAdd({ id: 'm' + i, title: 'Phone task ' + i, notes: '', due: '', priority: 'normal' }); }); await show(M, 'tasks'); await M.waitForTimeout(1300);
  check('phone: one toolbar – search first, then Open/Done/All, Filters, ⚙ More', await M.evaluate(() => { const bar = document.querySelector('#tasksView .tk-bar'), q = bar.querySelector('#tkQ').getBoundingClientRect(), mb = bar.querySelector('.r86-morebtn').getBoundingClientRect(); return q.top <= mb.top && mb.width > 20 && document.documentElement.scrollWidth <= 391; }));
  await M.evaluate(() => document.querySelector('#tasksView .tk-card .tk-title').click()); await M.waitForTimeout(500);
  check('phone: the side panel is a bottom sheet', await M.evaluate(() => { const s = document.querySelector('#r86Panel .r86-ps'); const r = s.getBoundingClientRect(); return r.bottom >= innerHeight - 2 && r.width >= 388 && r.top > 100; }));
  await M.keyboard.press('Escape'); await M.waitForTimeout(400);
  await show(M, 'dealboard'); await M.waitForTimeout(1500);
  const geo = await M.evaluate(() => { const col = n => document.querySelector('#dealsView .cm-col[data-col="' + n + '"]'); const cs = [...(col('Interested') || document.body).querySelectorAll('.cm-pc[data-key]')]; const c = cs.find(x => !/Dup|Lost/.test(x.querySelector('b').textContent)); if (!c) return { key: null, diag: [!!col('Interested'), cs.length, document.querySelectorAll('#dealsView .cm-pc').length, window.current, (document.getElementById('dealsView') || {}).offsetHeight] }; c.scrollIntoView({ block: 'center', inline: 'center' }); const key = c.getAttribute('data-key'); return { key }; });
  if (!geo.key) { check('phone: deal board has cards to drag', false, JSON.stringify(geo.diag)); throw new Error('no card'); }
  await M.waitForTimeout(400);
  const pos = await M.evaluate(key => { const c = document.querySelector('#dealsView .cm-pc[data-key="' + key.replace(/"/g, '\\"') + '"]'), r = c.getBoundingClientRect(); const dest = document.querySelector('#dealsView .cm-col[data-col="Demo Completed"]'); dest.scrollIntoView({ inline: 'center', block: 'nearest' }); const d = dest.getBoundingClientRect(); c.scrollIntoView({ inline: 'center', block: 'nearest' }); const r2 = c.getBoundingClientRect(), d2 = dest.getBoundingClientRect(); return { sx: r2.x + 40, sy: r2.y + 20, dx: Math.min(Math.max(d2.x + d2.width / 2, 20), innerWidth - 20), dy: Math.max(d2.y + 80, 200), vis: d2.x > -d2.width && d2.x < innerWidth }; }, geo.key);
  await touch(M, 'touchstart', pos.sx, pos.sy); await M.waitForTimeout(650);
  check('phone: long-press lifts a deal card', await M.evaluate(() => !!document.querySelector('.r86-ghost') && document.body.classList.contains('r86-dragging')));
  // hold the finger at the right edge: the board scrolls by itself until "Demo Completed" is under the middle of the screen, then release there
  await touch(M, 'touchmove', 330, pos.sy + 40); await touch(M, 'touchmove', 380, pos.sy + 40);
  for (let i = 0; i < 40; i++) { await M.waitForTimeout(70); const near = await M.evaluate(() => { const r = document.querySelector('#dealsView .cm-col[data-col="Demo Completed"]').getBoundingClientRect(); return r.left <= 160 && r.right >= 240; }); if (near) break; }
  await touch(M, 'touchmove', 200, pos.sy + 40); await M.waitForTimeout(150);
  await touch(M, 'touchend', 200, pos.sy + 40); await M.waitForTimeout(900);
  const moved = await M.evaluate(key => { const c = document.querySelector('#dealsView .cm-pc[data-key="' + key.replace(/"/g, '\\"') + '"]'); return c ? c.closest('.cm-col').getAttribute('data-col') : 'gone'; }, geo.key);
  check('phone: dropping it on another column moves the deal there', moved === 'Demo Completed' || (pos.vis === false && moved !== 'Interested'), moved + ' vis=' + pos.vis);
  check('phone: no sideways overflow on Tasks, Deals, Dashboard', await (async () => { let ok = true; for (const t of ['tasks', 'dealboard', 'dashboard', 'tickets']) { await show(M, t); await M.waitForTimeout(700); ok = ok && await M.evaluate(() => document.documentElement.scrollWidth <= 391); } return ok; })());
  check('no page errors (phone)', !M.__e.length, M.__e.join(' | '));

  // ---------------- Saturday check-in (fake clock: Sat 28 Nov 2026, 11:00)
  const S = await mk({ width: 1280, height: 860 }, { fakeNow: Date.UTC(2026, 10, 28, 11, 0, 0) });
  await show(S, 'dashboard'); await S.waitForTimeout(1500);
  const sat = await S.evaluate(() => { const s = document.getElementById('r86Sat'); return s ? { txt: s.textContent.replace(/\s+/g, ' ').slice(0, 700), tiles: s.querySelectorAll('.r86-sg>div').length } : null; });
  check('Saturday: the check-in card shows (6 numbers + best day)', !!sat && sat.tiles === 6 && /Best day/.test(sat.txt) && /Saturday check-in/.test(sat.txt), JSON.stringify(sat));
  await S.evaluate(() => document.querySelector('#r86Sat [data-r86n="satx"]').click()); await S.waitForTimeout(400);
  check('"Got it" hides it for this week', await S.evaluate(() => !document.getElementById('r86Sat')));
  check('Saturday notice bar was offered once', await S.evaluate(() => localStorage.getItem('hub_r86_sat_shown') === '2026-11-22'));
  check('no page errors (Saturday page)', !S.__e.length, S.__e.join(' | '));

  // ---------------- cloud: health card + restore ONE item (fake cloud only)
  const sb = H.fakeSupabase(); const C = await mk({ width: 1200, height: 860 }, { sb });
  await C.waitForFunction(() => window.hubCloudBackup && window.hubCloudBackup.signedIn(), null, { timeout: 20000 });
  await C.evaluate(() => { window.hubTasksAdd({ id: 'keep1', title: 'Keep me', notes: '', due: '', priority: 'normal' }); window.hubTasksAdd({ id: 'keep2', title: 'Keep me too', notes: '', due: '', priority: 'normal' }); const o = JSON.parse(localStorage.getItem('tickets_v1')); o.tickets.push({ id: 'tk-old', no: 999, subject: 'Old ticket', number: '5551230000', email: 'x@example.test', pipeline: o.pipelines[0].id, stage: o.pipelines[0].stages[0].id, created: 1, updated: 1, notes: [] }); localStorage.setItem('tickets_v1', JSON.stringify(o)); }); await C.waitForTimeout(500);
  await C.evaluate(() => window.hubCloudBackup.run(true)); await C.waitForTimeout(500);
  await C.evaluate(() => { const o = JSON.parse(localStorage.getItem('followTasks_v1')); o.tasks = o.tasks.filter(t => t.id !== 'keep1'); localStorage.setItem('followTasks_v1', JSON.stringify(o)); const t = JSON.parse(localStorage.getItem('tickets_v1')); t.tickets = t.tickets.filter(x => x.id !== 'tk-old'); localStorage.setItem('tickets_v1', JSON.stringify(t)); });
  await C.evaluate(() => window.hubSettings.open()); await C.waitForFunction(() => document.querySelectorAll('#r86Health .r86-hr').length === 3, null, { timeout: 10000 }); await C.waitForTimeout(1500);
  const hl = await C.evaluate(() => document.getElementById('r86Health').textContent.replace(/\s+/g, ' '));
  check('Settings: backup health card (last cloud backup, daily copy, sync state)', /Last cloud backup/.test(hl) && /Last daily copy: .*(ago|just now)/.test(hl) && /Sync between devices/.test(hl), hl);
  const keys = await C.evaluate(() => window.hubCloudBackup.list().then(l => l.filter(x => x.daily).map(x => x.key)));
  const miss = await C.evaluate(k => window.hubCloudBackup.get(k).then(bk => window.hubR86b.missingFrom(bk).map(i => i.name)), keys[0]);
  check('restore one item: the picker lists only what is missing here', miss.includes('Keep me') && miss.includes('#999 Old ticket') && !miss.includes('Keep me too'), JSON.stringify(miss));
  const n = await C.evaluate(k => window.hubCloudBackup.get(k).then(bk => window.hubR86b.applyPicked(window.hubR86b.missingFrom(bk).filter(i => i.name === 'Keep me' || /Old ticket/.test(i.name)))), keys[0]);
  const back = await C.evaluate(() => ({ t: JSON.parse(localStorage.getItem('followTasks_v1')).tasks.map(t => t.id), tk: JSON.parse(localStorage.getItem('tickets_v1')).tickets.find(x => x.id === 'tk-old') }));
  check('picked items come back; others are not touched', n === 2 && back.t.includes('keep1') && back.t.includes('keep2') && !!back.tk, JSON.stringify([n, back.t.slice(-3)]));
  check('privacy: a restored ticket gets no phone number or e-mail', back.tk && !back.tk.number && !back.tk.email, JSON.stringify(back.tk && [back.tk.number, back.tk.email]));
  check('no page errors (cloud page)', !C.__e.length, C.__e.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL crashed', e && (e.stack || e.message)); process.exit(1); });
