// Round 111: calls / WhatsApp / tickets like tasks (recognise link + name, stage, already-won button). Usage: node r100.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const days = {}, now = new Date(); for (let i = 0; i < 12; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d), tasks = []; for (let j = 0; j < 4; j++) tasks.push({ id: 'e' + i + j, deal: 'Cafe ' + ((i * 4 + j) % 9), number: 'https://app.hubspot.com/contacts/1/deal/' + (700 + (i * 4 + j) % 9), notes: 'x', stage: 'Interested' }); if (i === 0) { tasks.push({ id: 'ns1', deal: 'NoStage Co', number: 'https://app.hubspot.com/contacts/1/deal/9100', notes: 'x', stage: '' }); tasks.push({ id: 'nl1', deal: 'NoLink Co', number: '', notes: 'x', stage: 'Lead' }); } days[k] = { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks, calls: [{ deal: 'C' + i, notes: 'y' }], whatsapp: [], tickets: [], other: [] } } }; } return JSON.stringify({ v: 6, days }); };
const won = () => JSON.stringify([0, 1, 2, 3, 4].map(i => ({ day: ymd(new Date(Date.now() - i * 864e5)), deal: 'Won ' + i, number: '', notes: '', plan: i % 2 ? 'Starter' : 'Pro', billing: '', price: String(100 + i) })));
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('dealsTracker_v1', a.w); }, arg: { d: seed(), w: won() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1500);
    const sec = sk => `(function(){var d=document.getElementById('fDay').contentDocument,b=d.querySelector('.hour-block.is-now')||d.querySelector('.hour-block');b.classList.add('open');return b.querySelector('.section[data-section="${sk}"]')})()`;
    const setv = (sk, vals, ev) => p.evaluate(({ sk, vals, ev }) => { const d = document.getElementById('fDay').contentDocument, b = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'), s = b.querySelector('.section[data-section="' + sk + '"]'); Object.keys(vals).forEach(k => { const e = s.querySelector('[data-f="' + k + '"]'); e.value = vals[k]; e.dispatchEvent(new Event(ev || 'input', { bubbles: true })); if (ev !== 'none') e.dispatchEvent(new Event('change', { bubbles: true })); }); }, { sk, vals, ev });
    const val = (sk, f) => p.evaluate(({ sk, f }) => { const d = document.getElementById('fDay').contentDocument, b = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'); return b.querySelector('.section[data-section="' + sk + '"] [data-f="' + f + '"]').value; }, { sk, f });
    const link1 = await p.evaluate(() => window.hubDeals.deals().list.filter(x => x.name === 'Cafe 1')[0].links[0]);
    // ---- 1. recognise: link -> name, name -> link, "Use last details" bar
    for (const sk of ['calls', 'whatsapp', 'tickets']) {
      await setv(sk, { number: '', deal: '' }); await p.waitForTimeout(100);
      await setv(sk, { number: link1 }); await p.waitForTimeout(900);
      const nm = await val(sk, 'deal');
      check(name + ': ' + sk + ' – a known HubSpot link fills the deal name', nm === 'Cafe 1', nm);
      await setv(sk, { number: '', deal: '' }); await p.waitForTimeout(150);
      await setv(sk, { deal: 'Cafe 2' }); await p.waitForTimeout(900);
      const ln = await val(sk, 'number'), hint = await p.evaluate(sk => { const d = document.getElementById('fDay').contentDocument; return !!d.querySelector('.hour-block .section[data-section="' + sk + '"] .dp-hint, .dp-hint'); }, sk);
      check(name + ': ' + sk + ' – a known deal name fills the link and shows the "Use last details" bar', /hubspot/.test(ln) && hint, JSON.stringify([ln, hint]));
      await setv(sk, { number: '', deal: '' }, 'none');
    }
    // ---- 2. stage row on all three sections
    const rows = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, b = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'); const o = {}; ['tasks', 'calls', 'whatsapp', 'tickets'].forEach(sk => { const s = b.querySelector('.section[data-section="' + sk + '"]'); o[sk] = !!s.querySelector('[data-f="stage"]') && !!s.querySelector('[data-aw]'); }); return o; });
    check(name + ': stage row + "already in Closed Won All" button on Tasks, Calls, WhatsApp, Tickets', rows.tasks && rows.calls && rows.whatsapp && rows.tickets, JSON.stringify(rows));
    const add = sk => p.evaluate(sk => { const d = document.getElementById('fDay').contentDocument, b = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'); b.querySelector('.section[data-section="' + sk + '"] [data-add]').click(); }, sk);
    const stageOf = nm => p.evaluate(nm => { const d = window.hubDeals.deals().list.filter(x => x.name === nm)[0]; return d && d.stage; }, nm);
    // ---- 3. stage from a call / WhatsApp / ticket updates the deal
    await setv('calls', { deal: 'Stage Call Co', number: 'https://app.hubspot.com/contacts/1/deal/81001', reason: 'rang' , stage: 'Interested' }); await add('calls'); await p.waitForTimeout(500);
    await setv('whatsapp', { deal: 'Stage Wa Co', number: 'https://app.hubspot.com/contacts/1/deal/81002', inquiry: 'sent info', stage: 'Demo Completed' }); await add('whatsapp'); await p.waitForTimeout(500);
    await setv('tickets', { deal: 'Stage Tk Co', number: 'https://app.hubspot.com/contacts/1/deal/81003', type: 'support', desc: 'fixed it', stage: 'Going Live' }); await add('tickets'); await p.waitForTimeout(500);
    const sts = [await stageOf('Stage Call Co'), await stageOf('Stage Wa Co'), await stageOf('Stage Tk Co')];
    check(name + ': a stage set on a call / WhatsApp / ticket becomes the deal stage', sts.join('|') === 'Interested|Demo Completed|Going Live', sts.join('|'));
    // ---- 4. Closed Won All: with the button stays out of the tracker, without goes in
    const planOpt = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, s = (d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block')).querySelector('.section[data-section="calls"] [data-f="plan"]'); return [...s.options].map(o => o.value).filter(Boolean)[0]; });
    const wonBefore = await p.evaluate(() => JSON.parse(localStorage.getItem('dealsTracker_v1') || '[]').length);
    await setv('calls', { deal: 'Old Won Co', number: 'https://app.hubspot.com/contacts/1/deal/82001', reason: 'asked about invoice', stage: 'Closed Won All' }, 'input'); await p.waitForTimeout(300);
    await setv('calls', { plan: planOpt, price: '10' }); await p.waitForTimeout(200);
    const awVisible = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, s = (d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block')).querySelector('.section[data-section="calls"]'); return !s.querySelector('[data-aw-wrap]').classList.contains('hide'); });
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, s = (d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block')).querySelector('.section[data-section="calls"]'); s.querySelector('[data-aw]').click(); });
    await add('calls'); await p.waitForTimeout(500);
    await setv('calls', { deal: 'New Won Co', number: 'https://app.hubspot.com/contacts/1/deal/82002', reason: 'paid today', stage: 'Closed Won All' }, 'input'); await p.waitForTimeout(300);
    await setv('calls', { plan: planOpt, price: '10' }); await p.waitForTimeout(200);
    await add('calls'); await p.waitForTimeout(500);
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1500);
    const tr = await p.evaluate(() => JSON.parse(localStorage.getItem('dealsTracker_v1') || '[]').map(d => d.deal));
    const saved = await p.evaluate(() => { const days = JSON.parse(localStorage.getItem('dayEndReport_v6')).days; let aw = null; Object.values(days).forEach(d => Object.values(d.hours || {}).forEach(h => (h.calls || []).forEach(e => { if (e && e.deal === 'Old Won Co') aw = e; }))); return aw; });
    check(name + ': the "already in Closed Won All" button appears once the stage is Closed Won All', awVisible);
    check(name + ': the entry keeps the tick (aw) and the stage', saved && saved.aw === 1 && saved.stage === 'Closed Won All', JSON.stringify(saved));
    check(name + ': ticked entry is NOT in the Won Deals tracker; the unticked one is', tr.indexOf('Old Won Co') < 0 && tr.indexOf('New Won Co') >= 0 && tr.length === wonBefore + 1, JSON.stringify([wonBefore, tr.slice(-3)]));
    check(name + ': the ticked deal is still Closed Won All in Deals, and the Won count follows the tracker only', (await stageOf('Old Won Co')) === 'Closed Won All' && (await p.evaluate(() => window.hubLib.won().every(w => w.deal !== 'Old Won Co'))));
    // ---- 5. edit keeps the tick and the stage
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1200);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const e = [...d.querySelectorAll('.entry')].find(x => /Old Won Co/.test(x.textContent)); e.querySelector('[data-edit]').click(); }); await p.waitForTimeout(500);
    const ed = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const s = [...d.querySelectorAll('.section[data-section="calls"]')].find(x => x.querySelector('.entry.editing')); return { stage: s.querySelector('[data-f="stage"]').value, aw: s.querySelector('[data-f="aw"]').value, pressed: s.querySelector('[data-aw]').getAttribute('aria-pressed') }; });
    check(name + ': Edit shows the stage and the ticked button', ed.stage === 'Closed Won All' && ed.aw === '1' && ed.pressed === 'true', JSON.stringify(ed));
    // ---- 6. a task with the tick also stays out of the tracker
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelector('.entry-edit[data-cancel], [data-cancel]') && d.querySelector('[data-cancel]').click(); });
    check(name + ': report line says "Already in Closed Won All"', await p.evaluate(() => (document.getElementById('fDay').contentDocument.getElementById('reportPreview').textContent || '').indexOf('Already in Closed Won All') >= 0));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
