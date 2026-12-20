// Abi App desktop shell (Windows). Loads the live site, keeps one window, and saves every download / backup straight into Documents\AbiApp.
const { app, BrowserWindow, Menu, shell, ipcMain, dialog, protocol, net } = require('electron');
const path = require('path'), fs = require('fs');
const ONLINE = 'https://abi-app-nine.vercel.app/';   // only used to fetch newer pages; the app itself opens from local files
const URL = 'abi://app/';
const SITE = require('./site.js');
protocol.registerSchemesAsPrivileged([{ scheme: 'abi', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
const LIVE = () => path.join(app.getPath('userData'), 'site'), NEXT = () => path.join(app.getPath('userData'), 'site-next');
const BUNDLED = () => app.isPackaged ? path.join(process.resourcesPath, 'site') : path.join(__dirname, 'site');
const DIR = () => { const d = path.join(app.getPath('documents'), 'AbiApp'); fs.mkdirSync(d, { recursive: true }); return d; };
const safe = n => String(n || 'file').replace(/[^\w.\- ]+/g, '_').slice(0, 120);
if (!app.requestSingleInstanceLock()) app.quit();
let win = null;
function make() {
  win = new BrowserWindow({ width: 1366, height: 860, backgroundColor: '#000000', title: 'Abi App', icon: path.join(__dirname, 'build', 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  win.loadURL(URL);
  win.webContents.setWindowOpenHandler(({ url }) => { if (!url.startsWith(URL)) shell.openExternal(url); return { action: url.startsWith(URL) ? 'allow' : 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(URL)) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('did-fail-load', (e, code, d, u, main) => { if (main) win.loadURL('data:text/html,' + encodeURIComponent('<body style="background:#000;color:#fff;font:16px system-ui;display:grid;place-items:center;height:100vh"><div style="text-align:center"><h2>Abi App is offline</h2><p>Check the connection, then press Ctrl+R.</p></div></body>')); });
  win.webContents.session.on('will-download', (e, item) => { const p = path.join(DIR(), safe(item.getFilename())); item.setSavePath(p); item.once('done', (_, st) => { if (st === 'completed' && win) win.setTitle('Abi App - saved ' + path.basename(p)); }); });
  win.on('closed', () => { win = null; });
}
ipcMain.handle('abi:save', (e, name, text) => { const p = path.join(DIR(), safe(name)); fs.writeFileSync(p, String(text), 'utf8'); return p; });
ipcMain.handle('abi:list', () => fs.readdirSync(DIR()).map(n => { const s = fs.statSync(path.join(DIR(), n)); return { n, size: s.size, t: s.mtimeMs }; }).sort((a, b) => b.t - a.t).slice(0, 200));
ipcMain.handle('abi:folder', () => shell.openPath(DIR()));

// ---- R338: the app's data lives in plain files on this computer (one file per key, folder "store" in the app data folder), not in the browser storage.
// The page keeps everything in memory and sends changes here; writes are atomic (temp file + rename). A copy of the whole store is made once a day into Documents\AbiApp\auto-backup (last 7 kept).
const STORE = () => { const d = path.join(app.getPath('userData'), 'store'); fs.mkdirSync(d, { recursive: true }); return d; };
const enc = k => encodeURIComponent(String(k)).replace(/\*/g, '%2A') + '.json';
const dec = n => decodeURIComponent(n.replace(/\.json$/, ''));
function wr(k, v) { const f = path.join(STORE(), enc(k)), t = f + '.tmp'; fs.writeFileSync(t, String(v), 'utf8'); fs.renameSync(t, f); }
function dailyCopy() {
  try { const day = new Date().toISOString().slice(0, 10), root = path.join(DIR(), 'auto-backup'), to = path.join(root, day); if (fs.existsSync(to)) return; fs.mkdirSync(root, { recursive: true }); fs.cpSync(STORE(), to, { recursive: true });
    fs.readdirSync(root).filter(n => /^\d{4}-\d\d-\d\d$/.test(n)).sort().slice(0, -7).forEach(n => fs.rmSync(path.join(root, n), { recursive: true, force: true })); } catch (e) {}
}
ipcMain.on('abi:kvload', e => {
  try { const d = STORE(), data = {}; let n = 0; fs.readdirSync(d).forEach(f => { if (!/\.json$/.test(f)) return; try { data[dec(f)] = fs.readFileSync(path.join(d, f), 'utf8'); n++; } catch (x) {} });
    e.returnValue = { ok: true, data, fresh: !fs.existsSync(path.join(d, '.ready')), n, dir: d }; dailyCopy(); } catch (x) { e.returnValue = { ok: false, data: {}, fresh: false, err: String(x) }; }
});
ipcMain.on('abi:kvset', (e, o) => { try { Object.keys(o || {}).forEach(k => wr(k, o[k])); } catch (x) {} });
ipcMain.on('abi:kvdel', (e, ks) => { try { (ks || []).forEach(k => { try { fs.unlinkSync(path.join(STORE(), enc(k))); } catch (x) {} }); } catch (x) {} });
ipcMain.on('abi:kvclear', () => { try { fs.readdirSync(STORE()).filter(f => /\.json$/.test(f)).forEach(f => fs.unlinkSync(path.join(STORE(), f))); } catch (x) {} });
ipcMain.on('abi:kvready', () => { try { fs.writeFileSync(path.join(STORE(), '.ready'), String(Date.now())); } catch (x) {} });
ipcMain.handle('abi:storefolder', () => shell.openPath(STORE()));
// ---- R339: when online, fetch a newer copy of the pages in the background; it is used at the next start or when "Update now" is pressed
let siteState = '';
async function checkSite() {
  try { const r = await SITE.update({ base: ONLINE, live: LIVE(), bundled: BUNDLED(), next: NEXT(), ver: app.getVersion(),
      fetchText: async u => { const x = await net.fetch(u, { cache: 'no-store' }); if (!x.ok) throw new Error('http'); return x.text(); },
      fetchBuf: async u => { const x = await net.fetch(u, { cache: 'no-store' }); return x.ok ? Buffer.from(await x.arrayBuffer()) : null; } });
    if (r === 'ready' && siteState !== 'ready') { siteState = 'ready'; offerUpdate(); } } catch (e) {}
}
function offerUpdate() {
  if (!win) return;
  win.webContents.executeJavaScript(`(function(){if(document.getElementById('appUpdBar'))return;var b=document.createElement('div');b.id='appUpdBar';b.style.cssText='position:fixed;left:12px;right:12px;bottom:76px;z-index:2147483000;background:#111;color:#fff;border-radius:14px;padding:12px 14px;font:600 14px system-ui,sans-serif;display:flex;gap:12px;align-items:center;justify-content:space-between';b.innerHTML='<span>A new version of the app is ready.</span><button type="button" class="upd-btn" style="background:#e0364b;color:#fff;border:0;border-radius:14px;padding:11px 18px;font:800 14px system-ui,sans-serif;cursor:pointer">Update now</button>';document.body.appendChild(b);b.querySelector('button').onclick=function(){window.abiDesktop&&window.abiDesktop.applySite&&window.abiDesktop.applySite()}})()`).catch(() => {});
}
ipcMain.on('abi:applysite', () => { SITE.promote(LIVE(), NEXT(), app.getVersion()); siteState = ''; if (win) win.reload(); });
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'App', submenu: [{ label: 'Reload', accelerator: 'Ctrl+R', click: () => { SITE.promote(LIVE(), NEXT(), app.getVersion()); win && win.reload(); } }, { label: 'Open backup folder', click: () => shell.openPath(DIR()) }, { type: 'separator' }, { role: 'togglefullscreen' }, { role: 'quit' }] }]));
  // R339: pages come from local files (downloaded copy if newer, else the copy inside the installer)
  SITE.reset(LIVE(), NEXT(), app.getVersion()); SITE.promote(LIVE(), NEXT(), app.getVersion());
  protocol.handle('abi', req => {
    try { let p = decodeURIComponent(new (require('url').URL)(req.url).pathname); if (p === '/' || !p) p = '/index.html'; const base = SITE.root(LIVE(), BUNDLED()), f = path.normalize(path.join(base, p));
      if (!f.startsWith(base) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return new Response('not found', { status: 404 });
      return new Response(fs.readFileSync(f), { headers: { 'content-type': SITE.mime(f), 'cache-control': 'no-store' } }); } catch (e) { return new Response('error', { status: 500 }); }
  });
  make();
  setTimeout(checkSite, 15000); setInterval(checkSite, 3 * 3600 * 1000);
  if (app.isPackaged) { try { const { autoUpdater } = require('electron-updater'); autoUpdater.checkForUpdatesAndNotify().catch(() => {}); } catch (e) {} }   // updates come from the GitHub releases of the repository
});
app.on('window-all-closed', () => app.quit());
