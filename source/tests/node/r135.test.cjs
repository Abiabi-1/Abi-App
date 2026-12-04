// Round 135: Dark mode warm look. Usage: node r135.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const hex = c => { const m = String(c).match(/\d+/g); return m ? '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('') : String(c); };

async function open(ctx, w, h) {
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.setViewportSize({ width: w, height: h });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  return p;
}
// Round 140: Dark mode's default style is now Vercel, and the R135 warm look is the third choice.
// This test is about the warm look, so it asks for it by name; nothing here was deleted.
const setLook = (p, dark, warm) => p.evaluate(([d, w]) => {
  localStorage.setItem('hub_r128_look', d ? 'dark' : '');
  localStorage.setItem('hub_r128_cfg', JSON.stringify({ warm: w, dstyle: w ? 'warm' : 'plain' }));
}, [dark, warm]);

// a probe card / button, so the test does not depend on which section happens to be open
const probe = p => p.evaluate(() => {
  let h = document.getElementById('r135probe');
  if (!h) { h = document.createElement('div'); h.id = 'r135probe'; h.style.cssText = 'position:fixed;left:20px;top:140px;z-index:99999'; h.innerHTML = '<div class="r86-card" id="r135c">card</div><button class="btn-add" id="r135b">Add</button>'; document.body.appendChild(h); }
  const c = getComputedStyle(document.getElementById('r135c')), b = getComputedStyle(document.getElementById('r135b'));
  return { page: getComputedStyle(document.body).backgroundColor, text: getComputedStyle(document.body).color,
    cardBg: c.backgroundColor, cardBd: c.borderTopWidth + ' ' + c.borderTopColor, cardR: c.borderTopLeftRadius, cardP: c.paddingTop,
    btnBg: b.backgroundColor, btnFg: b.color, btnR: b.borderTopLeftRadius,
    warmOn: document.documentElement.classList.contains('r135-warm') };
});

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });

  // --- 1. Dark mode + warm look on (desktop) ---
  let p = await open(ctx, 1280, 900);
  await setLook(p, true, true); await p.reload(); await p.waitForTimeout(2500);
  let r = await probe(p);
  check('warm class is on in dark mode', r.warmOn === true, JSON.stringify(r));
  check('page background is #0d0d0d, not pure black', hex(r.page) === '#0d0d0d', r.page);
  check('main writing is warm off-white #e8e6df', hex(r.text) === '#e8e6df', r.text);
  check('card has the warm surface #141414', hex(r.cardBg) === '#141414', r.cardBg);
  check('card has a 1px hairline #2b2b29', /^1px/.test(r.cardBd) && hex(r.cardBd.replace('1px ', '')) === '#2b2b29', r.cardBd);
  check('card radius is 8px', r.cardR === '8px', r.cardR);
  check('card padding is 16px', r.cardP === '16px', r.cardP);
  check('primary button is the accent #d34500', hex(r.btnBg) === '#d34500', r.btnBg);
  check('primary button writing is white', hex(r.btnFg) === '#ffffff', r.btnFg);
  check('button radius is 6px', r.btnR === '6px', r.btnR);
  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));

  // --- 2. Warm look off -> the R128 look is intact ---
  await setLook(p, true, false); await p.reload(); await p.waitForTimeout(2500);
  r = await probe(p);
  check('warm off: class is gone', r.warmOn === false, JSON.stringify(r));
  check('warm off: page is pure black again', hex(r.page) === '#000000', r.page);
  check('warm off: primary button is white', hex(r.btnBg) === '#ffffff', r.btnBg);
  check('warm off: primary button writing is black', hex(r.btnFg) === '#000000', r.btnFg);

  // --- 3. Dark mode off -> the glow look is untouched ---
  await setLook(p, false, true); await p.reload(); await p.waitForTimeout(2500);
  r = await probe(p);
  check('dark off: warm class is not applied', r.warmOn === false, JSON.stringify(r));
  check('dark off: page is not the warm background', hex(r.page) !== '#0d0d0d', r.page);
  await p.close();

  // --- 4. Phone ---
  p = await open(ctx, 390, 780);
  await setLook(p, true, true); await p.reload(); await p.waitForTimeout(2500);
  r = await probe(p);
  check('phone: warm look is on', r.warmOn === true, JSON.stringify(r));
  check('phone: card padding steps down to 12px', r.cardP === '12px', r.cardP);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check('phone: no sideways overflow', over <= 1, 'overflow ' + over);
  check('phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
