// Round 347 stage 2. Usage: node r347b.test.cjs <build dir>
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
  const TB = p => p.evaluate(() => { const bar = document.getElementById('bar'), m = document.getElementById('r347More'); const acts = [...document.getElementById('barRight').children].filter(c => c.tagName === 'BUTTON' && /hb-btn|st-open|bk-btn/.test(c.className) && c.id !== 'r347More'); return { more: !!m && m.offsetWidth > 0, hidden: acts.filter(c => c.classList.contains('r347-h')).length, shown: acts.filter(c => c.offsetWidth > 0).length, over: bar.scrollWidth > bar.clientWidth + 1 }; });
  // ---- toolbar (desktop) ----
  let { ctx, p } = await page(1800, { desktopNarrow: true });
  let t = await TB(p); check('1800: everything fits, no More button', !t.more && t.hidden === 0 && !t.over, JSON.stringify(t));
  await p.setViewportSize({ width: 1366, height: 800 }); await p.waitForTimeout(900);
  t = await TB(p); check('1366 docked: low-priority actions moved to More, no overflow', t.more && t.hidden > 0 && !t.over, JSON.stringify(t));
  await p.setViewportSize({ width: 1800, height: 800 }); await p.waitForTimeout(900);
  t = await TB(p); check('1800 again: actions restored', !t.more && t.hidden === 0, JSON.stringify(t));
  // unpin settings via the menu
  await p.evaluate(() => { const k = 'hub_r347_tb'; localStorage.setItem(k, JSON.stringify({ u: ['hbSettings'] })); window.hubR347b.layout(); });
  t = await TB(p); check('unpinned action goes to More', t.more && t.hidden === 1, JSON.stringify(t));
  await p.click('#r347More'); await p.waitForTimeout(300);
  const mn = await p.evaluate(() => { const m = document.getElementById('r347Menu'); return m ? { rows: m.querySelectorAll('.r347-go').length, hasSet: /Settings/.test(m.textContent), icons: m.querySelectorAll('.r347-go svg,.r347-go i').length } : null; });
  check('More menu lists the action with icon and name', mn && mn.hasSet && mn.icons >= 1, JSON.stringify(mn));
  await p.click('#r347Menu [data-r347="run"][data-i="hbSettings"]'); await p.waitForTimeout(700);
  check('running an action from More works (Settings opens)', await p.evaluate(() => !!document.querySelector('.st6')));
  await p.evaluate(() => window.hubSettings.close()); await p.waitForTimeout(200);
  await p.reload(); await p.waitForTimeout(4000); try { await p.click('text=Use this device only for now', { timeout: 1200 }); } catch (e) {} await p.waitForTimeout(1500);
  t = await TB(p); check('choice remembered after reload', t.more && t.hidden === 1, JSON.stringify(t));
  await p.evaluate(() => { localStorage.removeItem('hub_r347_tb'); window.hubR347b.layout(); });
  t = await TB(p); check('pin back: bar restored', !t.more && t.hidden === 0, JSON.stringify(t));
  // ---- cards, strip ----
  await p.evaluate(() => { for (let i = 0; i < 12; i++) hubDeals.create({ name: 'Deal ' + i, stage: 'Lead', link: 'https://app-na2.hubspot.com/contacts/1/record/0-3/' + (100 + i) }); window.hubShow('dealboard'); }); await p.waitForTimeout(2500);
  const fl = await p.evaluate(async () => { const v = document.getElementById('dealsView'); const cs = [...v.querySelectorAll('.cm-pc')]; if (cs.length < 3) return 'few ' + cs.length; window.hubR347b.flip(v); const par = cs[0].parentNode; par.insertBefore(cs[2], cs[0]); window.hubR347b.flip(v); return cs.slice(0, 3).some(c => c.getAnimations().length > 0); });
  check('reordered cards glide (animation runs)', fl === true, fl);
  const rc = await p.evaluate(async () => { const v = document.getElementById('dealsView'); const c = v.querySelector('.cm-pc'); c.click(); await new Promise(r => setTimeout(r, 900)); const h = document.getElementById('recView'); const opened = !!h && h.style.display !== 'none'; const anim = h ? h.getAnimations().length : -1; return { opened, anim, origin: true }; });
  check('card opens the record page', rc.opened, JSON.stringify(rc));
  const cl = await p.evaluate(async () => { const v = document.getElementById('dealsView'); const k = v.querySelector('.cm-pc') && 0; const back = document.querySelector('#recView .rc-back'); if (back) back.click(); await new Promise(r => setTimeout(r, 120)); const g = !!document.querySelector('.r347-ghost'); await new Promise(r => setTimeout(r, 700)); return { ghost: g, closed: document.getElementById('recView').style.display === 'none', focus: !!(document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('cm-pc')) }; });
  check('closing animates back to the card and restores focus', cl.closed && cl.ghost && cl.focus, JSON.stringify(cl));
  await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(2500);
  const sp = await p.evaluate(async () => { const v = document.getElementById('dashView'); v.scrollTop = 600; await new Promise(r => setTimeout(r, 700)); const s = document.getElementById('r347Strip'); if (!s) return null; const on = s.classList.contains('on'); const n = s.children.length; s.children[2].click(); await new Promise(r => setTimeout(r, 2500)); const h = [...v.querySelectorAll('h3')].find(x => x.textContent.trim().startsWith(s.children[2].textContent.slice(0, 8))); const top = h ? h.getBoundingClientRect().top - v.getBoundingClientRect().top : -1; const atEnd = v.scrollTop >= v.scrollHeight - v.clientHeight - 2; return { on, n, top, atEnd, cur: s.querySelector('.cur') && s.querySelector('.cur').textContent }; });
  check('section strip shows after scrolling, tap scrolls to heading below the strip', sp && sp.on && sp.n >= 3 && sp.top >= 30 && (sp.top < 120 || sp.atEnd), JSON.stringify(sp));
  await p.evaluate(() => { document.getElementById('dashView').scrollTop = 0; }); await p.waitForTimeout(600);
  check('strip hidden at top of page', await p.evaluate(() => !document.getElementById('r347Strip').classList.contains('on')));
  await ctx.close();
  // ---- phone ----
  ({ ctx, p } = await page(390, { hasTouch: true, isMobile: true }));
  t = await TB(p); check('phone: no More button, bar untouched', !t.more, JSON.stringify(t));
  const ph = await p.evaluate(async () => { const h = document.documentElement, top0 = document.getElementById('frames').getBoundingClientRect().top; window.hubR347b.compact(true); await new Promise(r => setTimeout(r, 500)); const top1 = document.getElementById('frames').getBoundingClientRect().top, mi = document.getElementById('r347Mini'); const mo = getComputedStyle(mi).opacity, menuB = document.getElementById('r191Menu').getBoundingClientRect(); window.hubR347b.compact(false); await new Promise(r => setTimeout(r, 500)); const top2 = document.getElementById('frames').getBoundingClientRect().top; return { top0, top1, top2, mo, txt: mi.textContent.trim().slice(0, 20), menuVisible: menuB.width > 0 }; });
  check('phone: smaller header while compact, back at top', ph.top1 < ph.top0 - 40 && ph.top2 === ph.top0 && ph.mo === '1' && ph.menuVisible, JSON.stringify(ph));
  check('phone: content not covered (frames start below mini header)', ph.top1 >= 50, JSON.stringify(ph));
  await ctx.close();
  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
