// Round 129: clearing the deal name / link box stays cleared; "Use last details" puts both back. Usage: node r129.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const LK = 'https://app.hubspot.com/contacts/1/deal/4440001';
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [{ id: 't1', deal: 'Echo Cafe', number: LK, notes: 'x', stage: 'Interested' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const bl = d.querySelector('.hour-block[data-hk="09:00"]'); bl.classList.add('open'); bl.scrollIntoView({ block: 'start' }); });
    await p.waitForTimeout(500);
    const fr = p.frameLocator('#fDay'), sec = '.hour-block[data-hk="09:00"] .section[data-section="tasks"] ';
    const link = fr.locator(sec + '[data-f="number"]'), deal = fr.locator(sec + '[data-f="deal"]');
    await link.fill(LK); await link.dispatchEvent('input'); await p.waitForTimeout(900);
    check(name + ': a known link fills the deal name', (await deal.inputValue()) === 'Echo Cafe', await deal.inputValue());
    await deal.fill(''); await p.waitForTimeout(1000);
    check(name + ': after clearing the deal name it stays empty', (await deal.inputValue()) === '', await deal.inputValue());
    await link.fill(''); await p.waitForTimeout(300); await deal.fill('Echo Cafe'); await p.waitForTimeout(300); await link.fill(''); await p.waitForTimeout(1000);
    check(name + ': after clearing the link it stays empty', (await link.inputValue()) === '', await link.inputValue());
    // bring the hint back: type the name again, clear the link, then "Use last details"
    await deal.fill('Echo Cafe'); await deal.dispatchEvent('input'); await p.waitForTimeout(900);
    const use = fr.locator(sec + '.dp-use, .hour-block[data-hk="09:00"] .dp-use').first();
    if (await use.count()) { await use.click(); await p.waitForTimeout(400); check(name + ': "Use last details" puts the link back', (await link.inputValue()) === LK, await link.inputValue()); }
    else check(name + ': "Use last details" button is shown', false);
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
