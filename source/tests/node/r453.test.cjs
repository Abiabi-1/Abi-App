// R453: a crash is remembered after the tab is closed, and safe.html opens without the app. Usage: node r453.test.cjs <build dir>. Fake cloud / no cloud only.
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 390, height: 844 }, init: { fn: () => {} } });
  await ctx.addInitScript(() => { window.__r453off = 0; });
  const errs = [];
  const tab = async url => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 160))); await p.goto('http://legacy.local/' + url); await p.waitForTimeout(3000); return p; };
  const st = p => p.evaluate(() => ({ lean: !!window.__r348lean, run: localStorage.getItem('hub_r453_run'), safe: localStorage.getItem('hub_r453_safe'), build: (document.querySelector('meta[name=app-build]') || {}).content, log: JSON.parse(localStorage.getItem('hub_r348_log') || '[]').length, d3: !!(window.hubGL && hubGL.on()) }));
  let p = await tab('index.html'), s = await st(p);
  H.check('first open: full art, run flag kept outside the tab', !s.lean && !!s.run && !s.safe, JSON.stringify(s));
  await p.reload(); await p.waitForTimeout(2500); s = await st(p);
  H.check('a normal reload is not a crash', !s.lean && !s.safe, JSON.stringify(s));
  // a real tab crash (no pagehide runs), then a new tab = no session storage
  const crash = async q => { const c = await ctx.newCDPSession(q); c.send('Page.crash').catch(() => {}); await new Promise(r => setTimeout(r, 800)); await q.close().catch(() => {}); };
  await crash(p); p = await tab('index.html'); s = await st(p);
  H.check('new tab after a crash: light art, 3D off, crash logged', s.lean && !s.d3 && s.safe === s.build && s.log === 1, JSON.stringify(s));
  await p.close(); p = await tab('index.html'); s = await st(p);
  H.check('stays light for this version', s.lean, JSON.stringify(s));
  await p.evaluate(() => localStorage.setItem('hub_r453_safe', 'olderbuild'));
  await p.close({ runBeforeUnload: true }); p = await tab('index.html'); s = await st(p);
  H.check('a newer version tries full art again', !s.lean, JSON.stringify(s));
  await p.evaluate(() => localStorage.setItem('dayEndReport_v6', JSON.stringify({ secret: 'do not show', pad: 'x'.repeat(30000) })));
  const q = await tab('safe.html'); const rep = await q.textContent('#rep');
  H.check('safe page: names and sizes, never contents', /dayEndReport_v6/.test(rep) && !/do not show/.test(rep) && /crashes recorded: 1/.test(rep), rep);
  await q.click('#lean'); await q.waitForTimeout(3500); s = await st(q);
  H.check('button opens the app without 3D', s.lean && !s.d3 && /legacy\.local\/(index\.html)?$/.test(q.url()), q.url() + JSON.stringify(s));
  H.check('data untouched', await q.evaluate(() => !!localStorage.getItem('dayEndReport_v6')), '');
  H.check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); H.done();
})();
