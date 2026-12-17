// Round 262: gothic rocket look + rocket sounds. Usage: node r262.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 500))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const hr = n => ({ tasks: Array.from({ length: n }, (_, i) => ({ id: 't' + i, deal: 'D' + i, number: '', notes: 'x', stage: 'Lead' })), calls: [], whatsapp: [], tickets: [], other: [] });
const seed = (nh, end, base) => { base = base == null ? 8 : base; const k = ymd(new Date()), hrs = {}; for (let i = 0; i < nh; i++) hrs[pad(base + i) + ':00'] = hr(2); hrs[pad(base + nh) + ':00'] = hr(1); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: end || '23:59', hours: hrs } } }); };
async function open(b, nh, end, extra, base) {
  const ctx = await H.context(b, { viewport: { width: 1280, height: 900 }, desktopNarrow: true, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '2'); if (a.pal) { localStorage.setItem('hub_palette', a.pal); if (a.cu) localStorage.setItem('hub_palette_custom', a.cu); } }, arg: Object.assign({ d: seed(nh, end, base) }, extra || {}) } });
  const p = await ctx.newPage(); p.__e = []; p.__hk = pad((base == null ? 8 : base) + nh) + ':00'; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; setInterval(() => w.scrollTo(0, 0), 40); });
  return { ctx, p };
}
const add = (p, n) => p.evaluate(async a => { const w = document.getElementById('fDay').contentWindow, d = w.document; w.scrollTo(0, 0); const bl = d.querySelector('.hour-block[data-hk="' + a.hk + '"]'); bl.classList.add('open'); const s = bl.querySelector('.section[data-section="tasks"]'); s.querySelector('[data-f="deal"]').value = a.n; s.querySelector('.btn-add').click(); w.scrollTo(0, 0); return true; }, { n, hk: p.__hk });
const S = p => p.evaluate(() => { const w = document.getElementById('fDay').contentWindow, d = w.document, c = d.getElementById('r258Cv'), h = d.getElementById('r258Hide'), rg = d.getElementById('r259Rg'); let px = 0, rp = 0; if (c && c.style.display === 'block') { const x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < im.length; i += 4 * 37) if (im[i] > 40) px++; } if (rg && rg.style.display !== 'none') { const im = rg.getContext('2d').getImageData(0, 0, rg.width, rg.height).data; for (let i = 3; i < im.length; i += 4 * 7) if (im[i] > 30) rp++; } return { act: w.__r258.active(), cv: c ? c.style.display : 'none', hide: h ? h.textContent.length : 0, px, rings: w.__r258.rings(), rp, log: JSON.parse(JSON.stringify(w.__r258.log)) }; });
const last = s => s.log.filter(x => x.hk).pop() || {};
const SH = process.env.SHOTS || '/tmp';
(async () => {
  const b = await H.chromium.launch(); let ctx, p, s;
  // T3 full run: sounds in order, twinkle once when the ring forms
  ({ ctx, p } = await open(b, 2));
  const n0 = await p.evaluate(() => document.getElementById('fDay').contentWindow.__r258.snd.filter(x => !/^(clink|whoosh|ring|hum|chord)$/.test(x.k)).length);   // R293: the asteroid layer's own sounds are not rocket sounds
  const k0 = await p.evaluate(() => document.getElementById('fDay').contentWindow.__r258.snd.map(x => x.k).join(',')); check('no sound events before any entry (no twinkle at page load)', n0 === 0, k0);
  await add(p, 'T3 hit'); await p.waitForTimeout(2600);
  await p.screenshot({ path: SH + '/r262-t3.png' });
  await p.waitForTimeout(12000);
  const k = await p.evaluate(() => document.getElementById('fDay').contentWindow.__r258.snd.map(x => x.k).filter(q => q !== 'clink' && q !== 'crackle' && q !== 'ring').join(','));
  check('sound order: launch, thud, boom (shockwave), twinkle (ring formed)', /^launch,thud,boom,twinkle$/.test(k), k);
  s = await S(p); check('T3: cleaned up after the show', s.act === 0 && s.cv === 'none', JSON.stringify(s));
  check('T3: no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  // T8: crown + ghost twin draw, screenshot
  ({ ctx, p } = await open(b, 7)); await add(p, 'T8 hit'); await p.waitForTimeout(3500);
  await p.screenshot({ path: SH + '/r262-t8.png' }); s = await S(p);
  check('T8: 7 rockets in the air (ghost twin is only a drawing)', s.act === 7, JSON.stringify(s));
  check('T8: no page errors', p.__e.length === 0, p.__e.join('|'));
  // offline audio render of each sound
  const au = await p.evaluate(async () => {
    const w = document.getElementById('fDay').contentWindow, out = {};
    for (const [k, f] of Object.entries(w.__r258.sounds)) {
      const a = new w.OfflineAudioContext(1, 44100 * 5, 44100); f(a, 8, 3, 3.5, 1);
      const buf = await a.startRendering(), d = buf.getChannelData(0); let pk = 0, sq = 0, bad = 0; for (let i = 0; i < d.length; i++) { const v = d[i]; if (!isFinite(v)) bad++; if (Math.abs(v) > pk) pk = Math.abs(v); sq += v * v; }
      out[k] = { pk: +pk.toFixed(3), rms: +Math.sqrt(sq / d.length).toFixed(4), bad };
    }
    return out;
  });
  for (const k of Object.keys(au)) check('sound ' + k + ': not silent, never clips, no NaN ' + JSON.stringify(au[k]), au[k].rms > 0.0005 && au[k].pk < 0.99 && au[k].bad === 0, JSON.stringify(au[k]));
  await ctx.close();
  // T1 look
  ({ ctx, p } = await open(b, 0)); await add(p, 'T1'); await p.waitForTimeout(2200); await p.screenshot({ path: SH + '/r262-t1.png' });
  check('T1: no page errors', p.__e.length === 0, p.__e.join('|')); await ctx.close();
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'FAILS 0'); process.exit(fails ? 1 : 0);
})();
