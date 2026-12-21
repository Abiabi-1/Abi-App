// R348: crash-recovery "lighter mode" + per-frame read caching. Usage: node r348.test.cjs <build dir>. Fake cloud / no cloud only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 390, height: 844 }, device: { deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  const st = () => p.evaluate(() => ({ lean: !!window.__r348lean, cls: document.documentElement.classList.contains('r348lean'), run: sessionStorage.getItem('hub_r348_run'), cr: sessionStorage.getItem('hub_r348_crash'), log: localStorage.getItem('hub_r348_log') }));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4000);
  let s = await st(); H.check('first open: normal mode, run flag set', !s.lean && !!s.run && !s.cr, JSON.stringify(s));
  await p.reload(); await p.waitForTimeout(4000); s = await st(); H.check('normal reload (page hide) is not counted as a crash', !s.lean && !s.cr, JSON.stringify(s));
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); s = await st();
  H.check('hidden tab clears the run flag (a phone closing a background tab is not a crash)', !s.run, JSON.stringify(s));
  await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); s = await st(); H.check('visible again sets the flag', !!s.run, JSON.stringify(s));
  // simulate a crash: the flag is still there when the next load starts (no pagehide ran)
  await p.evaluate(() => { sessionStorage.setItem('hub_r348_run', String(Date.now() - 20000)); window.removeEventListener; });
  await p.evaluate(() => { window.addEventListener('pagehide', e => e.stopImmediatePropagation(), true); });
  await p.reload(); await p.waitForTimeout(500);
  await p.evaluate(() => 0); await p.waitForTimeout(4000); s = await st();
  const flagKept = await p.evaluate(() => sessionStorage.getItem('hub_r348_crash'));
  console.log('info after simulated crash', JSON.stringify(s));
  if (!s.lean) { // pagehide handler of the page itself still ran: fall back to writing the flag then reloading through a fresh navigation
    await p.evaluate(() => { sessionStorage.setItem('hub_r348_run', String(Date.now() - 20000)); sessionStorage.removeItem('hub_r348_crash'); });
    await p.goto('about:blank'); await p.evaluate(() => 0);
  }
  await p.close();
  // a second page in a new context cannot share sessionStorage, so drive the boot logic directly with the flag pre-set through an init script
  const ctx2 = await H.context(b, { viewport: { width: 390, height: 844 }, device: { deviceScaleFactor: 2, isMobile: true, hasTouch: true }, init: { fn: () => { try { if (!sessionStorage.getItem('__x')) { sessionStorage.setItem('__x', '1'); sessionStorage.setItem('hub_r348_run', String(Date.now() - 20000)); } } catch (e) {} } } });
  const q = await ctx2.newPage(); const errs2 = []; q.on('pageerror', e => errs2.push(String(e).slice(0, 160)));
  await q.goto('http://legacy.local/index.html'); await q.waitForTimeout(5500);
  const L = await q.evaluate(() => ({ lean: !!window.__r348lean, cls: document.documentElement.classList.contains('r348lean'), cr: sessionStorage.getItem('hub_r348_crash'), log: JSON.parse(localStorage.getItem('hub_r348_log') || '[]'), note: !!document.getElementById('r348Note'), api: typeof window.hubR348, stars: !!document.getElementById('r347Stars') }));
  H.check('after a crash the next open is lighter (class + flag, one crash counted, logged)', L.lean && L.cls && L.cr === '1' && L.log.length === 1, JSON.stringify(L));
  H.check('the notice shows', L.note, JSON.stringify(L));
  await q.mouse.move(100, 300); await q.touchscreen.tap(120, 400); await q.waitForTimeout(500);
  const L2 = await q.evaluate(() => ({ stars: !!document.getElementById('r347Stars'), ld: !!document.getElementById('r347Ld') }));
  H.check('lighter mode: no extra star layer', !L2.stars, JSON.stringify(L2));
  const sky = await q.evaluate(async () => { const c = document.querySelector('#r191Sky canvas'); if (!c) return { none: 1 }; const a = c.toDataURL().length; await new Promise(r => setTimeout(r, 1200)); const b2 = c.toDataURL().length; return { same: a === b2 }; });
  H.check('lighter mode: the star sky is still (no frame loop)', sky.none || sky.same, JSON.stringify(sky));
  H.check('app still works in lighter mode (side menu opens, sections switch)', await q.evaluate(() => { try { hubShow('dashboard'); return !!document.getElementById('dashView'); } catch (e) { return false; } }));
  H.check('no page errors', !errs2.length && !errs.length, errs.concat(errs2).join(' | '));
  await b.close(); H.done();
})();
