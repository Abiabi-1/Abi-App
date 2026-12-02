// Round 131 (stage B): Day End Quick Add + entries + phone pager. Usage: node r131.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const LK = n => 'https://app.hubspot.com/contacts/1/deal/66600' + n;
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '09:00': { tasks: [{ id: 't1', deal: '[SIGNUP] Test', number: LK(1), notes: 'first', stage: 'Interested' }, { id: 't2', deal: 'Plain Co', number: LK(2), notes: 'second', stage: '' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
const FR = p => p.frameLocator('#fDay');
async function open(b, vp, touch) {
  const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2800);
  return { ctx, p };
}
const W = (p, fn, arg) => p.evaluate(({ fn, arg }) => { const w = document.getElementById('fDay').contentWindow; return new Function('w', 'd', 'a', 'return (' + fn + ')(w,d,a)')(w, w.document, arg); }, { fn: String(fn), arg });
(async () => {
  const b = await H.chromium.launch();
  { // ---------- PC
    const { ctx, p } = await open(b, { width: 1280, height: 900 }, false);
    check('PC: recent deals bar exists in Quick Add with the deals', await W(p, (w, d) => { const r = d.getElementById('r128Recent'); return !!r && r.querySelectorAll('button').length >= 2; }));
    await W(p, (w, d) => d.getElementById('qaTab').click()); await p.waitForTimeout(500);
    await W(p, (w, d) => { d.querySelector('#r128Recent button').click(); });
    const f = await W(p, (w, d) => ({ deal: d.querySelector('#qaForm [data-f="deal"]').value, num: d.querySelector('#qaForm [data-f="number"]').value }));
    check('PC: a recent deal fills the deal name and the link', f.deal.length > 0 && /hubspot/.test(f.num), JSON.stringify(f));
    check('PC: Undo and Redo buttons are at the bottom of Quick Add', await W(p, (w, d) => !!d.querySelector('.qa-foot #r128Undo') && !!d.querySelector('.qa-foot #r128Redo')));
    // add with the bracket match
    await W(p, (w, d) => { d.getElementById('qaTab').click(); });
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, b = d.querySelector('.hour-block[data-hk="10:00"]'); b.classList.add('open'); });
    await W(p, (w, d) => { const s = d.querySelector('.hour-block[data-hk="10:00"] .section[data-section="tasks"]'); s.querySelector('[data-f="deal"]').value = 'test'; s.querySelector('[data-f="notes"]').value = 'n'; s.querySelector('.btn-add').click(); });
    await p.waitForTimeout(500);
    const names = await W(p, (w, d) => [...d.querySelectorAll('.hour-block[data-hk="10:00"] .entry')].map(e => e.textContent));
    check('PC: typing "test" is saved as "[SIGNUP] Test"', names.some(t => /\[SIGNUP\] Test/.test(t)), JSON.stringify(names).slice(0, 200));
    // undo the add
    await W(p, (w, d) => d.getElementById('r128Undo').click()); await p.waitForTimeout(500);
    check('PC: Undo takes the new entry out again', await W(p, (w, d) => d.querySelectorAll('.hour-block[data-hk="10:00"] .entry').length === 0));
    // suggestions
    const fr = FR(p);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelector('.hour-block[data-hk="09:00"]').classList.add('open'); d.querySelector('.hour-block[data-hk="09:00"]').scrollIntoView(); }); await p.waitForTimeout(400);
    await fr.locator('.hour-block[data-hk="09:00"] .section[data-section="tasks"] [data-f="deal"]').pressSequentially('plai', { delay: 40 }); await p.waitForTimeout(400);
    check('PC: deal names are suggested while typing', await W(p, (w, d) => { const s = d.getElementById('r128Sug'); return !!s && s.style.display === 'block' && /Plain Co/.test(s.textContent); }));
    // long press -> move sheet -> move to another hour
    const en = fr.locator('.hour-block[data-hk="09:00"] .entry').first(); const bb = await en.boundingBox();
    await p.mouse.move(bb.x + bb.width * 0.45, bb.y + bb.height * 0.5); await p.mouse.down(); await p.waitForTimeout(800);
    const sh = await W(p, (w, d) => !!d.querySelector('.r128-sheet'));
    check('PC: long-press on an entry opens the move sheet', sh); await p.mouse.up();
    if (sh) { await W(p, (w, d) => { d.getElementById('r128MvHr').value = '11:00'; d.querySelector('.r128-sheet [data-a="go"]').click(); }); await p.waitForTimeout(500);
      check('PC: the entry moved to the other hour', await W(p, (w, d) => d.querySelectorAll('.hour-block[data-hk="11:00"] .entry').length === 1 && d.querySelectorAll('.hour-block[data-hk="09:00"] .entry').length === 1)); }
    await W(p, (w, d) => { d.getElementById('qaTab').click(); d.querySelector('#qaTypes [data-type="calls"]').click(); }); await p.waitForTimeout(300);
    check('PC: last type is remembered', await p.evaluate(() => JSON.parse(localStorage.getItem('hub_r128_qa') || '{}').t === 'calls'));
    check('PC: no page errors', p.__e.length === 0, p.__e.join(' | ')); await ctx.close();
  }
  { // ---------- phone
    const { ctx, p } = await open(b, { width: 390, height: 820 }, true);
    const v = await W(p, (w, d) => ({ selT: !!d.getElementById('r128QaType') && d.getElementById('r128QaType').offsetHeight > 0, chips: d.getElementById('qaTypes').offsetHeight, hr: d.getElementById('r128QaHour').options.length }));
    await W(p, (w, d) => d.getElementById('qaTab').click()); await p.waitForTimeout(500);
    const v2 = await W(p, (w, d) => ({ selT: d.getElementById('r128QaType').offsetHeight > 0, chips: d.getElementById('qaTypes').offsetHeight, hr: d.getElementById('r128QaHour').options.length }));
    check('phone: Quick Add type + hour are pop-down selectors, the big buttons are hidden', v2.selT && v2.chips === 0 && v2.hr > 5, JSON.stringify(v2));
    await W(p, (w, d) => { const s = d.getElementById('r128QaType'); s.value = 'whatsapp'; s.dispatchEvent(new Event('change', { bubbles: true })); });
    check('phone: choosing a type in the pop-down selects it', await W(p, (w, d) => d.querySelector('#qaTypes .active').dataset.type === 'whatsapp'));
    await W(p, (w, d) => d.getElementById('qaClose').click());
    const pg = await W(p, (w, d) => ({ bar: !!d.getElementById('r128Pager'), vis: [...d.querySelectorAll('#blocks .hour-block')].filter(b => b.offsetHeight > 0).length, cur: d.querySelector('.r128-cur') && d.querySelector('.r128-cur').dataset.hk }));
    check('phone: only one hour page is shown, with the hour bar', pg.bar && pg.vis === 1, JSON.stringify(pg));
    await W(p, (w, d) => d.querySelector('#r128Pager [data-a="next"]').click()); await p.waitForTimeout(300);
    const pg2 = await W(p, (w, d) => ({ cur: d.querySelector('.r128-cur').dataset.hk, vis: [...d.querySelectorAll('#blocks .hour-block')].filter(b => b.offsetHeight > 0).length, open: d.querySelector('.r128-cur').classList.contains('open') }));
    check('phone: the arrow shows the next hour (opened) and the page changes', pg2.cur !== pg.cur && pg2.vis === 1 && pg2.open, JSON.stringify(pg2));
    await W(p, (w, d) => d.querySelector('#r128Pager [data-a="all"]').click()); await p.waitForTimeout(300);
    check('phone: the list icon shows all hours', await W(p, (w, d) => [...d.querySelectorAll('#blocks .hour-block')].filter(b => b.offsetHeight > 0).length > 5));
    await W(p, (w, d) => d.querySelector('#r128Pager [data-a="all"]').click());
    const sc = await W(p, (w, d) => { const c = d.querySelector('.shift-card'); const hid = [...c.children].filter(x => !x.classList.contains('countdown-wrap') && x.id !== 'r128ShiftToggle').every(x => getComputedStyle(x).display === 'none'); d.getElementById('r128ShiftToggle').click(); return { hid, open: c.classList.contains('r128-open'), shown: getComputedStyle(c.querySelector('.shift-fields')).display !== 'none' }; });
    check('phone: the Today card is compact; "Shift details" opens the rest', sc.hid && sc.open && sc.shown, JSON.stringify(sc));
    await W(p, (w, d) => d.querySelector('#r128Pager [data-a="all"]').click()); await p.waitForTimeout(200);
    await W(p, (w, d) => { w.eval("state.hours['09:00']"); d.querySelector('#r128HourSel').value = '09:00'; d.querySelector('#r128HourSel').dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(300);
    check('phone: an entry without details gets a "+ details" chip', await W(p, (w, d) => !!d.querySelector('.hour-block[data-hk="09:00"] .r128-fl')));
    check('phone: inputs are 16 px (no zoom)', await W(p, (w, d) => parseFloat(getComputedStyle(d.querySelector('input[data-f="deal"]')).fontSize) >= 16));
    check('phone: no page errors', p.__e.length === 0, p.__e.join(' | ')); await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
