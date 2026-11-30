// Round 92: our own date / month / time pickers and drop-down lists. Usage: node r92.test.cjs <build dir>   (made-up data only)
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
    await p.waitForFunction(() => window.hubShow && window.hubR92 && window.hubR91, null, { timeout: 25000 });
    // test boxes in the hub page
    await p.evaluate(() => { const w = document.createElement('div'); w.id = 'tbox'; w.style.cssText = 'position:fixed;left:20px;top:90px;z-index:9999;display:flex;flex-wrap:wrap;width:360px;gap:10px;background:#000;padding:10px'; w.innerHTML = '<select id="tS"><option value="a">Alpha</option><optgroup label="Group"><option value="b">Beta</option><option value="c" disabled>Gamma</option></optgroup><option value="d">Delta</option></select><input type="date" id="tD" min="2020-01-10" max="2090-12-20"><input type="time" id="tT"><input type="month" id="tM">'; document.body.appendChild(w); window.__ev = []; ['tS', 'tD', 'tT', 'tM'].forEach(id => { ['input', 'change'].forEach(t => document.getElementById(id).addEventListener(t, () => window.__ev.push(id + ':' + t))); }); });
    const box = async id => p.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, id);
    const tap = async (id, edge) => { const r = await box(id); const x = edge ? r.x + r.w - 12 : r.x + r.w / 2, y = r.y + r.h / 2; if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(400); };
    // --- select
    await tap('tS'); let o = await p.evaluate(() => ({ pop: !!document.querySelector('.r92-pop.r92-list'), sheet: !!document.querySelector('.r92-sheet'), rows: document.querySelectorAll('.r92-opt').length, grp: document.querySelectorAll('.r92-gh').length, on: (document.querySelector('.r92-opt.on') || {}).textContent }));
    check(name + ': drop-down opens our list (' + (touch ? 'bottom sheet' : 'under the box') + '), groups and current choice shown', o.pop && o.sheet === touch && o.rows === 4 && o.grp === 1 && o.on === 'Alpha', JSON.stringify(o));
    await p.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '_sel_' + name + '.png' : '/dev/null' }).catch(() => {});
    await p.click('.r92-opt:nth-of-type(3)').catch(() => {}); await p.waitForTimeout(200);
    // pick Delta
    await tap('tS'); await p.evaluate(() => [...document.querySelectorAll('.r92-opt')].filter(x => x.textContent === 'Delta')[0].click()); await p.waitForTimeout(200);
    check(name + ': choosing sets the value and fires input + change; list closes', await p.evaluate(() => document.getElementById('tS').value === 'd' && !document.querySelector('.r92-pop') && window.__ev.indexOf('tS:change') >= 0 && window.__ev.indexOf('tS:input') >= 0));
    await tap('tS'); await p.evaluate(() => [...document.querySelectorAll('.r92-opt')].filter(x => x.textContent === 'Gamma')[0].click()); await p.waitForTimeout(150);
    check(name + ': a disabled option cannot be chosen', await p.evaluate(() => document.getElementById('tS').value === 'd')); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    // --- date
    await tap('tD', true); const dd = await p.evaluate(() => ({ cal: !!document.querySelector('.r92-cal'), days: document.querySelectorAll('.r92-cg .r92-d').length, td: !!document.querySelector('.r92-d.td') }));
    check(name + ': date box opens our calendar with today marked', dd.cal && dd.days >= 28 && dd.td, JSON.stringify(dd));
    await p.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '_cal_' + name + '.png' : '/dev/null' }).catch(() => {});
    await p.evaluate(() => [...document.querySelectorAll('.r92-cg .r92-d')].filter(x => x.textContent === '15')[0].click()); await p.waitForTimeout(200);
    check(name + ': choosing a day fills the box (YYYY-MM-15) and fires change', await p.evaluate(() => /^\d{4}-\d\d-15$/.test(document.getElementById('tD').value) && window.__ev.indexOf('tD:change') >= 0));
    await tap('tD', true); await p.evaluate(() => document.querySelector('[data-a=clear]').click()); await p.waitForTimeout(150);
    check(name + ': Clear empties the box', await p.evaluate(() => document.getElementById('tD').value === ''));
    await p.evaluate(() => { document.getElementById('tD').max = '2000-01-05'; document.getElementById('tD').min = '2000-01-01'; document.getElementById('tD').value = '2000-01-03'; });
    await tap('tD', true); check(name + ': days outside min / max are disabled', await p.evaluate(() => { const ds = [...document.querySelectorAll('.r92-cg .r92-d')]; return ds.filter(x => !x.classList.contains('dis')).length === 5 && document.querySelector('.r92-ttl').textContent === 'January 2000'; })); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    // --- time
    await tap('tT', true); await p.evaluate(() => { document.querySelector('[data-h="3"]').click(); }); await p.evaluate(() => document.querySelector('[data-m="7"]').click()); await p.evaluate(() => document.querySelector('[data-p="1"]').click()); await p.waitForTimeout(150);
    check(name + ': time picker sets 03:07 PM = 15:07', await p.evaluate(() => document.getElementById('tT').value === '15:07' && window.__ev.indexOf('tT:change') >= 0), await p.evaluate(() => document.getElementById('tT').value)); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    // --- month
    await tap('tM', true); await p.evaluate(() => document.querySelector('.r92-mg .r92-d[data-v$="-03"]').click()); await p.waitForTimeout(150);
    check(name + ': month box picks a month (YYYY-03)', await p.evaluate(() => /^\d{4}-03$/.test(document.getElementById('tM').value)));
    // --- keyboard (PC)
    if (!touch) { await p.focus('#tS'); await p.keyboard.press('Space'); await p.waitForTimeout(150); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); check('PC: Space opens the list, Up + Enter chooses', await p.evaluate(() => document.getElementById('tS').value === 'b' && !document.querySelector('.r92-pop'))); }
    // --- inside the Day End page
    await p.evaluate(() => document.getElementById('tbox').remove()); await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1800);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const h = d.querySelector('.hour-block .hour-head'); const op = d.querySelector('.hour-block.open'); if (!op && h) h.click(); });
    await p.waitForTimeout(500);
    const fr = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, s = d.querySelector('select'); return s ? { has: true, inj: !!d.getElementById('r92Fr') } : { has: false }; });
    check(name + ': Day End page got the picker styles and has a drop-down', fr.has && fr.inj, JSON.stringify(fr));
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, s = [...d.querySelectorAll('select')].filter(x => x.getClientRects().length)[0]; if (s) s.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(700);
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, s = [...d.querySelectorAll('select')].filter(x => x.getClientRects().length)[0]; if (s) s.dispatchEvent(new d.defaultView.MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 })); }); await p.waitForTimeout(400);
    check(name + ': Day End drop-down (deal stage) opens our list inside that page', await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; return !!d.querySelector('.r92-list') && d.querySelectorAll('.r92-opt').length >= 3; }));
    await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const o = d.querySelectorAll('.r92-opt')[1]; if (o) o.click(); }); await p.waitForTimeout(200);
    check(name + ': picking a stage there closes the list', await p.evaluate(() => !document.getElementById('fDay').contentDocument.querySelector('.r92-pop')));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
