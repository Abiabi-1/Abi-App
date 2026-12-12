// R226: template import links a deal whose name differs by one letter and is one letter shorter (univia -> univa). Usage: node r226.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const L = 'https://app.hubspot.com/contacts/1/record/0-3/';
const seed = { dayEndReport_v6: JSON.stringify({ v: 6, days: { '2026-12-01': { shiftStart: '11:00', shiftEnd: '19:00', hours: { '11:00': { tasks: [
  { id: 'a', deal: '[Lead] univa pvt ltd', number: L + '111111111', stage: 'Closed Won All', notes: 'x' },
  { id: 'b', deal: '[SIGNUP] Lab Smoke 1', number: L + '222222222', stage: 'Lead', notes: 'x' },
  { id: 'c', deal: '[SIGNUP] Lab Smoke 2', number: L + '333333333', stage: 'Lead', notes: 'x' } ] } } } } }) };
const TPL = `Day end report 10/12/26

6:00 – 7:00 PM
 • Support Calls: 0
 • Completed Tasks: 3
 • univia pvt ltd - no issues
 • lab smoke owner - switched off
 • mono mart - meeting moved
`;
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.addInitScript(s => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4000);
  const r = await p.evaluate(async t => { const w = document.getElementById('fDay').contentWindow; w.importReportText(w.pasteReportClean(t)); await new Promise(r => setTimeout(r, 700)); return JSON.parse(localStorage.getItem('dayEndReport_v6')).days['2026-12-10'].hours['18:00'].tasks; }, TPL);
  const u = r.find(x => /univ/i.test(x.deal)), l = r.find(x => /smoke/i.test(x.deal)), m = r.find(x => /mono/i.test(x.deal));
  check('univia -> univa pvt ltd + link + stage', u && /univa pvt/i.test(u.deal) && u.number === L + '111111111' && u.stage === 'Closed Won All', JSON.stringify(u));
  check('ambiguous "lab smoke owner" stays unlinked', l && !l.number && /lab smoke owner/i.test(l.deal), JSON.stringify(l));
  check('unknown "mono mart" stays unlinked', m && !m.number, JSON.stringify(m));
  check('no page errors', !errs.length, errs.join('|'));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
