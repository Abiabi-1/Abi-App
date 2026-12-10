// Round 189: a brand-new account (empty cloud space) starts with the owner's settings; an account that already has cloud data keeps its own.
// Usage: node r189.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
async function open(b, sb, pre) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); for (const k in a.pre) localStorage.setItem(k, a.pre[k]); }, arg: { pre } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(9000); return p;
}
(async () => {
  const b = await H.chromium.launch();
  // 1) brand-new account
  const sb1 = H.fakeSupabase(); const p1 = await open(b, sb1, {});
  const v = await p1.evaluate(() => ({ mark: localStorage.getItem('hub_r189_seeded'), pal: localStorage.getItem('hub_palette'), th: localStorage.getItem('dayEndReport_theme'), ord: localStorage.getItem('hub_order_v1'), qa: localStorage.getItem('hub_qa_cfg_v1'), goals: localStorage.getItem('hub_goals'), side: localStorage.getItem('hub_r167_side'), dash: localStorage.getItem('dash_v1'), priv: localStorage.getItem('hub_priv_v1') }));
  check('new account is marked seeded', v.mark === 'seeded', JSON.stringify(v));
  check('palette + theme', v.pal === 'red' && v.th === 'dark', JSON.stringify([v.pal, v.th]));
  check('section order, goals, side menu, dashboard, privacy', /"deals","lost","tickets","dashboard"/.test(v.ord) && /"won":50/.test(v.goals) && /"rail":1/.test(v.side) && /Churn/.test(v.dash) && /"block":true/.test(v.priv), JSON.stringify(v).slice(0, 300));
  check('Quick Add settings seeded', /"compact":true/.test(v.qa) && /"maxOut":2/.test(v.qa));
  const st = await p1.evaluate(() => ({ pal: document.documentElement.getAttribute('data-palette') || getComputedStyle(document.documentElement).getPropertyValue('--accent'), tabs: [...document.querySelectorAll('#navDrawer .nv-i')].length }));
  check('no page errors (new account)', !p1.__errs.length, p1.__errs.join(' | '));
  // 2) existing account: the cloud already holds a setting -> nothing is written
  const sb2 = H.fakeSupabase(); sb2.S.rows.set('dash_v1', { workspace_id: 'ws1', key: 'dash_v1', value: '{"v":1,"widgets":[],"hidden":[],"period":"month"}', version: 1, updated_at: '2026-12-01T00:00:00Z' });
  const p2 = await open(b, sb2, {});
  const w = await p2.evaluate(() => ({ mark: localStorage.getItem('hub_r189_seeded'), pal: localStorage.getItem('hub_palette'), goals: localStorage.getItem('hub_goals') }));
  check('account with cloud data is NOT seeded', w.mark === 'no' && !w.goals, JSON.stringify(w));
  // 3) new account that already chose its own value keeps it
  const sb3 = H.fakeSupabase(); const p3 = await open(b, sb3, { hub_goals: '{"won":7,"rev":1}' });
  const g = await p3.evaluate(() => localStorage.getItem('hub_goals'));
  check('own saved value wins', g === '{"won":7,"rev":1}', g);
  check('no page errors', !p2.__errs.length && !p3.__errs.length, p2.__errs.concat(p3.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
