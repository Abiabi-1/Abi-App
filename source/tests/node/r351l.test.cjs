// R351 Legendary / Mythic part 1: items, stages, locked preview, per-item stage, painters (normal + lean), equipped in the app
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '08:00': { tasks: [e('t1', 'A'), e('t2', 'B')], calls: [e('c1', 'C')], whatsapp: [], tickets: [], other: [] }, '09:00': { tasks: [], calls: [], whatsapp: [e('w1', 'E')], tickets: [], other: [e('o1', 'F')] } } } } }); };
const INIT = { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } };
(async () => {
  const b = await H.chromium.launch();
  for (const phone of [true, false]) {
    const tag = phone ? 'phone ' : 'pc ';
    const ctx = await H.context(b, phone ? { hasTouch: true, init: INIT } : { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: INIT });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.message || x)).slice(0, 200)));
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1366, height: 800 });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) await skip.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(phone ? 8000 : 4500);
    const R = await p.evaluate(() => { const L = hubR351l, h = hubR312; return { reg: L.items.every(i => h.byId[i.id]), rar: L.items.map(i => i.r).join(''), crate: L.items.every(i => h.byId[i.id].crate), n: L.items.map(i => L.count[i.id]).join() }; });
    ck(tag + '3 items registered: 2 Legendary (3 stages), 1 Mythic (5 stages), crate-only', R.reg && R.rar === 'llm' && R.crate && R.n === '3,3,5', R);
    const P = await p.evaluate(() => { const A = hubR349, L = hubR351l, out = {}; const c = document.createElement('canvas'); c.width = 200; c.height = 200; const x = c.getContext('2d'); const px = () => { const d = x.getImageData(0, 0, 200, 200).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 30) n++; return n; };
      L.items.forEach(it => { for (let st = 1; st <= L.count[it.id]; st++) for (const lean of [false, true]) { x.clearRect(0, 0, 200, 200); W = window; window.__r348lean = lean; A.paint(x, it, 100, 100, 40, 3, { stage: st, react: st >= 3 ? 0.7 : 0 }); out[it.id + st + (lean ? 'L' : '')] = px(); } }); window.__r348lean = false; return out; });
    const vals = Object.values(P); ck(tag + 'every stage paints, normal and lean', vals.length === 22 && vals.every(v => v > 200), P);
    const D = await p.evaluate(() => { const o = P => P; const a = {}; ['sr_solar', 'sr_abyss', 'sr_world'].forEach(id => { const c = document.createElement('canvas'); c.width = 200; c.height = 200; const x = c.getContext('2d'); const seq = []; for (let st = 1; st <= hubR351l.count[id]; st++) { x.clearRect(0, 0, 200, 200); hubR349.paint(x, hubR312.byId[id], 100, 100, 40, 3, { stage: st, react: 0.7, lx: 20, ly: 0 }); const d = x.getImageData(0, 0, 200, 200).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i + 3] + (d[i] >> 3)) >>> 0; seq.push(h); } a[id] = new Set(seq).size === seq.length; }); return a; });
    ck(tag + 'stages look different from each other', Object.values(D).every(Boolean), D);
    const S = await p.evaluate(() => { const L = hubR351l, h = hubR312, before = JSON.stringify(h.shop()); const s = h.shop(); s.own.sr_world = { p: 0, t: 1 }; h.shopSave(s); const b2 = JSON.stringify(h.shop()); L.setView('sr_world', 4); const afterView = JSON.stringify(h.shop()); const blocked = L.setStage('sr_world', 4); const g = L.gallery(h.byId.sr_world); const lockedChips = (g.match(/lock/g) || []).length;
      L._unlockForTest('sr_world', 3); const ok = L.setStage('sr_world', 3), keep = L.cur('sr_world'); return { viewNoWrite: b2 === afterView, blocked: blocked === false, lockedChips, ok, keep, saved: (h.shop().st || {}).sr_world, eqUntouched: !h.shop().eq.ast }; });
    ck(tag + 'locked stage can be previewed but not selected; preview writes nothing; unlocked stage choice is saved per item', S.viewNoWrite && S.blocked && S.lockedChips >= 4 && S.ok && S.keep === 3 && S.saved === 3 && S.eqUntouched, S);
    const X = await p.evaluate(() => { const A = hubR349, h = hubR312, L = hubR351l; const h2 = (id, o) => { const c = document.createElement('canvas'); c.width = 200; c.height = 200; const x = c.getContext('2d'); A.paint(x, h.byId[id], 100, 100, 40, 3, o); const d = x.getImageData(0, 0, 200, 200).data; let k = 0; for (let i = 0; i < d.length; i += 4) k = (k * 31 + d[i + 3] + (d[i] >> 2)) >>> 0; return k; };
      const g = L.gallery(h.byId.sr_world), g2 = L.gallery(h.byId.sr_abyss); return { cut: h2('sr_world', { stage: 3 }) !== h2('sr_world', { stage: 3, cut: true }), seq: h2('sr_abyss', { stage: 3, react: 0.7, age: 0.1, ca: 0 }) !== h2('sr_abyss', { stage: 3, react: 0.7, age: 0.4, ca: 0 }), dir: h2('sr_abyss', { stage: 3, react: 0.7, age: 0.15, ca: 0 }) !== h2('sr_abyss', { stage: 3, react: 0.7, age: 0.15, ca: 3.14 }), cutBtn: /r351_cut/.test(g), noCutOther: !/r351_cut/.test(g2), trails: !!(A.L.trail.sr_solar.ember && A.L.trail.sr_abyss.dark) }; });
    ck(tag + 'cutaway opens the shell; Abyssal response runs in sequence and starts on the contact side; Solar / Abyssal have their own trail bits', X.cut && X.seq && X.dir && X.cutBtn && X.noCutOther && X.trails, X);
    const UL = await p.evaluate(() => { hubR351l.setView('sr_abyss', 3); return /Stage 3 unlocks at 400 entries/.test(hubR351l.gallery(hubR312.byId.sr_abyss)) && /disabled/.test(hubR351l.gallery(hubR312.byId.sr_abyss)); });
    ck(tag + 'locked stage shows a disabled "unlocks at 400 entries" (R352 real numbers) unlock action', UL);
    const E = await p.evaluate(async () => { const h = hubR312, s = h.shop(); s.own.sr_solar = { p: 0, t: 1 }; h.shopSave(s); h.equip('sr_solar'); await new Promise(r => setTimeout(r, 2500)); const ov = document.getElementById('r349Fx'); let n = 0; if (ov) { const d = ov.getContext('2d').getImageData(0, 0, ov.width, ov.height).data; for (let i = 3; i < d.length; i += 16) if (d[i] > 30) n++; } return { cls: document.documentElement.classList.contains('r349-ast'), n, eq: h.eqId('ast') }; });
    ck(tag + 'equipped Legendary asteroid draws in the app and hides the old rock', E.cls && E.eq === 'sr_solar' && E.n > 30, E);
    ck(tag + 'no page errors', p.__e.length === 0, p.__e);
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
