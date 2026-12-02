// Round 120: calls / WhatsApp / tickets keep their kind in the deal record. Usage: node r120.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const L = 'https://app.hubspot.com/contacts/1/deal/6660001';
const seed = () => { const k = ymd(new Date()); const sup = (t, s) => ({ deal: 'Beta Co', number: L, notes: t, text: t, f: { a: 'x', b: t }, stage: s });
  return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks: [{ id: 't1', deal: 'Beta Co', number: L, notes: 'task note', stage: 'Lead' }], calls: [sup('call note', 'Interested')], whatsapp: [sup('wa note', 'Demo Completed')], tickets: [sup('ticket note', 'Going Live')], other: [] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    const r = await p.evaluate(() => { const d = window.hubDeals.deals().list.filter(x => x.name === 'Beta Co')[0]; const M = window.hubRecord.model('d', d.key); return { sk: d.entries.map(e => e.sk).sort(), tl: M.tl.map(x => x.k + ':' + x.text).sort() }; });
    check(name + ': deal entries know their list', JSON.stringify(r.sk) === JSON.stringify(['calls', 'tasks', 'tickets', 'whatsapp']), JSON.stringify(r.sk));
    check(name + ': All activities has one task, one call, one WhatsApp, one ticket', JSON.stringify(r.tl) === JSON.stringify(['call:call note', 'task:task note', 'ticket:ticket note', 'whatsapp:wa note']), JSON.stringify(r.tl));
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1500);
    const txt = await p.evaluate(() => { const d = window.hubDeals.deals().list.filter(x => x.name === 'Beta Co')[0]; window.hubDeals.openOld(d.key); return (document.querySelector('.dl-rec') || {}).textContent || ''; });
    check(name + ': old deal pop-up lists Call / WhatsApp / Ticket', /Call/.test(txt) && /WhatsApp/.test(txt) && /Ticket/.test(txt), txt.slice(-300));
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
