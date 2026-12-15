// R186: finish at a chosen time, time-only dialog. Usage: node r186.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
  let F = null; for (const f of p.frames()) { if (await f.$('#qaForm .input-row')) F = f; }
  const fe = (fn, a) => F.evaluate(fn, a);
  await fe(() => localStorage.setItem('hub_r266_tkask', '0'));   // R266: these older checks press the buttons without the time pop-up
  await fe(() => { state.shiftStart = '00:00'; state.shiftEnd = '23:59'; saveState(); renderBlocks(); document.querySelector('[data-type="tickets"]').click(); });
  await p.waitForTimeout(600);
  const set = (n, v) => fe(([n, v]) => { const i = document.querySelector('#qaForm [data-f="' + n + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [n, v]);
  const act = a => fe(a => document.querySelector('#qaForm [data-tta="' + a + '"]').click(), a);
  const chip = w => fe(w => document.querySelector('#qaForm [data-ttc="' + w + '"]').click(), w);
  const dlg = v => fe(v => { const i = document.querySelector('.clk-ov input'); i.value = v; document.querySelector('.clk-ov [data-ok]').click(); }, v);
  const reg = () => fe(() => Object.values(window.__r181.all()).map(t => ({ st: t.st, n: t.s.length, e: t.s[t.s.length - 1].e, fin: t.fin, s: t.s[0].s, name: t.name })));
  const pad = n => String(n).padStart(2, '0'); const h = new Date().getHours(); if (h < 3) { console.log('skip early'); await b.close(); process.exit(0); }
  await set('type', '[Support]'); await set('deal', 'Fin One');
  await chip('pre'); await p.waitForTimeout(200);
  ck('dialog is time only', await fe(() => document.querySelector('.clk-ov input').type) === 'time', 'type');
  await dlg(`${pad(h - 2)}:00:00`); await act('start'); await p.waitForTimeout(400);
  // finish at chosen time while running
  await chip('finish'); await p.waitForTimeout(200); await dlg(`${pad(h - 1)}:30:00`); await p.waitForTimeout(400);
  let r = (await reg())[0]; const want = new Date(); want.setHours(h - 1, 30, 0, 0);
  ck('running: picking a finish time finishes the ticket at that time', r.st === 'closed' && r.e === want.getTime() && r.fin === want.getTime(), r);
  ck('form cleared after finish', (await fe(() => document.querySelector('#qaForm [data-f="deal"]').value)) === '', 'form');
  // paused ticket finished by chip
  await set('type', '[Setup]'); await set('deal', 'Fin Two'); await chip('pre'); await dlg(`${pad(h - 2)}:00:00`); await act('start'); await p.waitForTimeout(300);
  await chip('pause'); await dlg(`${pad(h - 1)}:00:00`); await p.waitForTimeout(400);
  await set('deal', '[Setup] Fin Two'); await p.waitForTimeout(500);
  ck('paused ticket autofilled shows a Finish chip', await fe(() => !!document.querySelector('#qaForm [data-ttc="pzfin"]')), 'chip');
  await chip('pzfin'); await p.waitForTimeout(200); await dlg(`${pad(h - 1)}:20:00`); await p.waitForTimeout(400);
  r = (await reg()).find(x => /Fin Two/.test(x.name)); const w2 = new Date(); w2.setHours(h - 1, 20, 0, 0);
  ck('paused: finish chip closes it with that finish time (time worked unchanged)', r.st === 'closed' && r.fin === w2.getTime() && r.n === 1, r);
  // finish before pause refused
  await set('type', '[Setup]'); await set('deal', 'Fin Three'); await chip('pre'); await dlg(`${pad(h - 2)}:00:00`); await act('start'); await p.waitForTimeout(300);
  await chip('finish'); await dlg(`${pad(h - 3)}:00:00`); await p.waitForTimeout(300);
  ck('finish before the start is refused (still running)', (await reg()).find(x => /Fin Three/.test(x.name)).st === 'open', await reg());
  ck('no page errors', errs.length === 0, errs.join('|'));
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
