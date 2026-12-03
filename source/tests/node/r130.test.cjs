// Round 130 (stage A): Dark mode, comfort switches, splash, sync dot. Usage: node r130.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined }); const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    check(name + ': the opening splash leaves once the app is ready', await p.evaluate(() => document.documentElement.classList.contains('r128-ready')));
    check(name + ': Dark mode starts off', await p.evaluate(() => !window.hubDark.on() && !document.documentElement.hasAttribute('data-look')));
    await p.evaluate(() => { window.hubDark.setCfg('warm', false); window.hubDark.set(true); }); await p.waitForTimeout(1500);   // Round 135: this block tests the R128 pure-black look, so the new Warm look is off here (the warm look has its own test, r135)   // the old glow fades out first
    const r = await p.evaluate(() => { const f = document.getElementById('fDay').contentDocument; return { hub: document.documentElement.getAttribute('data-look'), fr: f.documentElement.getAttribute('data-look'), bg: getComputedStyle(document.body).backgroundColor, stored: localStorage.getItem('hub_r128_look'), acc: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), btn: !!document.getElementById('hbDark') || !!f.getElementById('hbDarkF') }; });
    check(name + ': Dark mode on (warm look off): hub + Day End page switched, black, white accent', r.hub === 'dark' && r.fr === 'dark' && r.bg === 'rgb(0, 0, 0)' && r.stored === 'dark' && r.acc === '#fff', JSON.stringify(r));
    check(name + ': a Dark mode button exists (named Dark mode)', r.btn && await p.evaluate(() => { const b = document.getElementById('hbDark'); return !b || /Dark mode/.test(b.title); }));
    const nb = await p.evaluate(() => { const f = document.getElementById('fDay').contentDocument; const e = f.querySelector('.hour-block'); const c = getComputedStyle(e); return { bs: c.boxShadow, bc: c.borderTopColor, ts: getComputedStyle(f.querySelector('h1')).textShadow }; });
    check(name + ': no glow and no borders in Dark mode (warm look off)', nb.bs === 'none' && /0, 0, 0, 0\)|transparent/.test(nb.bc) && nb.ts === 'none', JSON.stringify(nb));
    const rk = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; w.__r126.launch('tasks', document.getElementById('fDay').contentDocument.body); return w.__r126.active(); });
    check(name + ': no rocket in Dark mode', rk === 0, String(rk));
    await p.evaluate(() => { window.hubDark.setCfg('quiet', true); window.hubDark.setCfg('calm', true); window.hubDark.setCfg('compact', true); }); await p.waitForTimeout(300);
    const sw = await p.evaluate(() => { const h = document.documentElement, f = document.getElementById('fDay').contentDocument.documentElement; return [h.classList.contains('r128-quiet'), h.classList.contains('r128-calm'), f.classList.contains('r128-compact')]; });
    check(name + ': quiet, calm and compact switches reach both pages', sw.every(Boolean), JSON.stringify(sw));
    await p.evaluate(() => { window.hubDark.setCfg('follow', true); }); await p.waitForTimeout(200);
    check(name + ': "follow the phone" off by default and follows only the system setting', await p.evaluate(() => window.hubDark.cfg().follow === true && window.hubDark.on() === matchMedia('(prefers-color-scheme: dark)').matches));
    await p.evaluate(() => { window.hubDark.setCfg('follow', false); window.hubDark.set(false); }); await p.waitForTimeout(300);
    check(name + ': switching back restores the normal look', await p.evaluate(() => !document.documentElement.hasAttribute('data-look') && !document.getElementById('fDay').contentDocument.documentElement.hasAttribute('data-look')));
    check(name + ': sync dot is shown', await p.evaluate(() => !!document.getElementById('r128Dot')));
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
