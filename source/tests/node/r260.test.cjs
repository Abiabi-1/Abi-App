// Round 260: goal rocket tier upgrades T1-T8. Usage: node r260.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 500))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const hr = n => ({ tasks: Array.from({ length: n }, (_, i) => ({ id: 't' + i, deal: 'D' + i, number: '', notes: 'x', stage: 'Lead' })), calls: [], whatsapp: [], tickets: [], other: [] });
const seed = (nh, end, base) => { base = base == null ? 8 : base; const k = ymd(new Date()), hrs = {}; for (let i = 0; i < nh; i++) hrs[pad(base + i) + ':00'] = hr(2); hrs[pad(base + nh) + ':00'] = hr(1); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: end || '23:59', hours: hrs } } }); };
async function open(b, nh, end, extra, base) {
  const ctx = await H.context(b, { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '2'); if (a.pal) { localStorage.setItem('hub_palette', a.pal); if (a.cu) localStorage.setItem('hub_palette_custom', a.cu); } }, arg: Object.assign({ d: seed(nh, end, base) }, extra || {}) } });
  const p = await ctx.newPage(); p.__e = []; p.__hk = pad((base == null ? 8 : base) + nh) + ':00'; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; setInterval(() => w.scrollTo(0, 0), 40); });
  return { ctx, p };
}
const add = (p, n) => p.evaluate(async a => { const w = document.getElementById('fDay').contentWindow, d = w.document; w.scrollTo(0, 0); const bl = d.querySelector('.hour-block[data-hk="' + a.hk + '"]'); bl.classList.add('open'); const s = bl.querySelector('.section[data-section="tasks"]'); s.querySelector('[data-f="deal"]').value = a.n; s.querySelector('.btn-add').click(); w.scrollTo(0, 0); return true; }, { n, hk: p.__hk });
const S = p => p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, d = w.document, c = d.getElementById('r258Cv'), h = d.getElementById('r258Hide'), rg = d.getElementById('r259Rg'); let px = 0, rp = 0; if (c && c.style.display === 'block') { const x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < im.length; i += 4 * 37) if (im[i] > 40) px++; } if (rg && rg.style.display !== 'none') { const im = rg.getContext('2d').getImageData(0, 0, rg.width, rg.height).data; for (let i = 3; i < im.length; i += 4 * 7) if (im[i] > 30) rp++; } return { act: w.__r258.active(), cv: c ? c.style.display : 'none', hide: h ? h.textContent.length : 0, px, rings: w.__r258.rings(), rp, log: JSON.parse(JSON.stringify(w.__r258.log)) }; });
const last = s => s.log.filter(x => x.hk).pop() || {};
(async () => {
  const b = await H.chromium.launch(); let ctx, p, s, L;
  ({ ctx, p } = await open(b, 2));
  const R = await p.evaluate(() => { const t = document.getElementById('fDay').contentWindow.__r258.tierOf; return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15].map(g => t(3, 3, g).T); });
  check('tier = goal hours today, 1..8', JSON.stringify(R) === '[1,1,2,3,4,5,6,7,8,8,8]', JSON.stringify(R));
  // T3: one escort, plain ellipse, 3 laps, hit
  await add(p, 'T3 hit'); await p.waitForTimeout(1500); s = await S(p); L = last(s);
  check('T3: goal hit, ellipse orbit, 3 laps, 1 escort rocket (bar of an earlier goal hour)', L.T === 3 && L.hit && !L.sh && L.laps === 3 && L.esc === 1, JSON.stringify(L));
  check('T3: main + escort in the air, both bars hidden', s.act >= 2 && s.hide > 40, JSON.stringify(s));
  check('moon rings drawn already for the earlier goal hours', s.rings === 2 && s.rp > 20, JSON.stringify({ r: s.rings, rp: s.rp }));
  check('T3: no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  // T4: figure-eight + 2 escorts
  ({ ctx, p } = await open(b, 3)); await add(p, 'T4 hit'); await p.waitForTimeout(1500); s = await S(p); L = last(s);
  check('T4: figure-eight orbit, 4 laps, 2 escorts', L.T === 4 && L.sh === 8 && L.laps === 4 && L.esc === 2, JSON.stringify(L));
  check('T4: no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  // T8: 6 escorts, 5 laps, double loop
  ({ ctx, p } = await open(b, 7)); await add(p, 'T8 hit'); await p.waitForTimeout(1500); s = await S(p); L = last(s);
  check('T8: 6 escorts (ring of 7 rockets), 5 laps, double-loop orbit', L.T === 8 && L.esc === 6 && L.laps === 5 && L.sh === 'd', JSON.stringify(L));
  check('T8: 7 rockets in the air', s.act === 7, JSON.stringify(s));
  check('T8: no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  // T5 full run: double loop, 3 escorts, laps 4, constellation + comet + wash planned at landing, bell once, rings, cleanup
  ({ ctx, p } = await open(b, 4)); await add(p, 'T5 hit'); await p.waitForTimeout(1500); s = await S(p); L = last(s);
  const nowMin = await p.evaluate(() => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); }), finExp = nowMin >= 23 * 60 + 59 - 60;
  check('T5: double-loop orbit, 4 laps, 3 escorts' + (finExp ? ' (late: finale +2 laps)' : ''), L.T === 5 && L.sh === 'd' && L.esc === 3 && L.laps === (finExp ? 6 : 4) && L.fin === finExp, JSON.stringify(L));
  let back = 0; for (let i = 0; i < 100 && !back; i++) { await p.waitForTimeout(150); const q = await S(p); if (q.log.some(x => x.wave)) back = 1; }
  await p.waitForTimeout(300); s = await S(p); const W = s.log.filter(x => x.wave).pop() || {}, bl = s.log.filter(x => x.bell);
  check('T5 landing: 3 shockwave rings, constellation, comet, colour wash, bell for tier 5', W.wave === 3 + (finExp ? 1 : 0) && W.cons && W.comet && W.wash && bl.length === 1 && bl[0].bell === 5, JSON.stringify(s.log));
  check('moon rings: 5 after the landing', s.rings === 5 && s.rp > 30, JSON.stringify({ r: s.rings, rp: s.rp }));
  await p.waitForTimeout(8500); await add(p, 'T5 after'); await p.waitForTimeout(1200); s = await S(p); L = last(s);
  check('entry after the goal at T5: 2 laps, ellipse, no escorts, no shockwave', L.over === 1 && L.laps === 2 && !L.sh && L.esc === 0 && L.shock === false, JSON.stringify(L));
  await p.waitForTimeout(12000); s = await S(p);
  check('no second bell for the same tier; everything cleaned up', s.log.filter(x => x.bell).length === 1 && s.act === 0 && (s.cv === 'none' || s.cv === 'block') && s.hide === 0, JSON.stringify(s));
  check('T5: no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  // finale: shift ends within the hour, T5: extended show once
  const end = await (async () => { const d = new Date(Date.now() + 20 * 60000); return d.getDate() === new Date().getDate() ? pad(d.getHours()) + ':' + pad(d.getMinutes()) : null; })();
  if (end) {
    ({ ctx, p } = await open(b, 4, end, null, 0)); await add(p, 'Fin hit'); await p.waitForTimeout(1500); s = await S(p); L = last(s);
    check('finale: T5 in the last hour of the shift = +2 laps, once', L.fin === true && L.laps === 6, JSON.stringify(L));
    await add(p, 'Fin 2'); await p.waitForTimeout(1200); s = await S(p); L = last(s); check('finale does not repeat the same day', L.fin === false, JSON.stringify(L));
    check('finale: no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  } else console.log('skip finale (too close to midnight)');
  // one-colour and two-colour palettes both run
  ({ ctx, p } = await open(b, 4, null, { pal: 'custom', cu: JSON.stringify({ c: '#2f6bff', c2: '#ff2a6d' }) })); await add(p, 'Grad'); await p.waitForTimeout(2500); s = await S(p);
  check('gradient palette: T5 show runs, rings drawn, no errors', s.act >= 4 && s.px > 8 && s.rp > 20 && p.__e.length === 0, JSON.stringify(s) + p.__e.join('|')); await ctx.close();
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'FAILS 0'); process.exit(fails ? 1 : 0);
})();
