const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('abiDesktop', { isDesktop: true, save: (n, t) => ipcRenderer.invoke('abi:save', n, t), list: () => ipcRenderer.invoke('abi:list'), openFolder: () => ipcRenderer.invoke('abi:folder'), applySite: () => ipcRenderer.send('abi:applysite'),
  // R338: data store in files (see main.js)
  kv: { load: () => ipcRenderer.sendSync('abi:kvload'), set: o => ipcRenderer.send('abi:kvset', o), del: ks => ipcRenderer.send('abi:kvdel', ks), clear: () => ipcRenderer.send('abi:kvclear'), ready: () => ipcRenderer.send('abi:kvready'), folder: () => ipcRenderer.invoke('abi:storefolder') } });
