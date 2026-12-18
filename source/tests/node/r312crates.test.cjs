const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 220))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6000);
  await p.evaluate(() => { document.getElementById('fDay').contentWindow.__r300.points = () => ({ total: 4000 }); window.hubR312.open(); window.hubR312.tab('crates'); }); await p.waitForTimeout(300);
  const a = await p.evaluate(() => { const c = window.hubR312crates; return { items: c.items.length, reg: !!window.hubR312.byId.cx_prism, free: (c.state().inv.c || 0), cards: document.querySelectorAll('#r312Shop .r312-crg .r312-c').length }; });
  ck('crate tab renders 5 crates, items registered, weekly free Common crate granted', a.cards === 5 && a.reg && a.free >= 1, a);
  const r = await p.evaluate(() => { const h = window.hubR312, c = window.hubR312crates, b0 = h.balance(); c.act('cr_buy', 'c'); const b1 = h.balance(); const inv = c.state().inv.c; c.act('cr_open', 'c'); const o = Object.keys(h.shop().own).filter(k => k.indexOf('c') === 0 && h.byId[k].crate).length; return { b0, b1, inv, o, sh: c.state().sh, n: c.state().n }; });
  ck('buy Common crate costs 300', r.b0 - r.b1 === 300, r);
  ck('opening gives an item or shards', r.o + (r.sh > 0 ? 1 : 0) >= 1 && r.n === 1, r);
  const st = await p.evaluate(() => { const c = window.hubR312crates, cnt = { c: 0, r: 0, e: 0, l: 0, m: 0 }; for (let i = 0; i < 2000; i++) cnt[c.open('c').it.r]++; const st = c.state(); return { cnt, pt: st.pt, sh: st.sh }; });
  ck('Common crate odds about 78 / 17 / 4 (2000 opens)', st.cnt.c > 1450 && st.cnt.c < 1680 && st.cnt.r > 250 && st.cnt.r < 450, st);
  const pit = await p.evaluate(() => { const c = window.hubR312crates, s = c.state(); s.pt = { l: 40, m: 0 }; localStorage.setItem('hub_r312_pc2', JSON.stringify(s)); return c.open('r').it.r; });
  ck('pity: after 40 opens a Rare crate gives Legendary', pit === 'l', pit);
  await p.screenshot({ path: '/tmp/crates.png' });
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
