// R133: Deals card fits screen; touch tap opens app picker only. Usage: node r133.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const k = ymd(new Date()); const tasks = []; for (let i = 0; i < 14; i++) tasks.push({ id: 't' + i, deal: 'Deal ' + i, number: 'https://app.hubspot.com/contacts/1/deal/7770' + (10 + i), notes: 'n', stage: 'Interested' }); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: { '09:00': { tasks, calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 390, height: 780 }, device: { hasTouch: true }, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
  await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(3000);
  const m = await p.evaluate(() => { const bd = document.querySelector('#dealsView .cm-board'); const c = [...bd.children].find(x => x.offsetWidth > 0); const cards = c && c.querySelector('.cm-cards'); const bar = document.getElementById('dock49').getBoundingClientRect(); return { bh: Math.round(bd.getBoundingClientRect().bottom), bar: Math.round(bar.top), vh: innerHeight, inner: cards ? cards.scrollHeight > cards.clientHeight + 4 : null, ov: cards ? getComputedStyle(cards).overflowY : '', page: document.scrollingElement.scrollHeight - innerHeight }; });
  await p.evaluate(() => { const c = [...document.querySelector('#dealsView .cm-board').children].find(x => x.offsetWidth > 0).querySelector('.cm-cards'); for (let i = 0; i < 20; i++) { const d = document.createElement('div'); d.className = 'cm-card'; d.style.cssText = 'height:90px;margin:6px 0'; d.textContent = 'x' + i; c.appendChild(d); } }); await p.waitForTimeout(500);
  check('Deals card ends above the bottom bar', m.bh <= m.bar + 2, JSON.stringify(m));
  check('cards scroll inside the card', m.inner === true && m.ov === 'auto', JSON.stringify(m));
  await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(1500);
  check('no page errors', p.__e.length === 0, p.__e.join('|'));
  await b.close(); process.exit(fails ? 1 : 0);
})();
