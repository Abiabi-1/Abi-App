// R332: Notes only filter in Search. Fake cloud only. No contact data in test notes.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp, init: { fn: () => { if (localStorage.getItem('__s332')) return; localStorage.setItem('__s332', '1');
      const day = { hours: { '10': {
        tasks: [{ deal: 'Alpha Deal', notes: 'Customer can\u2019t login after reset', stage: 'Interested' }, { deal: 'Login Cafe', notes: 'asked about price' }],
        calls: ['Beta Shop: printer   not working again'],
        whatsapp: [{ deal: 'Gamma', reason: 'Wants a log in guide' }],
        tickets: [{ deal: 'Delta', number: 'https://app.hubspot.com/contacts/1/record/0-3/99', reason: 'Sync is slow' }] } } };
      localStorage.setItem('dayEndReport_v6', JSON.stringify({ v: 6, days: { '2026-12-10': day } }));
    } } });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x && (x.message || x)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
    await p.evaluate(() => window.hubShow('dashboard')); await p.waitForTimeout(1500);
    const tag = vp.width + 'px ';
    await p.evaluate(() => { localStorage.setItem('tickets_v1', JSON.stringify({ v: 1, tickets: [{ no: 5, subject: 'Receipts', desc: 'Receipt printer not working', notes: [{ text: 'tried a new cable' }] }] })); localStorage.setItem('followTasks_v1', JSON.stringify({ tasks: [{ id: 't1', title: 'Call back', notes: 'ask if login works now' }] })); });
    const run = async (q, on) => p.evaluate(async ([q, on]) => {
      localStorage.setItem('tickets_v1', JSON.stringify({ v: 1, tickets: [{ no: 5, subject: 'Receipts', desc: 'Receipt printer not working', notes: [{ text: 'tried a new cable' }] }] })); localStorage.setItem('followTasks_v1', JSON.stringify({ tasks: [{ id: 't1', title: 'Call back', notes: 'ask if login works now' }] }));
      localStorage.setItem('hub_r332_notes', on ? '1' : '0'); document.querySelectorAll('.tc-ov').forEach(x => x.remove());
      window.hubSearch.open(); await new Promise(r => setTimeout(r, 150));
      const i = document.getElementById('gsQ'); i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 150));
      const rows = [...document.querySelectorAll('#gsR .gs-r')].map(x => x.textContent);
      const bar = !!document.querySelector('.r332-bar button'); const on2 = document.querySelector('.r332-bar button')?.classList.contains('on');
      const marks = [...document.querySelectorAll('#gsR mark')].map(x => x.textContent);
      const ov = document.querySelector('.tc-modal'); const r = ov.getBoundingClientRect();
      return { rows, bar, on2, marks, w: r.width, over: ov.scrollWidth > ov.clientWidth + 2, n: (document.querySelector('.r332-n') || {}).textContent };
    }, [q, on]);
    let r = await run('login', true);
    ck(tag + 'button present + on', r.bar && r.on2, r);
    ck(tag + '"login" finds the 2 notes with that word (day note, task note), not deal name Login Cafe', r.rows.length === 2 && r.rows.every(t => !/Login Cafe/.test(t) || /price/.test(t) === false), r.rows);
    ck(tag + 'match highlighted, no overflow', r.marks.length >= 2 && !r.over, r);
    r = await run('can\'t login', true);
    ck(tag + 'straight quote finds curly quote note', r.rows.length === 1 && /Alpha Deal/.test(r.rows[0]), r.rows);
    r = await run('not working', true);
    ck(tag + 'spaces collapse; call + ticket description', r.rows.length === 2, r.rows);
    r = await run('log in', true);
    ck(tag + '"log in" is exact: only the WhatsApp reason', r.rows.length === 1 && /Gamma/.test(r.rows[0]), r.rows);
    r = await run('sync is', true);
    ck(tag + 'ticket-section entry reason found', r.rows.length === 1 && /Delta/.test(r.rows[0]), r.rows);
    r = await run('Alpha Deal', true);
    ck(tag + 'deal names are NOT matched in notes mode', r.rows.length === 0, r.rows);
    r = await run('cable', true);
    ck(tag + 'ticket note found', r.rows.length === 1, r.rows);
    r = await run('Alpha Deal', false);
    ck(tag + 'filter off = old search still finds the deal', r.rows.length >= 1 && !r.on2, r);
    ck(tag + 'no page errors', errs.length === 0, errs);
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
