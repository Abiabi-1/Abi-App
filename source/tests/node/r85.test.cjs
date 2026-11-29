// Round 85: one design everywhere – sliding pill, shades for card edges, rings = bars, Today extras, keyboard, sticky header, spinner,
// pop-up / frame styles, no sideways overflow on phones. Usage: node r85.test.cjs <build dir>   (made-up data, no contact data)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
function seed() { const days = {}, now = new Date(); for (let i = 0; i < 6; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d); days[k] = { date: k, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [0, 1, 2, 3].map(j => ({ deal: 'Cafe ' + (i * 4 + j), number: '', notes: 'note', stage: j === 3 ? 'Closed Lost All' : 'Interested' })), calls: [], whatsapp: [], tickets: [{ deal: 'Cafe ' + i, notes: 'printer setup' }], other: [] } } }; } return JSON.stringify({ v: 6, days }); }
(async () => {
  const b = await H.chromium.launch();
  const mk = async viewport => { const ctx = await H.context(b, { viewport, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a); }, arg: seed() } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const s = p.getByText('Use this device only for now'); if (await s.count()) { await s.first().click().catch(() => {}); await p.waitForTimeout(2000); }
    await p.waitForFunction(() => window.hubShow && window.hubR85 && window.hubToday, null, { timeout: 20000 }); return p; };
  const P = await mk({ width: 1280, height: 860 }), show = (p, t) => p.evaluate(t => window.hubShow(t), t);
  await P.evaluate(() => { [['h', 'high'], ['n', 'normal'], ['l', 'low']].forEach(x => window.hubTasksAdd({ id: 'p' + x[0], title: 'Task ' + x[1], due: '', priority: x[1] })); });

  // 1. sliding pill
  await show(P, 'tickets'); await P.waitForTimeout(1200);
  const pill = async () => P.evaluate(() => { const h = [...document.querySelectorAll('#ticketsView .tc-seg.r85-has')].find(x => x.querySelector('[data-a="mode"]')); if (!h) return null; const p = h.querySelector('.r85-pill'), a = [...h.children].find(c => c.classList.contains('on')); return { pw: Math.round(parseFloat(p.style.width)), aw: a.offsetWidth, x: p.style.transform, ax: a.offsetLeft }; });
  const p1 = await pill();
  check('a glowing pill sits under the chosen toggle', p1 && p1.pw === p1.aw && p1.x.indexOf(p1.ax + 'px') > 0, JSON.stringify(p1));
  await P.evaluate(() => document.querySelector('#ticketsView [data-a="mode"][data-v="list"]').click()); await P.waitForTimeout(700);
  const p2 = await pill(); check('it moves to the new choice (Board → List)', p2 && p2.x !== p1.x && p2.x.indexOf(p2.ax + 'px') > 0, JSON.stringify(p2));
  // 7. shades of the app colour
  const sh = await P.evaluate(() => { const cs = getComputedStyle(document.documentElement); return [cs.getPropertyValue('--r85-s100'), cs.getPropertyValue('--r85-s15')]; });
  check('stage shades come from the palette (bright ≠ dim)', sh[0].trim() && sh[0] !== sh[1], JSON.stringify(sh));
  await P.evaluate(() => document.querySelector('#ticketsView [data-a="mode"][data-v="board"]').click()); await P.waitForTimeout(600);
  const st = await P.evaluate(() => { const c = document.querySelector('#ticketsView [data-stg]'); return c ? getComputedStyle(c).getPropertyValue('--tone-rgb').trim() : ''; });
  check('ticket / deal stage colours use those shades (no green/blue/amber)', st && !/^(74,222,128|96,165,250|251,191,36)$/.test(st.replace(/\s/g, '')), st);
  await show(P, 'tasks'); await P.waitForTimeout(1000);
  const ed = await P.evaluate(() => ['ph', 'pn', 'pl'].map(id => { const c = document.querySelector('#tasksView .tk-card[data-id="' + id + '"]'); return c && c.getAttribute('data-r85pri') + ':' + getComputedStyle(c).borderLeftColor; }));
  check('task cards get a left edge by priority (high brightest)', ed.every(Boolean) && ed[0].startsWith('high') && ed[2].startsWith('low') && ed[0].split(':')[1] !== ed[2].split(':')[1], JSON.stringify(ed));
  check('task groups have a glowing dot', await P.evaluate(() => { const g = document.querySelector('#tasksView .tk-g'); return !!g && getComputedStyle(g, '::before').width === '8px'; }));
  // 6. rings = bars
  await show(P, 'analytics'); await P.waitForTimeout(1500);
  const rg = await P.evaluate(() => { const c = [...document.querySelectorAll('#analyticsView .an-c')].find(c => /^Goals$/.test((c.querySelector('.an-ch b') || {}).textContent || '')); if (!c) return null; const r = [...c.querySelectorAll('.r85-ring b')].map(b => b.textContent), t = c.textContent.replace(/\s+/g, ' '); return { r, today: (/Entries today ?(\d+) ?\/ ?(\d+)/.exec(t.split('Entries today').slice(-1)[0] ? t : '') || [])[0], t: t.slice(0, 400) }; });
  check('Analytics goals show 3 rings with the same numbers as the bars', rg && rg.r.length === 3 && rg.t.indexOf(rg.r[1].replace('/', ' / ')) >= 0, JSON.stringify(rg && rg.r));
  // 13. lost header count line
  await show(P, 'lost'); await P.waitForTimeout(1000);
  check('Lost Deals header has the count line', /\d+ lost · \d+ churned/.test(await P.evaluate(() => (document.querySelector('#lostView .r85-cnt') || {}).textContent || '')));
  // 24–26. Today extras
  await show(P, 'dashboard'); await P.waitForTimeout(800); await P.evaluate(() => document.querySelector('#r83Sub [data-r83=today]').click()); await P.waitForTimeout(1200);
  const tx = await P.evaluate(() => { const w = document.querySelector('.r85-week'); return { flame: !!document.querySelector('#r83Today .r83-chip .r85-flame'), bars: w ? w.children.length : 0, first: w ? w.children[0].textContent : '', todayIdx: w ? [...w.children].findIndex(c => c.classList.contains('td')) : -1, dow: new Date().getDay() }; });
  check('streak flame shows', tx.flame);
  check('week strip: 7 bars, Sunday first, today in its place', tx.bars === 7 && tx.first === 'S' && tx.todayIdx === tx.dow, JSON.stringify(tx));
  await P.evaluate(() => { localStorage.setItem('hub_goals_v1', JSON.stringify({ day: 3, week: 150, month: 10 })); localStorage.removeItem('hub_r85_tgt'); });
  await P.waitForFunction(() => [...document.querySelectorAll('.r83-bar')].some(b => /Target reached/.test(b.textContent)), null, { timeout: 30000 }).catch(() => {});
  check('"Target reached" banner once the daily target is met', await P.evaluate(() => [...document.querySelectorAll('.r83-bar')].some(b => /Target reached/.test(b.textContent)) && localStorage.getItem('hub_r85_tgt') === window.hubLib.today()));
  // 17. count-up animates numbers
  await P.click('#r83Sub [data-r83=overview]'); await P.waitForTimeout(300); await P.evaluate(() => { window.__cu = []; const w = document.getElementById('r83Week'); new MutationObserver(() => { const b = w.querySelectorAll('.r83-wkg b')[2]; if (b) window.__cu.push(b.textContent); }).observe(w, { childList: true, characterData: true, subtree: true }); });
  await P.evaluate(() => { const o = JSON.parse(localStorage.getItem('dayEndReport_v6')); const k = window.hubLib.today(); for (let i = 0; i < 12; i++) o.days[k].hours['10:00'].tasks.push({ deal: 'Extra ' + i, notes: 'x', stage: 'Interested' }); localStorage.setItem('dayEndReport_v6', JSON.stringify(o)); window.dispatchEvent(new StorageEvent('storage', { key: 'dayEndReport_v6' })); });
  await P.waitForTimeout(1500);
  check('numbers count up when they change (several steps, ends on the real value)', await P.evaluate(() => { const r = document.querySelectorAll('#r83Week .r83-wkg b'); const v = new Set(window.__cu); return v.size >= 3 && window.__cu[window.__cu.length - 1] === r[2].textContent; }), await P.evaluate(() => JSON.stringify(window.__cu.slice(-8))));
  // 27. keyboard
  await P.keyboard.press('5'); await P.waitForTimeout(600);
  check('key 5 opens Tasks', await P.evaluate(() => window.current === 'tasks'));
  await P.evaluate(() => { const b = [...document.querySelectorAll('#tasksView button')].find(b => /New task/.test(b.textContent)); b.click(); }); await P.waitForTimeout(500);
  const typed = await P.evaluate(() => !!document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName));
  if (typed) { await P.keyboard.press('2'); await P.waitForTimeout(300); }
  check('number keys do nothing while typing in a box', !typed || await P.evaluate(() => window.current === 'tasks'));
  await P.keyboard.press('Escape'); await P.waitForTimeout(600);
  check('Esc closes the pop-up', await P.evaluate(() => ![...document.querySelectorAll('.tc-ov,.ef-ov,.kt-ov,.tk-ov,[class*=modal]')].some(o => o.offsetHeight > 200 && getComputedStyle(o).position === 'fixed')));
  await P.keyboard.press('3'); await P.waitForTimeout(600); check('key 3 opens Analytics', await P.evaluate(() => window.current === 'analytics'));
  // 28. spinner on loading texts
  await P.evaluate(() => { const d = document.createElement('div'); d.id = 'ldT'; d.textContent = 'Loading…'; document.body.appendChild(d); }); await P.waitForTimeout(300);
  check('"Loading…" gets the glowing spinner', await P.evaluate(() => document.getElementById('ldT').classList.contains('r85-loading')));
  // 4. frames styled
  check('Day End and Won Deals pages get the nav-bar button style', await P.evaluate(() => ['fDay', 'fDeals'].every(id => { try { return !!document.getElementById(id).contentDocument.getElementById('r85Frame'); } catch (e) { return false; } })));
  check('no page errors (PC)', !P.__e.length, P.__e.join(' | '));

  // phone
  const M = await mk({ width: 390, height: 844 });
  await M.evaluate(() => { for (let i = 0; i < 25; i++) window.hubTasksAdd({ id: 'm' + i, title: 'Phone task ' + i, due: '', priority: 'normal' }); window.hubShow('tasks'); }); await M.waitForTimeout(1200);
  await M.evaluate(() => { scrollTo(0, 1400); const h = document.querySelector('#tasksView .tk-h'); for (let e = h; e; e = e.parentElement) { if (e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)) { e.scrollTop = 1400; break; } } }); await M.waitForTimeout(500);
  check('phone: sticky header appears with the section title when scrolled', await M.evaluate(() => { const s = document.getElementById('r85Sticky'); return !!s && s.classList.contains('on') && /Tasks/.test(s.textContent); }));
  await M.evaluate(() => document.querySelector('#r85Sticky [data-r85s=top]').click()); await M.waitForTimeout(900);
  check('phone: "Top" scrolls back up and hides it', await M.evaluate(() => { const h = document.querySelector('#tasksView .tk-h'); return h.getBoundingClientRect().top > 0 && !document.getElementById('r85Sticky').classList.contains('on'); }));
  check('phone: bottom bar has the sliding pill under the active section', await M.evaluate(() => !!document.querySelector('#dock49 .dk-sc.r85-has .r85-pill')));
  const small = await M.evaluate(() => [...document.querySelectorAll('#tasksView button')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 43.5 && !b.classList.contains('tk-chk')).map(b => (b.className + '|' + b.textContent).slice(0, 30)).slice(0, 5));
  check('phone: task buttons are at least 44 px tall', !small.length, JSON.stringify(small));
  for (const t of ['tasks', 'tickets', 'lost', 'analytics', 'dashboard']) { await M.evaluate(t => window.hubShow(t), t); await M.waitForTimeout(800); }
  check('phone: no sideways overflow in any section', await M.evaluate(() => document.documentElement.scrollWidth <= 391), await M.evaluate(() => document.documentElement.scrollWidth));
  check('no page errors (phone)', !M.__e.length, M.__e.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL crashed', e && e.message); process.exit(1); });
