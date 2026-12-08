// Round 145: the file split. Usage: node r145.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const fs = require('fs'), path = require('path'), cp = require('child_process');
const H = require('./_h.cjs'); let fails = 0;
const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };

// the sheets script-84-r93.js copies into both embedded pages by reading getElementById(id).textContent
const FRAME_STYLES = ['hubR93','hubR96','hubR97','hubFocusKill','hubR100','hubR101','hubR112','hubR117',
                      'hubR118','hubR128d','hubR135','hubR140s','hubR140c','hubR143s','hubR92'];

(async () => {
  const idx = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  const full = fs.readFileSync(path.join(dist, 'index.full.html'), 'utf8');
  const refs = [...idx.matchAll(/<script (?:type="text\/hub-gate" data-)?src="(app-[^"]+\.js)">/g)].map(m => m[1]);

  check('A1. index.html is much smaller than the one-file copy',
    idx.length < full.length * 0.55, (idx.length/1048576).toFixed(2)+' MB vs '+(full.length/1048576).toFixed(2)+' MB');
  check('A2. it loads its scripts from hashed files', refs.length > 5, JSON.stringify(refs.slice(0,3)));
  check('A3. every file it asks for exists', refs.every(r => fs.existsSync(path.join(dist, r))),
    refs.filter(r => !fs.existsSync(path.join(dist, r))).join(','));
  const orphans = fs.readdirSync(dist).filter(f => /^app-.*\.js$/.test(f) && refs.indexOf(f) < 0);
  check('A4. no stale bundles left behind', orphans.length === 0, orphans.join(','));
  let bad = [];
  refs.forEach(r => { const q = cp.spawnSync('node', ['--check', path.join(dist, r)]); if (q.status !== 0) bad.push(r); });
  check('A5. every bundle parses as JavaScript', bad.length === 0, bad.join(','));
  // runs under the 4 KB threshold are deliberately left inline: a request would cost more than it saves
  const inlineLeft = [...idx.matchAll(/<script(?![^>]*src=)(?![^>]*data-boot)[^>]*>([\s\S]*?)<\/script>/g)]
    .reduce((n, m) => n + m[1].length, 0);
  check('A6. almost no inline script body is left in index.html', inlineLeft < 32768, (inlineLeft/1024).toFixed(1)+' KB');
  check('A6b. the embedded pages were not touched by the split', (idx.match(/srcdoc="/g)||[]).length === 2 && idx.indexOf('&lt;script') > 0);
  check('A7. the splash and update-check scripts are still inline',
    (idx.match(/<script data-boot/g) || []).length >= 3 && /r128-ready/.test(idx));

  // the one that would have broken the embedded pages
  const missing = FRAME_STYLES.filter(id => idx.indexOf('<style id="' + id + '"') < 0);
  check('B1. every sheet copied into the frames by id is still inline', missing.length === 0, missing.join(','));

  check('C1. the one-file copy loads no bundles', !/<script src="app-/.test(full));
  const s1 = /app-build" content="([a-f0-9]+)"/.exec(idx), s2 = /app-build" content="([a-f0-9]+)"/.exec(full);
  check('C2. both copies carry the same build stamp, so the update bar still fires',
    !!s1 && !!s2 && s1[1] === s2[1], s1 && s2 ? s1[1]+' / '+s2[1] : 'missing');

  const sw = fs.readFileSync(path.join(dist, 'sw.js'), 'utf8');
  check('D1. the service worker is at v7', /dayend-v7/.test(sw));
  check('D2. it serves a hashed bundle from the cache without re-checking it',
    /hashed/.test(sw) && /app-/.test(sw) && /if \(!hashed\)/.test(sw));

  // and it has to actually run
  const br = await H.chromium.launch();
  const ctx = await H.context(br, { viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  p.on('requestfailed', r => { if (/app-\d/.test(r.url())) errs.push('failed request: ' + r.url().split('/').pop()); });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const skip = p.getByText('Use this device only for now');
  if (await skip.count()) { await skip.first().click().catch(()=>{}); await p.waitForTimeout(2500); }
  await p.waitForTimeout(2500);
  const live = await p.evaluate(() => ({
    tabs: document.querySelectorAll('#tabScroll .tab').length,
    globals: ['hubOff','hubLib','hubR93','hubDeals','hubStorage'].filter(g => typeof window[g] !== 'undefined').length,
    injected: (() => { try { const d = document.getElementById('fDay').contentDocument;
      return ['r93Fr','r118Fr','r143Fr'].filter(i => !!d.getElementById(i)).length; } catch (e) { return -1; } })()
  }));
  check('E1. the app boots and the sections are there', live.tabs >= 6, JSON.stringify(live));
  check('E2. the globals the bundles define are all present', live.globals === 5, JSON.stringify(live));
  check('E3. the shared sheets still reach the Day End frame', live.injected === 3, JSON.stringify(live));
  check('E4. no page errors and no failed bundle requests', errs.length === 0, errs.join(' | '));
  await br.close();
  console.log('FAILS ' + fails);
  process.exit(fails ? 1 : 0);
})();
