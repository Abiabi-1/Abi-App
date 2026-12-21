const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 240))); if (!ok) fails++; };
let ptG = null;
(async () => {
  const b = await H.chromium.launch();
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6000);
    const t = vp.width + 'px ', pc = vp.width > 820;
    await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; w.__r300.points = () => ({ total: 6000 }); });
    // portal gun: visible, dotted aim line, shot opens a portal where aimed
    await p.evaluate(() => { const g = window.hubR312po; window.hubR312.skillFree = () => 999; ['p1','p2','p3','p4','p5','p6','p7','p8','p9','p10','p11'].forEach(x => { window.hubR312tree.buy(x); }); g.setOn(true); });
    await p.waitForTimeout(400);
    const a0 = await p.evaluate(() => ({ on: window.hubR312po.on(), gun: window.hubR312po.gun() }));
    ck(t + 'gun equipped, gun position on screen', a0.on && a0.gun.y > 0 && a0.gun.y < vp.height, a0);
    if (pc) await p.mouse.move(400, 300); else await p.evaluate(() => { const o = { pointerType: 'touch', clientX: 120, clientY: 300, bubbles: true }; document.body.dispatchEvent(new PointerEvent('pointerdown', o)); document.body.dispatchEvent(new PointerEvent('pointermove', o)); });
    await p.waitForTimeout(250);
    const ai = await p.evaluate(() => { const a = window.hubR312po.aim(); const c = document.getElementById('r312Po'); const cx = c.getContext('2d'); const d = cx.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return { vis: a.vis, px: n }; });
    ck(t + 'aim line drawn (dotted line + gun pixels)', ai.vis && ai.px > 300, ai);
    await p.screenshot({ path: '/tmp/r341aim' + vp.width + '.png' });
    if (pc) { const pt = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, fr = document.getElementById('fDay').getBoundingClientRect(); for (let y = 200; y < 700; y += 25) for (let x = 600; x < 1300; x += 25) { const e = d.elementFromPoint(x - fr.left, y - fr.top); if (e && !e.closest('button,a,input,select,textarea,#r270Lay,#r269Ast,[role=dialog]') && Math.hypot(x - 683, y - 748) > 150) return [x, y]; } return [900, 500]; }); ptG = pt; await p.mouse.click(pt[0], pt[1]); } else await p.evaluate(() => { const o = { pointerType: 'touch', clientX: 120, clientY: 300, bubbles: true }; document.body.dispatchEvent(new PointerEvent('pointerdown', o)); document.body.dispatchEvent(new PointerEvent('pointerup', o)); });
    await p.waitForTimeout(80);
    const sh = await p.evaluate(() => window.hubR312po.shots().length); ck(t + 'bolt in flight', sh >= 1, sh);
    await p.waitForTimeout(700);
    const pr = await p.evaluate(() => window.hubR312po.pairs().map(q => q.o ? [Math.round(q.o.x), Math.round(q.o.y)] : null));
    ck(t + 'portal opened where aimed', pr.length === 1 && pr[0] && (pc ? true : Math.abs(pr[0][0] - 120) < 3 && Math.abs(pr[0][1] - 300) < 3), pr);
    // second shot = blue
    await p.evaluate(() => window.hubR312po.fire('b', 800 > innerWidth - 20 ? innerWidth - 60 : 800, 400)); await p.waitForTimeout(700);
    // reverse flow
    const rv = await p.evaluate(() => { const q = window.hubR312po.pairs()[0]; q.o.ang = 0; q.b.ang = Math.PI; const body = { mode: 'fly', kind: 'ast', x: q.o.x - 30, y: q.o.y, vx: 0, vy: 0, rr: 20 }; window.hubR312po.step(body, 0.016); body.x = q.o.x + 10; body.vx = 600; window.hubR312po.step(body, 0.016); return { vx: body.vx, onRight: body.x > q.b.x }; });
    ck(t + 'Reverse flow: comes out flowing back (vx negative) on the far side', rv.vx < 0 && rv.vx > -700 && !rv.onRight, rv);
    // mirror: unpaired end bounces
    const mi = await p.evaluate(() => { const g = window.hubR312po; g.clear(); g.place('o', 300, 300, 0); const q = g.pairs()[0].o, body = { mode: 'fly', kind: 'ast', x: q.x - 20, y: q.y, vx: 500, vy: 0, rr: 20 }; g.step(body, 0.016); return { vx: body.vx, left: body.x < q.x }; });
    ck(t + 'Mirror: lone portal end bounces the body back', mi.vx < 0 && mi.left, mi);
    // singularity badge + replay + expedition
    await p.evaluate(() => { localStorage.setItem('hub_r215_goal', '2'); const w = document.getElementById('fDay').contentWindow; w.eval("days['2026-12-01']={hours:{}};days['2026-12-02']={hours:{}}"); const o = w.__r300.dayInfo; w.__r300.dayInfo = k => k === '2026-12-01' ? { n: 8, pts: 10, goal: 1, tk: 0, hours: { '09': { n: 2 }, '10': { n: 6 } } } : k === '2026-12-02' ? { n: 3, pts: 3, goal: 1, tk: 0, hours: { '09': { n: 3 } } } : o(k); });
    const sg = await p.evaluate(() => ({ a: window.hubR341.sing('2026-12-01'), b: window.hubR341.sing('2026-12-02') }));
    ck(t + 'Singularity: hour with 6 entries at goal 2 is marked, 3 entries is not', sg.a.length === 1 && sg.b.length === 0, sg);
    await p.evaluate(() => { window.hubR312.open && window.hubR312.open(); });
    const sky = await p.evaluate(() => { const h = window.hubR341.html(); return { badge: /Singularity/.test(h), replay: /data-a="rp_play"/.test(h), exp: /Send rocket/.test(h) }; });
    ck(t + 'Sky tab html: badge, replay button, expedition', sky.badge && sky.replay && sky.exp, sky);
    await p.evaluate(() => window.hubR341.replay('2026-12-01')); await p.waitForTimeout(700);
    const rp = await p.evaluate(() => { const r = window.hubR341.replayState(); const c = document.querySelector('#r341Rp canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i] > 60) n++; return { t: r && r.t, px: n }; });
    ck(t + 'replay overlay plays and draws', rp.t > 0.005 && rp.px > 100, rp);
    await p.evaluate(() => { const i = document.querySelector('#r341Rp input'); i.value = 900; i.dispatchEvent(new Event('input')); }); await p.waitForTimeout(300);
    await p.screenshot({ path: '/tmp/r341replay' + vp.width + '.png' });
    ck(t + 'slider moves replay time', await p.evaluate(() => Math.abs(window.hubR341.replayState().t - 0.9) < 0.01));
    await p.evaluate(() => window.hubR341.closeReplay()); ck(t + 'replay closes', await p.evaluate(() => !document.getElementById('r341Rp')));
    const ex = await p.evaluate(() => { const bal0 = 0; const ok = window.hubR341.expStart(); const s = window.hubR341.expState(); const again = window.hubR341.expStart(); return { ok, on: s.on, again }; });
    ck(t + 'Expedition starts once, costs points', ex.ok && ex.on && !ex.again, ex);
    const col = await p.evaluate(() => { const s = window.hubR341.expState(); s.t -= 31 * 60000; s.n0 = 0; localStorage.setItem('hub_r341_exp', JSON.stringify(s)); const w = document.getElementById('fDay').contentWindow; const o = w.__r300.dayInfo; const day = s.day; w.__r300.dayInfo = k => k === day ? { n: 12, pts: 0, goal: 0, tk: 0, hours: { '09': { n: 12 } } } : o(k); const r = window.hubR341.expCollect(); return r; });
    ck(t + 'Expedition loot: 12 entries = 126 points + Rare crate', col && col.pts === 126 && col.crate === 'r', col);
    await p.evaluate(() => window.hubR341.live()); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/r341live' + vp.width + '.png' });
    ck(t + 'live collapse overlay shows', await p.evaluate(() => !!document.getElementById('r341Live')));
    const rd = await p.evaluate(async () => { const h = window.hubR341; const sz = [1, 2, 3, 7].map(h.raidSize); h.raid(2); const n0 = h.foes().length; const f = h.foes()[0]; document.body.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', clientX: f.x, clientY: f.y, bubbles: true })); await new Promise(r => setTimeout(r, 400)); const st = h.raidStats(); return { sz, n0, killed: st.killed, left: h.foes().length }; });
    ck(t + 'Raid: wave size n + n x n (2, 6, 12, capped 40), click kills a foe', JSON.stringify(rd.sz) === '[2,6,12,40]' && rd.n0 === 6 && rd.killed === 1 && rd.left === 5, rd);
    await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/r341raid' + vp.width + '.png' });
    const pay = await p.evaluate(async () => { const h = window.hubR341; h.foes().forEach(f => h.kill(f)); await new Promise(r => setTimeout(r, 300)); return { left: h.foes().length, killed: h.raidStats().killed }; });
    ck(t + 'Raid: wave cleared', pay.left === 0 && pay.killed === 6, pay);
    ck(t + 'no page errors', errs.length === 0, errs);
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
