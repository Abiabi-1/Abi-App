// R210: HR calendar shows attendance from Day End entry times. Usage: node r210cal.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + JSON.stringify(x))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  const r = await p.evaluate(() => {
    const hr = window.hubHR, t = hr.today(), add = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const dA = add(t, -3), dB = add(t, -2);
    const slot = n => ({ tasks: Array.from({ length: n }, (_, i) => ({ id: 'x' + i, text: 'T' + i })), calls: [], whatsapp: [], tickets: [], other: [] });
    const days = {}; days[dA] = { hours: { '10:00': slot(1), '11:00': slot(2), '15:00': slot(1) } }; days[dB] = { hours: { '09:00': slot(1) } };
    localStorage.setItem('dayEndReport_v6', JSON.stringify({ v: 6, days }));
    hr.state().punches[dB] = [{ id: 'p1', k: 'in', at: new Date(dB + 'T08:30:00').getTime() }, { id: 'p2', k: 'out', at: new Date(dB + 'T17:00:00').getTime() }];
    return { dA, dB };
  });
  const info = await p.evaluate(({ dA, dB }) => { const hr = window.hubHR; return { a: hr.calInfo ? hr.calInfo(dA) : null }; }, r);
  // open calendar through the UI
  await p.evaluate(() => { window.hubHR.open('cald'); }); await p.waitForTimeout(1200);
  const cells = await p.evaluate(({ dA, dB }) => { const q = k => { const e = document.querySelector('#hrOv .hr-cd[data-k="' + k + '"]'); return e ? e.innerText.replace(/\s+/g, ' ') : null; }; return { a: q(dA), b: q(dB), btn: !!document.querySelector('#hrOv [data-a="fillde"]') }; }, r);
  console.log(JSON.stringify(cells));
  ck('Day End day shows Day End tag', cells.a && /Day End/.test(cells.a), cells);
  ck('Day End day hours = 10:00 to 16:00 = 6h', cells.a && /6h/.test(cells.a), cells);
  ck('day with real punches unchanged (no tag, 8h 30m)', cells.b && !/Day End/.test(cells.b) && /8h/.test(cells.b), cells);
  ck('save button present', cells.btn, cells);
  const real = await p.evaluate(({ dA }) => (window.hubHR.state().punches[dA] || []).length, r);
  ck('showing does not save punches', real === 0, real);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
