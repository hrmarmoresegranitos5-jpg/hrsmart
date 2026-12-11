const { contextBridge } = require('electron');
const versao = (process.argv.find(a => a.startsWith('--versao=')) || '').split('=')[1] || '';
contextBridge.exposeInMainWorld('desktop', { app: 'bittencourtt', versao, plataforma: process.platform });
