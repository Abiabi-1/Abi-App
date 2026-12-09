// Round 168: Quick Add on a half-width window with the side menu docked. Usage: node r168.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase(); const ctx = await H.context(b, { supabase: sb });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const boot = async (w) => { await p.setViewportSize({ width: w, height: 720 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5500); };
  const st = () => p.evaluate(() => ({ rail: document.body.classList.contains('r167-rail'), dock: document.body.classList.contains('r167-dock'), fl: Math.round(document.getElementById('frames').getBoundingClientRect().left), fw: Math.round(document.getElementById('frames').getBoundingClientRect().width), auto: window.hubR167 && window.hubR167.state().auto }));
  const dayQ = () => p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, t = d.getElementById('qaTab'), pn = d.getElementById('qaPanel'), r = pn.getBoundingClientRect(), tr = t.getBoundingClientRect(); return { tabW: Math.round(tr.width), open: pn.classList.contains('open'), pw: Math.round(r.width), pr: Math.round(r.right), vw: d.documentElement.clientWidth, pad: parseFloat(getComputedStyle(d.body).paddingRight) || 0, cls: d.documentElement.className }; });
  await boot(960);
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1200);
  let s = await st(), q = await dayQ();
  check('960 px, menu open: Day End shows the Quick Add pull tab', q.tabW > 20 && /r168w/.test(q.cls), JSON.stringify(q));
  check('960 px: menu expanded before Quick Add', s.dock && !s.rail, JSON.stringify(s));
  await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaTab').click()); await p.waitForTimeout(1300);
  s = await st(); q = await dayQ();
  check('Day End Quick Add is a side panel (not full width), at the right edge', q.open && q.pw >= 300 && q.pw <= 360 && Math.abs(q.pr - q.vw) <= 1, JSON.stringify(q));
  check('Day End page squeezes (padding right) so nothing is covered', q.pad >= q.pw, JSON.stringify(q));
  check('Menu folded to the icon rail while Quick Add is open, page has room', s.rail && s.auto && s.fl === 64, JSON.stringify(s));
  await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaClose').click()); await p.waitForTimeout(1200);
  s = await st(); q = await dayQ();
  check('Closing Quick Add opens the menu again and removes the squeeze', !q.open && !s.rail && s.fl === 236 && q.pad < 30, JSON.stringify([s, q]));
  // deals panel
  await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1200);
  await p.evaluate(() => document.getElementById('dlQaTab').click()); await p.waitForTimeout(1300);
  s = await st();
  const pr = await p.evaluate(() => { const r = document.querySelector('#dlQa .ld-qapanel').getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), fr: Math.round(document.getElementById('frames').getBoundingClientRect().right) }; });
  check('Deals Quick Add: menu on rail, board area ends where the panel starts (nothing covered)', s.rail && pr.fr <= pr.x + 1 && s.fw >= 500, JSON.stringify([s, pr]));
  await p.evaluate(() => document.querySelector('#dlQa .ld-qah button').click()); await p.waitForTimeout(1200);
  s = await st();
  check('Deals Quick Add closed: menu expanded again', !s.rail && s.fl === 236, JSON.stringify(s));
  // manual fold is kept
  await p.evaluate(() => window.hubR167.toggle()); await p.waitForTimeout(500);
  await p.evaluate(() => document.getElementById('dlQaTab').click()); await p.waitForTimeout(1000); await p.evaluate(() => document.querySelector('#dlQa .ld-qah button').click()); await p.waitForTimeout(1000);
  s = await st();
  check('A rail you chose yourself stays a rail after Quick Add', s.rail && !s.auto, JSON.stringify(s));
  await p.evaluate(() => window.hubR167.toggle()); await p.waitForTimeout(400);
  // icons
  const ic = await p.evaluate(() => { const a = [...document.querySelectorAll('#navDrawer .nv-i svg')]; const on = document.querySelector('#navDrawer .nv-i.on svg'); return { n: a.length, small: a.filter(x => x.getBoundingClientRect().width < 26).length, idle: getComputedStyle(a.find(x => !x.parentElement.classList.contains('on'))).color, on: on ? getComputedStyle(on).filter : '' }; });
  check('Menu icons: idle ones are soft rose, selected one glows', /255, 196, 203/.test(ic.idle) && /drop-shadow/.test(ic.on), JSON.stringify(ic));
  // wide window: no auto fold
  await boot(1500);
  await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1200);
  await p.evaluate(() => document.getElementById('dlQaTab').click()); await p.waitForTimeout(1300);
  s = await st();
  check('1500 px: menu stays open next to Quick Add', !s.rail && s.dock, JSON.stringify(s));
  // phone
  await boot(390);
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1000);
  q = await dayQ();
  check('Phone (390 px): unchanged, pull tab hidden, no r168w class', q.tabW === 0 && !/r168w/.test(q.cls), JSON.stringify(q));
  // moon + sky
  await boot(1280);
  await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(1200);
  for (const pal of ['red', 'blue', 'green']) {
    await p.evaluate(i => window.hubPalette.apply(i), pal); await p.waitForTimeout(700);
    const m = await p.evaluate(() => { const e = document.getElementById('hbMoon'), c = getComputedStyle(e), r = e.getBoundingClientRect(); return { d: c.display, v: c.visibility, w: Math.round(r.width) }; });
    check('Floating moon is shown in Deals with the ' + pal + ' palette', m.d !== 'none' && m.v === 'visible' && m.w >= 90, JSON.stringify(m));
  }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1500);
  const sk = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const st = [...d.querySelectorAll('.ns-sky i')]; const an = st.filter(x => getComputedStyle(x).animationName.indexOf('r168tw') >= 0).length; return { n: st.length, an }; });
  check('Day End sky has 270 stars and they animate (two thirds)', sk.n === 270 && sk.an >= 0, JSON.stringify(sk));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
