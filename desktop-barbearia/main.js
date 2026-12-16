// Programa para Windows do sistema de barbearia da HR Smart (geral ou com a marca do cliente)
// Abre o sistema online numa janela própria. Tudo que muda no sistema chega sozinho, sem reinstalar.
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const zap = require('./zap'); // WhatsApp da barbearia pelo QR Code
const https = require('https');
const os = require('os');
const { spawn } = require('child_process');
const { ipcMain } = require('electron');

let MARCA = { nome: 'Barbearia HR Smart' }; try { MARCA = { ...MARCA, ...JSON.parse(fs.readFileSync(path.join(__dirname, 'marca.json'), 'utf8')) }; } catch (e) {}
// Instalou o programa com outro nome (o geral e o com a marca da barbearia são programas diferentes):
// traz o login e os dados do outro, pra não ter que entrar com o Gmail de novo
try {
  const ud = app.getPath('userData'), base = path.dirname(ud);
  if (!fs.existsSync(path.join(ud, 'IndexedDB'))) {
    for (const nome of ['Bittencourtt Barbershop', 'Barbearia HR Smart', 'hrsmart-bittencourtt', 'hrsmart-barbearia', 'hrsmart-padrao']) {
      const o = path.join(base, nome); if (o === ud || !fs.existsSync(path.join(o, 'IndexedDB'))) continue;
      fs.mkdirSync(ud, { recursive: true });
      for (const d of ['IndexedDB', 'Local Storage', 'Session Storage', 'whatsapp']) { try { if (fs.existsSync(path.join(o, d))) fs.cpSync(path.join(o, d), path.join(ud, d), { recursive: true, force: true }); } catch (e) {} }
      break;
    }
  }
} catch (e) {}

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
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false, additionalArguments: ['--versao=' + app.getVersion(), '--servidor=' + (process.env.HRSMART_SERVIDOR === '1' ? '1' : '0')] },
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
  // Botão direito: Recortar, Copiar, Colar
  win.webContents.on('context-menu', (e, p) => {
    const itens = [];
    if (p.isEditable) itens.push({ role: 'cut', label: 'Recortar', enabled: p.editFlags.canCut }, { role: 'copy', label: 'Copiar', enabled: p.editFlags.canCopy }, { role: 'paste', label: 'Colar', enabled: p.editFlags.canPaste }, { type: 'separator' }, { role: 'selectAll', label: 'Selecionar tudo' });
    else if (p.selectionText) itens.push({ role: 'copy', label: 'Copiar' });
    if (itens.length) Menu.buildFromTemplate(itens).popup({ window: win });
  });
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  // Menu escondido só com Editar: assim Ctrl+C / Ctrl+V / Ctrl+X / Ctrl+A funcionam em todo campo
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Editar', submenu: [{ role: 'undo', label: 'Desfazer' }, { role: 'redo', label: 'Refazer' }, { type: 'separator' }, { role: 'cut', label: 'Recortar' }, { role: 'copy', label: 'Copiar' }, { role: 'paste', label: 'Colar' }, { role: 'selectAll', label: 'Selecionar tudo' }] }]));
  // Na primeira vez, abre junto com o Windows (o notebook do balcão já liga com o sistema aberto)
  try {
    const marca = path.join(app.getPath('userData'), 'primeira-vez.ok');
    if (!fs.existsSync(marca) && app.isPackaged) { app.setLoginItemSettings({ openAtLogin: true }); fs.writeFileSync(marca, new Date().toISOString()); }
  } catch (e) {}
  janela();
  zap.iniciar(() => win);
});
app.on('window-all-closed', () => app.quit());

// ---- O programa se atualiza sozinho: confere no GitHub se saiu versão nova do programa (com a mesma marca),
// avisa o sistema (botão "Atualizar programa") e, ao confirmar, baixa e instala por cima, sem perder o login.
const REPO = 'hrmarmoresegranitos5-jpg/hrsmart';
let NOVO = null;
const maior = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
function pegaJson(url) {
  return new Promise((ok, erro) => https.get(url, { headers: { 'user-agent': 'hrsmart-barbearia', accept: 'application/vnd.github+json' } }, r => {
    if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return pegaJson(r.headers.location).then(ok, erro);
    let d = ''; r.on('data', c => d += c); r.on('end', () => { try { ok(JSON.parse(d)); } catch (e) { erro(e); } });
  }).on('error', erro));
}
function baixa(url, dest) {
  return new Promise((ok, erro) => https.get(url, { headers: { 'user-agent': 'hrsmart-barbearia' } }, r => {
    if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return baixa(r.headers.location, dest).then(ok, erro);
    if (r.statusCode !== 200) return erro(new Error('HTTP ' + r.statusCode));
    const f = fs.createWriteStream(dest); r.pipe(f); f.on('finish', () => f.close(() => ok(dest))); f.on('error', erro);
  }).on('error', erro));
}
async function procuraVersao() {
  if (!app.isPackaged) return;
  try {
    const rel = await pegaJson(`https://api.github.com/repos/${REPO}/releases/latest`);
    const v = String(rel.tag_name || '').replace(/^barbearia-v/, ''), exe = MARCA.instalador || 'Barbearia-HR-Smart-Instalador.exe';
    const asset = (rel.assets || []).find(a => a.name === exe);
    if (v && asset && maior(v, app.getVersion())) { NOVO = { versao: v, url: asset.browser_download_url }; if (win && !win.isDestroyed()) win.webContents.send('app:novo', { versao: v }); }
  } catch (e) {}
}
ipcMain.handle('app:novo', () => NOVO && { versao: NOVO.versao });
ipcMain.handle('app:atualizar', async () => {
  if (!NOVO) return { ok: false, erro: 'Já está na versão mais nova' };
  try {
    const dest = path.join(os.tmpdir(), 'hrsmart-atualizacao-' + NOVO.versao + '.exe');
    await baixa(NOVO.url, dest);
    spawn(dest, ['/S', '--force-run'], { detached: true, stdio: 'ignore' }).unref(); // instala por cima e abre de novo
    setTimeout(() => app.quit(), 800);
    return { ok: true };
  } catch (e) { return { ok: false, erro: e.message || String(e) }; }
});
app.whenReady().then(() => { setTimeout(procuraVersao, 15000); setInterval(procuraVersao, 6 * 3600e3); });
