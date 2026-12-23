// R389: Legendary engine items: contact-point waves, Gilded entry vs exit side, Phoenix rocket stages
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => { if (window.hubMotion) for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R432: these check the older layered art under the new painters
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const ids = ['sr_solar','sr_abyss','sr_sentinel','sr_foundry','lg_gilded','sr_phoenix'];
    const A = hubR349, out = { wave: {}, side: 0, ph: [], cnt: hubR351l.count.sr_phoenix, txt: (hubR351l.stages.sr_phoenix || []).length };
    const sh = hubR312.shop(); sh.us = sh.us || {}; sh.st = sh.st || {}; ids.forEach(i => { sh.us[i] = 3; sh.st[i] = 3; }); hubR312.shopSave(sh);
    const mk = () => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 160, 120); return x; };
    const draw = (id, o, t, st) => { sh.st[id] = st || 3; hubR312.shopSave(sh); const x = mk(); A.paint(x, hubR312.byId[id], 80, 60, 36, t, Object.assign({ show: 1, stage: st || 3, rot: 0.4, lx: -3, ly: 1 }, o)); return x.getImageData(0, 0, 160, 120).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    ['sr_solar','sr_abyss','sr_sentinel','sr_foundry'].forEach(id => {
      const w = [0, 1.57, 3.14, -1.57].map(an => draw(id, { react: 0.8, age: 0.3, ca: an }, 1.2)); let d = 0; for (let i = 1; i < 4; i++) d += diff(w[0], w[i]);
      const base = draw(id, { react: 0.8, age: 0.3, ca: 0 }, 1.2); hubR389.off = true; const off = draw(id, { react: 0.8, age: 0.3, ca: 0 }, 1.2); hubR389.off = false;
      const st2 = draw(id, { react: 0.8, age: 0.3, ca: 0 }, 1.2, 2); const st2b = draw(id, { react: 0.8, age: 0.3, ca: 1.57 }, 1.2, 2);
      out.wave[id] = [d, diff(base, off), diff(st2, st2b)];
    });
    const pt = (side) => { window.__r383side = side; sh.st.lg_gilded = 3; hubR312.shopSave(sh); const x = mk(); x.translate(80, 60); A.portal(x, 'lg_gilded', 60, 37, 1.2, 1, 1, 0, hubR312.byId.lg_gilded.c, 0.6, null, 0); window.__r383side = ''; return x.getImageData(0, 0, 160, 120).data; };
    out.side = diff(pt('n'), pt('x')); hubR389.off = true; out.sideOff = diff(pt('n'), pt('x')); hubR389.off = false;
    for (let st = 1; st <= 3; st++) out.ph.push([draw('sr_phoenix', { fl: 0.9 }, 1.2, st), draw('sr_phoenix', { fl: 0.6, fin: 0.7 }, 1.2, st)]);
    out.phd = [diff(out.ph[0][0], out.ph[1][0]), diff(out.ph[1][0], out.ph[2][0]), diff(out.ph[1][1], out.ph[2][1])]; delete out.ph;
    return out;
  });
  console.log(JSON.stringify(R));
  Object.entries(R.wave).forEach(([id, v]) => { ok(v[0] > 150, id + ': wave moves with the contact angle', v); ok(v[1] > 40, id + ': stage 3 wave present', v); ok(v[2] < 8 || id === 'sr_abyss', id + ': no new wave before stage 3 (Abyss already answers the contact side at stage 2)', v); });
  ok(R.side > 60 && R.sideOff < R.side - 40, 'Gilded: entry and exit side differ', [R.side, R.sideOff]);
  ok(R.cnt === 5 && R.txt === 5, 'Phoenix rocket has 5 stages with text', [R.cnt, R.txt]);
  ok(R.phd[0] > 30 && R.phd[1] > 30 && R.phd[2] > 15, 'Phoenix rocket: each stage differs (incl. flight end)', R.phd);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
