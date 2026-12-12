// R219: with the default Compact suggestions, names shared through the pool show in the Matches row while typing. Dummy names only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LK = 'https://app.hubspot.com/contacts/1/record/0-3/';
const mk = tasks => JSON.stringify({ v: 6, days: { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks } } } } });
async function device(b, sb, tasks) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days: mk(tasks) } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); return { ctx, p };
}
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, [{ id: 'a1', deal: 'Shared Cafe', number: LK + '111111111', notes: 'n', stage: 'Demo Completed' }]);
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(2000);
  const B = await device(b, sb, []);
  await B.p.evaluate(() => window.hubPool.sync(true)); await B.p.waitForTimeout(1500);
  const mode = await B.p.evaluate(() => window.hubQaCfg.get().sugg);
  check('Quick Add settings are permanent: Compact, Recent off', mode === 'chips' && !(await B.p.evaluate(() => hubQaCfg.get().rows.recent)), mode);
  const f = B.p.frames().find(x => x !== B.p.mainFrame() && x.name() === 'fDay') || B.p.frames()[1];
  await f.evaluate(() => { const i = document.querySelector('#qaForm [data-f="deal"]'); i.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); });
  await B.p.waitForTimeout(1500);
  const o = await f.evaluate(() => { const i = document.querySelector('#qaForm [data-f="deal"]'); return { list: i.getAttribute('list'), dl: i.getAttribute('data-dl') }; });
  check('no browser list on the deal box (only the app list)', !o.list && !o.dl, JSON.stringify(o));
  const vis = () => f.evaluate(() => { const s = document.getElementById('r128Sug'); return !!s && getComputedStyle(s).display !== 'none' ? s.textContent : ''; });
  await B.p.evaluate(() => { try { window.hubOpenDayQA(); } catch (e) {} }); await B.p.waitForTimeout(1200);
  await f.evaluate(() => { const i = document.querySelector('#qaForm [data-f="deal"]'); i.focus(); }); await B.p.waitForTimeout(400);
  check('nothing opens on an empty box', (await vis()) === '');
  await B.p.keyboard.type('sh', { delay: 80 }); await B.p.waitForTimeout(700);
  check('after two letters the app list shows the shared name with its stage', /Shared Cafe/.test(await vis()) && /Demo Completed/.test(await vis()), await vis());
  const css = await f.evaluate(() => { const s = document.getElementById('r128Sug'), c = getComputedStyle(s); return { bg: c.backgroundColor, sh: c.boxShadow, br: c.borderRadius }; });
  check('list = Deal stage selector design in pure black', css.bg === 'rgb(0, 0, 0)' && /0px 0px 28px/.test(css.sh) && css.br === '14px', JSON.stringify(css));
  await B.p.evaluate(() => hubQaCfg.set({ sugg: 'chips', rows: { recent: true } })); await B.p.waitForTimeout(800);
  check('a saved change is ignored (permanent)', (await B.p.evaluate(() => hubQaCfg.get().sugg)) === 'chips');
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
