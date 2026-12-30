const { contextBridge, ipcRenderer } = require('electron');
const versao = (process.argv.find(a => a.startsWith('--versao=')) || '').split('=')[1] || '';
const servidor = process.argv.includes('--servidor=1'); // rodando no servidor na nuvem (24 h)
// WhatsApp da barbearia (QR Code): o sistema liga, mostra o QR, recebe e envia por aqui
const zap = {
  figurinhas: true, // sabe mandar figurinha (1.8+)
  botoes: true, // este programa sabe mandar botões e listas
  ligar: () => ipcRenderer.invoke('zap:ligar'),
  desligar: () => ipcRenderer.invoke('zap:desligar'),
  estado: () => ipcRenderer.invoke('zap:estado'),
  enviar: dados => ipcRenderer.invoke('zap:enviar', dados),
  lido: dados => ipcRenderer.invoke('zap:lido', dados),
  pronto: () => ipcRenderer.invoke('zap:pronto'),
  ok: id => ipcRenderer.invoke('zap:ok', id),
  aoEstado: cb => { ipcRenderer.removeAllListeners('zap:estado'); ipcRenderer.on('zap:estado', (e, d) => cb(d)); },
  aoMsg: cb => { ipcRenderer.removeAllListeners('zap:msg'); ipcRenderer.on('zap:msg', (e, d) => cb(d)); },
  aoEu: cb => { ipcRenderer.removeAllListeners('zap:eu'); ipcRenderer.on('zap:eu', (e, d) => cb(d)); },
  apagar: dados => ipcRenderer.invoke('zap:apagar', dados),
};
// atualização do próprio programa (baixa e instala por cima, sem perder o login)
const programa = {
  novo: () => ipcRenderer.invoke('app:novo'),
  atualizar: () => ipcRenderer.invoke('app:atualizar'),
  aoNovo: cb => { ipcRenderer.removeAllListeners('app:novo'); ipcRenderer.on('app:novo', (e, d) => cb(d)); },
};
contextBridge.exposeInMainWorld('desktop', { app: 'barbearia', versao, servidor, plataforma: process.platform, zap, programa });
