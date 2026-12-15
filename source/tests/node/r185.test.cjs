// R185: ticket fixes. Usage: node r185.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
  let F = null; for (const f of p.frames()) { if (await f.$('#qaForm .input-row')) F = f; }
  const fe = (fn, a) => F.evaluate(fn, a);
  await fe(() => localStorage.setItem('hub_r266_tkask', '0'));   // R266: these older checks press the buttons without the time pop-up
  await fe(() => { state.shiftStart = '00:00'; state.shiftEnd = '23:59'; saveState(); renderBlocks(); document.querySelector('[data-type="tickets"]').click(); });
  await p.waitForTimeout(600);
  const set = (n, v) => fe(([n, v]) => { const i = document.querySelector('#qaForm [data-f="' + n + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [n, v]);
  const val = n => fe(n => document.querySelector('#qaForm [data-f="' + n + '"]').value, n);
  const act = a => fe(a => document.querySelector('#qaForm [data-tta="' + a + '"]').click(), a);
  const ents = () => fe(() => { const o = []; Object.keys(days).forEach(k => Object.keys(days[k].hours || {}).forEach(hk => (days[k].hours[hk].tickets || []).forEach(e => { if (e && e.tid) o.push(k + ' ' + hk.slice(0, 2)); }))); return o; });
  const h = new Date().getHours(); if (h < 3) { console.log('skip early'); await b.close(); process.exit(0); }
  // make a ticket started 2 h ago, with the full name typed in the deal box (the case from the owner)
  await set('type', '[Online Demo]'); await set('deal', 'Abi One'); await set('desc', 'first note');
  await fe(() => document.querySelector('#qaForm [data-ttc="pre"]').click()); const n0 = new Date(); const pad = n => String(n).padStart(2, '0');
  await fe((v) => { const i = document.querySelector('.clk-ov input'); i.value = v; document.querySelector('.clk-ov [data-ok]').click(); }, `${pad(h - 2)}:10:00`);
  await act('start'); await p.waitForTimeout(400);
  ck('3 hour entries after start', (await ents()).length === 3, await ents());
  // pause: form cleared
  await act('pause'); await p.waitForTimeout(400);
  ck('pause clears every box', (await val('deal')) === '' && (await val('type')) === '' && (await val('desc')) === '', [await val('deal'), await val('type'), await val('desc')]);
  // autofill by typing the full ticket name in the deal box
  await set('deal', '[Online Demo] Abi One'); await p.waitForTimeout(500);
  ck('autofill: deal box = deal name only, type box = type, note back', (await val('deal')) === 'Abi One' && /Online Demo/.test(await val('type')) && (await val('desc')) === 'first note', [await val('deal'), await val('type'), await val('desc')]);
  // paused picker lists the paused ticket only; a closed one not
  await act('cont'); await p.waitForTimeout(300);
  ck('continue in the same hour: no duplicate entries (still 3)', (await ents()).length === 3, await ents());
  const parts = await fe(() => Object.values(window.__r181.all())[0].s.length); ck('two parts recorded', parts === 2, parts);
  await act('finish'); await p.waitForTimeout(300);
  await set('type', '[Support]'); await set('deal', 'Zed Two'); await act('start'); await p.waitForTimeout(300); await act('pause'); await p.waitForTimeout(300);
  await fe(() => document.querySelectorAll('#qaForm .tt-pz')[0].click()); await p.waitForTimeout(300);
  const rows = await fe(() => [...document.querySelectorAll('.tt-pop [data-pz]')].map(x => x.textContent));
  ck('paused picker: only the paused ticket (not the closed one)', rows.length === 1 && /Zed Two/.test(rows[0]), rows);
  await fe(() => document.querySelector('.tt-pop [data-pz]').click()); await p.waitForTimeout(300);
  ck('picking it fills deal + type', (await val('deal')) === 'Zed Two' && /Support/.test(await val('type')), [await val('deal'), await val('type')]);
  // delete: dialog with two options
  await act('cont'); await p.waitForTimeout(300); await act('pause'); await p.waitForTimeout(300);
  const before = (await ents()).length;
  await fe(() => { const b = document.querySelector('#blocks [data-del]'); b && b.click(); }); await p.waitForTimeout(200);
  const dlg = await fe(() => ({ one: !!document.querySelector('.clk-ov [data-one]'), all: !!document.querySelector('.clk-ov [data-all]') }));
  ck('press ✕ on a ticket entry: two-option dialog', dlg.one && dlg.all, dlg);
  await fe(() => document.querySelector('.clk-ov [data-one]').click()); await p.waitForTimeout(300);
  const after = (await ents()).length; ck('delete this entry removes exactly one', after === before - 1, [before, after]);
  await fe(() => window.__r181.tick && window.__r181.tick()); await p.waitForTimeout(300);
  ck('it is not re-created by the timer', (await ents()).length === after, await ents());
  await fe(() => { const b = document.querySelector('#blocks [data-del]'); b && b.click(); }); await p.waitForTimeout(200);
  await fe(() => document.querySelector('.clk-ov [data-all]').click()); await p.waitForTimeout(300);
  const left = await fe(() => { const o = []; Object.keys(days).forEach(k => Object.keys(days[k].hours || {}).forEach(hk => (days[k].hours[hk].tickets || []).forEach(e => { if (e && e.tid) o.push(e.tid); }))); return [...new Set(o)].length; });
  ck('delete all removes that ticket everywhere (the other ticket stays)', left === 1, left);
  // hold ✕ = delete all entries of that ticket (no dialog)
  await set('type', '[Setup]'); await set('deal', 'Hold Three'); await act('start'); await p.waitForTimeout(400);
  const hs = await fe(() => (window.__r181.all && Object.values(window.__r181.all()).length));
  await fe(() => { const b = [...document.querySelectorAll('#blocks [data-del]')].find(x => { const sl = state.hours[x.dataset.hk]; const e = sl[x.dataset.sk][+x.dataset.i]; return e && e.deal && /Hold Three/.test(e.deal); }); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); window.__hb = b; });
  await p.waitForTimeout(900);
  await fe(() => { const b = window.__hb; b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); b.click(); });
  await p.waitForTimeout(300);
  const gone = await fe(() => { let n = 0; Object.keys(days).forEach(k => Object.keys(days[k].hours || {}).forEach(hk => (days[k].hours[hk].tickets || []).forEach(e => { if (e && /Hold Three/.test(e.deal || '')) n++; }))); return { n, dlg: !!document.querySelector('.clk-ov'), reg: Object.values(window.__r181.all()).filter(t => /Hold Three/.test(t.name)).length }; });
  ck('holding ✕ deletes all entries and the ticket, no dialog', gone.n === 0 && !gone.dlg && gone.reg === 0, gone);
  ck('no page errors', errs.length === 0, errs.join('|'));
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
