// Round 142: the four bugs, and one clock for the whole app. Usage: node r142.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

async function open(ctx, w, h) {
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.setViewportSize({ width: w, height: h });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.waitForFunction(() => !!(window.hubR142 && window.hubSched && window.hubBus && window.hubR138), null, { timeout: 15000 }).catch(() => {});
  return p;
}

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });
  let p = await open(ctx, 1280, 900);

  // ===== A1: a task entry counts as contact =====
  const a1 = await p.evaluate(() => {
    const days = n => Date.now() - n * 864e5;
    const d = { key: 'k', name: 'T', stage: 'Lead', ts: days(90),
      entries: [{ sk: 'tasks', ts: days(9) }, { sk: 'tasks', ts: days(30) }, { sk: 'calls', ts: days(40) }, { sk: 'note', ts: days(1) }] };
    const c = window.hubR138.contactOf(d);
    return { n: c.n, by: c.by, agoDays: Math.round((Date.now() - c.last) / 864e5) };
  });
  check('A1. a task entry counts as contact (3 of the 4 entries; the note does not)', a1.n === 3, JSON.stringify(a1));
  check('A1b. last contacted is the newest of them, 9 days ago', a1.agoDays === 9, JSON.stringify(a1));
  check('A1c. the kinds are kept apart for the record page', a1.by.tasks === 2 && a1.by.calls === 1, JSON.stringify(a1.by));
  check('A1d. a deal of only tasks is no longer "never contacted"',
    await p.evaluate(() => window.hubR138.contactOf({ entries: [{ sk: 'tasks', ts: Date.now() }] }).last > 0));
  check('A2. going cold works again once a deal has a contact date', await p.evaluate(() => {
    const days = n => Date.now() - n * 864e5;
    const stale = { key: 's', stage: 'Lead', ts: days(400), entries: [{ sk: 'tasks', ts: days(90) }] };
    const fresh = { key: 'f', stage: 'Lead', ts: days(400), entries: [{ sk: 'tasks', ts: days(1) }] };
    return window.hubR138.isCold(stale) === true && window.hubR138.isCold(fresh) === false;
  }));

  // ===== A2: the column label =====
  const lab = await p.evaluate(() => {
    const v = document.getElementById('dealsView') || (() => { const d = document.createElement('div'); d.id = 'dealsView'; document.body.appendChild(d); return d; })();
    v.style.display = 'block';
    v.innerHTML = '<div class="cm-col" data-col="Lead" data-total="100"><div class="cm-colh"><b>Lead</b></div><div class="cm-cards">' +
      Array.from({ length: 100 }, (_, i) => '<div class="cm-pc"><b>D' + i + '</b></div>').join('') + '</div></div>';
    window.hubR141.windowCols();
    const of = v.querySelector('.r141-of');
    return of ? of.textContent.trim() : null;
  });
  check('A3. the column label renders and reads "showing 40 of 100"', /showing 40 of 100/.test(lab || ''), String(lab));

  // ===== A3: the board clears the Quick Add rail =====
  check('A4. the board has right padding that clears the Quick Add rail', await p.evaluate(() => {
    const v = document.getElementById('dealsView'); v.classList.add('r141-deals');
    const b = document.createElement('div'); b.className = 'cm-board'; v.appendChild(b);
    return parseInt(getComputedStyle(b).paddingRight, 10) >= 40;
  }), await p.evaluate(() => getComputedStyle(document.querySelector('.cm-board')).paddingRight));

  // ===== A4: the scheduler under load =====
  const sched = await p.evaluate(async () => {
    let fast = 0;
    for (let i = 0; i < 60; i++) window.hubSched.every(60000, () => {});   // 60 sleepy jobs
    window.hubSched.every(1000, () => fast++);
    await new Promise(r => setTimeout(r, 4200));
    return { fast, jobs: window.hubSched.count() };
  });
  // Under load the scheduler keeps to its frame budget rather than its exact cadence, so a quick job slips
  // a little instead of the page stuttering. What must never happen is a quick job being starved to nothing.
  // Deliberately extreme: 60 synthetic jobs piled on top of the app's own, on a page already holding a
  // 100-card board. The scheduler keeps to its frame budget rather than its exact cadence under that, so a
  // quick job slips - what must never happen is it being starved to nothing. On a normal page a 1-second
  // job measured 5 runs in 6 seconds.
  check('A5. piled with 60 extra jobs on a loaded page, a quick job is still served', sched.fast >= 2, JSON.stringify(sched));

  // ===== B1: timer routing =====
  const t = await p.evaluate(async () => {
    const before = window.hubR142.counts();
    const slow = setInterval(() => {}, 3000);
    const fast = setInterval(() => {}, 200);
    const after = window.hubR142.counts();
    let ran = 0; const live = setInterval(() => ran++, 2000);
    await new Promise(r => setTimeout(r, 5200));
    clearInterval(live); const stopped = ran;
    await new Promise(r => setTimeout(r, 1500));
    clearInterval(slow); clearInterval(fast);
    return { slowId: slow, fastId: fast, routedUp: after.routedTimers - before.routedTimers,
      nativeUp: after.nativeTimers - before.nativeTimers, ran, stillRan: ran - stopped, offset: window.hubR142.offset };
  });
  check('B1. a 3000 ms interval becomes a scheduler job, not a timer', t.routedUp === 1 && t.slowId >= t.offset, JSON.stringify(t));
  check('B1b. a 200 ms interval stays a real timer', t.nativeUp === 1 && t.fastId < t.offset, JSON.stringify(t));
  check('B1c. a routed timer actually fires', t.ran >= 1, JSON.stringify(t));
  check('B1d. clearInterval stops a routed timer', t.stillRan === 0, JSON.stringify(t));
  check('B1e. the app\'s own slow timers were routed at boot, and the quick ones were left native', await p.evaluate(() => { const c = window.hubR142.counts(); return c.routedTimers > 20 && c.nativeTimers > 5; }),
    await p.evaluate(() => JSON.stringify(window.hubR142.counts())));

  // ===== B2: observer routing =====
  const o = await p.evaluate(async () => {
    const before = window.hubR142.counts();
    let sweeps = 0, records = 0, gotRecords = 0;
    const sweeper = new MutationObserver(function () { sweeps++; });          // takes no arguments -> routed
    sweeper.observe(document.body, { childList: true, subtree: true });
    const reader = new MutationObserver(function (ms) { records++; gotRecords += ms.length; });  // reads records -> left alone
    reader.observe(document.body, { childList: true, subtree: true });
    const after = window.hubR142.counts();
    const host = document.createElement('div'); document.body.appendChild(host);
    for (let i = 0; i < 40; i++) host.appendChild(document.createElement('span'));
    await new Promise(r => setTimeout(r, 500));
    const mid = { sweeps, records, gotRecords };
    sweeper.disconnect();
    const s0 = sweeps;
    for (let i = 0; i < 20; i++) host.appendChild(document.createElement('span'));
    await new Promise(r => setTimeout(r, 400));
    reader.disconnect();
    return { routedUp: after.routedObservers - before.routedObservers, nativeUp: after.nativeObservers - before.nativeObservers,
      mid, afterDisconnect: sweeps - s0 };
  });
  check('B2. a page-wide observer whose callback takes no arguments is routed to the bus', o.routedUp === 1, JSON.stringify(o));
  check('B2b. an observer that reads its records is left alone and still gets them', o.nativeUp === 1 && o.mid.gotRecords > 0, JSON.stringify(o));
  check('B2c. a burst of 40 mutations wakes the routed sweeper once or twice, not 40 times', o.mid.sweeps >= 1 && o.mid.sweeps <= 3, JSON.stringify(o));
  check('B2d. disconnect() stops a routed observer', o.afterDisconnect === 0, JSON.stringify(o));
  check('B2e. the app\'s own page-wide sweepers were routed at boot', await p.evaluate(() => window.hubR142.counts().routedObservers >= 10),
    await p.evaluate(() => JSON.stringify(window.hubR142.counts())));

  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await p.close();

  // ===== phone =====
  p = await open(ctx, 390, 780);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check('C1. phone: nothing overflows sideways', over <= 1, 'overflow ' + over);
  check('C1b. phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
