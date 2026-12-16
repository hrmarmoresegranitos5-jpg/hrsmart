const { contextBridge, ipcRenderer } = require('electron');
const versao = (process.argv.find(a => a.startsWith('--versao=')) || '').split('=')[1] || '';
contextBridge.exposeInMainWorld('desktop', {
  app: 'mercadinho', versao, plataforma: process.platform,
  imprimir: opts => ipcRenderer.invoke('imprimir', opts || {}),        // cupom direto na impressora, sem janela
  impressoras: () => ipcRenderer.invoke('impressoras'),                // lista para escolher em Ajustes
  marca: m => ipcRenderer.invoke('marca', m || {}),
  portasCom: () => ipcRenderer.invoke('portas-com'),                  // portas COM (impressora Bluetooth/USB-serial)
  imprimirCom: o => ipcRenderer.invoke('imprimir-com', o || {}),
  groq: o => ipcRenderer.invoke('groq', o || {}),                      // pesquisa de produto pela Groq (sem bloqueio do navegador)      // cupom em texto ESC/POS direto na porta COM                    // nome, logo e cor da loja na janela do programa
});
