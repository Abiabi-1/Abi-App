// Round 123: copy deal name + HubSpot link from calls / WhatsApp / tickets. Usage: node r123.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const LK = 'https://app.hubspot.com/contacts/1/deal/9990001';
const sup = t => ({ deal: 'Gamma Co', number: LK, notes: t, text: t, f: { a: '', b: t } });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks: [{ id: 't1', deal: 'Gamma Co', number: LK, notes: 'task note', stage: 'Lead' }], calls: [sup('call note'), 'plain call text'], whatsapp: [sup('wa note')], tickets: [sup('ticket note')], other: [] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, h = w.hubEntryCopy, st = w.eval('state.hours["08:00"]'); const o = {}; ['tasks', 'calls', 'whatsapp', 'tickets'].forEach(sk => { const arr = st[sk]; o[sk] = h.chips(sk, arr[0]).map(c => c[0] + '=' + (c[0] === 'num' || c[0] === 'name' ? c[2] : '')).filter(x => /^(num|name)=/.test(x)); }); o.plain = h.chips('calls', st.calls[1]).map(c => c[0]); return o; });
    ['tasks', 'calls', 'whatsapp', 'tickets'].forEach(sk => check(name + ': ' + sk + ' entry offers Deal name + HubSpot link copy', JSON.stringify(r[sk].sort()) === JSON.stringify(['name=Gamma Co', 'num=' + LK].sort()), JSON.stringify(r[sk])));
    check(name + ': a plain-text call is unchanged (no deal name / link buttons)', !r.plain.includes('name') && !r.plain.includes('num'), JSON.stringify(r.plain));
    const dom = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const bl = [...d.querySelectorAll('.hour-block')].filter(x => x.querySelector('.entry'))[0]; bl.classList.add('open'); return [...bl.querySelectorAll('.entry')].map(en => [...en.querySelectorAll('.cp-chip')].map(c => c.getAttribute('data-cp')).join(',')); });
    check(name + ': copy buttons are drawn on every entry', dom.length >= 4 && dom.slice(0, 4).every(x => /num/.test(x) && /name/.test(x)) || dom.filter(x => /num/.test(x) && /name/.test(x)).length >= 4, JSON.stringify(dom));
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
