// Round 126: rocket landing on the Day End moon. Usage: node r126.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [{ id: 't1', deal: 'Old Deal', number: '', notes: 'x', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
async function open(b, vp, touch, extra) {
  const ctx = await H.context(b, Object.assign({ viewport: vp, device: touch ? { hasTouch: true } : ((extra || {}).device), init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '0'); if (a.off) localStorage.setItem('hub_r101_off', a.off); if (a.cfg) localStorage.setItem('hub_r126_cfg', a.cfg); }, arg: Object.assign({ d: seed() }, (extra || {}).arg) } }));
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  return { ctx, p };
}
const F = (p, fn, arg) => p.evaluate(fn, arg);
const addTask = (p, name) => p.evaluate(async name => { const w = document.getElementById('fDay').contentWindow, d = w.document; const bl = d.querySelector('.hour-block[data-hk="08:00"]') || d.querySelector('.hour-block'); bl.classList.add('open'); const s = bl.querySelector('.section[data-section="tasks"]'); s.querySelector('[data-f="deal"]').value = name; s.querySelector('[data-f="notes"]') && (s.querySelector('[data-f="notes"]').value = 'n'); s.querySelector('.btn-add').click(); return true; }, name);
const R0 = p => p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, d = w.document; return { pend: w.__r126.pending(), act: w.__r126.active(), cnt: d.querySelector('.rk-count').textContent, cv: (d.getElementById('rkCv') || d.getElementById('r258Cv')) ? (d.getElementById('r258Cv') && d.getElementById('r258Cv').style.display === 'block' ? 'block' : (d.getElementById('rkCv') ? d.getElementById('rkCv').style.display : 'none')) : false, pulse: d.getElementById('countdownWrap').classList.contains('rk-pulse'), pe: (d.getElementById('r258Cv') || d.getElementById('rkCv')) ? getComputedStyle(d.getElementById('r258Cv') || d.getElementById('rkCv')).pointerEvents : '' }; });
// R269: on the phone the show is drawn on the hub's canvas over the header moon
const R = async p => { const o = await R0(p); const pc = await p.evaluate(() => { const c = document.getElementById('r269Cv'); return c ? { d: c.style.display, pe: getComputedStyle(c).pointerEvents } : null; }); if (pc && pc.d === 'block') { o.cv = 'block'; o.pe = pc.pe; } else if (pc && pc.d === 'none' && o.cv !== 'block') o.cv = 'none'; return o; };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    let { ctx, p } = await open(b, vp, touch);
    const c0 = await R(p); check(name + ': counter shows today\'s entries (1)', c0.cnt === '1', JSON.stringify(c0));
    await addTask(p, 'Rocket Deal'); await p.waitForTimeout(250);
    let r = await R(p); check(name + ': adding an entry launches a rocket (overlay on, ignores touches)', r.act >= 1 && r.cv === 'block' && r.pe === 'none', JSON.stringify(r));
    check(name + ': counter waits for the landing', r.cnt === '1' && r.pend >= 1, JSON.stringify(r));
    await p.waitForTimeout(500);
    if (name === 'PC') await p.screenshot({ path: (process.env.SHOTS || '/tmp') + '/rk-mid.png' });
    for (let i = 0; i < 16 && (x => x.act > 0 || x.cv === "block")(await R(p)); i++) await p.waitForTimeout(500); r = await R(p);   // R261: with the moon in view the orbit Add rocket (R258, about 5 s) flies, not the short flight
    check(name + ': after landing: counter 2, moon pulsed, overlay off', r.cnt === '2' && r.pend === 0 && r.act === 0 && r.cv === 'none', JSON.stringify(r));
    // quick adds queue and all count
    await addTask(p, 'Q1'); await addTask(p, 'Q2'); await addTask(p, 'Q3'); await p.waitForTimeout(400); r = await R(p);
    check(name + ': quick adds queue (max 4 flying)', r.act <= 4 && r.act >= 1, JSON.stringify(r));
    await p.waitForTimeout(4500); r = await R(p); check(name + ': all quick adds counted (5)', r.cnt === '5' && r.pend === 0, JSON.stringify(r));
    // editing does not launch
    const ed = await p.evaluate(async () => { const w = document.getElementById('fDay').contentWindow, d = w.document; const e = d.querySelector('.hour-block[data-hk="08:00"] .entry [data-edit]'); e.click(); await new Promise(r => setTimeout(r, 200)); const s = d.querySelector('.hour-block[data-hk="08:00"] .section[data-section="tasks"]'); s.querySelector('.btn-add').click(); await new Promise(r => setTimeout(r, 200)); return w.__r126.pending() + '/' + w.__r126.active(); });
    check(name + ': editing an entry launches nothing', ed === '0/0', ed);
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  // switched off
  let o = await open(b, { width: 1280, height: 900 }, false, { arg: { cfg: JSON.stringify({ fx: false }) } });
  await addTask(o.p, 'Off1'); await o.p.waitForTimeout(300); let r = await R(o.p); check('PC: animation switch off = no rocket, counter still counts', r.act === 0 && r.cnt === '2', JSON.stringify(r)); await o.ctx.close();
  // day off (all 7 days)
  o = await open(b, { width: 1280, height: 900 }, false, { arg: { off: JSON.stringify({ days: [0, 1, 2, 3, 4, 5, 6] }) } });
  await addTask(o.p, 'Off2'); await o.p.waitForTimeout(300); r = await R(o.p); check('PC: day off = no rocket, counter still counts', r.act === 0 && r.cnt === '2', JSON.stringify(r)); await o.ctx.close();
  // reduced motion on a computer: moon glow + counter only
  o = await open(b, { width: 1280, height: 900 }, false, { device: { reducedMotion: 'reduce' } });
  await addTask(o.p, 'Red1'); await o.p.waitForTimeout(500); r = await R(o.p); check('PC reduced motion: no flying, moon glow + counter', r.act === 0 && r.cnt === '2' && r.pulse, JSON.stringify(r)); await o.ctx.close();
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
