// Round 136: Tasks like HubSpot. Usage: node r136.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

async function open(ctx, w, h) {
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.setViewportSize({ width: w, height: h });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  return p;
}
// seed: 1 overdue call, 1 due today, 1 upcoming, 1 no date, 1 done
const seed = p => p.evaluate(() => {
  const k = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return k(d); };
  const T = window.hubTasks.all();
  T.length = 0;
  T.push({ id: 'a1', title: 'Ring Z4 Mart back', type: 'call', due: day(-3), time: '', priority: 'normal', done: false, created: Date.now(), notes: '', src: { deal: 'Z4 Mart', number: 'https://app.hubspot.com/deal/1' } });
  T.push({ id: 'a2', title: 'Send the quote', due: k(new Date()), time: '', priority: 'high', done: false, created: Date.now(), notes: '', src: {} });
  T.push({ id: 'a3', title: 'Check in next week', due: day(9), time: '', priority: 'normal', done: false, created: Date.now(), notes: '', src: {} });
  T.push({ id: 'a4', title: 'No date task', due: '', time: '', priority: 'normal', done: false, created: Date.now(), notes: '', src: {} });
  T.push({ id: 'a5', title: 'Already finished', due: day(-1), time: '', priority: 'normal', done: true, doneAt: Date.now(), created: Date.now(), notes: '', src: {} });
  window.hubTasks.save(); window.hubTasks.render(); window.hubR136.paint();
});
const goTasks = async p => { await p.evaluate(() => { const b = document.querySelector('[data-nav="tasks"],[data-sec="tasks"],#navTasks'); if (b) b.click(); const v = document.getElementById('tasksView'); if (v) v.style.display = 'block'; }); await p.waitForTimeout(900); };

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });
  let p = await open(ctx, 1280, 900);
  await goTasks(p); await seed(p); await p.waitForTimeout(700);

  // 1. tabs with counts
  const tabs = await p.evaluate(() => Array.from(document.querySelectorAll('#r136Tabs .r136-tab[data-r136tab]')).map(b => b.textContent.trim()));
  check('1. tab row exists with All / Due today / Overdue / Upcoming / Done', tabs.length >= 5 && /All/.test(tabs[0]) && /Overdue/.test(tabs[2]), JSON.stringify(tabs));
  const cnt = await p.evaluate(() => window.hubR136.counts());
  check('1b. counts are right (4 open, 1 overdue, 2 due today incl. overdue, 1 upcoming, 1 done)',
    cnt.all === 4 && cnt.over === 1 && cnt.today === 2 && cnt.up === 1 && cnt.done === 1, JSON.stringify(cnt));
  const od = await p.evaluate(() => window.hubR136.tabList('over').map(t => t.id));
  check('1c. Overdue holds only tasks due before today', od.length === 1 && od[0] === 'a1', JSON.stringify(od));

  // 2. task type
  const ty = await p.evaluate(() => [window.hubR136.typeOf(window.hubTasks.all()[1]), window.hubR136.typeOf(window.hubTasks.all()[0])]);
  check('2. a task with no type is a to-do; a call task keeps its type', ty[0] === 'todo' && ty[1] === 'call', JSON.stringify(ty));
  const icon = await p.evaluate(() => { const c = document.querySelector('.tk-card[data-id="a1"] .r136-ti'); return c ? c.getAttribute('data-t') : null; });
  check('2b. the type icon is drawn on the row', icon === 'call', String(icon));
  await p.evaluate(() => { const s = document.querySelector('.tk-card[data-id="a2"] select[data-r136="type"]'); s.value = 'email'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(400);
  check('2c. the row selector writes the type', await p.evaluate(() => window.hubTasks.all().filter(t => t.id === 'a2')[0].type === 'email'));

  // 3/4/5. queue
  await p.evaluate(() => window.hubR136.start(['a1', 'a2', 'a3']));
  await p.waitForTimeout(500);
  check('3. "Start N tasks" opens the queue at 1 / N', /Task 1 \/ 3/.test(await p.evaluate(() => document.querySelector('.r136-qh b').textContent)));
  check('3b. the record panel shows the deal and its HubSpot link',
    await p.evaluate(() => { const r = document.querySelector('.r136-rec'); return /Z4 Mart/.test(r.textContent) && !!r.querySelector('a[href*="hubspot"]'); }));
  await p.click('[data-r136q="done"]'); await p.waitForTimeout(600);
  const afterDone = await p.evaluate(() => ({ h: (document.querySelector('.r136-qh b') || {}).textContent || '', done: window.hubTasks.all().filter(t => t.id === 'a1')[0].done }));
  check('4. Complete marks it done and moves to 2 / 3 by itself', afterDone.done === true && /Task 2 \/ 3/.test(afterDone.h), JSON.stringify(afterDone));
  await p.evaluate(() => { const o = document.getElementById('r136Out'); if (o) o.remove(); });
  await p.click('[data-r136q="skip"]'); await p.waitForTimeout(400);
  check('5. Skip moves on without changing the task',
    await p.evaluate(() => /Task 3 \/ 3/.test(document.querySelector('.r136-qh b').textContent) && window.hubTasks.all().filter(t => t.id === 'a2')[0].done === false));

  // 6. reschedule from the queue
  await p.click('[data-r136q="resch"]'); await p.waitForTimeout(300);
  const wk = await p.evaluate(() => { const b = Array.from(document.querySelectorAll('[data-r136due]')).filter(x => /In 1 week/.test(x.textContent))[0]; b.click(); return window.hubTasks.all().filter(t => t.id === 'a3')[0].due; });
  check('6. Reschedule "In 1 week" sets a date about 7 days out and never a day off', await p.evaluate(d => {
    const k = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
    const diff = Math.round((k(d) - new Date(new Date().toDateString())) / 864e5);
    const off = window.hubOff ? window.hubOff.isOff(k(d)) : false;
    return diff >= 7 && diff <= 9 && !off;
  }, wk), wk);
  await p.evaluate(() => { const q = document.getElementById('r136Q'); if (q) document.querySelector('[data-r136q="close"]').click(); }); await p.waitForTimeout(500);

  // 7. working-day presets skip days off
  check('7. "In 2 working days" is never a day off', await p.evaluate(() => {
    const d = window.hubR136.addWorking(2), dt = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
    return !(window.hubOff && window.hubOff.isOff(dt));
  }));

  // 8. saved views
  await p.evaluate(() => { window.hubR136.setCfg('views', [{ name: 'My view', f: { fd: 'over', f: 'open', folder: '', q: '', fs: '', fr: '' } }]); window.hubR136.paint(); });
  await p.waitForTimeout(400);
  check('8. a saved view appears as its own tab', await p.evaluate(() => !!Array.from(document.querySelectorAll('[data-r136tab]')).filter(b => /My view/.test(b.textContent))[0]));
  await p.evaluate(() => Array.from(document.querySelectorAll('[data-r136tab]')).filter(b => /My view/.test(b.textContent))[0].click());
  await p.waitForTimeout(500);
  check('8b. clicking it restores the view\'s filters', await p.evaluate(() => window.hubTasks.filters.fd === 'over'));
  await p.evaluate(() => { window.hubR136.setCfg('tab', 'all'); window.hubTasks.filters.fd = ''; window.hubTasks.render(); window.hubR136.paint(); }); await p.waitForTimeout(400);

  // 9. outcome
  const outOk = await p.evaluate(() => new Promise(res => {
    window.hubR136.paint();
    const ev = new MouseEvent('click', { bubbles: true });
    const card = document.querySelector('.tk-card[data-id="a4"] [data-a="toggle"]');
    if (!card) return res('no card');
    card.dispatchEvent(ev);
    setTimeout(() => {
      const bar = document.getElementById('r136Out');
      if (!bar) return res('no chips');
      const b = Array.from(bar.querySelectorAll('[data-r136out]')).filter(x => x.textContent === 'No answer')[0];
      b.click();
      setTimeout(() => res(window.hubTasks.all().filter(x => x.id === 'a4')[0].outcome || 'none'), 200);
    }, 400);
  }));
  check('9. completing a task offers outcome chips and stores the pick', outOk === 'No answer', String(outOk));

  // 10. board
  await p.evaluate(() => { window.hubR136.setCfg('board', true); window.hubR136.paint(); }); await p.waitForTimeout(500);
  const cols = await p.evaluate(() => Array.from(document.querySelectorAll('.r136-bcol')).map(c => c.getAttribute('data-col')));
  check('10. board view shows the five due columns', cols.join(',') === 'over,today,week,later,none', JSON.stringify(cols));
  await p.evaluate(() => { window.hubR136.setCfg('board', false); window.hubR136.paint(); }); await p.waitForTimeout(400);

  // 11. export has no phone number and no e-mail
  const csv = await p.evaluate(() => {
    const t = window.hubTasks.all()[0]; t.notes = 'call +960-777-1234 or write to abi@example.com'; t.title = 'Ring back +960 999 0568';
    window.hubTasks.save(); window.hubTasks.render(); window.hubR136.paint();
    return window.hubR136.clean(t.title + ' ' + t.notes);
  });
  check('11. export cleaning removes phone numbers and e-mail addresses', !/\d{6,}|[\w.]+@[\w.]+|\d{3}[\s-]\d{3,}/.test(csv), csv);

  // 12. summary line
  check('12. the summary line under the heading counts open / overdue / due today',
    /open · \d+ overdue · \d+ due today/.test(await p.evaluate(() => (document.getElementById('r136Sum') || {}).textContent || '')));

  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await p.close();

  // 13. phone
  p = await open(ctx, 390, 780); await goTasks(p); await seed(p); await p.waitForTimeout(700);
  await p.evaluate(() => window.hubR136.start(['a1', 'a2']));
  await p.waitForTimeout(600);
  const ph = await p.evaluate(() => ({
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    fits: document.querySelector('.r136-qw').getBoundingClientRect().width <= window.innerWidth,
    one: getComputedStyle(document.querySelector('.r136-qb')).gridTemplateColumns.split(' ').length === 1
  }));
  check('13. phone: the queue fits, panel stacks to one column, no sideways overflow', ph.over <= 1 && ph.fits && ph.one, JSON.stringify(ph));
  check('13b. phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
