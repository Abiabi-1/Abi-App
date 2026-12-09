// Round 156: Settings cards redesign. Usage: node r156.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp] of [['PC', { width: 1300, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e).slice(0, 150)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4000);
    await p.keyboard.press('Control+,'); await p.waitForTimeout(5000);
    const r = await p.evaluate(() => { const cs = [...document.querySelectorAll('.st6-main .r86-card')]; const hs = [...document.querySelectorAll('.r156-gh')];
      const seen = hs.map(h => h.textContent); const ord = hs.map(h => parseInt(h.style.order, 10));
      const first = g => Math.min(...cs.filter(c => c.dataset.r156 === String(g)).map(c => parseInt(c.style.order, 10)));
      return { n: cs.length, tagged: cs.filter(c => c.dataset.r156 !== undefined).length, icons: cs.filter(c => c.querySelector('h5').dataset.ic).length, seen, headBeforeCards: hs.every(h => parseInt(h.style.order, 10) < first(h.dataset.g)),
        dup: new Set(cs.map(c => c.style.order)).size === cs.length, ids: ['r117Look', 'r128Card', 'r154Card', 'r126Card', 'r105Card'].every(i => document.getElementById(i)),
        tile: getComputedStyle(cs[0].querySelector('h5'), '::before').width, fs: getComputedStyle(cs[0].querySelector('h5')).textTransform };
    });
    check(name + ': 20+ cards all grouped', r.n >= 20 && r.tagged === r.n, JSON.stringify(r));
    check(name + ': five group headings', r.seen.length === 5 && r.seen[0] === 'Look and comfort', JSON.stringify(r.seen));
    check(name + ': heading sits before its cards, orders unique', r.headBeforeCards && r.dup, JSON.stringify(r));
    check(name + ': icons on cards, titles sentence case, cards still present', r.icons >= 18 && r.fs === 'none' && r.ids && r.tile === '30px', JSON.stringify(r));
    if (name === 'phone') {
      const f = await p.evaluate(() => { const c = document.getElementById('r126Card'); const vis = [...c.children].filter(x => x.tagName !== 'H5').some(x => getComputedStyle(x).display !== 'none'); const h = c.querySelector('h5'); h.click(); const vis2 = [...c.children].filter(x => x.tagName !== 'H5').some(x => getComputedStyle(x).display !== 'none'); return { vis, vis2 }; });
      check('phone: folded card hides its body, tap opens it', !f.vis && f.vis2, JSON.stringify(f));
      const q = await p.evaluate(async () => { const s = document.querySelector('.st6-main input[type=search],.st6-main input[type=text]'); if (!s) return 'nosearch'; s.value = 'rocket'; s.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 200)); const hid = getComputedStyle(document.querySelector('.r156-gh')).display; s.value = ''; s.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 200)); return hid + '|' + getComputedStyle(document.querySelector('.r156-gh')).display; });
      check('phone: search hides group headings, clearing brings them back', q === 'none|flex', q);
    } else {
      const al = await p.evaluate(() => getComputedStyle(document.querySelector('.st6-main .r86-cards')).alignItems);
      check('PC: cards do not stretch', al === 'start' || al === 'flex-start', al);
    }
    check(name + ': no page errors', err.length === 0, err.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
