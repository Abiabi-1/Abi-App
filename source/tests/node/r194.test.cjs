// R194: title not covered by the moon, no dots, copy hold-to-clear on touch, hour list look, other sections phone design, stage autofill after clearing / new deal.
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { global.__step = n; console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400))); if (!ok) fails++; };
const sleep = (p, t) => p.waitForTimeout(t);
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', e => { errs.push(String(e).slice(0, 160)); if (process.env.DBG) console.log('ERRSTACK after', global.__step, String(e.stack).slice(0, 350)); });
  await p.setViewportSize({ width: 390, height: 844 }); await p.goto('http://legacy.local/index.html'); await sleep(p, 9000);
  const F = fn => p.evaluate(fn);
  const day = expr => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow;return (${expr})})()`);
  const g = await F(() => { const m = getComputedStyle(document.getElementById('r191Moon')).zIndex, f = getComputedStyle(document.getElementById('frames')).zIndex; return { m, f, ft: Math.round(document.getElementById('frames').getBoundingClientRect().top) }; });
  ck('moon drawn behind the pages', +g.m < +g.f, g);
  const t = await day("(function(){var r=d.getElementById('r191T').getBoundingClientRect();return {top:r.top,bottom:r.bottom,dots:d.querySelectorAll('.r191-dots').length,ur:getComputedStyle(d.querySelector('.r128-ur')).display}})()");
  ck('title inside the page area, no dots element, Undo/Redo hidden', t.top >= 0 && t.dots === 0 && t.ur === 'none', t);
  // hold-to-clear with touch events on the copy button
  await day("w.__r191go.page(0)"); await sleep(p, 500);
  const hc = await p.evaluate(async () => {
    const f = document.getElementById('fDay'), d = f.contentDocument, w = f.contentWindow; let vib = 0; const par = window; par.hubHaptic = () => { vib++; }; w.hubHaptic = par.hubHaptic;
    const inp = d.querySelector('#qaForm [data-f=deal]'); inp.focus(); inp.value = 'hold test'; inp.dispatchEvent(new w.Event('input', { bubbles: true })); inp.dispatchEvent(new w.Event('mouseover', { bubbles: true }));
    await new Promise(r => setTimeout(r, 400));
    const btn = d.getElementById('hubCopyFloat'); if (!btn || btn.style.display === 'none') return { err: 'no button', disp: btn && btn.style.display };
    const T = (type) => { const e = new w.Event(type, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'touches', { value: [{ clientX: 5, clientY: 5, identifier: 1, target: btn }] }); Object.defineProperty(e, 'changedTouches', { value: [{ clientX: 5, clientY: 5, identifier: 1, target: btn }] }); btn.dispatchEvent(e); };
    T('touchstart'); await new Promise(r => setTimeout(r, 600));
    const still = btn.style.display === 'flex', clr = btn.classList.contains('clr');
    T('touchend'); await new Promise(r => setTimeout(r, 300));
    return { still, clr, vib, val: inp.value };
  });
  ck('hold the copy button on touch: stays, turns into clear, vibrates, clears the box', hc.still && hc.clr && hc.vib >= 1 && hc.val === '', hc);
  // hour list look on a phone select with many short options
  const hr = await F(() => { const s = document.createElement('select'); s.id = 'tHr'; for (let i = 9; i < 21; i++) { const o = document.createElement('option'); o.value = i; o.textContent = (i > 12 ? i - 12 : i) + (i >= 12 ? 'pm' : 'am'); s.appendChild(o); } var bk = document.createElement('div'); bk.style.cssText = 'position:fixed;top:290px;left:10px;width:200px;height:60px;z-index:99998;background:#000'; document.body.appendChild(bk); s.style.cssText = 'position:fixed;top:300px;left:20px;width:120px;height:40px;z-index:99999'; document.body.appendChild(s); return true; });
  await p.mouse.click(60, 320); await sleep(p, 600);
  const hl = await F(() => { const e = document.querySelector('.r92-pop'); return e ? { cls: e.className, cols: getComputedStyle(e.querySelector('.r92-lst')).gridTemplateColumns.split(' ').length } : null; });
  ck('hour select opens the Day End style list (4 across, class r92-hours)', hl && /r92-hours/.test(hl.cls) && hl.cols === 4, hl);
  await F(() => { document.querySelectorAll('.r92-pop,.r92-bd').forEach(e => e.remove()); document.getElementById('tHr').remove(); });
  // other sections
  for (const k of ['tasks', 'dealboard', 'analytics', 'reports', 'crm', 'lost', 'dashboard']) {
    await F(`window.hubShow('${k}')`); await sleep(p, 1600);
    const r = await F(() => { const t = document.getElementById('r191Sec'), f = document.getElementById('frames').getBoundingClientRect(), mn = document.getElementById('r191Menu').getBoundingClientRect(); return { title: t && getComputedStyle(t).display !== 'none' && t.textContent, ft: Math.round(f.top), mb: Math.round(mn.bottom), over: document.documentElement.scrollWidth - innerWidth, dock: getComputedStyle(document.getElementById('dock49')).display, moon: getComputedStyle(document.getElementById('r191Moon')).display }; });
    ck(k + ': title row, content under the icons, no sideways overflow, no dock, no moon', !!r.title && r.ft >= r.mb && r.over <= 1 && r.dock === 'none' && r.moon === 'none', r);
  }
  await F(() => window.hubShow('day')); await sleep(p, 1500);
  ck('no page errors before the stage test', errs.length === 0, errs);
  // stage autofill: known deal A (stage X) and B (stage Y); clear -> stage clears; type B -> stage Y
  const st = await p.evaluate(async () => {
    const f = document.getElementById('fDay'), d = f.contentDocument, w = f.contentWindow, out = {};
    const orig = window.hubDeals.deals; const fake = [{ name: 'Alpha Deal', links: ['https://x.test/a'], stage: 'Interested', last: 2, key: 'a' }, { name: 'Beta Deal', links: ['https://x.test/b'], stage: 'Going Live', last: 1, key: 'b' }];
    window.hubDeals.deals = function () { const r = orig.apply(this, arguments); return Object.assign({}, r, { list: fake }); };
    w.__r191go.page(0); await new Promise(r => setTimeout(r, 500));
    const form = d.getElementById('qaForm'), q = n => form.querySelector('[data-f="' + n + '"]'), set = (n, v) => { q(n).value = v; q(n).dispatchEvent(new w.Event('input', { bubbles: true })); }, wait = ms => new Promise(r => setTimeout(r, ms));
    set('deal', 'Alpha Deal'); await wait(900); out.a = q('stage').value;
    set('deal', ''); set('number', ''); await wait(900); out.cleared = q('stage').value;
    set('deal', 'Beta Deal'); await wait(900); out.b = q('stage').value;
    // hand pick for Beta stays while editing notes
    q('stage').value = 'Lead'; q('stage').dispatchEvent(new w.Event('change', { bubbles: true })); set('notes', 'x'); await wait(700); out.hand = q('stage').value;
    // new known deal replaces the old hand pick
    set('deal', ''); set('number', ''); await wait(600); set('deal', 'Alpha Deal'); await wait(900); out.alpha2 = q('stage').value;
    window.hubDeals.deals = orig; return out;
  });
  ck('stage: known deal fills it, clearing both boxes clears it, next deal gets its own stage, hand pick kept', st.a === 'Interested' && st.cleared === '' && st.b === 'Going Live' && st.hand === 'Lead' && st.alpha2 === 'Interested', st);
  ck('no page errors', errs.length === 0, errs);
  console.log('FAILS ' + fails); await b.close(); process.exit(fails ? 1 : 0);
})();
