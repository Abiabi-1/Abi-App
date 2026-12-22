// R403: skill tree layer ladder (44 / 45 / 49 / 51)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.setViewportSize({ width: 1366, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => { window.hubShow('day'); localStorage.setItem('hub_r312_tree', JSON.stringify({ a1: 1 })); }); await p.reload(); await p.waitForTimeout(3500); const s2 = p.getByText('Use this device only for now'); if (await s2.count()) await s2.first().click().catch(() => {});
  const r = await p.evaluate(async () => {
    window.hubShow('day'); await new Promise(s => setTimeout(s, 3500)); const o = {}; const before = JSON.stringify([localStorage.getItem('hub_r312_tree'), hubR312.shop()]);
    hubR312.open(); await new Promise(s => setTimeout(s, 500)); hubR312.tab('tree'); const nb = document.querySelector('#r312Shop [data-a="tr_sel"][data-i="a1"]'); o.nb = !!nb; if (nb) nb.click(); await new Promise(s => setTimeout(s, 1800));
    const l = document.querySelector('#r312Shop .r403-lad'); o.has = !!l; o.rows = l ? l.querySelectorAll('.r403-l').length : 0; o.states = l ? [...l.querySelectorAll('.r403-l')].map(e => e.className.replace('r403-l ', '')) : []; o.txt = l ? l.textContent.slice(0, 160) : '';
    o.same = JSON.stringify([localStorage.getItem('hub_r312_tree'), hubR312.shop()]) === before; return o; });
  ok(r.has && r.rows === 3, 'ladder with three layers appears under the selected skill', r);
  ok(r.states.join() === 'learned,next,later', 'learned / next / later states match the learned level', r);
  ok(/pieces/i.test(r.txt) || r.txt.length > 40, 'real descriptions shown', r);
  ok(r.same, 'nothing bought or changed by showing it', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
