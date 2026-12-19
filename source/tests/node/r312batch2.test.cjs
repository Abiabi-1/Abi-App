const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => { const o = {}; const t = window.hubR312tree; document.getElementById('fDay').contentWindow.__r300.points = () => ({ total: 90000 });
    o.all = t.nodes.every(n => n.b === 1); const ids = ['m2','m4','m5','m6','a5','a7','p3','p4','r1','r2','r3','f1','f3','f5','f6']; o.buy = ids.map(i => t.buy(i)); ids.forEach(i => { t.buy(i); t.buy(i); });
    o.mods = ['hubR312mx','hubR312as','hubR312tw','hubR312fx','hubR312cx','hubR312wl','hubR312u'].map(k => !!window[k]);
    const a = window.hubR269a.b(); o.ast = !!a; o.ml = window.hubR269a.raw().length;
    // links canvas
    await new Promise(r => setTimeout(r, 1500)); o.lk = !!document.getElementById('r312Lk'); o.fl = !!document.getElementById('r312Fl'); o.ls = !!document.getElementById('r312Ls');
    // walls
    const f = document.getElementById('fDay'); const el = f.contentDocument.querySelector('.day-card,.stat-tile,.shift-card'); if (el) { const r = el.getBoundingClientRect(), fr = f.getBoundingClientRect(); o.dm = window.hubR312wl.damage(fr.left + r.left + 5, fr.top + r.top + 5, 2); o.dm2 = el.getAttribute('data-r312c'); }
    // ladders, card, replay
    o.card = window.hubR312cx.cardHtml(true).length > 50; o.png = !!window.hubR312cx.cardPng(); window.hubR312cx.openCard(); o.cardEl = !!document.getElementById('r312Card'); document.getElementById('r312Card') && document.getElementById('r312Card').remove();
    o.lad = window.hubR312cx.ladder('Elite', 'el', '1,1,1').length > 20; o.shelf = window.hubR312cx.shelf().length > 20;
    // equip slots
    o.slots = window.hubR312.ablN(); 
    // catalogue / crates
    o.items = window.hubR312crates.items.length + 0; o.extra = window.hubR312wl.extra(); const cnt = {}; window.hubR312.items.forEach(i => { if (i.r) cnt[i.r] = (cnt[i.r] || 0) + 1; }); o.cnt = cnt;
    o.res = window.hubR312wl.resonances().length; o.sigs = window.hubR312wl.sig.length;
    window.hubR312wl.ritual(3); o.rit = !!document.querySelector('.r312-rt'); window.hubR312wl.eclipse(); o.ecl = !!document.getElementById('r312Ecl');
    window.hubR312.grant('cx_magma'); window.hubR312.grant('cx_solar'); o.res2 = window.hubR312wl.resonances().length;
    const cr = window.hubR312crates.open('c'); o.open = !!(cr && cr.it); o.anim = !!document.getElementById('r312Open');
    window.hubR312.open(); for (const tb of ['looks','mine','tiers','tree','crates']) { try { window.hubR312.tab(tb); } catch (e) {} } o.shop = !!document.getElementById('r312Shop');
    window.hubR312.tab('tiers'); o.tiersX = /Elite ladder/.test(document.getElementById('r312Shop').innerHTML) ; window.hubR312.tab('mine'); o.mineX = /Resonances/.test(document.getElementById('r312Shop').innerHTML) && /Showcase/.test(document.getElementById('r312Shop').innerHTML);
    return o; });
  console.log(JSON.stringify(r).slice(0, 900));
  ck('all tree nodes built', r.all, r);
  ck('every new node learnable', r.buy.every(Boolean), r.buy);
  ck('modules loaded', r.mods.every(Boolean), r.mods);
  ck('canvases / buttons', r.lk && r.fl && r.ls, r);
  ck('wall damage + repair attr', !r.dm2 || (r.dm >= 1 && r.dm2), r);
  ck('card, png, overlay, ladders, shelf', r.card && r.png && r.cardEl && r.lad && r.shelf, r);
  ck('slots grow with tree', r.slots >= 4, r.slots);
  ck('catalogue grown', r.extra > 20 && r.cnt.c >= 38 && r.cnt.m >= 6, r.cnt);
  ck('resonance after owning pair', r.res2 >= 1, r.res2);
  ck('ritual + eclipse', r.rit && r.ecl, r);
  ck('crate open animation', r.open && r.anim, r);
  ck('shop tabs show new panels', r.shop && r.tiersX && r.mineX, r);
  // behaviours
  const q = await p.evaluate(async () => { const o = {}; const a = window.hubR269a.b(); const sl = ms => new Promise(r => setTimeout(r, ms));
    if (a) { a.mode = 'fly'; a.x = 300; a.y = 300; a.vx = 0; a.vy = 0; a.t = 0; a.idle = 0; }
    window.hubR312ab.ev('launch', 400, 300); window.hubR312ab.ev('land', 500, 300); await sl(600);
    o.fx = !!document.getElementById('r312Fx'); o.dock = (window.hubR312fx && window.hubR312fx.dock && window.hubR312fx.dock()) || null;
    o.aimv = typeof window.hubR269a.aimv; return o; });
  ck('flow canvas + api', q.fx, q);
  const z = await p.evaluate(async () => { const o = {}, sl = ms => new Promise(r => setTimeout(r, ms)); const A = window.hubR269a;
    // moonlets present?
    o.ml = A.raw().length; o.fling = window.hubR312mx.fling(); o.links = window.hubR312mx.links();
    const a = A.b(); if (a) { a.mode = 'fly'; a.x = 300; a.y = 300; a.vx = 200; a.vy = 100; a.t = 0; a.idle = 0; }
    window.hubR312tw.spawn(); await sl(200); o.twin = window.hubR312tw.count();
    window.hubR312fx.land(); await sl(100); o.dock = window.hubR312fx.active().dock;
    window.hubR312fx.boost(300, 300); o.act = window.hubR312fx.active();
    o.storm = window.hubR312fx.startStorm(); await sl(300);
    return o; });
  console.log(JSON.stringify(z));
  ck('twin spawns', z.twin >= 1, z);
  ck('dock after landing', z.dock === true, z);
  ck('storm callable', z.storm !== undefined, z);
  ck('no errors after behaviours', errs.length === 0, errs);
  const y = await p.evaluate(() => ({ s2: !!window.hubR312s2, k: window.hubR312s2.keys().length, st: window.hubR312s2.step(1), desk: !!window.hubR312dk, sk: document.getElementById('r312Open') !== undefined }));
  ck('smooth2 api present, step safe without record', y.s2 && y.st === false, y);
  await p.waitForTimeout(500);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
