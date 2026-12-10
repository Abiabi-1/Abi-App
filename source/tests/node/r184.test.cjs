// R184: a break edited to a time after Back no longer leaves the clock "on break"; out-of-order edits are refused. Usage: node r184.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + JSON.stringify(x))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  // the owner's real case: In 09:44, Break edited to 23:11, Back 14:28 (all hand-edited)
  const r1 = await p.evaluate(() => { const S = window.hubHR.state(), k = window.hubHR.today(), d = h => { const x = new Date(); x.setHours(h[0], h[1], 0, 0); return x.getTime(); };
    S.punches[k] = [{ id: 'a', k: 'in', at: d([9, 44]), ed: 1 }, { id: 'b', k: 'bs', at: d([23, 11]), ed: 1, bt: 'meal' }, { id: 'c', k: 'be', at: d([14, 28]), ed: 1 }];
    const c = window.hubHR.calc(k); return { state: window.hubHR.status().state, onBreak: c.onBreak }; });
  ck('Break edited after Back: not on break (the owner\'s case)', r1.state !== 'break' && !r1.onBreak, r1);
  // normal flow still works: clock in, break, end break
  const r2 = await p.evaluate(() => { const S = window.hubHR.state(), k = window.hubHR.today(); S.punches[k] = []; window.hubHR.act('in'); const a = window.hubHR.status().state; window.hubHR.act('bs', { bt: 'meal' }); const b = window.hubHR.status().state; window.hubHR.act('be'); const c = window.hubHR.status().state; return [a, b, c]; });
  ck('normal: work -> break -> work', r2.join() === 'work,break,work', r2);
  // out-of-order edit refused
  const r3 = await p.evaluate(() => { const S = window.hubHR.state(), k = window.hubHR.today(), d = h => { const x = new Date(); x.setHours(h[0], h[1], 0, 0); return x.getTime(); };
    S.punches[k] = [{ id: 'a', k: 'in', at: d([9, 0]) }, { id: 'b', k: 'bs', at: d([12, 0]), bt: 'meal' }, { id: 'c', k: 'be', at: d([13, 0]) }];
    const bad = window.hubHR.adjust(k, 'b', d([23, 11])), still = S.punches[k][1].at === d([12, 0]); const ok = window.hubHR.adjust(k, 'b', d([12, 30])); return { bad, still, ok, state: window.hubHR.status().state }; });
  ck('Break moved after Back is refused, value unchanged', r3.bad === false && r3.still, r3);
  ck('valid edit accepted, state working', r3.ok === true && r3.state !== 'break', r3);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
