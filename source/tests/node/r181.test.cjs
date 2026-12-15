// R181: ticket timer (Start / Pause / Continue later / Finish / Reopen) + ticket type picker + ticket name + report
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
  let F = null; for (const f of p.frames()) { if (await f.$('#qaForm .input-row')) { F = f; } }
  const fe = (fn, a) => F.evaluate(fn, a);
  await fe(() => localStorage.setItem('hub_r266_tkask', '0'));   // R266: these older checks press the buttons without the time pop-up
  await fe(() => { state.shiftStart = '00:00'; state.shiftEnd = '23:59'; saveState(); renderBlocks(); document.querySelector('[data-type="tickets"]').click(); });
  await p.waitForTimeout(600);
  const wait = ms => p.waitForTimeout(ms);
  const set = (n, v) => fe(([n, v]) => { const i = document.querySelector('#qaForm [data-f="' + n + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [n, v]);
  const act = a => fe(a => { document.querySelector('#qaForm [data-tta="' + a + '"]').click(); }, a);
  const btns = () => fe(() => [...document.querySelectorAll('#qaForm .tt-strip [data-tta]')].map(b => b.dataset.tta));
  const tks = () => fe(() => { const o = []; Object.keys(days).forEach(k => Object.keys(days[k].hours || {}).forEach(hk => (days[k].hours[hk].tickets || []).forEach(e => { if (e && e.tid) o.push({ k, hk, e }); }))); return o; });
  const reg = () => fe(() => Object.values(window.__r181.all()));

  // 1. UI is there
  const u = await fe(() => ({ strip: !!document.querySelector('#qaForm .tt-strip'), pk: !!document.querySelector('#qaForm .tt-pk'), b: [...document.querySelectorAll('#qaForm .tt-strip [data-tta]')].map(x => x.dataset.tta) }));
  ck('Ticket form has the timer strip (Start) and the type picker button', u.strip && u.pk && u.b.join() === 'start', u);

  // 2. picker format rules
  const fm = await fe(() => { const f = window.__r181.fmt; return [f({ demo: 1, support: 1 }), f({ 'demo:Physical': 1, 'support:Physical': 1 }), f({ 'demo:Physical': 1, support: 1 }), f({ 'demo:Online': 1, 'support:Online': 1 }), f({ 'demo:Online': 1, 'support:Physical': 1 }), f({ hw: 1 }), f({ 'printer:Online': 1, 'training:Online': 1 }), f({ 'support:AnyDesk': 1 }), f({})]; });
  ck('format [Demo/Support]', fm[0] === '[Demo/Support]', fm);
  ck('format [Physical Demo/Support] (both physical, and sub + main)', fm[1] === '[Physical Demo/Support]' && fm[2] === '[Physical Demo/Support]', fm);
  ck('format [Online Demo/Support]', fm[3] === '[Online Demo/Support]', fm);
  ck('different qualifiers stay in full', fm[4] === '[Online Demo/Physical Support]', fm);
  ck('single / no sub / empty', fm[5] === '[Hardware Delivery]' && fm[7] === '[AnyDesk Support]' && fm[8] === '' && fm[6] === '[Online Printer Setup/Training]', fm);

  // 3. picker UI: open, arrow opens subs, one-click select / unselect, scrollable + fits
  await fe(() => document.querySelector('#qaForm .tt-pk').click()); await wait(200);
  const pp = await fe(() => { const p = document.querySelector('.tt-pop'), r = p.getBoundingClientRect(); return { rows: p.querySelectorAll('.tt-cat').length, main: [...p.querySelectorAll('.tt-cat > .tt-row > span')].map(x => x.textContent), fit: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, ov: getComputedStyle(p).overflowY }; });
  ck('picker lists the 7 main categories and fits the screen, scrollable', pp.rows === 7 && pp.main.join() === 'Demo,Support,Product List,Setup,Hardware Delivery,Printer Setup,Training' && pp.fit && pp.ov === 'auto', pp);
  await fe(() => document.querySelector('.tt-pop [data-ar="support"]').click()); await wait(100);
  const subs = await fe(() => [...document.querySelectorAll('.tt-cat.open .tt-row.sub span')].map(x => x.textContent));
  ck('support arrow opens its 3 sub categories', subs.join() === 'Online Support,Physical Support,AnyDesk Support', subs);
  await fe(() => document.querySelector('.tt-pop [data-c="demo:Online"]') || document.querySelector('.tt-pop [data-ar="demo"]').click()); await wait(100);
  await fe(() => { const a = document.querySelector('.tt-pop [data-ar="demo"]'); if (!document.querySelector('.tt-pop [data-c="demo:Online"]') || !document.querySelector('.tt-cat.open [data-c="demo:Online"]')) a.click(); }); await wait(100);
  await fe(() => document.querySelector('.tt-pop [data-c="demo:Online"]').click()); await wait(100);
  await fe(() => document.querySelector('.tt-pop [data-c="support:Online"]').click()); await wait(100);
  const t1 = await fe(() => document.querySelector('#qaForm [data-f="type"]').value);
  ck('ticking Online Demo + Online Support writes [Online Demo/Support]', t1 === '[Online Demo/Support]', t1);
  await fe(() => document.querySelector('.tt-pop [data-c="support:Online"]').click()); await wait(100);
  const t2 = await fe(() => document.querySelector('#qaForm [data-f="type"]').value);
  ck('one click unticks', t2 === '[Online Demo]', t2);
  await fe(() => document.querySelector('.tt-pop [data-c="demo"]').click()); await wait(100);
  const t3 = await fe(() => ({ v: document.querySelector('#qaForm [data-f="type"]').value, sub: !!document.querySelector('.tt-pop .tt-row.sub.on') }));
  ck('main category replaces its subs', t3.v === '[Demo]' && !t3.sub, t3);
  await fe(() => document.querySelector('.tt-pop [data-c="demo"]').click()); await wait(50);
  await fe(() => document.querySelector('.tt-pop [data-c="demo:Online"]').click()); await wait(100);
  await fe(() => document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))); await wait(100);
  ck('pop-down closes on outside click', await fe(() => !document.querySelector('.tt-pop')));

  // 4. paste a full ticket name into the type box
  await set('deal', '[SIGNUP] Abi'); await set('type', '');
  await fe(() => { const t = document.querySelector('#qaForm [data-f="type"]'); t.value = '[Online Demo] Abi'; t.dispatchEvent(new Event('paste', { bubbles: true })); }); await wait(400);
  const ps = await fe(() => ({ type: document.querySelector('#qaForm [data-f="type"]').value, deal: document.querySelector('#qaForm [data-f="deal"]').value }));
  ck('pasting "[Online Demo] Abi" keeps only [Online Demo] in the type box (deal box keeps its own text)', ps.type === '[Online Demo]' && ps.deal === '[SIGNUP] Abi', ps);
  const nm = await fe(() => window.__r181.name('[Online Demo]', '[SIGNUP] Abi'));
  ck('ticket name = type + deal name without its tag', nm === '[Online Demo] Abi', nm);

  // 5. Start
  await set('desc', ''); await act('start'); await wait(500);
  let r = await reg(); let tk = await tks();
  ck('Start creates one open ticket named [Online Demo] Abi, entry without a note in the current hour', r.length === 1 && r[0].st === 'open' && r[0].name === '[Online Demo] Abi' && tk.length >= 1 && tk[0].e.deal === '[Online Demo] Abi' && !tk[0].e.text, { r: r.map(x => x.name + x.st), tk: tk.map(x => x.e) });
  ck('after Start: Pause + Finish buttons, times shown, form stays', (await btns()).join() === 'pause,finish' && await fe(() => document.querySelector('#qaForm .tt-strip .clk-t b').textContent.length > 2 && document.querySelector('#qaForm [data-f="deal"]').value === '[SIGNUP] Abi'));
  // 6. runs 2 hours already: move start back, tick -> every hour has the entry
  await fe(() => { const t = window.__r181.all(); const id = Object.keys(t)[0]; t[id].s[0].s -= 2 * 3600000 + 600000; window.__r181.tick(); });
  await fe(() => { const t = Object.values(window.__r181.all())[0]; /* force re-sync with prune */ document.querySelector('#qaForm [data-ttc="start"]'); });
  await wait(300);
  tk = await tks(); const hrs = new Set(tk.map(x => x.k + ' ' + x.hk));
  ck('a ticket started 2h10m ago: entries in 3+ hours, all the same tid (counts once per day)', hrs.size >= 3 && new Set(tk.map(x => x.e.tid)).size === 1, { n: hrs.size });
  // 7. note syncs to all hours
  await set('desc', 'Showed the stock module'); await wait(900);
  tk = await tks();
  ck('note typed in Quick Add is on every hour entry', tk.length >= 3 && tk.every(x => x.e.text === 'Showed the stock module'), tk.map(x => x.e.text));
  // 8. pause
  await act('pause'); await wait(400); r = await reg(); const nBefore = (await tks()).length;
  ck('Pause (R185): ticket paused and the form is cleared like Finish', r[0].st === 'paused' && (await btns()).join() === 'start', { st: r[0].st, b: await btns() });
  // R185: the Pause chip check was removed: after Pause the form is cleared, there is no attached ticket strip any more
  // 9. continue later clears the form
  /* R185: Pause already clears the form */ await wait(400);
  const cl = await fe(() => ({ v: [...document.querySelectorAll('#qaForm [data-f]')].map(i => i.value).filter(Boolean), att: localStorage.getItem('hub_r181_att') }));
  ck('Continue later: form cleared like Add, ticket stays paused, entries stay', cl.v.length === 0 && !cl.att && (await reg())[0].st === 'paused' && (await tks()).length === nBefore, cl);
  ck('empty form shows Start only', (await btns()).join() === 'start');
  // 10. type the name again -> Continue + autofill
  await set('deal', '[SIGNUP] Abi'); await set('type', '[Online Demo]'); await wait(500);
  const af = await fe(() => ({ desc: document.querySelector('#qaForm [data-f="desc"]').value, b: [...document.querySelectorAll('#qaForm .tt-strip [data-tta]')].map(x => x.dataset.tta) }));
  ck('name of a paused ticket autofills the note and offers Continue (instead of Start)', af.desc === 'Showed the stock module' && af.b[0] === 'cont', af);
  await act('cont'); await wait(500);
  r = await reg();
  ck('Continue: new part starts, ticket open again, one record', r.length === 1 && r[0].st === 'open' && r[0].s.length === 2, r.map(x => x.s.length + x.st));
  // 11. finish
  await act('finish'); await wait(500);
  r = await reg(); const fin = await fe(() => ({ v: [...document.querySelectorAll('#qaForm [data-f]')].map(i => i.value).filter(Boolean), b: [...document.querySelectorAll('#qaForm .tt-strip [data-tta]')].map(x => x.dataset.tta) }));
  ck('Finish: ticket closed, form cleared', r[0].st === 'closed' && fin.v.length === 0, { st: r[0].st, fin });
  // 12. closed: no autofill / continue, Reopen offered
  await set('deal', '[SIGNUP] Abi'); await set('type', '[Online Demo]'); await wait(500);
  const cz = await fe(() => ({ desc: document.querySelector('#qaForm [data-f="desc"]').value, b: [...document.querySelectorAll('#qaForm .tt-strip [data-tta]')].map(x => x.dataset.tta) }));
  ck('closed ticket: no autofill, no Continue, Start + Reopen', cz.desc === '' && cz.b.join() === 'start,reopen', cz);
  await act('reopen'); await wait(500);
  const ro = await fe(() => ({ b: [...document.querySelectorAll('#qaForm .tt-strip [data-tta]')].map(x => x.dataset.tta), desc: document.querySelector('#qaForm [data-f="desc"]').value }));
  ck('Reopen makes it paused: Continue shows and the note autofills', (await reg())[0].st === 'paused' && ro.b[0] === 'cont' && ro.desc === 'Showed the stock module', ro);
  await act('cont'); await wait(300); await act('finish'); await wait(300);

  // 13. report: Ticket time, multi-day with per-day + total
  const rep = await fe(() => { const t = Object.values(window.__r181.all())[0]; const d0 = new Date(); d0.setDate(d0.getDate() - 1); d0.setHours(10, 0, 0, 0); const a = d0.getTime(); t.s = [{ s: a, e: a + 3600000 }, { s: a + 86400000, e: a + 86400000 + 1800000 }]; const k0 = dKeyT(a), k1 = dKeyT(a + 86400000); function dKeyT(ms) { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } return { L: window.ticketTimeLines([k1]), k0 }; });
  ck('report has a Ticket time section with each day and the total', rep.L[0] === 'Ticket time' && /total 1h 30m over 2 days/.test(rep.L[1]) && rep.L.length === 4 && /1h 00m/.test(rep.L[2]) && /30m/.test(rep.L[3]), rep);
  const rp = await fe(() => { renderReport(); return document.getElementById('reportPreview').textContent; });
  ck('Day End report text contains the Ticket time section', /Ticket time\n  • \[Online Demo\] Abi/.test(rp), rp.slice(-300));

  // 14. normal Add: type picked -> entry named with the deal name
  await set('deal', '[SIGNUP] Zed'); await set('type', '[Support]'); await set('desc', 'Printer issue'); await fe(() => document.querySelector('#qaAdd').click()); await wait(500);
  const ad = await fe(() => { const o = []; Object.values(state.hours).forEach(h => (h.tickets || []).forEach(e => { if (e && e.deal === '[Support] Zed') o.push(e); })); return o; });
  ck('normal Add with a picked type: ticket name [Support] Zed, text = description', ad.length === 1 && ad[0].text === 'Printer issue', ad);
  ck('no page errors', errs.length === 0, errs);
  console.log('FAILS ' + fails); await b.close();
})();
