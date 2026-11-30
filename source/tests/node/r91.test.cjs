// Round 91: glow look + the number stepper that stays inside the box. Usage: node r91.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), K = (() => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); })();
const seed = () => JSON.stringify({ v: 6, days: { [K]: { date: K, shiftStart: '00:00', shiftEnd: '23:00', hours: { '09:00': { tasks: [{ id: 'a', deal: 'Cafe', number: '', notes: 'x', stage: 'Interested' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } });
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 860 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a); }, arg: seed() } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubR91 && window.hubToday, null, { timeout: 25000 });
    await p.evaluate(() => window.hubTasksAdd({ id: 'o1', title: 'Old', due: '2025-01-01', priority: 'normal' }));
    // stepper: always inside the box, tiny, number not covered – even when the page shifts under it
    await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(700); await p.evaluate(() => document.querySelector('[data-r83=today]').click()); await p.waitForSelector('#r83Goal', { timeout: 8000 }); await p.waitForTimeout(900);
    await p.evaluate(() => { const i = document.getElementById('r83Goal'); i.scrollIntoView({ block: 'center' }); i.focus(); }); await p.waitForTimeout(1500);
    const g = await p.evaluate(() => { const e = document.getElementById('r83Goal'), i = e.getBoundingClientRect(), s = document.getElementById('r87Step').getBoundingClientRect(); return { inside: s.left >= i.left && s.right <= i.right && s.top >= i.top && s.bottom <= i.bottom, h: s.height, w: s.width, pad: parseFloat(getComputedStyle(e).paddingRight) }; });
    check(name + ': target stepper is inside the number box, tiny, leaves room for the number', g.inside && g.h <= 26 && g.w <= 44 && g.pad >= g.w, JSON.stringify(g));
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(600);
    check(name + ': stepper gone and box padding restored after leaving', await p.evaluate(() => getComputedStyle(document.getElementById('r87Step')).display === 'none' && !document.getElementById('r83Goal').style.paddingRight));
    // tab dot
    await p.evaluate(() => window.hubR91.dots()); check(name + ': Tasks tab shows the overdue dot', await p.evaluate(() => !!document.querySelector('.tab[data-t=tasks] .r91-dot')));
    // Day End look
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1800);
    const d = await p.evaluate(() => { const f = document.getElementById('fDay').contentDocument, w = f.defaultView, q = s => f.querySelector(s); const bd = s => { const e = q(s); return e ? w.getComputedStyle(e) : null; };
      const add = bd('.btn-add'), cnt = bd('.section-count'), chip = bd('.entry-tags .chip'), sec = bd('.section'), sty = f.getElementById('r91Fr');
      return { inj: !!sty, pulse: add && getComputedStyle(q('.btn-add'), '::after').animationName.indexOf('r100Pulse') >= 0, fill: add && /radial-gradient/.test(add.backgroundImage), dot: cnt && cnt.borderTopWidth === '0px' && parseFloat(cnt.borderTopLeftRadius) >= 12 && q('.section-count').textContent.trim() !== '', chip: chip && chip.borderTopWidth === '0px' && /radial/.test(chip.backgroundImage), secBorder: sec && sec.borderTopColor === 'rgba(0, 0, 0, 0)', hasTitle: getComputedStyle(q('.report-title'), '::after').content !== 'none' }; });
    check(name + ': Day End: glow edge, pulsing filled + Add, glowing count dot with number, glowing tag, title line, CSS in the page', d.inj && d.pulse && d.fill && d.dot && d.chip && d.secBorder && d.hasTitle, JSON.stringify(d));
    // settings icons + Today ring glow
    await p.evaluate(() => window.hubSettings.open('home')); await p.waitForTimeout(1300);
    check(name + ': Settings list has glowing icon tiles', await p.evaluate(() => { const b = document.querySelector('.st6-nav button[data-s=sync]'); return !!b && getComputedStyle(b, '::before').content.indexOf('⇄') >= 0; }));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
