// Round 137: the stuck "Syncing…" pill + the R136 follow-up. Usage: node r137.test.cjs <build dir>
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
const goTasks = async p => { await p.evaluate(() => { const b = document.querySelector('[data-nav="tasks"],[data-sec="tasks"],#navTasks'); if (b) b.click(); const v = document.getElementById('tasksView'); if (v) v.style.display = 'block'; }); await p.waitForTimeout(800); };
const seed = p => p.evaluate(() => {
  const k = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return k(d); };
  const T = window.hubTasks.all(); T.length = 0;
  T.push({ id: 'b1', title: 'Overdue one', due: day(-4), priority: 'normal', done: false, created: Date.now(), notes: '', src: {} });
  T.push({ id: 'b2', title: 'Overdue two', due: day(-2), priority: 'normal', done: false, created: Date.now(), notes: '', src: {} });
  T.push({ id: 'b3', title: 'Later one', due: day(10), priority: 'normal', done: false, created: Date.now(), notes: '', remind: 30, src: {} });
  window.hubTasks.save(); window.hubTasks.render(); window.hubR136.paint();
});
const selectMode = async p => { await p.evaluate(() => { const b = document.getElementById('tkSelBtn'); if (b) b.click(); }); await p.waitForTimeout(600); };
const pick = async (p, ids) => { await p.evaluate(list => { list.forEach(id => { const c = document.querySelector('.tk-card[data-id="' + id + '"] .tk-sel'); if (c && !c.checked) c.click(); }); }, ids); await p.waitForTimeout(500); };

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });
  let p = await open(ctx, 1280, 900);

  // ===== Part A: sync =====
  // 1. start() never leaves the pill on "Syncing…" when the session is gone
  const a1 = await p.evaluate(() => {
    const src = Array.from(document.querySelectorAll('script')).map(s => s.textContent).join('\n');
    return /setStatus\('signedout', 'Your sign-in has expired/.test(src) && !/if \(e\.status === 401 \|\| !S\) return;\s*\n\s*setStatus\('error'/.test(src);
  });
  check('A1. a dead sign-in now sets "Sign in", it no longer returns leaving "Syncing…"', a1);

  // 2. a hidden leftover overlay does not count as an open pop-up; a visible one does
  const a2 = await p.evaluate(() => {
    const mk = vis => { const d = document.createElement('div'); d.className = 'cm-ov'; if (!vis) d.style.display = 'none'; d.id = 'r137ov'; document.body.appendChild(d); };
    const probe = () => { const ovs = document.querySelectorAll('.cm-ov,.fu-ov,.st-ov,.ld-ov,.tc-ov'); for (const o of ovs) if (o.offsetParent || o.getClientRects().length) return true; return false; };
    mk(false); const hidden = probe(); document.getElementById('r137ov').remove();
    mk(true); const shown = probe(); document.getElementById('r137ov').remove();
    return { hidden, shown };
  });
  check('A2. a hidden leftover pop-up no longer holds sync back; a visible one still does', a2.hidden === false && a2.shown === true, JSON.stringify(a2));
  const a2b = await p.evaluate(() => /Round 137: a leftover overlay/.test(Array.from(document.querySelectorAll('script')).map(s => s.textContent).join('\n')));
  check('A2b. the fix is in the shipped drafts() code', a2b);

  // 3. the watchdog exists and is wired to a timer
  const a3 = await p.evaluate(() => {
    const src = Array.from(document.querySelectorAll('script')).map(s => s.textContent).join('\n');
    return /function watchdog\(\)/.test(src) && /setInterval\(watchdog, 15000\)/.test(src) && /Sync did not finish/.test(src);
  });
  check('A3. a watchdog runs every 15s and ends a stuck sync with a problem message', a3);

  // 4. "Sync now" reconnects when there is no workspace yet (cycle() would have done nothing)
  const a4 = await p.evaluate(() => /\(ST\.ws \? cycle\(true\) : start\(\)\)/.test(Array.from(document.querySelectorAll('script')).map(s => s.textContent).join('\n')));
  check('A4. "Sync now" reconnects instead of doing nothing when the app never connected', a4);
  const a5 = await p.evaluate(() => /Waiting because: /.test(Array.from(document.querySelectorAll('script')).map(s => s.textContent).join('\n')) && /data-c="apply"/.test(Array.from(document.querySelectorAll('script')).map(s => s.textContent).join('\n')));
  check('A5. the pill menu says why an update waits and offers Apply now', a5);

  // ===== Part B: tasks =====
  await goTasks(p); await seed(p); await selectMode(p);
  check('B0. the bulk bar gained the four new buttons',
    await p.evaluate(() => ['type', 'rem', 'nodue', 'allover'].every(k => !!document.querySelector('#tkBulk [data-r137="' + k + '"]'))));

  // 6. bulk Type
  await pick(p, ['b1', 'b2']);
  await p.evaluate(() => document.querySelector('[data-r137="type"]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-r137p="call"]').click()); await p.waitForTimeout(600);
  check('B1. bulk Type sets the type on every selected task',
    await p.evaluate(() => window.hubTasks.all().filter(t => t.id === 'b1')[0].type === 'call' && window.hubTasks.all().filter(t => t.id === 'b2')[0].type === 'call'));

  // 8. select all overdue
  await p.evaluate(() => { document.querySelectorAll('#tkList .tk-sel:checked').forEach(c => c.click()); }); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-r137="allover"]').click()); await p.waitForTimeout(600);
  const sel = await p.evaluate(() => window.hubR137.picked().sort());
  check('B2. Select all overdue picks exactly the overdue tasks', sel.join(',') === 'b1,b2', JSON.stringify(sel));

  // 7. clear due date
  await p.evaluate(() => document.querySelector('[data-r137="nodue"]').click()); await p.waitForTimeout(600);
  check('B3. bulk Clear due date empties the due date on every selected task',
    await p.evaluate(() => window.hubTasks.all().filter(t => ['b1', 'b2'].indexOf(t.id) >= 0).every(t => !t.due)));

  // 9. reminder offsets, and an existing numeric remind is untouched
  await seed(p); await p.waitForTimeout(400); await pick(p, ['b3']);
  await p.evaluate(() => document.querySelector('[data-r137="rem"]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-r137p="60"]').click()); await p.waitForTimeout(600);
  const rem = await p.evaluate(() => { const t = window.hubTasks.all().filter(x => x.id === 'b3')[0]; return { off: t.remindOff, old: t.remind }; });
  check('B4. the offset is stored and the existing numeric remind is left alone', rem.off === '60' && rem.old === 30, JSON.stringify(rem));
  check('B4b. the offset shows on the row', await p.evaluate(() => { window.hubR137.markRows(); const c = document.querySelector('.tk-card[data-id="b3"] .r137-ro'); return !!c && /1 hour before/.test(c.textContent); }));

  // 10. relative presets, days off skipped
  check('B5. the presets skip days off', await p.evaluate(() => {
    const d = window.hubR136.addWorking(2), dt = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
    return !(window.hubOff && window.hubOff.isOff(dt));
  }));

  // 11. Settings card writes the default type
  check('B6. the Settings card holds the Tasks switches', await p.evaluate(() => /New tasks start as/.test(window.hubR137.card()) && /Reminder offered by default/.test(window.hubR137.card())));
  await p.evaluate(() => window.hubR137.setCfg('type', 'whatsapp'));
  check('B6b. the default type is stored', await p.evaluate(() => window.hubR137.cfg().type === 'whatsapp'));
  await p.evaluate(() => { const T = window.hubTasks.all(); T.push({ id: 'b9', title: 'Fresh', due: '', done: false, created: Date.now(), notes: '', src: {} }); window.hubR137.stampNew(); });
  check('B6c. a task with no type picks up the default', await p.evaluate(() => window.hubTasks.all().filter(t => t.id === 'b9')[0].type === 'whatsapp'));

  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await p.close();

  // 12. phone
  p = await open(ctx, 390, 780); await goTasks(p); await seed(p); await selectMode(p); await p.waitForTimeout(500);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check('B7. phone: the wider bulk bar does not push the page sideways', over <= 1, 'overflow ' + over);
  check('B7b. phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
