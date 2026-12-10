// R172: top button for the side menu, no hover pill in the menu, HR sub-list in theme, HR page beside the docked menu, header buttons do not twitch.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 850 }); await p.goto('http://legacy.local/index.html'); await p.waitForFunction(() => window.hubR167 && document.getElementById('navDrawer'), null, { timeout: 30000 }); await p.waitForTimeout(3500);
  // 1 top button
  const tb = await p.evaluate(() => { const b = document.getElementById('r172Side'); if (!b) return null; const r = b.getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect(), nav = document.getElementById('navDrawer').getBoundingClientRect(); return { vis: r.width > 0, inBar: r.left >= bar.left - 1 && r.right <= bar.right && r.top >= bar.top - 1, clear: r.left >= nav.right - 1, bd: getComputedStyle(b).borderTopWidth }; });
  check('top button exists, sits in the top bar beside the menu, borderless', tb && tb.vis && tb.inBar && tb.clear && tb.bd === '0px', JSON.stringify(tb));
  const w0 = await p.evaluate(() => document.getElementById('navDrawer').getBoundingClientRect().width);
  await p.click('#r172Side'); await p.waitForTimeout(600);
  const w1 = await p.evaluate(() => document.getElementById('navDrawer').getBoundingClientRect().width);
  check('top button folds the menu to the icon rail', w0 > 200 && w1 < 90, w0 + ' -> ' + w1);
  await p.click('#r172Side'); await p.waitForTimeout(600);
  const w2 = await p.evaluate(() => document.getElementById('navDrawer').getBoundingClientRect().width);
  check('and opens it again', w2 > 200, w2);
  // 2 hover: no pill
  const hv = await p.evaluate(() => { const it = [...document.querySelectorAll('#navDrawer .nv-i:not(.on)')][1]; return it ? it.getBoundingClientRect().toJSON() : null; });
  await p.mouse.move(hv.x + 60, hv.y + hv.height / 2); await p.waitForTimeout(400);
  const hs = await p.evaluate(() => { const it = document.querySelector('#navDrawer .nv-i:hover'); if (!it) return null; const cs = getComputedStyle(it), sp = getComputedStyle(it.querySelector('span')), af = getComputedStyle(it, '::after'); return { bg: cs.backgroundColor, bgi: cs.backgroundImage, bd: cs.borderTopWidth, ts: sp.textShadow, af: af.content }; });
  check('hovering a menu item: no pill background, no border, glowing writing', hs && /rgba\(0, 0, 0, 0\)|transparent/.test(hs.bg) && hs.bgi === 'none' && hs.bd === '0px' && hs.ts !== 'none' && (hs.af === 'none' || hs.af === 'normal'), JSON.stringify(hs));
  // 3 HR sub-list in theme
  await p.evaluate(() => { const it = [...document.querySelectorAll('#navDrawer .nv-i')].find(x => /HR/.test(x.textContent)); it && it.click(); }); await p.waitForTimeout(900);
  const hr = await p.evaluate(() => { const a = document.querySelector('#navDrawer .nv-hi'), r = document.querySelector('#hrOv'), nav = document.getElementById('navDrawer').getBoundingClientRect(); if (!a) return null; const cs = getComputedStyle(a), ps = getComputedStyle(a, '::before'); return { bg: cs.backgroundColor, bd: cs.borderTopWidth, fw: cs.fontWeight, dot: ps.content, ovLeft: r ? Math.round(r.getBoundingClientRect().left) : -1, navR: Math.round(nav.right), menuBtn: (() => { const m = document.querySelector('#hrOv .hr-menu'); return m ? getComputedStyle(m).display : 'none'; })() }; });
  check('HR sub items: borderless, same weight as the menu, dot marker', hr && hr.bd === '0px' && /rgba\(0, 0, 0, 0\)|transparent/.test(hr.bg) && +hr.fw >= 600 && hr.dot !== 'none', JSON.stringify(hr));
  check('HR page opens beside the docked menu, not under it', hr && hr.ovLeft >= hr.navR - 1, JSON.stringify(hr));
  check('HR page duplicate menu button hidden while docked', hr && hr.menuBtn === 'none', JSON.stringify(hr));
  await p.evaluate(() => { const c = [...document.querySelectorAll('#hrOv button')].find(x => /Close/.test(x.textContent)); c && c.click(); }); await p.waitForTimeout(500);
  // 4 twitch: hover the corner of the header buttons in Day End and sample the transform
  await p.evaluate(() => { const it = document.querySelector('#navDrawer [data-nv="day"]'); it && it.click(); }); await p.waitForTimeout(1500);
  for (const id of ['hbPalF', 'hbDarkF']) {
    const pt = await p.evaluate(id => { const f = document.getElementById('fDay'), fr = f.getBoundingClientRect(), b = f.contentDocument.getElementById(id); if (!b) return null; const r = b.getBoundingClientRect(); return { x: fr.left + r.left + 3, y: fr.top + r.top + 3 }; }, id);
    if (!pt) { check(id + ' exists', false); continue; }
    await p.mouse.move(pt.x - 30, pt.y - 30); await p.mouse.move(pt.x, pt.y, { steps: 4 });
    const flips = await p.evaluate(async id => { const d = document.getElementById('fDay').contentDocument, b = d.getElementById(id); let last = b.matches(':hover'), n = 0; const t0 = performance.now(); let tr = new Set(); while (performance.now() - t0 < 1500) { await new Promise(r => requestAnimationFrame(r)); const h = b.matches(':hover'); if (h !== last) { n++; last = h; } tr.add(getComputedStyle(b).transform); } return { n, tr: [...tr].slice(0, 4) }; }, id);
    check(id + ' does not twitch when the pointer rests on its corner', flips.n === 0 && flips.tr.length === 1 && flips.tr[0] === 'none', JSON.stringify(flips));
  }
  check('no page errors', !errs.length, errs.join(' | '));
  console.log('FAILS ' + fails); await b.close(); process.exit(fails ? 1 : 0);
})();
