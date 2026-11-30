// Round 93: edgeless glow, moon pulses on shift. Usage: node r93.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), K = (() => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); })();
const hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
const seed = end => JSON.stringify({ v: 6, days: { [K]: { date: K, shiftStart: '00:00', shiftEnd: end, hours: { '09:00': { tasks: [{ id: 'a', deal: 'Cafe', number: '', notes: 'x', stage: 'Interested' }], calls: [{ deal: 'C', notes: 'y' }], whatsapp: [], tickets: [], other: [] } } } } });
(async () => {
  const b = await H.chromium.launch(); const now = new Date();
  for (const [label, end, soonWant] of [['plenty of time left', '23:59', false], ['10 minutes left', hm(new Date(now.getTime() + 10 * 60000)), true]]) {
    if (label === '10 minutes left' && now.getHours() === 23 && now.getMinutes() > 49) continue;   // near midnight the end time would wrap
    for (const [name, vp, touch] of [['PC', { width: 1280, height: 860 }, false], ['phone', { width: 390, height: 820 }, true]]) {
      if (label !== 'plenty of time left' && touch) continue;
      const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a); }, arg: seed(end) } });
      const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
      await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
      await p.waitForFunction(() => window.hubShow && window.hubR93 && window.hubR91, null, { timeout: 25000 });
      await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3800);
      const m = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, c = d.querySelector('.shift-card'), cs = getComputedStyle(c); const w = d.querySelector('.countdown-wrap'), t = d.querySelector('.countdown-time'); return { border: cs.borderTopWidth, sh: cs.boxShadow, an: cs.animationName, live: !!c.querySelector('.shift-phase.live'), moon: getComputedStyle(w).animationName, soon: c.classList.contains('r93-soon'), dig: getComputedStyle(t).animationName, inj: !!d.getElementById('r93Fr') }; });
      check(name + ' (' + label + '): moon box has no outline, no glow, no pulse', m.border === '0px' && m.sh === 'none' && m.an === 'none', JSON.stringify(m));
      check(name + ' (' + label + '): the moon pulses (only) while on shift', m.live && m.moon.indexOf('r93Moon') >= 0, JSON.stringify(m));
      check(name + ' (' + label + '): digits pulse ' + (soonWant ? 'when under 15 minutes are left' : 'NOT yet'), m.soon === soonWant && (m.dig.indexOf('r93Digits') >= 0) === soonWant, JSON.stringify(m));
      if (label === 'plenty of time left') {
        const e = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, q = s => d.querySelector(s), c = s => { const e = q(s); return e ? getComputedStyle(e) : null; }, chip = c('.hour-head .chip'), inp = c('.input-row input'), add = c('.btn-add'); return { chip: chip && chip.borderTopWidth === '0px' && /radial/.test(chip.backgroundImage) && chip.boxShadow === 'none', inp: inp && inp.borderTopWidth === '0px', pulse: add && getComputedStyle(q('.btn-add'), '::after').animationName.indexOf('r100Pulse') >= 0, injected: !!d.getElementById('r93Fr') }; });
        check(name + ': Day End chips edgeless, inputs borderless, + Add pulsing, CSS in the page', e.chip && e.inp && e.pulse && e.injected, JSON.stringify(e));
        await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(1500);
        const t = await p.evaluate(() => { const nt = document.querySelector('#tasksView .tk-b.p'), pill = document.querySelector('.r85-pill'), q = document.getElementById('tkQ'), cs = e => e && getComputedStyle(e); return { btn: nt && cs(nt).animationName.indexOf('r91Pulse') >= 0 && /radial/.test(cs(nt).backgroundImage), pill: pill ? cs(pill).borderTopLeftRadius : 'none', q: q && cs(q).borderTopWidth === '0px', sel: (() => { const on = document.querySelector('#tasksView .tk-seg button.on'); return on ? cs(on).backgroundColor === 'rgba(0, 0, 0, 0)' && cs(on).boxShadow === 'none' : null; })() }; });
        check(name + ': Tasks: + New task filled + pulsing, chosen segment has no pill edge, search box borderless', t.btn && t.q && t.sel !== false && (t.pill === 'none' || parseFloat(t.pill) > 0), JSON.stringify(t));
        check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
      }
      await ctx.close();
    }
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
