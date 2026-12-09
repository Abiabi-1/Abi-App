// Round 162: duplicate finder ignores the [SIGNUP]/[WEBSITE] tag, never chains, is fast, merges, and merges obvious duplicates into the most recent deal.
// Usage: node r162.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const LK = id => 'https://app-na2.hubspot.com/contacts/6294249/record/0-3/' + id;
const W = ['Alpha', 'Bravo', 'Cedar', 'Delta', 'Ember', 'Fjord', 'Garnet', 'Harbor', 'Indigo', 'Jasper', 'Kestrel', 'Lagoon', 'Meadow', 'Nimbus', 'Onyx', 'Pebble', 'Quartz', 'Raven', 'Saffron', 'Tundra'];
const TAGS = ['SIGNUP', 'WEBSITE', 'VISIT', 'ONLINE'];
const man = [];
for (let i = 0; i < 1500; i++) man.push({ id: 'm' + i, name: '[' + TAGS[i % 4] + '] ' + W[i % 20] + ' ' + W[(i * 7 + 3) % 20] + ' ' + String.fromCharCode(97 + i % 26) + String.fromCharCode(97 + (i / 26 | 0) % 26) + String.fromCharCode(97 + (i / 676 | 0)) + ' Store', number: LK(60000000000 + i), pipeline: 'sales', stage: 'Lead', ts: 1000 + i });
// real duplicates
man.push({ id: 'd1', name: 'Real Shop One', number: LK(71000000001), pipeline: 'sales', stage: 'Lead', ts: 1 });
man.push({ id: 'd2', name: 'real shop one', number: LK(71000000001) + '/', pipeline: 'sales', stage: 'Going Live', ts: 2 });            // same link, trailing slash, newer
man.push({ id: 'd3', name: '[SIGNUP] Fresh Four', number: '', pipeline: 'sales', stage: 'Lead', ts: 3 });
man.push({ id: 'd4', name: 'SIGNUP] Fresh Four', number: '', pipeline: 'sales', stage: 'Demo Completed', ts: 9 });                 // broken tag, newer
man.push({ id: 'd5', name: '[WEBSITE] Same Name Co', number: LK(72000000001), pipeline: 'sales', stage: 'Lead', ts: 5 });
man.push({ id: 'd6', name: '[SIGNUP] Same Name Co', number: LK(72000000002), pipeline: 'sales', stage: 'Lead', ts: 6 });          // other tag: ask, never auto
man.push({ id: 'd7', name: 'Alpha Mart Traders', number: LK(73000000001), pipeline: 'sales', stage: 'Lead', ts: 7 });
man.push({ id: 'd8', name: 'Zeta Hardware Supplies', number: LK(73000000001), pipeline: 'sales', stage: 'Lead', ts: 8 });         // same link, unrelated names: ask
man.push({ id: 'd9', name: LK(74000000001), number: LK(74000000001), pipeline: 'sales', stage: 'Lead', ts: 9 });                    // named with its own link
man.push({ id: 'd10', name: 'Ableon Investments Pvt Ltd', number: LK(74000000001), pipeline: 'sales', stage: 'Lead', ts: 10 });
const MAN = JSON.stringify({ manual: man });
const days = JSON.stringify({ v: 6, days: {
  '2026-11-10': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 'e1', deal: 'Old Day Deal', number: LK(75000000001), notes: 'n', stage: 'Lead' }] } } },
  '2026-11-20': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 'e2', deal: 'Old Day Deal', number: LK(75000000001), notes: 'n', stage: 'Interested' }] } } } } });
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a.days); localStorage.setItem('deals_v1', a.man); }, arg: { days, man: MAN } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  const r = await p.evaluate(() => { const t0 = performance.now(); const G = window.hubR105.dupGroups(); const ms = performance.now() - t0; return { ms, n: G.length, big: Math.max(0, ...G.map(g => g.deals.length)), g: G.map(g => ({ l: g.label, o: g.obvious, d: g.deals.map(d => d.name + '|' + d.key) })) }; });
  check('finder is fast on 1,500+ deals', r.ms < 3000, r.ms);
  check('no giant group (tags are ignored)', r.big <= 4, r.big);
  const has = (needle) => r.g.find(g => g.d.some(x => x.indexOf(needle) === 0));
  const g1 = has('Real Shop One') || has('real shop one'); check('same link (slash / case) found and obvious; newest kept first', g1 && g1.o && /d2$/.test(g1.d[0]), JSON.stringify(g1));
  const g2 = has('[SIGNUP] Fresh Four'); check('broken tag "SIGNUP]" is the same deal, obvious, newest first', g2 && g2.o && /d4$/.test(g2.d[0]), JSON.stringify(g2));
  const g3 = has('[WEBSITE] Same Name Co'); check('same name with another tag is found but NOT obvious', g3 && !g3.o && g3.l === 'Same name', JSON.stringify(g3));
  const g4 = has('Alpha Mart Traders'); check('same link but unrelated names is found but NOT obvious', g4 && !g4.o, JSON.stringify(g4));
  const g5 = has('Ableon'); check('a deal named with its own link joins the real name and is obvious', g5 && g5.o && g5.d.length === 2, JSON.stringify(g5));
  const g6 = has('Old Day Deal'); check('one Day End deal with two entries is not a duplicate of itself', !g6);
  check('plain tagged deals are not duplicates of each other', !r.g.some(g => g.d.some(x => /\| m\d+$|\|m\d+$/.test(x)) && g.d.length > 1), JSON.stringify(r.g.filter(g => g.d.some(x => /\|m\d+$/.test(x))).slice(0, 2)));
  const before = await p.evaluate(() => window.hubDeals.deals().list.length);
  const m = await p.evaluate(() => window.hubR105.autoMerge(true));
  const after = await p.evaluate(() => window.hubDeals.deals().list.length);
  check('autoMerge merged the 3 obvious groups (3 deals)', m === 3 && before - after === 3, m + ' ' + before + ' ' + after);
  const st = await p.evaluate(() => { const L = window.hubDeals.deals().list; const f = L.find(d => /fresh four/i.test(d.name)); const rs = L.find(d => /real shop one/i.test(d.name)); return { f: f && f.stage, fn: f && f.name, r: rs && rs.stage }; });
  check('kept deal shows the latest stage', st.f === 'Demo Completed' && st.r === 'Going Live', JSON.stringify(st));
  const again = await p.evaluate(() => window.hubR105.autoMerge(true)); check('second run merges nothing', again === 0, again);
  // undo of one merge is respected, never merged again
  await p.evaluate(() => { const H = JSON.parse(localStorage.getItem('hub_r106_merges') || '[]'); window.hubDeals.unmerge(H.filter(h => h.auto)[0].from); });
  const again2 = await p.evaluate(() => window.hubR105.autoMerge(true)); check('an undone merge is not redone', again2 === 0, again2);
  // manual merge through the screen
  await p.evaluate(() => window.hubR105.dupes()); await p.waitForTimeout(800);
  const gcount = await p.evaluate(() => document.querySelectorAll('#r105Dup .r105-g').length); check('screen lists the groups to check', gcount >= 2, gcount);
  const l0 = await p.evaluate(() => window.hubDeals.deals().list.length);
  await p.evaluate(() => { const b = document.querySelector('#r105Dup [data-r105="merge"]'); b.click(); }); await p.waitForTimeout(1200);
  const l1 = await p.evaluate(() => window.hubDeals.deals().list.length); check('Merge button on the screen merges', l1 < l0, l0 + ' -> ' + l1);
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
