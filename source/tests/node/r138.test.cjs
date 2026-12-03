// Round 138: last contacted, won reason, Deals segments, cadences, going cold. Usage: node r138.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

async function open(ctx, w, h) {
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.setViewportSize({ width: w, height: h });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.waitForFunction(() => !!window.hubR138, null, { timeout: 15000 }).catch(() => {});
  return p;
}
// a fake deal list, so the test does not depend on whatever happens to be in the store
const seed = p => p.evaluate(() => {
  const days = n => Date.now() - n * 864e5;
  window.__deals = [
    { key: 'k1', name: 'Alpha Mart', stage: 'Lead', ts: days(30), links: ['https://app-na2.hubspot.com/contacts/1/record/0-3/11'],
      entries: [{ sk: 'calls', ts: days(20) }, { sk: 'whatsapp', ts: days(18) }, { sk: 'tickets', ts: days(2) }, { sk: 'note', ts: days(1) }, { sk: 'stage', ts: days(1) }] },
    { key: 'k2', name: 'Beta Cafe', stage: 'Interested', ts: days(40), links: [],
      entries: [{ sk: 'calls', ts: days(25) }] },                                   // 25 days, Interested threshold 7 -> cold
    { key: 'k3', name: 'Gamma Shop', stage: 'Closed Won All', ts: days(60), links: [],
      entries: [{ sk: 'calls', ts: days(50) }] },                                   // closed, never cold
    { key: 'k4', name: 'Delta Store', stage: 'Churn', ts: days(70), links: [], entries: [{ sk: 'calls', ts: days(60) }] }
  ];
  window.hubDeals.deals = () => ({ list: window.__deals });
  const T = window.hubTasks.all(); T.length = 0; window.hubTasks.save();
});

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });
  let p = await open(ctx, 1280, 900);
  await seed(p); await p.waitForTimeout(500);

  // 1 + 2. last contacted / times contacted
  const c1 = await p.evaluate(() => window.hubR138.contactOf(window.__deals[0]));
  check('1. only calls, WhatsApp and tickets count as contact (notes and stage changes do not)', c1.n === 3, JSON.stringify(c1));
  check('2. last contacted is the newest of those, not the newest note',
    await p.evaluate(() => { const c = window.hubR138.contactOf(window.__deals[0]); const d = Math.round((Date.now() - c.last) / 864e5); return d === 2; }), JSON.stringify(c1));
  check('2b. a deal never contacted reads 0', await p.evaluate(() => window.hubR138.contactOf({ entries: [] }).n === 0));

  // 5. going cold
  const cold = await p.evaluate(() => window.hubR138.coldList().map(d => d.key));
  check('5. going cold picks the open overdue-for-contact deals only (k1 was contacted 2 days ago, so it is not)', cold.join(',') === 'k2', JSON.stringify(cold));
  check('5b. a Closed Won deal is never cold', await p.evaluate(() => window.hubR138.isCold(window.__deals[2]) === false));
  check('5c. a Churn deal is never cold', await p.evaluate(() => window.hubR138.isCold(window.__deals[3]) === false));
  check('5d. the stage threshold is used (Interested = 7 working days by default)',
    await p.evaluate(() => window.hubR138.coldDays({ stage: 'Interested' }) === 7 && window.hubR138.coldDays({ stage: 'No response' }) === 14));
  await p.evaluate(() => { const c = window.hubR138.cfg().cold; c.Interested = 90; window.hubR138.setCfg('cold', c); });
  check('5e. raising the threshold takes a deal out of going cold', await p.evaluate(() => window.hubR138.isCold(window.__deals[1]) === false));
  await p.evaluate(() => { const c = window.hubR138.cfg().cold; c.Interested = 7; window.hubR138.setCfg('cold', c); });

  // 3. won reason
  await p.evaluate(() => { window.hubR138.askWon('k3', 'Gamma Shop'); });
  await p.waitForTimeout(300);
  check('3. a won deal offers the reason chips', await p.evaluate(() => !!document.getElementById('r138Won')));
  await p.evaluate(() => document.querySelector('[data-r138won="Referral"]').click()); await p.waitForTimeout(300);
  check('3b. picking one stores it', await p.evaluate(() => (window.hubR138.wons().k3 || {}).r === 'Referral'));
  await p.evaluate(() => window.hubR138.askWon('k3', 'Gamma Shop')); await p.waitForTimeout(300);
  check('3c. it is never asked twice for the same deal', await p.evaluate(() => !document.getElementById('r138Won')));

  // 4. cadences
  const run = await p.evaluate(() => window.hubR138.startCadence('k1', 'signup'));
  check('4. starting a cadence creates one task per step', await p.evaluate(() => window.hubTasks.all().length === 4), JSON.stringify((run || {}).steps ? run.steps.length : run));
  check('4b. each task carries the deal name, the HubSpot link and the step type', await p.evaluate(() => {
    const T = window.hubTasks.all();
    return T.every(t => /Alpha Mart/.test(t.title) && t.src && /hubspot/.test(t.src.number || '')) &&
      T.map(t => t.type).join(',') === 'call,whatsapp,call,call';
  }));
  check('4c. the due dates never land on a day off', await p.evaluate(() => window.hubTasks.all().every(t => {
    const d = new Date(+t.due.slice(0, 4), +t.due.slice(5, 7) - 1, +t.due.slice(8, 10));
    return !(window.hubOff && window.hubOff.isOff(d));
  })));
  check('4d. the steps are in order and spread out', await p.evaluate(() => {
    const due = window.hubTasks.all().map(t => t.due);
    return due[0] <= due[1] && due[1] <= due[2] && due[2] <= due[3] && due[0] !== due[3];
  }));
  await p.evaluate(() => { const T = window.hubTasks.all(); T[0].done = true; window.hubTasks.save(); });
  const st = await p.evaluate(() => window.hubR138.stepState(window.hubR138.runs().k1).map(x => x.done));
  check('4e. completing a task ticks that step', st.join(',') === 'true,false,false,false', JSON.stringify(st));
  const removed = await p.evaluate(() => window.hubR138.stopCadence('k1'));
  check('4f. Stop cadence removes the open steps and keeps the completed one',
    removed === 3 && await p.evaluate(() => window.hubTasks.all().length === 1 && window.hubTasks.all()[0].done === true), 'removed ' + removed);
  check('4g. the run is cleared', await p.evaluate(() => !window.hubR138.runs().k1));
  check('4h. three cadences ship', await p.evaluate(() => window.hubR138.cadences().length === 3 && window.hubR138.cadences()[0].steps.length === 4));

  // 6. segments
  await p.evaluate(() => { window.hubR138.setCfg('segments', [{ name: 'Hot leads', f: { __cold: true } }]); window.hubR138.paintBar(); });
  await p.waitForTimeout(300);
  check('6. a saved segment is stored and listed', await p.evaluate(() => window.hubR138.segments().length === 1 && window.hubR138.segments()[0].name === 'Hot leads'));
  await p.evaluate(() => window.hubR138.applyFilters({ __cold: true })); await p.waitForTimeout(300);
  check('6b. applying it restores the Going cold filter', await p.evaluate(() => window.hubR138.coldFilterOn() === true));
  await p.evaluate(() => window.hubR138.setColdFilter(false));

  check('7. the Settings card holds the won switch, the cold thresholds and the cadences',
    await p.evaluate(() => { const h = window.hubR138.card(); return /Ask for a Won reason/.test(h) && /Going cold after/.test(h) && /New signup/.test(h); }));
  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await p.close();

  // phone
  p = await open(ctx, 390, 780); await seed(p); await p.waitForTimeout(700);
  await p.evaluate(() => { window.hubR138.startCadence('k1', 'demo'); });
  await p.waitForTimeout(500);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check('8. phone: nothing overflows sideways', over <= 1, 'overflow ' + over);
  check('8b. phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
