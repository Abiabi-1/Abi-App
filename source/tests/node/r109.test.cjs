// Round 109: deal name + HubSpot link on calls, WhatsApp and tickets. Usage: node r100.test.cjs <build dir>   (made-up data only)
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
    const F = () => document.getElementById('fDay').contentDocument;
    // open the current hour block and fill the calls section
    const done = await p.evaluate(() => {
      const d = document.getElementById('fDay').contentDocument, w = document.getElementById('fDay').contentWindow;
      const blk = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'); blk.classList.add('open');
      const out = {};
      ['calls', 'whatsapp', 'tickets'].forEach(sk => { const sec = blk.querySelector('.section[data-section="' + sk + '"]'); out[sk] = [...sec.querySelectorAll('[data-f]')].map(i => i.dataset.f).join(','); });
      return out;
    });
    check(name + ': Calls and WhatsApp have no Deal / ticket name box any more; Tickets keeps its boxes', done.calls === 'hslink,dealname,reason' && done.whatsapp === 'hslink,dealname,inquiry' && /hslink,dealname,type,desc/.test(done.tickets), JSON.stringify(done));
    const add = (sk, vals) => p.evaluate(({ sk, vals }) => {
      const d = document.getElementById('fDay').contentDocument, blk = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'), sec = blk.querySelector('.section[data-section="' + sk + '"]');
      Object.keys(vals).forEach(k => { sec.querySelector('[data-f="' + k + '"]').value = vals[k]; });
      sec.querySelector('[data-add]').click();
    }, { sk, vals });
    const link = 'https://app.hubspot.com/contacts/1/deal/77001';
    await add('calls', { hslink: link, dealname: 'Trace Co', reason: 'asked about price' }); await p.waitForTimeout(300);
    await add('whatsapp', { dealname: 'Trace Co', inquiry: 'sent menu' }); await p.waitForTimeout(300);
    await add('tickets', { hslink: link, dealname: 'Trace Co', type: 'support', desc: 'printer offline' }); await p.waitForTimeout(300);
    await add('calls', { reason: 'plain call' }); await p.waitForTimeout(300);
    const st = await p.evaluate(() => { const days = JSON.parse(localStorage.getItem('dayEndReport_v6')).days; const o = { calls: [], whatsapp: [], tickets: [] }; Object.values(days).forEach(d => Object.values(d.hours || {}).forEach(h => ['calls', 'whatsapp', 'tickets'].forEach(sk => (h[sk] || []).forEach(e => { if (JSON.stringify(e).indexOf('Trace') >= 0 || JSON.stringify(e).indexOf('plain call') >= 0) o[sk].push(e); })))); return o; });
    const c0 = st.calls.find(e => typeof e === 'object'), c1 = st.calls.find(e => typeof e === 'string');
    check(name + ': a call with deal name + link is saved with both (and the old text)', c0 && c0.deal === 'Trace Co' && c0.number === link && c0.notes === 'asked about price', JSON.stringify(c0));
    check(name + ': a call without them is still saved as plain text', typeof c1 === 'string' && c1 === 'plain call', JSON.stringify(c1));
    check(name + ': WhatsApp (name only) and ticket (name + link) are saved too', st.whatsapp.some(e => e.deal === 'Trace Co') && st.tickets.some(e => e.deal === 'Trace Co' && e.number === link), JSON.stringify([st.whatsapp, st.tickets]));
    const show = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const ents = [...d.querySelectorAll('.entry')].filter(e => /Trace Co/.test(e.textContent)); return { n: ents.length, link: ents.filter(e => e.querySelector('.entry-link')).length, report: (d.getElementById('reportPreview') || {}).textContent.indexOf('Trace Co') >= 0 }; });
    check(name + ': entries show the deal name; those with a link show the ↗ button; the report line has the deal name', show.n >= 3 && show.link >= 2 && show.report, JSON.stringify(show));
    // edit loads everything back
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const e = [...d.querySelectorAll('.entry')].find(x => /asked about price/.test(x.textContent)); e.querySelector('[data-edit]').click(); }); await p.waitForTimeout(400);
    const ed = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const sec = d.querySelector('.section.editing, .section[data-section="calls"] .entry.editing') ; const s = [...d.querySelectorAll('.section[data-section="calls"]')].find(x => x.querySelector('.entry.editing')); const g = k => s.querySelector('[data-f="' + k + '"]').value; return { link: g('hslink'), deal: g('dealname'), reason: g('reason') }; });
    check(name + ': Edit puts all three boxes back', ed.link === link && ed.deal === 'Trace Co' && ed.reason === 'asked about price', JSON.stringify(ed));
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const s = [...d.querySelectorAll('.section[data-section="calls"]')].find(x => x.querySelector('.entry.editing')); s.querySelector('[data-f="reason"]').value = 'edited reason'; s.querySelector('[data-add]').click(); }); await p.waitForTimeout(400);
    check(name + ': saving the edit updates the entry', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('dayEndReport_v6'))).indexOf('edited reason') >= 0));
    // an old "Name: text" call (saved before this round) edits into Deal name + Reason
    await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, k = w.eval('state.date'), hk = Object.keys(w.eval('state.hours'))[0] || '09:00'; const slot = w.ensureHourSlot(hk); slot.calls.push('Old Co: old reason text'); w.saveState(); w.renderBlocks(); });
    await p.waitForTimeout(400);
    const old = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const e = [...d.querySelectorAll('.entry')].find(x => /Old Co/.test(x.textContent)); if (!e) return null; e.querySelector('[data-edit]').click(); const s = [...d.querySelectorAll('.section[data-section="calls"]')].find(x => x.querySelector('.entry.editing')); return s ? { deal: s.querySelector('[data-f="dealname"]').value, reason: s.querySelector('[data-f="reason"]').value } : null; });
    check(name + ': editing an old "Name: text" call puts the name in Deal name and the text in Reason', old && old.deal === 'Old Co' && old.reason === 'old reason text', JSON.stringify(old));
    // privacy: a phone number in the link box is cut out
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, blk = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'), sec = blk.querySelector('.section[data-section="whatsapp"]'); sec.querySelector('[data-f="hslink"]').value = '5551234567'; sec.querySelector('[data-f="dealname"]').value = 'Phone Co'; sec.querySelector('[data-f="inquiry"]').value = 'x'; sec.querySelector('[data-add]').click(); }); await p.waitForTimeout(400);
    check(name + ': a phone number typed in the link box is not stored', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('dayEndReport_v6'))).indexOf('5551234567') < 0));
    // the deal record / call history see it
    await p.evaluate(() => window.hubCalls.bust && window.hubCalls.bust());
    const ev = await p.evaluate(() => window.hubCalls.events().filter(e => e.imp === 1).length);
    check(name + ': the call history reads the new call entries', ev >= 1, ev);
    // Quick Add
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
    const qa = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const b = d.querySelector('#qaTypes [data-t="calls"], #qaPanel [data-type="calls"], #qaPanel [data-k="calls"]'); if (b) b.click(); const f = d.getElementById('qaForm'); return f ? [...f.querySelectorAll('[data-f]')].map(i => i.dataset.f).join(',') : null; }); 
    check(name + ': Quick Add (Calls) has the new boxes too', !!qa && /hslink,dealname/.test(qa), qa);
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
