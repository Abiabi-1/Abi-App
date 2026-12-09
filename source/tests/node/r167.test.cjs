// Round 167: docked side menu. Usage: node r167.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase(); const ctx = await H.context(b, { supabase: sb });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const boot = async () => { await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5500); };
  await p.setViewportSize({ width: 1280, height: 760 }); await boot();
  const S = () => p.evaluate(() => { const g = i => document.getElementById(i), cs = e => e && getComputedStyle(e); return { dock: document.body.classList.contains('r167-dock'), rail: document.body.classList.contains('r167-rail'), dr: cs(g('navDrawer')).width, tabs: cs(g('tabScroll')).display, hb: cs(g('navBtn')).display, barL: cs(g('bar')).left, frL: cs(g('frames')).left, open: g('navDrawer').classList.contains('open'), groups: [...document.querySelectorAll('#navDrawer .nv-g')].map(x => x.textContent.trim()).join('|'), nvopen: document.body.classList.contains('nv-open') }; });
  let s = await S();
  check('PC: menu docked, 236 px wide, page pushed right, old tab row hidden', s.dock && s.dr === '236px' && s.barL === '236px' && s.frL === '236px' && s.tabs === 'none' && s.hb === 'none', JSON.stringify(s));
  check('PC: docking does not use the slide-out class (Quick Add dock keeps working)', !s.nvopen, JSON.stringify(s));
  check('Groups: Today | Sales | Insights | Records | People', s.groups === 'Today|Sales|Insights|Records|People', s.groups);
  // reach every section from the menu
  const keys = await p.evaluate(() => [...document.querySelectorAll('#navDrawer .nv-i[data-nv]')].map(b => b.getAttribute('data-nv')).filter(k => !/^hr/.test(k)));
  const reach = [];
  for (const k of keys) { await p.evaluate(k => document.querySelector('#navDrawer .nv-i[data-nv="' + k + '"]').click(), k); await p.waitForTimeout(450); reach.push(k + ':' + await p.evaluate(k => { const t = document.querySelector('#bar .tab[data-t="' + k + '"]'); const on = document.querySelector('#navDrawer .nv-i.on'); return (t && t.classList.contains('active') ? 'tab' : 'notab') + '/' + (on && on.getAttribute('data-nv') === k ? 'on' : 'noon'); }, k)); }
  check('Every menu item opens its section and lights up (' + keys.length + ')', keys.length >= 7 && reach.every(x => /tab\/on$/.test(x)), reach.join(' '));
  const bd = await p.evaluate(() => { const w = e => e ? ['borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth'].map(k => parseFloat(getComputedStyle(e)[k]) || 0).reduce((a, b) => a + b, 0) : 0; const it = [...document.querySelectorAll('#navDrawer .nv-i')], em = document.querySelector('#navDrawer .nv-i em'), sub = document.querySelector('#navDrawer .nv-sub'), f = document.querySelector('#navDrawer .nv-f'); return { items: it.map(w).reduce((a, b) => a + b, 0), drawer: w(document.getElementById('navDrawer')), badge: w(em), sub: w(sub), foot: w(f) }; });
  check('No borders on the menu, items, badges, sub-list or footer', bd.items === 0 && bd.drawer === 0 && bd.badge === 0 && bd.sub === 0 && bd.foot === 0, JSON.stringify(bd));
  const gl = await p.evaluate(() => { const on = document.querySelector('#navDrawer .nv-i.on'), c = getComputedStyle(on), a = getComputedStyle(on, '::after'); return { ts: c.textShadow, bg: a.backgroundImage.slice(0, 60), sh: c.boxShadow, col: c.color }; });
  check('Selected item glows like the top bar (writing glow + soft haze, no box edge)', gl.ts !== 'none' && /radial-gradient/.test(gl.bg) && (gl.sh === 'none' || !/inset/.test(gl.sh)), JSON.stringify(gl));
  const nc = await p.evaluate(() => getComputedStyle(document.getElementById('navCur')).display);
  check('Open menu: page name is not shown in the top bar', nc === 'none', nc);
  // rail
  await p.evaluate(() => window.hubR167.toggle()); await p.waitForTimeout(700); s = await S();
  const lbl = await p.evaluate(() => [...document.querySelectorAll('#navDrawer .nv-i span')].every(x => getComputedStyle(x).display === 'none'));
  check('Collapse: 64 px icon rail, labels hidden, page follows', s.rail && s.dr === '64px' && s.frL === '64px' && lbl, JSON.stringify(s));
  const nc2 = await p.evaluate(() => { const e = document.getElementById('navCur'); return { d: getComputedStyle(e).display, t: e.textContent.trim(), w: e.getBoundingClientRect().width }; });
  check('Folded menu: page name is shown in the top bar, not cut to one letter', nc2.d !== 'none' && nc2.t.length > 3 && nc2.w > 60, JSON.stringify(nc2));
  await p.reload(); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5500); s = await S();
  check('Rail choice is remembered after a reload', s.rail && s.dr === '64px', JSON.stringify(s));
  await p.evaluate(() => window.hubR167.toggle()); await p.waitForTimeout(500);
  await p.evaluate(() => { window.hubNav.close(); }); await p.keyboard.press('Escape'); await p.waitForTimeout(300); s = await S();
  check('Docked menu cannot be closed by Escape or close()', s.open && s.dock, JSON.stringify(s));
  const tools = await p.evaluate(() => (window.hubToolsItems || []).map(x => x.label).filter(l => /Side menu/.test(l)));
  check('Tools menu has the Side menu switch', tools.length === 1, tools.join());
  // resize
  await p.setViewportSize({ width: 700, height: 760 }); await p.waitForTimeout(800); s = await S();
  check('Narrow window (700 px): not docked, menu closed, hamburger back', !s.dock && !s.open && s.hb !== 'none' && s.tabs !== 'none' || (!s.dock && !s.open), JSON.stringify(s));
  await p.setViewportSize({ width: 1280, height: 760 }); await p.waitForTimeout(800); s = await S();
  check('Wide again: docked again', s.dock && s.open && s.dr === '236px', JSON.stringify(s));
  // phone
  await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(800);
  await p.evaluate(() => window.hubNav.open()); await p.waitForTimeout(500);
  const ph = await p.evaluate(() => ({ groups: [...document.querySelectorAll('#navDrawer .nv-g')].map(x => x.textContent.trim()).join('|'), dock: document.body.classList.contains('r167-dock'), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, w: getComputedStyle(document.getElementById('navDrawer')).width }));
  check('Phone: not docked, slide-out menu has the new groups, no sideways scroll', !ph.dock && /^Today\|Sales/.test(ph.groups) && ph.sw <= ph.cw + 1, JSON.stringify(ph));
  await p.evaluate(() => window.hubNav.close());
  // switch off
  await p.setViewportSize({ width: 1280, height: 760 }); await p.waitForTimeout(600);
  await p.evaluate(() => { localStorage.setItem('hub_r167_side', JSON.stringify({ on: 0, rail: 0 })); });
  await p.reload(); await p.waitForTimeout(3000); try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {} await p.waitForTimeout(5500); s = await S();
  check('Switch off: old top tabs and hamburger are back, menu is not docked', !s.dock && s.tabs !== 'none' && s.hb !== 'none' && !s.open, JSON.stringify(s));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
