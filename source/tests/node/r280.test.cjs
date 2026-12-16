// R280: manual Website -> Signup merge screen. Usage: node r280.test.cjs <build dir>   (dummy deals only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LK = id => 'https://app-na2.hubspot.com/contacts/1/record/0-3/' + id;
const man = [
  { id: 'a1', name: '[WEBSITE] Blue Cafe', number: LK(1001), pipeline: 'sales', stage: 'Lead', ts: 1 },
  { id: 'a2', name: '[SIGNUP] Blue Cafe', number: LK(1002), pipeline: 'sales', stage: 'Demo Completed', ts: 2 },
  { id: 'c1', name: '[WEBSITE] Sea Mart', number: LK(3001), pipeline: 'sales', stage: 'Lead', ts: 1 },
  { id: 'c2', name: '[SIGNUP] Sea Mart - Male', number: LK(3002), pipeline: 'sales', stage: 'Lead', ts: 2 },
  { id: 'd1', name: '[WEBSITE] Zed', number: LK(4001), pipeline: 'sales', stage: 'Lead', ts: 1 },
  { id: 'd2', name: '[SIGNUP] Zed', number: LK(4002), pipeline: 'sales', stage: 'Going Live', ts: 2 },
  { id: 'f1', name: '[WEBSITE] Lonely Shop', number: LK(6001), pipeline: 'sales', stage: 'Lead', ts: 1 },
  { id: 'g1', name: '[SIGNUP] Different Name Ltd', number: LK(7001), pipeline: 'sales', stage: 'Lead', ts: 2 }];
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const ctx = await H.context(b, { supabase: sb, viewport: { width: 390, height: 844 }, hasTouch: true, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('deals_v1', a.man); }, arg: { man: JSON.stringify({ manual: man }) } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  const cnt = () => p.evaluate(() => window.hubDeals.deals().list.length);
  const n0 = await cnt();
  const R = await p.evaluate(() => window.hubR105.wsRows().map(r => [r.w.name, r.c[0] && r.c[0].d.name, r.c[0] && r.c[0].sc]));
  const f = n => R.find(r => r[0].indexOf(n) >= 0);
  check('exact pair found', f('Blue Cafe')[1] === '[SIGNUP] Blue Cafe' && f('Blue Cafe')[2] === 100, JSON.stringify(f('Blue Cafe')));
  check('short name (3 letters) found', f('Zed')[1] === '[SIGNUP] Zed', JSON.stringify(f('Zed')));
  check('slightly different name found', f('Sea Mart')[1] === '[SIGNUP] Sea Mart - Male', JSON.stringify(f('Sea Mart')));
  check('unrelated names are NOT offered', !f('Lonely Shop')[1], JSON.stringify(f('Lonely Shop')));
  await p.evaluate(() => { window.hubR105.autoMerge(true); }); await p.waitForTimeout(500);
  check('auto merge does not touch website/signup pairs', (await cnt()) === n0, await cnt());
  await p.evaluate(() => window.hubR105.dupes()); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('#r105Dup [data-r105="ws"]').click()); await p.waitForTimeout(500);
  check('screen shows 4 website rows', (await p.evaluate(() => document.querySelectorAll('#r105Dup .r105-g').length)) === 4);
  check('screen title', /Website/.test(await p.evaluate(() => document.querySelector('#r105Dup h2').textContent)));
  const w = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('#r105Dup .r105-g')].every(e => e.getBoundingClientRect().right <= innerWidth + 1)); check('no overflow on phone', w);
  await p.fill('#r105Dup [data-r280q]', 'zed'); await p.waitForTimeout(200);
  check('search filters the rows', (await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].filter(e => e.style.display !== 'none').length)) === 1);
  await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].find(e => e.style.display !== 'none').querySelector('[data-r105="wsmerge"]').click()); await p.waitForTimeout(900);
  check('merge removed one deal', (await cnt()) === n0 - 1, await cnt());
  const k = await p.evaluate(() => window.hubDeals.deals().list.filter(d => /zed/i.test(d.name)).map(d => ({ n: d.name, s: d.stage, l: (d.links || []).length })));
  check('signup deal kept with ONLY its own HubSpot link and the latest stage', k.length === 1 && /SIGNUP/.test(k[0].n) && k[0].l === 1 && k[0].s === 'Going Live', JSON.stringify(k));
  // merge the "different name" pair by choosing nothing special: Sea Mart
  await p.evaluate(() => window.hubR105.wsMerge()); await p.waitForTimeout(400);
  await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].find(e => /Sea Mart/.test(e.textContent)).querySelector('[data-r105="wsmerge"]').click()); await p.waitForTimeout(900);
  check('second merge works', (await cnt()) === n0 - 2, await cnt());
  await p.reload(); await p.waitForTimeout(5000);
  const lk = await p.evaluate(() => window.hubDeals.deals().list.filter(d => /zed|sea mart/i.test(d.name)).map(d => (d.links || []).join(',')));
  check('after reload still only the kept deal link', lk.every(x => x.split(',').length === 1) && lk.some(x => /4002/.test(x)) && !lk.some(x => /4001|3001/.test(x)), JSON.stringify(lk));
  check('merges survive a reload', (await cnt()) === n0 - 2, await cnt());
  // undo
  const from = await p.evaluate(() => { const M = JSON.parse(localStorage.getItem('deals_v1')).merge || {}; return Object.keys(M); });
  await p.evaluate(k => window.hubDeals.unmerge(k[0]), from); await p.waitForTimeout(400);
  check('undo brings a deal back', (await cnt()) === n0 - 1, await cnt());
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
