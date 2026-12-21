// Round 347 stage 3. Usage: node r347c.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase(); const errs = [];
  async function page(w, opts) {
    const ctx = await H.context(b, Object.assign({ supabase: sb, viewport: { width: w, height: 800 } }, opts || {}));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e))); await p.setViewportSize({ width: w, height: 800 });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
    try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
    await p.waitForTimeout(1800); return { ctx, p };
  }
  let { ctx, p } = await page(1700);
  // 3A direction + stars
  const tr = await p.evaluate(async () => { window.hubShow('dashboard'); await new Promise(r => setTimeout(r, 120)); const e = document.getElementById('dashView'); const a1 = e.getAnimations().length; await new Promise(r => setTimeout(r, 500)); return { anim: a1, stars: window.hubR347c.stars() }; });
  check('3A: incoming section runs a glide animation', tr.anim >= 1, JSON.stringify(tr));
  check('26: foreground star layer exists', tr.stars >= 20, JSON.stringify(tr));
  const dirs = await p.evaluate(async () => { const f = []; const e = document.getElementById('dealsView'); window.hubShow('dealboard'); await new Promise(r => setTimeout(r, 120)); const A = e.getAnimations().map(a => JSON.stringify(a.effect.getKeyframes()[0].transform)); window.hubShow('dashboard'); await new Promise(r => setTimeout(r, 120)); const B = document.getElementById('dashView').getAnimations().map(a => JSON.stringify(a.effect.getKeyframes()[0].transform)); return { A, B }; });
  check('3A: direction follows tab order (forward from right, back from left)', dirs.A.some(t => /translateX\(34px\)/.test(t)) && dirs.B.some(t => /translateX\(-34px\)/.test(t)), JSON.stringify(dirs));
  // 14: pointer response
  const ptr = await p.evaluate(async () => { const L = document.getElementById('r347Stars'); const s = L.children[0]; const r = s.getBoundingClientRect(); window.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + 20, clientY: r.top + 10, pointerType: 'mouse' })); await new Promise(r => setTimeout(r, 600)); const m = s.style.transform; const far = [...L.children].filter(c => { const q = c.getBoundingClientRect(); return Math.hypot(q.left - r.left - 20, q.top - r.top - 10) > 400; })[0]; const fm = far ? far.style.transform : ''; return { near: m, far: fm, pe: getComputedStyle(L).pointerEvents }; });
  check('14: star near the pointer moves, a far star does not; layer ignores pointer', ptr.near && Math.abs(parseFloat(ptr.near.slice(10))) > 5 && Math.abs(parseFloat((ptr.far || 'translate(0').slice(10))) < 3 && ptr.pe === 'none', JSON.stringify(ptr));
  // 3C streak on top-bar tabs (undock first)
  const st = await p.evaluate(async () => { if (document.body.classList.contains('r167-dock') && window.hubR167) window.hubR167.toggle(); await new Promise(r => setTimeout(r, 700)); const tabs = [...document.querySelectorAll('#bar .tab')].filter(t => t.offsetWidth > 0); if (tabs.length < 2) return { tabs: tabs.length }; const cur = tabs.findIndex(t => t.classList.contains('active')); const nxt = tabs[(cur + 1) % tabs.length]; nxt.click(); await new Promise(r => setTimeout(r, 120)); return { tabs: tabs.length, streak: [...document.body.children].some(c => c.style && c.style.position === 'fixed' && c.style.height === '3px') }; });
  check('3C: a streak glides between tabs when the selection changes', st.tabs < 2 || st.streak === true, JSON.stringify(st));
  // 23 loader
  const ld = await p.evaluate(async () => { const v = document.getElementById('analyticsView'); const keep = v.innerHTML; v.innerHTML = ''; window.hubShow('analytics'); await new Promise(r => setTimeout(r, 300)); v.innerHTML = ''; window.hubR347c.loader(v); await new Promise(r => setTimeout(r, 900)); const on = !!document.getElementById('r347Ld'); const as = document.querySelectorAll('#r347Ld .r347-as').length; const op = on ? getComputedStyle(document.getElementById('r347Ld')).opacity : '0'; await new Promise(r => setTimeout(r, 1200)); const shots = window.hubR347c.active(); v.innerHTML = keep || '<div style="height:900px">x</div>'; await new Promise(r => setTimeout(r, 1000)); return { on, as, op, still: shots, gone: !document.getElementById('r347Ld') }; });
  check('23: rocket loader shows only after a short wait, has asteroids', ld.on && ld.as >= 1 && +ld.op > .5, JSON.stringify(ld));
  check('23: loader leaves when the content is there', ld.gone, JSON.stringify(ld));
  const quick = await p.evaluate(async () => { window.hubShow('dashboard'); await new Promise(r => setTimeout(r, 100)); const e = document.getElementById('r347Ld'); return !e; });
  check('23: not shown for a section that is already loaded', quick);
  await ctx.close();
  // phone: pager follows finger, section boundary
  ({ ctx, p } = await page(390, { hasTouch: true, isMobile: true }));
  const fr = await p.evaluate(() => { const f = document.getElementById('fDay'); const d = f.contentDocument, w = f.contentWindow; const tgt = d.querySelector('.qa-body') || d.getElementById('qaPanel'); const mk = (type, x, y) => { const t = new w.Touch({ identifier: 1, target: tgt, clientX: x, clientY: y }); return new w.TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], changedTouches: [t], targetTouches: type === 'touchend' ? [] : [t] }); };
    tgt.dispatchEvent(mk('touchstart', 200, 400)); tgt.dispatchEvent(mk('touchmove', 170, 402)); tgt.dispatchEvent(mk('touchmove', 140, 403)); const el = d.querySelector('.qa-body') || d.getElementById('qaPanel'); const tf = el.style.transform || ''; const pgs = w.__r191go ? w.__r191go.cur() : -1; return { tf, pgs }; });
  check('3B: Day End page follows the finger while dragging', /translateX\(-?\d/.test(fr.tf), JSON.stringify(fr));
  const rel = await p.evaluate(async () => { const f = document.getElementById('fDay'); const d = f.contentDocument, w = f.contentWindow; const tgt = d.querySelector('.qa-body') || d.getElementById('qaPanel'); const t = new w.Touch({ identifier: 1, target: tgt, clientX: 150, clientY: 403 }); tgt.dispatchEvent(new w.TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [t] })); await new Promise(r => setTimeout(r, 600)); return { tf: tgt.style.transform, op: tgt.style.opacity }; });
  check('3B: short swipe returns the page gently (no leftover offset)', !rel.tf || rel.tf === 'none' || rel.tf === '', JSON.stringify(rel));
  // hub section follow + boundary on tasks
  await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(1500);
  const sw = await p.evaluate(async () => { const v = document.getElementById('tasksView'); const tgt = v; const mk = (type, x, y) => { const t = new Touch({ identifier: 2, target: tgt, clientX: x, clientY: y }); return new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], changedTouches: [t] }); };
    tgt.dispatchEvent(mk('touchstart', 250, 400)); tgt.dispatchEvent(mk('touchmove', 220, 401)); tgt.dispatchEvent(mk('touchmove', 150, 402)); const during = v.style.transform; tgt.dispatchEvent(mk('touchend', 150, 402)); await new Promise(r => setTimeout(r, 700)); return { during, after: v.style.transform, sec: window.current }; });
  check('25: first/last page: moves a little then settles back, page unchanged', /translateX\(-?\d/.test(sw.during) && Math.abs(parseFloat(sw.during.replace(/[^\d.-]/g, ''))) <= 40 && !sw.after && sw.sec === 'tasks', JSON.stringify(sw));
  await ctx.close();
  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
