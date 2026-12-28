// Pedido Certo para Windows (HR Smart): o notebook vira o servidor da loja e funciona sem internet.
// Os celulares do garçom e o cardápio do QR da mesa ligam no notebook pelo Wi-Fi da loja.
const { app, BrowserWindow, Menu, dialog, shell, clipboard, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { iniciar } = require('./servidor');
const { abrirLicenca } = require('./licenca');

let pronta = null; try { pronta = JSON.parse(fs.readFileSync(path.join(__dirname, 'loja-pronta.json'), 'utf8')); } catch (e) {} // programa feito para uma loja (lojas.js)
let prontas = null; try { if (!pronta) prontas = JSON.parse(fs.readFileSync(path.join(__dirname, 'lojas-prontas.json'), 'utf8')); } catch (e) {} // Microsoft Store: a loja digita o código dela
if (prontas) try { pronta = prontas[fs.readFileSync(path.join(app.getPath('userData'), 'dados', 'loja-codigo.txt'), 'utf8').trim()] || null; } catch (e) {}
let NOME = pronta ? pronta.nome : 'Pedido Certo';
app.setAppUserModelId('com.hrsmart.pedidocerto' + (pronta && !prontas ? '.' + pronta.id : ''));
let win = null, srv = null, sair = false, licAtual = null;
if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); });

const pastaDados = () => path.join(app.getPath('userData'), 'dados');
const icone = path.join(__dirname, 'build', 'icon.png');
const doPrograma = url => { try { const u = new URL(url); return u.hostname === 'localhost' && String(u.port) === String(srv.porta()); } catch (e) { return false; } };

// Impressão direta: só as telas do próprio programa podem usar. O papel é montado numa janela escondida e sai sem perguntar.
const web = { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false };
const daTela = e => { try { return doPrograma(e.senderFrame.url); } catch (x) { return false; } };
ipcMain.handle('imp-lista', async e => { if (!daTela(e)) return []; try { return (await e.sender.getPrintersAsync()).map(p => ({ nome: p.name })); } catch (x) { return []; } });
let filaImp = Promise.resolve();
ipcMain.handle('imp-imprime', (e, o) => daTela(e) ? (filaImp = filaImp.then(() => imprimir(e.sender, o || {}), () => imprimir(e.sender, o || {}))) : { ok: false, erro: 'sem permissão' });
async function imprimir(tela, { html, impressora, w }) {
  let j;
  try {
    const l = await tela.getPrintersAsync();
    if (!l.length) return { ok: false, erro: 'Nenhuma impressora instalada no Windows.' };
    if (impressora && !l.some(p => p.name === impressora)) return { ok: false, erro: `A impressora "${impressora}" não está mais no Windows. Escolha outra em Impressora.` };
    const larg = w === 58 ? 58 : 80;
    j = new BrowserWindow({ show: false, width: Math.round(larg * 96 / 25.4), height: 800, useContentSize: true, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
    j.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    await j.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(String(html || '')));
    const alt = await j.webContents.executeJavaScript('Math.ceil(document.body.getBoundingClientRect().height)');
    // papel do tamanho da comanda: não sobra bobina. Mais alto que largo, senão o Windows deita a folha
    const pageSize = { width: larg * 1000, height: Math.max(larg * 1000 + 1000, Math.ceil(alt * 25400 / 96) + 6000) };
    return await new Promise(res => {
      const t = setTimeout(() => res({ ok: false, erro: 'A impressora não respondeu. Veja se está ligada e com papel.' }), 25000);
      j.webContents.print({ silent: true, printBackground: true, margins: { marginType: 'none' }, pageSize, ...(impressora ? { deviceName: impressora } : {}) }, (ok, erro) => { clearTimeout(t); res({ ok, erro: ok ? '' : 'A impressora recusou (' + (erro || 'sem motivo') + ').' }); });
    });
  } catch (x) { return { ok: false, erro: x.message || String(x) }; }
  finally { if (j && !j.isDestroyed()) setTimeout(() => { if (!j.isDestroyed()) j.destroy(); }, 1500); }
}

function prepararJanela(w) {
  w.webContents.setWindowOpenHandler(({ url }) => {
    if (doPrograma(url) || url === 'about:blank') return { action: 'allow', overrideBrowserWindowOptions: { webPreferences: web, width: 1100, height: 800, autoHideMenuBar: true, icon: icone, backgroundColor: '#101114' } };
    if (/^(https?|whatsapp|mailto|tel):/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  w.webContents.on('will-navigate', (e, url) => { if (!doPrograma(url)) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
  w.webContents.on('did-create-window', prepararJanela);
}

function ligarCelulares() {
  const ips = srv.ipsDaRede();
  const lan = srv.enderecoLan();
  const msg = lan
    ? `Ligue os celulares no MESMO Wi-Fi do notebook.\n\nEndereço do sistema na loja:\n${lan}\n\n` +
      `Celular do garçom/cozinha: no programa, entre em Painel › Mesas e QR e aponte a câmera para o QR "Celular da equipe".\n` +
      `Clientes: imprimem-se os QR das mesas em Painel › Mesas e QR (eles abrem por este endereço).\n\n` +
      (ips.length > 1 ? 'Outras redes deste notebook: ' + ips.slice(1).map(i => i.ip + ' (' + i.nome + ')').join(', ') + '\n\n' : '') +
      'Se o celular não abrir: na primeira vez o Windows pergunta se deixa o Pedido Certo usar a rede. Marque "Redes privadas" e clique em Permitir. A rede Wi-Fi do notebook precisa estar como "Rede privada".'
    : 'O notebook não está ligado a nenhum Wi-Fi ou cabo de rede. Ligue no Wi-Fi da loja (não precisa ter internet) e abra esta janela de novo.';
  dialog.showMessageBox(win, { type: 'info', title: 'Ligar os celulares', message: 'Ligar os celulares da loja', detail: msg, buttons: lan ? ['Fechar', 'Copiar endereço'] : ['Fechar'] })
    .then(r => { if (r.response === 1) clipboard.writeText(lan); });
}

async function restaurar() {
  const r = await dialog.showOpenDialog(win, { title: 'Escolha a cópia (backup) do Pedido Certo', filters: [{ name: 'Cópia do Pedido Certo', extensions: ['json'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return;
  try {
    let d = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8'));
    if (d && d.estado && !d.loja) d = d.estado;
    const ok = await dialog.showMessageBox(win, { type: 'warning', buttons: ['Cancelar', 'Trocar pelos dados da cópia'], defaultId: 0, cancelId: 0, title: 'Restaurar cópia', message: 'Trocar os dados atuais pelos da cópia?', detail: 'Os dados de agora ficam guardados na pasta de cópias deste dia.' });
    if (ok.response !== 1) return;
    const atual = srv.estado();
    if (atual) { const c = path.join(pastaDados(), 'copias', 'antes-de-restaurar-' + Date.now() + '.json'); fs.mkdirSync(path.dirname(c), { recursive: true }); fs.writeFileSync(c, JSON.stringify(atual)); }
    srv.restaurar(d);
    win.reload();
  } catch (e) { dialog.showErrorBox('Não deu para restaurar', e.message || String(e)); }
}

// Importar o cardápio do Anota AI: o dono copia o link do cardápio e escolhe no menu
async function importarDoAnota() {
  const link = (await clipboard.readText() || '').trim().split(/\s+/).find(t => /^https:\/\/(app|pedido)\.anota\.ai\//i.test(t));
  if (!link) return dialog.showMessageBox(win, { type: 'info', title: 'Importar do Anota AI', message: 'Copie o link do cardápio primeiro', detail: 'É o link que a lanchonete manda para os clientes pedirem (começa com https://app.anota.ai/ ou https://pedido.anota.ai/).\n\nNo WhatsApp: segure em cima do link › Copiar. Depois volte aqui e escolha de novo "Importar cardápio do Anota AI".' });
  if (!srv.estado()) return dialog.showMessageBox(win, { type: 'info', message: 'Abra o sistema uma vez antes de importar.' });
  const ok = await dialog.showMessageBox(win, { type: 'question', buttons: ['Cancelar', 'Ler o cardápio'], defaultId: 1, cancelId: 0, title: 'Importar do Anota AI', message: 'Ler o cardápio deste link?', detail: link + '\n\nLeva de 1 a 3 minutos (abre cada produto para pegar tamanhos e adicionais). Precisa de internet.' });
  if (ok.response !== 1) return;
  const titulo = win.getTitle();
  let r;
  try {
    win.setProgressBar(2);
    r = await require('./importar-anota').importarAnota(link, t => { try { win.setTitle('Pedido Certo · ' + t); } catch (e) {} });
  } catch (e) { return dialog.showErrorBox('Não deu para importar', e.message || String(e)); }
  finally { try { win.setProgressBar(-1); win.setTitle(titulo); } catch (e) {} }
  const { marca, avisos } = r, cats = new Set(marca.produtos.map(p => p.cat)).size, comFoto = marca.produtos.filter(p => p.foto).length, comOp = marca.produtos.filter(p => p.grupos.length).length;
  const pasta = path.join(pastaDados(), 'importacoes'); fs.mkdirSync(pasta, { recursive: true });
  const arq = path.join(pasta, 'anota-' + (marca.loja.nome || 'loja').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '-' + new Date().toISOString().slice(0, 10) + '.json');
  fs.writeFileSync(arq, JSON.stringify(marca));
  const esc = await dialog.showMessageBox(win, { type: 'question', buttons: ['Só guardar o arquivo', 'Trocar o cardápio agora'], defaultId: 1, cancelId: 0, title: 'Cardápio lido',
    message: `${marca.loja.nome}: ${marca.produtos.length} produtos em ${cats} categorias`,
    detail: `${comFoto} com foto · ${comOp} com tamanhos/adicionais${avisos.length ? '\n\nConferir depois:\n• ' + avisos.slice(0, 8).join('\n• ') + (avisos.length > 8 ? `\n… e mais ${avisos.length - 8}` : '') : ''}\n\nTrocar o cardápio atual por este? Pedidos, clientes e vendas continuam como estão.\nO arquivo fica guardado em: ${arq}` });
  if (esc.response !== 1) return;
  const atual = srv.estado();
  const c = path.join(pastaDados(), 'copias', 'antes-de-importar-' + Date.now() + '.json'); fs.mkdirSync(path.dirname(c), { recursive: true }); fs.writeFileSync(c, JSON.stringify(atual));
  srv.restaurar({ ...atual, produtos: marca.produtos, marca: { img: marca.img, capa: marca.capa }, loja: { ...atual.loja, nome: marca.loja.nome, ...(marca.loja.abre ? { abre: marca.loja.abre } : {}) } });
  win.reload();
}

// Só durante o teste grátis: acabou o treino, começa a valer limpo
async function zerarTreino() {
  if (!licAtual || !licAtual.resumo().teste) return dialog.showMessageBox(win, { type: 'info', message: 'Só dá para zerar durante o teste grátis.', detail: 'Assim ninguém apaga as vendas da loja depois que ela está valendo.' });
  const atual = srv.estado(); if (!atual) return;
  const r = await dialog.showMessageBox(win, { type: 'warning', buttons: ['Cancelar', 'Apagar pedidos e vendas'], defaultId: 0, cancelId: 0, title: 'Zerar o treino', message: 'Apagar os pedidos, as vendas e os clientes de teste?', detail: 'O cardápio, os preços, a equipe, as mesas e os QR continuam como estão. Uma cópia de tudo fica guardada na pasta dos dados.' });
  if (r.response !== 1) return;
  const c = path.join(pastaDados(), 'copias', 'antes-de-zerar-' + Date.now() + '.json'); fs.mkdirSync(path.dirname(c), { recursive: true }); fs.writeFileSync(c, JSON.stringify(atual));
  srv.zerar(); win.reload();
}

async function noiteDeExemplo() {
  if (!licAtual || !licAtual.resumo().teste) return dialog.showMessageBox(win, { type: 'info', message: 'A noite de exemplo só abre durante o teste grátis.' });
  const atual = srv.estado(); if (atual && atual.exemplo) return dialog.showMessageBox(win, { type: 'info', message: 'Você já está na noite de exemplo.' });
  if (atual) {
    const r = await dialog.showMessageBox(win, { type: 'warning', buttons: ['Cancelar', 'Abrir a noite de exemplo'], defaultId: 0, cancelId: 0, title: 'Noite de exemplo', message: 'Trocar o que está aqui pela noite de exemplo?', detail: 'O que você já fez fica guardado e volta em "Restaurar uma cópia", na pasta copias.' });
    if (r.response !== 1) return;
    const c = path.join(pastaDados(), 'copias', 'antes-do-exemplo-' + Date.now() + '.json'); fs.mkdirSync(path.dirname(c), { recursive: true }); fs.writeFileSync(c, JSON.stringify(atual));
  }
  srv.virarExemplo(); await win.webContents.session.clearStorageData({ storages: ['localstorage'] }); win.loadURL(`http://localhost:${srv.porta()}/`);
}

function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: NOME, submenu: [
      { label: 'Ligar os celulares…', click: ligarCelulares },
      { label: 'Nova janela (cozinha, caixa…)', accelerator: 'Ctrl+N', click: () => { const w = new BrowserWindow({ webPreferences: web, width: 1100, height: 800, autoHideMenuBar: true, icon: icone, backgroundColor: '#101114' }); prepararJanela(w); w.loadURL(`http://localhost:${srv.porta()}/`); } },
      { type: 'separator' },
      { label: 'Abrir a pasta dos dados', click: () => shell.openPath(pastaDados()) },
      { label: 'Restaurar uma cópia (backup)…', click: restaurar },
      ...(pronta ? [{ label: 'Apresentar com uma noite de exemplo…', click: noiteDeExemplo }] : []),
      { label: 'Zerar o treino (apaga pedidos e vendas de teste)…', click: zerarTreino },
      { label: 'Importar cardápio do Anota AI (copie o link antes)…', click: importarDoAnota },
      { label: 'Trocar a chave dos celulares da equipe', click: async () => {
        const r = await dialog.showMessageBox(win, { type: 'question', buttons: ['Cancelar', 'Trocar'], cancelId: 0, message: 'Trocar a chave da equipe?', detail: 'Use se um celular da equipe foi perdido. Todos os celulares da equipe vão precisar ler de novo o QR "Celular da equipe".' });
        if (r.response === 1) { srv.trocarChave(); win.reload(); }
      } },
      { type: 'separator' },
      { label: 'Recarregar', accelerator: 'F5', click: () => BrowserWindow.getFocusedWindow()?.reload() },
      { label: 'Tela cheia', accelerator: 'F11', click: () => { const w = BrowserWindow.getFocusedWindow(); if (w) w.setFullScreen(!w.isFullScreen()); } },
      { label: 'Sair', click: () => { sair = true; app.quit(); } },
    ] },
  ]));
}

app.whenReady().then(async () => {
  // antes do servidor: quem já tinha dados aqui antes desta versão continua usando sem pedir nada
  const lic = abrirLicenca(pastaDados(), { direto: pronta && !prontas ? pronta.dias : 0, aoMudar: () => { try { win && win.loadURL(`http://localhost:${srv.porta()}/`); } catch (e) {} } });
  try {
    srv = await iniciar({
      licenca: lic, pronta, prontas, aoEscolher: l => { pronta = l; NOME = l.nome; menu(); },
      pastaDados: pastaDados(),
      pastaApp: path.join(__dirname, 'app'),
      pastaVendor: path.join(__dirname, 'vendor'),
      porta: 8090,
    });
  } catch (e) {
    dialog.showErrorBox('Pedido Certo', 'Não deu para ligar o servidor da loja: ' + (e.message || e));
    app.quit(); return;
  }
  licAtual = lic; menu(); lic.confere(); lic.vigiar();
  // balança do self-service: só as telas do próprio programa podem falar com a porta; com mais de uma, pergunta qual
  const ses = require('electron').session.defaultSession;
  ses.setPermissionCheckHandler((wc, p, origem) => p !== 'serial' || doPrograma(origem));
  ses.setDevicePermissionHandler(d => d.deviceType === 'serial' && doPrograma(d.origin));
  ses.on('select-serial-port', async (ev, portas, wc, cb) => {
    ev.preventDefault(); if (!portas.length) return cb('');
    if (portas.length === 1) return cb(portas[0].portId);
    const nomes = portas.map(p => (p.displayName || 'Porta') + ' (' + p.portName + ')');
    const r = await dialog.showMessageBox(BrowserWindow.fromWebContents(wc) || win, { type: 'question', title: 'Balança', message: 'Em qual porta está a balança?', buttons: [...nomes, 'Cancelar'], cancelId: nomes.length });
    cb(r.response < nomes.length ? portas[r.response].portId : '');
  });
  win = new BrowserWindow({ webPreferences: web, width: 1366, height: 860, minWidth: 380, minHeight: 600, show: false, title: NOME, icon: icone, backgroundColor: '#101114' });
  prepararJanela(win);
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadURL(`http://localhost:${srv.porta()}/`);
  win.webContents.on('render-process-gone', () => setTimeout(() => { try { win.loadURL(`http://localhost:${srv.porta()}/`); } catch (e) {} }, 800));
  // Fechar o programa desliga o sistema nos celulares: confirma antes
  win.on('close', e => {
    if (sair) return;
    const r = dialog.showMessageBoxSync(win, { type: 'warning', buttons: ['Continuar aberto', 'Fechar mesmo'], defaultId: 0, cancelId: 0, title: 'Fechar o ' + NOME + '?', message: 'Fechar o ' + NOME + '?', detail: 'Com o programa fechado, os celulares do garçom e o QR das mesas param de funcionar. Os dados ficam guardados.' });
    if (r === 1) { sair = true; app.quit(); } else e.preventDefault();
  });
});

app.on('before-quit', () => { sair = true; try { srv?.fechar(); } catch (e) {} });
app.on('window-all-closed', () => app.quit());
