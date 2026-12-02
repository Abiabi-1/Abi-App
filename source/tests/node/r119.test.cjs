// Round 119: plan details stay safe. Usage: node r119.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dayN = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
const L = 'https://app.hubspot.com/contacts/1/deal/5550001';
const mk = (day, tasks) => ({ date: day, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks, calls: [], whatsapp: [], tickets: [], other: [] } } });
const seed = () => { const days = {}; days[dayN(5)] = mk(dayN(5), [{ id: 'w1', deal: 'Alpha Cafe', number: L, notes: 'won', stage: 'Closed Won All', plan: 'Starter', billing: '', price: '100' }]); days[dayN(1)] = mk(dayN(1), [{ id: 'w2', deal: 'Alpha Cafe', number: L, notes: 'again', stage: 'Closed Won All', plan: 'Professional', billing: 'Monthly', price: '300' }, { id: 't1', deal: 'Alpha Cafe', number: L, notes: 'called', stage: 'Interested', plan: 'Professional', price: '999' }]); return JSON.stringify({ v: 6, days }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.evaluate(() => window.hubShow('deals')); await p.waitForTimeout(1500); await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1500);
    const trk = () => p.evaluate(() => JSON.parse(localStorage.getItem('dealsTracker_v1') || '[]').map(d => ({ deal: d.deal, plan: d.plan, price: d.price })));
    const hubPlan = () => p.evaluate(() => { const d = window.hubDeals.deals().list.filter(x => x.name === 'Alpha Cafe')[0]; return d && { plan: d.plan, price: d.price }; });
    let t = await trk(); check(name + ': tracker shows one deal with the first plan', t.length === 1 && t[0].plan === 'Starter' && t[0].price === '100', JSON.stringify(t));
    let hp = await hubPlan(); check(name + ': Deals overview keeps the first plan (later task / call did not override)', hp && hp.plan === 'Starter' && hp.price === '100', JSON.stringify(hp));
    // backdated Closed Won All with another plan
    await p.evaluate(({ d9, L }) => { const k = 'dayEndReport_v6', o = JSON.parse(localStorage.getItem(k)); o.days[d9] = { date: d9, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks: [{ id: 'w0', deal: 'Alpha Cafe', number: L, notes: 'old', stage: 'Closed Won All', plan: 'Free', price: '0' }], calls: [], whatsapp: [], tickets: [], other: [] } } }; localStorage.setItem(k, JSON.stringify(o)); }, { d9: dayN(9), L });
    await p.evaluate(() => window.hubShow('deals')); await p.waitForTimeout(1500); await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1200);
    t = await trk(); check(name + ': a Closed Won All added for an earlier day does not take over the plan', t.length === 1 && t[0].plan === 'Starter', JSON.stringify(t));
    // already in Closed Won All hides and clears plan details
    const r = await p.evaluate(async () => { const d = document.getElementById('fDay').contentDocument, bl = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'); bl.classList.add('open'); const s = bl.querySelector('.section[data-section="tasks"]'); const f = n => s.querySelector('[data-f="' + n + '"]'); const fire = e => { e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }; f('stage').value = 'Closed Won All'; fire(f('stage')); f('plan').value = 'Professional'; fire(f('plan')); const before = { planHidden: f('plan').classList.contains('hide'), price: f('price').value }; s.querySelector('[data-aw]').click(); await new Promise(r => setTimeout(r, 200)); return { before, planHidden: f('plan').classList.contains('hide'), priceHidden: f('price').classList.contains('hide'), plan: f('plan').value, price: f('price').value, mvr: f('mvr').value, billingHidden: f('billing').classList.contains('hide') }; });
    check(name + ': plan box visible before ticking', !r.before.planHidden, JSON.stringify(r.before));
    check(name + ': "already in Closed Won All" hides and clears plan details', r.planHidden && r.priceHidden && r.billingHidden && r.plan === '' && r.price === '' && r.mvr === '', JSON.stringify(r));
    // saved entry has no plan
    const sv = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; return typeof w.makeTask === 'function' ? w.makeTask({ number: '', deal: 'Zed', notes: 'x', stage: 'Closed Won All', plan: 'Professional', price: '300', aw: '1' }) : null; });
    check(name + ': makeTask with aw stores no plan details', !sv || (sv.aw === 1 && !sv.plan && !sv.price && !sv.billing), JSON.stringify(sv));
    // Deals overview plan editor
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(2200);
    const key = await p.evaluate(() => window.hubDeals.deals().list.filter(x => x.name === 'Alpha Cafe')[0].key);
    await p.evaluate(k => { const c = document.querySelector('#dealsView .cm-pc[data-key="' + k + '"]') || document.querySelector('#dealsView [data-key="' + k + '"]'); c && c.scrollIntoView(); }, key);
    await p.evaluate(k => window.hubDeals.open(k), key); await p.waitForTimeout(900);
    const planBtn = await p.evaluate(() => { const b = document.querySelector('.rc-acts [data-a="planedit"]'); if (b) b.click(); return !!b; });
    check(name + ': the record page has a Plan button', planBtn);
    const has = await p.waitForSelector('#dlPlanF', { timeout: 4000 }).then(() => true).catch(() => false);
    check(name + ': the deal record has a Plan details form', has);
    if (has) {
      await p.evaluate(() => { const f = document.getElementById('dlPlanF').elements; f.plan.value = 'Professional'; f.plan.dispatchEvent(new Event('change', { bubbles: true })); f.billing.value = 'Annual'; f.billing.dispatchEvent(new Event('change', { bubbles: true })); });
      const pr = await p.evaluate(() => document.getElementById('dlPlanF').elements.price.value); check(name + ': price fills in from the plan', !!pr, pr);
      await p.evaluate(() => document.querySelector('.dl-ov [data-a="saveplan"]').click()); await p.waitForTimeout(900);
      t = await trk(); check(name + ': saved plan reaches the Won Deals tracker', t.length === 1 && t[0].plan === 'Professional', JSON.stringify(t));
      hp = await hubPlan(); check(name + ': Deals overview shows the new plan', hp && hp.plan === 'Professional', JSON.stringify(hp));
    }
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
