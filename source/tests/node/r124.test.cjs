// Round 124: duplicate finder + merge chain. Usage: node r124.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const HS = n => 'https://app.hubspot.com/contacts/1/deal/' + n;
const D = [ // [name, link]
  ['Alpha One', HS(2000001)], ['Alpha Uno', HS(2000001)],
  ['Beta Bakery', HS(2000002)], ['Beta Treats', 'https://app.hubspot.com/contacts/1/deal/2000002?foo=1#x'],
  ['Gamma Trading', 'https://example.com/p/abc'], ['Gamma Traders', 'http://www.example.com/p/abc/'],
  ['Blue Cafe', HS(2000003)], ['BLUE  café.', HS(2000004)],
  ['The Green Hotel Pvt Ltd', HS(2000005)], ['Green Hotel', HS(2000006)],
  ['Harbour Stores', HS(2000007)], ['Harbuor Stores', HS(2000008)],
  ['Maldives Island Traders', HS(2000009)], ['Maldivez Islnd Traders', HS(2000010)],
  ['Royal Palm Garden Resort', HS(2000011)], ['Royal Palm Resort', HS(2000012)],
  ['Delta Mart', HS(2000013)], ['delta mart', HS(2000014)], ['Delta-Mart', HS(2000015)],
  ['Cafe 2', HS(2000016)], ['Cafe 3', HS(2000017)], ['Branch One', HS(2000018)], ['Branch Two', HS(2000019)], ['Mango Bay', HS(2000020)], ['Mango Hill', HS(2000021)], ['Solo Deal', HS(2000022)]
];
const seed = () => { const k = ymd(new Date()); const tasks = D.map((x, i) => ({ id: 't' + i, deal: x[0], number: x[1], notes: 'n' + i, stage: 'Lead' })); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks, calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp] of [['PC', { width: 1280, height: 900 }], ['phone', { width: 390, height: 820 }]]) {
    const ctx = await H.context(b, { viewport: vp, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    const G = await p.evaluate(() => window.hubR105.dupGroups().map(g => g.deals.map(d => d.name).sort()));
    const has = (...ns) => G.some(g => ns.every(n => g.indexOf(n) >= 0));
    const sep = (a, c) => !G.some(g => g.indexOf(a) >= 0 && g.indexOf(c) >= 0);
    check(name + ': same HubSpot link, different names', has('Alpha One', 'Alpha Uno'), JSON.stringify(G));
    check(name + ': same HubSpot id written with ?query#hash', has('Beta Bakery', 'Beta Treats'));
    check(name + ': same non-HubSpot link written differently', has('Gamma Trading', 'Gamma Traders'));
    check(name + ': case / accents / punctuation', has('Blue Cafe', 'BLUE  café.'));
    check(name + ': "The ... Pvt Ltd" vs plain name', has('The Green Hotel Pvt Ltd', 'Green Hotel'));
    check(name + ': two neighbouring letters swapped', has('Harbour Stores', 'Harbuor Stores'));
    check(name + ': two letters off in a long name', has('Maldives Island Traders', 'Maldivez Islnd Traders'));
    check(name + ': every word of the shorter name is in the longer', has('Royal Palm Garden Resort', 'Royal Palm Resort'));
    check(name + ': three variants of one name in one group', has('Delta Mart', 'delta mart', 'Delta-Mart'));
    check(name + ': different shops are NOT grouped (numbers, other words, solo)', sep('Cafe 2', 'Cafe 3') && sep('Branch One', 'Branch Two') && sep('Mango Bay', 'Mango Hill') && !G.some(g => g.indexOf('Solo Deal') >= 0), JSON.stringify(G));
    // merge chain keeps every entry
    const r = await p.evaluate(() => { const by = n => window.hubDeals.deals().list.filter(d => d.name === n)[0]; const A = by('Harbour Stores'), B = by('Harbuor Stores'), C = by('Maldives Island Traders'); const total = () => window.hubDeals.deals().list.reduce((s, d) => s + d.entries.length, 0), t0 = total(), n0 = window.hubDeals.deals().list.length; window.hubDeals.mergeInto(A.key, B.key); window.hubDeals.mergeInto(B.key, C.key); const L = window.hubDeals.deals().list, c = L.filter(d => d.name === 'Maldives Island Traders')[0]; const X = by('Royal Palm Resort'); window.hubDeals.mergeInto(X.key, A.key); const L2 = window.hubDeals.deals().list, c2 = L2.filter(d => d.name === 'Maldives Island Traders')[0]; return { dn: n0 - L.length, ent: c.entries.length, tot0: t0, tot1: total(), gone: !L.some(d => d.name === 'Harbour Stores' || d.name === 'Harbuor Stores'), dn2: n0 - L2.length, ent2: c2.entries.length }; });
    check(name + ': chain A into B, B into C ends in C with all entries', r.dn === 2 && r.ent === 3 && r.gone && r.tot0 === r.tot1, JSON.stringify(r));
    check(name + ': merging into a merged deal goes to its final deal', r.dn2 === 3 && r.ent2 === 4, JSON.stringify(r));
    const u = await p.evaluate(() => { const by = n => window.hubDeals.deals().list.filter(d => d.name === n)[0]; const before = window.hubDeals.deals().list.length; const k = Object.keys(JSON.parse(localStorage.getItem('deals_v1') || '{}').merge || {}); k.forEach(x => window.hubDeals.unmerge(x)); return { before, after: window.hubDeals.deals().list.length, n: k.length }; });
    check(name + ': undo (unmerge) restores every deal', u.after === u.before + 3, JSON.stringify(u));
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
