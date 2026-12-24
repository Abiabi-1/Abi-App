// Copies the deployed app files (repository root) into ./site so the installer carries them (offline start). Run by `npm run dist`.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', '..'), dst = path.join(__dirname, 'site');
fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst, { recursive: true });
const keep = f => /^(index\.html|sw\.js|manifest\.webmanifest|config\.js|favicon.*|icon-.*\.png|app-\d+\.[0-9a-f]+\.js)$/.test(f);
const list = fs.readdirSync(src).filter(keep); let n = 0;
list.forEach(f => { fs.copyFileSync(path.join(src, f), path.join(dst, f)); n++; });
fs.cpSync(path.join(src, 'art'), path.join(dst, 'art'), { recursive: true });
if (!fs.existsSync(path.join(dst, 'index.html'))) { console.error('index.html missing in ' + src); process.exit(1); }
console.log('site: ' + n + ' files copied');
