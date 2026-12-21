// R356: 23 Legendary / Mythic items: registered, paint at every stage (normal + lean), hooks for rocket/portal, stage state, sheet for viewing
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs'); const fs = require('fs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.setViewportSize({ width: 1366, height: 800 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(4000);
  const r = await p.evaluate(() => {
    const o = {}; const L = window.hubR356l; o.have = !!L; o.n = L && L.items.length; const A = hubR349, R = hubR312; o.reg = L.items.filter(i => !R.byId[i.id]).map(i => i.id);
    o.blank = []; o.err = []; const cv = document.createElement('canvas'); cv.width = cv.height = 140; const x = cv.getContext('2d');
    L.def.forEach(d => { const it = R.byId[d.id] || A.by[d.id]; for (let st = 1; st <= d.n3; st++) for (const lean of [false, true]) { x.clearRect(0, 0, 140, 140); x.fillStyle = '#04040a'; x.fillRect(0, 0, 140, 140); try { A.paint(x, it, 70, 70, 36, 1.7, { stage: st, react: 0.8, lean, rot: 0.4, ca: 0.5, lx: 6, ly: 2 }); } catch (e) { o.err.push(d.id + ':' + st + ':' + e.message); continue; } const px = x.getImageData(0, 0, 140, 140).data; let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 70 || px[i + 1] > 70 || px[i + 2] > 70) n++; if (n < 40) o.blank.push(d.id + ':' + st + ':' + lean); } });
    o.has = L.def.every(d => A.has(R.byId[d.id] || A.by[d.id])); o.counts = L.def.every(d => hubR351l.count[d.id] === d.n3);
    // hooks
    const x2 = cv.getContext('2d'); o.hook = []; L.def.forEach(d => { try { if (d.s === 'liv') { A.hull(x2, d.id, 1, { c: [255, 255, 255] }); A.flame(x2, d.id, 20, 1, {}); A.trail(x2, d.id, [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ x: 70 - i * 6, y: 70 + i * 3 })), 1, 20, {}); } if (d.s === 'gate') A.portal(x2, d.id, 26, 8, 1, 1, 0.5, 0, [255, 140, 40], 0, null, 0); } catch (e) { o.hook.push(d.id + ':' + e.message); } });
    // equip + live skin getters
    o.eq = []; const s = R.shop(); const save = JSON.stringify(s); L.def.forEach(d => { try { const q = R.shop(); q.eq = q.eq || {}; q.eq[d.s] = d.id; R.shopSave(q); } catch (e) {} });
    return o;
  });
  ok(r.have && r.n === 23, '23 items', r.n);
  ok(r.reg.length === 0, 'all registered in the shop registry', r.reg);
  ok(r.err.length === 0, 'no paint errors', r.err.slice(0, 5)); ok(r.blank.length === 0, 'every stage paints (normal + lean)', r.blank.slice(0, 10));
  ok(r.has && r.counts, 'has() + stage counts', r); ok(r.hook.length === 0, 'rocket hull/flame/trail and portal hooks run', r.hook);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
  // sheet: every item at its top stage + stage 1, react on, big
  await p.evaluate(() => { const L = hubR356l, A = hubR349, R = hubR312; const c = document.createElement('canvas'); c.id = 'sheet'; const cols = 12, cell = 120; c.width = cols * cell; c.height = Math.ceil(L.def.length * 2 / cols) * cell + 0; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#04040a'; document.body.appendChild(c); const x = c.getContext('2d'); let k = 0; L.def.forEach(d => [1, d.n3].forEach(st => { const X = (k % cols) * cell + cell / 2, Y = Math.floor(k / cols) * cell + cell / 2; k++; A.paint(x, R.byId[d.id] || A.by[d.id], X, Y, 30, 2.3, { stage: st, react: st === d.n3 ? 0.75 : 0, rot: 0.3, ca: 0.5, lx: 5, ly: 1, fl: 0.6, show: 1 }); x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '9px system-ui'; x.textAlign = 'center'; x.fillText(d.n.slice(0, 16) + ' ' + st, X, Y + 52); })); });
  await p.setViewportSize({ width: 1440, height: 560 }); const el = await p.$('#sheet'); await el.screenshot({ path: '/tmp/r356_sheet.png' });
  await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
