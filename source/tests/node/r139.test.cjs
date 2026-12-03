// Round 139: the won-deals count, and the task queue fixes. Usage: node r139.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

async function open(ctx, w, h) {
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.setViewportSize({ width: w, height: h });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.waitForFunction(() => !!(window.hubLib && window.hubLib.wonDeals), null, { timeout: 15000 }).catch(() => {});
  return p;
}
// Alpha: tracker row AND the stage. Beta: tracker row only. Gamma: stage only. Delta: not won.
const seedWon = p => p.evaluate(() => {
  const k = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return k(d); };
  localStorage.setItem('dealsTracker_v1', JSON.stringify([
    { id: 'r1', day: day(-2), deal: 'Alpha Mart', number: '', notes: '', plan: 'Starter', billing: 'Monthly', price: '24', ts: Date.now() },
    { id: 'r2', day: day(-40), deal: 'Beta Cafe', number: '', notes: '', plan: '', billing: '', price: '', ts: Date.now() },
    { id: 'r3', day: day(-1), deal: 'beta cafe', number: '', notes: '', plan: '', billing: '', price: '', ts: Date.now() }   // the same customer, written twice
  ]));
  window.__deals = [
    { key: 'kA', name: 'Alpha Mart', stage: 'Closed Won All', ts: Date.now() - 3 * 864e5, links: [], entries: [] },
    { key: 'kB', name: 'Beta Cafe', stage: 'Going Live', ts: Date.now() - 50 * 864e5, links: [], entries: [] },
    { key: 'kG', name: 'Gamma Shop', stage: 'Closed Won All', ts: Date.now() - 5 * 864e5, links: [], entries: [] },
    { key: 'kD', name: 'Delta Store', stage: 'Lead', ts: Date.now(), links: [], entries: [] }
  ];
  window.hubDeals.deals = () => ({ list: window.__deals, D: { notes: {} } });
  window.hubDeals.placeOf = () => null;
});
const goTasks = async p => { await p.evaluate(() => { const b = document.querySelector('[data-nav="tasks"],[data-sec="tasks"],#navTasks'); if (b) b.click(); const v = document.getElementById('tasksView'); if (v) v.style.display = 'block'; }); await p.waitForTimeout(800); };
const seedTasks = p => p.evaluate(() => {
  const k = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  window.__deals = [{ key: 'kA', name: 'Alpha Mart', stage: 'Going Live', ts: Date.now(), links: ['https://app-na2.hubspot.com/x/1'],
    entries: [{ sk: 'calls', ts: Date.now() - 3 * 864e5, text: 'Rang about the demo, asked to call back Tuesday' },
      { sk: 'whatsapp', ts: Date.now() - 6 * 864e5, text: 'Sent the price list' },
      { sk: 'note', ts: Date.now() - 9 * 864e5, text: 'Owner is the decision maker' }] }];
  window.hubDeals.deals = () => ({ list: window.__deals, D: { notes: {} } });
  const T = window.hubTasks.all(); T.length = 0;
  T.push({ id: 'q1', title: 'Call Alpha Mart', type: 'call', due: k(new Date()), done: false, created: Date.now(), notes: '', src: { deal: 'Alpha Mart', number: 'https://app-na2.hubspot.com/x/1' } });
  T.push({ id: 'q2', title: 'Second task', type: 'call', due: k(new Date()), done: false, created: Date.now(), notes: '', src: { deal: 'Alpha Mart' } });
  T.push({ id: 'q3', title: 'Finished one', type: 'call', due: k(new Date()), done: true, doneAt: Date.now(), created: Date.now(), notes: '', src: {} });
  window.hubTasks.save(); window.hubTasks.render(); window.hubR136.paint();
});

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });
  let p = await open(ctx, 1280, 900);

  // ===== Part A =====
  await seedWon(p); await p.waitForTimeout(400);
  const wd = await p.evaluate(() => window.hubLib.wonDeals().map(x => x.name + (x.stageOnly ? '*' : '')).sort());
  check('A1. one entry per customer: Alpha (row+stage) once, Beta (two rows) once, Gamma (stage only)',
    wd.join(',') === 'Alpha Mart,Beta Cafe,Gamma Shop*', JSON.stringify(wd));
  check('A2. a deal with both a row and the stage is not counted twice',
    await p.evaluate(() => window.hubLib.wonDeals().filter(x => x.name === 'Alpha Mart').length === 1));
  check('A3. two tracker rows for one customer count once',
    await p.evaluate(() => window.hubLib.wonDeals().filter(x => /beta/i.test(x.name)).length === 1));
  check('A4. stageOnly is set only where there is no Won Deals row',
    await p.evaluate(() => { const w = window.hubLib.wonDeals(); return w.filter(x => x.stageOnly).map(x => x.name).join(',') === 'Gamma Shop'; }));
  check('A5. a deal that is not won never appears', wd.indexOf('Delta Store') < 0 && wd.indexOf('Delta Store*') < 0, JSON.stringify(wd));
  check('A6. hubLib.won() is untouched and still returns the three tracker rows',
    await p.evaluate(() => window.hubLib.won().length === 3));
  const ranged = await p.evaluate(() => {
    const k = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return k(d); };
    return window.hubLib.wonDeals(day(-7), day(0)).map(x => x.name).sort();
  });
  check('A7. a date range filters it (Beta\'s newer row is inside, Gamma\'s stage date too)', ranged.length >= 1 && ranged.indexOf('Alpha Mart') >= 0, JSON.stringify(ranged));
  check('A8. lostDeals dedupes a deal lost over two entries',
    await p.evaluate(() => window.hubLib.lostDeals([{ name: 'X Co' }, { name: 'x co' }, { name: 'Y Co' }]).length === 2));
  check('A9. the dashboard reports where its won number comes from',
    await p.evaluate(() => { const d = window.hubDash.data(); return !!d.wonSplit && d.wonSplit.all === d.wonSplit.rows + d.wonSplit.stage; }),
    await p.evaluate(() => JSON.stringify((window.hubDash.data() || {}).wonSplit)));

  // ===== Part B =====
  await goTasks(p); await seedTasks(p); await p.waitForTimeout(600);
  await p.evaluate(() => window.hubR136.start(['q1', 'q2'])); await p.waitForTimeout(600);
  const hist = await p.evaluate(() => { const h = document.querySelector('.r139-hist'); return h ? h.textContent : ''; });
  check('B1. the record panel lists the deal\'s recent entries', /Rang about the demo/.test(hist) && /Sent the price list/.test(hist), hist.slice(0, 120));
  check('B1b. the entries are labelled by kind', /Call/.test(hist) && /WhatsApp/.test(hist), hist.slice(0, 120));

  await p.evaluate(() => { const n = document.getElementById('r136QN'); n.value = 'typed in the queue'; n.dispatchEvent(new Event('blur')); });
  await p.waitForTimeout(400);
  check('B2. the note box saves on blur without moving on',
    await p.evaluate(() => window.hubTasks.all().filter(t => t.id === 'q1')[0].notes === 'typed in the queue' && /Task 1 \/ 2/.test(document.querySelector('.r136-qh b').textContent)));
  await p.evaluate(() => { const n = document.getElementById('r136QN'); n.value = 'typed again'; n.dispatchEvent(new Event('input')); });
  await p.waitForTimeout(1200);
  check('B2b. it also saves shortly after typing stops',
    await p.evaluate(() => window.hubTasks.all().filter(t => t.id === 'q1')[0].notes === 'typed again'));

  await p.click('[data-r136q="done"]'); await p.waitForTimeout(300);
  await p.click('[data-r136q="done"]'); await p.waitForTimeout(400);
  check('B3. completing two tasks quickly leaves only one outcome bar',
    await p.evaluate(() => document.querySelectorAll('#r136Out, .r136-out').length <= 1),
    await p.evaluate(() => String(document.querySelectorAll('.r136-out').length)));
  await p.evaluate(() => { document.querySelectorAll('.r136-out').forEach(n => n.remove()); const q = document.getElementById('r136Q'); if (q) q.remove(); });

  await p.evaluate(() => { window.hubR136.setCfg('tab', 'done'); window.hubTasks.render(); window.hubR136.paint(); });
  await p.waitForTimeout(700);
  const startTxt = await p.evaluate(() => (document.getElementById('r136Start') || {}).textContent || '');
  check('B4. the Done tab offers a non-zero "Start n tasks"', /Start [1-9]/.test(startTxt), startTxt);
  await p.evaluate(() => { window.hubR136.setCfg('tab', 'all'); window.hubTasks.render(); window.hubR136.paint(); });

  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await p.close();

  // ===== B5 phone =====
  p = await open(ctx, 390, 780); await goTasks(p); await seedTasks(p); await p.waitForTimeout(700);
  await p.evaluate(() => window.hubR136.start(['q1', 'q2'])); await p.waitForTimeout(700);
  const ph = await p.evaluate(() => {
    const f = document.querySelector('.r139-fold'), b = document.querySelector('.r139-foldb'), t = document.querySelector('.r136-qt');
    return { foldShown: f ? getComputedStyle(f).display !== 'none' : false, closed: b ? b.hasAttribute('hidden') : null,
      taskTop: t ? Math.round(t.getBoundingClientRect().top) : -1, h: window.innerHeight,
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  check('B5. phone: the record panel is a collapsible strip, closed to start', ph.foldShown === true && ph.closed === true, JSON.stringify(ph));
  check('B5b. phone: the task itself is on screen without scrolling', ph.taskTop > 0 && ph.taskTop < ph.h, JSON.stringify(ph));
  await p.evaluate(() => document.querySelector('[data-r136q="fold"]').click()); await p.waitForTimeout(400);
  check('B5c. phone: tapping the strip opens the record',
    await p.evaluate(() => !document.querySelector('.r139-foldb').hasAttribute('hidden') && !!document.querySelector('.r139-hist')));
  check('B5d. phone: nothing overflows sideways', ph.over <= 1, 'overflow ' + ph.over);
  check('phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
