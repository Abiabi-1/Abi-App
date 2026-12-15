// R268: counter hover card + meteor. Usage: node r268.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id: id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: {
  '08:00': { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')], whatsapp: [], tickets: [{ id: 'k1', deal: 'D', tid: 'T1', tt: 1 }], other: [] },
  '09:00': { tasks: [], calls: [], whatsapp: [e('w1', 'E')], tickets: [{ id: 'k2', deal: 'D', tid: 'T1', tt: 1 }], other: [e('o1', 'F')] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x && (x.stack || x.message || x)).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  const F = p.frames().find(f => f.url().indexOf('legacy.local') >= 0 && f !== p.mainFrame()) || p.frames()[1];
  let FR = null; for (const f of p.frames()) { if (await f.$('#countdownWrap')) FR = f; }
  const fe = (fn, a) => FR.evaluate(fn, a), wait = ms => p.waitForTimeout(ms);
  await fe(() => { window.scrollTo(0, 0); document.getElementById('countdownWrap').scrollIntoView({ block: 'center' }); }); await wait(800);
  const pill = await fe(() => { const r = document.querySelector('.rk-count').getBoundingClientRect(); const fr = window.frameElement.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, fx: fr.left, fy: fr.top, txt: document.querySelector('.rk-count').textContent }; });
  const px = pill.fx + pill.x, py = pill.fy + pill.y;
  const cardInfo = () => fe(() => { const c = document.getElementById('rk268'); return c && c.style.display !== 'none' && c.classList.contains('on') ? c.innerText.replace(/\s+/g, ' ') : null; });
  // hover on the moon (not the pill): nothing
  const wr = await fe(() => { const r = document.getElementById('countdownWrap').getBoundingClientRect(), fr = window.frameElement.getBoundingClientRect(); return { x: fr.left + r.left + r.width * 0.4, y: fr.top + r.top + r.height * 0.4 }; });
  await p.mouse.move(wr.x, wr.y); await wait(500); check('hovering the moon does not open the card', (await cardInfo()) === null);
  await p.mouse.move(px, py); await wait(450);
  const t = await cardInfo(); check('hovering the pill opens the card', !!t, t);
  check('card shows every row with the right counts (ticket over two hours counts once)', /Tasks 2/.test(t || '') && /Calls 1/.test(t || '') && /WhatsApp 1/.test(t || '') && /Tickets 1/.test(t || '') && /Other 1/.test(t || ''), t);
  check('total row = 6', /Entries 6/i.test(t || ''), t);
  await p.screenshot({ path: '/tmp/dry/r268_card.png', clip: { x: Math.max(0, px - 260), y: Math.max(0, py - 200), width: 520, height: 330 } }).catch(() => {});
  const box = await fe(() => { const c = document.getElementById('rk268').getBoundingClientRect(); return { l: c.left, r: c.right, t: c.top, b: c.bottom, w: innerWidth }; }); check('card is inside the window', box.l >= 0 && box.r <= box.w && box.t >= 0, JSON.stringify(box));
  await wait(400);
  await p.mouse.move(wr.x, wr.y); await wait(500);
  check('card closes when the pointer leaves', (await cardInfo()) === null);
  await wait(300);
  const m1 = await fe(() => ({ n: window.__r258.mets(), log: window.__r258.log.filter(x => x.meteor).length, gone: document.querySelector('.rk-count').classList.contains('rk268-gone') }));
  check('after a 0.5 s+ hover the pill becomes a meteor', m1.n === 1 && m1.log === 1 && m1.gone, JSON.stringify(m1));
  await wait(900); await p.screenshot({ path: '/tmp/dry/r268_mid.png' }).catch(() => {});
  await wait(1200);
  const m2 = await fe(() => ({ n: window.__r258.mets(), gone: document.querySelector('.rk-count').classList.contains('rk268-gone'), pulse: document.getElementById('countdownWrap').classList.contains('rk-pulse'), snd: window.__r258.snd.slice(-1)[0] }));
  check('meteor crashed: pill back, moon pulsed, thud played, meteor gone', m2.n === 0 && !m2.gone && m2.pulse && m2.snd && m2.snd.k === 'thud', JSON.stringify(m2));
  // quick brush: no meteor (cool-down is also 3 s)
  await wait(3200);
  await p.mouse.move(px, py); await wait(250); await p.mouse.move(wr.x, wr.y); await wait(600);
  check('a short brush (< 0.5 s) gives no meteor', (await fe(() => window.__r258.mets())) === 0);
  // switch off
  await fe(() => localStorage.setItem('hub_r126_cfg', JSON.stringify({ met: false })));
  await p.mouse.move(px, py); await wait(900); await p.mouse.move(wr.x, wr.y); await wait(500);
  check('with the switch off: card still shows, no meteor', (await fe(() => window.__r258.mets())) === 0);
  await fe(() => localStorage.removeItem('hub_r126_cfg'));
  // tap (touch) opens, tap again closes
  await wait(3200);
  const r3 = await fe(() => { const o = {}; const b = document.querySelector('.rk-count'); const mk = () => new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, cancelable: true }); b.dispatchEvent(mk()); o.open = window.__r268.isOpen(); return o; });
  await wait(300); check('a tap opens the card', r3.open && !!(await cardInfo()));
  await fe(() => document.querySelector('.rk-count').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, cancelable: true }))); await wait(300);
  check('a second tap closes it', (await cardInfo()) === null);
  await fe(() => window.__r268.open()); await wait(300); await fe(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }))); await wait(300);
  check('a tap elsewhere closes it', (await cardInfo()) === null);
  check('no page errors', errs.length === 0, errs.join('|'));
  await ctx.close(); await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
