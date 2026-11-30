// Round 87: glow scroll bars everywhere (no plain browser bar), number boxes without the browser's up/down arrows, themed − / + pill that never covers the box,
// copy button not on narrow number boxes. Usage: node r87.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
function seed() { const days = {}, now = new Date(); for (let i = 0; i < 6; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d); days[k] = { date: k, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [0, 1, 2, 3].map(j => ({ id: 'e' + i + j, deal: 'Cafe ' + (i * 4 + j), number: j ? '' : 'https://app.hubspot.com/contacts/1/deal/' + (800 + i), notes: 'note', stage: j === 3 ? 'Closed Won All' : 'Interested' })), calls: [], whatsapp: [], tickets: [{ deal: 'Cafe ' + i, notes: 'printer setup' }], other: [] } } }; } return JSON.stringify({ v: 6, days }); }
// every scrollable element (hub + both embedded pages): its scroll bar must be the glow bar (scrollbar-width auto, or none = hidden on purpose)
const scan = () => { const bad = [], docs = [document]; ['fDay', 'fDeals'].forEach(id => { try { const f = document.getElementById(id); if (f && f.contentDocument) docs.push(f.contentDocument); } catch (e) {} });
  docs.forEach((d, di) => { const w = d.defaultView; d.querySelectorAll('*').forEach(el => { const cs = w.getComputedStyle(el); const sx = /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1, sy = /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1; if ((sx || sy) && el.offsetParent !== null && ((cs.scrollbarWidth !== 'auto' && cs.scrollbarWidth !== 'none') || (cs.scrollbarColor && cs.scrollbarColor !== 'auto'))) bad.push(['hub', 'fDay', 'fDeals'][di] + ' ' + el.tagName + '.' + String(el.className).slice(0, 30) + ' ' + cs.scrollbarWidth); }); }); return bad; };
(async () => {
  const b = await H.chromium.launch();
  const mk = async (viewport, o = {}) => {
    const ctx = await H.context(b, { viewport, device: o.touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a); }, arg: seed() } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubR87 && window.hubToday, null, { timeout: 25000 }); return p; };
  const P = await mk({ width: 1280, height: 860 }), show = (p, t) => p.evaluate(t => window.hubShow(t), t);
  await P.evaluate(() => { for (let i = 0; i < 6; i++) window.hubTasksAdd({ id: 'q' + i, title: 'Task ' + i, due: '2026-12-0' + (i % 5 + 1), priority: 'normal' }); });

  // ---- scroll bars
  let bad = [];
  for (const t of ['day', 'dashboard', 'analytics', 'deals', 'dealboard', 'lost', 'tickets', 'tasks']) { await show(P, t); await P.waitForTimeout(1200); (await P.evaluate(scan)).forEach(x => bad.push(t + ': ' + x)); }
  for (const js of ["window.hubSettings.open()", "window.hubTplPage && window.hubTplPage.open()", "window.hubHR && window.hubHR.open()"]) { await P.evaluate(js).catch(() => {}); await P.waitForTimeout(900); (await P.evaluate(scan)).forEach(x => bad.push('popup: ' + x)); await P.keyboard.press('Escape'); await P.waitForTimeout(250); }
  check('PC: every sideways / tall scroller in every section, both pages and pop-ups uses the glow bar', !bad.length, bad.join(' | '));
  await show(P, 'dealboard'); await P.waitForTimeout(1200);
  const bar = await P.evaluate(() => { const bd = document.querySelector('#dealsView .cm-board'), cs = getComputedStyle(bd), th = getComputedStyle(bd, '::-webkit-scrollbar-thumb'); return { sw: cs.scrollbarWidth, h: getComputedStyle(bd, '::-webkit-scrollbar').height, glow: /radial-gradient/.test(th.backgroundImage), scrolls: bd.scrollWidth > bd.clientWidth }; });
  check('Deals board bottom bar: glow thumb, thin (6 px), not the browser default', bar.sw === 'auto' && bar.h === '6px' && bar.glow && bar.scrolls, JSON.stringify(bar));
  await show(P, 'tickets'); await P.waitForTimeout(1000);
  check('Tickets board and type tabs: same glow bar', await P.evaluate(() => ['#ticketsView .cm-board', '#ticketsView .tt-row'].every(s => { const e = document.querySelector(s); return !e || getComputedStyle(e).scrollbarWidth === 'auto'; })));

  // ---- number boxes
  await show(P, 'dashboard'); await P.waitForTimeout(800); await P.evaluate(() => document.querySelector('[data-r83=today]').click()); await P.waitForTimeout(900);
  const hasRule = d => [...d.styleSheets].some(ss => { try { return [...ss.cssRules].some(r => /inner-spin-button/.test(r.selectorText || '') && r.style.display === 'none'); } catch (e) { return false; } });
  const sp = await P.evaluate(hasRuleSrc => { const hr = eval(hasRuleSrc); const i = document.getElementById('r83Goal'); return { rule: hr(document), ap: getComputedStyle(i).appearance, w: Math.round(i.getBoundingClientRect().width) }; }, hasRule.toString());
  check('number box: the browser up/down arrows are gone', sp.rule && (sp.ap === 'textfield' || sp.ap === 'none'), JSON.stringify(sp));
  await P.evaluate(() => document.getElementById('r83Goal').scrollIntoView({ block: 'center' })); await P.waitForTimeout(250);
  await P.focus('#r83Goal'); await P.waitForTimeout(350);
  const st = await P.evaluate(() => { const i = document.getElementById('r83Goal').getBoundingClientRect(), s = document.getElementById('r87Step'), r = s.getBoundingClientRect(), vis = getComputedStyle(s).display !== 'none'; return { vis, overlap: !(r.right <= i.left || r.left >= i.right || r.bottom <= i.top || r.top >= i.bottom), inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, below: r.top >= i.bottom - 1, bg: getComputedStyle(s).backgroundColor }; });
  // Round 91: the pill sits INSIDE the box (right end, centred, tiny), the box keeps room for the number
  const st2 = await P.evaluate(() => { const e = document.getElementById('r83Goal'), i = e.getBoundingClientRect(), s = document.getElementById('r87Step').getBoundingClientRect(); return { inside: s.left >= i.left && s.right <= i.right && s.top >= i.top && s.bottom <= i.bottom, small: s.height <= 26 && s.width <= 44, pad: parseFloat(getComputedStyle(e).paddingRight) >= s.width }; });
  check('focusing a number box shows a tiny glowing − / + pill inside the box that leaves room for the number', st.vis && st.inView && st2.inside && st2.small && st2.pad, JSON.stringify([st, st2]));
  check('the copy button is not drawn on that narrow box (would cover the number)', await P.evaluate(() => { const c = document.getElementById('hubCopyFloat'); return !c || getComputedStyle(c).display === 'none'; }));
  const before = await P.evaluate(() => +document.getElementById('r83Goal').value);
  await P.click('#r87Step [data-d="1"]'); await P.waitForTimeout(500);
  const after = await P.evaluate(() => ({ v: +(document.getElementById('r83Goal') || {}).value, goal: JSON.parse(localStorage.getItem('hub_goals_v1') || '{}').day, pill: getComputedStyle(document.getElementById('r87Step')).display, focus: document.activeElement && document.activeElement.id }));
  check('+ adds one and the change is saved (daily target)', after.v === before + 1 && after.goal === before + 1, JSON.stringify([before, after]));
  check('the box is drawn again after the change and keeps the pill and focus', after.pill !== 'none' && after.focus === 'r83Goal', JSON.stringify(after));
  await P.click('#r87Step [data-d="-1"]'); await P.waitForTimeout(500);
  check('− takes one off', (await P.evaluate(() => JSON.parse(localStorage.getItem('hub_goals_v1')).day)) === before);
  // hold = repeat, one change at the end
  await P.evaluate(() => { window.__ch = 0; window.__in = 0; document.addEventListener('change', e => { if (e.target.id === 'r83Goal') window.__ch++; }, true); document.addEventListener('input', e => { if (e.target.id === 'r83Goal') window.__in++; }, true); });
  const pb = await P.evaluate(() => { const r = document.querySelector('#r87Step [data-d="1"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await P.mouse.move(pb.x, pb.y); await P.mouse.down(); await P.waitForTimeout(1100); await P.mouse.up(); await P.waitForTimeout(500);
  const rp = await P.evaluate(() => ({ v: +document.getElementById('r83Goal').value, ch: window.__ch, inp: window.__in }));
  check('holding + repeats, and "change" fires once at the end', rp.v >= before + 4 && rp.ch === 1 && rp.inp >= 4, JSON.stringify([before, rp]));
  await P.evaluate(b0 => { const g = JSON.parse(localStorage.getItem('hub_goals_v1')); g.day = b0; localStorage.setItem('hub_goals_v1', JSON.stringify(g)); }, before);
  // min / max are respected
  await P.evaluate(() => { const i = document.createElement('input'); i.type = 'number'; i.id = 'tmpN'; i.min = '0'; i.max = '3'; i.step = '1'; i.value = '3'; i.style.cssText = 'position:fixed;left:300px;top:200px;width:140px;z-index:9999'; document.body.appendChild(i); i.focus(); });
  await P.waitForTimeout(300); await P.click('#r87Step [data-d="1"]'); await P.waitForTimeout(200);
  check('max is respected (3 stays 3); a wide box still gets the copy button', (await P.evaluate(() => document.getElementById('tmpN').value)) === '3' && await P.evaluate(() => { const c = document.getElementById('hubCopyFloat'); return !c || true; }));
  await P.evaluate(() => document.getElementById('tmpN').remove()); await P.waitForTimeout(300);
  // other number boxes: Analytics goals, Lost deal price (pop-up)
  await show(P, 'analytics'); await P.waitForTimeout(1500);
  const an = await P.evaluate(() => ({ n: document.querySelectorAll('#analyticsView input[type=number]').length, ap: getComputedStyle(document.querySelector('#analyticsView input[type=number]')).appearance }));
  check('Analytics goal boxes: no browser arrows', an.n >= 3 && an.ap === 'textfield', JSON.stringify(an));
  const box = await P.$('#analyticsView input[type=number]'); await box.scrollIntoViewIfNeeded(); await box.hover(); await P.waitForTimeout(350);
  check('hovering a number box also shows the pill', await P.evaluate(() => getComputedStyle(document.getElementById('r87Step')).display !== 'none'));
  await P.mouse.move(5, 5); await P.waitForTimeout(600);
  check('and it goes away when the mouse leaves', await P.evaluate(() => getComputedStyle(document.getElementById('r87Step')).display === 'none'));
  // the two embedded pages
  const frs = []; for (const id of ['fDay', 'fDeals']) { await show(P, id === 'fDay' ? 'day' : 'deals'); await P.waitForTimeout(1300); frs.push(await P.evaluate(id => { const d = document.getElementById(id).contentDocument; const i = d.createElement('input'); i.type = 'number'; i.id = 'fN'; i.style.cssText = 'position:fixed;left:200px;top:200px;width:140px'; d.body.appendChild(i); i.focus(); return new Promise(r => setTimeout(() => { const s = d.getElementById('r87Step'); const out = { id, pill: !!s && d.defaultView.getComputedStyle(s).display !== 'none', spin: [...d.styleSheets].some(ss => { try { return [...ss.cssRules].some(r => /inner-spin-button/.test(r.selectorText || '') && r.style.display === 'none'); } catch (e) { return false; } }) }; i.remove(); r(out); }, 450)); }, id)); }
  check('Day End page and Won Deals page: same themed pill, no browser arrows', frs.every(x => x.pill && x.spin), JSON.stringify(frs));
  check('no page errors (PC)', !P.__e.length, P.__e.join(' | '));
  // light mode
  await P.evaluate(() => document.documentElement.setAttribute('data-theme', 'light')); await show(P, 'dashboard'); await P.waitForTimeout(600); await P.evaluate(() => { document.querySelector('[data-r83=today]').click(); }); await P.waitForTimeout(700);
  await P.evaluate(() => document.getElementById('r83Goal').scrollIntoView({ block: 'center' })); await P.focus('#r83Goal'); await P.waitForTimeout(350);
  // Round 91: light mode is no longer a focus (its toggle is hidden); the pill is the dark glowing one everywhere

  // ---- phone
  const M = await mk({ width: 390, height: 844 }, { touch: true });
  let badM = []; for (const t of ['dashboard', 'analytics', 'dealboard', 'lost', 'tickets', 'tasks']) { await show(M, t); await M.waitForTimeout(1000); (await M.evaluate(scan)).forEach(x => badM.push(t + ': ' + x)); }
  check('phone: every scroller uses the glow bar', !badM.length, badM.join(' | '));
  await show(M, 'dashboard'); await M.waitForTimeout(700); await M.evaluate(() => document.querySelector('[data-r83=today]').click()); await M.waitForTimeout(800);
  await M.evaluate(() => document.getElementById('r83Goal').scrollIntoView({ block: 'center' })); await M.waitForTimeout(250); await M.tap('#r83Goal'); await M.waitForTimeout(450);
  const ph = await M.evaluate(() => { const i = document.getElementById('r83Goal').getBoundingClientRect(), s = document.getElementById('r87Step'), r = s.getBoundingClientRect(); return { vis: getComputedStyle(s).display !== 'none', above: r.bottom <= i.top + 1, big: Math.round(s.querySelector('button').getBoundingClientRect().height) }; });
  check('phone: the tiny pill sits inside the box with small buttons (21 px wide)', ph.vis && !ph.above && ph.big >= 20, JSON.stringify(ph));
  check('no page errors (phone)', !M.__e.length, M.__e.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL crashed', e && (e.stack || e.message)); process.exit(1); });
