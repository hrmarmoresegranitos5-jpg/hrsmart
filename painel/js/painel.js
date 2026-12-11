// HR Smart · Painel de clientes e cobranças
import { DB } from '../../barbearia/js/db.js?v=32';
import { $, esc, brl, pad, ymd, parseYmd, addDays, hoje, MES, MES_LONGO, dataCurta, diasEntre, telLimpo, telBonito, waLink, novoId, toast, LS } from '../../barbearia/js/core.js?v=32';
import { pixCopiaCola } from './pix.js?v=1';
import { qrSvg } from './qr.js?v=1';

const I = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.4 3.4 0 0 1 0 6.8M18 14.7c1.9.8 3.1 2.5 3.5 5.3"/></svg>',
  cash: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.2a8.5 8.5 0 1 1 15.6-4.7z"/><path d="M9 8.5c.3 2.6 2.9 5.3 5.6 5.7l1.2-1.3 2 .9c-.2 1.2-1.3 2-2.5 1.8-3.6-.5-6.9-3.8-7.3-7.4-.1-1.2.7-2.3 1.9-2.4l.8 2z"/></svg>',
  pix: '<svg viewBox="0 0 24 24"><path d="M12 2.8l3.6 3.6a2.6 2.6 0 0 1 1.8-.7h.6L21.3 9a4.2 4.2 0 0 1 0 6l-3.3 3.3h-.6a2.6 2.6 0 0 1-1.8-.7L12 21.2l-3.6-3.6a2.6 2.6 0 0 1-1.8.7H6L2.7 15a4.2 4.2 0 0 1 0-6L6 5.7h.6a2.6 2.6 0 0 1 1.8.7z"/><path d="M8.6 9.6l2.3 2.3a1.5 1.5 0 0 0 2.2 0l2.3-2.3M8.6 14.4l2.3-2.3"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  cut: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.2 8.2L20 20M8.2 15.8L20 4"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l4-4-4-4M14 12H3"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7"/></svg>',
};
const SISTEMAS = ['Barbearia', 'Ordem de serviço (assistência)', 'Loja / vitrine', 'Financeiro', 'Site', 'Outro'];
const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', transferencia: 'Transferência', cartao: 'Cartão', permuta: 'Só permuta' };
const S = { view: 'inicio', cfg: null, clientes: [], cobs: [], aba: 'abertas', busca: '', mes: hoje().slice(0, 7), prontos: new Set() };
const mesNome = (m, longo) => { const [y, mm] = m.split('-').map(Number); return longo ? `${MES_LONGO[mm - 1]} de ${y}` : `${MES[mm - 1]}/${String(y).slice(2)}`; };
const mesAdd = (m, n) => { const [y, mm] = m.split('-').map(Number), d = new Date(y, mm - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const iniciais = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const CORES = ['#6c7bff', '#3dd68c', '#f2b24c', '#e86a8f', '#4cc3e8', '#b07cff', '#f07a4a'];
const corDe = s => CORES[[...String(s)].reduce((t, c) => t + c.charCodeAt(0), 0) % CORES.length];
const largo = () => innerWidth >= 900;

// ======================================================= DADOS
function status(c) { // de uma cobrança
  if (c.status === 'cancelada') return { k: 'cancelada', t: 'Cancelada' };
  const falta = (c.valor > 0 && !c.pagoEm) , faltaP = (c.permuta && !c.permutaFeita);
  if (!falta && !faltaP) return { k: 'paga', t: 'Paga' };
  const d = diasEntre(hoje(), c.venc);
  if (d < 0) return { k: 'atrasada', t: `Atrasada ${-d} dia${d === -1 ? '' : 's'}`, d };
  if (d === 0) return { k: 'hoje', t: 'Vence hoje', d };
  if (d <= (S.cfg?.diasAviso ?? 5)) return { k: 'vence', t: `Vence em ${d} dia${d === 1 ? '' : 's'}`, d };
  return { k: 'aberta', t: `Vence ${dataCurta(c.venc)}`, d };
}
const avisou = c => { const cli = cliDe(c); return !!(cli?.bid && (S.lics || []).find(l => l.id === cli.bid && l.mes === c.mes && l.informado)); };
const aberta = c => ['atrasada', 'hoje', 'vence', 'aberta'].includes(status(c).k);
const cliDe = c => S.clientes.find(x => x.id === c.cliente);
const vencDe = (cli, mes) => { const nd = new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate(); return `${mes}-${pad(Math.min(cli.plano?.dia || 10, nd))}`; };
const txidDe = (cli, mes) => (String(cli.empresa || cli.nome).normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 12) + mes.replace('-', '')).slice(0, 25);
function pixDe(c) {
  const p = S.cfg?.pix; if (!p?.chave || !(c.valor > 0)) return '';
  const cli = cliDe(c);
  return pixCopiaCola({ chave: p.chave, tipo: p.tipo, nome: p.nome, cidade: p.cidade, valor: c.valor - (c.valorPago || 0) > 0 ? c.valor - (c.valorPago || 0) : c.valor, txid: c.txid || txidDe(cli || {}, c.mes), descricao: `HR Smart ${mesNome(c.mes)}` });
}
// Gera a mensalidade do mês pra cada cliente ativo (e as que faltarem desde o início)
async function gerarCobrancas() {
  const atual = hoje().slice(0, 7), ops = [];
  for (const cli of S.clientes.filter(x => x.status === 'ativo' && x.plano)) {
    let m = cli.inicio || atual; const lim = mesAdd(atual, diasEntre(hoje(), vencDe(cli, mesAdd(atual, 1))) <= (S.cfg?.diasAviso ?? 5) ? 1 : 0);
    for (let n = 0; m <= lim && n < 36; m = mesAdd(m, 1), n++) {
      const id = `${cli.id}_${m}`; if (S.cobs.some(c => c.id === id)) continue;
      ops.push({ op: 'set', col: '/hrsm_cobrancas', id, data: { cliente: cli.id, mes: m, venc: vencDe(cli, m), valor: +cli.plano.valor || 0, permuta: cli.plano.permuta || '', permutaValor: +cli.plano.permutaValor || 0, status: 'aberta', txid: txidDe(cli, m), lembreteApp: true, criadaEm: new Date().toISOString() } });
    }
  }
  if (ops.length) await DB.batch(ops);
}
// Lembrete dentro do sistema do cliente (ex.: barbearia): o administrador de lá vê a mensalidade e o Pix
async function sincLicenca(cli) {
  if (!cli?.bid) return;
  const abertas = S.cobs.filter(c => c.cliente === cli.id && aberta(c)).sort((a, b) => a.venc.localeCompare(b.venc)), c = abertas[0];
  const d = c ? { empresa: 'HR Smart', cliente: cli.id, mes: c.mes, venc: c.venc, valor: Math.max(0, c.valor - (c.valorPago || 0)), permuta: c.permuta && !c.permutaFeita ? c.permuta : '', pix: pixDe(c), status: status(c).k, lembrete: c.lembreteApp !== false, abertas: abertas.length, contato: S.cfg?.whatsapp || '', atualizado: new Date().toISOString() }
    : { empresa: 'HR Smart', cliente: cli.id, status: 'em_dia', lembrete: false, abertas: 0, atualizado: new Date().toISOString() };
  try { await DB.set('/licencas', cli.bid, d, false); } catch (e) { console.warn('licença', e); }
}

// ======================================================= BOOT
async function boot() {
  try { await DB.init(); } catch (e) { return telaMsg('Não foi possível iniciar o banco de dados.'); }
  if (DB.modo === 'demo') { DB.user = { uid: 'hangel', email: 'hangel@hrsmart.demo', nome: 'Hangel' }; await demo(); return iniciar(); }
  DB.onAuth(async u => {
    if (!u) return telaLogin();
    let cfg = await DB.get('/hrsm', 'config').catch(() => null);
    if (!cfg) { // primeiro acesso: quem entra primeiro vira o dono do painel
      try { await DB.set('/hrsm', 'config', { admins: [u.email], pix: { chave: '', tipo: 'email', nome: (u.nome || '').slice(0, 25), cidade: 'Pilao Arcado' }, diasAviso: 5, whatsapp: '', criadoEm: new Date().toISOString() }, false); cfg = await DB.get('/hrsm', 'config'); }
      catch (e) { return telaMsg('Este Gmail não tem acesso ao painel da HR Smart.'); }
    }
    if (!(cfg.admins || []).includes(u.email)) return telaMsg(`O Gmail ${u.email} não tem acesso ao painel da HR Smart.`, true);
    iniciar();
  });
}
function telaMsg(m, sair) { $('#boot').hidden = true; const l = $('#login'); l.hidden = false; l.innerHTML = `<div class="login-card"><div class="marca big">HR<span>Smart</span></div><p>${esc(m)}</p>${sair ? '<button class="btn" data-act="sair">Usar outro Gmail</button>' : ''}</div>`; }
function telaLogin() {
  $('#boot').hidden = true; $('#app').hidden = true; const l = $('#login'); l.hidden = false;
  l.innerHTML = `<div class="login-card"><div class="marca big">HR<span>Smart</span></div><h1>Clientes e cobranças</h1><p class="mut">Quem são seus clientes, quanto entra por mês, quem está devendo e a cobrança por Pix pronta pra mandar.</p>
    <button class="btn pri full" data-act="entrar">Entrar com Google</button><a class="btn full ghost" href="?demo">Ver com dados de exemplo</a></div>`;
}
function iniciar() {
  $('#boot').hidden = true; $('#login').hidden = true; $('#app').hidden = false;
  const L = (col, k) => DB.listen(col, arr => { S[k] = arr; S.prontos.add(k); if (S.prontos.size >= 3) { if (!S._gerou) { S._gerou = 1; gerarCobrancas(); } render(); } });
  DB.listen('/hrsm', arr => { S.cfg = arr.find(x => x.id === 'config') || {}; S.prontos.add('cfg'); render(); });
  L('/hrsm_clientes', 'clientes'); L('/hrsm_cobrancas', 'cobs');
  DB.listen('/licencas', arr => { S.lics = arr; render(); });
  addEventListener('resize', () => render());
  setInterval(() => !sheetAberto() && render(), 60000);
}

// ======================================================= TELAS
function render() {
  if (S.prontos.size < 3 || !S.cfg) return;
  const nav = [['inicio', I.home, 'Início'], ['clientes', I.users, 'Clientes'], ['cobrancas', I.cash, 'Cobranças'], ['ajustes', I.gear, 'Ajustes']];
  const atras = S.cobs.filter(c => status(c).k === 'atrasada').length;
  const it = ([k, ic, t]) => `<button class="${S.view === k ? 'on' : ''}" data-act="ir" data-v="${k}">${ic}<span>${t}</span>${k === 'cobrancas' && atras ? `<i class="bdg">${atras}</i>` : ''}</button>`;
  $('#lado').innerHTML = `<div class="marca">HR<span>Smart</span></div><small class="mut lado-sub">Clientes e cobranças</small><div class="lado-nav">${nav.map(it).join('')}</div><div class="lado-user"><b>${esc(DB.user?.nome || '')}</b><small>${esc(DB.user?.email || '')}${DB.modo === 'demo' ? ' · exemplo' : ''}</small></div>`;
  $('#nav').innerHTML = nav.map(it).join('');
  $('#view').innerHTML = ({ inicio: vInicio, clientes: vClientes, cobrancas: vCobrancas, ajustes: vAjustes })[S.view]();
}
const topo = (t, s = '', dir = '') => `<header class="topo"><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div><div class="topo-d">${dir}</div></header>`;
function chip(c) { const s = status(c); return `<i class="chip ${s.k}">${s.t}</i>`; }
function valorTxt(c) { return `${c.valor > 0 ? brl(c.valor) : ''}${c.valor > 0 && c.permuta ? ' + ' : ''}${c.permuta ? esc(c.permuta) : ''}` || 'R$ 0,00'; }

function vInicio() {
  const atual = hoje().slice(0, 7), ativos = S.clientes.filter(c => c.status === 'ativo');
  const mrr = ativos.reduce((t, c) => t + (+c.plano?.valor || 0), 0), perm = ativos.reduce((t, c) => t + (+c.plano?.permutaValor || 0), 0);
  const doMes = S.cobs.filter(c => c.mes === atual && c.status !== 'cancelada');
  const receb = S.cobs.filter(c => c.pagoEm?.startsWith(atual)).reduce((t, c) => t + (c.valorPago ?? c.valor), 0);
  const abertas = S.cobs.filter(aberta), atras = abertas.filter(c => status(c).k === 'atrasada');
  const aReceber = abertas.reduce((t, c) => t + Math.max(0, c.valor - (c.valorPago || 0)), 0), devendo = atras.reduce((t, c) => t + Math.max(0, c.valor - (c.valorPago || 0)), 0);
  const meses = Array.from({ length: 6 }, (_, i) => mesAdd(atual, i - 5)), porMes = meses.map(m => ({ m, v: S.cobs.filter(c => c.pagoEm?.startsWith(m)).reduce((t, c) => t + (c.valorPago ?? c.valor), 0), p: S.cobs.filter(c => c.mes === m && c.status !== 'cancelada').reduce((t, c) => t + c.valor, 0) }));
  const mx = Math.max(1, ...porMes.map(x => Math.max(x.v, x.p)));
  const atencao = abertas.filter(c => ['atrasada', 'hoje', 'vence'].includes(status(c).k)).sort((a, b) => a.venc.localeCompare(b.venc));
  const devedores = [...new Set(atras.map(c => c.cliente))].length;
  const hora = new Date().getHours(), oi = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  return `${topo(`${oi}, ${esc((DB.user?.nome || '').split(' ')[0])}`, `${mesNome(atual, 1)} · HR Smart`, `<button class="btn pri" data-act="novoCli">${I.plus}<span class="hm">Novo cliente</span></button>`)}
  <div class="kpis">
    <div class="kpi hero"><small>Entra por mês</small><b>${brl(mrr)}</b><span>${perm ? `+ ${brl(perm)} em permuta · ` : ''}${ativos.length} cliente${ativos.length === 1 ? '' : 's'} ativo${ativos.length === 1 ? '' : 's'}</span></div>
    <div class="kpi"><small>Recebido em ${MES[+atual.slice(5) - 1]}</small><b class="ok">${brl(receb)}</b><span>${doMes.filter(c => status(c).k === 'paga').length} de ${doMes.length} mensalidades</span></div>
    <div class="kpi"><small>A receber</small><b>${brl(aReceber)}</b><span>${abertas.length} cobrança${abertas.length === 1 ? '' : 's'} em aberto</span></div>
    <div class="kpi ${devendo ? 'alerta' : ''}"><small>Devendo (atrasado)</small><b class="${devendo ? 'neg' : 'ok'}">${brl(devendo)}</b><span>${devedores ? `${devedores} cliente${devedores > 1 ? 's' : ''} em atraso` : 'Ninguém atrasado'}</span></div>
  </div>
  <div class="cols">
    <section class="card"><h3>${I.bell} Precisa de atenção</h3>
      ${atencao.length ? atencao.map(linhaCob).join('') : `<div class="vazio">${I.check}<b>Tudo em dia</b><span>Nenhuma mensalidade atrasada ou vencendo nos próximos ${S.cfg.diasAviso ?? 5} dias.</span></div>`}
    </section>
    <section class="card"><h3>${I.cash} Recebido nos últimos 6 meses</h3>
      <div class="barras">${porMes.map(x => `<div class="bar ${x.m === atual ? 'atual' : ''}" title="${mesNome(x.m, 1)}: recebido ${brl(x.v)} de ${brl(x.p)}"><span class="bv">${x.v ? brlK(x.v) : ''}</span><span class="bc"><i class="p" style="height:${x.p / mx * 100}%"></i><i class="v" style="height:${x.v / mx * 100}%"></i></span><span class="bm">${MES[+x.m.slice(5) - 1]}</span></div>`).join('')}</div>
      <div class="leg"><span><i class="lv"></i>Recebido</span><span><i class="lp"></i>Cobrado</span></div>
    </section>
  </div>
  <section class="card"><h3>${I.users} Clientes</h3><div class="cli-mini">${ativos.map(cli => { const ab = S.cobs.filter(c => c.cliente === cli.id && aberta(c)), pior = ab.sort((a, b) => a.venc.localeCompare(b.venc))[0]; return `<button class="cm" data-act="abrirCli" data-id="${cli.id}"><i class="av" style="--c:${corDe(cli.empresa)}">${esc(iniciais(cli.empresa))}</i><span><b>${esc(cli.empresa)}</b><small>${esc(cli.sistema || '')}</small></span>${pior ? chip(pior) : '<i class="chip paga">Em dia</i>'}</button>`; }).join('') || '<p class="mut">Nenhum cliente ainda.</p>'}</div></section>`;
}
const brlK = v => v >= 1000 ? 'R$ ' + (v / 1000).toFixed(1).replace('.', ',') + 'k' : 'R$ ' + Math.round(v);
function linhaCob(c) {
  const cli = cliDe(c) || {}, s = status(c);
  return `<div class="lc ${s.k}"><button class="lc-i" data-act="abrirCob" data-id="${c.id}"><i class="av" style="--c:${corDe(cli.empresa)}">${esc(iniciais(cli.empresa))}</i><span><b>${esc(cli.empresa || '—')}</b><small>${mesNome(c.mes)} · ${valorTxt(c)}${avisou(c) ? ' · <b class="ok">avisou que pagou</b>' : ''}</small></span>${chip(c)}</button>
    <div class="lc-b">${c.valor > 0 && !c.pagoEm ? `<button class="btn sm" data-act="cobrar" data-id="${c.id}">${I.wa}Cobrar</button>` : ''}<button class="btn sm ok" data-act="receber" data-id="${c.id}">${I.check}Recebi</button></div></div>`;
}

function vClientes() {
  const b = S.busca.toLowerCase(), l = S.clientes.filter(c => !b || (c.empresa + ' ' + c.nome + ' ' + c.sistema + ' ' + c.cidade).toLowerCase().includes(b)).sort((x, y) => (x.status !== 'ativo') - (y.status !== 'ativo') || x.empresa.localeCompare(y.empresa));
  return `${topo('Clientes', `${S.clientes.filter(c => c.status === 'ativo').length} ativos · ${S.clientes.length} no total`, `<button class="btn pri" data-act="novoCli">${I.plus}<span class="hm">Novo cliente</span></button>`)}
  <input class="busca" data-in="busca" value="${esc(S.busca)}" placeholder="Buscar empresa, dono, sistema…">
  <div class="grade">${l.map(cli => {
    const cs = S.cobs.filter(c => c.cliente === cli.id), ab = cs.filter(aberta).sort((a, b) => a.venc.localeCompare(b.venc)), pago = cs.reduce((t, c) => t + (c.pagoEm ? (c.valorPago ?? c.valor) : 0), 0), dev = ab.filter(c => status(c).k === 'atrasada').reduce((t, c) => t + c.valor - (c.valorPago || 0), 0);
    return `<button class="ccard ${cli.status}" data-act="abrirCli" data-id="${cli.id}">
      <div class="cc-t"><i class="av lg" style="--c:${corDe(cli.empresa)}">${esc(iniciais(cli.empresa))}</i><span><b>${esc(cli.empresa)}</b><small>${esc(cli.nome || '')}${cli.cidade ? ' · ' + esc(cli.cidade) : ''}</small></span>${cli.status !== 'ativo' ? `<i class="chip cancelada">${cli.status === 'pausado' ? 'Pausado' : 'Cancelado'}</i>` : ab[0] ? chip(ab[0]) : '<i class="chip paga">Em dia</i>'}</div>
      <div class="cc-p"><span><small>Sistema</small><b>${esc(cli.sistema || '—')}</b></span><span><small>Mensalidade</small><b>${cli.plano ? valorTxt({ valor: +cli.plano.valor || 0, permuta: cli.plano.permuta }) : '—'}</b></span><span><small>${dev ? 'Devendo' : 'Já pagou'}</small><b class="${dev ? 'neg' : 'ok'}">${brl(dev || pago)}</b></span></div>
      <div class="cc-f"><small>Cliente desde ${cli.inicio ? mesNome(cli.inicio) : '—'} · vence todo dia ${cli.plano?.dia || '—'}</small>${cli.bid ? `<small class="lig">${I.bell}Lembrete no app</small>` : ''}</div></button>`;
  }).join('') || `<div class="vazio">${I.users}<b>Nenhum cliente</b><span>Cadastre o primeiro em "Novo cliente".</span></div>`}</div>`;
}

function vCobrancas() {
  const abas = [['abertas', 'A receber'], ['atrasadas', 'Atrasadas'], ['pagas', 'Pagas'], ['todas', 'Todas']];
  let l = S.cobs.filter(c => c.status !== 'cancelada');
  if (S.aba === 'abertas') l = l.filter(aberta); else if (S.aba === 'atrasadas') l = l.filter(c => status(c).k === 'atrasada'); else if (S.aba === 'pagas') l = l.filter(c => status(c).k === 'paga' && c.mes.startsWith(S.mes.slice(0, 4)));
  l.sort((a, b) => S.aba === 'pagas' ? (b.pagoEm || '').localeCompare(a.pagoEm || '') : a.venc.localeCompare(b.venc));
  const tot = l.reduce((t, c) => t + (S.aba === 'pagas' ? (c.valorPago ?? c.valor) : Math.max(0, c.valor - (c.valorPago || 0))), 0);
  return `${topo('Cobranças', `${l.length} ${S.aba === 'pagas' ? 'pagas' : 'cobranças'} · ${brl(tot)}`)}
  <div class="seg">${abas.map(([k, t]) => `<button class="${S.aba === k ? 'on' : ''}" data-act="aba" data-a="${k}">${t}${k === 'atrasadas' ? ` <i class="n">${S.cobs.filter(c => status(c).k === 'atrasada').length}</i>` : ''}</button>`).join('')}</div>
  <div class="card lista">${l.map(c => { const cli = cliDe(c) || {}; return `<div class="lc ${status(c).k}"><button class="lc-i" data-act="abrirCob" data-id="${c.id}"><i class="av" style="--c:${corDe(cli.empresa)}">${esc(iniciais(cli.empresa))}</i><span><b>${esc(cli.empresa || '—')}</b><small>Mensalidade ${mesNome(c.mes)} · vence ${dataCurta(c.venc)}${c.pagoEm ? ` · pago ${dataCurta(c.pagoEm)} (${FORMAS[c.forma] || ''})` : ''}</small></span><em class="lc-v">${valorTxt(c)}</em>${chip(c)}</button>
    ${aberta(c) ? `<div class="lc-b">${c.valor > 0 && !c.pagoEm ? `<button class="btn sm" data-act="cobrar" data-id="${c.id}">${I.wa}Cobrar</button>` : ''}<button class="btn sm ok" data-act="receber" data-id="${c.id}">${I.check}Recebi</button></div>` : ''}</div>`; }).join('') || `<div class="vazio">${I.check}<b>${S.aba === 'atrasadas' ? 'Ninguém atrasado' : 'Nada por aqui'}</b></div>`}</div>`;
}

function vAjustes() {
  const p = S.cfg.pix || {};
  return `${topo('Ajustes', 'Seus dados de cobrança')}
  <section class="card form"><h3>${I.pix} Sua chave Pix</h3><p class="mut">Vai em toda cobrança: o cliente paga pelo QR Code ou pelo "copia e cola", já com o valor certo.</p>
    <div class="row2"><label><span>Tipo da chave</span><select id="pxTipo">${[['cpf', 'CPF'], ['cnpj', 'CNPJ'], ['celular', 'Celular'], ['email', 'E-mail'], ['aleatoria', 'Chave aleatória']].map(([k, t]) => `<option value="${k}" ${p.tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label><span>Chave Pix</span><input id="pxChave" value="${esc(p.chave || '')}" placeholder="Sua chave"></label></div>
    <div class="row2"><label><span>Nome que aparece no Pix</span><input id="pxNome" value="${esc(p.nome || '')}" maxlength="25" placeholder="Nome do titular da conta"></label>
    <label><span>Cidade</span><input id="pxCid" value="${esc(p.cidade || '')}" maxlength="15" placeholder="Pilão Arcado"></label></div>
    <div class="row2"><label><span>Seu WhatsApp (aparece pro cliente)</span><input id="cfZap" value="${esc(telBonito(S.cfg.whatsapp || ''))}" inputmode="tel" placeholder="(74) 9 9999-9999"></label>
    <label><span>Avisar quantos dias antes de vencer</span><input id="cfDias" type="number" min="1" max="15" value="${S.cfg.diasAviso ?? 5}"></label></div>
    <button class="btn pri" data-act="salvarCfg">${I.check}Salvar</button>
    ${p.chave ? `<div class="pix-teste"><div class="qr">${qrSvg(pixCopiaCola({ ...p, valor: 1, txid: 'TESTE', descricao: 'Teste HR Smart' }))}</div><p class="mut">Teste: abra o app do banco e leia este QR de <b>R$ 1,00</b> (não precisa pagar). Confira se aparece o seu nome.</p></div>` : ''}
  </section>
  <section class="card"><h3>${I.bell} Lembrete dentro do sistema do cliente</h3><p class="mut">Nos clientes ligados a um sistema da HR Smart (ex.: a barbearia), quando a mensalidade estiver perto de vencer ou atrasada, o administrador de lá vê um aviso dentro do próprio sistema, com o QR Code do Pix e o botão "Já paguei". O atendente não vê.</p></section>
  <section class="card"><button class="btn ghost" data-act="sair">${I.out}Sair</button><p class="mut ver">HR Smart · Painel v1.0</p></section>`;
}

// ======================================================= FICHAS
function sheet(html, cls = '') { const s = $('#sheet'); s.hidden = false; s.className = cls; s.innerHTML = `<div class="sh-bg" data-act="fechar"></div><div class="sh">${html}</div>`; requestAnimationFrame(() => s.classList.add('on')); }
const sheetAberto = () => !$('#sheet').hidden;
function fechar() { const s = $('#sheet'); s.classList.remove('on'); setTimeout(() => { s.hidden = true; s.innerHTML = ''; }, 180); }
const shTop = (t, s = '') => `<div class="sh-top"><div><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}</div><button class="ib" data-act="fechar">${I.x}</button></div>`;

function abrirCli(id) {
  const cli = S.clientes.find(x => x.id === id); if (!cli) return;
  const cs = S.cobs.filter(c => c.cliente === id && c.status !== 'cancelada').sort((a, b) => b.mes.localeCompare(a.mes));
  const pago = cs.reduce((t, c) => t + (c.pagoEm ? (c.valorPago ?? c.valor) : 0), 0), dev = cs.filter(c => status(c).k === 'atrasada').reduce((t, c) => t + c.valor - (c.valorPago || 0), 0);
  const perm = cs.filter(c => c.permuta), permF = perm.filter(c => c.permutaFeita).length;
  sheet(`${shTop(esc(cli.empresa), `${esc(cli.sistema || '')} · ${esc(cli.nome || '')}`)}
    <div class="fc-top"><i class="av xl" style="--c:${corDe(cli.empresa)}">${esc(iniciais(cli.empresa))}</i><div class="fc-k"><span><small>Mensalidade</small><b>${cli.plano ? valorTxt({ valor: +cli.plano.valor || 0, permuta: cli.plano.permuta }) : '—'}</b></span><span><small>Já pagou</small><b class="ok">${brl(pago)}</b></span><span><small>Devendo</small><b class="${dev ? 'neg' : ''}">${brl(dev)}</b></span>${perm.length ? `<span><small>Permuta</small><b>${permF} de ${perm.length} meses</b></span>` : ''}</div></div>
    <div class="fc-info">
      ${cli.whatsapp ? `<a class="fi" href="${waLink(cli.whatsapp, `Oi, ${(cli.nome || '').split(' ')[0]}! Aqui é o Hangel, da HR Smart.`)}" target="_blank">${I.wa}<span><small>WhatsApp</small><b>${esc(telBonito(cli.whatsapp))}</b></span></a>` : ''}
      <div class="fi">${I.cash}<span><small>Vencimento</small><b>Todo dia ${cli.plano?.dia || '—'}</b></span></div>
      <div class="fi">${I.home}<span><small>Cliente desde</small><b>${cli.inicio ? mesNome(cli.inicio, 1) : '—'}</b></span></div>
      ${cli.implantacao ? `<div class="fi">${I.check}<span><small>Implantação</small><b>${cli.implantacao}</b></span></div>` : ''}
      ${cli.bid ? `<div class="fi">${I.bell}<span><small>Lembrete no app</small><b>Ligado (${esc(cli.bid)})</b></span></div>` : ''}
    </div>
    ${cli.obs ? `<p class="obs">${esc(cli.obs)}</p>` : ''}
    <h4>Mensalidades</h4><div class="lista">${cs.map(c => `<button class="lc-i" data-act="abrirCob" data-id="${c.id}"><span><b>${mesNome(c.mes, 1)}</b><small>vence ${dataCurta(c.venc)}${c.pagoEm ? ` · pago ${dataCurta(c.pagoEm)} · ${FORMAS[c.forma] || ''}` : ''}${c.permuta ? ` · permuta ${c.permutaFeita ? 'feita' : 'pendente'}` : ''}</small></span><em class="lc-v">${valorTxt(c)}</em>${chip(c)}</button>`).join('') || '<p class="mut">Nenhuma ainda.</p>'}</div>
    <div class="sh-foot"><button class="btn" data-act="editCli" data-id="${id}">${I.edit}Editar</button>${cs.find(aberta) ? `<button class="btn pri" data-act="abrirCob" data-id="${cs.filter(aberta).sort((a, b) => a.venc.localeCompare(b.venc))[0].id}">${I.pix}Cobrar</button>` : ''}</div>`, 'larga');
}

function formCli(cli) {
  const p = cli?.plano || {};
  sheet(`${shTop(cli ? 'Editar cliente' : 'Novo cliente', 'Os dados da empresa e quanto ela paga por mês')}
    <div class="form">
      <div class="row2"><label><span>Empresa</span><input id="fEmp" value="${esc(cli?.empresa || '')}" placeholder="Ex.: Bittencourtt Barbershop"></label><label><span>Responsável</span><input id="fNome" value="${esc(cli?.nome || '')}" placeholder="Ex.: Hugo Bittencourtt"></label></div>
      <div class="row2"><label><span>WhatsApp</span><input id="fZap" inputmode="tel" value="${esc(telBonito(cli?.whatsapp || ''))}" placeholder="(74) 9 9999-9999"></label><label><span>Cidade</span><input id="fCid" value="${esc(cli?.cidade || 'Pilão Arcado')}"></label></div>
      <div class="row2"><label><span>Sistema</span><select id="fSis">${SISTEMAS.map(s => `<option ${cli?.sistema === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label><span>Situação</span><select id="fSt">${[['ativo', 'Ativo'], ['pausado', 'Pausado'], ['cancelado', 'Cancelado']].map(([k, t]) => `<option value="${k}" ${(cli?.status || 'ativo') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <h4>Mensalidade</h4>
      <div class="row3"><label><span>Valor em dinheiro (R$)</span><input id="fVal" type="number" step="0.01" min="0" value="${p.valor ?? ''}" placeholder="99"></label><label><span>Vence todo dia</span><input id="fDia" type="number" min="1" max="31" value="${p.dia || 10}"></label><label><span>Cliente desde</span><input id="fIni" type="month" value="${cli?.inicio || hoje().slice(0, 7)}"></label></div>
      <div class="row2"><label><span>Permuta (se tiver)</span><input id="fPerm" value="${esc(p.permuta || '')}" placeholder="Ex.: 2 cortes"></label><label><span>A permuta vale (R$)</span><input id="fPermV" type="number" step="0.01" min="0" value="${p.permutaValor ?? ''}" placeholder="80"></label></div>
      <div class="row2"><label><span>Implantação</span><input id="fImp" value="${esc(cli?.implantacao || '')}" placeholder="Ex.: Grátis (promoção)"></label><label><span>Código no sistema (lembrete no app)</span><input id="fBid" value="${esc(cli?.bid || '')}" placeholder="Ex.: bittencourtt"></label></div>
      <label><span>Observações</span><textarea id="fObs" rows="2" placeholder="Combinados, preço garantido até…">${esc(cli?.obs || '')}</textarea></label>
    </div>
    <div class="sh-foot">${cli ? `<button class="btn ghost" data-act="abrirCli" data-id="${cli.id}">Voltar</button>` : ''}<button class="btn pri" data-act="salvarCli" data-id="${cli?.id || ''}">${I.check}Salvar cliente</button></div>`, 'larga');
}

function abrirCob(id) {
  const c = S.cobs.find(x => x.id === id); if (!c) return; const cli = cliDe(c) || {}, s = status(c), px = pixDe(c), falta = Math.max(0, c.valor - (c.valorPago || 0));
  sheet(`${shTop(`Mensalidade de ${mesNome(c.mes, 1)}`, esc(cli.empresa))}
    <div class="fatura">
      <div class="ft-top"><div class="marca">HR<span>Smart</span></div><div class="ft-st">${chip(c)}</div></div>
      <div class="ft-l"><span>Cliente</span><b>${esc(cli.empresa)}</b></div>
      <div class="ft-l"><span>Referente a</span><b>Sistema ${esc((cli.sistema || '').toLowerCase())} · ${mesNome(c.mes, 1)}</b></div>
      <div class="ft-l"><span>Vencimento</span><b>${parseYmd(c.venc).toLocaleDateString('pt-BR')}</b></div>
      ${c.permuta ? `<div class="ft-l"><span>Permuta</span><b>${esc(c.permuta)} ${c.permutaFeita ? '<i class="chip paga">feita</i>' : '<i class="chip aberta">pendente</i>'}</b></div>` : ''}
      <div class="ft-v"><span>${c.pagoEm ? 'Pago' : 'Valor a pagar'}</span><b>${brl(c.pagoEm ? (c.valorPago ?? c.valor) : falta)}</b></div>
      ${!c.pagoEm && c.valor > 0 ? (px ? `<div class="ft-pix"><div class="qr">${qrSvg(px)}</div><div><b>Pague com Pix</b><p>Abra o app do banco, escolha Pix → Ler QR Code, ou use o "copia e cola":</p><code>${esc(px)}</code><button class="btn sm" data-act="copiarPix" data-id="${c.id}">${I.copy}Copiar Pix copia e cola</button></div></div>` : `<p class="aviso">Cadastre sua chave Pix em Ajustes pra cobrança sair com QR Code.</p>`) : ''}
      ${c.pagoEm ? `<p class="mut">Recebido em ${dataCurta(c.pagoEm)} · ${FORMAS[c.forma] || ''}</p>` : ''}
    </div>
    ${cli.bid ? `<label class="tg-l"><input type="checkbox" data-in="lembrete" data-id="${c.id}" ${c.lembreteApp !== false ? 'checked' : ''}><span><b>Lembrete dentro do sistema dele</b><small>O administrador vê a mensalidade e o Pix no próprio sistema${avisou(c) ? ' · <b class="ok">ele avisou pelo sistema que já pagou: confira no banco</b>' : ''}</small></span></label>` : ''}
    <div class="sh-foot col">
      ${aberta(c) ? `${c.valor > 0 && !c.pagoEm ? `<button class="btn wa" data-act="cobrar" data-id="${c.id}">${I.wa}Mandar cobrança no WhatsApp</button>` : ''}
      <div class="dois">${c.permuta && !c.permutaFeita ? `<button class="btn" data-act="permutaOk" data-id="${c.id}">${I.cut}Permuta feita</button>` : ''}${c.valor > 0 && !c.pagoEm ? `<button class="btn ok" data-act="receber" data-id="${c.id}">${I.check}Recebi o dinheiro</button>` : ''}</div>`
      : `${c.pagoEm && cli.whatsapp ? `<button class="btn wa" data-act="recibo" data-id="${c.id}">${I.wa}Mandar recibo no WhatsApp</button>` : ''}${c.pagoEm || c.permutaFeita ? `<button class="btn ghost" data-act="desfazer" data-id="${c.id}">Desfazer pagamento</button>` : ''}`}
      <button class="btn ghost sm" data-act="imprimir">${I.print}Imprimir / salvar PDF</button>
    </div>`, 'larga cob');
}

// ======================================================= AÇÕES
const ACT = {}, IN = {};
ACT.entrar = async () => { try { await DB.login(); } catch (e) { toast('Não foi possível entrar: ' + (e.code || e.message), 'erro'); } };
ACT.sair = () => DB.modo === 'demo' ? (location.href = './') : DB.logout();
ACT.ir = el => { S.view = el.dataset.v; fechar(); render(); scrollTo(0, 0); $('#view').scrollTop = 0; };
ACT.fechar = fechar;
ACT.aba = el => { S.aba = el.dataset.a; render(); };
IN.busca = el => { S.busca = el.value; const p = el.selectionStart; render(); const n = $('.busca'); n.focus(); n.setSelectionRange(p, p); };
ACT.abrirCli = el => abrirCli(el.dataset.id);
ACT.novoCli = () => formCli(null);
ACT.editCli = el => formCli(S.clientes.find(x => x.id === el.dataset.id));
ACT.abrirCob = el => abrirCob(el.dataset.id);
ACT.salvarCli = async el => {
  const emp = $('#fEmp').value.trim(); if (!emp) return toast('Informe o nome da empresa', 'erro');
  const id = el.dataset.id || novoId(), velho = S.clientes.find(x => x.id === id);
  const d = { empresa: emp, nome: $('#fNome').value.trim(), whatsapp: telLimpo($('#fZap').value), cidade: $('#fCid').value.trim(), sistema: $('#fSis').value, status: $('#fSt').value, inicio: $('#fIni').value || hoje().slice(0, 7),
    plano: { valor: +$('#fVal').value || 0, dia: Math.min(31, Math.max(1, +$('#fDia').value || 10)), permuta: $('#fPerm').value.trim(), permutaValor: +$('#fPermV').value || 0 },
    implantacao: $('#fImp').value.trim(), bid: $('#fBid').value.trim().toLowerCase(), obs: $('#fObs').value.trim(), ...(velho ? {} : { criadoEm: new Date().toISOString() }) };
  await DB.set('/hrsm_clientes', id, d, true);
  // ajusta as cobranças em aberto que ainda não foram pagas com o valor novo
  if (velho) { const ops = S.cobs.filter(c => c.cliente === id && aberta(c) && !c.pagoEm && !c.valorPago).map(c => ({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { valor: d.plano.valor, permuta: c.permutaFeita ? c.permuta : d.plano.permuta, permutaValor: d.plano.permutaValor, venc: vencDe(d, c.mes) }, merge: true })); if (ops.length) await DB.batch(ops); }
  await gerarCobrancas(); toast('Cliente salvo', 'ok');
  setTimeout(() => { sincLicenca({ ...d, id }); abrirCli(id); }, 150);
};
function msgCobranca(c) {
  const cli = cliDe(c) || {}, falta = Math.max(0, c.valor - (c.valorPago || 0)), s = status(c), px = pixDe(c), pn = (cli.nome || '').split(' ')[0];
  return `Oi, ${pn || 'tudo bem'}! 👋 Aqui é o Hangel, da *HR Smart*.\n\n${s.k === 'atrasada' ? `A mensalidade do sistema de *${mesNome(c.mes, 1)}* venceu dia ${dataCurta(c.venc)} e ainda está em aberto.` : `Passando pra lembrar da mensalidade do sistema de *${mesNome(c.mes, 1)}*, que vence ${s.k === 'hoje' ? '*hoje*' : `dia *${dataCurta(c.venc)}*`}.`}\n\n💰 *Valor: ${brl(falta)}*${c.permuta && !c.permutaFeita ? `\n✂️ Permuta: ${c.permuta}` : ''}\n\n${px ? `Pra pagar é só copiar o Pix abaixo e colar no app do banco (Pix → Copia e Cola):\n\n${px}` : ''}\n\nQualquer dúvida é só chamar. Obrigado pela parceria! 🤝`;
}
ACT.cobrar = async el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c); if (!cli?.whatsapp) return toast('Cadastre o WhatsApp do cliente', 'erro');
  open(waLink(cli.whatsapp, msgCobranca(c)), '_blank');
  await DB.set('/hrsm_cobrancas', c.id, { enviadoEm: new Date().toISOString(), envios: (c.envios || 0) + 1 }, true);
};
ACT.copiarPix = async el => { const c = S.cobs.find(x => x.id === el.dataset.id); try { await navigator.clipboard.writeText(pixDe(c)); toast('Pix copiado', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
ACT.receber = el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c) || {}, falta = Math.max(0, c.valor - (c.valorPago || 0));
  sheet(`${shTop('Recebi o pagamento', `${esc(cli.empresa)} · ${mesNome(c.mes, 1)}`)}
    <div class="form"><div class="row2"><label><span>Valor recebido (R$)</span><input id="rVal" type="number" step="0.01" value="${falta.toFixed(2)}"></label><label><span>Data</span><input id="rData" type="date" value="${hoje()}"></label></div>
    <label><span>Forma</span></label><div class="pays">${Object.entries(FORMAS).filter(([k]) => k !== 'permuta').map(([k, t], i) => `<button class="${i === 0 ? 'on' : ''}" data-act="forma" data-f="${k}">${t}</button>`).join('')}</div>
    ${c.permuta && !c.permutaFeita ? `<label class="tg-l"><input type="checkbox" id="rPerm"><span><b>A permuta também foi feita</b><small>${esc(c.permuta)}</small></span></label>` : ''}</div>
    <div class="sh-foot"><button class="btn ghost" data-act="abrirCob" data-id="${c.id}">Voltar</button><button class="btn ok" data-act="confReceber" data-id="${c.id}">${I.check}Confirmar</button></div>`);
  S._forma = 'pix';
};
ACT.forma = el => { S._forma = el.dataset.f; el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); };
ACT.confReceber = async el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), v = +$('#rVal').value || 0, total = (c.valorPago || 0) + v, quitou = total >= c.valor - 0.009;
  const d = { valorPago: Math.round(total * 100) / 100, forma: S._forma, ...(quitou ? { pagoEm: $('#rData').value || hoje() } : {}), ...($('#rPerm')?.checked ? { permutaFeita: true, permutaEm: hoje() } : {}), pagamentos: [...(c.pagamentos || []), { v, em: $('#rData').value || hoje(), forma: S._forma }] };
  await DB.set('/hrsm_cobrancas', c.id, d, true);
  toast(quitou ? 'Pagamento registrado' : `Recebido ${brl(v)} · falta ${brl(c.valor - total)}`, 'ok');
  setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150);
};
ACT.permutaOk = async el => { const c = S.cobs.find(x => x.id === el.dataset.id); await DB.set('/hrsm_cobrancas', c.id, { permutaFeita: true, permutaEm: hoje() }, true); toast('Permuta registrada', 'ok'); setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150); };
ACT.desfazer = async el => { const c = S.cobs.find(x => x.id === el.dataset.id); if (!confirm('Desfazer o pagamento desta mensalidade?')) return; await DB.set('/hrsm_cobrancas', c.id, { pagoEm: null, valorPago: 0, forma: null, permutaFeita: false, pagamentos: [] }, true); setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150); };
ACT.recibo = el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c);
  open(waLink(cli.whatsapp, `✅ *Recibo HR Smart*\n\nRecebemos ${brl(c.valorPago ?? c.valor)} de *${cli.empresa}*, referente à mensalidade do sistema de ${mesNome(c.mes, 1)}.\nPago em ${parseYmd(c.pagoEm).toLocaleDateString('pt-BR')} · ${FORMAS[c.forma] || ''}${c.permuta ? `\nPermuta: ${c.permuta}${c.permutaFeita ? ' ✔️' : ''}` : ''}\n\nObrigado pela parceria! 🤝`), '_blank');
};
IN.lembrete = async el => { const c = S.cobs.find(x => x.id === el.dataset.id); await DB.set('/hrsm_cobrancas', c.id, { lembreteApp: el.checked }, true); c.lembreteApp = el.checked; sincLicenca(cliDe(c)); toast(el.checked ? 'Lembrete ligado no sistema dele' : 'Lembrete desligado', 'ok'); };
ACT.imprimir = () => print();
ACT.salvarCfg = async () => {
  const pix = { tipo: $('#pxTipo').value, chave: $('#pxChave').value.trim(), nome: $('#pxNome').value.trim(), cidade: $('#pxCid').value.trim() };
  await DB.set('/hrsm', 'config', { pix, whatsapp: telLimpo($('#cfZap').value), diasAviso: Math.min(15, Math.max(1, +$('#cfDias').value || 5)) }, true);
  toast('Ajustes salvos', 'ok'); setTimeout(() => S.clientes.forEach(sincLicenca), 300);
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  if (el.tagName !== 'A') e.preventDefault();
  f(el);
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && IN[el.dataset.in] && el.type !== 'checkbox') IN[el.dataset.in](el); });
document.addEventListener('change', e => { const el = e.target.closest('[data-in]'); if (el && IN[el.dataset.in] && el.type === 'checkbox') IN[el.dataset.in](el); });
addEventListener('keydown', e => { if (e.key === 'Escape' && sheetAberto()) fechar(); });

// ======================================================= EXEMPLO (?demo)
async function demo() {
  ['hrsm', 'hrsm_clientes', 'hrsm_cobrancas', 'licencas'].forEach(k => LS.removeItem('bb_root_' + k));
  const H = hoje(), atual = H.slice(0, 7), m = n => mesAdd(atual, n);
  await DB.set('/hrsm', 'config', { admins: ['hangel@hrsmart.demo'], pix: { tipo: 'email', chave: 'hrsmart@exemplo.com', nome: 'Giliard Hangel', cidade: 'Pilao Arcado' }, whatsapp: '5574999990000', diasAviso: 5 }, false);
  const cl = [
    ['bitt', 'Bittencourtt Barbershop', 'Hugo Bittencourtt', 'Barbearia', 20, '2 cortes', 80, 10, m(0), 'Grátis (promoção de lançamento)', 'bittencourtt', 'Preço garantido por 12 meses. Corte = corte + barba + sobrancelha.'],
    ['conect', 'Conect Cell', 'Ricardo', 'Ordem de serviço (assistência)', 79, '', 0, 5, m(-4), 'R$ 197', '', ''],
    ['lider', 'Líder Encantadora', 'Queila', 'Loja / vitrine', 59, '', 0, 15, m(-3), 'Grátis', '', ''],
    ['belo', 'Belo Cavalheiro', 'Belo', 'Loja / vitrine', 59, '', 0, 20, m(-2), 'R$ 150', '', ''],
    ['studio', 'Studio Ana Nails', 'Ana Paula', 'Barbearia', 89, '', 0, 8, m(-5), 'R$ 197', '', 'Usa o sistema de agenda (versão salão).'],
    ['auto', 'Auto Peças Sertão', 'Marcos', 'Financeiro', 49, '', 0, 25, m(-1), 'Grátis', '', ''],
  ];
  const ops = [];
  cl.forEach(([id, empresa, nome, sistema, valor, permuta, permutaValor, dia, inicio, implantacao, bid, obs], i) => ops.push({ op: 'set', col: '/hrsm_clientes', id, data: { empresa, nome, sistema, whatsapp: '557499' + String(1234567 + i * 11111), cidade: 'Pilão Arcado', status: 'ativo', inicio, plano: { valor, permuta, permutaValor, dia }, implantacao, bid, obs } }));
  await DB.batch(ops); S.clientes = (await DB.query('/hrsm_clientes')); S.cfg = await DB.get('/hrsm', 'config'); S.cobs = [];
  await gerarCobrancas(); S.cobs = await DB.query('/hrsm_cobrancas');
  // histórico: quase todos em dia; a Conect Cell está com o mês passado atrasado e o Auto Peças pagou metade
  const pg = [];
  S.cobs.forEach(c => {
    const venc = c.venc, passado = c.mes < atual;
    if (c.cliente === 'conect' && c.mes === m(-1)) return;
    if (c.cliente === 'auto' && c.mes === m(-1)) { pg.push({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { valorPago: 25, forma: 'pix', pagamentos: [{ v: 25, em: addDays(venc, 2), forma: 'pix' }] }, merge: true }); return; }
    if (passado || (c.mes === atual && venc < H && c.cliente !== 'studio')) pg.push({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { pagoEm: addDays(venc, [0, -1, 2, 0, 1][c.mes.charCodeAt(6) % 5]), valorPago: c.valor, forma: ['pix', 'pix', 'dinheiro', 'pix'][c.cliente.length % 4], permutaFeita: !!c.permuta }, merge: true });
  });
  await DB.batch(pg);
}
boot();
try { if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
