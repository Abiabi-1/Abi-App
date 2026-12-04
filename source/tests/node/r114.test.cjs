// Round 114: hourly HTML report of all days – fixed file name, replaced file (computer browsers), notice when permission is needed, Settings rows.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const mkDays = n => { const days = {}; for (let i = 0; i < n; i++) { const d = '2026-11-' + String(16 + i).padStart(2, '0'); days[d] = { date: d, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 't' + i, deal: 'Deal ' + i, notes: 'note ' + i, stage: 'Lead' }, { id: 'u' + i, deal: 'Other ' + i, notes: '', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [] } } }; } return JSON.stringify({ v: 6, days }); };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const mk = async (days, fs) => { const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (a.fs) { window.__hf = { content: '', writes: 0, perm: 'granted' }; window.showSaveFilePicker = async () => ({ name: 'day-end-all-days.html', queryPermission: async () => window.__hf.perm, requestPermission: async () => { window.__hf.perm = 'granted'; return 'granted'; }, createWritable: async () => { let buf = ''; return { write: async d => { buf = d; }, close: async () => { window.__hf.content = buf; window.__hf.writes++; } }; } }); } if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 36e5, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('hub_backup_snooze', String(Date.now() + 864e6)); localStorage.setItem('hub_rem_dismiss', '9999-12-31'); if (a.days) localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days, fs } } }); const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(e.message)); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const c = p.locator('[data-c="cloud"],[data-c="merge"]'); if (await c.count()) { await c.first().click(); await p.waitForTimeout(2500); } return p; };
  const A = await mk(mkDays(6), true); await A.waitForFunction(() => window.hubCloudBackup);
  const info0 = await A.evaluate(() => window.hubCloudBackup.fileInfo());
  check('a computer-style browser: the file option is available, no file chosen yet', info0.supported && !info0.name, JSON.stringify(info0));
  await A.evaluate(() => window.hubCloudBackup.run(true));
  check('before a file is chosen nothing is written to a file', await A.evaluate(() => window.__hf.writes === 0));
  const pick = await A.evaluate(() => window.hubCloudBackup.filePick());
  const w1 = await A.evaluate(() => ({ n: window.__hf.writes, c: window.__hf.content }));
  check('choosing a file writes the HTML report into it once', pick.ok && w1.n === 1 && /^<!doctype html>/.test(w1.c) && /<title>Day End Report/.test(w1.c) && /6 days/.test(w1.c) && /Deal 3/.test(w1.c), JSON.stringify([pick, w1.n, w1.c.slice(0, 60)]));
  await A.evaluate(() => window.hubCloudBackup.run(true)); await A.evaluate(() => window.hubCloudBackup.run(true));
  const w2 = await A.evaluate(() => ({ n: window.__hf.writes, len: window.__hf.content.length, count: (window.__hf.content.match(/<!doctype html>/g) || []).length }));
  check('every hourly backup rewrites the same file (replaced, one page – not appended)', w2.n === 3 && w2.count === 1, JSON.stringify(w2));
  // data changes -> the next write holds it, still one copy
  await A.evaluate(() => { const d = JSON.parse(localStorage.getItem('dayEndReport_v6')); const k = Object.keys(d.days)[0]; delete d.days[k]; localStorage.setItem('dayEndReport_v6', JSON.stringify(d)); });
  await A.evaluate(() => window.hubCloudBackup.run(true));
  check('the file shows the newest data (5 days now)', await A.evaluate(() => /5 days/.test(window.__hf.content) && (window.__hf.content.match(/<!doctype html>/g) || []).length === 1));
  // permission lost (browser restart): no silent failure, a notice with Allow
  await A.evaluate(() => { window.__hf.perm = 'prompt'; });
  await A.evaluate(() => window.hubCloudBackup.run(true)); await A.waitForTimeout(400);
  check('when the browser asks again, nothing is written and an "Allow" notice appears', await A.evaluate(() => window.__hf.writes === 4 && !!document.getElementById('nt-hbfile')));
  await A.evaluate(() => [...document.querySelectorAll('#nt-hbfile button')].find(b => /Allow/.test(b.textContent)).click()); await A.waitForTimeout(600);
  check('tapping Allow writes the file again', await A.evaluate(() => window.__hf.writes === 5 && window.__hf.perm === 'granted'));
  // fixed download name, never a dated copy
  const dl = async () => { const [d] = await Promise.all([A.waitForEvent('download'), A.evaluate(() => window.hubCloudBackup.download('html'))]); const f = await d.path(); return { name: d.suggestedFilename(), body: require('fs').readFileSync(f, 'utf8') }; };
  const d1 = await dl(), d2 = await dl();
  check('Report (.html) always downloads as day-end-all-days.html with the report inside', d1.name === 'day-end-all-days.html' && d2.name === 'day-end-all-days.html' && /<!doctype html>/.test(d1.body) && /Deal 3/.test(d1.body), d1.name + ' ' + d2.name);
  check('the older text / data downloads are unchanged (dated names)', await A.evaluate(() => { const names = []; const o = document.createElement; document.createElement = function (t) { const e = o.call(document, t); if (t === 'a') Object.defineProperty(e, 'download', { set(v) { names.push(v); }, get() { return ''; } }); return e; }; window.hubCloudBackup.download('txt'); window.hubCloudBackup.download('json'); document.createElement = o; return names.length === 2 && /^day-end-all-days-\d{4}-\d\d-\d\d\.txt$/.test(names[0]) && /^day-end-backup-\d{4}-\d\d-\d\d\.json$/.test(names[1]); }));
  // still one cloud row per device, replaced (cloud copy)
  const rows = () => [...sb.S.rows.keys()].filter(k => k.indexOf('hourly_alldays_') === 0 && !/^hourly_alldays_day\d+_/.test(k));
  check('the cloud copy is still one replaced row per device (no growth)', rows().length <= 2);
  // Settings shows the rows (fresh page with a chosen file)
  const F = await mk(mkDays(2), true); await F.waitForFunction(() => window.hubCloudBackup && window.hubSettings);
  await F.evaluate(() => window.hubCloudBackup.filePick());
  await F.evaluate(() => window.hubSettings.open('sync')); await F.waitForFunction(() => /Hourly HTML file/.test((document.querySelector('#st6-hb') || {}).textContent || ''), null, { timeout: 12000 }).catch(() => {});
  const ui = await F.evaluate(() => { const t = (document.querySelector('#st6-hb') || {}).textContent || ''; return { file: /Hourly HTML file/.test(t), html: /Report \(\.html\)/.test(t), txt: /Report \(\.txt\)/.test(t), chosen: /day-end-all-days\.html/.test(t), btn: !!document.querySelector('[data-act="hbfnow"]') }; });
  check('Settings shows the Hourly HTML file row (file name, Write now), Report (.html) and keeps (.txt)', ui.file && ui.html && ui.txt && ui.chosen && ui.btn, JSON.stringify(ui));
  await F.evaluate(() => { window.__hf.writes = 0; }); await F.evaluate(() => document.querySelector('[data-act="hbfnow"]').click()); await F.waitForTimeout(600);
  check('Write now rewrites the file', await F.evaluate(() => window.__hf.writes === 1));
  check('no page errors', !A.__e.length, A.__e.join(' | '));
  // a phone-style browser: no file picker, plain explanation
  const P = await mk(mkDays(3), false); await P.waitForFunction(() => window.hubCloudBackup);
  await P.evaluate(() => window.hubSettings.open('sync')); await P.waitForFunction(() => /Hourly HTML file/.test((document.querySelector('#st6-hb') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  const ph = await P.evaluate(() => ({ sup: window.hubCloudBackup.fileInfo().supported, t: (document.querySelector('#st6-hb') || {}).textContent || '', btn: !!document.querySelector('[data-act="hbfpick"]') }));
  check('a phone-style browser says it cannot replace a file itself, offers the fixed-name download, no choose button', !ph.sup && /cannot replace a file by itself/.test(ph.t) && /Report \(\.html\)/.test(ph.t) && !ph.btn, JSON.stringify([ph.sup, ph.btn, ph.t.slice(0, 80)]));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
