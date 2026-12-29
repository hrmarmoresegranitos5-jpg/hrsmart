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

// ================= PROTEÇÃO DO NÚMERO (anti-ban) =================
// O WhatsApp bane número que parece robô ou spam: muitas mensagens seguidas, mensagem pra quem nunca falou com a gente,
// pra número que não tem WhatsApp, de madrugada, ou insistindo com quem não responde. Tudo que sai passa por aqui:
// - uma mensagem por vez, com pausa de gente (e "digitando…") entre uma e outra;
// - resposta pra quem acabou de escrever sai rápido; mensagem automática (aviso/recado) sai devagar e com limite por hora e por dia;
// - recado de fidelidade (propaganda) é o mais vigiado: só das 9h às 20h, poucos por hora e nunca pra quem não responde;
// - confere se o número tem WhatsApp antes de mandar a 1ª vez; para de insistir depois de 3 mensagens sem resposta;
// - se a conta receber bloqueio/limite do WhatsApp, segura os automáticos por 6 horas.
const LIM = {
  minuto: 8,                       // no máximo 8 mensagens por minuto, somando tudo
  pausaResp: [1500, 3500],         // entre respostas (ms)
  pausaAuto: [20000, 45000],       // entre automáticas
  aviso: { hora: 20, dia: 70, ini: 8, fim: 21 },   // confirmação, lembrete, fila (o cliente espera receber)
  recado: { hora: 6, dia: 15, ini: 9, fim: 20 },   // fidelidade: "faz tempo que não vem", "cadeira livre"
  semResposta: 3,                  // automáticas seguidas sem o cliente responder: para
  conversa: 24 * 3600e3,           // o cliente escreveu nas últimas 24 h = conversa aberta
};
const arqAB = () => path.join(app.getPath('userData'), 'zap-protecao.json');
let AB = null, salvarAB = null;
function ab() {
  if (!AB) { try { AB = JSON.parse(fs.readFileSync(arqAB(), 'utf8')); } catch (e) { AB = {}; } }
  AB.ent ||= {}; AB.sai ||= {}; AB.auto ||= []; AB.envios ||= []; AB.temZap ||= {}; AB.segura ||= 0;
  return AB;
}
function guardaAB() {
  clearTimeout(salvarAB);
  salvarAB = setTimeout(() => {
    const a = ab(), agora = Date.now(), dia = 864e5;
    a.auto = a.auto.filter(x => agora - x.em < dia); a.envios = a.envios.filter(t => agora - t < 6e4);
    for (const o of [a.ent, a.temZap]) for (const k of Object.keys(o)) if (agora - (o[k].em || o[k]) > 30 * dia) delete o[k];
    for (const k of Object.keys(a.sai)) if (agora - a.sai[k].em > 30 * dia) delete a.sai[k];
    try { fs.writeFileSync(arqAB(), JSON.stringify(a)); } catch (e) {}
  }, 1500);
}
const chave = j => { const n = String(j || '').split('@')[0].split(':')[0].replace(/\D/g, ''); if (!n) return String(j || ''); const d = n.length <= 11 ? '55' + n : n; return /^55\d{2}9\d{8}$/.test(d) ? d.slice(0, 4) + d.slice(5) : d; }; // com ou sem o 9
const espera = ms => new Promise(r => setTimeout(r, ms));
const entre = ([a, b]) => a + Math.random() * (b - a);
const horaBahia = () => +new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Bahia' }).format(new Date());
function chegou(...ids) { const a = ab(), em = Date.now(); for (const id of ids) if (id) { const k = chave(id); a.ent[k] = em; delete a.sai[k]; } guardaAB(); }
function resumoAB() {
  const a = ab(), agora = Date.now(), cont = (tipo, ms) => a.auto.filter(x => x.tipo === tipo && agora - x.em < ms).length;
  return { avisosHoje: cont('aviso', 864e5), recadosHoje: cont('recado', 864e5), limAvisos: LIM.aviso.dia, limRecados: LIM.recado.dia, seguraAte: a.segura > agora ? a.segura : 0 };
}
// pode mandar? devolve '' (pode) ou o motivo de segurar
async function confereAB(para, ks, tipo) {
  const a = ab(), agora = Date.now(), aberta = ks.some(k => agora - (a.ent[k] || 0) < LIM.conversa);
  if (tipo === 'equipe' || (tipo === 'resposta' && aberta)) return '';
  if (tipo === 'resposta') tipo = 'aviso'; // "resposta" pra quem não escreveu há mais de 24 h conta como automática
  const L = LIM[tipo] || LIM.aviso, h = horaBahia();
  if (a.segura > agora) return 'proteção: o WhatsApp limitou o número, automáticas seguradas por algumas horas';
  if (h < L.ini || h >= L.fim) return `proteção: automáticas só das ${L.ini}h às ${L.fim}h`;
  const conta = ms => a.auto.filter(x => x.tipo === tipo && agora - x.em < ms).length;
  if (conta(3600e3) >= L.hora) return 'proteção: limite de automáticas por hora';
  if (conta(864e5) >= L.dia) return 'proteção: limite de automáticas por dia';
  const sai = ks.map(k => a.sai[k]).find(Boolean);
  if (!aberta && sai && sai.n >= LIM.semResposta && agora - sai.em < 7 * 864e5) return 'proteção: o cliente não respondeu as últimas mensagens';
  if (tipo === 'recado' && sai && agora - sai.em < 864e5) return 'proteção: já recebeu mensagem automática hoje';
  // número sem WhatsApp é um dos sinais mais fortes de spam: confere antes (guarda por 30 dias)
  if (!aberta && para.endsWith('@s.whatsapp.net')) {
    const k = ks[0], c = a.temZap[k];
    if (!c || agora - c.em > 30 * 864e5) {
      try { const [r] = await sock.onWhatsApp(para.split('@')[0]); a.temZap[k] = { ok: !!r?.exists, jid: r?.jid || '', em: agora }; guardaAB(); }
      catch (e) { return 'proteção: não deu pra conferir se o número tem WhatsApp'; }
    }
    if (!a.temZap[k].ok) return 'número sem WhatsApp';
  }
  return '';
}
// uma mensagem por vez, na ordem
let filaEnvio = Promise.resolve();
const naVez = fn => { const p = filaEnvio.then(fn, fn); filaEnvio = p.catch(() => {}); return p; };
// automáticas numa fila à parte, bem espaçadas: a resposta pra quem está conversando nunca espera atrás delas
let filaAuto = Promise.resolve();
const naVezAuto = fn => { const p = filaAuto.then(fn, fn); filaAuto = p.catch(() => {}); return p; };

const temLogin = () => fs.existsSync(path.join(pasta(), 'creds.json'));
function manda(ev, dados) { const w = janela(); if (w && !w.isDestroyed()) w.webContents.send(ev, dados); }
function setEstado(e) { estado = { ...e, em: Date.now() }; let r = null; try { r = resumoAB(); } catch (_) {} manda('zap:estado', { ...estado, ...(r ? { ab: r } : {}) }); }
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
        if (cod === 403 || cod === 429 || cod === 463) { ab().segura = Date.now() + 6 * 3600e3; guardaAB(); } // o WhatsApp reclamou: segura as automáticas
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
          if (type === 'notify') chegou(jid, tel, m.key.remoteJidAlt);
          // áudio: baixa (até 3 min / 4 MB) pra o sistema transformar em texto com a IA grátis da barbearia
          let audio = null;
          if (t === '[áudio]') {
            try {
              const c = (B.normalizeMessageContent ? B.normalizeMessageContent(m.message) : m.message) || {}, am = c.audioMessage || {}, seg = Number(am.seconds) || 0;
              if (seg <= 180) {
                const buf = await B.downloadMediaMessage(m, 'buffer', {}, { logger: pino({ level: 'silent' }), reuploadRequest: sock.updateMediaMessage });
                if (buf && buf.length <= 4e6) audio = { b64: Buffer.from(buf).toString('base64'), mime: String(am.mimetype || 'audio/ogg').split(';')[0].trim(), seg };
              }
            } catch (e) { console.error('zap áudio', e.message || e); }
          }
          fila.set(m.key.id, { id: m.key.id, jid, tel, nome: m.pushName || '', t, em, novo: type === 'notify', ...(audio ? { audio } : {}) });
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

function destino({ jid, tel }) {
  let para = jid;
  if (!para && tel) { const n = String(tel).replace(/\D/g, ''); para = (n.length <= 11 ? '55' + n : n) + '@s.whatsapp.net'; }
  if (!para) return null;
  return { para, ks: [...new Set([chave(para), tel && chave(tel)].filter(Boolean))] };
}
function enviar(dados) {
  if (dados?.tipo !== 'aviso' && dados?.tipo !== 'recado') return naVez(() => enviarJa(dados));
  return naVezAuto(async () => {
    const d = destino(dados); if (!d) return { ok: false, erro: 'Sem número' };
    if (!sock || estado.st !== 'conectado') return { ok: false, erro: 'WhatsApp desconectado' };
    const motivo = await confereAB(d.para, d.ks, dados.tipo); if (motivo) return { ok: false, erro: motivo, segurou: true }; // segura sem esperar a vez
    const falta = (ab().ultimoAuto || 0) + entre(LIM.pausaAuto) - Date.now(); if (falta > 0) await espera(falta);
    const r = await naVez(() => enviarJa(dados)); if (r.ok) { ab().ultimoAuto = Date.now(); guardaAB(); }
    return r;
  });
}
// responder marcando a mensagem do cliente (o WhatsApp mostra a pergunta dele em cima da resposta)
function citada(cita, para) {
  if (!cita?.id) return undefined;
  const message = cita.audio ? { audioMessage: { seconds: Number(cita.audio) || 1, ptt: true, mimetype: 'audio/ogg; codecs=opus' } } : { conversation: String(cita.t || '').slice(0, 1000) || ' ' };
  return { quoted: { key: { remoteJid: para, id: String(cita.id), fromMe: false }, message } };
}
// figurinha: só webp de até 100 KB que veio da própria página do sistema
function figBuf(u) {
  const m = /^data:image\/webp;base64,([A-Za-z0-9+/=]+)$/.exec(String(u || '')); if (!m || m[1].length > 137000) return null;
  const b = Buffer.from(m[1], 'base64'); return b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? b : null;
}
async function enviarJa({ jid, tel, t = '', fig, digitando, bt, titulo, cita, tipo = 'resposta' }) {
  if (!sock || estado.st !== 'conectado') return { ok: false, erro: 'WhatsApp desconectado' };
  try {
    const d = destino({ jid, tel }); if (!d) return { ok: false, erro: 'Sem número' };
    let { para, ks } = d;
    const motivo = await confereAB(para, ks, tipo);
    if (motivo) return { ok: false, erro: motivo, segurou: true };
    const a = ab(), c = a.temZap[ks[0]]; if (c?.jid && !jid) para = c.jid; // jid certo que o WhatsApp devolveu (com ou sem o 9)
    // ritmo de gente: pausa desde a última mensagem e no máximo LIM.minuto por minuto
    const agora = Date.now(), auto = tipo === 'aviso' || tipo === 'recado' || (tipo === 'resposta' && !ks.some(k => agora - (a.ent[k] || 0) < LIM.conversa));
    const falta = (a.ultimo || 0) + entre(LIM.pausaResp) - agora; if (falta > 0) await espera(falta);
    a.envios = a.envios.filter(x => Date.now() - x < 6e4); if (a.envios.length >= LIM.minuto) await espera(6e4 - (Date.now() - a.envios[0]) + 500);
    if (!sock || estado.st !== 'conectado') return { ok: false, erro: 'WhatsApp desconectado' };
    // "digitando…" sempre, com tempo parecido com o de uma pessoa
    if (tipo !== 'equipe' || digitando) { try { await sock.sendPresenceUpdate('composing', para); await espera(Math.min(4500, 900 + t.length * (25 + Math.random() * 20))); await sock.sendPresenceUpdate('paused', para); } catch (e) {} }
    let r, botoes = false, foiFig = false; const fg = figBuf(fig); if (!t && !fg) return { ok: false, erro: 'Mensagem vazia' };
    if (bt && bt.length) {
      try { r = await sock.sendMessage(para, interativo(t, bt, titulo)); botoes = true; }
      catch (e) { console.error('botões', e); r = await sock.sendMessage(para, { text: comNumeros(t, bt) }); }
    } else if (t) r = await sock.sendMessage(para, { text: t }, citada(cita, para));
    // a figurinha vai logo depois do texto; se ela falhar, o texto já foi e conta como enviado
    if (fg) {
      const id = marca(r); if (t) { a.envios.push(Date.now()); await espera(1200 + Math.random() * 1300); }
      try { const rf = await sock.sendMessage(para, { sticker: fg }); marca(rf); if (!id) r = rf; foiFig = true; } catch (e) { if (!t) throw e; console.error('figurinha', e); }
    }
    const fim = Date.now(); a.ultimo = fim; a.envios.push(fim);
    if (auto) { a.auto.push({ tipo: tipo === 'recado' ? 'recado' : 'aviso', em: fim }); for (const k of ks) a.sai[k] = { n: (a.sai[k]?.n || 0) + 1, em: fim }; }
    guardaAB(); manda('zap:estado', { ...estado, ab: resumoAB() });
    return { ok: true, id: marca(r), ...(botoes ? { botoes: true } : {}), ...(foiFig ? { fig: true } : {}) };
  } catch (e) {
    const cod = e?.output?.statusCode || e?.data; if (cod === 429 || cod === 403) { ab().segura = Date.now() + 6 * 3600e3; guardaAB(); }
    return { ok: false, erro: e.message || String(e) };
  }
}

function iniciar(getWin) {
  janela = getWin;
  ipcMain.handle('zap:ligar', () => ligar());
  ipcMain.handle('zap:desligar', () => desligar());
  ipcMain.handle('zap:estado', () => ({ ...estado, ab: resumoAB() }));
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

module.exports = { iniciar, paginaSaiu, citada, figBuf };
