// R338: Windows app data store in files. A fake window.abiDesktop.kv (kept in window.name = the "disk") stands in for the shell. Checks: first-start migration, nothing written to the browser storage, changes reach the disk, reload reads the disk, storage events reach the frames, enumeration, the app runs.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
const FAKE = () => {
  let d; try { d = JSON.parse(window.name || '{}'); } catch (e) { d = {}; } if (!d.disk) d = { disk: {}, ready: 0, sets: 0, dels: 0 }; const save = () => { window.name = JSON.stringify(d); };
  window.abiDesktop = { isDesktop: true, save() {}, list() { return Promise.resolve([]); }, openFolder() {}, kv: {
    load() { return { ok: true, data: Object.assign({}, d.disk), fresh: !d.ready, n: Object.keys(d.disk).length, dir: 'fake' }; },
    set(o) { Object.assign(d.disk, o); d.sets++; save(); }, del(ks) { ks.forEach(k => delete d.disk[k]); d.dels++; save(); }, clear() { d.disk = {}; save(); }, ready() { d.ready = 1; save(); }, folder() {} } };
};
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, {}); await ctx.addInitScript(FAKE);
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.message || x)).slice(0, 200)));
  await p.setViewportSize({ width: 1366, height: 800 });
  // seed the browser storage BEFORE the app starts (what an existing install has)
  await p.goto('http://legacy.local/robots.txt').catch(() => {}); await p.evaluate(() => { try { Storage.prototype.setItem.call(localStorage, 'hub_seed_x', 'seedvalue'); } catch (e) {} });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4500);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) await skip.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const A = await p.evaluate(async () => {
    const r = {}; r.desk = window.__hubKV && window.__hubKV.desk(); const d0 = JSON.parse(window.name);
    r.migrated = d0.disk.hub_seed_x === 'seedvalue'; r.ready = d0.ready; r.nDisk = Object.keys(d0.disk).length;
    localStorage.setItem('t_k', 'v1'); localStorage.setItem('t_k2', 'v2'); await new Promise(x => setTimeout(x, 700)); let d = JSON.parse(window.name); r.wrote = d.disk.t_k === 'v1' && d.disk.t_k2 === 'v2';
    localStorage.removeItem('t_k2'); await new Promise(x => setTimeout(x, 700)); d = JSON.parse(window.name); r.deleted = !('t_k2' in d.disk) && d.disk.t_k === 'v1';
    localStorage.setItem('t_big', 'x'.repeat(6000)); await new Promise(x => setTimeout(x, 600)); r.bigDisk = JSON.parse(window.name).disk.t_big.length === 6000; r.bigMem = localStorage.getItem('t_big').length === 6000; const f = document.createElement('iframe'); f.src = 'about:blank'; document.body.appendChild(f); await new Promise(x => setTimeout(x, 200)); const nat = f.contentWindow.localStorage; r.nativeTK = nat.getItem('t_big'); r.nativeLen = nat.length; f.remove();
    r.enumKeys = Object.keys(localStorage).includes('t_k'); r.len = localStorage.length > 5 && localStorage.key(0) !== null; 
    const fr = document.getElementById('fDay').contentWindow; r.frameSame = fr.localStorage.getItem('t_k') === 'v1';
    let got = null; fr.addEventListener('storage', e => { got = e.key + '=' + e.newValue; }); localStorage.setItem('t_ev', 'zz'); await new Promise(x => setTimeout(x, 300)); r.evHub2Frame = got === 't_ev=zz';
    let got2 = null; addEventListener('storage', e => { got2 = e.key + '=' + e.newValue; }); fr.localStorage.setItem('t_ev2', 'yy'); await new Promise(x => setTimeout(x, 300)); r.evFrame2Hub = got2 === 't_ev2=yy'; r.hubSees = localStorage.getItem('t_ev2') === 'yy';
    return r;
  });
  ck('desktop mode on, first start copied the browser data into the files', A.desk && A.migrated && A.ready === 1 && A.nDisk > 3, A);
  ck('writes and deletes reach the disk (batched)', A.wrote && A.deleted, A);
  ck('the browser storage only holds an index (big values are not stored there)', A.nativeTK === '' && A.bigDisk && A.bigMem, A);
  ck('keys / length / property access work', A.enumKeys && A.len && A.frameSame, A);
  ck('storage events reach the other page both ways', A.evHub2Frame && A.evFrame2Hub && A.hubSees, A);
  // reload: data comes from the disk
  await p.reload(); await p.waitForTimeout(4500); await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const B = await p.evaluate(() => { const d = JSON.parse(window.name); return { v: localStorage.getItem('t_k'), gone: localStorage.getItem('t_k2'), seed: localStorage.getItem('hub_seed_x'), fresh: d.ready, day: !!document.querySelector('#fDay'), ok: !!(window.hubR312 && window.hubR312.balance) }; });
  ck('after a reload the data is read from the disk, no second migration', B.v === 'v1' && B.gone === null && B.seed === 'seedvalue' && B.fresh === 1 && B.day && B.ok, B);
  ck('no page errors', p.__e.length === 0, p.__e);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
