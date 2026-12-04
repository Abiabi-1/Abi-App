// Round 144: privacy of the shipped file, the switch-lag caches, and the two data-loss paths.
// Usage: node r144.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const fs = require('fs'), path = require('path');
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

const seedDays = () => {
  const NAMES = ['Island Mart','Reef Supplies','Blue Lagoon Cafe','Coral Bakery','Atoll Traders'];
  const STAGES = ['Lead','Interested','Demo','Closed Won All','Closed Lost'];
  const days = {}, d0 = new Date(2026,3,1);
  for (let k=0;k<120;k++){ const d=new Date(d0.getTime()+k*86400000); if(d.getDay()===5) continue;
    const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const hours={};
    for(let h=9;h<14;h++){ const hk=String(h).padStart(2,'0')+':00'; hours[hk]={tasks:[],calls:[],whatsapp:[],tickets:[],other:[]};
      for(let j=0;j<3;j++) hours[hk].tasks.push({ text:'[SIGNUP] '+NAMES[(k+j)%NAMES.length]+' '+(k*10+j),
        deal: NAMES[(k+j)%NAMES.length]+' '+(k*10+j), stage: STAGES[(k+j)%STAGES.length],
        number:'https://app.hubspot.com/contacts/1/deal/'+(7000000+((k*10+j)%300)), ts:d.getTime() }); }
    days[key]={shiftStart:'09:00',shiftEnd:'21:00',hours}; }
  localStorage.setItem('dayEndReport_v6', JSON.stringify({v:6,days}));
};

async function open(ctx, init) {
  const p = await ctx.newPage(); p.__e = [];
  p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const skip = p.getByText('Use this device only for now');
  if (await skip.count()) { await skip.first().click().catch(()=>{}); await p.waitForTimeout(2500); }
  return p;
}

(async () => {
  // ===== A: the shipped file carries no contact data =====
  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  const phones = (html.match(/\+?960[- ]?\d{3}[- ]?\d{4}/g) || []).filter(x => !/555[- ]?0000/.test(x));
  check('A1. the built file has no phone numbers', phones.length === 0, JSON.stringify(phones.slice(0,5)));
  check('A2. the built file does not name the product', !/Ewity/.test(html));
  check('A3. the built file has no customer e-mail addresses',
    !/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(com|mv|net|org)\b/.test(html.replace(/you@example\.com/g,'')));
  const names = ['Nice and Spice','AL KANZ','Stark Point','Toys City','Rankolhaa','Mithachara','Orchid','GOMeal','MANAROSA'];
  check('A4. the built file names no real customers', names.every(n => html.indexOf(n) < 0),
    names.filter(n => html.indexOf(n) >= 0).join(','));

  const br = await H.chromium.launch();

  // ===== B: the caches that cut the switch lag =====
  {
    const ctx = await H.context(br, { viewport: { width: 1280, height: 900 }, init: { fn: seedDays } });
    const p = await open(ctx);
    await p.evaluate(() => {
      window.__k = {}; window.__p = 0;
      const g = Storage.prototype.getItem;
      Storage.prototype.getItem = function (k) { window.__k[k] = (window.__k[k]||0)+1; return g.call(this, k); };
      const jp = JSON.parse; JSON.parse = function (s) { window.__p++; return jp.apply(this, arguments); };
    });
    await p.evaluate(() => { window.__k = {}; window.__p = 0;
      const b = document.querySelector('#tabScroll .tab[data-t="dealboard"]'); if (b) b.click(); });
    await p.waitForTimeout(2200);
    const m = await p.evaluate(() => ({ off: window.__k['hub_r101_off']||0, days: window.__k['dayEndReport_v6']||0, parses: window.__p }));
    // before this round one switch into the Deals board read hub_r101_off 268,640 times
    check('B1. the days-off setting is not read thousands of times for one switch', m.off < 500, JSON.stringify(m));
    check('B2. the day history is not parsed once per read', m.parses < 50000, JSON.stringify(m));

    // the memoised helpers must agree with a plain recomputation
    const same = await p.evaluate(() => {
      const outs = [];
      const cases = ['Island Mart 7','','https://app.hubspot.com/contacts/1/deal/7000123','Blue Lagoon Cafe','x',null,'  Mixed Case  '];
      cases.forEach(c => { outs.push([String(dmName(c)), String(dmNum(c))]); outs.push([String(dmName(c)), String(dmNum(c))]); });
      const plainName = s => { const k = String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]/g,''); return k.length>=2?k:''; };
      const plainNum  = n => { const d = String(n==null?'':n).replace(/\D/g,''); return d.length>=6?d.slice(-7):''; };
      const ok = cases.every(c => dmName(c) === plainName(c) && dmNum(c) === plainNum(c));
      const stable = outs.every((o,i) => i%2===1 ? (o[0]===outs[i-1][0] && o[1]===outs[i-1][1]) : true);
      const ts = (tsOf('2026-04-02','10:00',3) === Date.parse('2026-04-02T10:00:00')+3);
      return { ok, stable, ts };
    });
    check('B3. the memoised name and number keys match a plain recomputation', same.ok === true, JSON.stringify(same));
    check('B4. they return the same answer when asked twice', same.stable === true, JSON.stringify(same));
    check('B5. tsOf still returns the parsed time plus the index', same.ts === true, JSON.stringify(same));

    // changing the days-off setting must be seen at once, not served from the cache
    const off = await p.evaluate(() => {
      const before = window.hubOff.days().slice();
      window.hubOff.set([0, 6]);
      const after = window.hubOff.days().slice();
      const sunday = window.hubOff.isOff(new Date('2026-04-05T12:00:00'));  // a Sunday
      window.hubOff.set(before);
      return { before, after, sunday, restored: window.hubOff.days() };
    });
    check('B6. a change to the days-off setting is picked up immediately',
      JSON.stringify(off.after) === '[0,6]' && off.sunday === true && JSON.stringify(off.restored) === JSON.stringify(off.before), JSON.stringify(off));
    const mutated = await p.evaluate(() => { const a = window.hubOff.days(); a.push(99); return window.hubOff.days().indexOf(99) < 0; });
    check('B7. a caller that edits the returned list cannot corrupt the cache', mutated === true);
    check('B8. no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }

  // ===== C: the Won Deals page must not delete rows it cannot read =====
  {
    const ctx = await H.context(br, { viewport: { width: 1280, height: 900 }, init: { fn: () => {
      const rows = [];
      for (let i=0;i<390;i++) rows.push({ id:'d'+i, name:'Island Mart '+i, stage:'Closed Won All', ts: Date.now() });
      localStorage.setItem('dealsTracker_v1', JSON.stringify(rows));
      localStorage.setItem('__seed', JSON.stringify(rows).length);
    }}});
    const p = await open(ctx);
    const r = await p.evaluate(() => ({ len: (localStorage.getItem('dealsTracker_v1')||'').length, seed: +localStorage.getItem('__seed'),
                                        n: (JSON.parse(localStorage.getItem('dealsTracker_v1')||'[]')||[]).length }));
    check('C1. tracker rows in an older shape are not wiped on load', r.n === 390, JSON.stringify(r));
    check('C2. they are written back byte for byte', r.len === r.seed, JSON.stringify(r));
    await ctx.close();
  }

  // ===== D: a row the page does understand still saves normally =====
  {
    const ctx = await H.context(br, { viewport: { width: 1280, height: 900 }, init: { fn: () => {
      localStorage.setItem('dealsTracker_v1', JSON.stringify([
        { id:'keep1', deal:'Reef Supplies 1', stage:'Closed Won All', day:'2026-04-02', ts: Date.now() },
        { id:'odd1',  name:'No deal field',   stage:'Closed Won All', ts: Date.now() }]));
    }}});
    const p = await open(ctx);
    const r = await p.evaluate(() => {
      const a = JSON.parse(localStorage.getItem('dealsTracker_v1')||'[]');
      return { n: a.length, hasKeep: a.some(x=>x.id==='keep1'), hasOdd: a.some(x=>x.id==='odd1') };
    });
    check('D1. a readable row and an unreadable one both survive together', r.hasKeep && r.hasOdd, JSON.stringify(r));
    check('D2. no page errors on the Won Deals page', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }

  // ===== E: when both sides changed, neither is discarded =====
  {
    const ctx = await H.context(br, { viewport: { width: 1280, height: 900 }, init: { fn: () => {
      localStorage.setItem('hub_synced_v1','1');
      localStorage.setItem('dayEndReport_v6', JSON.stringify({ v:6, days: { '2026-04-02': { shiftStart:'09:00', shiftEnd:'21:00',
        hours: { '10:00': { tasks:[{ id:'t1', deal:'Coral Bakery 9', stage:'Closed Won All', text:'won', ts: Date.now() }], calls:[], whatsapp:[], tickets:[], other:[] } } } } }));
      localStorage.setItem('dealsTracker_v1', JSON.stringify([
        { id:'tr1', deal:'Tracker Only Deal', stage:'Closed Won All', day:'2026-04-03', ts: Date.now() }]));
    }}});
    const p = await open(ctx);
    const r = await p.evaluate(() => {
      try { syncNow('day'); } catch (e) { return { err: String(e) }; }
      const a = JSON.parse(localStorage.getItem('dealsTracker_v1')||'[]');
      return { names: a.map(x=>x.deal), n: a.length };
    });
    check('E1. a deal held only in the tracker is not dropped when both sides changed',
      !!r.names && r.names.indexOf('Tracker Only Deal') >= 0, JSON.stringify(r));
    check('E2. the deal from the day history is still there',
      !!r.names && r.names.indexOf('Coral Bakery 9') >= 0, JSON.stringify(r));
    await ctx.close();
  }

  await br.close();
  console.log('FAILS ' + fails);
  process.exit(fails ? 1 : 0);
})();
