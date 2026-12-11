const { contextBridge } = require('electron');
const versao = (process.argv.find(a => a.startsWith('--versao=')) || '').split('=')[1] || '';
contextBridge.exposeInMainWorld('desktop', { app: 'barbearia', versao, plataforma: process.platform });
