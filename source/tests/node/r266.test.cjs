// R266: time pop-up on Start / Pause / Finish (default on, switch off in Settings) + rocket tier per finished ticket; R267: copy buttons give formatted text without a font size
if (process.argv[2]) process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
(async () => {
  let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!ok) fails++; };
  const b = await H.chromium.launch(); const ctx = await H.context(b, { permissions: ['clipboard-read', 'clipboard-write'] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
  let F = null; for (const f of p.frames()) { if (await f.$('#qaForm .input-row')) { F = f; } }
  const fe = (fn, a) => F.evaluate(fn, a); const wait = ms => p.waitForTimeout(ms);
  await fe(() => { state.shiftStart = '00:00'; state.shiftEnd = '23:59'; saveState(); renderBlocks(); document.querySelector('[data-type="tickets"]').click(); localStorage.removeItem('hub_r266_tkask'); });
  await wait(600);
  const set = (n, v) => fe(([n, v]) => { const i = document.querySelector('#qaForm [data-f="' + n + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [n, v]);
  const act = a => fe(a => { document.querySelector('#qaForm [data-tta="' + a + '"]').click(); }, a);
  const pop = () => fe(() => { const o = document.querySelector('.clk-ov'); return o ? { title: (o.querySelector('b') || {}).textContent, w: Math.round(o.querySelector('.clk-dl').getBoundingClientRect().width) } : null; });
  const press = c => fe(c => { const o = document.querySelector('.clk-ov'); o.querySelector(c).click(); }, c);
  const reg = () => fe(() => Object.values(window.__r181.all()));
  await set('type', '[Online Demo]'); await set('deal', 'Dummy One'); await wait(300);
  await act('start'); await wait(300);
  let q = await pop(); ck('Start opens a small pop-up "Start at"', !!q && /Start/.test(q.title) && q.w < 420, q);
  ck('nothing started before Save', (await reg()).length === 0);
  await press('[data-x]'); await wait(200);
  ck('Cancel closes it and nothing starts', !(await pop()) && (await reg()).length === 0);
  await act('start'); await wait(300); await press('[data-ok]'); await wait(500);
  let r = await reg(); ck('Save starts the ticket', r.length === 1 && r[0].st === 'open', r.map(x => x.st));
  await act('pause'); await wait(300); q = await pop(); ck('Pause opens "Pause at"', !!q && /Pause/.test(q.title), q);
  await press('[data-x]'); await wait(200); r = await reg(); ck('Cancel keeps the ticket running', r[0].st === 'open', r[0].st);
  await act('finish'); await wait(300); q = await pop(); ck('Finish opens "Finish at"', !!q && /Finish/.test(q.title), q);
  await press('[data-ok]'); await wait(900);
  r = await reg(); ck('Save finishes the ticket', r[0].st === 'closed', r[0].st);
  const lg = await fe(() => (window.__r258 && window.__r258.log || []).slice(-1)[0] || null); ck('rocket show ran at tier 1 for the first finished ticket', !!lg && lg.T === 1 && lg.hit, lg);
  // second ticket -> tier 2
  await set('type', '[Online Demo]'); await set('deal', 'Dummy Two'); await wait(300);
  await act('start'); await wait(300); await press('[data-ok]'); await wait(500); await act('finish'); await wait(300); await press('[data-ok]'); await wait(1200);
  const lg2 = await fe(() => (window.__r258.log || []).slice(-1)[0] || null); ck('second finished ticket = tier 2', !!lg2 && lg2.T === 2, lg2);
  // switch off
  await fe(() => localStorage.setItem('hub_r266_tkask', '0')); await set('type', '[Online Demo]'); await set('deal', 'Dummy Three'); await wait(300);
  await act('start'); await wait(500); ck('with the switch off Start acts at once (no pop-up)', !(await pop()) && (await reg()).length === 3, (await reg()).length);
  // R267: copy button output (the harness page is not a secure context, so the clipboard API is absent: check what the copy handler writes with setData)
  const cp2 = await fe(async () => { const log = {}; const od = DataTransfer.prototype.setData; DataTransfer.prototype.setData = function (t, v) { log[t] = v; return od.call(this, t, v); };
    const i = document.createElement('input'); i.value = 'Dummy Name'; document.body.appendChild(i); const bt = document.createElement('button'); bt.textContent = 'cp'; document.body.appendChild(bt); bt.addEventListener('click', () => { i.focus(); i.select(); document.execCommand('copy'); }); bt.click(); await new Promise(r => setTimeout(r, 300)); i.remove(); bt.remove(); DataTransfer.prototype.setData = od; return log; });
  ck('button copying a box: plain + formatted font, no font-size', cp2['text/plain'] === 'Dummy Name' && /font-family/.test(cp2['text/html'] || '') && !/font-size/.test(cp2['text/html'] || ''), cp2);
  const cp3 = await fe(async () => { const log = {}; const od = DataTransfer.prototype.setData; DataTransfer.prototype.setData = function (t, v) { log[t] = v; return od.call(this, t, v); };
    const i = document.createElement('input'); i.value = 'By hand'; document.body.appendChild(i); i.focus(); i.select(); await new Promise(r => setTimeout(r, 1300)); document.execCommand('copy'); await new Promise(r => setTimeout(r, 200)); i.remove(); DataTransfer.prototype.setData = od; return log; });
  ck('copying by hand from a box (no button) stays untouched', !cp3['text/html'], cp3);
  ck('no page errors', !errs.length, errs.slice(0, 3));
  await b.close(); console.log('FAILS ' + fails);
})();
