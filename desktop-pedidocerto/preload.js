// Ponte da impressão: o sistema pede, o programa imprime direto, sem abrir janela.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('PCImp', { lista: () => ipcRenderer.invoke('imp-lista'), imprime: o => ipcRenderer.invoke('imp-imprime', o) });
