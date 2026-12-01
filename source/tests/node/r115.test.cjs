// Round 115: second copy in IndexedDB, wipe detection + restore, intentional delete not restored, persist, install. Usage: node r100.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const days = n => { const o = {}; for (let i = 0; i < n; i++) { const d = new Date(Date.now() - i * 864e5), k = ymd(d); o[k] = { date: k, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 't' + i, deal: 'Keep ' + i, number: '', notes: 'n', stage: 'Interested' }], calls: [], whatsapp: [], tickets: [], other: [] } } }; } return JSON.stringify({ v: 6, days: o }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp] of [['PC', { width: 1280, height: 900 }], ['phone', { width: 390, height: 820 }]]) {
    const ctx = await H.context(b, { viewport: vp, init: { fn: () => { try { window.__persistCalls = 0; const st = { persist: async () => { window.__persistCalls++; window.__persisted = true; return true; }, persisted: async () => !!window.__persisted, estimate: async () => ({ usage: 1048576, quota: 104857600 }) }; Object.defineProperty(navigator, 'storage', { value: st, configurable: true }); } catch (e) {} window.addEventListener('beforeinstallprompt', () => {}); } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2000); }
    await p.waitForFunction(() => window.hubStorage && window.hubBackup && window.hubShow, null, { timeout: 25000 }); await p.waitForTimeout(1200);
    const id1 = await p.evaluate(() => localStorage.getItem('hub_install_id'));
    check(name + ': first start creates the install marker', /^i/.test(id1 || ''), id1);
    check(name + ': the app asked the browser to keep the data (persist)', await p.evaluate(() => window.__persistCalls >= 1 || window.__persisted === true));
    // put real data in, make the second copy
    await p.evaluate(d => { localStorage.setItem('dayEndReport_v6', d); }, days(30));
    const ok = await p.evaluate(() => window.hubStorage.mirror(true));
    const inf = await p.evaluate(() => window.hubStorage.info());
    check(name + ': a second copy is made (latest + fullest) with the 30 entries', ok && inf.latest && inf.latest.entries === 30 && inf.best && inf.best.entries === 30, JSON.stringify(inf.latest));
    // an empty state never replaces it
    await p.evaluate(() => { localStorage.setItem('dayEndReport_v6', JSON.stringify({ v: 6, days: {} })); ['followTasks_v1', 'dealsTracker_v1', 'crm_v1'].forEach(k => localStorage.removeItem(k)); });
    const okEmpty = await p.evaluate(() => window.hubStorage.mirror(true));
    const inf2 = await p.evaluate(() => window.hubStorage.info());
    check(name + ': an empty state is not copied over a copy that holds data', okEmpty === false && inf2.latest.entries === 30, JSON.stringify([okEmpty, inf2.latest]));
    // --- deliberate delete (marker stays): reload must NOT bring the days back
    await p.reload(); await p.waitForTimeout(3500); await p.waitForFunction(() => window.hubStorage, null, { timeout: 20000 });
    const afterDel = await p.evaluate(() => { try { return Object.keys(JSON.parse(localStorage.getItem('dayEndReport_v6') || '{}').days || {}).length; } catch (e) { return -1; } });
    check(name + ': a deliberate delete of all days is NOT restored on reload', afterDel === 0, afterDel);
    // --- real wipe: normal storage cleared, IndexedDB copy stays
    await p.evaluate(d => { localStorage.setItem('dayEndReport_v6', d); }, days(30)); await p.evaluate(() => window.hubStorage.mirror(true));
    await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await p.reload(); await p.waitForTimeout(1500);
    await p.waitForFunction(() => window.hubStorage && localStorage.getItem('hub_install_id') && Object.keys(JSON.parse(localStorage.getItem('dayEndReport_v6') || '{"days":{}}').days || {}).length === 30, null, { timeout: 25000 }).catch(() => {});
    const back = await p.evaluate(() => ({ n: Object.keys(JSON.parse(localStorage.getItem('dayEndReport_v6') || '{"days":{}}').days || {}).length, id: localStorage.getItem('hub_install_id'), at: localStorage.getItem('hub_restored_at') }));
    check(name + ': after the browser clears storage, the data comes back from the second copy (30 days) and the marker is the same', back.n === 30 && back.id === id1 && !!back.at, JSON.stringify(back));
    await p.waitForTimeout(5000);
    check(name + ': a notice says the data was restored', await p.evaluate(() => !!document.getElementById('nt-hubwipe')));
    check(name + ': no reload loop (one restore only)', await p.evaluate(() => sessionStorage.getItem('hub_restore_done') === '1'));
    // --- Settings card
    await p.evaluate(() => window.hubSettings.open()); await p.waitForTimeout(1200);
    await p.waitForFunction(() => document.getElementById('r115Card') && /Data protection/.test(document.getElementById('r115Card').textContent), null, { timeout: 12000 }).catch(() => {});
    const card = await p.evaluate(() => { const c = document.getElementById('r115Card'); return c ? c.textContent.replace(/\s+/g, ' ') : ''; });
    check(name + ': Settings shows protection status, the second copy time and the restore button', /Data protection/.test(card) && /Protected from clearing: yes/.test(card) && /Second copy on this device/.test(card) && /Restore from the second copy/.test(card), card.slice(0, 200));
    // --- install
    await p.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = () => { window.__prompted = 1; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); });
    await p.waitForFunction(() => document.querySelector('#r115Card [data-r106=rinstall]'), null, { timeout: 15000 }).catch(() => {});
    const hasBtn = await p.evaluate(() => !!document.querySelector('#r115Card [data-r106=rinstall]'));
    await p.evaluate(() => { const b = document.querySelector('#r115Card [data-r106=rinstall]'); if (b) b.click(); }); await p.waitForTimeout(500);
    check(name + ': Install app button appears when the browser offers it and starts the install', hasBtn && await p.evaluate(() => window.__prompted === 1), hasBtn);
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
