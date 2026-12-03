const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('Native', {
  getCatalogUrl: () => ipcRenderer.sendSync('getCatalogUrl'),
  setCatalogUrl: url => ipcRenderer.send('setCatalogUrl', String(url || '')),
  keepScreenOn: on => ipcRenderer.send('keepScreenOn', !!on)
});
