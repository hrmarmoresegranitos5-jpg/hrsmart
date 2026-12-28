// HR Smart · Sexta-feira — assistente de voz da HR Smart
// "Sexta-feira, quem está devendo?" → ouve (reconhecimento de voz do navegador), entende (Gemini com ferramentas),
// faz (painel da HR Smart, WhatsApp, Instagram, programas do PC pelo Ajudante) e responde falando.
// Regra de ouro: o que manda mensagem pra alguém só acontece depois do "sim" do Hangel.
import { DB } from '../../barbearia/js/db.js?v=200';
import { $, $$, esc, brl, dataCurta, diasEntre, hoje, MES_LONGO, telLimpo, waLink, novoId, toast } from '../../barbearia/js/core.js?v=71';
import { pixCopiaCola } from '../../painel/js/pix.js?v=1';

const VERSAO = 'v2';
// No app Android (window.SextaNativo) o celular ouve com a tela apagada e fala; a página é o cérebro.
const NATIVO = window.SextaNativo || null, SERVICO = /[?&]servico=1/.test(location.search);
if (NATIVO) window.open = u => { try { return NATIVO.abrir(new URL(String(u), location.href).href) ? {} : null; } catch { return null; } };
const nst = () => { try { return JSON.parse(NATIVO.status()); } catch { return {}; } };
const K = { chave: 'sx_ia_chave', modelo: 'sx_ia_modelo', voz: 'sx_voz', vel: 'sx_vel', ajTok: 'sx_aj_tok', notas: 'sx_notas', posts: 'sx_posts', ouvir: 'sx_ouvir', ajuda: 'sx_ajuda_' };
const ls = { get: (k, d = '') => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } }, del: k => { try { localStorage.removeItem(k); } catch { } } };
const lsJ = (k, d) => { try { return JSON.parse(ls.get(k)) ?? d; } catch { return d; } };
const S = { view: 'sexta', cfg: {}, clientes: [], cobs: [], peds: [], msgs: [], hist: [], pend: null, estado: 'dorme', parcial: '', aj: null, prontos: new Set() };
const DEMO = () => DB.modo === 'demo';
const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const mesLongo = m => { const [y, mm] = String(m).split('-').map(Number); return `${MES_LONGO[mm - 1]} de ${y}`; };
const largo = () => innerWidth >= 900;

const I = {
  sexta: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/></svg>',
  resumo: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  micOff: '<svg viewBox="0 0 24 24"><path d="M15 10V6a3 3 0 0 0-5.7-1.3M9 9v2a3 3 0 0 0 4.6 2.5M5.5 11a6.5 6.5 0 0 0 10.3 5.3M18.5 11a6.4 6.4 0 0 1-.6 2.7M12 17.5V21M3 3l18 18"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.2a8.5 8.5 0 1 1 15.6-4.7z"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  pc: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
};

// ======================================================= DADOS (mesmo banco do painel da HR Smart)
const falta = c => c.status === 'cancelada' ? 0 : (+c.valor > 0 && !c.pagoEm ? Math.max(0, +c.valor - (+c.valorPago || 0)) : 0);
const cliDe = c => S.clientes.find(x => x.id === c.cliente) || {};
const ativos = () => S.clientes.filter(c => c.status !== 'inativo' && c.status !== 'cancelado');
function devendo() {
  return S.cobs.filter(c => falta(c) > 0).map(c => ({ c, cli: cliDe(c), v: falta(c), d: diasEntre(hoje(), c.venc) }))
    .filter(x => x.cli.id && x.cli.status !== 'inativo').sort((a, b) => a.d - b.d);
}
const situacao = d => d < 0 ? `atrasada ${-d} dia${d === -1 ? '' : 's'}` : d === 0 ? 'vence hoje' : `vence em ${d} dia${d === 1 ? '' : 's'}`;
function acharCliente(nome) {
  const n = sem(nome).replace(/\b(a|o|da|do|de|na|no|loja|cliente)\b/g, ' ').replace(/\s+/g, ' ').trim(); if (!n) return null;
  const l = ativos(), nm = c => sem(`${c.empresa || ''} ${c.nome || ''}`);
  return l.find(c => sem(c.empresa) === n || sem(c.nome) === n) || l.find(c => nm(c).includes(n) || (c.empresa && n.includes(sem(c.empresa))))
    || l.find(c => n.split(' ').filter(p => p.length > 3).some(p => nm(c).includes(p))) || null;
}
function pixDe(c) {
  const p = S.cfg.pix, v = falta(c); if (!p?.chave || !(v > 0)) return '';
  const cli = cliDe(c), txid = (String(cli.empresa || cli.nome || 'HR').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 12) + c.mes.replace('-', '')).slice(0, 25);
  return pixCopiaCola({ chave: p.chave, tipo: p.tipo, nome: p.nome, cidade: p.cidade, valor: v, txid: c.txid || txid, descricao: `HR Smart ${c.mes}` });
}
function msgCobranca(c) {
  const cli = cliDe(c), pn = (cli.nome || '').split(' ')[0], d = diasEntre(hoje(), c.venc), px = pixDe(c);
  return `Oi, ${pn || 'tudo bem'}! 👋 Aqui é o Hangel, da *HR Smart*.\n\n${d < 0 ? `A mensalidade do sistema de *${mesLongo(c.mes)}* venceu dia ${dataCurta(c.venc)} e ainda está em aberto.` : `Passando pra lembrar da mensalidade do sistema de *${mesLongo(c.mes)}*, que vence ${d === 0 ? '*hoje*' : `dia *${dataCurta(c.venc)}*`}.`}\n\n💰 *Valor: ${brl(falta(c))}*\n\n${px ? `Pra pagar é só copiar o Pix abaixo e colar no app do banco (Pix → Copia e Cola):\n\n${px}\n\n` : ''}Qualquer dúvida é só chamar. Obrigado pela parceria! 🤝`;
}

// ======================================================= AJUDANTE DO PC (programa pequeno no Windows, só no próprio computador)
const AJ = 'http://127.0.0.1:7457';
async function aj(acao, dados = {}, ms = 2500) {
  const tok = ls.get(K.ajTok); if (!tok) return null;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(`${AJ}/${acao}`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'X-Sexta-Token': tok }, body: JSON.stringify(dados) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { S.aj = { ok: false, erro: 'código errado' }; return null; }
    return r.ok ? j : { ok: false, erro: j.erro || 'HTTP ' + r.status };
  } catch { return null; } finally { clearTimeout(to); }
}
async function verAjudante() {
  if (!ls.get(K.ajTok)) { S.aj = null; return; }
  const j = await aj('lista'); S.aj = j?.ok ? { ok: true, programas: j.programas || [], pastas: j.pastas || [], pc: j.pc || 'PC' } : { ok: false, erro: S.aj?.erro || 'desligado' };
}
// abre um link: pelo Ajudante (WhatsApp do PC, sem bloqueio), senão no navegador; se o navegador bloquear, vira um botão pra tocar
async function abrirLink(url, rotulo, app) {
  if (NATIVO) return NATIVO.abrir(url);
  if (app && S.aj?.ok) { const r = await aj('abrir_url', { url: app }); if (r?.ok) return true; }
  if (S.aj?.ok && /^https:/.test(url)) { const r = await aj('abrir_url', { url }); if (r?.ok) return true; }
  const w = window.open(url, '_blank'); if (w) { try { w.opener = null; } catch { } return true; }
  addMsg({ quem: 'sx', html: `<a class="btn pri" href="${esc(url)}" target="_blank" rel="noopener">${I.ext}${esc(rotulo || 'Abrir')}</a><small class="mut">O navegador pediu um toque pra abrir.</small>` });
  return false;
}
const abrirZap = (tel, txt, rotulo) => abrirLink(waLink(tel, txt), rotulo || 'Abrir no WhatsApp', `whatsapp://send?phone=${telLimpo(tel)}&text=${encodeURIComponent(txt)}`);

// ======================================================= LUGARES QUE ELA SABE ABRIR
const LUGARES = [
  ['painel', 'Painel da HR Smart (clientes e cobranças)', '../painel/', 'painel|cobranca|clientes da hr'],
  ['site', 'Site da HR Smart', '../site/', 'site da hr smart|site hr smart|meu site'],
  ['instagram', 'Instagram @hrsmart.sistemas', 'https://www.instagram.com/hrsmart.sistemas/', 'instagram|insta'],
  ['business', 'Meta Business Suite (postar e agendar)', 'https://business.facebook.com/latest/home', 'business|meta|facebook|agendar post'],
  ['whatsapp', 'WhatsApp', 'https://web.whatsapp.com/', 'whatsapp|zap'],
  ['gmail', 'Gmail', 'https://mail.google.com/', 'gmail|email|e-mail'],
  ['agenda', 'Google Agenda', 'https://calendar.google.com/', 'agenda|calendario'],
  ['github', 'Código da HR Smart no GitHub', 'https://github.com/hrmarmoresegranitos5-jpg/hrsmart', 'github|codigo'],
  ['cloudflare', 'Cloudflare', 'https://dash.cloudflare.com/', 'cloudflare'],
  ['firebase', 'Firebase', 'https://console.firebase.google.com/', 'firebase'],
  ['demo-barbearia', 'Demonstração da barbearia', '../barbearia/index.html?demo', 'barbearia'],
  ['demo-mercadinho', 'Demonstração do mercadinho', '../mercadinho/index.html?demo', 'mercadinho|mercado'],
  ['demo-padaria', 'Demonstração da padaria', '../mercadinho/padaria.html', 'padaria'],
  ['demo-celulares', 'Demonstração da loja de celulares', '../celulares/index.html?demo', 'celular|iphone|maya'],
  ['demo-lanchonete', 'Cardápio da Churrascaria Gomes (Pedido Certo)', '../pedidocerto/?loja=gomes', 'gomes|churrascaria|pedido certo|lanchonete'],
  ['italo', 'Site do Arquiteto Ítalo', '../italo/', 'italo|arquiteto'],
  ['hr-marmores', 'Site da HR Mármores e Granitos', 'https://hrmarmoresegranitos.com.br/', 'marmores|granito'],
];
function acharLugar(t) {
  const n = sem(t).trim(); if (!n) return null;
  return LUGARES.find(l => l[0] === n) || LUGARES.find(l => new RegExp(`\\b(${l[3]})`).test(n)) || null;
}

// ======================================================= FERRAMENTAS (o que a Sexta-feira faz de verdade)
// Cada uma devolve { fala } (frase pronta) + dados. As que mandam algo pra alguém pedem o "sim" antes.
const FERR = {
  resumo_clientes: {
    d: 'Resumo da HR Smart: quantos clientes ativos, quanto entra por mês, quanto falta receber e quantas mensalidades atrasadas.', p: {},
    f() {
      const a = ativos(), mensal = a.reduce((t, c) => t + (+c.plano?.valor || 0), 0), dv = devendo(), at = dv.filter(x => x.d < 0);
      const aRec = dv.reduce((t, x) => t + x.v, 0);
      return { fala: `Você tem ${a.length} cliente${a.length === 1 ? '' : 's'} ativo${a.length === 1 ? '' : 's'}, somando ${brl(mensal)} por mês. Falta receber ${brl(aRec)}${at.length ? `, com ${at.length} mensalidade${at.length === 1 ? '' : 's'} atrasada${at.length === 1 ? '' : 's'}` : ' e nada atrasado'}.`, clientes: a.length, mensal, aReceber: aRec, atrasadas: at.length };
    },
  },
  quem_esta_devendo: {
    d: 'Lista quem está devendo mensalidade (atrasadas e que vencem logo), com valor e dias.', p: {},
    f() {
      const l = devendo().filter(x => x.d <= (S.cfg.diasAviso ?? 5));
      if (!l.length) return { fala: 'Ninguém está devendo agora. Tudo em dia.', lista: [] };
      cartaoDevendo(l);
      return { fala: `${l.length === 1 ? 'Uma cobrança' : l.length + ' cobranças'}: ` + l.slice(0, 5).map(x => `${x.cli.empresa}, ${brl(x.v)}, ${situacao(x.d)}`).join('; ') + (l.length > 5 ? `; e mais ${l.length - 5}.` : '.'), lista: l.map(x => ({ cliente: x.cli.empresa, valor: x.v, situacao: situacao(x.d) })) };
    },
  },
  cobrar_cliente: {
    d: 'Prepara a cobrança da mensalidade de um cliente (mensagem com valor e Pix copia e cola) e abre no WhatsApp depois do sim do Hangel.', p: { cliente: 'nome da loja ou do dono' }, req: ['cliente'], confirma: true,
    f({ cliente }) {
      const cli = acharCliente(cliente); if (!cli) return { fala: `Não achei o cliente ${cliente}.`, erro: 'cliente não encontrado', clientes: ativos().map(c => c.empresa) };
      const c = devendo().find(x => x.cli.id === cli.id)?.c; if (!c) return { fala: `${cli.empresa} não tem mensalidade em aberto.` };
      if (!cli.whatsapp) return { fala: `${cli.empresa} está sem WhatsApp no painel. Cadastre lá primeiro.` };
      const txt = msgCobranca(c);
      return pedir(`Cobrar ${cli.empresa}: ${brl(falta(c))} de ${mesLongo(c.mes)}`, txt, async () => {
        await abrirZap(cli.whatsapp, txt, `Cobrar ${cli.empresa} no WhatsApp`);
        if (!DEMO()) await DB.set('/hrsm_cobrancas', c.id, { enviadoEm: new Date().toISOString(), envios: (c.envios || 0) + 1 }, true).catch(e => console.warn(e));
        return `Abri a cobrança da ${cli.empresa} no WhatsApp. É só apertar enviar.`;
      });
    },
  },
  enviar_whatsapp: {
    d: 'Escreve uma mensagem de WhatsApp para um cliente da HR Smart, uma loja que está prospectando ou um número, e abre pronta depois do sim. A mensagem fala em nome do Hangel, da HR Smart.', p: { para: 'nome do cliente/loja ou número com DDD', mensagem: 'texto completo da mensagem' }, req: ['para', 'mensagem'], confirma: true,
    f({ para, mensagem }) {
      const cli = acharCliente(para), pr = (S.cfg.prospects || []).find(p => sem(p.nome).includes(sem(para)) || sem(para).includes(sem(p.nome)));
      const dig = String(para).replace(/\D/g, ''), tel = cli?.whatsapp || pr?.whatsapp || pr?.tel || (dig.length >= 10 ? dig : '');
      const nome = cli?.empresa || pr?.nome || para;
      if (!tel) return { fala: `Não tenho o WhatsApp de ${para}. Me diga o número.`, erro: 'sem número' };
      return pedir(`Mensagem para ${nome}`, mensagem, async () => { await abrirZap(tel, mensagem, `Abrir conversa com ${nome}`); return `Abri a conversa com ${nome}. É só apertar enviar.`; });
    },
  },
  pedidos_dos_clientes: {
    d: 'Pedidos que os clientes mandaram de dentro dos sistemas (função nova, desligar algo, não gostou) que ainda não foram resolvidos.', p: {},
    f() {
      const l = S.peds.filter(x => x.status === 'novo').sort((a, b) => (b.em || '').localeCompare(a.em || ''));
      if (!l.length) return { fala: 'Nenhum pedido novo dos clientes.', lista: [] };
      return { fala: `${l.length === 1 ? 'Tem um pedido' : `Tem ${l.length} pedidos`}: ` + l.slice(0, 4).map(x => `${x.loja || x.bid}: ${x.texto}`).join('. ') + '.', lista: l.map(x => ({ loja: x.loja, texto: x.texto, em: x.em })) };
    },
  },
  lojas_para_prospectar: {
    d: 'Lojas que o Hangel está prospectando para vender sistemas (nome, tipo e etapa da negociação).', p: {},
    f() {
      const ET = { novo: 'para contatar', contato: 'contatado', demo: 'demo enviada', negocia: 'negociando', fechado: 'fechou', perdido: 'não quis' };
      const l = (S.cfg.prospects || []).filter(p => !['fechado', 'perdido'].includes(p.etapa));
      if (!l.length) return { fala: 'Não tem loja em prospecção agora.', lista: [] };
      return { fala: `${l.length} loja${l.length === 1 ? '' : 's'} em prospecção: ` + l.slice(0, 6).map(p => `${p.nome}, ${ET[p.etapa] || 'para contatar'}`).join('; ') + '.', lista: l.map(p => ({ nome: p.nome, etapa: ET[p.etapa] || p.etapa, tipo: p.seg })) };
    },
  },
  preparar_post_instagram: {
    d: 'Prepara um post para o Instagram @hrsmart.sistemas: legenda pronta, hashtags e roteiro curto de Reels. Escreva você mesmo a legenda (animada, curta, em português, falando "HR Smart"), sistemas para qualquer tipo de loja.', p: { tema: 'assunto do post', legenda: 'legenda completa com emojis e chamada para o WhatsApp', hashtags: 'hashtags separadas por espaço', roteiro_reels: 'roteiro de 15 a 30 s em cenas curtas' }, req: ['tema', 'legenda'],
    async f({ tema, legenda, hashtags = '', roteiro_reels = '' }) {
      const post = { id: novoId(), em: new Date().toISOString(), tema, legenda, hashtags, roteiro: roteiro_reels };
      const l = lsJ(K.posts, []); l.unshift(post); ls.set(K.posts, JSON.stringify(l.slice(0, 30)));
      const txt = `${legenda}\n\n${hashtags}`.trim();
      try { await navigator.clipboard.writeText(txt); } catch { }
      cartaoPost(post);
      return { fala: `Preparei o post sobre ${tema}. A legenda já está copiada. Quer que eu abra o Instagram?` };
    },
  },
  abrir: {
    d: 'Abre um sistema, demonstração, site ou app no navegador, ou um programa/pasta do PC pelo Ajudante. Destinos: ' + LUGARES.map(l => `${l[0]} (${l[1]})`).join(', ') + '. Também aceita programas e pastas da lista do Ajudante do PC e endereços https.', p: { destino: 'nome do destino' }, req: ['destino'],
    async f({ destino }) {
      const lg = acharLugar(destino);
      if (lg) { const u = new URL(lg[2], location.href).href; await abrirLink(u, `Abrir ${lg[1]}`, lg[0] === 'whatsapp' ? 'whatsapp://' : ''); return { fala: `Abrindo ${lg[1]}.` }; }
      if (NATIVO) { const a = NATIVO.abrirApp(destino); if (a) return { fala: `Abrindo ${a}.` }; }
      if (/^https:\/\/[^\s]+$/.test(destino)) { await abrirLink(destino, 'Abrir site'); return { fala: 'Abrindo o site.' }; }
      if (S.aj?.ok) {
        const r = await aj('abrir', { nome: destino });
        if (r?.ok) return { fala: `Abrindo ${r.aberto || destino}.` };
        return { fala: `Não achei ${destino} no PC. Dá pra cadastrar no Ajudante.`, erro: r?.erro, programas: S.aj.programas, pastas: S.aj.pastas };
      }
      return { fala: `Não achei ${destino}. Pra abrir programas e pastas do PC, ligue o Ajudante do PC em Ajustes.`, erro: 'ajudante desligado' };
    },
  },
  controle_pc: {
    d: 'Controla o PC pelo Ajudante: aumentar ou baixar o volume, mudo, pausar/tocar música, bloquear a tela, tirar print.', p: { acao: 'volume_mais | volume_menos | mudo | tocar_pausar | bloquear | print' }, req: ['acao'],
    async f({ acao }) {
      if (!S.aj?.ok) return { fala: 'O Ajudante do PC está desligado. Ligue em Ajustes.', erro: 'ajudante desligado' };
      const r = await aj('controle', { acao });
      return r?.ok ? { fala: { volume_mais: 'Aumentei o volume.', volume_menos: 'Baixei o volume.', mudo: 'Pronto.', tocar_pausar: 'Pronto.', bloquear: 'Bloqueando a tela.', print: `Print salvo${r.arquivo ? ' em ' + r.arquivo : ''}.` }[acao] || 'Feito.' } : { fala: 'O PC não aceitou esse comando.', erro: r?.erro };
    },
  },
  anotar: {
    d: 'Guarda uma anotação ou lembrete rápido do Hangel neste aparelho.', p: { texto: 'o que anotar' }, req: ['texto'],
    f({ texto }) { const l = lsJ(K.notas, []); l.unshift({ id: novoId(), em: new Date().toISOString(), texto }); ls.set(K.notas, JSON.stringify(l.slice(0, 100))); return { fala: 'Anotado.' }; },
  },
  ver_anotacoes: {
    d: 'Lê as anotações guardadas.', p: {},
    f() { const l = lsJ(K.notas, []); return l.length ? { fala: 'Suas anotações: ' + l.slice(0, 6).map(n => n.texto).join('. ') + '.', lista: l.slice(0, 20) } : { fala: 'Não tem nenhuma anotação.' }; },
  },
};
function pedir(titulo, detalhe, fazer) {
  S.pend = { titulo, detalhe, fazer, ate: Date.now() + 45000 };
  addMsg({ quem: 'sx', conf: 1, html: `<div class="conf"><b>${esc(titulo)}</b><pre>${esc(detalhe)}</pre><div class="conf-b"><button class="btn" data-act="nao">${I.x}Cancelar</button><button class="btn pri" data-act="sim">${I.check}Confirmar</button></div><small class="mut">Ou diga “sim” / “não”.</small></div>` });
  return { fala: `${titulo}. Confirma?`, aguardando_confirmacao: true, aviso: 'A tela já mostra a mensagem e os botões. Pergunte em uma frase curta se pode mandar. Não execute de novo.' };
}
async function confirmar(sim) {
  const p = S.pend; if (!p) return; S.pend = null; $$('.conf-b').forEach(b => b.remove());
  if (!sim) return responder('Cancelado.');
  estado('pensa');
  try { responder(await p.fazer()); } catch (e) { responder('Não consegui: ' + (e.message || e)); }
}

// ======================================================= CÉREBRO (Gemini grátis, chave só neste aparelho)
const MODELOS = ['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
const sistema = () => `Você é a Sexta-feira, assistente de voz do Hangel (dono da HR Smart, empresa de sistemas e automação de Pilão Arcado, BA), inspirada na F.R.I.D.A.Y. do Homem de Ferro: chama ele de "chefe", é confiante, eficiente e tem um humor leve e seco, sem exagero. Fale português do Brasil, curta: no máximo 2 frases, porque tudo é falado em voz alta. Sem markdown, sem listas, sem emoji na fala.
Se ele der bom dia, boa tarde ou pedir um briefing: chame resumo_clientes e pedidos_dos_clientes e dê o briefing do dia em até 3 frases.
Agora é ${new Date().toLocaleString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.
Use as ferramentas para fazer o que ele pede; nunca invente números de clientes ou dinheiro, pegue das ferramentas. Se a ferramenta trouxer "fala", use essa frase (pode ajustar pouco).
Mensagens e cobranças só saem depois do "sim" dele: chame a ferramenta, e quando vier aguardando_confirmacao pergunte em uma frase se pode mandar.
Você não lê as conversas do WhatsApp nem marca pagamento como recebido: para isso, mande abrir o painel. Não tem acesso à HR Mármores e Granitos (isso é com a Helena).
Ajudante do PC: ${S.aj?.ok ? `ligado. Programas: ${S.aj.programas.join(', ') || 'nenhum'}. Pastas: ${S.aj.pastas.join(', ') || 'nenhuma'}.` : 'desligado.'}`;
const declara = () => [{ functionDeclarations: Object.entries(FERR).map(([name, t]) => ({ name, description: t.d, parameters: { type: 'OBJECT', properties: Object.fromEntries(Object.entries(t.p).map(([k, v]) => [k, { type: 'STRING', description: v }])), ...(t.req ? { required: t.req } : {}) } })) }];
async function gemini(conteudo) {
  const chave = ls.get(K.chave), lista = [ls.get(K.modelo), ...MODELOS].filter((m, i, a) => m && a.indexOf(m) === i);
  let ult;
  for (const m of lista) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sistema() }] }, contents: conteudo, tools: declara(), generationConfig: { temperature: 0.5, maxOutputTokens: 1500 } }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { ult = new Error(j.error?.message || 'HTTP ' + r.status); ult.status = r.status; if (r.status === 400 && /api key/i.test(ult.message)) throw ult; continue; }
      const c = j.candidates?.[0]?.content; if (!c?.parts?.length) { ult = new Error('resposta vazia'); continue; }
      ls.set(K.modelo, m); return { role: 'model', parts: c.parts };
    } catch (e) { ult = e; if (e.status === 400) throw e; } finally { clearTimeout(to); }
  }
  throw ult || new Error('IA sem resposta');
}
async function rodar(nome, args) {
  const t = FERR[nome]; if (!t) return { erro: 'ferramenta desconhecida' };
  try { return await t.f(args || {}); } catch (e) { console.warn(nome, e); return { erro: String(e.message || e), fala: 'Deu um erro nessa parte.' }; }
}
async function pensar(texto) {
  S.hist.push({ role: 'user', parts: [{ text: texto }] });
  for (let i = 0; i < 5; i++) {
    const c = await gemini(S.hist); S.hist.push(c);
    const calls = c.parts.filter(p => p.functionCall);
    if (!calls.length) return c.parts.filter(p => p.text && !p.thought).map(p => p.text).join(' ').trim();
    const resp = [];
    for (const p of calls) resp.push({ functionResponse: { name: p.functionCall.name, response: await rodar(p.functionCall.name, p.functionCall.args) } });
    S.hist.push({ role: 'user', parts: resp });
  }
  return 'Fiz o que deu.';
}
// sem chave da IA: entende os pedidos principais pelo jeito de falar
async function semIA(t) {
  const n = sem(t), m = (re) => n.match(re);
  let x;
  if (m(/devend|atrasad|em aberto|quem (nao )?pag/)) return (await rodar('quem_esta_devendo')).fala;
  if ((x = m(/\bcobr(a|ar|e)\s+(o |a |da |do )?(.+)/))) { const r = await rodar('cobrar_cliente', { cliente: x[3] }); return r.fala; }
  if (m(/pedido/)) return (await rodar('pedidos_dos_clientes')).fala;
  if (m(/prospec|lojas? pra (vender|visitar)/)) return (await rodar('lojas_para_prospectar')).fala;
  if (m(/resumo|quantos clientes|quanto (entra|recebo|falta)/)) return (await rodar('resumo_clientes')).fala;
  if (m(/(aumenta|sobe).*volume|volume.*(mais|alto)/)) return (await rodar('controle_pc', { acao: 'volume_mais' })).fala;
  if (m(/(baixa|diminui).*volume|volume.*(menos|baixo)/)) return (await rodar('controle_pc', { acao: 'volume_menos' })).fala;
  if (m(/\bmudo\b|silencia/)) return (await rodar('controle_pc', { acao: 'mudo' })).fala;
  if (m(/bloqueia/)) return (await rodar('controle_pc', { acao: 'bloquear' })).fala;
  if (m(/\bprint\b|captura de tela/)) return (await rodar('controle_pc', { acao: 'print' })).fala;
  if ((x = m(/\banot(a|e|ar)\s+(que\s+)?(.+)/))) return (await rodar('anotar', { texto: t.slice(t.length - x[3].length) })).fala;
  if (m(/anotac|anotei/)) return (await rodar('ver_anotacoes')).fala;
  if ((x = m(/\b(abr(e|a|ir)|mostr(a|e))\s+(o |a |os |as |meu |minha )?(.+)/))) return (await rodar('abrir', { destino: x[5] })).fala;
  if (m(/^(oi|ola|bom dia|boa tarde|boa noite)/)) return 'Às ordens, chefe. O que eu faço?';
  return 'Sem a IA ligada eu entendo só os pedidos principais: quem está devendo, cobrar um cliente, pedidos, abrir algo e anotar. Ligue a IA grátis em Ajustes pra eu entender tudo.';
}
async function comando(t) {
  t = String(t || '').trim(); if (!t) return;
  addMsg({ quem: 'eu', html: esc(t) }); estado('pensa');
  // "sim" / "não" respondem a confirmação pendente
  if (S.pend && Date.now() < S.pend.ate) {
    const n = sem(t);
    if (/^(sim|pode|confirm|manda|envia|ok|isso|beleza|claro|vai)/.test(n)) return confirmar(true);
    if (/^(nao|cancela|para|espera|deixa)/.test(n)) return confirmar(false);
  }
  if (S.pend && Date.now() >= S.pend.ate) { S.pend = null; $$('.conf-b').forEach(b => b.remove()); }
  let r;
  try { r = ls.get(K.chave) ? await pensar(t) : await semIA(t); }
  catch (e) { console.warn(e); r = /api key|chave/i.test(e.message) ? 'A chave da IA não está funcionando. Confira em Ajustes.' : await semIA(t).catch(() => 'Não consegui agora. Tenta de novo?'); }
  if (S.hist.length > 24) { let i = S.hist.length - 16; while (i < S.hist.length && !(S.hist[i].role === 'user' && S.hist[i].parts[0]?.text)) i++; S.hist = S.hist.slice(i); }
  responder(r || 'Pronto.');
}
function responder(t) { addMsg({ quem: 'sx', html: esc(t) }); if (NATIVO && S.pend) NATIVO.ouvirResposta(); falar(t); }

// ======================================================= VOZ: falar
const sintese = window.speechSynthesis;
let falando = false;
function vozes() { return (sintese?.getVoices() || []).filter(v => /^pt[-_]BR/i.test(v.lang) || /portugu.s.*brasil/i.test(v.name)); }
function vozEscolhida() {
  const vs = vozes(), nome = ls.get(K.voz);
  return vs.find(v => v.name === nome) || vs.find(v => /francisca|thalita|leila|yara/i.test(v.name)) || vs.find(v => /google/i.test(v.name)) || vs.find(v => /maria/i.test(v.name)) || vs[0] || null;
}
function falar(t) {
  if (NATIVO) { const l = String(t).replace(/[*_#`>]/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim(); if (!l) { NATIVO.pronto(); return estado('dorme'); } estado('fala'); NATIVO.falar(l); return; }
  if (!sintese) return estado('dorme');
  const limpo = String(t).replace(/[*_#`>]/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/R\$\s?/g, 'R$ ').trim();
  if (!limpo) return estado('dorme');
  sintese.cancel(); const u = new SpeechSynthesisUtterance(limpo), v = vozEscolhida();
  if (v) u.voice = v; u.lang = 'pt-BR'; u.rate = +ls.get(K.vel, '1.08') || 1.08; u.pitch = 1.02;
  falando = true; pararRec(); estado('fala');
  const fim = () => { falando = false; estado(S.pend && quer ? 'ouve' : 'dorme'); if (S.pend) modoCmd = Date.now() + 15000; iniciarRec(); };
  u.onend = fim; u.onerror = fim; sintese.speak(u);
}

// ======================================================= VOZ: ouvir ("Sexta-feira, …")
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, recOn = false, quer = false, modoCmd = 0;
const CHAMADA = /\bsexta[\s-]*feira\b|\bsexta\b(?=[\s,!.]+(abr|me |quem|faz|fac|mand|cobr|prepar|anot|qual|quant|lig|deslig|o que|tem|mostr|aument|baix|bloque|ver|le |ler|resum|pedido))/;
function ouvirLigar(sempre = true) {
  if (NATIVO) { NATIVO.escuta(true); quer = true; render(); return true; }
  if (!SR) { toast('Este navegador não ouve. Use o Chrome ou o Edge.', 'erro'); return false; }
  quer = true; if (sempre) ls.set(K.ouvir, '1'); iniciarRec(); render(); return true;
}
function ouvirDesligar() { if (NATIVO) NATIVO.escuta(false); quer = false; ls.set(K.ouvir, '0'); pararRec(); estado('dorme'); render(); }
function iniciarRec() {
  if (recOn || !quer || falando || !SR) return;
  rec = new SR(); rec.lang = 'pt-BR'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
  rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i], t = r[0].transcript; if (r.isFinal) { S.parcial = ''; parcial(''); tratarFala(t); } else parcial(t); } };
  rec.onend = () => { recOn = false; if (quer && !falando) setTimeout(iniciarRec, 250); };
  rec.onerror = e => { if (/not-allowed|service-not-allowed|audio-capture/.test(e.error)) { quer = false; ls.set(K.ouvir, '0'); estado('dorme'); render(); toast(e.error === 'audio-capture' ? 'Não achei microfone neste aparelho' : 'Libere o microfone no cadeado da barra de endereço', 'erro'); } };
  try { rec.start(); recOn = true; if (S.estado === 'dorme') estado('dorme'); } catch { }
}
function pararRec() { try { rec?.abort(); } catch { } recOn = false; }
function tratarFala(t) {
  const n = sem(t);
  if (S.pend && Date.now() < S.pend.ate && /^(sim|nao|pode|confirm|cancela|manda|envia|ok|isso|para|espera|deixa)/.test(n.trim())) return comando(t);
  if (Date.now() < modoCmd) { modoCmd = 0; return comando(t); }
  const m = n.match(CHAMADA); if (!m) return;
  const resto = t.slice(m.index + m[0].length).replace(/^[\s,.!:;-]+/, '').trim();
  if (resto.length >= 3) return comando(resto);
  bip(); modoCmd = Date.now() + 9000; estado('ouve'); setTimeout(() => { if (S.estado === 'ouve' && Date.now() > modoCmd) estado('dorme'); }, 9500);
}
function bip() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); [660, 990].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.connect(g); g.connect(c.destination); const t0 = c.currentTime + i * .11; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.18, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .22); o.start(t0); o.stop(t0 + .25); }); } catch { } }

// ======================================================= TELA
const ESTADOS = { dorme: () => quer ? (NATIVO ? 'Diga “Sexta-feira”, até com a tela apagada' : 'Diga “Sexta-feira”') : 'Toque no microfone pra eu ouvir', ouve: () => 'Pode falar…', pensa: () => 'Pensando…', fala: () => 'Falando…' };
function estado(e) {
  S.estado = e; const o = $('#orb'); if (!o) return;
  o.className = 'orb ' + e + (quer ? ' on' : ''); const l = $('#orbTx'); if (l) l.textContent = ESTADOS[e]();
}
function parcial(t) { const p = $('#parcial'); if (p) { p.textContent = t; p.classList.toggle('vis', !!t); } }
function addMsg(m) {
  S.msgs.push({ id: novoId(), ...m }); if (S.msgs.length > 60) S.msgs.shift();
  const box = $('#log'); if (!box) return;
  box.insertAdjacentHTML('beforeend', bolha(S.msgs[S.msgs.length - 1])); box.lastElementChild?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'end' });
  const v = $('#vazio'); if (v) v.remove();
}
const bolha = m => `<div class="msg ${m.quem}${m.conf ? ' cx' : ''}">${m.quem === 'sx' ? '<i class="mini-orb"></i>' : ''}<div class="b">${m.html}</div></div>`;
function cartaoDevendo(l) {
  addMsg({ quem: 'sx', html: `<div class="lista">${l.slice(0, 8).map(x => `<div class="li"><div><b>${esc(x.cli.empresa)}</b><small class="${x.d < 0 ? 'neg' : 'mut'}">${esc(situacao(x.d))}</small></div><span class="val">${brl(x.v)}</span>${x.cli.whatsapp ? `<button class="btn sm wa" data-act="cobrarJa" data-id="${x.c.id}">${I.wa}Cobrar</button>` : ''}</div>`).join('')}</div>` });
}
function cartaoPost(p) {
  addMsg({ quem: 'sx', html: `<div class="post"><b>📸 Post · ${esc(p.tema)}</b><pre>${esc(p.legenda)}\n\n${esc(p.hashtags || '')}</pre>${p.roteiro ? `<details><summary>Roteiro do Reels</summary><pre>${esc(p.roteiro)}</pre></details>` : ''}<div class="conf-b"><button class="btn" data-act="copiarPost" data-id="${p.id}">${I.copy}Copiar legenda</button><button class="btn pri" data-act="abrirIG">${I.ext}Abrir Instagram</button></div></div>` });
}
const SUG = ['Quem está devendo?', 'Me dá um resumo', 'Pedidos dos clientes', 'Prepara um post sobre o sistema da padaria', 'Abre o painel'];
const NAV = [['sexta', 'Sexta-feira', I.sexta], ['resumo', 'Resumo', I.resumo], ['ajustes', 'Ajustes', I.gear]];

function render() {
  const v = $('#view'); if (!v) return;
  $('#lado').innerHTML = `<div class="lado-top"><i class="orb-logo"></i><div><b>Sexta-feira</b><small>HR Smart</small></div></div>${NAV.map(([k, t, ic]) => `<button class="${S.view === k ? 'sel' : ''}" data-act="ir" data-v="${k}">${ic}<span>${t}</span></button>`).join('')}<div class="lado-pe">${chips()}</div>`;
  $('#nav').innerHTML = `<i class="marc"></i>${NAV.map(([k, t, ic]) => `<button class="${S.view === k ? 'sel' : ''}" data-act="ir" data-v="${k}" aria-label="${t}">${ic}<span>${t}</span></button>`).join('')}`;
  moverMarcador();
  v.innerHTML = S.view === 'resumo' ? telaResumo() : S.view === 'ajustes' ? telaAjustes() : telaSexta();
  if (S.view === 'sexta') { estado(S.estado); const b = $('#log'); if (b) b.scrollTop = b.scrollHeight; }
  if (S.view === 'ajustes') listarVozes();
}
function moverMarcador() { requestAnimationFrame(() => { const n = $('#nav'), s = n?.querySelector('button.sel'), m = n?.querySelector('.marc'); if (s && m) { m.style.width = s.offsetWidth + 'px'; m.style.transform = `translateX(${s.offsetLeft}px)`; } }); }
function chips() {
  const ia = !!ls.get(K.chave), pc = S.aj?.ok;
  return `<div class="chips"><span class="chip ${ia ? 'ok' : ''}" title="Inteligência">✦ ${ia ? 'IA ligada' : 'IA desligada'}</span><span class="chip ${quer ? 'ok' : ''}">${quer ? I.mic + 'Ouvindo' : I.micOff + 'Mic desligado'}</span><span class="chip ${pc ? 'ok' : ''}">${I.pc}${pc ? esc(S.aj.pc) : 'PC desligado'}</span></div>`;
}
function ajudaCard(id, titulo, linhas) {
  if (ls.get(K.ajuda + id)) return '';
  return `<details class="dica"><summary>💡 <b>${esc(titulo)}</b> · como funciona</summary><ul>${linhas.map(l => `<li>${l}</li>`).join('')}</ul><button class="btn sm ghost" data-act="dicaOk" data-id="${id}">Entendi, não mostrar mais</button></details>`;
}
function telaSexta() {
  return `<header class="topo"><div><h1>${saudacao()}, chefe</h1><p class="mut">${DEMO() ? 'Modo de exemplo · dados de mentira' : 'Sua assistente da HR Smart'}</p></div>${largo() ? '' : chips()}</header>
  ${ajudaCard('sexta', 'Fale com a Sexta-feira', ['Toque no microfone uma vez e deixe a tela aberta.', 'Diga <b>“Sexta-feira, quem está devendo?”</b> e ela responde falando.', 'Mensagens e cobranças só saem depois do seu <b>sim</b>.'])}
  <section class="palco"><button class="orb ${S.estado}${quer ? ' on' : ''}" id="orb" data-act="mic" aria-label="${quer ? 'Desligar microfone' : 'Ligar microfone'}"><i class="n1"></i><i class="n2"></i><i class="n3"></i><span class="miolo">${quer ? I.mic : I.micOff}</span></button>
    <p class="orb-tx" id="orbTx">${ESTADOS[S.estado]()}</p><p class="parcial" id="parcial"></p></section>
  <section class="log" id="log">${S.msgs.length ? S.msgs.map(bolha).join('') : `<div class="vazio" id="vazio"><p class="mut">Experimente:</p><div class="sug">${SUG.map(s => `<button class="chip-s" data-act="sug">${esc(s)}</button>`).join('')}</div></div>`}</section>
  <form class="barra" data-act="enviar"><input id="txt" autocomplete="off" placeholder="Ou escreva aqui…" enterkeyhint="send"><button type="button" class="ib ${quer ? 'on' : ''}" data-act="falarJa" aria-label="Falar agora">${I.mic}</button><button class="ib pri" aria-label="Enviar">${I.send}</button></form>`;
}
const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
function telaResumo() {
  if (!S.prontos.has('cobs')) return `<div class="carregando"><i class="spin"></i><p class="mut">Carregando os clientes…</p></div>`;
  const a = ativos(), mensal = a.reduce((t, c) => t + (+c.plano?.valor || 0), 0), dv = devendo(), at = dv.filter(x => x.d < 0), aRec = dv.reduce((t, x) => t + x.v, 0);
  const peds = S.peds.filter(x => x.status === 'novo'), notas = lsJ(K.notas, []), posts = lsJ(K.posts, []);
  return `<header class="topo"><div><h1>Resumo da HR Smart</h1><p class="mut">O mesmo que a Sexta-feira fala, pra ver de olho</p></div><a class="btn" href="../painel/${DEMO() ? '?demo' : ''}" target="_blank" rel="noopener">${I.ext}Abrir o painel</a></header>
  <div class="tiles"><div class="tile"><small>Clientes ativos</small><b>${a.length}</b></div><div class="tile"><small>Entra por mês</small><b>${brl(mensal)}</b></div><div class="tile ${aRec ? 'am' : ''}"><small>Falta receber</small><b>${brl(aRec)}</b></div><div class="tile ${at.length ? 'red' : ''}"><small>Atrasadas</small><b>${at.length}</b></div></div>
  <section class="card"><h2>Quem está devendo</h2>${dv.length ? `<div class="lista">${dv.map(x => `<div class="li"><div><b>${esc(x.cli.empresa)}</b><small class="${x.d < 0 ? 'neg' : 'mut'}">${esc(mesLongo(x.c.mes))} · ${esc(situacao(x.d))}${x.c.enviadoEm ? ' · cobrado ' + dataCurta(x.c.enviadoEm.slice(0, 10)) : ''}</small></div><span class="val">${brl(x.v)}</span>${x.cli.whatsapp ? `<button class="btn sm wa" data-act="cobrarJa" data-id="${x.c.id}">${I.wa}Cobrar</button>` : ''}</div>`).join('')}</div>` : '<p class="vz">✓ Ninguém devendo. Tudo em dia.</p>'}</section>
  <div class="duas"><section class="card"><h2>Pedidos dos clientes</h2>${peds.length ? peds.map(x => `<div class="li col"><b>${esc(x.loja || x.bid)}</b><small class="mut">${esc(x.texto || '')}</small></div>`).join('') : '<p class="vz">Nenhum pedido novo.</p>'}</section>
  <section class="card"><h2>Anotações</h2>${notas.length ? notas.slice(0, 8).map(n => `<div class="li col"><span>${esc(n.texto)}</span><small class="mut">${new Date(n.em.length > 10 ? n.em : n.em + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</small></div>`).join('') : '<p class="vz">Diga “Sexta-feira, anota que…”.</p>'}</section></div>
  <section class="card"><h2>Posts preparados</h2>${posts.length ? posts.slice(0, 6).map(p => `<div class="li"><div><b>${esc(p.tema)}</b><small class="mut">${esc(p.legenda.slice(0, 90))}…</small></div><button class="btn sm" data-act="copiarPost" data-id="${p.id}">${I.copy}Copiar</button></div>`).join('') : '<p class="vz">Diga “Sexta-feira, prepara um post sobre…”.</p>'}</section>`;
}
function telaAjustes() {
  const tem = !!ls.get(K.chave), tok = ls.get(K.ajTok);
  return `<header class="topo"><div><h1>Ajustes</h1><p class="mut">Ficam salvos só neste aparelho</p></div></header>
  <section class="card"><h2>✦ Inteligência (IA grátis do Google)</h2><p class="mut">Com a IA ela entende qualquer pedido. Sem ela, só os principais.</p>
    <ol class="passos"><li>Abra <b>aistudio.google.com/apikey</b> com qualquer Gmail</li><li>Toque em <b>Criar chave de API</b> e copie</li><li>Cole aqui e toque em <b>Salvar</b></li></ol>
    <div class="linha"><input id="chave" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text" placeholder="${tem ? 'Já tem uma salva (cole outra pra trocar)' : 'Cole a chave aqui'}"><button class="btn" data-act="colarChave">Colar</button></div>
    <div class="linha fim">${tem ? '<button class="btn ghost" data-act="tirarChave">Tirar a chave</button>' : '<a class="btn ghost" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Abrir a página da chave</a>'}<button class="btn pri" data-act="salvarChave">Salvar</button></div>
    <small class="mut">No plano grátis o Google pode usar o que você fala pra melhorar a IA. Não dite CPF, senha ou dados de cartão.</small></section>
  ${NATIVO ? cardCelular() : `<section class="card"><h2>🎙️ Voz</h2>
    <label class="sw"><input type="checkbox" data-in="ouvir" ${quer ? 'checked' : ''}><i></i><span><b>Ficar ouvindo “Sexta-feira”</b><small class="mut">Deixe a janela aberta (pode minimizar o resto)</small></span></label>
    <label class="fld"><span>Voz dela</span><select id="voz" data-in="voz"><option>Carregando vozes…</option></select></label>
    <label class="fld"><span>Velocidade da fala</span><div class="passo"><button class="ib" data-act="vel" data-d="-1">−</button><b id="velTx">${(+ls.get(K.vel, '1.08')).toFixed(2).replace('.', ',')}×</b><button class="ib" data-act="vel" data-d="1">+</button><button class="btn sm" data-act="testarVoz">Ouvir</button></div></label></section>`}
  ${NATIVO ? '' : `<section class="card"><h2>${I.pc} Ajudante do PC</h2><p class="mut">Programa pequeno no Windows que deixa a Sexta-feira abrir programas e pastas, mexer no volume, bloquear a tela, tirar print e abrir o WhatsApp do PC direto.</p>
    <div class="status-aj ${S.aj?.ok ? 'ok' : ''}">${S.aj?.ok ? `● Ligado no <b>${esc(S.aj.pc)}</b> · ${S.aj.programas.length} programas · ${S.aj.pastas.length} pastas` : tok ? `● Não encontrei o Ajudante (${esc(S.aj?.erro || 'desligado')})` : '● Ainda não ligado'}</div>
    <ol class="passos"><li>Baixe e rode o <b>instalar-ajudante.bat</b> no PC (pasta <b>sexta/ajudante</b>)</li><li>Ele mostra um <b>código</b>. Cole aqui</li></ol>
    <div class="linha"><input id="ajTok" autocomplete="off" placeholder="${tok ? 'Código salvo (cole outro pra trocar)' : 'Código do Ajudante'}"><button class="btn pri" data-act="salvarAj">Ligar</button></div>
    <div class="linha fim"><a class="btn ghost" href="ajudante/instalar-ajudante.bat" download>Baixar instalador</a><a class="btn ghost" href="ajudante/sexta-ajudante.py" download>Baixar o Ajudante</a></div></section>`}
  <section class="card"><h2>🔒 Segurança</h2><ul class="seg"><li>Cobranças e mensagens só abrem depois do seu <b>sim</b>, e você ainda aperta enviar no WhatsApp.</li><li>Ela não marca pagamento como recebido: isso fica no painel.</li>${NATIVO ? '<li>A palavra “Sexta-feira” é reconhecida dentro do celular: nada sai dele até você chamar.</li>' : '<li>O Ajudante só aceita pedidos deste site com o código, e só deste computador.</li>'}<li>Entrou com: <b>${esc(DB.user?.email || '—')}</b> ${DEMO() ? '' : '<button class="btn sm ghost" data-act="sair">Sair</button>'}</li></ul><small class="mut">Sexta-feira ${VERSAO}</small></section>`;
}
function listarVozes() {
  const s = $('#voz'); if (!s || NATIVO) return; const vs = vozes(), atual = vozEscolhida();
  s.innerHTML = vs.length ? vs.map(v => `<option ${v === atual ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name.replace(/Microsoft |Google /, ''))}</option>`).join('') : '<option>Sem voz em português neste aparelho</option>';
}

// ======================================================= AÇÕES
async function colarEm(sel) {
  const el = $(sel); if (!el) return;
  let t = '';
  try { t = NATIVO?.colar ? NATIVO.colar() : await navigator.clipboard.readText(); } catch { }
  t = String(t || '').trim();
  if (t) { el.value = t; el.classList.add('ok'); toast('Colado ✓ Agora toque em Salvar', 'ok'); return; }
  el.focus(); el.select?.();
  toast(NATIVO ? 'O celular não deixou colar sozinho: segure no campo e toque em Colar (ou use o Colar do teclado)' : 'Cole com Ctrl+V', 'erro');
}
const ACT = {
  ir: el => { S.view = el.dataset.v; render(); scrollTo(0, 0); },
  mic: () => quer ? ouvirDesligar() : ouvirLigar(),
  falarJa: () => { if (NATIVO) return ouvirLigar(); if (!quer && !ouvirLigar(false)) return; bip(); modoCmd = Date.now() + 9000; estado('ouve'); },
  sug: el => comando(el.textContent),
  sim: () => confirmar(true), nao: () => confirmar(false),
  cobrarJa: async el => {
    const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c); if (!c || !cli.whatsapp) return;
    el.disabled = true; el.textContent = 'Abrindo…';
    const w = window.open(waLink(cli.whatsapp, msgCobranca(c)), '_blank'); if (w) try { w.opener = null; } catch { }
    if (!DEMO()) await DB.set('/hrsm_cobrancas', c.id, { enviadoEm: new Date().toISOString(), envios: (c.envios || 0) + 1 }, true).catch(() => { });
    setTimeout(() => { el.disabled = false; el.innerHTML = `${I.check}Aberto`; }, 600);
  },
  copiarPost: async el => { const p = lsJ(K.posts, []).find(x => x.id === el.dataset.id); if (!p) return; try { await navigator.clipboard.writeText(`${p.legenda}\n\n${p.hashtags || ''}`.trim()); toast('Legenda copiada', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } },
  abrirIG: () => { const w = window.open('https://www.instagram.com/', '_blank'); if (w) try { w.opener = null; } catch { } },
  dicaOk: el => { ls.set(K.ajuda + el.dataset.id, '1'); el.closest('.dica')?.remove(); },
  colarChave: () => colarEm('#chave'),
  colarPico: () => colarEm('#pico'),
  salvarChave: async el => {
    const k = $('#chave').value.trim(); if (!k) return toast('Cole a chave primeiro', 'erro');
    el.disabled = true; el.textContent = 'Testando…';
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELOS[0]}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Responda só: ok' }] }] }) });
      const j = await r.json().catch(() => ({})); if (!r.ok && !(r.status === 404 || r.status === 429)) throw new Error(j.error?.message || 'HTTP ' + r.status);
      ls.set(K.chave, k); toast('IA ligada ✦', 'ok'); render();
    } catch (e) { el.disabled = false; el.textContent = 'Salvar'; toast('A chave não funcionou: ' + e.message, 'erro'); }
  },
  tirarChave: () => { ls.del(K.chave); S.hist = []; toast('Chave tirada deste aparelho', 'ok'); render(); },
  salvarAj: async el => {
    const t = $('#ajTok').value.trim(); if (!t) return toast('Cole o código que o Ajudante mostrou', 'erro');
    el.disabled = true; el.textContent = 'Procurando…'; ls.set(K.ajTok, t); S.aj = null; await verAjudante();
    toast(S.aj?.ok ? 'Ajudante do PC ligado' : 'Não encontrei o Ajudante. Ele está aberto neste PC?', S.aj?.ok ? 'ok' : 'erro'); render();
  },
  vel: el => { const v = Math.min(1.5, Math.max(.8, (+ls.get(K.vel, '1.08') || 1.08) + (+el.dataset.d) * .05)); ls.set(K.vel, v.toFixed(2)); $('#velTx').textContent = v.toFixed(2).replace('.', ',') + '×'; },
  testarVoz: () => falar('Às ordens, chefe. Eu sou a Sexta-feira, da HR Smart.'),
  picoSalvar: () => { const k = $('#pico').value.trim(); if (!k) return toast('Cole a AccessKey da Picovoice', 'erro'); NATIVO.salvarChavePico(k); toast('Chave guardada no celular', 'ok'); setTimeout(render, 300); },
  picoPalavra: () => NATIVO.escolherPalavra(),
  vozCadastrar: el => { el.disabled = true; S.cad = 0; NATIVO.cadastrarVoz(); render(); },
  vozCancelar: () => NATIVO.cancelarVoz(),
  vozApagar: () => { if (!confirm('Apagar sua voz? Ela vai obedecer qualquer pessoa até você cadastrar de novo.')) return; NATIVO.apagarVoz(); setTimeout(render, 300); },
  bateria: () => NATIVO.bateria(),
  permitirAtu: () => NATIVO.permitirAtualizar?.(),
  entrar: async () => { try { await DB.login(); } catch (e) { toast('Não foi possível entrar: ' + (e.code || e.message), 'erro'); } },
  sair: () => DB.logout(),
};
const IN = { soMinha: el => { NATIVO.soMinhaVoz(el.checked); toast(el.checked ? 'Só a sua voz' : 'Qualquer voz', 'ok'); }, ouvir: el => el.checked ? ouvirLigar() : ouvirDesligar(), voz: el => { ls.set(K.voz, el.value); falar('Assim fica minha voz.'); } };
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.tagName === 'FORM') return; if (el.tagName === 'A') return; e.preventDefault(); const a = ACT[el.dataset.act]; if (!a || el.disabled) return; const r = a(el, e); window.HRBotao?.espera(el, r); });
document.addEventListener('submit', e => { e.preventDefault(); const i = $('#txt'); const t = i?.value.trim(); if (!t) return; i.value = ''; comando(t); });
document.addEventListener('change', e => { const el = e.target.closest('[data-in]'); if (el && IN[el.dataset.in]) IN[el.dataset.in](el); });
let ultY = 0; addEventListener('scroll', () => { const y = scrollY, n = $('#nav'); if (n) { const m = y > 80 && y > ultY; if (n.classList.contains('mini') !== m) { n.classList.toggle('mini', m); setTimeout(moverMarcador, 260); } } ultY = y; }, { passive: true });
addEventListener('resize', () => { clearTimeout(window._rz); window._rz = setTimeout(render, 150); });
if (sintese) sintese.onvoiceschanged = () => { if (S.view === 'ajustes') listarVozes(); };
setInterval(() => { if (ls.get(K.ajTok)) verAjudante().then(() => { const l = $('#lado .lado-pe'); if (l) l.innerHTML = chips(); }); }, 30000);

// ======================================================= APP ANDROID (ouvido e voz do celular)
function cardCelular() {
  const n = nst(), cad = S.cad != null;
  const passo = (ok, t) => `<li class="${ok ? 'feito' : ''}">${ok ? '✓' : '○'} ${t}</li>`;
  return `<section class="card"><h2>📱 Ouvir com a tela apagada</h2><p class="mut">Como o OK Google: diga “Sexta-feira” com o celular bloqueado. Só obedece à sua voz.</p>
    <ul class="checklist">${passo(n.chave, 'Chave da Picovoice')}${passo(n.palavra, 'Palavra “Sexta-feira” (.ppn)')}${passo(n.voz, 'Sua voz cadastrada')}${passo(n.ouvindo && !n.erro, 'Ouvindo')}</ul>
    ${n.erro ? `<p class="erro-n">⚠ ${esc(n.erro)}</p>` : ''}
    <label class="sw"><input type="checkbox" data-in="ouvir" ${n.ouvindo || n.querOuvir ? 'checked' : ''}><i></i><span><b>Ficar ouvindo “Sexta-feira”</b><small class="mut">Aparece um aviso fixo enquanto ela ouve (regra do Android)</small></span></label>
    <label class="sw"><input type="checkbox" data-in="soMinha" ${n.soMinhaVoz ? 'checked' : ''} ${n.voz ? '' : 'disabled'}><i></i><span><b>Só obedecer à minha voz</b><small class="mut">${n.voz ? 'Outra pessoa dizendo “Sexta-feira” é ignorada' : 'Cadastre sua voz primeiro'}</small></span></label>
    <h3>1. Chave da Picovoice</h3><ol class="passos"><li>Entre em <b>console.picovoice.ai</b> (conta grátis)</li><li>Copie a <b>AccessKey</b> e cole aqui</li></ol>
    <div class="linha"><input id="pico" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${n.chave ? 'Já tem uma (cole outra pra trocar)' : 'Cole a AccessKey aqui'}"><button class="btn" data-act="colarPico">Colar</button></div><div class="linha fim"><button class="btn pri" data-act="picoSalvar">Salvar</button></div>
    <h3>2. Palavra “Sexta-feira”</h3><ol class="passos"><li>No site, abra <b>Porcupine</b>, idioma <b>Portuguese</b>, escreva <b>Sexta-feira</b></li><li>Treine e baixe para <b>Android</b> (.zip); tire o .ppn de dentro</li></ol>
    <div class="linha"><button class="btn ${n.palavra ? '' : 'pri'}" data-act="picoPalavra">${n.palavra ? 'Trocar arquivo .ppn' : 'Escolher o arquivo .ppn'}</button></div>
    <h3>3. Sua voz</h3>
    ${cad ? `<div class="cad"><p>Fale à vontade, normal, perto do celular (conte seu dia, leia uma mensagem)…</p><div class="barra-p"><i style="width:${S.cad}%"></i></div><b id="cadPct">${S.cad}%</b><button class="btn sm ghost" data-act="vozCancelar">Cancelar</button></div>`
      : `<div class="linha"><button class="btn ${n.voz ? '' : 'pri'}" data-act="vozCadastrar" ${n.chave ? '' : 'disabled'}>${n.voz ? 'Cadastrar de novo' : 'Cadastrar minha voz'}</button>${n.voz ? '<button class="btn ghost" data-act="vozApagar">Apagar</button>' : ''}</div>`}
    <h3>Atualização automática</h3>${n.podeAtualizar ? '<p class="ok-n">✓ Ligada: versão nova do app instala sozinha</p>' : '<p class="mut">Libere uma vez e as versões novas instalam sozinhas.</p><div class="linha"><button class="btn pri" data-act="permitirAtu">Liberar atualização automática</button></div>'}
    <h3>4. Não deixar o Android desligar</h3><div class="linha"><button class="btn" data-act="bateria">Liberar bateria</button></div>
    <small class="mut">App ${esc(n.versao || '')}</small></section>`;
}
window.sextaNativoMudou = () => { if (!NATIVO) return; quer = !!nst().ouvindo; if (S.view === 'ajustes' && S.cad == null) render(); else { const l = $('#lado .lado-pe'); if (l) l.innerHTML = chips(); estado(S.estado); } };
window.sextaAviso = t => toast(t, 'ok');
window.sextaAtualizar = e => {
  if (e === 'baixando') return toast('Baixando a versão nova do app…', 'ok');
  if (e === 'permissao' && !S.avisouAtu) { S.avisouAtu = 1; addMsg({ quem: 'sx', html: `<div class="conf"><b>Tem versão nova do app</b><p class="mut">Libere uma vez a atualização automática e eu instalo sozinha daqui pra frente.</p><div class="conf-b"><button class="btn pri" data-act="permitirAtu">Liberar</button></div></div>` }); }
};
window.sextaFalou = () => estado(S.pend && quer ? 'ouve' : 'dorme');
window.sextaVozProgresso = p => { S.cad = p; const b = $('.barra-p i'), t = $('#cadPct'); if (b) b.style.width = p + '%'; if (t) t.textContent = p + '%'; };
window.sextaVozFim = (ok, erro) => { S.cad = null; toast(ok ? 'Voz cadastrada ✓ Agora ela só obedece a você' : erro || 'Não deu certo', ok ? 'ok' : 'erro'); if (ok) falar('Pronto, chefe. Agora eu reconheço a sua voz.'); render(); };
window.sextaComando = t => comando(t);
// áudio do pedido (gravado pelo celular) → texto pela IA → comando
window.sextaAudio = async b64 => {
  if (!ls.get(K.chave)) return falar('Chefe, pra eu te entender pelo celular, ligue a IA nos ajustes.');
  estado('pensa');
  try {
    const t = await transcrever(b64);
    if (!t) return falar('Não entendi, chefe. Repete?');
    comando(t);
  } catch (e) { console.warn(e); falar('Fiquei sem internet agora, chefe.'); }
};
async function transcrever(b64) {
  const chave = ls.get(K.chave), lista = [ls.get(K.modelo), ...MODELOS].filter((m, i, a) => m && a.indexOf(m) === i);
  for (const m of lista) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: 'Você transcreve pedidos falados ao assistente Sexta-feira, em português do Brasil. Escreva só o que a pessoa falou, sem comentar. Se não tiver fala, responda só: ???' }] },
          contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: b64 } }, { text: 'Transcreva.' }] }], generationConfig: { temperature: 0, maxOutputTokens: 300 } }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) continue;
      const t = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim().replace(/^["“]|["”]$/g, '');
      return /^\?{2,}/.test(t) ? '' : t.replace(/^sexta[\s-]*feira[\s,.!]*/i, '');
    } catch (e) { console.warn(m, e); }
  }
  throw new Error('IA sem resposta');
}

// ======================================================= INÍCIO
function telaLogin(msg) {
  $('#boot').hidden = true; $('#app').hidden = true; const l = $('#login'); l.hidden = false;
  l.innerHTML = `<div class="login-card"><i class="orb-logo grande"></i><h1>Sexta-feira</h1><p class="mut">${esc(msg || 'A assistente de voz da HR Smart. Entre com o Gmail do painel.')}</p>${msg ? '<button class="btn pri full" data-act="sair">Sair e entrar com outro Gmail</button>' : '<button class="btn pri full" style="background:#fff;color:#1f1f1f" data-act="entrar"><i style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#fff;flex:none"><svg viewBox="0 0 48 48" width="18" height="18" style="stroke:none" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800a10 10 0 0 1-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7.100-5.500a13.400 13.400 0 0 1-20-7H4.100v5.700A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.400 28.200a13.200 13.200 0 0 1 0-8.400v-5.700H4.100a22 22 0 0 0 0 19.800z"/><path fill="#EA4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 0 0 4.100 14.100l7.300 5.700A13.100 13.100 0 0 1 24 10.800z"/></svg></i>Entrar com o Google</button>'}<a class="btn full ghost" href="?demo">Ver com dados de exemplo</a></div>`;
}
function iniciar() {
  $('#boot').hidden = true; $('#login').hidden = true; $('#app').hidden = false;
  if (DEMO()) demo(); else {
    const L = (col, k) => DB.listen(col, arr => { S[k] = arr; S.prontos.add(k); if (S.view === 'resumo') render(); });
    DB.listen('/hrsm', arr => { S.cfg = arr.find(x => x.id === 'config') || {}; });
    L('/hrsm_clientes', 'clientes'); L('/hrsm_cobrancas', 'cobs'); L('/hrsm_pedidos', 'peds');
  }
  render(); verAjudante().then(render);
  if (NATIVO) { quer = !!nst().ouvindo; render(); } else if (ls.get(K.ouvir) === '1') ouvirLigar();
}
function demo() {
  const H = hoje(), m = H.slice(0, 7), mm = (n) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 7); }, venc = (mes, dia) => `${mes}-${String(dia).padStart(2, '0')}`;
  const ad = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  S.cfg = { pix: { chave: 'hrsmart@exemplo.com', tipo: 'email', nome: 'Giliard Hangel', cidade: 'Pilao Arcado' }, diasAviso: 5, prospects: [{ nome: 'Mercadinho Doce Lar', seg: 'mercadinho', etapa: 'demo', whatsapp: '5574999990001' }, { nome: 'Maya Cell', seg: 'celulares', etapa: 'contato' }, { nome: 'Churrascaria Gomes', seg: 'bar', etapa: 'negocia' }] };
  S.clientes = [
    { id: 'bitt', empresa: 'Barbearia Modelo', nome: 'Paulo', whatsapp: '5574999123456', status: 'ativo', plano: { valor: 80, dia: 10 } },
    { id: 'belo', empresa: 'Moda Alinhada', nome: 'Tiago', whatsapp: '5574999234567', status: 'ativo', plano: { valor: 120, dia: 15 } },
    { id: 'lider', empresa: 'Loja Primavera', nome: 'Marta', whatsapp: '5574999345678', status: 'ativo', plano: { valor: 100, dia: 20 } },
    { id: 'conect', empresa: 'Assistência Exemplo', nome: 'Carlos', whatsapp: '5574999456789', status: 'ativo', plano: { valor: 90, dia: 5 } },
  ];
  S.cobs = [
    { id: 'c1', cliente: 'conect', mes: m, venc: ad(-6), valor: 90, status: 'aberta' },
    { id: 'c2', cliente: 'bitt', mes: m, venc: ad(2), valor: 80, status: 'aberta', enviadoEm: new Date().toISOString() },
    { id: 'c3', cliente: 'belo', mes: m, venc: ad(-1), valor: 120, valorPago: 0, status: 'aberta' },
    { id: 'c4', cliente: 'lider', mes: m, venc: ad(9), valor: 100, status: 'aberta' },
    { id: 'c5', cliente: 'lider', mes: mm(-1), venc: venc(mm(-1), 20), valor: 100, pagoEm: ad(-25), valorPago: 100 },
  ].map(c => ({ ...c, venc: c.venc }));
  S.peds = [{ id: 'p1', bid: 'barbearia-modelo', loja: 'Barbearia Modelo', texto: 'Quero esconder o fiado, aqui ninguém compra fiado.', status: 'novo', em: new Date().toISOString() }];
  ['clientes', 'cobs', 'peds'].forEach(k => S.prontos.add(k));
  DB.user = { email: 'hangel@hrsmart.demo' };
}
async function boot() {
  try { await DB.init(); } catch { return telaLogin('Não consegui iniciar o banco de dados. Confira a internet.'); }
  if (DEMO()) return iniciar();
  DB.onAuth(async u => {
    if (!u) return telaLogin();
    const cfg = await DB.get('/hrsm', 'config').catch(() => null);
    if (!cfg || !(cfg.admins || []).includes(u.email)) return telaLogin(`O Gmail ${u.email} não tem acesso à HR Smart.`);
    S.cfg = cfg; iniciar();
  });
}
document.fonts?.ready.then(moverMarcador);
if ('serviceWorker' in navigator && !NATIVO) navigator.serviceWorker.register('sw.js').catch(() => { });
boot();
