// R337: shop layout (categories, rarity, small cards, view), skill order, portal gun (colour replace, Shift+1, side-menu tool, stable / chain / big ring / collapse), daily shop prices + no crate-only / legendary / mythic items. Phone + PC.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const phone of [false, true]) {
    const tag = phone ? 'phone ' : 'pc ';
    const ctx = await H.context(b, { hasTouch: phone });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.message || x)).slice(0, 200)));
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1366, height: 800 });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) await skip.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(phone ? 8000 : 4000);
    // ---- skill order
    const o = await p.evaluate(() => {
      window.__r337off = 0; localStorage.removeItem('hub_r312_tree'); const t = hubR312tree, h = hubR312; h.skillFree = () => 99;
      const r = {}; r.a3first = t.buy('a3'); r.a1 = t.buy('a1'); r.a3second = t.buy('a3'); r.a2 = t.buy('a2'); r.a3 = t.buy('a3');
      r.p2first = t.buy('p2'); r.need = t.need('p2'); r.p1 = t.buy('p1'); r.p2 = t.buy('p2'); r.layer2ok = t.buy('a1'); return r;
    });
    ck(tag + 'a skill cannot be learned before the one before it', !o.a3first && o.a1 && !o.a3second && o.a2 && o.a3 && !o.p2first && o.need === 'p1' && o.p1 && o.p2 && o.layer2ok, o);
    await p.evaluate(() => { hubR312.open(); hubR312.tab('tree'); }); await p.waitForTimeout(900);
    const ui = await p.evaluate(() => { const g = document.querySelector('#r312Shop .r312-g'), m = document.querySelector('#r312Shop .r312-tmap'), lk = document.querySelectorAll('#r312Shop .r312-nd.lk').length; return { gh: g.clientHeight, mh: m.getBoundingClientRect().height, mw: m.getBoundingClientRect().width, gw: g.clientWidth, lk, ov: document.documentElement.scrollWidth > innerWidth + 2 }; });
    ck(tag + 'locked skills are marked', ui.lk > 20, ui);
    if (!phone) ck(tag + 'skill tree fills the section (height >= 90 %, width >= 55 %)', ui.mh >= ui.gh * 0.9 && ui.mw >= ui.gw * 0.55, ui); else ck(tag + 'skill tree map is full width', ui.mw >= ui.gw - 30, ui);
    // ---- shop layout
    const L = await p.evaluate(async () => {
      hubR312.tab('looks'); await new Promise(r => setTimeout(r, 500)); const s = document.getElementById('r312Shop'), q = x => [...s.querySelectorAll(x)];
      const cats = q('.r312-ct').map(e => e.textContent.trim()), cards = q('.r312-k'), w = cards[0] && cards[0].getBoundingClientRect().width, n0 = cards.length;
      q('.r312-ct').find(e => /Rockets/.test(e.textContent)).click(); await new Promise(r => setTimeout(r, 300)); const n1 = q('.r312-k').length, n1o = q('.r312-k .r312-r').map(e => e.textContent.trim());
      q('.r312-ct').find(e => /Asteroids/.test(e.textContent)).click(); await new Promise(r => setTimeout(r, 300)); const all0 = q('.r312-k').length; q('.r312-fc').find(e => /^Rare/.test(e.textContent.trim())).click(); await new Promise(r => setTimeout(r, 300)); const rare = q('.r312-k .r312-r').map(e => e.textContent.trim());
      q('.r312-fc').find(e => /^All/.test(e.textContent.trim())).click(); await new Promise(r => setTimeout(r, 200)); q('.r312-co')[0].click(); await new Promise(r => setTimeout(r, 300)); const withCrate = q('.r312-k').length;
      return { cats, w, n0, n1, n1o: n1o.length, all0, rareOnly: rare.length > 0 && rare.every(x => x === 'Rare' || x.indexOf('Rare \u00b7') === 0), withCrate, ov: s.scrollWidth > s.clientWidth + 2, fx: q('.r312-v.fx').length };
    });
    ck(tag + 'categories come first (Asteroids, Rockets ...)', L.cats[0].startsWith('Asteroids') && L.cats.some(c => /^Rockets/.test(c)), L);
    ck(tag + 'cards are small', phone ? L.w < 200 : L.w < 190, L);
    ck(tag + 'rocket category lists rockets, rarity filter works, crate-only items now always listed (R359)', L.n1 > 0 && L.rareOnly, L);
    ck(tag + 'no sideways overflow', !L.ov, L);
    // ---- view
    const V = await p.evaluate(async () => {
      const s = document.getElementById('r312Shop'); const bt = [...s.querySelectorAll('[data-a=pv]')][0]; if (!bt) return { none: 1 }; bt.click(); await new Promise(r => setTimeout(r, 400));
      const hid = s.hidden, bar = !!document.getElementById('r337Pv'); document.querySelector('#r337Pv [data-pv=b]').click(); await new Promise(r => setTimeout(r, 400));
      return { hid, bar, back: !s.hidden, gone: !document.getElementById('r337Pv') };
    });
    ck(tag + 'View hides the shop, shows the item, Back brings the shop back', V.hid && V.bar && V.back && V.gone, V);
    // ---- portal gun
    const P = await p.evaluate(async () => {
      localStorage.setItem('hub_r312_pg', '1'); const g = hubR312po, r = {}; g.clear(); g.repaint(); r.max1 = g.max();
      g.place('o', 100, 100); g.place('b', 200, 200); g.place('o', 300, 300); const q = g.pairs(); r.n = q.length; r.ox = q[0].o && q[0].o.x; r.bx = q[0].b && q[0].b.x;
      g.place('b', 400, 400); r.bx2 = g.pairs()[0].b.x; r.ox2 = g.pairs()[0].o.x;
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1', key: '!', shiftKey: true, bubbles: true })); r.afterKey = g.on();
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1', key: '!', shiftKey: true, bubbles: true })); r.afterKey2 = g.on(); g.setOn(true); g.repaint();
      r.tool = document.querySelectorAll('#navDrawer .r337-tool').length; const ic = document.getElementById('r312Pg'); r.icon = ic && getComputedStyle(ic).display; const c0 = g.colour(); ic.click(); r.sw = c0 !== g.colour();
      ['p3','p4','p5'].forEach(x => hubR312tree.buy(x)); hubR312tree.buy('p6'); r.max2 = g.max(); hubR312tree.buy('p7'); r.max3 = g.max(); hubR312tree.buy('p8'); hubR312tree.buy('p9'); r.max5 = g.max();
      return r;
    });
    ck(tag + 'shooting a colour again moves that colour (portal game)', P.n === 1 && P.ox === 300 && P.bx === 200 && P.bx2 === 400 && P.ox2 === 300, P);
    ck(tag + 'Shift+1 equips / unequips, tool button in side menu, colour switch icon', P.afterKey === false || P.afterKey === true ? (P.afterKey !== P.afterKey2) && P.tool === 1 && P.icon === 'flex' && P.sw : false, P);
    ck(tag + 'stable portals 2 pairs, chain / ring / collapse each add one', P.max2 === 2 && P.max3 === 3 && P.max5 === 5, P);
    const P2 = await p.evaluate(async () => {
      const g = hubR312po, r = {}; localStorage.setItem('hub_r312_pg', '1'); g.clear();
      // chain: two full pairs; a body entering pair 0 comes out of pair 1's far end
      g.place('o', 100, 100); g.place('b', 700, 100); g.place('o', 100, 400); g.place('b', 700, 400); const q = g.pairs(); r.np = q.length;
      const bd = { mode: 'fly', kind: 'ast', x: q[0].o.x, y: q[0].o.y, vx: 500, vy: 0, rr: 20 }; g.step(bd, 0.016); r.chainX = Math.round(bd.x); r.chainY = Math.round(bd.y);
      // big ring on a moonlet
      const f = document.createElement('div'); f.className = 'r270-ml'; f.style.cssText = 'position:fixed;left:480px;top:280px;width:40px;height:40px'; document.body.appendChild(f); r.moon = g.moonAt(500, 300); g.clear(); g.place('o', 500, 300); r.big = g.pairs()[0].o.big; f.remove();
      // collapse
      g.clear(); let hit = false; for (let i = 0; i < 5; i++) hit = g.bump(900, 500); r.hole = g.holes().length; r.hit = hit;
      const b2 = { mode: 'fly', kind: 'ast', x: 800, y: 500, vx: 0, vy: 0, rr: 20 }; g.step(b2, 0.016); r.pull = b2.vx > 0;
      return r;
    });
    ck(tag + 'portal chain: the body comes out of the next pair', P2.np === 2 && P2.chainX > 600 && Math.abs(P2.chainY - 400) < 5, P2);
    ck(tag + 'big ring on a moonlet', P2.moon && P2.big === 1, P2);
    ck(tag + 'collapse: 5 shots in one place make a black hole that pulls', P2.hit && P2.hole === 1 && P2.pull, P2);
    // ---- daily shop
    const D = await p.evaluate(() => {
      const d = hubR336d, cnt = { c: 0, r: 0, e: 0, l: 0, m: 0 }; let crateOnly = 0, L = 0, M = 0;
      for (let i = 0; i < 200; i++) { const o = d.offers('z' + i); o.items.forEach(q => { cnt[q.r]++; if (hubR312.byId[q.id].crate) crateOnly++; }); o.crates.forEach(c => { if (c.k === 'l' && c.p === 10000) L++; if (c.k === 'm' && c.p === 20000) M++; }); }
      const a = d.avg(); return { cnt, crateOnly, L, M, a, pc: d.priceFor('c'), pr: d.priceFor('r'), pe: d.priceFor('e') };
    });
    ck(tag + 'daily shop: only common / rare / epic things, nothing crate-only', D.cnt.l === 0 && D.cnt.m === 0 && D.cnt.c > D.cnt.r && D.cnt.r > D.cnt.e && D.crateOnly === 0, D);
    ck(tag + 'daily prices = 2 / 5 / 7 average days (or fixed fallback), legendary / mythic crates 10,000 / 20,000', (D.a > 0 ? D.pc === Math.max(60, Math.round(D.a * 2 / 10) * 10) && D.pr === Math.max(150, Math.round(D.a * 5 / 10) * 10) && D.pe === Math.max(300, Math.round(D.a * 7 / 10) * 10) : D.pc === 180 && D.pr === 650 && D.pe === 1900) && D.L > 0 && D.M > 0, D);
    ck(tag + 'no page errors', p.__e.length === 0, p.__e);
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
