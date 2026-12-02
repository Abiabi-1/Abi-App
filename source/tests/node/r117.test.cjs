// Round 117: look and feel. Usage: node r100.test.cjs <build dir>   (made-up data only)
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

    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(2500);
    // 9. stage bar
    const sb = await p.evaluate(() => { const c = document.querySelector('#dealsView .cm-pc[data-key]'); const cs = getComputedStyle(c, '::before'); return { st: c.getAttribute('data-stage'), w: cs.width, bg: cs.backgroundColor }; });
    check(name + ': deal cards carry a stage colour bar', !!sb.st && sb.w === '3px' && sb.bg !== 'rgba(0, 0, 0, 0)', JSON.stringify(sb));
    // 10. header rings
    await p.waitForFunction(() => document.querySelectorAll('#dealsView .r117-ring').length === 3, null, { timeout: 8000 }).catch(() => {});
    const rg = await p.evaluate(() => ({ n: document.querySelectorAll('#dealsView .r117-ring').length, t: (document.querySelector('#dealsView .r117-rings') || {}).textContent }));
    check(name + ': Deals header shows three rings', rg.n === 3, JSON.stringify(rg));
    // 1. hover lift (computer) / press lift (phone CSS present)
    if (!touch) { await p.hover('#dealsView .cm-pc[data-key]'); await p.waitForTimeout(700); const tr = await p.evaluate(() => getComputedStyle(document.querySelector('#dealsView .cm-pc[data-key]')).transform); check(name + ': a card rises 2 px on hover', /matrix\(1, 0, 0, 1, 0, -2\)/.test(tr), tr); }
    const rule = await p.evaluate(() => [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => /hover:\s*none/.test(r.conditionText || '') && /:active/.test(r.cssText) && /translateY\(-2px\)/.test(r.cssText)); } catch (e) { return false; } }));
    check(name + ': a press lift rule exists for touch screens', rule);
    // 3. separator + pressed feel rules
    const sep = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'hr-row'; document.body.appendChild(d); const cs = getComputedStyle(d); const o = { bi: cs.borderImageSource, bw: cs.borderBottomWidth }; d.remove(); return o; });
    check(name + ': separators fade out at both ends', /linear-gradient/.test(sep.bi) && sep.bw === '1px', JSON.stringify(sep));
    // 4. section transition
    await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(150);
    check(name + ': changing section plays the transition', await p.evaluate(() => { const e = document.getElementById('tasksView'); return !!e && (e.classList.contains('r117-in') || document.getElementById('frames').classList.contains('r117-in')); }));
    // 5. popup grows from the pressed button
    const gr = await p.evaluate(async () => { document.body.dispatchEvent(new PointerEvent('pointerdown', { clientX: 120, clientY: 160, bubbles: true })); const o = document.createElement('div'); o.className = 'tp-ov'; o.innerHTML = '<div class="tp-sh" style="width:200px;height:120px;position:absolute;left:100px;top:100px;background:#111"></div>'; document.body.appendChild(o); await new Promise(r => setTimeout(r, 120)); const b = o.querySelector('.tp-sh'); const res = { c: b.classList.contains('r117-grow'), ox: b.style.getPropertyValue('--r117-ox') }; o.remove(); return res; });
    check(name + ': a popup grows from the point that was pressed', gr.c && /px/.test(gr.ox), JSON.stringify(gr));
    // 15. scroll-end fades
    const fd = await p.evaluate(async () => { const o = document.createElement('div'); o.className = 'tp-ov'; o.innerHTML = '<div class="tp-sh" style="width:220px;height:140px;overflow:auto;position:fixed;left:50px;top:50px"><div style="height:600px;flex:none">x</div></div>'; document.body.appendChild(o); await new Promise(r => setTimeout(r, 200)); const b = o.querySelector('.tp-sh'); const a = b.classList.contains('r117-fade-b') && !b.classList.contains('r117-fade-t'); b.scrollTop = 200; await new Promise(r => setTimeout(r, 150)); const m = b.classList.contains('r117-fade-b') && b.classList.contains('r117-fade-t'); o.remove(); return { a, m }; });
    check(name + ': long popups fade at the end that has more to scroll', fd.a && fd.m, JSON.stringify(fd));
    // 6. items settle in (single new item after start-up)
    await p.waitForTimeout(3000);
    const st = await p.evaluate(async () => { const h = document.createElement('div'); h.id = 'r117host'; document.body.appendChild(h); const r = document.createElement('div'); r.className = 'r105-row'; h.appendChild(r); await new Promise(x => setTimeout(x, 80)); const c = r.classList.contains('r117-new'); h.remove(); return c; });
    check(name + ': a single new list item eases in', st);
    // 7. sparklines
    await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(3500);
    const sp = await p.evaluate(() => ({ tiles: document.querySelectorAll('#dashView .db-tile').length, sp: document.querySelectorAll('#dashView .r117-spark').length }));
    check(name + ': Dashboard tiles show 14-day sparklines', sp.sp >= 1, JSON.stringify(sp));
    // 11. tooltips: the computer's bubble is the restyled R97 one; the phone gets a long-press bubble
    if (!touch) {
      await p.evaluate(() => { const b = document.createElement('button'); b.id = 'r117b'; b.title = 'Already in Closed Won All'; b.textContent = 'xyz'; b.style.cssText = 'position:fixed;left:300px;top:300px;z-index:99999'; document.body.appendChild(b); });
      await p.hover('#r117b'); await p.waitForTimeout(900);
      const tp = await p.evaluate(() => { const t = document.querySelector('.r97-tip'); const cs = t && getComputedStyle(t); return { on: !!t, text: t && t.textContent, sh: cs && cs.boxShadow }; });
      await p.mouse.move(5, 5); await p.waitForTimeout(300);
      const back = await p.evaluate(() => document.getElementById('r117b').getAttribute('title'));
      check(name + ': hover shows the glow tooltip and the title comes back afterwards', tp.on && tp.text === 'Already in Closed Won All' && /rgba/.test(tp.sh || '') && back === 'Already in Closed Won All', JSON.stringify([tp, back]));
    } else {
      await p.evaluate(() => { const b = document.createElement('button'); b.id = 'r117b'; b.title = 'Already in Closed Won All'; b.textContent = 'xyz'; b.style.cssText = 'position:fixed;left:100px;top:300px;z-index:99999'; document.body.appendChild(b); const t = new Touch({ identifier: 2, target: b, clientX: 105, clientY: 305 }); b.dispatchEvent(new TouchEvent('touchstart', { touches: [t], bubbles: true })); });
      await p.waitForTimeout(800);
      const lp = await p.evaluate(() => { const t = document.querySelector('.r117-tip'); return { on: !!t && t.classList.contains('on'), text: t && t.textContent }; });
      check(name + ': long-press shows the glow tooltip on a phone', lp.on && lp.text === 'Already in Closed Won All', JSON.stringify(lp));
    }
    // 12 / 14. Settings → Look card
    await p.evaluate(() => window.hubSettings.open()); await p.waitForFunction(() => document.getElementById('r117Look'), null, { timeout: 12000 }).catch(() => {});
    const lk = await p.evaluate(() => ({ sw: document.querySelectorAll('#r117Look .r117-sw button').length, d: !!document.querySelector('#r117Look [data-v=compact]') }));
    check(name + ': Settings shows the glow colour row and the spacing choice', lk.sw >= 5 && lk.d, JSON.stringify(lk));
    await p.evaluate(() => document.querySelector('#r117Look [data-v=compact]').click()); await p.waitForTimeout(400);
    const dn = await p.evaluate(() => ({ hub: document.documentElement.getAttribute('data-density'), day: document.getElementById('fDay').contentDocument.documentElement.getAttribute('data-density'), saved: JSON.parse(localStorage.getItem('hub_r117_cfg')).density }));
    check(name + ': Compact spacing applies to the hub and both pages and is saved', dn.hub === 'compact' && dn.day === 'compact' && dn.saved === 'compact', JSON.stringify(dn));
    await p.evaluate(() => document.querySelector('#r117Look [data-v=comfortable]').click());
    const pal0 = await p.evaluate(() => window.hubPalette.current());
    await p.evaluate(() => { const b = [...document.querySelectorAll('#r117Look .r117-sw button')].find(x => x.getAttribute('data-id') !== window.hubPalette.current()); b.click(); }); await p.waitForTimeout(600);
    check(name + ': picking a swatch changes the glow colour', (await p.evaluate(() => window.hubPalette.current())) !== pal0);
    await p.evaluate(() => window.hubPalette.apply('red', true)); await p.waitForTimeout(300);
    // 16. bottom bar + viewport
    check(name + ': the page lets the bottom bar sit above the home line (viewport-fit=cover)', await p.evaluate(() => /viewport-fit=cover/.test(document.querySelector('meta[name=viewport]').content)));
    if (touch) {
      await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(800);
      const bar = await p.evaluate(() => { const b = document.getElementById('dock49'); return b ? Math.round(b.getBoundingClientRect().height) : 0; });
      check(name + ': the bottom bar is taller (74 px)', bar >= 74, bar);
      // 17. pull to refresh
      const pr = await p.evaluate(async () => { let n = 0; const o = window.hubCloud && window.hubCloud.syncNow; if (!window.hubCloud) window.hubCloud = {}; window.hubCloud.syncNow = () => { n++; return Promise.resolve(); }; const t = document.querySelector('#dashView .db-tile') || document.getElementById('dashView'); const mk = y => new Touch({ identifier: 1, target: t, clientX: 150, clientY: y }); t.dispatchEvent(new TouchEvent('touchstart', { touches: [mk(100)], bubbles: true })); t.dispatchEvent(new TouchEvent('touchmove', { touches: [mk(240)], bubbles: true })); const shown = !!document.querySelector('.r117-ptr') && parseFloat(document.querySelector('.r117-ptr').style.opacity) > 0.5; t.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [mk(240)], bubbles: true })); await new Promise(r => setTimeout(r, 300)); window.hubCloud.syncNow = o; return { n, shown }; });
      check(name + ': pulling down on the Dashboard shows the arc and syncs', pr.shown && pr.n >= 1, JSON.stringify(pr));
    }
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
