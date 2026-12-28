// Programa para Windows do sistema de mercadinho da HR Smart (geral ou com a marca do cliente)
// Abre o sistema online numa janela própria. Tudo que muda no sistema chega sozinho, sem reinstalar.
// Extras do computador do caixa: imprime o cupom direto na impressora térmica e usa a logo e o nome da loja.
const { app, BrowserWindow, shell, Menu, ipcMain, nativeImage, dialog } = require('electron');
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

  // Atalhos do programa: F5 atualiza · F11 tela cheia · Ctrl + e Ctrl - zoom · Ctrl+Shift+F12 suporte (F1 a F10 e F12 ficam pro caixa)
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    const wc = win.webContents, c = k.control || k.meta;
    if (k.key === 'F5' || (c && k.key.toLowerCase() === 'r')) { e.preventDefault(); wc.getURL().startsWith('file:') ? win.loadURL(ENDERECO) : wc.reloadIgnoringCache(); }
    else if (k.key === 'F11') { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
    else if (k.key === 'F12' && c && k.shift) { e.preventDefault(); wc.toggleDevTools(); }
    else if (c && (k.key === '=' || k.key === '+')) { e.preventDefault(); wc.setZoomLevel(Math.min(wc.getZoomLevel() + 0.5, 3)); }
    else if (c && k.key === '-') { e.preventDefault(); wc.setZoomLevel(Math.max(wc.getZoomLevel() - 0.5, -3)); }
    else if (c && k.key === '0') { e.preventDefault(); wc.setZoomLevel(0); }
  });
  win.on('closed', () => { win = null; });
}

// ---------- Ponte com o sistema (só a página do mercadinho pode chamar) ----------
const daPagina = e => { try { return doSistema(new URL(e.senderFrame.url)); } catch (_) { return false; } };
// Qual é a impressora padrão: o Electron parou de contar (versão 36), então pergunta ao Windows. O sistema usa isso para não mandar o cupom para o "Print to PDF"
let padraoVisto = { nome: '', em: 0 };
const impressoraPadrao = () => process.platform !== 'win32' || Date.now() - padraoVisto.em < 60e3 ? Promise.resolve(padraoVisto.nome) : new Promise(res => {
  const cmd = "[Console]::OutputEncoding=[Text.Encoding]::UTF8; (Get-CimInstance Win32_Printer -Filter 'Default=TRUE').Name";
  require('child_process').execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { timeout: 8000, windowsHide: true }, (err, out) => { const nome = err ? '' : String(out || '').trim(); if (nome) padraoVisto = { nome, em: Date.now() }; res(nome); });
});
ipcMain.handle('impressoras', async e => { if (!daPagina(e) || !win) return []; try { const [l, pad] = await Promise.all([win.webContents.getPrintersAsync(), impressoraPadrao()]); return l.map(p => ({ ...p, isDefault: p.name === pad })); } catch (_) { return []; } });
ipcMain.handle('imprimir', (e, o) => new Promise(res => {
  if (!daPagina(e) || !win) return res({ ok: false, erro: 'sem permissão' });
  const opts = { silent: true, printBackground: true, margins: { marginType: 'none' } };
  if (o && o.impressora) opts.deviceName = String(o.impressora);
  win.webContents.print(opts, (ok, erro) => res({ ok, erro: ok ? '' : (erro || 'impressora não respondeu') }));
}));
// Impressora de cupom pela porta COM (Bluetooth ou USB-serial, ex.: mini impressora MPT-II de 58 mm): manda o texto ESC/POS direto, sem driver
ipcMain.handle('portas-com', e => new Promise(res => {
  if (!daPagina(e) || process.platform !== 'win32') return res([]);
  const cmd = "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-CimInstance Win32_PnPEntity | Where-Object { $_.Name -match '\\(COM\\d+\\)' } | ForEach-Object { $_.Name }";
  require('child_process').execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { timeout: 20000, windowsHide: true }, (err, out) => {
    res(String(out || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean).map(nome => ({ porta: (nome.match(/\((COM\d+)\)/i) || [])[1], nome })).filter(x => x.porta));
  });
}));
ipcMain.handle('imprimir-com', async (e, o) => {
  if (!daPagina(e)) return { ok: false, erro: 'sem permissão' };
  if (process.platform !== 'win32') return { ok: false, erro: 'só no Windows' };
  const porta = String(o?.porta || '').toUpperCase(); if (!/^COM\d{1,3}$/.test(porta)) return { ok: false, erro: 'porta inválida' };
  const b64 = String(o?.b64 || ''); if (!b64 || b64.length > 400000) return { ok: false, erro: 'cupom vazio' };
  // Grava o cupom num arquivo temporário e manda pela porta com o SerialPort do .NET (abre a porta do jeito certo, inclusive Bluetooth)
  const arq = path.join(app.getPath('temp'), 'hr-cupom-' + Date.now() + '.bin');
  try { fs.writeFileSync(arq, Buffer.from(b64, 'base64')); } catch (er) { return { ok: false, erro: 'não consegui preparar o cupom' }; }
  const ps = "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[Text.Encoding]::UTF8; " +
    "$p = New-Object System.IO.Ports.SerialPort '" + porta + "',9600; $p.WriteTimeout = 20000; $p.Handshake = 'None'; " +
    "try { $p.Open(); $b = [IO.File]::ReadAllBytes('" + arq.replace(/'/g, "''") + "'); $p.Write($b, 0, $b.Length); Start-Sleep -Milliseconds 2500; 'OK' } " +
    "catch { 'ERRO: ' + $_.Exception.Message } finally { if ($p.IsOpen) { $p.Close() } }";
  return new Promise(res => require('child_process').execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { timeout: 45000, windowsHide: true }, (err, out) => {
    try { fs.unlinkSync(arq); } catch (_) {}
    const t = String(out || '').trim();
    if (/^OK/m.test(t)) return res({ ok: true });
    const m = (t.match(/ERRO: (.*)/) || [])[1] || (err && err.killed ? 'a impressora não respondeu em 45 s' : (err?.message || 'sem resposta'));
    res({ ok: false, erro: /semaphore|sem[aá]foro|tempo limite|timeout/i.test(m) ? 'o Windows não conseguiu conectar no Bluetooth da impressora (ligada? conectada no celular?)' : /acesso|access|denied|negado/i.test(m) ? 'porta ocupada por outro programa ou app' : m.slice(0, 200) });
  }));
});
// Pesquisa de produto pela Groq feita aqui dentro (o navegador pode bloquear a chamada direta por CORS)
ipcMain.handle('groq', async (e, o) => {
  if (!daPagina(e)) return { status: 403, texto: '' };
  const chave = String(o?.chave || ''); if (!/^gsk_\w{20,}$/.test(chave)) return { status: 401, texto: '' };
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + chave }, body: JSON.stringify(o?.corpo || {}), signal: AbortSignal.timeout(40000) });
    return { status: r.status, texto: (await r.text()).slice(0, 200000) };
  } catch (er) { return { status: 0, texto: '' }; }
});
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
  // Atualização automática do programa: confere ao abrir e a cada 4 horas
  setTimeout(conferirAtualizacao, 20000); setInterval(conferirAtualizacao, 4 * 3600e3);
});
app.on('window-all-closed', () => app.quit());

// ---------- Atualização automática ----------
// Procura a versão nova na release fixa "mercadinho-app" do GitHub, baixa o instalador desta marca em segundo plano
// e pergunta se instala agora; se a pessoa deixar pra depois, instala sozinho quando o programa for fechado.
const RELEASE = 'https://api.github.com/repos/hrmarmoresegranitos5-jpg/hrsmart/releases/tags/mercadinho-app';
let instaladorPronto = '', perguntando = false, baixando = false;
const maior = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
async function conferirAtualizacao() {
  if (!app.isPackaged || process.platform !== 'win32' || baixando || instaladorPronto || !MARCA.instalador) return;
  try {
    baixando = true;
    const r = await fetch(RELEASE, { headers: { 'User-Agent': 'HR-Smart-Mercadinho', Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) return;
    const rel = await r.json(), nova = ((rel.name || '').match(/(\d+\.\d+\.\d+)/) || [])[1];
    if (!nova || !maior(nova, app.getVersion())) return;
    const arqv = (rel.assets || []).find(a => a.name === MARCA.instalador + '.exe'); if (!arqv) return;
    const destino = path.join(app.getPath('temp'), MARCA.instalador + '-' + nova + '.exe');
    if (!fs.existsSync(destino) || fs.statSync(destino).size !== arqv.size) {
      const d = await fetch(arqv.browser_download_url, { headers: { 'User-Agent': 'HR-Smart-Mercadinho' }, signal: AbortSignal.timeout(15 * 60e3) });
      if (!d.ok) return;
      const tmp = destino + '.baixando'; fs.writeFileSync(tmp, Buffer.from(await d.arrayBuffer()));
      if (fs.statSync(tmp).size !== arqv.size) { try { fs.unlinkSync(tmp); } catch (_) {} return; }
      fs.renameSync(tmp, destino);
    }
    instaladorPronto = destino;
    perguntar(nova);
  } catch (_) { } finally { baixando = false; }
}
function instalarAgora() {
  if (!instaladorPronto) return;
  try { require('child_process').spawn(instaladorPronto, ['/S', '--force-run'], { detached: true, stdio: 'ignore' }).unref(); } catch (_) { return; }
  instaladorPronto = ''; app.quit();
}
async function perguntar(nova) {
  if (perguntando || !win) return; perguntando = true;
  const { response } = await dialog.showMessageBox(win, { type: 'info', title: 'Atualização do programa', message: `Versão nova do programa pronta (${nova}).`, detail: 'Leva uns 20 segundos e o programa abre de novo sozinho. Se estiver no meio de uma venda, escolha "Depois": ela é instalada quando você fechar o programa.', buttons: ['Atualizar agora', 'Depois'], defaultId: 0, cancelId: 1, noLink: true });
  perguntando = false;
  if (response === 0) instalarAgora();
}
app.on('will-quit', () => { if (instaladorPronto) { try { require('child_process').spawn(instaladorPronto, ['/S'], { detached: true, stdio: 'ignore' }).unref(); } catch (_) {} } });
