const { app, BrowserWindow, ipcMain, powerSaveBlocker, shell } = require('electron');
const path = require('path'), fs = require('fs');
const server = require('./server');
const PORT = 47811;                       // pevný port = stálé úložiště rozkoukaných a oblíbených
const DEFAULT_CATALOG_URL = 'https://raw.githubusercontent.com/alesprochazka-cpu/Volne-KINO/main/catalog.json';           // výchozí adresa online katalogu; prázdná = vestavěný katalog
const cfgFile = () => path.join(app.getPath('userData'), 'config.json');
const cfg = () => { try { return JSON.parse(fs.readFileSync(cfgFile(), 'utf8')); } catch (e) { return {}; } };
const catalogUrl = () => { const c = cfg(); return typeof c.catalogUrl === 'string' ? c.catalogUrl : DEFAULT_CATALOG_URL; };
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
let win, blocker = null;
ipcMain.on('getCatalogUrl', e => { e.returnValue = catalogUrl(); });
ipcMain.on('setCatalogUrl', (e, url) => { fs.mkdirSync(path.dirname(cfgFile()), { recursive: true }); fs.writeFileSync(cfgFile(), JSON.stringify({ ...cfg(), catalogUrl: url.trim() })); });
ipcMain.on('keepScreenOn', (e, on) => {
  if (on && blocker === null) blocker = powerSaveBlocker.start('prevent-display-sleep');
  else if (!on && blocker !== null) { powerSaveBlocker.stop(blocker); blocker = null; }
});
app.whenReady().then(async () => {
  await server.start(path.join(__dirname, 'www'), PORT, catalogUrl);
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
