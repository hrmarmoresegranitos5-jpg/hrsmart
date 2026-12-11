// Programa para Windows do sistema de barbearia da HR Smart (geral ou com a marca do cliente)
// Abre o sistema online numa janela própria. Tudo que muda no sistema chega sozinho, sem reinstalar.
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const zap = require('./zap'); // WhatsApp da barbearia pelo QR Code

let MARCA = { nome: 'Barbearia HR Smart' }; try { MARCA = { ...MARCA, ...JSON.parse(fs.readFileSync(path.join(__dirname, 'marca.json'), 'utf8')) }; } catch (e) {}
const ORIGEM = 'https://hrmarmoresegranitos5-jpg.github.io';
const ENDERECO = ORIGEM + '/hrsmart/barbearia/index.html';
// O login do Google recusa navegadores "embutidos": o programa se apresenta como o Chrome comum
app.userAgentFallback = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome} Safari/537.36`;
app.setAppUserModelId('com.hrsmart.' + (MARCA.marca || 'barbearia')); // notificações do Windows com o nome e o ícone certos

let win = null;
if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); });

const loginGoogle = u => /(^|\.)firebaseapp\.com$|(^|\.)web\.app$|^accounts\.google\.com$|^accounts\.youtube\.com$|(^|\.)google\.com(\.br)?$|(^|\.)gstatic\.com$/.test(u.hostname);
const doSistema = u => u.origin === ORIGEM && u.pathname.startsWith('/hrsmart/barbearia/');

function janela() {
  win = new BrowserWindow({
    width: 1366, height: 860, minWidth: 380, minHeight: 600, show: false,
    title: MARCA.nome, backgroundColor: '#0e0f11', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false, additionalArguments: ['--versao=' + app.getVersion()] },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadURL(ENDERECO);
  win.webContents.on('did-start-navigation', (e, url, noMesmoDoc, principal) => { if (principal && !noMesmoDoc) zap.paginaSaiu(); });

  // Sem internet: mostra uma tela simples e tenta de novo sozinho
  win.webContents.on('did-fail-load', (e, codigo, desc, url, principal) => { if (principal && codigo !== -3) win.loadFile(path.join(__dirname, 'offline.html')); });
  // Se a tela travar, recarrega
  win.webContents.on('render-process-gone', () => setTimeout(() => { try { win.loadURL(ENDERECO); } catch (e) {} }, 800));

  // Janelas novas: login do Google abre dentro do programa; WhatsApp, Instagram e o resto abrem no navegador/WhatsApp
  win.webContents.setWindowOpenHandler(({ url }) => {
    let u; try { u = new URL(url); } catch (e) { return { action: 'deny' }; }
    if (loginGoogle(u)) return { action: 'allow', overrideBrowserWindowOptions: { width: 520, height: 700, autoHideMenuBar: true, parent: win, backgroundColor: '#ffffff', title: 'Entrar com Google' } };
    if (/^(https?|whatsapp|mailto|tel):/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    let u; try { u = new URL(url); } catch (_) { return; }
    if (u.protocol === 'file:' || doSistema(u) || loginGoogle(u)) return;
    e.preventDefault(); shell.openExternal(url);
  });

  // Atalhos: F5 atualiza · F11 tela cheia · Ctrl + e Ctrl - zoom · F12 suporte
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    const wc = win.webContents, c = k.control || k.meta;
    if (k.key === 'F5' || (c && k.key.toLowerCase() === 'r')) { e.preventDefault(); wc.getURL().startsWith('file:') ? win.loadURL(ENDERECO) : wc.reloadIgnoringCache(); }
    else if (k.key === 'F11') { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
    else if (k.key === 'F12') { e.preventDefault(); wc.toggleDevTools(); }
    else if (c && (k.key === '=' || k.key === '+')) { e.preventDefault(); wc.setZoomLevel(Math.min(wc.getZoomLevel() + 0.5, 3)); }
    else if (c && k.key === '-') { e.preventDefault(); wc.setZoomLevel(Math.max(wc.getZoomLevel() - 0.5, -3)); }
    else if (c && k.key === '0') { e.preventDefault(); wc.setZoomLevel(0); }
  });
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  // Na primeira vez, abre junto com o Windows (o notebook do balcão já liga com o sistema aberto)
  try {
    const marca = path.join(app.getPath('userData'), 'primeira-vez.ok');
    if (!fs.existsSync(marca) && app.isPackaged) { app.setLoginItemSettings({ openAtLogin: true }); fs.writeFileSync(marca, new Date().toISOString()); }
  } catch (e) {}
  janela();
  zap.iniciar(() => win);
});
app.on('window-all-closed', () => app.quit());
