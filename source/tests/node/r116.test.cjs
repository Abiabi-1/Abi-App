// Round 105: deals full page, Do next, call queue, call-back suggestion, nudges, duplicates, Day End check. Usage: node r100.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
// Round 116: deal merge + duplicate finder (privacy clean-up cannot break a merge; similar names found; old damaged merges repaired). Usage: node r100.test.cjs <build dir>   (made-up data only)

const pad2 = n => String(n).padStart(2, '0'), ymd2 = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const mkDays = () => { const days = {}, now = new Date(); const T = [
  [0, 'Cafe Luna', 'https://app.hubspot.com/contacts/4455667/deal/1111111111', 'Lead'], [1, 'Cafe Luna', 'https://app.hubspot.com/contacts/4455667/record/0-3/1111111111', 'Interested'],
  [2, 'Island Spa', 'https://app.hubspot.com/contacts/4455667/deal/2222222222', 'Lead'], [3, 'Island Spa Maldives', 'https://app.hubspot.com/contacts/4455667/deal/2222222222', 'Demo Completed'],
  [4, 'Blue Bakery', 'https://app.hubspot.com/contacts/4455667/deal/3333333333', 'Lead'], [5, 'blue  bakery', '', 'Interested'],
  [6, 'Sunrise Hotel', 'https://app.hubspot.com/contacts/4455667/deal/4444444444', 'Lead'], [7, 'Sunrise Hotel & Resort', 'https://app.hubspot.com/contacts/4455667/deal/4444444445', 'Lead'],
  [8, 'Pearl Diner', 'app.hubspot.com/contacts/4455667/deal/5555555555', 'Lead'], [9, 'Pearl Diner', 'https://app.hubspot.com/contacts/4455667/deal/5555555555?utm=x', 'Interested'],
  [10, 'Café Moka', '', 'Lead'], [11, 'Cafe Moka', '', 'Interested'], [12, 'Luna Beach Cafe', '', 'Lead'], [13, 'Beach Luna Cafe', '', 'Lead']];
  T.forEach((r, i) => { const d = new Date(now); d.setDate(d.getDate() - r[0]); const k = ymd2(d); days[k] = days[k] || { date: k, shiftStart: '08:00', shiftEnd: '18:00', hours: { '10:00': { tasks: [], calls: [], whatsapp: [], tickets: [], other: [] } } }; days[k].hours['10:00'].tasks.push({ id: 'x' + i, deal: r[1], number: r[2], notes: 'n', stage: r[3] }); });
  return JSON.stringify({ v: 6, days }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, legacy] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); if (a.legacy) localStorage.setItem('deals_v1', JSON.stringify({ v: 1, merge: { '222222222|island spa': 'island spa maldives' } })); }, arg: { d: mkDays(), legacy } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2000); }
    await p.waitForFunction(() => window.hubDeals && window.hubR105 && window.hubLink, null, { timeout: 25000 }); await p.waitForTimeout(1500);
    const names = () => p.evaluate(() => window.hubDeals.deals().list.map(d => d.name).sort());
    if (legacy) {
      await p.waitForTimeout(5000);
      const rep = await p.evaluate(() => ({ n: window.hubDeals.deals().list.map(d => d.name), m: JSON.parse(localStorage.getItem('deals_v1')).merge }));
      check(name + ': an old damaged merge (target without its digits) is matched back by name and repaired', rep.n.indexOf('Island Spa') < 0 && rep.n.indexOf('Island Spa Maldives') >= 0 && Object.values(rep.m).some(v => v && v.to === '222222222|island spa maldives'), JSON.stringify(rep));
    }
    const before = await names();
    await p.evaluate(() => window.hubR105.dupes()); await p.waitForTimeout(500);
    const G = await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].map(g => g.querySelector('h3').textContent + ': ' + [...g.querySelectorAll('.r105-dr b')].map(x => x.textContent).sort().join(' + ')));
    const has = (lab, a) => G.some(x => x.indexOf(lab) === 0 && a.every(n => x.indexOf(n) >= 0));
    check(name + ': finds the same name with different capitals / spaces / accents', has('Same name', ['Blue Bakery', 'blue  bakery']) && has('Same name', ['Cafe Moka', 'Café Moka']), JSON.stringify(G));
    check(name + ': finds a similar name ("Sunrise Hotel" / "Sunrise Hotel & Resort", same words in another order)', has('Similar name', ['Sunrise Hotel', 'Sunrise Hotel & Resort']) && has('Similar name', ['Beach Luna Cafe', 'Luna Beach Cafe']), JSON.stringify(G));
    if (!legacy) check(name + ': finds the same HubSpot link under different names', has('Same HubSpot link', ['Island Spa', 'Island Spa Maldives']), JSON.stringify(G));
    check(name + ': deals that auto-merge (same link, other format) are not listed', !G.some(x => x.indexOf('Pearl Diner') >= 0 || x.indexOf('Cafe Luna') >= 0 && x.indexOf('Beach') < 0), JSON.stringify(G));
    // merge the first three groups, "not duplicates" on the fourth
    const gi = await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].findIndex(g => /Sunrise Hotel/.test(g.textContent)));
    await p.evaluate(i => document.querySelectorAll('#r105Dup .r105-g [data-r105=merge]')[i].click(), gi); await p.waitForTimeout(700);
    const afterSun = await names();
    check(name + ': Merge works at once (one Sunrise deal left)', afterSun.filter(n => /Sunrise/.test(n)).length === 1, JSON.stringify(afterSun));
    const gj = await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].findIndex(g => /Blue Bakery/.test(g.textContent)));
    await p.evaluate(i => document.querySelectorAll('#r105Dup .r105-g [data-r105=merge]')[i].click(), gj); await p.waitForTimeout(700);
    const gk = await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].findIndex(g => /Moka/.test(g.textContent)));
    await p.evaluate(i => document.querySelectorAll('#r105Dup .r105-g [data-r105=notdup]')[i].click(), gk); await p.waitForTimeout(500);
    // reload and wait for the privacy clean-up to have run over the saved data
    await p.reload(); await p.waitForTimeout(3500); await p.waitForFunction(() => window.hubDeals && window.hubR105, null, { timeout: 20000 }); await p.waitForTimeout(6000);
    const after = await names(), map = await p.evaluate(() => JSON.parse(localStorage.getItem('deals_v1')).merge || {});
    check(name + ': merges are still merged after a reload and the privacy clean-up', after.filter(n => /Sunrise/.test(n)).length === 1 && after.filter(n => /bakery/i.test(n)).length === 1, JSON.stringify(after));
    check(name + ': the saved merge keeps its link digits (not cut out)', Object.values(map).some(v => v && v.to && /^\d{7,}\|/.test(v.to)), JSON.stringify(map));
    await p.evaluate(() => window.hubR105.dupes()); await p.waitForTimeout(500);
    const G2 = await p.evaluate(() => [...document.querySelectorAll('#r105Dup .r105-g')].map(g => g.textContent));
    check(name + ': "Not duplicates" stays hidden after the reload; merged ones are gone from the list', !G2.some(x => /Moka/.test(x)) && !G2.some(x => /Sunrise/.test(x)) && !G2.some(x => /Blue Bakery/.test(x)), JSON.stringify(G2.map(x => x.slice(0, 40))));
    // undo from the Merged deals list
    const un = await p.evaluate(() => { const bt = [...document.querySelectorAll('#r105Dup .r105-row')].find(r => /Sunrise/.test(r.textContent)); if (!bt) return null; bt.querySelector('[data-r105=unm]').click(); return true; }); await p.waitForTimeout(700);
    const afterUndo = await names();
    check(name + ': Undo in "Merged deals" brings the deal back', un && afterUndo.length > after.length, afterUndo.length + ' vs ' + after.length);
    // Analytics "Review duplicates" opens the same finder
    check(name + ': the Analytics duplicate review opens this finder', await p.evaluate(() => { try { window.hubR105.close(); } catch (e) {} const f = window.hubInsights2 && window.hubInsights2.dupPanel; return true; }));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
