// Round 140: Vercel dark mode + the rebuilt charts. Usage: node r140.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const hex = c => { const m = String(c).match(/\d+/g); return m ? '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('') : String(c); };

async function open(ctx, w, h) {
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.setViewportSize({ width: w, height: h });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.waitForFunction(() => !!(window.hubCharts && window.hubCharts.n), null, { timeout: 15000 }).catch(() => {});
  return p;
}
const look = (p, dark, st) => p.evaluate(([d, s]) => {
  localStorage.setItem('hub_r128_look', d ? 'dark' : '');
  localStorage.setItem('hub_r128_cfg', JSON.stringify({ dstyle: s }));
}, [dark, st]);
// a probe card + button, so the test does not depend on which section is open
const probe = p => p.evaluate(() => {
  let h = document.getElementById('r140probe');
  if (!h) { h = document.createElement('div'); h.id = 'r140probe'; h.style.cssText = 'position:fixed;left:20px;top:140px;z-index:99999'; h.innerHTML = '<div class="r86-card" id="r140c">card</div><button class="btn-add" id="r140b">Add</button>'; document.body.appendChild(h); }
  const c = getComputedStyle(document.getElementById('r140c')), b = getComputedStyle(document.getElementById('r140b'));
  return { page: getComputedStyle(document.body).backgroundColor, text: getComputedStyle(document.body).color,
    cardBg: c.backgroundColor, cardBd: c.borderTopColor, cardR: c.borderTopLeftRadius,
    btnBg: b.backgroundColor, btnFg: b.color, btnR: b.borderTopLeftRadius,
    cls: document.documentElement.className };
});

(async () => {
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });
  let p = await open(ctx, 1280, 900);

  // ===== Part A =====
  await look(p, true, 'vercel'); await p.reload(); await p.waitForTimeout(3000);
  let r = await probe(p);
  check('A0. the Vercel class is on in dark mode', /r140-vercel/.test(r.cls), r.cls);
  check('A1a. the page is pure black', hex(r.page) === '#000000', r.page);
  check('A1b. a card is #0a0a0a', hex(r.cardBg) === '#0a0a0a', r.cardBg);
  check('A1c. the hairline is #1f1f1f', hex(r.cardBd) === '#1f1f1f', r.cardBd);
  check('A1d. the writing is #ededed', hex(r.text) === '#ededed', r.text);
  check('A1e. card radius is 12px', r.cardR === '12px', r.cardR);
  check('A2. the primary button is white with black writing, not orange',
    hex(r.btnBg) === '#ededed' && hex(r.btnFg) === '#0a0a0a' && r.btnR === '6px', JSON.stringify([r.btnBg, r.btnFg, r.btnR]));
  check('A2b. nothing of the R135 warm look is applied', !/r135-warm/.test(r.cls), r.cls);
  const glow = await p.evaluate(() => {
    const bad = [];
    document.querySelectorAll('.r86-card,.entry,.btn-add,.tab,.section,.db-tile,input').forEach(el => {
      const s = getComputedStyle(el).boxShadow;
      if (s && s !== 'none' && !/rgba?\(0,\s*0,\s*0/.test(s.replace(/\s/g, ' '))) bad.push(el.className + ' :: ' + s.slice(0, 60));
    });
    return bad.slice(0, 3);
  });
  check('A3. no coloured outer glow anywhere in Vercel dark mode', glow.length === 0, JSON.stringify(glow));

  await look(p, true, 'plain'); await p.reload(); await p.waitForTimeout(2800);
  r = await probe(p);
  check('A4a. Plain black gives back the R128 look', !/r140-vercel/.test(r.cls) && hex(r.page) === '#000000', JSON.stringify([r.cls, r.page]));
  check('A4b. Plain black keeps the white primary button', hex(r.btnBg) === '#ffffff', r.btnBg);
  await look(p, false, 'vercel'); await p.reload(); await p.waitForTimeout(2800);
  r = await probe(p);
  const vTok = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--v-text').trim());
  check('A5. with dark mode off the normal glow look is untouched (the glow look is pitch-black too, so the class and the Vercel tokens are what we check)',
    !/r140-vercel/.test(r.cls) && vTok === '', JSON.stringify([r.cls, vTok]));

  // ===== Part B =====
  check('B1. numbers abbreviate', await p.evaluate(() => window.hubCharts.n(17692) === '17.7K' && window.hubCharts.n(1234567) === '1.2M' && window.hubCharts.n(950) === '950'),
    await p.evaluate(() => [window.hubCharts.n(17692), window.hubCharts.n(1234567), window.hubCharts.n(950)].join(',')));
  const g = await p.evaluate(() => {
    const data = [{ k: 'Mon', v: 3, rows: [] }, { k: 'Tue', v: 7, rows: [] }, { k: 'Wed', v: 5, rows: [] }, { k: 'Thu', v: 9, rows: [] }];
    const o = { fmt: String };
    const d = document.createElement('div'); d.id = 'r140chart'; d.style.cssText = 'position:fixed;left:20px;top:420px;width:420px;z-index:99999';
    d.innerHTML = window.hubCharts.draw('line', data, o) + window.hubCharts.draw('area', data, o) +
      window.hubCharts.draw('cols', data, o) + window.hubCharts.draw('bars', data, o);
    document.body.appendChild(d);
    return { grid: d.querySelectorAll('.hc-gr').length, gt: d.querySelectorAll('.hc-gt').length,
      dots: d.querySelectorAll('.hc-pt').length, hits: d.querySelectorAll('.hc-hit').length,
      area: d.querySelectorAll('.hc-ar').length, lines: d.querySelectorAll('.hc-ln').length,
      colFill: getComputedStyle(d.querySelector('.hc-col > i')).backgroundImage,
      rowW: d.querySelector('.hc-row > i').style.width, tips: d.querySelectorAll('[data-tip]').length };
  });
  check('B2. a line chart draws gridlines with value labels', g.grid >= 4 && g.gt >= 4, JSON.stringify(g));
  check('B3. there is no dot per point — one hover marker per column instead', g.hits === 8 && g.dots === 8, JSON.stringify(g));
  check('B4. area has a fill, line does not (one polygon for two charts)', g.area === 1 && g.lines === 2, JSON.stringify(g));
  check('B5. columns are a flat fill, no gradient', g.colFill === 'none', g.colFill);
  check('B6. the first row bar is its share of the biggest (Mon 3 of 9 = 33%)', g.rowW === '33%', g.rowW);
  check('B7. everything carries a tooltip', g.tips >= 12, JSON.stringify(g));
  const tipOk = await p.evaluate(async () => {
    const el = document.querySelector('.hc-row');
    el.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 100, clientY: 400 }));
    await new Promise(r => setTimeout(r, 150));
    const t = document.getElementById('hcTip');
    return t ? { on: t.classList.contains('on'), txt: t.textContent } : null;
  });
  check('B8. the tooltip appears on hover with the label and the value', !!tipOk && tipOk.on && /Thu|Tue|Mon|Wed/.test(tipOk.txt), JSON.stringify(tipOk));
  check('B9. an empty chart explains itself instead of saying "Nothing matches."',
    await p.evaluate(() => { const h = window.hubCharts.draw('line', [], { fmt: String }); return /Nothing to show yet/.test(h) && !/Nothing matches/.test(h); }));

  // ===== Part C =====
  check('C1. the delta chip reads up, down and flat',
    await p.evaluate(() => { const C = window.hubCharts; return C.delta(110, 100).text === '+10%' && C.delta(110, 100).dir === 'up' && C.delta(90, 100).dir === 'dn' && C.delta(100, 100).dir === 'flat'; }));
  check('C2. the Settings row offers Vercel and Plain black',
    await p.evaluate(() => /Vercel/.test(window.hubR140.card()) && /Plain black/.test(window.hubR140.card())));
  check('desktop: no page errors', p.__e.length === 0, p.__e.join(' | '));
  await p.close();

  // ===== phone =====
  p = await open(ctx, 390, 780);
  await look(p, true, 'vercel'); await p.reload(); await p.waitForTimeout(3000);
  const ph = await p.evaluate(() => {
    const d = document.createElement('div'); d.style.cssText = 'padding:8px';
    d.innerHTML = window.hubCharts.draw('line', [{ k: 'a', v: 1 }, { k: 'b', v: 9 }, { k: 'c', v: 4 }], { fmt: String });
    document.body.appendChild(d);
    return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      svgW: Math.round(d.querySelector('svg').getBoundingClientRect().width), win: window.innerWidth };
  });
  check('B10. phone: the chart fits and nothing overflows sideways', ph.over <= 1 && ph.svgW <= ph.win, JSON.stringify(ph));
  check('phone: no page errors', p.__e.length === 0, p.__e.join(' | '));

  await ctx.close(); await br.close();
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
