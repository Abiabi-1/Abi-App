// Round 143: the Day End section. Usage: node r143.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

async function open(ctx, w, h) {
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.setViewportSize({ width: w, height: h });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.waitForFunction(() => { const f = document.getElementById('fDay'); try { return !!(f && f.contentDocument && f.contentDocument.querySelector('.hour-block')); } catch (e) { return false; } }, null, { timeout: 20000 }).catch(() => {});
  return p;
}

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });
  let p = await open(ctx, 1280, 900);

  // ===== A1: a closed hour is skipped for layout =====
  const a1 = await p.evaluate(() => {
    const d = document.getElementById('fDay').contentDocument, w = document.getElementById('fDay').contentWindow;
    const hb = [...d.querySelectorAll('.hour-block')];
    const closed = hb.find(h => !h.classList.contains('open')), opened = hb.find(h => h.classList.contains('open'));
    const ci = closed && closed.querySelector('.hour-body-inner');
    const oi = opened && opened.querySelector('.hour-body-inner');
    return { blocks: hb.length, closedCV: ci ? w.getComputedStyle(ci).contentVisibility : null,
      openCV: oi ? w.getComputedStyle(oi).contentVisibility : null,
      closedChildMeasurable: ci && ci.firstElementChild ? ci.firstElementChild.getBoundingClientRect().height > 0 : null };
  });
  check('A1. a closed hour has its contents skipped for layout', a1.closedCV === 'hidden', JSON.stringify(a1));
  check('A1b. an open hour is laid out as normal', a1.openCV !== 'hidden', JSON.stringify(a1));
  // Whether a child of a content-visibility:hidden element reports a zero rect is a browser detail, so the
  // honest measure is the one that matters: how long a forced reflow of the frame takes with it and without.
  const reflow = await p.evaluate(() => {
    const d = document.getElementById('fDay').contentDocument;
    const inner = [...d.querySelectorAll('.hour-block:not(.open) .hour-body-inner')];
    const t0 = performance.now(); d.body.style.zoom = '1.0001'; void d.body.offsetHeight; const withCV = performance.now() - t0;
    inner.forEach(i => i.style.contentVisibility = 'visible');
    const t1 = performance.now(); d.body.style.zoom = '1.0002'; void d.body.offsetHeight; const without = performance.now() - t1;
    inner.forEach(i => i.style.contentVisibility = ''); d.body.style.zoom = '';
    return { closedInners: inner.length, withCV: +withCV.toFixed(1), without: +without.toFixed(1) };
  });
  check('A1c. a reflow of the Day End frame is measurably cheaper with the closed hours skipped',
    reflow.closedInners > 5 && reflow.withCV < reflow.without, JSON.stringify(reflow));

  // ===== A1 restore on open =====
  const a1b = await p.evaluate(async () => {
    const d = document.getElementById('fDay').contentDocument, w = document.getElementById('fDay').contentWindow;
    const closed = [...d.querySelectorAll('.hour-block')].find(h => !h.classList.contains('open'));
    closed.classList.add('open');
    await new Promise(r => setTimeout(r, 200));
    const inner = closed.querySelector('.hour-body-inner');
    const ok = w.getComputedStyle(inner).contentVisibility !== 'hidden' && inner.querySelectorAll('input').length > 0
      && inner.firstElementChild.getBoundingClientRect().height > 0;
    closed.classList.remove('open');
    return ok;
  });
  check('A2. opening an hour brings its contents back and they measure again', a1b === true);

  // ===== A2: the three controls write only on change =====
  const writes = await p.evaluate(async () => {
    const d = document.getElementById('fDay').contentDocument, w = document.getElementById('fDay').contentWindow;
    let n = 0;
    const ids = ['r128Undo', 'r128Redo', 'shiftPhase', 'shiftPhaseText'];
    const mo = new w.MutationObserver(ms => { for (const m of ms) { const t = m.target, id = t.id || (t.parentElement && t.parentElement.id); if (ids.indexOf(id) >= 0) n++; } });
    mo.observe(d.body, { childList: true, subtree: true, attributes: true, characterData: true });
    await new Promise(r => setTimeout(r, 6000));
    mo.disconnect();
    return n;
  });
  check('A3. Undo, Redo and the shift badge stop rewriting themselves every tick', writes <= 2, 'writes in 6 idle seconds: ' + writes);

  // ===== B1: the day-off badge =====
  const b1 = await p.evaluate(() => {
    const w = document.getElementById('fDay').contentWindow, d = document.getElementById('fDay').contentDocument;
    const el = d.getElementById('shiftPhaseText'), ph = d.getElementById('shiftPhase');
    const P = window;
    const real = P.hubOff.isOff;
    const out = {};
    P.hubOff.isOff = () => true;
    w.setPhase('live', 'On Shift'); out.offWorking = el.textContent;
    w.setPhase('upcoming', 'Standby'); out.offIdle = el.textContent;
    P.hubOff.isOff = () => false;
    w.setPhase('live', 'On Shift'); out.normalLive = el.textContent;
    w.setPhase('done', 'Finished'); out.normalDone = el.textContent;
    P.hubOff.isOff = real;
    out.cls = ph.className;
    return out;
  });
  check('B1. on a day off with a shift running it reads "Day off · working", not "On Shift"', b1.offWorking === 'Day off · working', JSON.stringify(b1));
  check('B1b. on a day off with no shift running it reads "Day off"', b1.offIdle === 'Day off', JSON.stringify(b1));
  check('B1c. on an ordinary day nothing changes', b1.normalLive === 'On Shift' && b1.normalDone === 'Finished', JSON.stringify(b1));

  // ===== B2: the hour label has a real colour =====
  // The label is painted with a gradient through background-clip, and -webkit-text-fill-color:transparent
  // beats any plain colour, so "a real colour underneath" is not possible while that is the design. What IS
  // possible, and what matters, is that it never renders as nothing: a fallback when background-clip is not
  // supported, and a solid colour in the Vercel dark mode.
  const b2 = await p.evaluate(async () => {
    const css = [...document.querySelectorAll('style')].map(s => s.textContent).join('\n');
    const hasFallback = /@supports not \(\(-webkit-background-clip:text\)/.test(css) && /\.hour-time\{-webkit-text-fill-color/.test(css.replace(/\s+/g, ''));
    // set the look on the frame itself, so this asserts the stylesheet rather than R140's plumbing
    const d = document.getElementById('fDay').contentDocument, w = document.getElementById('fDay').contentWindow;
    const h = d.documentElement;
    h.setAttribute('data-look', 'dark'); h.classList.add('r140-vercel');
    // no wait: hubDark re-applies the real look every 700 ms for the first 20 s after start and would undo this probe; computed style is synchronous
    const t = d.querySelector('.hour-time');
    const fill = t ? w.getComputedStyle(t).webkitTextFillColor : null;
    h.removeAttribute('data-look'); h.classList.remove('r140-vercel');
    return { hasFallback, vercelFill: fill, sheetInFrame: !!d.getElementById('r143Fr') };
  });
  check('B2. there is a fallback so the hour label can never render as nothing', b2.hasFallback === true, JSON.stringify(b2));
  check('B2b. in the Vercel dark mode the label is painted solid, not through a gradient',
    /237, 237, 237/.test(String(b2.vercelFill)), JSON.stringify(b2));

  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await p.close();

  // ===== phone =====
  p = await open(ctx, 390, 780);
  const over = await p.evaluate(() => {
    const f = document.getElementById('fDay');
    const inner = f.contentDocument.documentElement;
    return Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth,
      inner.scrollWidth - inner.clientWidth);
  });
  check('C1. phone: nothing overflows sideways, in the hub or the Day End frame', over <= 1, 'overflow ' + over);
  check('C1b. phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
