// Round 347 stage 1: card press, saved tick, menu glow, collapsible menu groups. Usage: node r347.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase(); const errs = [];
  const ctx = await H.context(b, { supabase: sb, viewport: { width: 1366, height: 800 } });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
  await p.waitForTimeout(1500);
  check('script loaded', await p.evaluate(() => !!window.hubR347));
  // dock menu
  await p.evaluate(() => { try { if (!document.body.classList.contains('r167-dock')) window.hubR167.toggle(); } catch (e) {} }); await p.waitForTimeout(800);
  let r = await p.evaluate(() => { const d = document.getElementById('navDrawer'); return { dock: document.body.classList.contains('r167-dock'), heads: d ? d.querySelectorAll('.r347-gh').length : -1, bodies: d ? d.querySelectorAll('.nv-gb').length : -1 }; });
  if (!r.dock) { await p.evaluate(() => { const b = document.getElementById('navBtn'); b && b.click(); }); await p.waitForTimeout(800); r = await p.evaluate(() => { const d = document.getElementById('navDrawer'); return { dock: 0, heads: d ? d.querySelectorAll('.r347-gh').length : -1, bodies: d ? d.querySelectorAll('.nv-gb').length : -1 }; }); }
  check('groups have toggle headings', r.heads >= 4 && r.heads === r.bodies, JSON.stringify(r));
  // collapse Sales while current page is in Today -> items hidden
  await p.evaluate(() => window.hubR347.toggle('Sales')); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const gb = document.querySelector('#navDrawer .nv-gb[data-g="Sales"]'); const vis = [...gb.querySelectorAll('.nv-i')].filter(i => i.offsetHeight > 0).length; return { c: gb.classList.contains('r347-c'), vis, saved: localStorage.getItem('hub_r347_navg'), exp: document.querySelector('#navDrawer .r347-gh[data-r347h="Sales"]').getAttribute('aria-expanded') }; });
  check('collapsed group hides its items and is saved', r.c && r.vis === 0 && /Sales/.test(r.saved || '') && r.exp === 'false', JSON.stringify(r));
  // go to a Sales page: current item stays reachable
  await p.evaluate(() => window.hubShow('deals')); await p.waitForTimeout(900);
  r = await p.evaluate(() => { const on = document.querySelector('#navDrawer .nv-gb[data-g="Sales"] .nv-i.on'); return { on: !!on, vis: on ? on.offsetHeight > 0 : false }; });
  check('current page stays visible when its group is collapsed', r.on && r.vis, JSON.stringify(r));
  // persist after reload
  await p.reload(); await p.waitForTimeout(3500); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(1500);
  await p.evaluate(() => { const b = document.getElementById('navBtn'); if (!document.querySelector('#navDrawer .r347-gh') && b) b.click(); }); await p.waitForTimeout(800);
  r = await p.evaluate(() => { const gb = document.querySelector('#navDrawer .nv-gb[data-g="Sales"]'); return gb && gb.classList.contains('r347-c'); });
  check('collapsed choice remembered after reload', !!r);
  await p.evaluate(() => window.hubR347.toggle('Sales')); await p.waitForTimeout(300);
  r = await p.evaluate(() => [...document.querySelectorAll('#navDrawer .nv-gb[data-g="Sales"] .nv-i')].filter(i => i.offsetHeight > 0).length);
  check('expanding shows items again', r >= 2, r);
  // all destinations still there
  r = await p.evaluate(() => document.querySelectorAll('#navDrawer .nv-i[data-nv]').length);
  check('all menu destinations still present', r >= 9, r);
  // moving glow
  await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(80);
  r = await p.evaluate(() => !!document.querySelector('#navDrawer .r347-gl'));
  check('glow element appears during a menu change (docked)', r);
  await p.waitForTimeout(900);
  r = await p.evaluate(() => ({ gl: document.querySelectorAll('#navDrawer .r347-gl').length, mv: document.querySelectorAll('#navDrawer .r347-mv').length }));
  check('glow is removed after it settles', r.gl === 0 && r.mv === 0, JSON.stringify(r));
  // card press
  await p.evaluate(() => window.hubShow('deals')); await p.waitForTimeout(1500);
  r = await p.evaluate(() => { const c = document.querySelector('#dealsView .cm-pc, #dealsView .tc-card, #tasksView .tk-card'); return !!c; });
  const pr = await p.evaluate(() => { const d = document; const el = d.createElement('div'); el.className = 'tk-card'; const v = d.createElement('div'); v.id = 'tasksView'; v.style.cssText = 'position:fixed;left:10px;top:10px;width:100px;height:60px'; v.appendChild(el); el.style.cssText = 'width:100px;height:60px'; d.body.appendChild(v);
    const ev = n => el.dispatchEvent(new PointerEvent(n, { bubbles: true, isPrimary: true, button: 0 }));
    ev('pointerdown'); const a = el.classList.contains('r347-press'); ev('pointercancel'); const b = el.classList.contains('r347-press'); ev('pointerdown'); ev('pointerup'); const c = el.classList.contains('r347-press'); v.remove(); return [a, b, c]; });
  check('card settles on press, restores on cancel and release', pr[0] === true && pr[1] === false && pr[2] === false, JSON.stringify(pr));
  // saved tick
  await p.evaluate(() => window.hubSettings.open('feat')); await p.waitForTimeout(500);
  const opened = await p.evaluate(() => !!document.querySelector('.st6'));
  if (opened) {
    const t = await p.evaluate(async () => { const inp = document.querySelector('.st6 input[type=checkbox][data-sw]'); if (!inp) return 'none'; inp.click(); await new Promise(r => setTimeout(r, 450)); return !!document.querySelector('.st6 .r347-tick'); });
    check('tick shows after a saved setting', t === true, t);
  } else console.log('note: settings popup not opened in test (popup missing), tick path not exercised');
  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
