// Android check (Pixel 7 profile, real UA, no forced phone mode). Usage: node android.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs'); const fs = require('fs');
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 412, height: 915 }, device: { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36', hasTouch: true, isMobile: true, deviceScaleFactor: 2.6 } });
  await ctx.addInitScript(() => { try { localStorage.removeItem('hub_phone_force'); } catch (e) {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(9000);
  const m = JSON.parse(fs.readFileSync(process.argv[2] + '/manifest.webmanifest', 'utf8'));
  H.check('manifest: standalone, start_url, 192+512+maskable icons', m.display === 'standalone' && m.start_url && ['192x192', '512x512'].every(s => m.icons.some(i => i.sizes === s)) && m.icons.some(i => /maskable/.test(i.purpose || '')), m);
  H.check('icon files exist', m.icons.every(i => fs.existsSync(process.argv[2] + '/' + i.src)));
  H.check('sw.js present', fs.existsSync(process.argv[2] + '/sw.js'));
  const r = await p.evaluate(() => { const h = document.documentElement; return { ua: /Android/.test(navigator.userAgent), shell: h.classList.contains('r191w'), ph: h.classList.contains('r128-ph'), ov: h.scrollWidth - innerWidth, touch: navigator.maxTouchPoints, vp: !!document.querySelector('meta[name=viewport][content*=viewport-fit]'), theme: !!document.querySelector('meta[name=theme-color]'), man: !!document.querySelector('link[rel=manifest]'), hasInstall: !!(window.hubStorage && window.hubStorage.install) }; });
  H.check('Android detected as phone: shell on', r.shell && r.ph, r);
  H.check('no sideways overflow', r.ov <= 2, r.ov);
  H.check('manifest link, theme colour, install helper', r.man && r.theme && r.hasInstall, r);
  const secs = ['day', 'deals', 'tasks', 'tickets', 'insights', 'settings'];
  for (const s of secs) {
    await p.evaluate(s => { try { window.hubShow(s); } catch (e) {} }, s); await p.waitForTimeout(2000);
    const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); H.check('section ' + s + ' no overflow', o <= 2, o);
  }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  await p.evaluate(() => { try { window.hubOpenDayQA(); } catch (e) {} }); await p.waitForTimeout(2000);
  const q = await p.evaluate(() => { const f = document.getElementById('fDay'), d = f && f.contentDocument; return { qa: !!(d && d.getElementById('qaAdd')), box: !!(d && d.querySelector('#qaDeal,[data-f=deal],input[placeholder*=eal]')) }; });
  H.check('Quick Add opens on Android', q.qa, q);
  await p.screenshot({ path: '/tmp/android_qa.png' });
  H.check('no script errors', errs.length === 0, errs);
  await b.close(); H.done();
})();
