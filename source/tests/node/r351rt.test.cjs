// R351 runtime: skin stays on the asteroid (orbit + flight + lean), repeated impacts do not pile up, no freeze
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
const SHOT = process.env.SHOT || '';
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')], whatsapp: [], tickets: [], other: [] }, '09:00': { tasks: [], calls: [], whatsapp: [e('w1', 'E')], tickets: [], other: [e('o1', 'F')] } } } } }); };
const INIT = { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } };
(async () => {
  const b = await H.chromium.launch();
  for (const phone of [true, false]) {
    const tag = phone ? 'phone ' : 'pc ';
    const ctx = await H.context(b, phone ? { hasTouch: true, init: INIT } : { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: INIT });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.message || x)).slice(0, 200)));
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1366, height: 800 });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) await skip.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(phone ? 8000 : 4500);
    await p.evaluate(() => { const h = hubR312, s = h.shop(); ['sr_storm', 'sr_halo'].forEach(id => { s.own[id] = { p: 0, t: 1 }; }); h.shopSave(s); h.equip('sr_storm'); h.equip('sr_halo'); }); await p.waitForTimeout(3000);
    // 1. alignment: overlay centroid vs the asteroid element, each animation frame while it is visible
    const AL = await p.evaluate(() => new Promise(res => { const rows = []; let n = 0; function f() { const el = document.getElementById('r269Ast'), op = parseFloat(getComputedStyle(el).opacity), l = hubR349.runtime.last(); if (op > 0.5 && l) { const c = el.querySelector('canvas').getBoundingClientRect(); rows.push(Math.hypot(l.x - (c.left + c.width / 2), l.y - (c.top + c.height / 2))); } if (++n < 2400 && rows.length < 60) requestAnimationFrame(f); else res({ n: rows.length, max: rows.length ? Math.round(Math.max(...rows) * 10) / 10 : null }); } requestAnimationFrame(f); }));
    ck(tag + 'skin centre stays on the asteroid (fed position vs element centre <= 3 px over ' + (AL.n || 0) + ' frames)', AL.n >= 10 && AL.max <= 3, AL);
    // 2. repeated impacts: sparks are capped, heap stays flat, no long freeze
    const ST = await p.evaluate(async () => { const m0 = performance.memory ? performance.memory.usedJSHeapSize : 0; let lt = 0; const lo = new PerformanceObserver(l => l.getEntries().forEach(e => { lt = Math.max(lt, e.duration); })); try { lo.observe({ entryTypes: ['longtask'] }); } catch (e) {} for (let i = 0; i < 60; i++) { hubR349.hit('ast', 2, 0, 200 + i, 300); hubR349.hit('mlt', 1); await new Promise(r => setTimeout(r, 40)); } await new Promise(r => setTimeout(r, 800)); return { heapMB: performance.memory ? Math.round((performance.memory.usedJSHeapSize - m0) / 1048576) : 0, longMax: Math.round(lt) }; });
    ck(tag + '60 rapid impacts: heap growth <= 15 MB, no task over 400 ms', ST.heapMB <= 15 && ST.longMax <= 400, ST);
    // 3. lean mode keeps the skin
    const LN = await p.evaluate(async () => { window.__r348lean = true; await new Promise(r => setTimeout(r, 1500)); const ov = document.getElementById('r349Fx'); let n = 0; if (ov) { const d = ov.getContext('2d').getImageData(0, 0, ov.width, ov.height).data; for (let i = 3; i < d.length; i += 64) if (d[i] > 30) n++; } window.__r348lean = false; return { ov: !!ov, cls: document.documentElement.classList.contains('r349-ast'), n }; });
    ck(tag + 'lean mode keeps the equipped asteroid skin', LN.ov && LN.cls, LN);
    ck(tag + 'no page errors', p.__e.length === 0, p.__e);
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
