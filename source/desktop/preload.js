const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('abiDesktop', { isDesktop: true, save: (n, t) => ipcRenderer.invoke('abi:save', n, t), list: () => ipcRenderer.invoke('abi:list'), openFolder: () => ipcRenderer.invoke('abi:folder') });
