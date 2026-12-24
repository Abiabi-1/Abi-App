// Draws the finished shop pictures: node tools/gl/stills.cjs [id,id]  ->  cloud/art/<id>.webp (one picture per stage, side by side). Run again after changing a look.
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const root = path.join(__dirname, '../..'), hub = path.join(root, 'src/hub'), out = path.join(root, 'cloud/art');
const POSE = { ast: { fv: .15 }, mlt: { fv: .3 }, liv: { fl: .55, bank: .10, yaw: .12 }, gate: { tl: .35 }, gun: {} };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  await p.evaluate(() => { window.__r437soft = 1; }); { const f = path.join(__dirname, '../../cloud', /'(art\/hati[^?']*)/.exec(fs.readFileSync(path.join(__dirname, '../../src/hub/script-274-r442-gl-revontulet.js'), 'utf8'))[1]); if (fs.existsSync(f)) await p.evaluate(u => { window.__hubSheet = u; }, 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64')); }
  for (const f of fs.readdirSync(hub).filter(f => /^script-(26[3-9]|270|27[3-9])-r4\d\d-gl/.test(f)).sort()) await p.addScriptTag({ content: fs.readFileSync(path.join(hub, f), 'utf8') });
  await p.evaluate(async () => { for (const id in hubGL.looks) if (hubGL.looks[id].sheet) for (let i = 0; i < 80 && !hubGL.sheet(id); i++) await new Promise(r => setTimeout(r, 50)); });
  const ids = process.argv[2] ? process.argv[2].split(',') : await p.evaluate(() => Object.keys(hubGL.looks));
  for (const id of ids) {
    const r = await p.evaluate(({ id, POSE }) => { const G = hubGL, k = G.looks[id], n = k.n || 5, w = k.win || G.win(k.slot), W1 = 176, H1 = Math.round(W1 * w[3] / w[2]), c = document.createElement('canvas'); c.width = n * W1; c.height = H1; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      for (let s = 1; s <= n; s++) { const o = Object.assign({}, POSE[k.slot], { en: id === 'my_seed' ? 4 : 6, Q: k.slot === 'ast' && !k.face ? G.turn(.3, 1, .1, .5) : null }), q = G.render(id, s, W1 / w[2], k.pic || 8, o, true); if (!q) return { e: G.errors[id] || 'no picture' }; x.drawImage(q.c, 0, q.sy, q.w, q.h, (s - 1) * W1, 0, W1, H1); }
      return { u: c.toDataURL('image/webp', .86) }; }, { id, POSE });
    if (r.e) { console.log(id, r.e); process.exitCode = 1; continue; } fs.writeFileSync(path.join(out, id + '.webp'), Buffer.from(r.u.split(',')[1], 'base64'));
  }
  await b.close();
  const h = require('crypto').createHash('md5'); fs.readdirSync(out).sort().forEach(f => h.update(f).update(fs.readFileSync(path.join(out, f)))); const v = h.digest('hex').slice(0, 10), f = path.join(hub, 'script-271-r437-gl-app.js');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/ART = '\w+'/, "ART = '" + v + "'")); console.log(ids.length + ' looks, version ' + v);
})();
