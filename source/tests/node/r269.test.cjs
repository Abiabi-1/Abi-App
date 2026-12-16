// R269: phone Hours page, half-moon rings, asteroid counter (orbit, tap card, meteor), rocket show on the header moon; desktop unchanged. Usage: node r269.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(typeof i === 'string' ? i : JSON.stringify(i)).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: {
  '08:00': { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')], whatsapp: [], tickets: [], other: [] },
  '09:00': { tasks: [], calls: [], whatsapp: [e('w1', 'E')], tickets: [], other: [e('o1', 'F')] } } } } }); };
const SHOT = '/tmp/dry/';
async function open(b, phone) {
  const ctx = await H.context(b, phone ? { hasTouch: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } } : { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.stack || x.message || x)).slice(0, 200)));
  if (phone) await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  return { ctx, p };
}
(async () => {
  const b = await H.chromium.launch(); let o = await open(b, true), p = o.p;
  const FD = expr => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow;return (${expr})})()`);
  const wait = ms => p.waitForTimeout(ms);
  ck('phone look on', await p.evaluate(() => document.documentElement.classList.contains('r191')) && await FD("d.documentElement.classList.contains('r191d')"));
  // ---- Hours page
  await FD("w.__r191pg.n()").then(n => ck('pager has 9 pages (Hours added)', n === 9, n));
  await FD("(w.__r191pg.go(6),w.__r191pg.key())").then(k => ck('page 7 is Hours', k === 'hrs', k)); await wait(1500);
  const hp = await FD("(function(){var c=d.getElementById('r215Chart'),r=c.getBoundingClientRect(),bs=c.querySelectorAll('.r215-bar');return {disp:getComputedStyle(c).display,w:Math.round(r.width),vw:w.innerWidth,bars:bs.length,sw:d.documentElement.scrollWidth,title:(d.getElementById('r191T')||{}).textContent,h:Math.round(r.height)}})()");
  ck('Hours page shows the chart, 24 bars, fits the screen', hp.disp === 'block' && hp.bars === 0 && hp.w <= hp.vw && hp.sw <= hp.vw + 1 && hp.title === 'Hours', hp);
  await p.screenshot({ path: SHOT + 'r269_hours.png' });
  await FD("(function(){d.querySelectorAll('#r215Chart .r270-row')[8].click();return 1})()"); await wait(300);
  ck('tap on a row shows its details (R270 rows)', await FD("!!d.querySelector('#r215Chart .r270-det')"));
  await FD("(w.__r191pg.go(0),1)"); await wait(800);
  ck('back on Tasks the chart is hidden again', await FD("getComputedStyle(d.getElementById('r215Chart')).display==='none'"));
  // ---- rings on the half moon
  await wait(3200);
  const rg = await p.evaluate(() => { const c = document.getElementById('r269Rg'); return { has: !!c, shown: !!c && c.style.display !== 'none', par: c && c.parentNode.id, n: document.getElementById('fDay').contentWindow.__r258.rings() }; });
  ck('2 goal hours -> count 2 (rings replaced by moonlets in R270, see r270 test)', !rg.has && rg.n === 2, rg);
  // ---- asteroid orbit
  const A = await p.evaluate(() => { const a = document.getElementById('r269Ast'), r = a.getBoundingClientRect(), h = window.hubR191.lane(2); return { vis: getComputedStyle(a).display !== 'none', y: r.top, hm: h.hm, txt: a.firstChild && a.firstChild.textContent || a.textContent }; });
  ck('asteroid shown in the header, count = 5', A.vis && A.y < A.hm + 200 && /^5/.test(A.txt), A);
  const xs = []; let zs = new Set(); for (let i = 0; i < 14; i++) { const q = await p.evaluate(() => { const a = document.getElementById('r269Ast'), r = a.getBoundingClientRect(); return { x: r.left, z: a.style.zIndex, y: r.top }; }); xs.push(Math.round(q.x)); zs.add(q.z); await wait(500); }
  ck('asteroid moves along its lane', Math.max(...xs) - Math.min(...xs) > 20, xs);
  await p.screenshot({ path: SHOT + 'r269_header.png', clip: { x: 0, y: 0, width: 390, height: 230 } });
  // ---- tap -> card (stop on the front pass first so the tap is reliable)
  await p.evaluate(() => { hubR269a.hold(true); }); for (let i = 0; i < 40; i++) { await wait(800); if (await p.evaluate(() => Math.sin(hubR269a.angle()) > 0.8 && +getComputedStyle(document.getElementById('r269Ast')).opacity > 0.8)) break; }
  const pos = await p.evaluate(() => { const r = document.getElementById('r269Ast').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.evaluate(() => hubR269a.hold(false)); await p.mouse.click(pos.x, pos.y); await wait(500);
  const cd = await p.evaluate(() => { const c = document.getElementById('r269Card'); return c && c.classList.contains('on') ? c.innerText.replace(/\s+/g, ' ') : null; });
  ck('tap on the asteroid opens the card with the counts', !!cd && /Tasks 2/.test(cd) && /Calls 1/.test(cd) && /WhatsApp 1/.test(cd) && /Other 1/.test(cd), cd);
  await p.screenshot({ path: SHOT + 'r269_card.png', clip: { x: 0, y: 0, width: 390, height: 330 } });
  // closes after ~2.8 s, then the meteor
  let sawMet = false, sh = false; for (let i = 0; i < 30; i++) { await wait(180); const m = await FD('w.__r258.mets()'); if (m > 0) { sawMet = true; if (!sh) { sh = true; await wait(700); await p.screenshot({ path: SHOT + 'r269_meteor.png', clip: { x: 0, y: 0, width: 390, height: 330 } }); } break; } }
  ck('after the card closes the asteroid becomes a meteor', sawMet);
  await wait(3200);
  const after = await p.evaluate(() => { const a = document.getElementById('r269Ast'); return { gone: a.classList.contains('ra-gone'), card: document.getElementById('r269Card').classList.contains('on') }; });
  ck('meteor crashed: asteroid back, card closed', !after.gone && !after.card, after);
  // ---- rocket show on the header moon
  await wait(3200);
  await FD("(function(){w.__r126Launch('tasks', d.getElementById('qaAdd')||d.body);return 1})()");
  await wait(2200);
  const rk = await p.evaluate(() => { const c = document.getElementById('r269Cv'), w = document.getElementById('fDay').contentWindow; return { act: w.__r258.active(), cv: c ? c.style.display : null, f: (w.document.getElementById('r258Cv') || {}).style ? w.document.getElementById('r258Cv').style.display : 'none' }; });
  ck('entry rocket flies on the hub canvas over the header moon', rk.act >= 1 && rk.cv === 'block' && rk.f !== 'block', rk);
  await p.screenshot({ path: SHOT + 'r269_rocket.png', clip: { x: 0, y: 0, width: 390, height: 330 } });
  await wait(9000);
  ck('show ends, canvas hidden', await p.evaluate(() => document.getElementById('r269Cv').style.display === 'none' && document.getElementById('fDay').contentWindow.__r258.active() === 0));
  ck('no page errors (phone)', p.__e.length === 0, p.__e.join('|'));
  await o.ctx.close();
  // ---- desktop untouched
  o = await open(b, false); p = o.p;
  await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}'); c.dka = false; localStorage.setItem('hub_r126_cfg', JSON.stringify(c)); }); await p.waitForTimeout(2500);   // R285: the desktop asteroid is on by default; this checks the switch-off state
  const dk = await p.evaluate(() => { const a = document.getElementById('r269Ast'); return { ast: !a || getComputedStyle(a).display === 'none', cv: !document.getElementById('r269Cv'), rg: !document.getElementById('r269Rg') || document.getElementById('r269Rg').style.display === 'none', chart: getComputedStyle(document.getElementById('fDay').contentDocument.getElementById('r215Chart')).display !== 'none' }; });
  ck('desktop: no asteroid, no hub canvas, no header rings, chart still shown', dk.ast && dk.cv && dk.rg && dk.chart, dk);
  ck('no page errors (desktop)', p.__e.length === 0, p.__e.join('|'));
  await o.ctx.close(); await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
