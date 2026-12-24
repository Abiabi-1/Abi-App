// R339: the app's pages live in a local folder so the Windows app opens with no internet.
// Pure helpers (no Electron here) so they can be tested: file list of a page, build id, download into a staging folder, promote it, pick the folder to serve.
const fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const mime = f => MIME[path.extname(f).toLowerCase()] || 'application/octet-stream';
const buildOf = html => { const m = /name="app-build" content="([a-f0-9]+)"/.exec(html || ''); return m ? m[1] : ''; };
// every local file the page names (scripts, data-src bundles, icons, manifest) + the fixed extras
function filesOf(html) {
  const out = new Set(['index.html', 'sw.js', 'manifest.webmanifest', 'config.js', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'favicon.ico']);
  String(html || '').replace(/\b(?:src|href|data-src)="([^"#]+)"/g, (a, u) => { u = u.split('?')[0]; if (u && !/^([a-z]+:|\/\/|\/)/i.test(u) && !u.includes('..')) out.add(u); return a; });
  return [...out];
}
const has = d => { try { return fs.existsSync(path.join(d, 'index.html')); } catch (e) { return false; } };
const read = (d, f) => { try { return fs.readFileSync(path.join(d, f), 'utf8'); } catch (e) { return ''; } };
// folder to serve: the downloaded copy if there is one, else the copy that came with the installer
const root = (live, bundled) => has(live) ? live : bundled;
// a new install (new app version) drops the downloaded copy, the installer's own copy is newer then
function reset(live, next, ver) { try { if (read(live, '.appver') !== ver) { fs.rmSync(live, { recursive: true, force: true }); fs.rmSync(next, { recursive: true, force: true }); } } catch (e) {} }
// finished download -> live (called at start and when the user presses Update)
function promote(live, next, ver) {
  try { if (!fs.existsSync(path.join(next, '.done'))) return false; fs.rmSync(live, { recursive: true, force: true }); fs.renameSync(next, live); fs.writeFileSync(path.join(live, '.appver'), ver); return true; } catch (e) { return false; }
}
// fetchText(url) / fetchBuf(url) return a Promise (null / throw on failure). Returns 'same' | 'ready' | 'offline' | 'fail'
async function update({ base, live, bundled, next, ver, fetchText, fetchBuf }) {
  let html; try { html = await fetchText(base + 'index.html'); } catch (e) { return 'offline'; }
  const nb = buildOf(html); if (!nb) return 'fail';
  const cur = buildOf(read(root(live, bundled), 'index.html')); if (nb === cur) return 'same';
  if (read(next, '.build') === nb && fs.existsSync(path.join(next, '.done'))) return 'ready';
  try {
    fs.rmSync(next, { recursive: true, force: true }); fs.mkdirSync(next, { recursive: true });
    for (const f of filesOf(html)) {
      const dest = path.join(next, f); fs.mkdirSync(path.dirname(dest), { recursive: true });
      if (f === 'index.html') { fs.writeFileSync(dest, html); continue; }
      let b; try { b = await fetchBuf(base + f); } catch (e) { b = null; }
      if (!b) { if (/^app-\d+\./.test(f) || f === 'config.js') throw new Error('missing ' + f); continue; }   // scripts must all arrive; optional extras may be missing
      fs.writeFileSync(dest, b);
    }
    const art = path.join(root(live, bundled), 'art'); if (fs.existsSync(art)) fs.cpSync(art, path.join(next, 'art'), { recursive: true });   // R437: shop pictures are not named in the page; keep the ones we have
    fs.writeFileSync(path.join(next, '.build'), nb); fs.writeFileSync(path.join(next, '.done'), String(Date.now()));
    return 'ready';
  } catch (e) { try { fs.rmSync(next, { recursive: true, force: true }); } catch (x) {} return 'fail'; }
}
module.exports = { mime, buildOf, filesOf, root, reset, promote, update, has };
