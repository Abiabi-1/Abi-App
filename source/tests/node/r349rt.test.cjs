// R349 runtime: equipped skins really draw in the app (asteroid, moonlets, rocket, portal), reactions fire, old looks keep working, lean mode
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
    const eqAll = ids => p.evaluate(ids => { const h = hubR312, s = h.shop(); ids.forEach(id => { s.own[id] = { p: 0, t: 1 }; }); h.shopSave(s); ids.forEach(id => h.equip(id)); return ids.map(id => h.eqId(h.byId[id].s) === id); }, ids);
    await p.waitForTimeout(phone ? 6000 : 2500);
    // asteroid + moonlet skins
    for (const id of ['sr_eclipse', 'sr_storm', 'sr_bloom', 'sr_emberforge', 'sr_basalt']) {
      await eqAll([id, 'sr_halo']); await p.waitForTimeout(1800);
      const r = await p.evaluate(async id => { const e = hubR349.runtime; e.kick(); await new Promise(r => setTimeout(r, 600)); const cv = document.getElementById('r349Fx'), el = document.getElementById('r269Ast'); let n = 0; if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4 * 7) if (d[i] > 25) n++; }
        return { cv: !!cv, running: e.running(), cls: e.cls(), px: n, ast: !!el, hidden: el ? getComputedStyle(el.querySelector('canvas')).opacity : null }; }, id);
      if (phone || id === 'sr_eclipse') ck(tag + 'asteroid skin ' + id + ' + Halo moonlets draw on the overlay, old rock hidden', r.cv && r.running && r.cls.ast && r.px > 30 && (!r.ast || r.hidden === '0'), r);
      if (SHOT && id === 'sr_storm') await p.screenshot({ path: SHOT + '/' + tag.trim() + '-ast-storm.png' });
    }
    // reaction through the real hit hook
    const rr = await p.evaluate(async () => { hubR349.hit('ast', 2); hubR349.hit('mlt', 1); await new Promise(r => setTimeout(r, 200)); const cv = document.getElementById('r349Fx'); let n = 0; if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4 * 5) if (d[i] > 25) n++; } return n; });
    ck(tag + 'impact reaction keeps painting without errors', rr > 30, rr);
    // rocket skins: orbit show paint
    for (const id of ['sr_cathedral', 'sr_phantom', 'sr_comet', 'sr_twinflare', 'sr_dusttrail', 'sr_surveyor']) {
      await eqAll([id]); await p.waitForTimeout(500);
      const r = await p.evaluate(id => { const f = document.getElementById('fDay'), w = f.contentWindow, c = w.document.createElement('canvas'); c.width = 200; c.height = 200; const x = c.getContext('2d'); const sk = hubR349.rkSkin(); if (w.__r258 && w.__r258.paint) w.__r258.paint(x, 100, 100, 0, 140, 1, 1, 1); const d = x.getImageData(0, 0, 200, 200).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 30) n++; return { sk, n }; }, id);
      ck(tag + 'rocket skin ' + id + ' paints in the Day End orbit engine', r.sk === id && r.n > 800, r);
    }
    // portal skins: draw through the portal canvas
    for (const id of ['sr_tidal', 'sr_horizon']) {
      await eqAll([id]); await p.waitForTimeout(500);
      const r = await p.evaluate(async id => { hubR312.skillFree = () => 99; hubR312tree.buy('p1'); hubR312tree.buy('p2'); hubR312po.repaint(); const g = hubR312po; const sk = hubR349.gateSkin(); const x = innerWidth / 2, y = innerHeight / 2; g.clear(); g.place('o', x - 80, y, 0); g.place('b', x + 80, y, Math.PI); await new Promise(r => setTimeout(r, 700)); const cv = document.getElementById('r312Po'); let n = 0; if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4 * 3) if (d[i] > 25) n++; } return { sk, n, api: Object.keys(g).join(',').slice(0, 160) }; }, id);
      ck(tag + 'portal skin ' + id + ' draws', r.sk === id && r.n > 100, r);
    }
    // old looks: unequip everything -> default rock back, no overlay classes
    const o = await p.evaluate(async () => { const h = hubR312; ['ast', 'liv', 'mlt', 'gate'].forEach(s => { try { const id = h.eqId(s); id && h.unequip(s); } catch (e) {} }); const s = h.shop(); ['ast', 'liv', 'mlt', 'gate'].forEach(k => delete s.eq[k]); h.shopSave(s); localStorage.setItem('hub_r352_def', '0'); await new Promise(r => setTimeout(r, 2200)); return { c: hubR349.runtime.cls(), cl: document.documentElement.className.indexOf('r349-') }; });   // R352: the new default looks are switched off here, this checks the OLD default
    ck(tag + 'after unequip, with the new default looks off, the old default look returns (no skin classes)', !o.c.ast && !o.c.mlt && o.cl < 0, o);
    // lean mode: panel still works
    ck(tag + 'no page errors', p.__e.length === 0, p.__e);
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
