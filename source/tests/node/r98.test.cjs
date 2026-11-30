// Round 98: tidy deal cards, clock icon back, Quick Add look in Deals, moon Quick Add that leaves the page usable, no focus ring on nav. Usage: node r98.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), K = (() => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); })();
const seed = () => JSON.stringify({ v: 6, days: { [K]: { date: K, shiftStart: '00:00', shiftEnd: '23:00', hours: { '09:00': { tasks: [{ id: 'a', deal: '[SIGNUP] A very long deal name that wraps over lines', number: 'https://app.hubspot.com/contacts/1/deal/701', notes: 'x', stage: 'Interested', price: '120', plan: 'Starter' }, { id: 'b', deal: 'Shop Two', number: '', notes: 'x', stage: 'Interested' }], calls: [{ deal: 'Shop Two', notes: 'y' }], whatsapp: [], tickets: [], other: [] } } } } });
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a); }, arg: seed() } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubR97 && window.hubOpenDayQA, null, { timeout: 25000 }); await p.waitForTimeout(2000);
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(2200);
    const g = await p.evaluate(() => {
      const cards = [...document.querySelectorAll('#dealsView .cm-pc[data-key]')].filter(c => c.getClientRects().length), out = { n: cards.length, overlap: 0, noClock: 0, outside: 0 };
      cards.forEach(c => { const cr = c.getBoundingClientRect(), kids = [...c.children].filter(k => k.getClientRects().length && getComputedStyle(k).position !== 'absolute'); for (let i = 0; i < kids.length; i++) { const a = kids[i].getBoundingClientRect(); if (a.left < cr.left - 1 || a.right > cr.right + 1) out.outside++; for (let j = i + 1; j < kids.length; j++) { const d = kids[j].getBoundingClientRect(); if (!(a.right <= d.left + 0.5 || d.right <= a.left + 0.5 || a.bottom <= d.top + 0.5 || d.bottom <= a.top + 0.5)) out.overlap++; } } const pill = c.querySelector('.hc-pill'); if (!pill || pill.getBoundingClientRect().width < 14) out.noClock++; });
      return out; });
    check(name + ': deal cards – nothing overlaps or leaves the card, clock icon on every card', g.n >= 2 && !g.overlap && !g.outside && !g.noClock, JSON.stringify(g));
    const pos = await p.evaluate(() => { const xs = [...document.querySelectorAll('#dealsView .cm-pc[data-key] .hc-pill')].filter(e => e.getClientRects().length).map(e => Math.round(e.getBoundingClientRect().right - e.closest('.cm-pc').getBoundingClientRect().right)); return xs; });
    check(name + ': the clock icon sits in the same place on every card', pos.length >= 2 && pos.every(x => x === pos[0]), JSON.stringify(pos));
    await p.evaluate(() => document.querySelector('#dlQaTab').click()); await p.waitForTimeout(800);
    const q = await p.evaluate(() => { const e = document.querySelector('#dlQaPanel,.ld-qapanel'), cs = getComputedStyle(e); return { img: /url\(/.test(cs.backgroundImage), border: cs.borderLeftWidth, title: getComputedStyle(e.querySelector('.ld-qah b'), '::before').content }; });
    check(name + ': Deals Quick Add has the Day End look (filigree, no border, ⚡ title)', q.img && q.border === '0px' && /⚡/.test(q.title), JSON.stringify(q));
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    // moon Quick Add on another page
    await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(900); await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1800);
    const m = await p.evaluate(() => { const f = document.getElementById('fDay').getBoundingClientRect(); return { l: Math.round(f.left), t: Math.round(f.top), w: Math.round(f.width), h: Math.round(f.height) }; });
    check(name + ': the moon Quick Add covers only its own panel (' + (touch ? 'bottom sheet' : 'right side') + ')', touch ? m.h < 700 && m.t > 100 : m.w <= 430 && m.l > 700, JSON.stringify(m));
    // page behind stays usable: click a section tab and the tasks quick input
    await p.evaluate(() => { const t = document.querySelector('.tab[data-t=analytics]') || document.querySelector('#dock49 [data-t=analytics]'); if (t) t.click(); }); await p.waitForTimeout(900);
    const still = await p.evaluate(() => ({ view: !!document.querySelector('#analyticsView') && document.getElementById('analyticsView').getClientRects().length > 0, qa: !!document.getElementById('fDay').contentDocument.getElementById('qaPanel').classList.contains('open') }));
    check(name + ': page behind works while it is open (switched section) and the panel stays open', still.view && still.qa, JSON.stringify(still));
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.getElementById('qaClose').click(); }); await p.waitForTimeout(700);
    check(name + ': Close closes it and the page layout is back', await p.evaluate(() => !document.getElementById('fDay').classList.contains('qa-sheet')));
    check(name + ': early focus-ring kill is in the page', await p.evaluate(() => !!document.getElementById('hubFocusKill')));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
