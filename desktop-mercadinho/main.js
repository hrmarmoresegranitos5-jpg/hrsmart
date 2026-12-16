// Programa para Windows do sistema de mercadinho da HR Smart (geral ou com a marca do cliente)
// Abre o sistema online numa janela própria. Tudo que muda no sistema chega sozinho, sem reinstalar.
// Extras do computador do caixa: imprime o cupom direto na impressora térmica e usa a logo e o nome da loja.
const { app, BrowserWindow, shell, Menu, ipcMain, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let MARCA = { nome: 'Mercadinho HR Smart' }; try { MARCA = { ...MARCA, ...JSON.parse(fs.readFileSync(path.join(__dirname, 'marca.json'), 'utf8')) }; } catch (e) {}
const ORIGEM = process.env.HRSM_ORIGEM || 'https://hrmarmoresegranitos5-jpg.github.io'; // HRSM_ORIGEM: só pra testes do suporte
// Instalador de demonstração (marca com "demo"): abre direto a demonstração daquele ramo (ex.: padaria), sem login
const DEMO = MARCA.demo ? '?demo' + (MARCA.demo === 'geral' ? '' : '&tipo=' + encodeURIComponent(MARCA.demo)) : (process.env.HRSM_DEMO ? '?demo' : '');
const ENDERECO = ORIGEM + '/hrsmart/mercadinho/index.html' + DEMO;
// O login do Google recusa navegadores "embutidos": o programa se apresenta como o Chrome comum
app.userAgentFallback = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome} Safari/537.36`;
app.setAppUserModelId('com.hrsmart.' + (MARCA.marca === 'padrao' ? 'mercadinho' : MARCA.marca || 'mercadinho'));

let win = null;
if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); });

// Marca da loja (guardada no computador depois do primeiro acesso: título, ícone da janela e tela sem internet)
const arqMarca = () => path.join(app.getPath('userData'), 'marca-loja.json');
const arqLogo = () => path.join(app.getPath('userData'), 'logo-loja.png');
let LOJA = null;
function lerLoja() { try { LOJA = JSON.parse(fs.readFileSync(arqMarca(), 'utf8')); } catch (e) { LOJA = null; } }
function iconeLoja() { try { if (LOJA?.logo && fs.existsSync(arqLogo())) { const im = nativeImage.createFromPath(arqLogo()); if (!im.isEmpty()) return im; } } catch (e) {} return path.join(__dirname, 'build', 'icon.png'); }
const tituloLoja = () => LOJA?.nome || MARCA.nome;

const loginGoogle = u => /(^|\.)firebaseapp\.com$|(^|\.)web\.app$|^accounts\.google\.com$|^accounts\.youtube\.com$|(^|\.)google\.com(\.br)?$|(^|\.)gstatic\.com$/.test(u.hostname);
const doSistema = u => u.origin === ORIGEM && u.pathname.startsWith('/hrsmart/mercadinho/');
const telaOffline = () => win.loadFile(path.join(__dirname, 'offline.html'), { query: { nome: tituloLoja(), cor: LOJA?.cor || '', logo: LOJA?.logo && fs.existsSync(arqLogo()) ? 'file:///' + arqLogo().replace(/\\/g, '/') : '' } });

function janela() {
  win = new BrowserWindow({
    width: 1366, height: 860, minWidth: 380, minHeight: 600, show: false,
    title: tituloLoja(), backgroundColor: '#0e0f11', autoHideMenuBar: true, icon: iconeLoja(),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false, additionalArguments: ['--versao=' + app.getVersion()] },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadURL(ENDERECO);
  win.on('page-title-updated', (e, t) => { if (LOJA?.nome) { e.preventDefault(); win.setTitle(LOJA.nome); } });

  // Sem internet: mostra uma tela simples com a marca da loja e tenta de novo sozinho
  win.webContents.on('did-fail-load', (e, codigo, desc, url, principal) => { if (principal && codigo !== -3) telaOffline(); });
  // Se a tela travar, recarrega
  win.webContents.on('render-process-gone', () => setTimeout(() => { try { win.loadURL(ENDERECO); } catch (e) {} }, 800));

  // Janelas novas: login do Google abre dentro do programa; WhatsApp e o resto abrem no navegador/WhatsApp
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

  // Atalhos do programa: F5 atualiza · F11 tela cheia · Ctrl + e Ctrl - zoom · F12 suporte (F1 a F9 ficam pro caixa)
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

// ---------- Ponte com o sistema (só a página do mercadinho pode chamar) ----------
const daPagina = e => { try { return doSistema(new URL(e.senderFrame.url)); } catch (_) { return false; } };
ipcMain.handle('impressoras', async e => { if (!daPagina(e) || !win) return []; try { return await win.webContents.getPrintersAsync(); } catch (_) { return []; } });
ipcMain.handle('imprimir', (e, o) => new Promise(res => {
  if (!daPagina(e) || !win) return res({ ok: false, erro: 'sem permissão' });
  const opts = { silent: true, printBackground: true, margins: { marginType: 'none' } };
  if (o && o.impressora) opts.deviceName = String(o.impressora);
  win.webContents.print(opts, (ok, erro) => res({ ok, erro: ok ? '' : (erro || 'impressora não respondeu') }));
}));
ipcMain.handle('marca', (e, m) => {
  if (!daPagina(e) || !m) return false;
  try {
    const nome = String(m.nome || '').slice(0, 80), cor = /^#[0-9a-f]{6}$/i.test(m.cor || '') ? m.cor : '';
    let logo = false;
    if (/^data:image\/(png|jpe?g|webp);base64,/.test(m.logo || '') && m.logo.length < 600000) {
      const im = nativeImage.createFromDataURL(m.logo);
      if (!im.isEmpty()) { fs.writeFileSync(arqLogo(), im.toPNG()); logo = true; if (win) win.setIcon(im); }
    }
    LOJA = { nome, cor, logo }; fs.writeFileSync(arqMarca(), JSON.stringify(LOJA));
    if (win && nome) win.setTitle(nome);
    return true;
  } catch (_) { return false; }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  lerLoja();
  // Na primeira vez, abre junto com o Windows (o computador do caixa já liga com o sistema aberto)
  try {
    const ok = path.join(app.getPath('userData'), 'primeira-vez.ok');
    if (!fs.existsSync(ok) && app.isPackaged) { app.setLoginItemSettings({ openAtLogin: true }); fs.writeFileSync(ok, new Date().toISOString()); }
  } catch (e) {}
  janela();
});
app.on('window-all-closed', () => app.quit());
