// Round 146: the deals() cache behind the Quick Add open/close delay.
// Usage: node r146.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

const seed = () => {
  const NAMES = ['Island Mart','Reef Supplies','Blue Lagoon Cafe','Coral Bakery','Atoll Traders'];
  const STAGES = ['Lead','Interested','Demo Completed','Closed Won All','Closed Lost All'];
  const days = {}, d0 = new Date(2026, 3, 1);
  for (let k = 0; k < 90; k++) {
    const d = new Date(d0.getTime() + k * 86400000); if (d.getDay() === 5) continue;
    const key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const hours = {};
    for (let h = 9; h < 14; h++) {
      const hk = String(h).padStart(2,'0')+':00';
      hours[hk] = { tasks: [], calls: [], whatsapp: [], tickets: [], other: [] };
      for (let j = 0; j < 3; j++) hours[hk].tasks.push({ id:'t'+k+'_'+h+'_'+j,
        deal: NAMES[(k+j)%NAMES.length]+' '+(k*10+j), stage: STAGES[(k+j)%STAGES.length],
        number: 'https://app.hubspot.com/contacts/1/deal/'+(7000000+((k*10+j)%300)),
        text: 'note', ts: d.getTime() });
    }
    days[key] = { shiftStart:'09:00', shiftEnd:'21:00', hours };
  }
  localStorage.setItem('dayEndReport_v6', JSON.stringify({ v:6, days }));
};

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 }, init: { fn: seed } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3800);
  const skip = p.getByText('Use this device only for now');
  if (await skip.count()) { await skip.first().click().catch(()=>{}); await p.waitForTimeout(2600); }

  // A. the cache is actually reused
  const a = await p.evaluate(() => {
    const r1 = window.hubDeals.deals(), r2 = window.hubDeals.deals();
    return { same: r1 === r2, n: r1.list.length };
  });
  check('A1. two calls with nothing changed give the same result back', a.same === true, JSON.stringify(a));
  check('A2. and the result is not empty', a.n > 50, JSON.stringify(a));

  // B. and it cannot go stale - every input invalidates it
  const b = await p.evaluate(() => {
    const out = {};
    const first = window.hubDeals.deals();
    out.beforeN = first.list.length;

    // (1) the day history
    const raw = JSON.parse(localStorage.getItem('dayEndReport_v6'));
    const k = Object.keys(raw.days)[0];
    raw.days[k].hours['09:00'].tasks.push({ id: 'brandnew', deal: 'Cache Probe Deal',
      stage: 'Closed Won All', number: 'https://app.hubspot.com/contacts/1/deal/7999999', text: 'x', ts: Date.now() });
    localStorage.setItem('dayEndReport_v6', JSON.stringify(raw));
    const afterDay = window.hubDeals.deals();
    out.dayPickedUp = afterDay !== first && afterDay.list.some(d => /Cache Probe Deal/.test(d.name || ''));

    // (2) the deals_v1 store
    const own = JSON.parse(localStorage.getItem('deals_v1') || '{}');
    own.notes = own.notes || {}; own.notes['probe'] = 'changed ' + Date.now();
    localStorage.setItem('deals_v1', JSON.stringify(own));
    const afterOwn = window.hubDeals.deals();
    out.ownPickedUp = afterOwn !== afterDay;

    // (3) the Won Deals tracker
    const tr = JSON.parse(localStorage.getItem('dealsTracker_v1') || '[]');
    tr.push({ id: 'trprobe', deal: 'Tracker Probe', stage: 'Closed Won All', day: '2026-04-02', ts: Date.now() });
    localStorage.setItem('dealsTracker_v1', JSON.stringify(tr));
    const afterTr = window.hubDeals.deals();
    out.trackerPickedUp = afterTr !== afterOwn;
    out.stillCached = window.hubDeals.deals() === afterTr;
    return out;
  });
  check('B1. a change to the day history is picked up at once', b.dayPickedUp === true, JSON.stringify(b));
  check('B2. a change to the deals store is picked up at once', b.ownPickedUp === true, JSON.stringify(b));
  check('B3. a change to the Won Deals tracker is picked up at once', b.trackerPickedUp === true, JSON.stringify(b));
  check('B4. and it caches again afterwards', b.stillCached === true, JSON.stringify(b));

  // C. the cached answer matches a fresh computation, field for field
  const c = await p.evaluate(() => {
    const cached = window.hubDeals.deals();
    const sig = r => r.list.map(d => [d.name, d.stage, d.plan, d.number, d.ts].join('~')).sort().join('|');
    const before = sig(cached);
    // force a recompute by touching an input, then put it back exactly as it was
    const raw = localStorage.getItem('deals_v1');
    localStorage.setItem('deals_v1', (raw || '{}').replace(/}$/, ',"__x":1}'));
    window.hubDeals.deals();
    localStorage.setItem('deals_v1', raw);
    const after = sig(window.hubDeals.deals());
    return { equal: before === after, len: cached.list.length };
  });
  check('C1. the cached list matches a freshly computed one', c.equal === true, JSON.stringify(c));

  // D. Quick Add open and close no longer spend real time in deals()
  const d = await p.evaluate(async () => {
    await new Promise(r => setTimeout(r, 400));
    const doc = document.getElementById('fDay').contentDocument;
    const tab = doc.getElementById('qaTab'), close = doc.getElementById('qaClose');
    if (!tab || !close) return { missing: true };
    let calls = 0, ms = 0;
    const orig = window.hubDeals.deals;
    window.hubDeals.deals = function () { calls++; const t = performance.now(); const v = orig.apply(this, arguments); ms += performance.now() - t; return v; };
    tab.click();   await new Promise(r => setTimeout(r, 800));
    const open = { calls, ms: Math.round(ms) };
    calls = 0; ms = 0;
    close.click(); await new Promise(r => setTimeout(r, 700));
    const shut = { calls, ms: Math.round(ms) };
    window.hubDeals.deals = orig;
    return { open, shut };
  });
  check('D1. Quick Add still asks for the deal list many times', !d.missing && d.open.calls >= 5, JSON.stringify(d));
  // it used to cost 184-247 ms on open and 122-192 ms on close
  check('D2. but opening it now spends almost no time there', !d.missing && d.open.ms < 40, JSON.stringify(d));
  check('D3. and neither does closing it', !d.missing && d.shut.ms < 40, JSON.stringify(d));
  check('E1. no page errors', errs.length === 0, errs.join(' | '));

  await br.close();
  console.log('FAILS ' + fails);
  process.exit(fails ? 1 : 0);
})();
