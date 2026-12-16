// R270: phone orbit path (behind the moon, over the screen), moonlets, roomy Hours rows, star twinkle + shooting stars; desktop unchanged. Usage: node r270.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(typeof i === 'string' ? i : JSON.stringify(i)).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: {
  '08:00': { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')], whatsapp: [], tickets: [], other: [] },
  '09:00': { tasks: [], calls: [], whatsapp: [e('w1', 'E')], tickets: [], other: [e('o1', 'F')] } } } } }); };
const SHOT = '/tmp/dry/';
async function open(b, phone) {
  const ctx = await H.context(b, phone ? { hasTouch: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } } : { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.stack || x.message || x)).slice(0, 200)));
  if (phone) await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  return { ctx, p };
}
(async () => {
  const b = await H.chromium.launch(); let o = await open(b, true), p = o.p;
  const FD = expr => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow;return (${expr})})()`);
  const wait = ms => p.waitForTimeout(ms);
  ck('phone look on', await p.evaluate(() => document.documentElement.classList.contains('r191')));
  // ---- Hours page rows
  await FD("(w.__r191pg.go(6),w.__r191pg.key())").then(k => ck('page 7 is Hours', k === 'hrs', k)); await wait(1500);
  const hp = await FD("(function(){var c=d.getElementById('r215Chart'),r=c.getBoundingClientRect(),rs=c.querySelectorAll('.r270-row'),t=c.querySelectorAll('.r270-tiles > div');var h=rs[0]&&rs[0].getBoundingClientRect().height;return {disp:getComputedStyle(c).display,w:Math.round(r.width),vw:w.innerWidth,rows:rs.length,tiles:t.length,h:Math.round(h||0),bars:c.querySelectorAll('.r215-bar').length,sw:d.documentElement.scrollWidth,txt:c.querySelector('.r270-tiles').innerText.replace(/\s+/g,' ')}})()");
  ck('Hours page: rows (not bars), 3 tiles, rows >= 44 px, fits', hp.disp === 'block' && hp.rows >= 8 && hp.rows <= 24 && hp.tiles === 3 && hp.h >= 44 && hp.bars === 0 && hp.sw <= hp.vw + 1, hp);
  ck('tiles: total 5, best hour 8 AM', /TOTAL\s*5/.test(hp.txt) && /BEST HOUR\s*8a/i.test(hp.txt), hp.txt);
  await p.screenshot({ path: SHOT + 'r270_hours.png' });
  await FD("(function(){var r=d.querySelector('#r215Chart .r270-row[data-hk=\"08:00\"]')||d.querySelectorAll('#r215Chart .r270-row')[0];r.click();return 1})()"); await wait(400);
  const det = await FD("(function(){var x=d.querySelector('#r215Chart .r270-det');return x?x.innerText.replace(/\\s+/g,' '):null})()");
  ck('tap on a row opens the breakdown + open button', !!det && /Tasks/.test(det) && /Open this hour/.test(det), det);
  await p.screenshot({ path: SHOT + 'r270_hours_open.png' });
  await FD("(function(){d.querySelector('#r215Chart [data-r270log]').click();return 1})()"); await wait(900);
  ck('Open this hour goes to the Log page', (await FD('w.__r191pg.key()')) === 'log');
  await FD("(w.__r191pg.go(6),1)"); await wait(600);
  await FD("(function(){localStorage.setItem('hub_r215_mode','wk');w.__r215tick();return 1})()"); await wait(700);
  const wk = await FD("(function(){var c=d.getElementById('r215Chart');return {cells:c.querySelectorAll('.r215-hc').length,sw:d.documentElement.scrollWidth,vw:w.innerWidth,h:Math.round(c.querySelector('.r215-hc').getBoundingClientRect().height)}})()");
  ck('week view fits the phone with taller cells', wk.cells > 0 && wk.sw <= wk.vw + 1 && wk.h >= 30, wk);
  await FD("(function(){localStorage.removeItem('hub_r215_mode');w.__r215tick();w.__r191pg.go(0);return 1})()"); await wait(800);
  // ---- moonlets
  await wait(3500);
  const ml = await p.evaluate(() => { const l = document.getElementById('r270Lay'), m = window.hubR269a.mls(); return { lay: !!l, par: l && getComputedStyle(l).position, z: l && getComputedStyle(l).zIndex, n: m.length, rg: !!document.getElementById('r269Rg') && document.getElementById('r269Rg').style.display !== 'none', rings: document.getElementById('fDay').contentWindow.__r258.rings() }; });
  ck('2 goal hours -> 2 moonlets in the layer, no rings', ml.lay && ml.par === 'fixed' && ml.n === 2 && ml.rings === 2 && !ml.rg, ml);
  // ---- asteroid orbit: behind the moon, then over the screen
  const ys = [], vs = []; for (let i = 0; i < 60; i++) { const q = await p.evaluate(() => { const a = document.getElementById('r269Ast'), r = a.getBoundingClientRect(); return { y: r.top + r.height / 2, x: r.left + r.width / 2, op: +getComputedStyle(a).opacity, hm: window.hubR191.lane(0).hm }; }); ys.push(q); await wait(700); if (ys.length > 6 && Math.max(...ys.map(a => a.y)) > ys[0].hm + 100 && Math.min(...ys.map(a => a.op)) < 0.15) break; }
  const hm = ys[0].hm, maxY = Math.max(...ys.map(a => a.y)), minOp = Math.min(...ys.map(a => a.op));
  ck('asteroid sweeps below the header (about 150 px) over the page', maxY > hm + 100 && maxY < hm + 190, { hm, maxY });
  ck('asteroid disappears behind the moon on the back pass', minOp < 0.15, minOp);
  const sx = []; for (const a of [0, Math.PI]) { await p.evaluate(v => { hubR269a.hold(false); hubR269a.angle(v); hubR269a.tick(); }, a); await wait(60); sx.push(await p.evaluate(() => { const r = document.getElementById('r269Ast').getBoundingClientRect(); return r.left + r.width / 2; })); }
  ck('asteroid reaches both sides of the screen', Math.abs(sx[0] - sx[1]) > 280, sx);
  // card still works on the front pass
  await p.evaluate(() => { hubR269a.hold(true); }); let pos = null; for (let i = 0; i < 30; i++) { await wait(800); pos = await p.evaluate(() => { const a = document.getElementById('r269Ast'), r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, op: +getComputedStyle(a).opacity, sin: Math.sin(hubR269a.angle()) }; }); if (pos.sin > 0.8 && pos.op > 0.8) break; }
  await p.screenshot({ path: SHOT + 'r270_front.png', clip: { x: 0, y: 0, width: 390, height: 420 } });
  await p.evaluate(() => hubR269a.hold(false)); await p.mouse.click(pos.x, pos.y); await wait(500);
  const cd = await p.evaluate(() => { const c = document.getElementById('r269Card'); return c && c.classList.contains('on') ? c.innerText.replace(/\s+/g, ' ') : null; });
  ck('tap on the asteroid on the front pass opens the card', !!cd && /Tasks 2/.test(cd), cd);
  await wait(6500);
  // ---- rocket path: wide, over the screen
  await FD("(function(){w.__r126Launch('tasks', d.getElementById('qaAdd')||d.body);return 1})()");
  let rmax = 0, rmin = 9999, rseen = 0; for (let i = 0; i < 24; i++) { await wait(350); const q = await p.evaluate(() => { const c = document.getElementById('r269Cv'); if (!c || c.style.display === 'none') return null; const x = c.getContext('2d'); const W = c.width, Hh = c.height; const dd = x.getImageData(0, 0, W, Hh).data; let ymax = 0, xmin = W, xmax = 0; for (let y = 0; y < Hh; y += 4) for (let xx = 0; xx < W; xx += 4) { if (dd[(y * W + xx) * 4 + 3] > 40) { if (y > ymax) ymax = y; if (xx < xmin) xmin = xx; if (xx > xmax) xmax = xx; } } return { ymax: ymax / (c.width / innerWidth), xmin: xmin / (c.width / innerWidth), xmax: xmax / (c.width / innerWidth) }; }); if (q && q.xmax > 0) { rseen++; rmax = Math.max(rmax, q.ymax); rmin = Math.min(rmin, q.xmin); } }
  ck('rocket show runs on the hub canvas and sweeps deep over the screen', rseen > 3 && rmax > hm + 200, { rseen, rmax, hm });
  await p.screenshot({ path: SHOT + 'r270_rocket.png' });
  await wait(9000);
  // ---- stars: twinkle + shooting stars, sizes unchanged
  const sk = await p.evaluate(() => { const c = document.querySelector('#r191Sky canvas:last-child'); return { w: c && c.width, ok: !!c, sh: window.hubR191.shN() }; });
  ck('sky canvas present', sk.ok, sk);
  const grab = () => p.evaluate(() => { const c = document.querySelector('#r191Sky canvas:last-child'), x = c.getContext('2d'); const d = x.getImageData(0, 0, c.width, c.height).data; let s = 0, n = 0; for (let i = 3; i < d.length; i += 4) { if (d[i] > 20) { s += d[i]; n++; } } return { s, n }; });
  const g = []; for (let i = 0; i < 8; i++) { g.push((await grab()).s); await wait(230); }
  ck('stars twinkle (brightness changes frame to frame)', new Set(g).size >= 5, g);
  await p.evaluate(() => hubR191.shoot(2)); await wait(500);
  const n1 = await p.evaluate(() => hubR191.shN()); ck('shooting stars are created', n1 >= 1, n1);
  await p.screenshot({ path: SHOT + 'r270_stars.png', clip: { x: 0, y: 0, width: 390, height: 500 } });
  await wait(2600); const n2 = await p.evaluate(() => hubR191.shN()); ck('shooting stars end', n2 === 0, n2);
  const szs = await p.evaluate(() => 'ok'); 
  ck('no page errors (phone)', o.p.__e.length === 0, o.p.__e);
  await o.ctx.close();
  // ---- desktop untouched
  o = await open(b, false); p = o.p; await wait(1500);
  await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}'); c.dka = false; localStorage.setItem('hub_r126_cfg', JSON.stringify(c)); }); await wait(2500);   // R285: desktop asteroid is on by default; switch it off for this check
  const dk = await p.evaluate(() => ({ lay: !!document.getElementById('r270Lay') && getComputedStyle(document.getElementById('r270Lay')).display !== 'none', ast: !!document.getElementById('r269Ast'), cv: !!document.getElementById('r269Cv'), sky: !!document.getElementById('r191Sky') && getComputedStyle(document.getElementById('r191Sky')).display !== 'none' }));
  ck('desktop (switch off): no layer, hub canvas or phone sky', !dk.lay && !dk.cv && !dk.sky, dk);
  const dc = await FD("(function(){var c=d.getElementById('r215Chart');return {bars:c.querySelectorAll('.r215-bar').length,rows:c.querySelectorAll('.r270-row').length,disp:getComputedStyle(c).display}})()");
  ck('desktop: hour chart still bars', dc.bars > 10 && dc.rows === 0 && dc.disp !== 'none', dc);
  ck('no page errors (desktop)', o.p.__e.length === 0, o.p.__e);
  await o.ctx.close(); await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
