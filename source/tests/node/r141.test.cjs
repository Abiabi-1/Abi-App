// Round 141: storage, the shared watcher and ticker, the windowed Deals board. Usage: node r141.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

async function open(ctx, w, h, seedLS) {
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.setViewportSize({ width: w, height: h });
  if (seedLS) await p.addInitScript(seedLS);
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.waitForFunction(() => !!(window.hubBig && window.hubBus && window.hubSched), null, { timeout: 15000 }).catch(() => {});
  await p.waitForFunction(() => window.hubBig && window.hubBig.ready(), null, { timeout: 10000 }).catch(() => {});
  return p;
}

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });

  // ===== storage: an existing localStorage value is moved, not lost =====
  let p = await open(ctx, 1280, 900, () => {
    const rows = []; for (let i = 0; i < 500; i++) rows.push({ i, t: 'entry ' + i });
    localStorage.setItem('hub_hist_v1', JSON.stringify(rows));
  });
  const mig = await p.evaluate(() => {
    const raw = localStorage.hub_hist_v1;   // property access goes straight to the store, past the shim
    return { pointer: raw, viaShim: JSON.parse(localStorage.getItem('hub_hist_v1') || '[]').length };
  });
  check('1. the heavy key moved out of localStorage — only a pointer is left there', mig.pointer === '__big__', mig.pointer);
  check('2. reading it back through the normal API still works', mig.viaShim === 200, JSON.stringify(mig));
  check('3. undo history is capped at 200 and the overflow was archived, not dropped',
    await p.evaluate(async () => {
      const d = await new Promise(r => { const q = indexedDB.open('hubBigStore', 1); q.onsuccess = () => r(q.result); });
      return await new Promise(r => { const q = d.transaction('archive', 'readonly').objectStore('archive').count(); q.onsuccess = () => r(q.result > 0); q.onerror = () => r(false); });
    }));
  check('4. a write through the normal API lands in the database and survives a read',
    await p.evaluate(() => { localStorage.setItem('hub_hist_v1', JSON.stringify([{ i: 'x' }])); return JSON.parse(localStorage.getItem('hub_hist_v1'))[0].i === 'x'; }));
  const meter = await p.evaluate(() => window.hubBig.info());
  check('5. the storage meter reports a figure', typeof meter.localKB === 'number' && typeof meter.pct === 'number' && meter.pct >= 0, JSON.stringify(meter));
  check('5b. an ordinary key is untouched by the shim',
    await p.evaluate(() => { localStorage.setItem('hub_plain_probe', 'hello'); return localStorage.hub_plain_probe === 'hello'; }));

  // ===== hubBus: one callback per frame, and only for matching subscribers =====
  const bus = await p.evaluate(async () => {
    let mine = 0, other = 0;
    window.hubBus.on('#r141busTarget', () => mine++);
    window.hubBus.on('#r141neverThere', () => other++);
    const t = document.createElement('div'); t.id = 'r141busTarget'; document.body.appendChild(t);
    for (let i = 0; i < 50; i++) t.appendChild(document.createElement('span'));
    await new Promise(r => setTimeout(r, 300));
    return { mine, other };
  });
  check('6. a burst of 50 mutations wakes a subscriber once, not 50 times', bus.mine >= 1 && bus.mine <= 3, JSON.stringify(bus));
  check('6b. a subscriber whose selector did not match is not woken at all', bus.other === 0, JSON.stringify(bus));

  // ===== hubTick =====
  const tick = await p.evaluate(async () => {
    let n = 0; window.hubSched.every(1000, () => n++);
    await new Promise(r => setTimeout(r, 2600));
    return { n, jobs: window.hubSched.count() };
  });
  check('7. hubSched runs a job from the one shared interval', tick.n >= 1, JSON.stringify(tick));
  check('7b. the four modules of mine are on the shared watcher and ticker',
    await p.evaluate(() => window.hubBus.count() >= 4 && window.hubSched.count() >= 3),
    await p.evaluate(() => 'bus ' + window.hubBus.count() + ' tick ' + window.hubSched.count()));

  // ===== the windowed Deals board =====
  const win = await p.evaluate(async () => {
    const v = document.getElementById('dealsView') || (() => { const d = document.createElement('div'); d.id = 'dealsView'; document.body.appendChild(d); return d; })();
    v.style.display = 'block';
    v.innerHTML = '<div class="cm-col" data-stage="Lead"><h3 class="cm-h">Lead</h3>' +
      Array.from({ length: 300 }, (_, i) => '<div class="cm-pc"><b>Deal ' + i + '</b></div>').join('') + '</div>';
    window.hubR141.windowCols();
    const vis = () => Array.from(v.querySelectorAll('.cm-pc')).filter(c => !c.classList.contains('r141-hid')).length;
    const first = vis();
    const label = v.querySelector('.r141-of').textContent.trim();
    v.querySelector('.r141-more').click();
    const second = vis();
    return { first, second, total: v.querySelectorAll('.cm-pc').length, label, label2: v.querySelector('.r141-of').textContent.trim() };
  });
  check('8. a 300-card column renders 40, not 300', win.first === 40 && win.total === 300, JSON.stringify(win));
  check('8b. "Show more" adds the next 40', win.second === 80, JSON.stringify(win));
  check('8c. the column header says how many of how many', /showing 40 of 300/.test(win.label), win.label);
  check('9. a column under the page size shows everything', await p.evaluate(() => {
    const v = document.getElementById('dealsView');
    v.innerHTML = '<div class="cm-col" data-stage="Few"><h3 class="cm-h">Few</h3>' + Array.from({ length: 12 }, (_, i) => '<div class="cm-pc"><b>D' + i + '</b></div>').join('') + '</div>';
    window.hubR141.windowCols();
    return Array.from(v.querySelectorAll('.cm-pc')).filter(c => !c.classList.contains('r141-hid')).length === 12;
  }));

  // ===== the mini moon =====
  check('10. the mini moon is hidden while Day End is not the open section', await p.evaluate(() => {
    let m = document.getElementById('hbMoon');
    if (!m) { m = document.createElement('div'); m.id = 'hbMoon'; m.className = 'moved show'; document.body.appendChild(m); }
    const day = document.getElementById('fDay'); if (day) day.style.display = 'none';
    window.hubR141.moon();
    return m.classList.contains('r141-nomoon');
  }));

  // ===== going cold =====
  check('11. a deal never contacted through the app is not cold before its own longer threshold', await p.evaluate(() => {
    const days = n => Date.now() - n * 864e5;
    const young = { key: 'y', name: 'Young', stage: 'Lead', ts: days(5), entries: [] };
    const old = { key: 'o', name: 'Old', stage: 'Lead', ts: days(200), entries: [] };
    return window.hubR138.isCold(young) === false && window.hubR138.isCold(old) === true;
  }));

  // ===== paint =====
  check('12. list rows carry no shadow (the rule is scoped to rows, so containers keep whatever the theme gives them)', await p.evaluate(() => {
    ['cm-pc', 'tk-card', 'entry', 'r138-step', 'hc-row'].forEach(c => { const d = document.createElement('div'); d.className = c; document.body.appendChild(d); });
    return ['cm-pc', 'tk-card', 'entry', 'r138-step', 'hc-row'].every(c => getComputedStyle(document.querySelector('.' + c)).boxShadow === 'none');
  }));
  check('12b. transitions are narrowed from "all"', await p.evaluate(() => {
    const row = document.querySelector('.cm-pc'); return !/\ball\b/.test(getComputedStyle(row).transitionProperty);
  }));

  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await p.close();

  // ===== phone =====
  p = await open(ctx, 390, 780);
  const over = await p.evaluate(() => {
    const v = document.getElementById('dealsView') || (() => { const d = document.createElement('div'); d.id = 'dealsView'; document.body.appendChild(d); return d; })();
    v.style.display = 'block';
    v.innerHTML = '<div class="cm-col" data-stage="L"><h3 class="cm-h">L</h3>' + Array.from({ length: 120 }, (_, i) => '<div class="cm-pc"><b>Deal with a rather long name ' + i + '</b></div>').join('') + '</div>';
    window.hubR141.windowCols();
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  check('13. phone: nothing overflows sideways', over <= 1, 'overflow ' + over);
  check('13b. phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
