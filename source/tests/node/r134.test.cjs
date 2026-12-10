// R134: ticket over many hours counts once; Quick Add contact ticks. Usage: node r134.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const E0 = () => ({ tasks: [], calls: [], whatsapp: [], tickets: [], other: [] });
const seed = () => { const k = ymd(new Date()); const h = {}; ['09:00', '10:00', '11:00'].forEach(x => h[x] = E0()); h['09:00'].tickets = ['[Billing] Printer not working', '[Setup] Menu import']; h['10:00'].tickets = ['[billing]  printer not working!']; h['11:00'].tickets = [{ text: '[Setup] Menu import', number: '' }, '[Billing] Printer not working']; return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '09:00', shiftEnd: '21:00', hours: h } } }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
    const R = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const rep = d.getElementById('reportPreview').textContent; return { rep, totals: (rep.match(/Tickets Attended: (\d+)\n/g) || []).slice(-1)[0], badges: [...d.querySelectorAll('.tk-badge')].map(x => x.textContent), hub: window.hubTk.n(JSON.parse(localStorage.getItem('dayEndReport_v6')).days[Object.keys(JSON.parse(localStorage.getItem('dayEndReport_v6')).days)[0]].hours) }; });
    check(name + ': report totals count 2 tickets (3 hours of one + 1 other, Menu import twice)', /Totals[\s\S]*Tickets Attended: 2\n/.test(R.rep), R.rep.slice(-300));
    check(name + ': continued lines marked in the report', /\(continued\)/.test(R.rep) && /Ticket continues at/.test(R.rep), R.rep.slice(0, 600));
    check(name + ': badges drawn', R.badges.some(x => /× 3 hours/.test(x)) && R.badges.filter(x => x === 'continued').length === 3, JSON.stringify(R.badges));
    check(name + ': hub counter = 2', R.hub === 2, R.hub);
    // Continue button
    const before = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelectorAll('.hour-block').forEach(x => x.classList.add('open')); return d.querySelectorAll('[data-tkc]').length; });
    check(name + ': Continue button on every ticket entry', before === 5, before);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelector('[data-tkc][data-hk="09:00"][data-i="1"]').click(); }); await p.waitForTimeout(500);
    const C = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; return { rep: d.getElementById('reportPreview').textContent, n: JSON.parse(localStorage.getItem('dayEndReport_v6')) }; });
    check(name + ': Continue adds an entry but total stays 2', /Totals[\s\S]*Tickets Attended: 2\n/.test(C.rep), C.rep.slice(-300));
    // Quick Add ticks
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.getElementById('qaTab').click(); }); await p.waitForTimeout(1200);
    const Q = await p.evaluate(async () => { const d = document.getElementById('fDay').contentDocument; const f = d.getElementById('qaForm'); const sr = f.querySelector('.stage-row'), ln = f.querySelector('.r134-mk'); const nt = f.querySelector('[data-f="notes"]'); f.querySelector('[data-f="number"]').value = ''; f.querySelector('[data-f="deal"]') && (f.querySelector('[data-f="deal"]').value = 'Zed Co'); nt.value = 'WhatsApp sent to owner'; nt.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 400)); const pi = ln && ln.querySelector('.cx-pr[data-ch="wa"] .cx-pi'); return { below: !!(sr && ln && sr.nextElementSibling === ln), oneLine: ln ? (() => { const r = [...ln.querySelectorAll('.cx-pi,.cx-tk')].map(x => Math.round(x.getBoundingClientRect().top)); return Math.max(...r) - Math.min(...r) < 6; })() : false, n: ln ? ln.querySelectorAll('.cx-pi,.cx-tk').length : 0, lit: pi && pi.getAttribute('data-m') }; });
    check(name + ': icons + ticks in one line right under the stage row', Q.below && Q.oneLine && Q.n === 4, JSON.stringify(Q));
    check(name + ': WhatsApp icon lights up from the note', Q.lit === 'g', JSON.stringify(Q));
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelector('#qaForm .r134-mk .cx-tk[data-ch="em"]').click(); }); await p.waitForTimeout(300);
    const T = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; return d.querySelector('#qaForm .r134-mk .cx-tk[data-ch="em"]').getAttribute('data-s'); });
    check(name + ': tick toggles to ✓', T === 'y', T);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.getElementById('qaAdd').click(); }); await p.waitForTimeout(700);
    const S = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('dayEndReport_v6'))));
    check(name + ': the entry keeps the email tick', /"tk":\{[^}]*"em":"y"/.test(S), S.match(/"tk":\{[^}]*\}/g));
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); process.exit(fails ? 1 : 0);
})();
