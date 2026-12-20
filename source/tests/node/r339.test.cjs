// R339: Windows app pages stored locally (site.js helpers, no Electron needed). Fake "website" served by a function.
const fs = require('fs'), os = require('os'), path = require('path'); const S = require('../../desktop/site.js');
let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i))); if (!ok) fails++; };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'r339-')), live = path.join(T, 'site'), next = path.join(T, 'site-next'), bun = path.join(T, 'bundled');
const page = b => `<meta name="app-build" content="${b}"><link rel="icon" href="favicon.ico?v=3"><script data-src="app-03.aaaaaaaaaa.js"></script><script src="app-01.bbbbbbbbbb.js"></script><script src="config.js"></script><a href="https://x.y/z.js"></a><script src="../evil.js"></script>`;
fs.mkdirSync(bun); fs.writeFileSync(path.join(bun, 'index.html'), page('aaaa1111')); fs.writeFileSync(path.join(bun, 'app-01.bbbbbbbbbb.js'), '1');
ck('build id and file list', S.buildOf(page('abc123')) === 'abc123' && S.filesOf(page('x')).includes('app-03.aaaaaaaaaa.js') && S.filesOf(page('x')).includes('favicon.ico') && !S.filesOf(page('x')).some(f => f.includes('..') || f.startsWith('http')), S.filesOf(page('x')));
ck('mime types', S.mime('a.js').startsWith('text/javascript') && S.mime('m.webmanifest').includes('manifest') && S.mime('i.png') === 'image/png');
ck('serves the installer copy when nothing is downloaded', S.root(live, bun) === bun);
(async () => {
  let site = { build: 'aaaa1111', down: false, miss: null };
  const ft = async u => { if (site.down) throw new Error('offline'); return page(site.build); };
  const fb = async u => { if (site.down) throw new Error('offline'); const f = u.split('/').pop(); if (f === site.miss) return null; return Buffer.from('file ' + f + ' ' + site.build); };
  const A = o => S.update(Object.assign({ base: 'https://w/', live, bundled: bun, next, ver: '1.2.0', fetchText: ft, fetchBuf: fb }, o || {}));
  ck('same build = nothing to do', await A() === 'same');
  site.down = true; ck('offline = no error, nothing changes', await A() === 'offline' && !fs.existsSync(next));
  site.down = false; site.build = 'bbbb2222'; site.miss = 'app-03.aaaaaaaaaa.js';
  ck('a missing script file = download dropped, nothing half-written', await A() === 'fail' && !fs.existsSync(next));
  site.miss = null; ck('new build downloads into the staging folder', await A() === 'ready' && fs.existsSync(path.join(next, '.done')) && fs.existsSync(path.join(next, 'app-03.aaaaaaaaaa.js')) && S.buildOf(fs.readFileSync(path.join(next, 'index.html'), 'utf8')) === 'bbbb2222');
  ck('still serving the old copy until promoted', S.root(live, bun) === bun);
  ck('asking again does not download again', await A({ fetchBuf: async () => { throw new Error('should not fetch'); } }) === 'ready');
  ck('promote makes it live and removes staging', S.promote(live, next, '1.2.0') && S.root(live, bun) === live && !fs.existsSync(next) && S.buildOf(fs.readFileSync(path.join(live, 'index.html'), 'utf8')) === 'bbbb2222');
  ck('after promote the same build = same', await A() === 'same');
  S.reset(live, next, '1.2.0'); ck('same app version keeps the downloaded copy', S.root(live, bun) === live);
  S.reset(live, next, '1.3.0'); ck('a new installer drops the downloaded copy', S.root(live, bun) === bun);
  ck('promote without a finished download does nothing', S.promote(live, next, '1.2.0') === false);
  fs.rmSync(T, { recursive: true, force: true }); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
