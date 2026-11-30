// Round 99: Quick Add docks (bar + page shrink, nothing covered), moon again closes, new tab look. Usage: node r99.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), K = (() => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); })();
const seed = () => JSON.stringify({ v: 6, days: { [K]: { date: K, shiftStart: '00:00', shiftEnd: '23:00', hours: { '09:00': { tasks: [{ id: 'a', deal: 'Cafe', number: '', notes: 'x', stage: 'Interested' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } });
const rect = (sel) => `(()=>{const e=document.querySelector('${sel}');if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height}})()`;
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a); }, arg: seed() } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubR99 && window.hubOpenDayQA, null, { timeout: 25000 }); await p.waitForTimeout(2000);
    // ---- moon Quick Add on the Tasks page
    await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(900);
    const full = await p.evaluate(`(()=>{const f=document.getElementById('frames').getBoundingClientRect(),b=document.getElementById('bar').getBoundingClientRect();return {fr:f.right,fb:f.bottom,br:b.right}})()`);
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1800);
    const o = await p.evaluate(`(()=>{const f=document.getElementById('frames').getBoundingClientRect(),b=document.getElementById('bar').getBoundingClientRect(),s=document.getElementById('fDay').getBoundingClientRect(),dk=document.getElementById('dock49'),d=dk&&dk.getClientRects().length?dk.getBoundingClientRect():null;return {fr:f.right,fb:f.bottom,br:b.right,sl:s.left,st:s.top,sb:s.bottom,dockTop:d?d.top:null,cls:document.body.className.match(/r99-dock[-b]*/g)}})()`);
    if (!touch) check(name + ': moon Quick Add – the top bar and the page shrink to make room (nothing covered)', o.br <= o.sl + 1 && o.fr <= o.sl + 1 && o.br < full.br - 100, JSON.stringify([full, o]));
    else check(name + ': moon Quick Add – the page shrinks above the sheet, the sheet sits above the bottom bar', o.fb <= o.st + 1 && (o.dockTop == null || o.sb <= o.dockTop + 1), JSON.stringify(o));
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
    const c = await p.evaluate(`(()=>{const f=document.getElementById('fDay');const d=f.contentDocument.getElementById('qaPanel');const fr=document.getElementById('frames').getBoundingClientRect();return {open:d.classList.contains('open'),sheet:f.classList.contains('qa-sheet'),fr:fr.right,fb:fr.bottom}})()`);
    check(name + ': holding the moon again closes it and the page is full size again', !c.open && !c.sheet && Math.abs(c.fr - full.fr) < 2 && Math.abs(c.fb - full.fb) < 2, JSON.stringify([full, c]));
    // ---- Deals Quick Add
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1500);
    const tab = await p.evaluate(`(()=>{const e=document.querySelector('#dlQaTab'),cs=getComputedStyle(e);return {bg:cs.backgroundColor,sh:cs.boxShadow,glow:getComputedStyle(e,'::before').content}})()`);
    check(name + ': Deals pull tab has the Day End look (no solid fill, glow)', /rgba\(0, 0, 0, 0\)|transparent/.test(tab.bg) && tab.sh === 'none' && tab.glow !== 'none' && tab.glow !== 'normal', JSON.stringify(tab));
    const dfull = await p.evaluate(`(()=>{const f=document.getElementById('frames').getBoundingClientRect();return {fr:f.right,fb:f.bottom}})()`);
    await p.evaluate(() => document.querySelector('#dlQaTab').click()); await p.waitForTimeout(1200);
    const d2 = await p.evaluate(`(()=>{const f=document.getElementById('frames').getBoundingClientRect(),b=document.getElementById('bar').getBoundingClientRect(),pn=document.querySelector('#dlQa .ld-qapanel').getBoundingClientRect(),dk=document.getElementById('dock49'),d=dk&&dk.getClientRects().length?dk.getBoundingClientRect():null;return {fr:f.right,fb:f.bottom,br:b.right,pl:pn.left,pt:pn.top,pb:pn.bottom,dockTop:d?d.top:null}})()`);
    if (!touch) check(name + ': Deals Quick Add docks – bar and page end where the panel starts', d2.br <= d2.pl + 1 && d2.fr <= d2.pl + 1, JSON.stringify(d2));
    else check(name + ': Deals Quick Add docks – page ends above the panel, panel above the bottom bar', d2.fb <= d2.pt + 1 && (d2.dockTop == null || d2.pb <= d2.dockTop + 1), JSON.stringify(d2));
    await p.evaluate(() => document.querySelector('#dlQa .ld-qapanel .ld-qah button').click()); await p.waitForTimeout(1200);
    const d3 = await p.evaluate(`(()=>{const f=document.getElementById('frames').getBoundingClientRect();return {fr:f.right,fb:f.bottom}})()`);
    check(name + ': closing the Deals Quick Add gives the page its full size back', Math.abs(d3.fr - dfull.fr) < 2 && Math.abs(d3.fb - dfull.fb) < 2, JSON.stringify([dfull, d3]));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
