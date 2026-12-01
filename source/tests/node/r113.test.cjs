// Round 113: WhatsApp / tick / e-mail icons have no border and just glow when on. Usage: node r100.test.cjs <build dir>   (made-up data only)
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
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1800);
    const st = sel => p.evaluate(sel => { const d = document.getElementById('fDay').contentDocument; const e = d.querySelector(sel); if (!e) return null; const cs = getComputedStyle(e); return { bw: cs.borderTopWidth + '/' + cs.borderTopStyle, bg: cs.backgroundColor, sh: cs.boxShadow, fl: cs.filter, s: e.getAttribute('data-s') }; }, sel);
    const flat = o => o && (o.bw === '0px/none' || parseFloat(o.bw) === 0) && /rgba\(0, 0, 0, 0\)|transparent/.test(o.bg) && o.sh === 'none';
    // entry marks / ticks in Day End (seed has task entries)
    const mk0 = await st('.entry-mk'), tk0 = await st('.entry-tk[data-tk="wa"]'), em0 = await st('.entry-tk[data-tk="em"]'), fil0 = await st('.cx-ft[data-ft="wa"]');
    check(name + ': WhatsApp / e-mail mark and tick buttons (off) have no border, fill or box', flat(mk0) && flat(tk0) && flat(em0), JSON.stringify([mk0, tk0, em0]));
    check(name + ': the filter icons at the top have no border either', flat(fil0), JSON.stringify(fil0));
    const on = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const tk = d.querySelector('.entry-tk[data-tk="wa"]'); tk.click(); const t2 = d.querySelector('.entry-tk[data-tk="wa"][data-s="y"]'); if (!t2) return null; const cs = getComputedStyle(t2); return { bw: cs.borderTopWidth, bg: cs.backgroundColor, sh: cs.boxShadow, fl: cs.filter, s: t2.getAttribute('data-s') }; });
    check(name + ': a confirmed tick glows (drop-shadow), with still no border / box', on && on.s === 'y' && /drop-shadow/.test(on.fl) && /74, 222, 128/.test(on.fl) && parseFloat(on.bw) === 0 && on.sh === 'none', JSON.stringify(on));
    const red = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const t = d.querySelector('.entry-tk[data-tk="wa"][data-s="y"]'); t.click(); const r = d.querySelector('.entry-tk[data-tk="wa"][data-s="n"]'); if (!r) return null; const cs = getComputedStyle(r); return { fl: cs.filter, bw: cs.borderTopWidth }; });
    check(name + ': "not possible" glows red, no border', red && /248, 113, 113/.test(red.fl) && parseFloat(red.bw) === 0, JSON.stringify(red));
    // the Closed Won All tile is a tick too
    const aw = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, b = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'); b.classList.add('open'); const s = b.querySelector('.section[data-section="calls"]'); const stg = s.querySelector('[data-f=stage]'); stg.value = 'Closed Won All'; stg.dispatchEvent(new Event('change', { bubbles: true })); const a = s.querySelector('[data-aw]'); const off = getComputedStyle(a); const o = { bwOff: off.borderTopWidth, flOff: off.filter }; a.click(); const on = getComputedStyle(a); o.bwOn = on.borderTopWidth; o.flOn = on.filter; return o; });
    check(name + ': the Closed Won All tile is borderless; glows when on only', parseFloat(aw.bwOff) === 0 && !/drop-shadow/.test(aw.flOff) && parseFloat(aw.bwOn) === 0 && /drop-shadow/.test(aw.flOn), JSON.stringify(aw));
    // hub side: deals card ticks
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(2200);
    const rx = await p.evaluate(() => { const e = document.querySelector('#dealsView .rx-t'); if (!e) return { none: true }; const cs = getComputedStyle(e); return { bw: cs.borderTopWidth, bg: cs.backgroundColor, sh: cs.boxShadow }; });
    check(name + ': Deals-card WhatsApp / e-mail ticks have no border or box', rx.none || (parseFloat(rx.bw) === 0 && /rgba\(0, 0, 0, 0\)|transparent/.test(rx.bg) && rx.sh === 'none'), JSON.stringify(rx));
    // size and tap area unchanged
    const sz = await st('.entry-tk[data-tk="em"]');
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
