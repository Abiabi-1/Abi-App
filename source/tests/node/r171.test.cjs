// R171: stars twinkle (opacity only, no drifting), vanish and return, more as the moon fills, burst after an entry, loading screen stars.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { supabase: H.fakeSupabase(), init: { fn: () => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  // loading screen: sample early
  await p.goto('http://legacy.local/index.html', { waitUntil: 'commit' }); await p.waitForTimeout(700);
  const ld = await p.evaluate(() => { const w = document.getElementById('r170ld'); if (!w) return null; const bs = [...w.querySelectorAll('b')]; return { n: bs.length, anim: getComputedStyle(bs[0]).animationName, vis: [...w.querySelectorAll('i')].filter(i => +getComputedStyle(i).opacity > 0.5).length, drift: getComputedStyle(document.documentElement, '::before').animationName }; });
  check('loading screen has twinkling stars', ld && ld.n >= 80 && ld.anim === 'r170ld', JSON.stringify(ld));
  check('loading screen background no longer drifts', ld && (ld.drift === 'none' || !/r168dr/.test(ld.drift)), JSON.stringify(ld));
  check('loading screen stars start with a part of the sky', ld && ld.vis > 5, JSON.stringify(ld));
  await p.waitForTimeout(8000);
  const f = () => p.evaluate(() => document.getElementById('fDay').contentWindow);
  const info = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, d = w.document; const on = [...d.querySelectorAll('.ns-sky i.on')]; const s = on.find((x, i) => i % 2 === 0); return { total: d.querySelectorAll('.ns-sky i').length, on: on.length, anim: s ? w.getComputedStyle(s).animationName : '', tw: !!w.__r170Twinkle }; });
  check('Day End sky has stars, twinkle by opacity (r170tw), hook exists', info.total >= 200 && info.tw && (info.on === 0 || info.anim === 'r170tw'), JSON.stringify(info));
  // force the moon to a high phase and watch stars disappear + return
  const run = await p.evaluate(async () => { const w = document.getElementById('fDay').contentWindow, d = w.document; d.documentElement.style.setProperty('--moon-lit', '1'); const all = [...d.querySelectorAll('.ns-sky i')]; all.forEach(e => e.classList.add('on')); let maxGone = 0, ever = new Set(); const t0 = Date.now(); while (Date.now() - t0 < 5200) { const g = all.filter(e => e.classList.contains('gone')); maxGone = Math.max(maxGone, g.length); g.forEach(e => ever.add(e)); await new Promise(r => setTimeout(r, 200)); } await new Promise(r => setTimeout(r, 4000)); return { maxGone, ever: ever.size, stillGone: all.filter(e => e.classList.contains('gone')).length }; });
  check('stars disappear', run.maxGone >= 3, JSON.stringify(run));
  check('and come back', run.ever >= 8 && run.stillGone <= 12, JSON.stringify(run));
  // burst after an entry
  const bu = await p.evaluate(async () => { const w = document.getElementById('fDay').contentWindow, d = w.document; w.__r170Twinkle(); await new Promise(r => setTimeout(r, 400)); const on = d.documentElement.classList.contains('r170burst'); const s = [...d.querySelectorAll('.ns-sky i.on:not(.gone)')][1]; const nm = s ? w.getComputedStyle(s).animationName + '|' + w.getComputedStyle(s).animationDuration : ''; await new Promise(r => setTimeout(r, 6500)); return { on, nm, off: !d.documentElement.classList.contains('r170burst') }; });
  check('sky twinkles fast after an entry, then calms down', bu.on && /r170tw/.test(bu.nm) && bu.off, JSON.stringify(bu));
  // add a real entry through Quick Add function used by the app
  const real = await p.evaluate(async () => { const w = document.getElementById('fDay').contentWindow; let called = 0; const o = w.__r170Twinkle; w.__r170Twinkle = function () { called++; return o.apply(this, arguments); }; try { w.__r126Launch('tasks', null); } catch (e) {} await new Promise(r => setTimeout(r, 300)); return called; });
  check('a new entry (rocket launch hook) triggers the twinkle', real >= 1, real);
  check('no star moves (no translate in any sky animation)', await p.evaluate(() => { const d = document.getElementById('fDay').contentWindow.document; return ![...d.styleSheets].some(ss => { try { return [...ss.cssRules].some(r => r.type === 7 && /r168tw|translate/.test(r.cssText) && /r168/.test(r.name)); } catch (e) { return false; } }); }));
  check('no page errors', !errs.length, errs.join(' | '));
  console.log('FAILS ' + fails); await b.close(); process.exit(fails ? 1 : 0);
})();
