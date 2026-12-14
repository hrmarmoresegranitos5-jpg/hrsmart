// WhatsApp da barbearia pelo QR Code (como o WhatsApp Web), dentro do programa do Windows.
// O número continua no celular: o programa entra como "aparelho conectado".
// Recebe as mensagens dos clientes e passa pro sistema (que grava nas Conversas e faz a assistente responder);
// envia o que a assistente ou a equipe escreve.
const { ipcMain, app } = require('electron');
const path = require('path');
const fs = require('fs');

let B = null, sock = null, iniciando = false, parado = true, tentativas = 0;
let estado = { st: 'desligado' };
let janela = () => null;
let pronto = false;           // o sistema (página) já está aberto e logado pra receber
const fila = new Map();       // mensagens que chegaram e o sistema ainda não confirmou
const enviados = new Set();   // ids que o próprio programa mandou (assistente/sistema): não contam como "a equipe respondeu pelo celular"
const marca = r => { const id = r?.key?.id; if (id) { enviados.add(id); if (enviados.size > 2000) enviados.delete(enviados.values().next().value); } return id; };

const pasta = () => path.join(app.getPath('userData'), 'whatsapp');
const temLogin = () => fs.existsSync(path.join(pasta(), 'creds.json'));
function manda(ev, dados) { const w = janela(); if (w && !w.isDestroyed()) w.webContents.send(ev, dados); }
function setEstado(e) { estado = { ...e, em: Date.now() }; manda('zap:estado', estado); }
function entrega() { if (!pronto) return; for (const m of fila.values()) manda('zap:msg', m); }

// número de telefone (DDD + número, sem o 55) a partir do jid; WhatsApp novo usa "@lid" e o número vem à parte
async function telDe(key) {
  let jid = [key.remoteJidAlt, key.remoteJid].find(j => j && j.endsWith('@s.whatsapp.net')) || key.remoteJid || '';
  if (jid.endsWith('@lid')) { try { const pn = await sock.signalRepository.lidMapping.getPNForLID(jid); if (pn) jid = pn; } catch (e) {} }
  if (!jid.endsWith('@s.whatsapp.net')) return '';
  let n = jid.split('@')[0].split(':')[0].replace(/\D/g, '');
  if (n.startsWith('55') && n.length >= 12) n = n.slice(2);
  return n;
}
function textoDe(msg) {
  const c = (B.normalizeMessageContent ? B.normalizeMessageContent(msg) : msg) || {};
  // o cliente tocou num botão ou escolheu na lista: o "id" é o próprio texto da opção
  if (c.interactiveResponseMessage) {
    const r = c.interactiveResponseMessage; let p = null; try { p = JSON.parse(r.nativeFlowResponseMessage?.paramsJson || '{}'); } catch (e) {}
    const t = (p && (p.id || p.title || p.display_text)) || r.body?.text || ''; if (t) return String(t);
  }
  if (c.listResponseMessage) { const t = c.listResponseMessage.singleSelectReply?.selectedRowId || c.listResponseMessage.title; if (t) return t; }
  const t = c.conversation || c.extendedTextMessage?.text || c.imageMessage?.caption || c.videoMessage?.caption || c.documentMessage?.caption
    || c.buttonsResponseMessage?.selectedDisplayText || c.listResponseMessage?.title || c.templateButtonReplyMessage?.selectedDisplayText || '';
  if (t) return t;
  if (c.audioMessage) return '[áudio]';
  if (c.imageMessage) return '[foto]';
  if (c.videoMessage) return '[vídeo]';
  if (c.stickerMessage) return '[figurinha]';
  if (c.documentMessage) return '[arquivo]';
  if (c.locationMessage || c.liveLocationMessage) return '[localização]';
  if (c.contactMessage || c.contactsArrayMessage) return '[contato]';
  return '';
}

async function ligar() {
  if (sock || iniciando) return estado;
  iniciando = true; parado = false;
  try {
    B = B || await import('@whiskeysockets/baileys');
    const QR = require('qrcode'), pino = require('pino');
    fs.mkdirSync(pasta(), { recursive: true });
    const { state, saveCreds } = await B.useMultiFileAuthState(pasta());
    let version; try { ({ version } = await B.fetchLatestBaileysVersion()); } catch (e) {}
    if (!temLogin()) setEstado({ st: 'abrindo' });
    sock = B.makeWASocket({ auth: state, ...(version ? { version } : {}), logger: pino({ level: 'silent' }),
      browser: ['Barbearia HR Smart', 'Chrome', '120.0'], markOnlineOnConnect: false, syncFullHistory: false });
    const eu = sock;
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', async u => {
      if (eu !== sock) return;
      if (u.qr) { try { setEstado({ st: 'qr', qr: await QR.toDataURL(u.qr, { margin: 1, width: 360 }) }); } catch (e) {} }
      if (u.connection === 'open') {
        tentativas = 0;
        const id = sock.user?.id || '';
        let numero = id.split(':')[0].split('@')[0]; if (numero.startsWith('55')) numero = numero.slice(2);
        setEstado({ st: 'conectado', numero, nome: sock.user?.name || sock.user?.notify || '' });
      }
      if (u.connection === 'close') {
        const cod = u.lastDisconnect?.error?.output?.statusCode;
        sock = null;
        if (cod === B.DisconnectReason.loggedOut) {
          try { fs.rmSync(pasta(), { recursive: true, force: true }); } catch (e) {}
          setEstado({ st: 'desligado', motivo: 'O WhatsApp foi desconectado pelo celular.' });
        } else if (estado.st === 'qr' && !state.creds?.me && cod !== B.DisconnectReason.restartRequired) {
          parado = true; // ninguém leu o código a tempo
          setEstado({ st: 'desligado', motivo: 'O código expirou. Toque em Conectar pra gerar outro.' });
        } else if (!parado) {
          tentativas++;
          setEstado({ st: 'reconectando', motivo: 'Sem conexão com o WhatsApp. Tentando de novo…' });
          setTimeout(() => { if (!parado) ligar(); }, Math.min(30000, 2000 * tentativas));
        }
      }
    });
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      for (const m of messages || []) {
        try {
          const jid = m.key?.remoteJid || '';
          if (!m.message) continue;
          if (B.isJidGroup?.(jid) || jid.endsWith('@g.us') || jid.endsWith('@broadcast') || jid.endsWith('@newsletter') || jid === 'status@broadcast') continue;
          if (m.key?.fromMe) {
            // alguém da equipe escreveu pelo celular da barbearia (não foi o programa): o sistema pausa a assistente
            // nesse cliente, ou entende os comandos #assumir / #bia
            if (type !== 'notify' || enviados.has(m.key.id)) continue;
            const t = textoDe(m.message); if (!t) continue;
            manda('zap:eu', { id: m.key.id, jid, tel: await telDe(m.key), t, em: (Number(m.messageTimestamp) || Date.now() / 1000) * 1000 });
            continue;
          }
          const em = (Number(m.messageTimestamp) || Date.now() / 1000) * 1000;
          if (Date.now() - em > 12 * 3600e3) continue; // mensagem antiga (sincronização): não responde
          const t = textoDe(m.message); if (!t) continue;
          const tel = await telDe(m.key);
          fila.set(m.key.id, { id: m.key.id, jid, tel, nome: m.pushName || '', t, em, novo: type === 'notify' });
        } catch (e) { console.error('zap msg', e); }
      }
      entrega();
    });
  } catch (e) {
    console.error('zap', e); sock = null;
    setEstado({ st: 'erro', motivo: 'Não consegui abrir o WhatsApp: ' + (e.message || e) });
  } finally { iniciando = false; }
  return estado;
}

async function desligar() {
  parado = true;
  try { await sock?.logout(); } catch (e) {}
  try { sock?.end?.(); } catch (e) {}
  sock = null;
  try { fs.rmSync(pasta(), { recursive: true, force: true }); } catch (e) {}
  setEstado({ st: 'desligado' });
  return estado;
}

// opções em botões (até 3) ou numa lista (mais de 3). Cada opção: texto ou { t: 'Hoje', d: '5 horários livres' }
const op = o => typeof o === 'string' ? { t: o, d: '' } : { t: String(o.t || ''), d: String(o.d || '') };
const corta = (x, n) => x.length > n ? x.slice(0, n - 1) + '…' : x;
function interativo(t, bt, titulo) {
  const os = bt.map(op).filter(o => o.t).slice(0, 10);
  const botoes = os.length <= 3 && !os.some(o => o.d)
    ? os.map(o => ({ type: 'quick_reply', text: corta(o.t, 20), id: o.t }))
    : [{ name: 'single_select', params: { title: corta(titulo || 'Ver opções', 20), sections: [{ title: 'Escolha uma opção', rows: os.map(o => ({ id: o.t, title: corta(o.t, 24), ...(o.d ? { description: corta(o.d, 72) } : {}) })) }] } }];
  return { interactive: { body: t, footer: 'Toque numa opção 👇', nativeFlow: { buttons: botoes } } };
}
const comNumeros = (t, bt) => t + '\n\n' + bt.map(op).map((o, i) => `*${i + 1}* - ${o.t}${o.d ? ` (${o.d})` : ''}`).join('\n') + '\n\n_Responda com o número_';

async function enviar({ jid, tel, t, digitando, bt, titulo }) {
  if (!sock || estado.st !== 'conectado') return { ok: false, erro: 'WhatsApp desconectado' };
  try {
    let para = jid;
    if (!para && tel) { const n = String(tel).replace(/\D/g, ''); para = (n.length <= 11 ? '55' + n : n) + '@s.whatsapp.net'; }
    if (!para) return { ok: false, erro: 'Sem número' };
    if (digitando) { try { await sock.sendPresenceUpdate('composing', para); await new Promise(r => setTimeout(r, Math.min(2500, 600 + t.length * 12))); await sock.sendPresenceUpdate('paused', para); } catch (e) {} }
    if (bt && bt.length) {
      try { const r = await sock.sendMessage(para, interativo(t, bt, titulo)); return { ok: true, id: marca(r), botoes: true }; }
      catch (e) { console.error('botões', e); } // não deu: manda com números
      const r = await sock.sendMessage(para, { text: comNumeros(t, bt) }); return { ok: true, id: marca(r) };
    }
    const r = await sock.sendMessage(para, { text: t });
    return { ok: true, id: marca(r) };
  } catch (e) { return { ok: false, erro: e.message || String(e) }; }
}

function iniciar(getWin) {
  janela = getWin;
  ipcMain.handle('zap:ligar', () => ligar());
  ipcMain.handle('zap:desligar', () => desligar());
  ipcMain.handle('zap:estado', () => estado);
  ipcMain.handle('zap:enviar', (e, dados) => enviar(dados || {}));
  ipcMain.handle('zap:lido', async (e, { jid, id }) => { try { await sock?.readMessages([{ remoteJid: jid, id, fromMe: false }]); } catch (_) {} return true; });
  ipcMain.handle('zap:pronto', () => { pronto = true; manda('zap:estado', estado); entrega(); return estado; });
  ipcMain.handle('zap:ok', (e, id) => { fila.delete(id); return true; });
  // apaga para todos uma mensagem de comando (#assumir / #bia) que a equipe mandou pelo celular
  ipcMain.handle('zap:apagar', async (e, { jid, id }) => { try { await sock?.sendMessage(jid, { delete: { remoteJid: jid, fromMe: true, id } }); return true; } catch (_) { return false; } });
  // já conectado antes: liga sozinho quando o programa abre
  if (temLogin()) ligar();
}
// a página recarregou: espera ela avisar que está pronta de novo
function paginaSaiu() { pronto = false; }

module.exports = { iniciar, paginaSaiu };
