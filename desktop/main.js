const { app, BrowserWindow, ipcMain, powerSaveBlocker, shell } = require('electron');
const path = require('path'), fs = require('fs');
const server = require('./server');
const PORT = 47811;                       // pevný port = stálé úložiště rozkoukaných a oblíbených
const DEFAULT_CATALOG_URL = 'https://raw.githubusercontent.com/alesprochazka-cpu/Volne-KINO/main/catalog.json';           // výchozí adresa online katalogu; prázdná = vestavěný katalog
const cfgFile = () => path.join(app.getPath('userData'), 'config.json');
const cfg = () => { try { return JSON.parse(fs.readFileSync(cfgFile(), 'utf8')); } catch (e) { return {}; } };
const catalogUrl = () => { const c = cfg(); return c.catalogUrl || DEFAULT_CATALOG_URL; };
// Pojistka: kdyby systém nepřidělil aplikaci vlastní složku, nezapisovat přímo do společné složky dat.
if (path.resolve(app.getPath('userData')) === path.resolve(app.getPath('appData'))) app.setPath('userData', path.join(app.getPath('appData'), 'VolneKino'));
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
let win, blocker = null;
ipcMain.on('getCatalogUrl', e => { e.returnValue = catalogUrl(); });
ipcMain.on('setCatalogUrl', (e, url) => { fs.mkdirSync(path.dirname(cfgFile()), { recursive: true }); fs.writeFileSync(cfgFile(), JSON.stringify({ ...cfg(), catalogUrl: url.trim() })); });
ipcMain.on('keepScreenOn', (e, on) => {
  if (on && blocker === null) blocker = powerSaveBlocker.start('prevent-display-sleep');
  else if (!on && blocker !== null) { powerSaveBlocker.stop(blocker); blocker = null; }
});
// Novější rozhraní z GitHubu: stáhne se na pozadí do složky uživatele a použije při příštím spuštění.
const UPDATE_BASE = process.env.VK_UPDATE_BASE || 'https://raw.githubusercontent.com/alesprochazka-cpu/Volne-KINO/main/app/src/main/assets/www/';
const readV = dir => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')).v || 0; } catch (e) { return 0; } };
async function checkForUiUpdate(current, dst) {
  try {
    const get = async name => { const r = await fetch(UPDATE_BASE + name, { cache: 'no-store' }); if (!r.ok) throw new Error('http'); return Buffer.from(await r.arrayBuffer()); };
    const man = JSON.parse((await get('manifest.json')).toString('utf8'));
    if (!(man.v > current)) return;
    const tmp = dst + '_tmp'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
    for (const name of man.files) { if (!/^[A-Za-z0-9_.-]+$/.test(name)) return; const b = await get(name); if (!b.length) return; fs.writeFileSync(path.join(tmp, name), b); }
    fs.copyFileSync(path.join(__dirname, 'www', 'catalog.json'), path.join(tmp, 'catalog.json'));   // vestavěný katalog jako záloha
    fs.writeFileSync(path.join(tmp, 'manifest.json'), JSON.stringify(man));
    fs.rmSync(dst, { recursive: true, force: true }); fs.renameSync(tmp, dst);
  } catch (e) { /* bez připojení nebo bez aktualizace: zůstává stávající rozhraní */ }
}
app.whenReady().then(async () => {
  const bundledDir = path.join(__dirname, 'www'), updDir = path.join(app.getPath('userData'), 'www');
  const bundled = readV(bundledDir), stored = readV(updDir);
  const upd = checkForUiUpdate(Math.max(bundled, stored), updDir);
  if (process.env.VK_SELFTEST) await upd;
  await server.start(stored > bundled ? updDir : bundledDir, PORT, catalogUrl);
  win = new BrowserWindow({ width: 1366, height: 768, backgroundColor: '#0d0f14', autoHideMenuBar: true, title: 'Volné kino',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  win.setMenu(null);
  const home = 'http://127.0.0.1:' + PORT + '/www/index.html';
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('http://127.0.0.1:' + PORT + '/')) e.preventDefault(); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadURL(home);
  if (process.env.VK_SELFTEST) require('./selftest')(win);
});
app.on('window-all-closed', () => app.quit());
