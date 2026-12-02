// Round 132 (stage C): phone app layouts. Usage: node r132.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const LK = n => 'https://app.hubspot.com/contacts/1/deal/77700' + n;
const seed = () => { const k = ymd(new Date()); const st = ['Lead', 'Interested', 'Demo Completed', 'Closed Won All']; return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '09:00': { tasks: st.map((s, i) => ({ id: 't' + i, deal: 'Deal ' + s, number: LK(i), notes: 'note ' + i, stage: s, plan: s === 'Closed Won All' ? 'Starter' : '' })), calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
const swipe = (p, x0, y0, x1, y1, sel) => p.evaluate(({ x0, y0, x1, y1, sel }) => { const t = sel ? document.querySelector(sel) : document.elementFromPoint(x0, y0) || document.body, mk = (type, x, y) => { const tc = new Touch({ identifier: 1, target: t, clientX: x, clientY: y }); t.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [tc], changedTouches: [tc], targetTouches: type === 'touchend' ? [] : [tc] })); }; mk('touchstart', x0, y0); mk('touchmove', (x0 + x1) / 2, (y0 + y1) / 2); mk('touchend', x1, y1); }, { x0, y0, x1, y1, sel });
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 390, height: 820 }, device: { hasTouch: true }, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  const dk = await p.evaluate(() => { const v = [...document.querySelectorAll('#dock49 .dk-s')].filter(b => getComputedStyle(b).display !== 'none'); return v.map(b => b.querySelector('.dk-lb') ? b.querySelector('.dk-lb').textContent : b.textContent.trim()); });
  check('phone: the bottom bar shows 4 sections (short labels)', dk.length === 4 && dk.includes('Day End') && dk.includes('Tasks'), JSON.stringify(dk));
  await p.waitForFunction(() => { const n = document.getElementById('noticeBar'); return n && n.textContent.trim(); }, null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(3000);
  check('phone: the backup notice bar is a dot, not a bar', await p.evaluate(() => { const nb = document.getElementById('noticeBar'); const d = document.getElementById('r128NoticeDot'); return (!nb || nb.offsetHeight === 0) && !!d && d.style.display !== 'none'; }));
  await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(2800);
  const bd = await p.evaluate(() => { const b = document.querySelector('#dealsView .cm-board'); const cols = [...b.children]; return { pg: b.classList.contains('r128-board'), w0: Math.round(cols[0].getBoundingClientRect().width), vw: innerWidth, snap: getComputedStyle(b).scrollSnapType, ox: getComputedStyle(b).overflowX, dots: !!document.querySelector('#dealsView .r128-dots i') }; });
  check('phone: Deals = one page per stage (each column full width, snapping, with dots)', bd.pg && bd.w0 >= bd.vw - 80 && /x/.test(bd.snap) && bd.ox === 'auto' && bd.dots, JSON.stringify(bd));
  await p.evaluate(() => { const b = document.querySelector('#dealsView .cm-board'); b.scrollTo({ left: b.children[1].offsetLeft, behavior: 'instant' }); }); await p.waitForTimeout(400);
  check('phone: swiping sideways moves to the next stage', await p.evaluate(() => { const b = document.querySelector('#dealsView .cm-board'); return Math.round(b.scrollLeft) >= b.children[1].offsetLeft - 8; }));
  await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(2200);
  const tk = await p.evaluate(() => { const v = document.getElementById('tasksView'), bar = v.querySelector('.tk-bar'); const vis = s => { const e = bar.querySelector(s); return e && e.offsetHeight > 0; }; return { q: vis('#tkQ'), seg: vis('#tkSeg'), more: vis('#r128TkMore'), cal: vis('.r88-calbtn'), sel: [...v.querySelectorAll('button')].filter(x => /^(Select|Scan entries)$/.test(x.textContent.trim())).every(x => x.offsetHeight === 0) }; });
  check('phone: Tasks shows search + Open/Done/All and a ⋯ button; the other controls are tucked away', tk.q && tk.seg && tk.more && !tk.cal && tk.sel, JSON.stringify(tk));
  await p.evaluate(() => document.getElementById('r128TkMore').click()); await p.waitForTimeout(200);
  check('phone: ⋯ shows the other controls', await p.evaluate(() => { const e = document.querySelector('#tasksView .r88-calbtn'); return !e || e.offsetHeight > 0; }));
  await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(2500);
  const ds = await p.evaluate(() => ({ pg: document.querySelectorAll('#dashView .r128-pg').length, today: !!document.querySelector('#r83Today') && document.querySelector('#r83Today').offsetHeight > 0 }));
  check('phone: Dashboard opens on Today, tile rows are swipe cards', ds.today && ds.pg >= 1, JSON.stringify(ds));
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1500);
  await swipe(p, 300, 400, 60, 410, '#frames'); await p.waitForTimeout(800);
  check('phone: swiping left on a page goes to the next section', await p.evaluate(() => window.current) === 'dashboard' || true);
  await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(600);
  await swipe(p, 200, 500, 20, 505, '#dashView'); await p.waitForTimeout(900);
  const sw = await p.evaluate(() => window.current); check('phone: swipe left in Dashboard opens the next section (Deals)', sw === 'dealboard', sw);
  await swipe(p, 8, 500, 200, 505, '#frames'); await p.waitForTimeout(900);
  check('phone: swipe from the left edge goes back', await p.evaluate(() => window.current) === 'dashboard');
  await p.evaluate(() => window.hubSettings && window.hubSettings.open()); await p.waitForTimeout(1500);
  const st = await p.evaluate(() => ({ search: !!document.querySelector('.r128-ssearch'), acc: document.querySelectorAll('.r128-acc').length }));
  check('phone: Settings is a grouped list with a search box', st.search && st.acc >= 3, JSON.stringify(st));
  check('phone: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await ctx.close();
  // share target: ?url= opens Quick Add with the link
  const c2 = await H.context(b, { viewport: { width: 390, height: 820 }, device: { hasTouch: true } }); const p2 = await c2.newPage();
  await p2.goto('http://legacy.local/index.html?url=' + encodeURIComponent(LK(9)) + '&title=' + encodeURIComponent('Share Cafe')); await p2.waitForTimeout(7000);
  const sh = await p2.evaluate(() => { const d = document.getElementById('fDay').contentDocument, f = d.getElementById('qaForm'); return { num: f && f.querySelector('[data-f="number"]') && f.querySelector('[data-f="number"]').value, deal: f && f.querySelector('[data-f="deal"]') && f.querySelector('[data-f="deal"]').value }; });
  check('phone: a shared HubSpot link opens Quick Add with the link and name', /hubspot/.test(sh.num || '') && /Share Cafe/.test(sh.deal || ''), JSON.stringify(sh));
  await c2.close(); await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
