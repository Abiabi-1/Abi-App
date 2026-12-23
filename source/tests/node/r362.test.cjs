const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.setViewportSize({ width: 1366, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const ids = ['sr_world', 'lg_harrier', 'my_weaver', 'lg_eclipse', 'my_observatory'];
  const out = {};
  for (const want of ['ast', 'liv', 'mlt', 'gate']) {
    const id = { ast: 'sr_void', liv: 'lg_harrier', mlt: 'lg_clockwork', gate: 'lg_gilded' }[want];
    out[want] = await p.evaluate(async (id) => { hubR312.open(); await new Promise(s => setTimeout(s, 500)); const it = hubR312.byId[id]; const cat = document.querySelector('#r312Shop [data-a="cat"][data-i="' + it.s + '"]'); if (cat) cat.click(); await new Promise(s => setTimeout(s, 300)); const rb = document.querySelector('#r312Shop [data-a="rf"][data-i=""]'); if (rb) rb.click(); await new Promise(s => setTimeout(s, 300)); const card = document.querySelector('#r312Shop .r312-k[data-r349="' + id + '"]'); if (card) card.click(); const tl = document.querySelector('#r312Shop .tools430'); if (tl) { tl.open = true; await new Promise(s => setTimeout(s, 500)); const xx = document.querySelector('#r312Shop .r362-x'); if (xx) xx.scrollIntoView(); } await new Promise(s => setTimeout(s, 2200)); const x = document.querySelector('#r312Shop .r362-x'); const cs = x ? [...x.querySelectorAll('canvas')] : []; const px = cs.map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i] > 40 || d[i + 1] > 40 || d[i + 2] > 40) n++; return n; }); return { id, has: !!x, cv: cs.length, px }; }, id);
  }
  console.log(JSON.stringify(out));
  ok(Object.values(out).every(o => o.has && o.cv === 4), 'compare block for each kind', out); ok(Object.values(out).every(o => o.px.every(n => n > 20)), 'both default and item paint pixels', out);
  const rep = await p.evaluate(() => { const r = hubR362.react; return [r(0), r(0.6), r(0.9), r(3)]; }); ok(rep[0] === 0 && rep[1] > 0 && rep[2] > 0.6 && rep[3] === 0, 'idle-action-reaction-idle curve', rep);
  await p.screenshot({ path: '/tmp/r362.png' });
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
