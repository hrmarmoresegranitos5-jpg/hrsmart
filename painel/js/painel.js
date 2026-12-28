// HR Smart · Painel de clientes e cobranças
import { DB } from '../../barbearia/js/db.js?v=200';
import { $, esc, brl, pad, ymd, parseYmd, addDays, hoje, MES, MES_LONGO, dataCurta, diasEntre, telLimpo, telBonito, waLink, novoId, toast, LS } from '../../barbearia/js/core.js?v=72';
import { pixCopiaCola } from './pix.js?v=1';
import { qrSvg } from './qr.js?v=1';
import { vender } from './vender.js?v=6';
import { erros } from './erros.js?v=1';
import { conversas } from './conversas.js?v=8';
import { cerebro } from './cerebro.js?v=6';
import { sextaNoPainel } from './sexta.js?v=1';
// Dia de um registro no horário daqui: "2026-12-29T01:00Z" é dia 28 na Bahia. Data já pronta (2026-12-28) passa direto. Nunca cortar a hora com slice(0, 10).
const diaDe = s => !s ? '' : String(s).length > 10 ? ymd(new Date(s)) : String(s), horaDe = s => String(s || '').length > 10 ? `${pad(new Date(s).getHours())}:${pad(new Date(s).getMinutes())}` : '';
const VERSAO = 86;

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
  grid: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7"/></svg>',
};
const SISTEMAS = ['Barbearia', 'Mercadinho', 'Estúdio de unhas', 'Sobrancelhas e cílios', 'Estúdio completo', 'Marmoraria', 'Ateliê de costura', 'Fotos na nuvem', 'Pedido Certo (lanchonete)', 'Ordem de serviço (assistência)', 'Loja / vitrine', 'Financeiro', 'Site', 'Outro'];
// Mensalidade sugerida por sistema (igual à tabela de docs/PADRAO-ORCAMENTO-HR.md; testes/orcamento.py confere). É só o ponto de partida: o valor combinado é digitado em cada cliente.
const SUG = { Barbearia: 99.9, Mercadinho: 99.9, 'Estúdio de unhas': 49.9, 'Sobrancelhas e cílios': 49.9, 'Estúdio completo': 69.9, Marmoraria: 129.9, 'Ateliê de costura': 59.9, 'Fotos na nuvem': 19.9, 'Pedido Certo (lanchonete)': 89.9, 'Ordem de serviço (assistência)': 49.9, 'Loja / vitrine': 59.9 };
const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', transferencia: 'Transferência', cartao: 'Cartão', permuta: 'Só permuta' };
const S = { view: 'inicio', cfg: null, clientes: [], cobs: [], aba: 'abertas', busca: '', mes: hoje().slice(0, 7), prontos: new Set() };
const mesNome = (m, longo) => { const [y, mm] = m.split('-').map(Number); return longo ? `${MES_LONGO[mm - 1]} de ${y}` : `${MES[mm - 1]}/${String(y).slice(2)}`; };
const mesAdd = (m, n) => { const [y, mm] = m.split('-').map(Number), d = new Date(y, mm - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const iniciais = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const CORES = ['#6c7bff', '#3dd68c', '#f2b24c', '#e86a8f', '#4cc3e8', '#b07cff', '#f07a4a'];
const corDe = s => CORES[[...String(s)].reduce((t, c) => t + c.charCodeAt(0), 0) % CORES.length];
const largo = () => innerWidth >= 900;
// Logo do cliente: a do sistema dele (barbearia) ou a do link de acesso configurado
function logoCli(cli) {
  if (!cli) return '';
  const b = cli.bid && (S.bars || []).find(x => x.id === cli.bid), cv = (S.convites || []).find(c => (cli.bid && c.bid === cli.bid) || c.cliente === cli.id);
  const l = b?.logo || cv?.modelo?.logo || cli.logo || (/bittencourt/i.test(cli.empresa || '') ? 'img/logo.png' : '');
  return srcLogo(l);
}
const srcLogo = l => !l ? '' : /^(data:|https?:|blob:)/.test(l) ? l : '../barbearia/' + l.replace(/^\.?\//, '');
const avCli = (cli, cls = '') => { const l = logoCli(cli); return l ? `<img class="av ${cls} logo" src="${esc(l)}" alt="">` : `<i class="av ${cls}" style="--c:${corDe(cli?.empresa)}">${esc(iniciais(cli?.empresa))}</i>`; };

// ======================================================= DADOS
// Crédito em serviços (permuta): ex. R$ 80 por mês na barbearia. Se usar menos, o cliente paga a diferença; se usar mais, você paga.
const credito = c => +c.permutaValor || 0;
const usosDe = c => [...(c.usos || []), ...((S.usosApp || {})[c.id] || [])].sort((a, b) => (a.em || '').localeCompare(b.em || ''));
const usado = c => usosDe(c).reduce((t, u) => t + (+u.valor || 0), 0);
const saldoCred = c => Math.round((credito(c) - usado(c)) * 100) / 100;
const fechado = c => c.mes < hoje().slice(0, 7) || !!c.credFechado;
const acertoPend = c => credito(c) > 0 && fechado(c) && Math.abs(saldoCred(c)) > 0.009 && !c.acertoEm;
// Cobrança avulsa (implantação, serviço extra): não é mensalidade, não entra no aviso do sistema do cliente nem muda com o plano
const nomeCob = (c, longo) => c.avulsa ? c.desc || 'Cobrança avulsa' : `Mensalidade ${longo ? 'de ' : ''}${mesNome(c.mes, longo)}`;
const avulsas = (cliente, desc, total, venc, parc = 1) => { const t = Math.round(total * 100), n = Math.max(1, parc), b = Math.floor(t / n), cod = novoId(); return !t ? [] : Array.from({ length: n }, (_, i) => { const m = mesAdd(venc.slice(0, 7), i), v = vencDe({ plano: { dia: +venc.slice(8) } }, m); return { op: 'set', col: '/hrsm_cobrancas', id: `${cliente}_x${cod}_${i + 1}`, data: { cliente, avulsa: true, desc: desc + (n > 1 ? ` (${i + 1} de ${n})` : ''), mes: m, venc: v, valor: (i ? b : t - b * (n - 1)) / 100, usos: [], status: 'aberta', txid: ('AV' + cod.toUpperCase().replace(/[^A-Z0-9]/g, '') + (i + 1)).slice(0, 25), criadaEm: new Date().toISOString() } }; }); };
// Cada pagamento entra no mês em que caiu, também quando o cliente paga só uma parte
const recebs = c => { const l = (c.pagamentos || []).filter(p => +p.v), t = l.reduce((a, p) => a + +p.v, 0), falta = Math.round(((c.pagoEm ? c.valorPago ?? c.valor : c.valorPago || 0) - t) * 100) / 100; return falta > 0.009 ? [...l, { v: falta, em: c.pagoEm || c.venc, forma: c.forma }] : l; };
const recebidoEm = m => S.cobs.reduce((t, c) => t + recebs(c).filter(p => (p.em || '').startsWith(m)).reduce((a, p) => a + +p.v, 0) + (c.acertoEm?.startsWith(m) && c.acertoValor > 0 ? c.acertoValor : 0), 0);
const faltaDin = c => c.valor > 0 && !c.pagoEm ? Math.max(0, c.valor - (c.valorPago || 0)) : 0;
const aReceberDe = c => faltaDin(c) + (acertoPend(c) && saldoCred(c) > 0 ? saldoCred(c) : 0);
function status(c) { // de uma cobrança
  if (c.status === 'cancelada') return { k: 'cancelada', t: 'Cancelada' };
  if (!faltaDin(c)) {
    if (acertoPend(c)) return saldoCred(c) > 0 ? { k: 'vence', t: `Acerto: recebe ${brl(saldoCred(c))}` } : { k: 'credor', t: `Acerto: você paga ${brl(-saldoCred(c))}` };
    if (credito(c) && !fechado(c)) return { k: 'credito', t: `Crédito livre ${brl(saldoCred(c))}` };
    return { k: 'paga', t: 'Paga' };
  }
  const d = diasEntre(hoje(), c.venc);
  if (d < 0) return { k: 'atrasada', t: `Atrasada ${-d} dia${d === -1 ? '' : 's'}`, d };
  if (d === 0) return { k: 'hoje', t: 'Vence hoje', d };
  if (d <= (S.cfg?.diasAviso ?? 5)) return { k: 'vence', t: `Vence em ${d} dia${d === 1 ? '' : 's'}`, d };
  return { k: 'aberta', t: `Vence ${dataCurta(c.venc)}`, d };
}
const avisou = c => { const cli = cliDe(c); return !c.avulsa && !!(cli?.bid && (S.lics || []).find(l => l.id === cli.bid && l.mes === c.mes && l.informado)); };
const aberta = c => ['atrasada', 'hoje', 'vence', 'aberta', 'credor'].includes(status(c).k);
const cliDe = c => S.clientes.find(x => x.id === c.cliente);
const vencDe = (cli, mes) => { const nd = new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate(); return `${mes}-${pad(Math.min(cli.plano?.dia || 10, nd))}`; };
const txidDe = (cli, mes) => (String(cli.empresa || cli.nome).normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 12) + mes.replace('-', '')).slice(0, 25);
function pixDe(c) {
  const p = S.cfg?.pix, v = aReceberDe(c); if (!p?.chave || !(v > 0)) return '';
  const cli = cliDe(c);
  return pixCopiaCola({ chave: p.chave, tipo: p.tipo, nome: p.nome, cidade: p.cidade, valor: v, txid: c.txid || txidDe(cli || {}, c.mes), descricao: c.avulsa ? 'HR Smart ' + String(c.desc || '').normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').slice(0, 20) : `HR Smart ${mesNome(c.mes)}` });
}
// Gera a mensalidade do mês pra cada cliente ativo (e as que faltarem desde o início)
async function corrigirDuplo() {
  const ops = [];
  for (const cli of S.clientes) {
    const pl = cli.plano || {};
    if (!(+pl.permutaValor > 0 && +pl.valor === +pl.permutaValor)) continue;
    ops.push({ op: 'set', col: '/hrsm_clientes', id: cli.id, data: { plano: { ...pl, valor: 0 } }, merge: true });
    S.cobs.filter(c => c.cliente === cli.id && !c.avulsa && !c.pagoEm && !c.valorPago && +c.valor === +pl.permutaValor).forEach(c => ops.push({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { valor: 0 }, merge: true }));
  }
  if (ops.length) await DB.batch(ops);
}
async function gerarCobrancas() {
  await corrigirDuplo().catch(() => {});
  const atual = hoje().slice(0, 7), ops = [];
  for (const cli of S.clientes.filter(x => x.status === 'ativo' && x.plano && !deGraca(x))) {
    let m = cli.inicio || atual; const lim = mesAdd(atual, diasEntre(hoje(), vencDe(cli, mesAdd(atual, 1))) <= (S.cfg?.diasAviso ?? 5) ? 1 : 0);
    for (let n = 0; m <= lim && n < 36; m = mesAdd(m, 1), n++) {
      const id = `${cli.id}_${m}`; if (S.cobs.some(c => c.id === id) || (cli.pausas || []).some(p => m > p.de && m < p.ate)) continue;
      ops.push({ op: 'set', col: '/hrsm_cobrancas', id, data: { cliente: cli.id, mes: m, venc: vencDe(cli, m), valor: +cli.plano.valor || 0, permuta: cli.plano.permuta || '', permutaValor: +cli.plano.permutaValor || 0, permutaUnit: +cli.plano.permutaUnit || 0, usos: [], status: 'aberta', txid: txidDe(cli, m), lembreteApp: true, criadaEm: new Date().toISOString() } });
    }
  }
  if (ops.length) await DB.batch(ops);
}
// Lembrete dentro do sistema do cliente (ex.: barbearia): o administrador de lá vê a mensalidade e o Pix
async function carregarUsosApp(forcar) {
  if (S._usosEm && !forcar && Date.now() - S._usosEm < 60000) return; S._usosEm = Date.now();
  const out = {};
  await Promise.all(S.clientes.filter(c => c.bid && +c.plano?.permutaValor).map(async cli => {
    const cs = S.cobs.filter(c => c.cliente === cli.id && credito(c) && !c.acertoEm); if (!cs.length) return;
    const meses = cs.map(c => c.mes).sort(), de = meses[0] + '-01', ate = meses[meses.length - 1] + '-31';
    try {
      const ags = DB.modo === 'demo' ? [] : await DB.query(`/barbearias/${cli.bid}/agendamentos`, { campo: 'data', de: addDays(de, -5), ate: addDays(ate, 5) });
      ags.filter(a => a.pagamento?.forma === 'credito_hr').forEach(a => { const em = diaDe(a.pagamento.em || a.data), mes = em.slice(0, 7), c = cs.find(x => x.mes === mes); if (c) (out[c.id] = out[c.id] || []).push({ em, valor: a.pagamento.total || 0, desc: (a.servicos || []).map(x => x.nome).join(' + ') || 'Corte', app: true, por: (a.pagamento.recebidoPor || '').split('@')[0] }); });
    } catch (e) { console.warn('usos', cli.bid, e); }
  }));
  S.usosApp = out; render();
  if (sheetAberto() && S._cobAberta && $('#sheet .cred')) abrirCob(S._cobAberta);
}
async function sincLicenca(cli) {
  if (!cli?.bid) return;
  if (DB.modo !== 'demo' && !navigator.onLine) return;   // sem internet a licença não muda: quando ela volta, automaticos() acerta todas pelo que está na nuvem
  // Lê a licença na hora: com a lista ainda carregando, gravar por cima apagava o bloqueio, o plano e o "avisou que pagou"
  let ant; try { ant = await DB.get('/licencas', cli.bid); } catch (e) { return console.warn('licença não lida, nada foi mudado', e); }
  const abertas = S.cobs.filter(c => c.cliente === cli.id && !c.avulsa && aberta(c)).sort((a, b) => a.venc.localeCompare(b.venc)), c = abertas[0];
  const d = c ? { empresa: 'HR Smart', cliente: cli.id, mes: c.mes, venc: c.venc, valor: aReceberDe(c), permuta: credito(c) ? `crédito ${brl(Math.max(0, saldoCred(c)))} de ${brl(credito(c))}` : '', pix: pixDe(c), status: status(c).k, lembrete: c.lembreteApp !== false, abertas: abertas.length, contato: S.cfg?.whatsapp || '', atualizado: new Date().toISOString() }
    : { empresa: 'HR Smart', cliente: cli.id, status: 'em_dia', lembrete: false, abertas: 0, atualizado: new Date().toISOString() };
  const cm = S.cobs.find(c => c.cliente === cli.id && !c.avulsa && c.mes === hoje().slice(0, 7)) || S.cobs.filter(c => c.cliente === cli.id && !c.avulsa).sort((a, b) => b.mes.localeCompare(a.mes))[0];
  if (+cli.plano?.permutaValor) d.parceiro = { nome: S.cfg?.nome || DB.user?.nome || 'HR Smart', tel: S.cfg?.whatsapp || '', credito: +cli.plano.permutaValor, valorUso: +cli.plano.permutaUnit || 0, desc: cli.plano.permuta || '', mes: cm?.mes || hoje().slice(0, 7) };
  ['plano', 'testeDe', 'testeDias', 'valorMes', 'fimAvisado'].forEach(k => { if (ant?.[k] != null) d[k] = ant[k]; });
  if (ant?.bloqueado) Object.assign(d, { bloqueado: true, motivo: ant.motivo || '', bloqueadoEm: ant.bloqueadoEm || '', ...(ant.motivoTeste ? { motivoTeste: true } : {}) });
  if (c && ant?.informado && ant.mes === c.mes) Object.assign(d, { informado: true, informadoEm: ant.informadoEm || '', informadoPor: ant.informadoPor || '' });
  if (!d.contato) d.contato = S.cfg?.whatsapp || '';
  try { await DB.set('/licencas', cli.bid, d, false); } catch (e) { console.warn('licença', e); }
}

// ======================================================= BOOT
async function boot() {
  try { await DB.init(); } catch (e) { return telaMsg('Não foi possível iniciar o banco de dados.'); }
  if (DB.modo === 'demo') { DB.user = { uid: 'hangel', email: 'hangel@hrsmart.demo', nome: 'Hangel' }; await demo(); return iniciar(); }
  DB.onAuth(async u => {
    if (!u) return telaLogin();
    let cfg; try { cfg = await DB.le('/hrsm', 'config'); } catch { return telaMsg('Não consegui abrir seus dados. Confira a internet e abra de novo.'); }   // não ler não é o mesmo que não existir
    if (!cfg) { // primeiro acesso: quem entra primeiro vira o dono do painel
      try { await DB.setCerto('/hrsm', 'config', { admins: [u.email], pix: { chave: '', tipo: 'email', nome: (u.nome || '').slice(0, 25), cidade: 'Pilao Arcado' }, diasAviso: 5, whatsapp: '', criadoEm: new Date().toISOString() }, false); cfg = await DB.get('/hrsm', 'config'); }
      catch (e) { return telaMsg('Este Gmail não tem acesso ao painel da HR Smart.'); }
    }
    if (!(cfg.admins || []).includes(u.email)) return telaMsg(`O Gmail ${u.email} não tem acesso ao painel da HR Smart.`, true);
    iniciar();
  });
}
// Logo da HR Smart (SVG em partes pra animar a entrada)
const logoHR = (k = 'x') => `<svg class="hrlogo" viewBox="-4 -4 244 158" aria-label="HR Smart"><defs><linearGradient id="g${k}" x1="0" y1="0" x2="236" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6C7BFF"/><stop offset=".4" stop-color="#6C7BFF"/><stop offset=".6" stop-color="#4FC3A1"/><stop offset="1" stop-color="#4FC3A1"/></linearGradient><mask id="m${k}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="244" height="158"><rect x="-4" y="-4" width="244" height="158" fill="#fff"/><path d="M46 108L162 47" stroke="#000" stroke-width="22" stroke-linecap="round"/><circle cx="46" cy="108" r="18" fill="#000"/><circle cx="162" cy="47" r="19.5" fill="#000"/></mask></defs><g fill="url(#g${k})" mask="url(#m${k})"><rect class="lg-i" x="0" y="0" width="42" height="150" rx="4"/><path class="lg-r" fill-rule="evenodd" d="M88 0H174A47 47 0 0 1 174 94H126V146Q126 150 122 150H88Q84 150 84 146V4Q84 0 88 0Z M162 26A21 21 0 1 0 162.01 26Z"/><path class="lg-p" d="M146 94H188L236 150H192Z"/></g><path class="lg-l" pathLength="1" d="M46 108L162 47" stroke="url(#g${k})" stroke-width="11" stroke-linecap="round" fill="none"/><circle class="lg-c1" cx="46" cy="108" r="12.5" fill="#6C7BFF"/><circle class="lg-c2" cx="162" cy="47" r="11.5" fill="none" stroke="#4FC3A1" stroke-width="8"/></svg>`;
// tira a tela de abertura só depois da animação da logo (≈1,6 s)
const T0 = performance.now();
function tirarBoot() { const b = $('#boot'); if (!b || b.hidden || b.dataset.saindo) return; b.dataset.saindo = 1; setTimeout(() => { b.classList.add('sai'); setTimeout(() => { b.hidden = true; }, 380); }, Math.max(0, 1850 - (performance.now() - T0))); }
function entrada(el) { if (!el) return; el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); setTimeout(() => el.classList.remove('entra'), 1400); }
function telaMsg(m) { tirarBoot(); const l = $('#login'); l.hidden = false; l.innerHTML = `<div class="login-card"><div class="marca big">HR<span>Smart</span></div><p>${esc(m)}</p>${DB.user ? `<p class="mut">Você entrou com <b>${esc(DB.user.email)}</b></p><button class="btn pri full" data-act="sair">Sair e entrar com outro Gmail</button>` : ''}</div>`; }
function telaLogin() {
  tirarBoot(); $('#app').hidden = true; const l = $('#login'); l.hidden = false;
  l.innerHTML = `<div class="login-card"><div class="intro anim"><div class="hrl" id="loginLogo"></div></div><div class="marca big">HR<span>Smart</span></div><h1>Clientes e cobranças</h1><p class="mut">Quem são seus clientes, quanto entra por mês, quem está devendo e a cobrança por Pix pronta pra mandar.</p>
    <button class="btn pri full" data-act="entrar"><i style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#fff;flex:none"><svg viewBox="0 0 48 48" width="18" height="18" style="stroke:none" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800a10 10 0 0 1-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7.100-5.500a13.400 13.400 0 0 1-20-7H4.100v5.700A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.400 28.200a13.200 13.200 0 0 1 0-8.400v-5.700H4.100a22 22 0 0 0 0 19.800z"/><path fill="#EA4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 0 0 4.100 14.100l7.300 5.700A13.100 13.100 0 0 1 24 10.800z"/></svg></i>Entrar com o Google</button><a class="btn full ghost" href="?demo">Ver com dados de exemplo</a>${instalado() ? '' : '<button class="btn full ghost" data-act="instalar">Instalar no celular / computador</button>'}</div>`;
  window.HRLogo ? HRLogo.monta($('#loginLogo')).fim() : $('#loginLogo').innerHTML = logoHR('l');
}
// ---------- Notificação de pedido de cliente ----------
const TIPO_PED = { desligar: 'Quer poder desligar', funcao: 'Quer uma função nova', naoGostou: 'Não gostou', outro: 'Pedido', teste: 'Quer testar grátis' };
function avisarPedido(x) {
  const t = `${TIPO_PED[x.tipo] || 'Pedido'} · ${x.loja || x.bid}`;
  const nf = fotosPed(x.id).length;
  if (window.HRAviso) HRAviso.mostra({ id: 'ped' + x.id, tipo: 'info', marca: x.loja || x.bid, titulo: TIPO_PED[x.tipo] || 'Pedido', texto: (x.texto || '').slice(0, 160), tempo: 15000, acoes: [x.tipo === 'teste' ? { t: 'Decidir', pri: 1, faz: () => ACT.testeLib({ dataset: { id: x.id } }) } : { t: nf ? `Ver pedido e ${nf} foto${nf > 1 ? 's' : ''}` : 'Ver pedido', pri: 1, faz: () => ACT.pedAbrir({ dataset: { id: x.id } }) }] }); else toast('🔔 ' + t, 'ok');
  try { const c = new (window.AudioContext || window.webkitAudioContext)(); [784, 1047].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.connect(g); g.connect(c.destination); const t0 = c.currentTime + i * .18; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.25, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .4); o.start(t0); o.stop(t0 + .45); }); } catch { }
  try { if ('Notification' in window && Notification.permission === 'granted') navigator.serviceWorker?.getRegistration().then(r => r ? r.showNotification('Pedido de cliente', { body: t + '\n' + (x.texto || ''), tag: 'ped-' + x.id, icon: '../kit/marca/hr-icone-192.png', badge: '../kit/aviso/icones/selo-pedido.png' }) : new Notification('HR Smart · pedido de cliente', { body: t })); } catch { }
  try { navigator.vibrate?.([80, 60, 80]); } catch { }
}
function blocoPedidos() {
  const l = (S.peds || []).filter(x => x.status === 'novo' && x.tipo !== 'teste').sort((a, b) => (b.em || '').localeCompare(a.em || ''));
  if (!l.length) return '';
  return `<section class="card ped-cli"><div class="ped-cab"><h2>${I.bell} Pedidos dos clientes <i class="ped-n">${l.length}</i></h2></div>
    ${l.map(x => `<div class="ped-i"><div><b>${esc(x.loja || x.bid)}</b> <small class="mut">${esc(x.sistema || '')} · ${esc(x.em ? dataCurta(diaDe(x.em)) : '')} ${esc(horaDe(x.em))}</small>
      <p><i class="chip">${esc(TIPO_PED[x.tipo] || 'Pedido')}</i> ${esc(x.texto || '')}</p><small class="mut">${esc(x.nome || '')}${x.email ? ' · ' + esc(x.email) : ''}</small>${tiraPed(x.id)}</div>
      <div class="ped-b"><button class="btn sm pri" data-act="pedClaude" data-id="${x.id}">${I.copy}Mandar pro Claude</button>${x.fazendo ? '<i class="chip hoje">Fazendo</i>' : `<button class="btn sm" data-act="pedFaz" data-id="${x.id}">Estou fazendo</button>`}${x.whatsapp ? `<a class="btn sm" target="_blank" rel="noopener" href="${waLink(x.whatsapp, `Oi! Aqui é da HR Smart. Recebi seu pedido no sistema: "${x.texto || ''}". `)}">${I.wa}Responder</a>` : ''}<button class="btn sm ok" data-act="pedOk" data-id="${x.id}">Resolvido</button></div></div>`).join('')}</section>`;
}
// O que o painel faz sozinho (gerar mensalidade, acertar licença, encerrar teste) parte sempre do que está na nuvem agora.
// Com a cópia do aparelho, que pode estar velha, uma cobrança já paga em outro lugar seria gravada por cima.
let autoRodando = false;
async function automaticos() {
  if (autoRodando || S._nuvem) return; if (DB.modo !== 'demo' && !navigator.onLine) return; autoRodando = true;
  try {
    if (DB.modo !== 'demo') { const [h, c, b, l] = await Promise.all(['/hrsm', '/hrsm_clientes', '/hrsm_cobrancas', '/licencas'].map(x => DB.daNuvem(x))); S.cfg = h.find(x => x.id === 'config') || {}; S.clientes = c; S.cobs = b; S.lics = l; }
    S._nuvem = 1; autoLojasProprias().catch(e => console.warn(e));
    await gerarCobrancas(); render(); setTimeout(() => { carregarUsosApp(); if (DB.modo !== 'demo') S.clientes.filter(c => c.bid).forEach(sincLicenca); checaTestes(); }, 800);
  } catch (e) { console.warn('automáticos', e.code || e); setTimeout(automaticos, 30000); } finally { autoRodando = false; }
}
function semNet() {
  let f = $('#semNet'); if (DB.modo === 'demo' || navigator.onLine) return f?.remove();
  if (!f) { f = document.createElement('p'); f.id = 'semNet'; f.setAttribute('role', 'status'); document.body.append(f); }
  f.textContent = 'Sem internet. Pode continuar: o que você lançar fica neste aparelho e sobe sozinho.';
}
addEventListener('offline', () => { S._nuvem = 0; semNet(); }); addEventListener('online', () => { semNet(); setTimeout(() => { if (S._gerou) automaticos(); }, 4000); });
addEventListener('hr-recusou', () => toast('Uma alteração feita sem internet não foi aceita. Confira o que você lançou.', 'erro'));
function iniciar() {
  semNet();
  tirarBoot(); $('#login').hidden = true; $('#app').hidden = false; if (!S.sexta) S.sexta = sextaNoPainel({ demo: DB.modo === 'demo', telas: ['inicio', 'cerebro', 'vendas', 'clientes', 'cobrancas', 'apps', 'ajustes', 'conversas'], ir: v => v === 'conversas' ? ACT.cvIr() : ACT.ir({ dataset: { v } }) }); setTimeout(() => entrada($('#app')), 60);
  const L = (col, k) => DB.listen(col, arr => { S[k] = arr; S.prontos.add(k); if (S.prontos.size >= 3) { if (!S._gerou) { S._gerou = 1; automaticos(); } render(); } });
  DB.listen('/hrsm', arr => { S.cfg = arr.find(x => x.id === 'config') || {}; S.prontos.add('cfg'); render(); });
  L('/hrsm_clientes', 'clientes'); L('/hrsm_cobrancas', 'cobs');
  DB.listen('/licencas', arr => { S.lics = arr; render(); S.licsOk = 1; if (S._nuvem) setTimeout(checaTestes, 1500); });
  DB.listen('/barbearias', arr => { S.bars = arr; render(); });
  setTimeout(() => { if (['#conversas', '#cerebro', '#erros'].includes(location.hash)) abreHash(); else CV.carrega(); if (location.hash !== '#erros') ER.carrega(); renovaPush(); }, 1200);
  DB.listen('/convites', arr => { S.convites = arr; render(); });
  DB.listen('/mercadinhos', arr => { S.mercs = arr; render(); });
  DB.listen('/estudios', arr => { S.ests = arr; render(); });
  DB.listen('/marmorarias', arr => { S.marms = arr; render(); }); DB.listen('/atelies', arr => { S.atls = arr; render(); });
  DB.listen('/envios', arr => { S.envios = arr; render(); });
  // Pedidos que os clientes mandam de dentro dos sistemas (Ajustes › "Pedir à HR Smart"): cai aqui com notificação
  DB.listen('/hrsm_pedidos', arr => {
    const novos = arr.filter(x => x.status === 'novo'), antes = S.peds ? new Set(S.peds.map(x => x.id)) : null;
    S.peds = arr;
    if (antes) novos.filter(x => !antes.has(x.id)).forEach(avisarPedido);
    render();
  });
  addEventListener('resize', () => render());
  setInterval(() => !sheetAberto() && render(), 60000);
}

// ======================================================= TELAS
const NT = hrNatalChave({ le: () => S.cfg?.natal, opc: () => ({ nome: 'HR Smart', logo: '../kit/marca/hr-icone-192.png', cor: '#4452d6' }), salva: async v => { S.cfg.natal = v; await DB.set('/hrsm', 'config', { natal: v }, true); render(); }, avisa: toast, texto: 'Luzinhas no seu painel' });
function render() {
  if (S.prontos.size < 3 || !S.cfg) return; NT.aplica();
  if (location.hash.startsWith('#novo=') && !S._novo) { S._novo = 1; setTimeout(abrirNovo, 300); }
  const nav = [['inicio', I.home, 'Início'], ['cerebro', CB.ICO, 'Cérebro'], ['vendas', I.bell, 'Vender'], ['clientes', I.users, 'Clientes'], ['cobrancas', I.cash, 'Cobranças'], ['apps', I.grid, 'Apps'], ['ajustes', I.gear, 'Ajustes']];
  const atras = S.cobs.filter(c => status(c).k === 'atrasada').length;
  const it = ([k, ic, t]) => `<button class="${S.view === k ? 'on' : ''}" data-act="ir" data-v="${k}">${ic}<span>${t}</span>${k === 'cobrancas' && atras ? `<i class="bdg">${atras}</i>` : ''}${k === 'inicio' && (S.peds || []).some(x => x.status === 'novo') ? `<i class="bdg">${S.peds.filter(x => x.status === 'novo').length}</i>` : ''}</button>`;
  $('#lado').innerHTML = `<div class="marca">${logoHR('s')}HR<span>Smart</span></div><small class="mut lado-sub">Clientes e cobranças</small><div class="lado-nav">${nav.map(it).join('')}<button data-act="sexta"><i class="sx-luz"></i><span>Sexta-feira</span></button></div><div class="lado-user"><b>${esc(DB.user?.nome || '')}</b><small>${esc(DB.user?.email || '')}${DB.modo === 'demo' ? ' · exemplo' : ''}</small></div>`;
  $('#nav').innerHTML = nav.filter(n => n[0] !== 'cerebro').map(it).join('');   // no celular o Cérebro abre pelo cartão do Início
  if (window.HRVidro && !S.vidro) { S.vidro = 1; HRVidro.aplicar($('#nav')); { const m = matchMedia('(prefers-color-scheme: light)'), f = () => $('#nav').classList.toggle('claro', m.matches); f(); m.addEventListener?.('change', f); } HRVidro.lente($('#nav'), 'button.on'); }
  if (S.view === 'cerebro' && $('#cerebro')) return CB.atualiza();
  $('#view').innerHTML = ({ inicio: vInicio, cerebro: () => CB.tela(), vendas: vVendas, clientes: vClientes, cobrancas: vCobrancas, apps: vApps, ajustes: vAjustes, conversas: () => CV.tela() })[S.view]();
}
const topo = (t, s = '', dir = '') => `<header class="topo"><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div><div class="topo-d">${dir}</div></header>`;
function chip(c) { const s = status(c); return `<i class="chip ${s.k}">${s.t}</i>`; }
// cliente ativo sem mensalidade nem permuta: não gera cobrança nenhuma
const deGraca = c => !!c.plano && !(+c.plano.valor > 0) && !(+c.plano.permutaValor > 0) && !c.plano.permuta;
function valorTxt(c) { const cr = +c.permutaValor || 0; return `${c.valor > 0 ? brl(c.valor) : ''}${c.valor > 0 && cr ? ' + ' : ''}${cr ? 'crédito ' + brl(cr) : c.permuta ? esc(c.permuta) : ''}` || 'R$ 0,00'; }

function vInicio() {
  const atual = hoje().slice(0, 7), ativos = S.clientes.filter(c => c.status === 'ativo');
  const mrr = ativos.reduce((t, c) => t + (+c.plano?.valor || 0), 0), perm = ativos.reduce((t, c) => t + (+c.plano?.permutaValor || 0), 0);
  const doMes = S.cobs.filter(c => !c.avulsa && c.mes === atual && c.status !== 'cancelada');
  const receb = recebidoEm(atual);
  const abertas = S.cobs.filter(aberta), atras = abertas.filter(c => status(c).k === 'atrasada');
  const aReceber = abertas.reduce((t, c) => t + aReceberDe(c), 0), devendo = atras.reduce((t, c) => t + aReceberDe(c), 0);
  const meses = Array.from({ length: 6 }, (_, i) => mesAdd(atual, i - 5)), porMes = meses.map(m => ({ m, v: recebidoEm(m), p: S.cobs.filter(c => c.mes === m && c.status !== 'cancelada').reduce((t, c) => t + c.valor, 0) }));
  const mx = Math.max(1, ...porMes.map(x => Math.max(x.v, x.p)));
  const atencao = abertas.filter(c => ['atrasada', 'hoje', 'vence'].includes(status(c).k)).sort((a, b) => a.venc.localeCompare(b.venc));
  const devedores = [...new Set(atras.map(c => c.cliente))].length;
  const sem7 = addDays(hoje(), 7), logo = abertas.filter(c => status(c).k !== 'atrasada' && c.venc <= sem7), logoV = logo.reduce((t, c) => t + aReceberDe(c), 0);
  const hora = new Date().getHours(), oi = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  return `${topo(`${oi}, ${esc((DB.user?.nome || '').split(' ')[0])}`, `${mesNome(atual, 1)} · HR Smart`, `<button class="btn pri" data-act="novoCli">${I.plus}<span class="hm">Novo cliente</span></button>`)}
  ${CB.bloco()}${ER.bloco()}${NT.pergunta()}${blocoAvisos()}${blocoQuerTestar()}${blocoPedidos()}${blocoTestes()}${CV.bloco()}${blocoVender()}${blocoEspaco(true)}${blocoInst()}
  <div class="kpis">
    <div class="kpi hero"><small>Entra por mês</small><b>${brl(mrr)}</b><span>${perm ? `+ ${brl(perm)} em permuta · ` : ''}${ativos.length} cliente${ativos.length === 1 ? '' : 's'} ativo${ativos.length === 1 ? '' : 's'}</span></div>
    <div class="kpi"><small>Recebido em ${MES[+atual.slice(5) - 1]}</small><b class="ok">${brl(receb)}</b><span>${doMes.filter(c => status(c).k === 'paga').length} de ${doMes.length} mensalidades</span></div>
    <div class="kpi"><small>A receber</small><b>${brl(aReceber)}</b><span>${abertas.length} cobrança${abertas.length === 1 ? '' : 's'} em aberto</span></div>
    <div class="kpi ${devendo ? 'alerta' : ''}"><small>Devendo (atrasado)</small><b class="${devendo ? 'neg' : 'ok'}">${brl(devendo)}</b><span>${devedores ? `${devedores} cliente${devedores > 1 ? 's' : ''} em atraso` : 'Ninguém atrasado'}</span></div>
    <div class="kpi"><small>Vence em 7 dias</small><b>${brl(logoV)}</b><span>${logo.length ? `${logo.length} cobrança${logo.length > 1 ? 's' : ''} · mande o lembrete` : 'Nada vencendo'}</span></div>
  </div>
  <div class="cols">
    ${cardEnvios(true)}
    <section class="card"><h3>${I.bell} Precisa de atenção</h3>
      ${atencao.length ? atencao.map(linhaCob).join('') : `<div class="vazio">${I.check}<b>Tudo em dia</b><span>Nenhuma mensalidade atrasada ou vencendo nos próximos ${S.cfg.diasAviso ?? 5} dias.</span></div>`}
    </section>
    <section class="card"><h3>${I.cash} Recebido nos últimos 6 meses</h3>
      <div class="barras">${porMes.map(x => `<div class="bar ${x.m === atual ? 'atual' : ''}" title="${mesNome(x.m, 1)}: recebido ${brl(x.v)} de ${brl(x.p)}"><span class="bv">${x.v ? brlK(x.v) : ''}</span><span class="bc"><i class="p" style="height:${x.p / mx * 100}%"></i><i class="v" style="height:${x.v / mx * 100}%"></i></span><span class="bm">${MES[+x.m.slice(5) - 1]}</span></div>`).join('')}</div>
      <div class="leg"><span><i class="lv"></i>Recebido</span><span><i class="lp"></i>Cobrado</span></div>
    </section>
  </div>
  <section class="card"><h3>${I.users} Clientes</h3><div class="cli-mini">${ativos.map(cli => { const ab = S.cobs.filter(c => c.cliente === cli.id && aberta(c)), pior = ab.sort((a, b) => a.venc.localeCompare(b.venc))[0]; return `<button class="cm" data-act="abrirCli" data-id="${cli.id}">${avCli(cli, '')}<span><b>${esc(cli.empresa)}</b><small>${esc(cli.sistema || '')}</small></span>${pior ? chip(pior) : '<i class="chip paga">Em dia</i>'}</button>`; }).join('') || '<p class="mut">Nenhum cliente ainda.</p>'}</div></section>`;
}
// Espaço das fotos na Cloudflare: 10 GB grátis somando todos os clientes. No Início só aparece quando passa de 70%; em Apps, sempre
const NF = 'https://hrsmart-fotos.pages.dev', gb = b => b >= 1e9 ? (b / 1073741824).toFixed(1).replace('.', ',') + ' GB' : Math.max(b ? 1 : 0, Math.round(b / 1048576)) + ' MB'; let espEm = 0;
async function leEspaco() {
  if (Date.now() - espEm < 3e5) return; espEm = Date.now();
  if (DB.modo === 'demo') S.esp = { total: 7.9 * 1073741824, gratis: 10 * 1073741824, lojas: { 'atelie/atelie-modelo': { b: 5.2 * 1073741824, n: 1490 }, 'atelie/doce-modelo': { b: 2.7 * 1073741824, n: 812 } } };
  else try { const r = await fetch(NF + '/espaco', { headers: { authorization: 'Bearer ' + await DB.token() } }); if (!r.ok) throw new Error('HTTP ' + r.status); S.esp = await r.json(); S.espErro = 0; } catch (e) { console.warn('espaço', e.message); S.espErro = 1; espEm = Date.now() - 24e4; }
  if (!sheetAberto()) render();
}
function blocoEspaco(so) {
  leEspaco(); const e = S.esp; if (!e) return so ? '' : `<section class="card"><h3>${I.grid} Espaço das fotos</h3><p class="mut">${S.espErro ? 'Não consegui ler agora. Tento de novo sozinho.' : 'Lendo…'}</p></section>`; const p = e.total / e.gratis * 100, l = Object.entries(e.lojas).sort((a, b) => b[1].b - a[1].b); if (so && p < 70) return '';
  const nm = k => lojaDe(k.split('/')[1])?.nome || k.split('/')[1], fala = p >= 100 ? `Passou dos 10 GB grátis. A Cloudflare cobra uns ${brl(Math.max(.1, (e.total - e.gratis) / 1073741824 * .09))} por mês pelo que passou.` : p >= 90 ? 'Quase no fim do grátis. Hora de oferecer o espaço pago a quem mais usa.' : p >= 70 ? 'Passou de 70% do grátis.' : 'Dentro do grátis, somando todos os clientes.';
  return `<section class="card esp ${p >= 90 ? 'neg' : p >= 70 ? 'at' : ''}"><h3>${I.grid} Espaço das fotos</h3><p><b>${gb(e.total)}</b> de 10 GB grátis</p><div class="esp-b" role="img" aria-label="${Math.round(p)}% usado"><i style="width:${Math.min(100, Math.max(1, p))}%"></i></div><p class="mut">${fala}</p>${l.length ? `<div class="esp-l">${l.slice(0, so ? 3 : 50).map(([k, x]) => `<div><span>${esc(nm(k))}<small>${x.n} foto${x.n === 1 ? '' : 's'}</small></span><b>${gb(x.b)}</b></div>`).join('')}</div>` : ''}</section>`;
}
function blocoVender() { const { l, feitos } = VD.fila(); if (!l.length) return ''; return `<button class="card vd-ch" data-act="ir" data-v="vendas"><span><b>${l.length} loja${l.length > 1 ? 's' : ''} para chamar hoje</b><small>${esc(l.slice(0, 3).map(p => p.nome).join(', '))}${l.length > 3 ? '…' : ''}${feitos ? ` · já falou com ${feitos}` : ''}</small></span>${I.r}</button>`; }
const brlK = v => v >= 1000 ? 'R$ ' + (v / 1000).toFixed(1).replace('.', ',') + 'k' : 'R$ ' + Math.round(v);
function linhaCob(c) {
  const cli = cliDe(c) || {}, s = status(c);
  return `<div class="lc ${s.k}"><button class="lc-i" data-act="abrirCob" data-id="${c.id}">${avCli(cli, '')}<span><b>${esc(cli.empresa || '—')}</b><small>${c.avulsa ? esc(nomeCob(c)) : mesNome(c.mes)} · ${valorTxt(c)}${avisou(c) ? ' · <b class="ok">avisou que pagou</b>' : ''}</small></span>${chip(c)}</button>
    <div class="lc-b">${aReceberDe(c) > 0 ? `<button class="btn sm" data-act="cobrar" data-id="${c.id}">${I.wa}Cobrar</button>` : ''}<button class="btn sm ok" data-act="receber" data-id="${c.id}">${I.check}Recebi</button></div></div>`;
}

function vClientes() {
  const b = S.busca.toLowerCase(), l = S.clientes.filter(c => !b || (c.empresa + ' ' + c.nome + ' ' + c.sistema + ' ' + c.cidade).toLowerCase().includes(b)).sort((x, y) => (x.status !== 'ativo') - (y.status !== 'ativo') || x.empresa.localeCompare(y.empresa));
  return `${topo('Clientes', `${S.clientes.filter(c => c.status === 'ativo').length} ativos · ${S.clientes.length} no total`, `<button class="btn pri" data-act="novoCli">${I.plus}<span class="hm">Novo cliente</span></button>`)}
  <input class="busca" data-in="busca" value="${esc(S.busca)}" placeholder="Buscar empresa, dono, sistema…">
  <div class="grade">${l.map(cli => {
    const cs = S.cobs.filter(c => c.cliente === cli.id), ab = cs.filter(aberta).sort((a, b) => a.venc.localeCompare(b.venc)), pago = cs.reduce((t, c) => t + recebs(c).reduce((a, p) => a + +p.v, 0), 0), dev = ab.filter(c => status(c).k === 'atrasada').reduce((t, c) => t + aReceberDe(c), 0);
    return `<button class="ccard ${cli.status}" data-act="abrirCli" data-id="${cli.id}">
      <div class="cc-t">${avCli(cli, 'lg')}<span><b>${esc(cli.empresa)}</b><small>${esc(cli.nome || '')}${cli.cidade ? ' · ' + esc(cli.cidade) : ''}</small></span>${cli.status === 'teste' ? CV.chipT(cli) : cli.status !== 'ativo' ? `<i class="chip cancelada">${cli.status === 'pausado' ? 'Pausado' : 'Cancelado'}</i>` : ab[0] ? chip(ab[0]) : deGraca(cli) ? '<i class="chip credito">De graça</i>' : '<i class="chip paga">Em dia</i>'}</div>
      <div class="cc-p"><span><small>Sistema</small><b>${esc(cli.sistema || '—')}</b></span><span><small>Mensalidade</small><b>${deGraca(cli) ? 'De graça' : cli.plano ? valorTxt({ valor: +cli.plano.valor || 0, permuta: cli.plano.permuta, permutaValor: cli.plano.permutaValor }) : '—'}</b></span><span><small>${dev ? 'Devendo' : 'Já pagou'}</small><b class="${dev ? 'neg' : 'ok'}">${brl(dev || pago)}</b></span></div>
      <div class="cc-f"><small>Cliente desde ${cli.inicio ? mesNome(cli.inicio) : '—'}${deGraca(cli) ? ' · sem cobrança' : ` · vence todo dia ${cli.plano?.dia || '—'}`}</small>${cli.bid && !deGraca(cli) ? `<small class="lig">${I.bell}Lembrete no app</small>` : ''}</div></button>`;
  }).join('') || `<div class="vazio">${I.users}<b>Nenhum cliente</b><span>Cadastre o primeiro em "Novo cliente".</span></div>`}</div>`;
}

function vCobrancas() {
  const abas = [['abertas', 'A receber'], ['atrasadas', 'Atrasadas'], ['pagas', 'Pagas'], ['todas', 'Todas']];
  let l = S.cobs.filter(c => c.status !== 'cancelada');
  if (S.aba === 'abertas') l = l.filter(aberta); else if (S.aba === 'atrasadas') l = l.filter(c => status(c).k === 'atrasada'); else if (S.aba === 'pagas') l = l.filter(c => status(c).k === 'paga' && c.mes.startsWith(S.mes.slice(0, 4)));
  l.sort((a, b) => S.aba === 'pagas' ? (b.pagoEm || '').localeCompare(a.pagoEm || '') : a.venc.localeCompare(b.venc));
  const tot = l.reduce((t, c) => t + (S.aba === 'pagas' ? (c.valorPago ?? c.valor) : aReceberDe(c)), 0);
  return `${topo('Cobranças', `${l.length} ${S.aba === 'pagas' ? `paga${l.length === 1 ? '' : 's'} em ${S.mes.slice(0, 4)}` : l.length === 1 ? 'cobrança' : 'cobranças'} · ${brl(tot)}`, `<button class="btn" data-act="baixarCobs">${I.copy}<span class="hm">Baixar planilha</span></button><button class="btn pri" data-act="novaCob">${I.plus}<span class="hm">Cobrança avulsa</span></button>`)}
  <div class="seg">${abas.map(([k, t]) => `<button class="${S.aba === k ? 'on' : ''}" data-act="aba" data-a="${k}">${t}${k === 'atrasadas' ? ` <i class="n">${S.cobs.filter(c => status(c).k === 'atrasada').length}</i>` : ''}</button>`).join('')}</div>
  <div class="card lista">${l.map(c => { const cli = cliDe(c) || {}; return `<div class="lc ${status(c).k}"><button class="lc-i" data-act="abrirCob" data-id="${c.id}">${avCli(cli, '')}<span><b>${esc(cli.empresa || '—')}</b><small>${esc(nomeCob(c))} · vence ${dataCurta(c.venc)}${c.pagoEm ? ` · pago ${dataCurta(c.pagoEm)} (${FORMAS[c.forma] || ''})` : ''}</small></span><em class="lc-v">${valorTxt(c)}</em>${chip(c)}</button>
    ${aberta(c) ? `<div class="lc-b">${aReceberDe(c) > 0 ? `<button class="btn sm" data-act="cobrar" data-id="${c.id}">${I.wa}Cobrar</button>` : ''}<button class="btn sm ok" data-act="receber" data-id="${c.id}">${I.check}Recebi</button></div>` : ''}</div>`; }).join('') || `<div class="vazio">${I.check}<b>${S.aba === 'atrasadas' ? 'Ninguém atrasado' : 'Nada por aqui'}</b></div>`}</div>`;
}

function vAjustes() {
  const p = S.cfg.pix || {};
  return `${topo('Ajustes', `Seus dados de cobrança · versão ${VERSAO}`)}
  <section class="card form"><h3>${I.pix} Sua chave Pix</h3><p class="mut">Vai em toda cobrança: o cliente paga pelo QR Code ou pelo "copia e cola", já com o valor certo.</p>
    <div class="row2"><label><span>Tipo da chave</span><select id="pxTipo">${[['cpf', 'CPF'], ['cnpj', 'CNPJ'], ['celular', 'Celular'], ['email', 'E-mail'], ['aleatoria', 'Chave aleatória']].map(([k, t]) => `<option value="${k}" ${p.tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label><span>Chave Pix</span><input id="pxChave" value="${esc(p.chave || '')}" placeholder="Sua chave"></label></div>
    <div class="row2"><label><span>Nome que aparece no Pix</span><input id="pxNome" value="${esc(p.nome || '')}" maxlength="25" placeholder="Nome do titular da conta"></label>
    <label><span>Cidade</span><input id="pxCid" value="${esc(p.cidade || '')}" maxlength="15" placeholder="Pilão Arcado"></label></div>
    <label><span>Seu nome (aparece no cadastro de cliente nas barbearias onde você tem crédito)</span><input id="cfNome" value="${esc(S.cfg.nome || DB.user?.nome || '')}" placeholder="Giliard Hangel"></label>
    <div class="row2"><label><span>Seu WhatsApp (aparece pro cliente)</span><input id="cfZap" value="${esc(telBonito(S.cfg.whatsapp || ''))}" inputmode="tel" placeholder="(74) 9 9999-9999"></label>
    <label><span>Avisar quantos dias antes de vencer</span><input id="cfDias" type="number" min="1" max="15" value="${S.cfg.diasAviso ?? 5}"></label></div>
    <button class="btn pri" data-act="salvarCfg">${I.check}Salvar</button>
    ${p.chave ? `<div class="pix-teste"><div class="qr">${qrSvg(pixCopiaCola({ ...p, valor: 1, txid: 'TESTE', descricao: 'Teste HR Smart' }))}</div><p class="mut">Teste: abra o app do banco e leia este QR de <b>R$ 1,00</b> (não precisa pagar). Confira se aparece o seu nome.</p></div>` : ''}
  </section>
  <section class="card"><h3>${I.bell} Erros dos sistemas</h3><p class="mut">Se um sistema falhar no celular de um cliente, você fica sabendo.</p><button class="btn" data-act="erVer">Ver os erros</button></section>
  <section class="card"><h3>${I.bell} Avisos no celular</h3><p class="mut">${pushLigado() ? `Ligados ${AQUI}. Chegam com o aplicativo fechado e a tela apagada.` : `Desligados ${AQUI}.`}</p><button class="btn" data-act="notifVer">${pushLigado() ? 'Testar os avisos' : 'Ligar avisos'}</button></section>
  <section class="card"><h3>${I.bell} Lembrete dentro do sistema do cliente</h3><p class="mut">Nos clientes ligados a um sistema da HR Smart (ex.: a barbearia), quando a mensalidade estiver perto de vencer ou atrasada, o administrador de lá vê um aviso dentro do próprio sistema, com o QR Code do Pix e o botão "Já paguei". O atendente não vê.</p></section>
  ${instalado() ? '' : `<section class="card"><h3>${I.home} Aplicativo</h3><p class="mut">Instale no celular e no computador pra abrir o HR Smart como aplicativo.</p><button class="btn pri" data-act="instalar">Instalar o HR Smart</button></section>`}
  ${window.HRSom ? `<section class="card"><label class="hr-chave-l"><span><b>Som ao abrir</b><small class="mut" style="display:block">Batida grave na abertura, só neste aparelho</small></span><input type="checkbox" class="hr-chave" data-hrsom ${HRSom.ligado() ? 'checked' : ''}></label></section>` : ''}
  <section class="card"><h3>${I.grid} Datas especiais</h3>${NT.linha()}</section>
  <section class="card"><h3>${I.copy} Cópia de segurança</h3><p class="mut">Baixa clientes, cobranças, lojas da lista e licenças num arquivo só. ${localStorage.getItem('hr_copia') ? `Última neste aparelho: ${dataCurta(localStorage.getItem('hr_copia'))}.` : 'Ainda não baixou neste aparelho.'} Tem dados de clientes: não mande para ninguém.</p><button class="btn" data-act="backup">Baixar cópia agora</button></section>
  <section class="card"><button class="btn ghost" data-act="sair">${I.out}Sair</button><p class="mut ver">HR Smart · Painel versão ${VERSAO}</p></section>`;
}

// ======================================================= FICHAS
function sheet(html, cls = '') { const s = $('#sheet'); s.hidden = false; s.className = cls; s.innerHTML = `<div class="sh-bg" data-act="fechar"></div><div class="sh">${html}</div>`; requestAnimationFrame(() => s.classList.add('on')); }
const sheetAberto = () => !$('#sheet').hidden;
function fechar() { const s = $('#sheet'); s.classList.remove('on'); setTimeout(() => { s.hidden = true; s.innerHTML = ''; }, 180); }
const shTop = (t, s = '') => `<div class="sh-top"><div><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}</div><button class="ib" data-act="fechar">${I.x}</button></div>`;

function abrirCli(id) {
  const cli = S.clientes.find(x => x.id === id); if (!cli) return;
  const cs = S.cobs.filter(c => c.cliente === id && c.status !== 'cancelada').sort((a, b) => b.mes.localeCompare(a.mes));
  const pago = cs.reduce((t, c) => t + recebs(c).reduce((a, p) => a + +p.v, 0), 0), dev = cs.filter(c => status(c).k === 'atrasada').reduce((t, c) => t + aReceberDe(c), 0);
  const cAtual = cs.find(c => credito(c) && !fechado(c));
  sheet(`${shTop(esc(cli.empresa), `${esc(cli.sistema || '')} · ${esc(cli.nome || '')}`)}
    <div class="fc-top">${avCli(cli, 'xl')}<div class="fc-k"><span><small>Mensalidade</small><b>${deGraca(cli) ? 'De graça' : cli.plano ? valorTxt({ valor: +cli.plano.valor || 0, permuta: cli.plano.permuta, permutaValor: cli.plano.permutaValor }) : '—'}</b></span><span><small>Já pagou</small><b class="ok">${brl(pago)}</b></span><span><small>Devendo</small><b class="${dev ? 'neg' : ''}">${brl(dev)}</b></span>${cAtual ? `<span><small>Crédito livre (${MES[+cAtual.mes.slice(5) - 1]})</small><b class="${saldoCred(cAtual) < 0 ? 'neg' : ''}">${brl(saldoCred(cAtual))}</b></span>` : ''}</div></div>
    ${blocoApp(cli)}
    <div class="fc-info">
      ${cli.whatsapp ? `<a class="fi" href="${waLink(cli.whatsapp, `Oi, ${(cli.nome || '').split(' ')[0]}! Aqui é o Hangel, da HR Smart.`)}" target="_blank">${I.wa}<span><small>WhatsApp</small><b>${esc(telBonito(cli.whatsapp))}</b></span></a>` : ''}
      <div class="fi">${I.cash}<span><small>Vencimento</small><b>Todo dia ${cli.plano?.dia || '—'}</b></span></div>
      <div class="fi">${I.home}<span><small>Cliente desde</small><b>${cli.inicio ? mesNome(cli.inicio, 1) : '—'}</b></span></div>
      ${cli.implantacao ? `<div class="fi">${I.check}<span><small>Implantação</small><b>${cli.implantacao}</b></span></div>` : ''}
      ${cli.bid ? `<div class="fi">${I.bell}<span><small>Lembrete no app</small><b>Ligado (${esc(cli.bid)})</b></span></div>` : ''}
    </div>
    ${/Pedido Certo/i.test(cli.sistema || '') ? `<button class="btn full ghost" data-act="chavePC" data-id="${cli.id}">${I.bell}Código HR Smart da loja</button>` : ''}
    ${cli.email ? `<p class="mut">Gmail do dono: ${esc(cli.email)}</p>` : ''}${cli.status === 'teste' ? `<p>${CV.chipT(cli)}</p>` : ''}${CV.blocoLoja(cli)}${cli.respostas ? `<button class="btn full ghost" data-act="cvResp" data-id="${cli.id}">O que ele respondeu na conversa</button>` : ''}
    ${cli.obs ? `<p class="obs">${esc(cli.obs)}</p>` : ''}
    ${(cli.links || []).length ? `<h4>Sites e apps</h4><div class="lk-l">${cli.links.map(l => linkBtn(l)).join('')}</div>` : ''}
    <h4>Cobranças</h4><div class="lista">${cs.map(c => `<button class="lc-i" data-act="abrirCob" data-id="${c.id}"><span><b>${c.avulsa ? esc(nomeCob(c)) : mesNome(c.mes, 1)}</b><small>vence ${dataCurta(c.venc)}${c.pagoEm ? ` · pago ${dataCurta(c.pagoEm)} · ${FORMAS[c.forma] || ''}` : ''}${credito(c) ? ` · usou ${brl(usado(c))} de ${brl(credito(c))}` : ''}</small></span><em class="lc-v">${valorTxt(c)}</em>${chip(c)}</button>`).join('') || '<p class="mut">Nenhuma ainda.</p>'}</div>
    <div class="sh-foot"><button class="btn" data-act="editCli" data-id="${id}">${I.edit}Editar</button><button class="btn" data-act="novaCob" data-cli="${id}">${I.plus}Cobrança avulsa</button>${cs.find(aberta) ? `<button class="btn pri" data-act="abrirCob" data-id="${cs.filter(aberta).sort((a, b) => a.venc.localeCompare(b.venc))[0].id}">${I.pix}Cobrar</button>` : ''}</div>`, 'larga');
}

function formCli(cli) {
  const p = cli?.plano || {};
  sheet(`${shTop(cli?.id ? 'Editar cliente' : 'Novo cliente', 'Os dados da empresa e quanto ela paga por mês')}
    <div class="form">
      <div class="row2"><label><span>Empresa</span><input id="fEmp" value="${esc(cli?.empresa || '')}" placeholder="Ex.: Bittencourtt Barbershop"></label><label><span>Responsável</span><input id="fNome" value="${esc(cli?.nome || '')}" placeholder="Ex.: Hugo Bittencourtt"></label></div>
      <div class="row2"><label><span>WhatsApp</span><input id="fZap" inputmode="tel" value="${esc(telBonito(cli?.whatsapp || ''))}" placeholder="(74) 9 9999-9999"></label><label><span>Cidade</span><input id="fCid" value="${esc(cli?.cidade || 'Pilão Arcado')}"></label></div>
      <div class="row2"><label><span>Sistema</span><select id="fSis" data-in="sugere">${SISTEMAS.map(s => `<option ${cli?.sistema === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label><span>Situação</span><select id="fSt">${[['ativo', 'Ativo'], ['teste', 'Em teste grátis'], ['pausado', 'Pausado'], ['cancelado', 'Cancelado']].map(([k, t]) => `<option value="${k}" ${(cli?.status || 'ativo') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <h4>Mensalidade <small class="mut" id="fSug">${sugTxt(cli?.sistema || SISTEMAS[0])}</small></h4>
      <div class="row3"><label><span>Valor em dinheiro (R$)</span><input id="fVal" type="number" step="0.01" min="0" value="${p.valor ?? ''}" placeholder="99"></label><label><span>Vence todo dia</span><input id="fDia" type="number" min="1" max="31" value="${p.dia || 10}"></label><label><span>Cliente desde</span><input id="fIni" type="month" value="${cli?.inicio || hoje().slice(0, 7)}"></label></div>
      <h4>Crédito em serviços (permuta) · opcional</h4><p class="mut sm-t">Ex.: R$ 80 por mês em cortes na barbearia. Se você usar menos, ele te paga a diferença no fim do mês; se usar mais, você paga pra ele.</p>
      <div class="row3"><label><span>Crédito por mês (R$)</span><input id="fPermV" type="number" step="0.01" min="0" value="${p.permutaValor ?? ''}" placeholder="80"></label><label><span>Cada uso vale (R$)</span><input id="fPermU" type="number" step="0.01" min="0" value="${p.permutaUnit ?? ''}" placeholder="40"></label><label><span>O que é</span><input id="fPerm" value="${esc(p.permuta || '')}" placeholder="Corte, barba e sobrancelha"></label></div>
      <div class="row2"><label><span>Implantação</span><input id="fImp" value="${esc(cli?.implantacao || '')}" placeholder="Ex.: Grátis (promoção)"></label><label><span>Código no sistema (lembrete no app)</span><input id="fBid" value="${esc(cli?.bid || '')}" placeholder="Ex.: bittencourtt"></label></div>
      <label><span>Logo da empresa</span><div class="cf-up">${logoCli(cli) ? `<img class="av lg logo" src="${esc(logoCli(cli))}" alt="">` : ''}<label class="btn sm">${I.plus}${logoCli(cli) ? 'Trocar' : 'Escolher'} imagem<input type="file" accept="image/*" data-in="cliLogo" hidden></label><small class="mut">${cli?.bid ? 'Também aparece no sistema dele quando você configurar em Apps' : ''}</small></div></label>
      <label><span>Sites e apps do cliente (um por linha: nome e link)</span><textarea id="fLinks" rows="4" placeholder="Loja: https://...&#10;Painel: https://...">${esc((cli?.links || []).map(l => `${l.nome}: ${l.url}`).join('\n'))}</textarea><small class="mut">Só pra abrir daqui e ver se está no ar. Não muda nada nem o login dos sites deles.</small></label>
      <label><span>Observações</span><textarea id="fObs" rows="2" placeholder="Combinados, preço garantido até…">${esc(cli?.obs || '')}</textarea></label>
    </div>
    <div class="sh-foot">${cli?.id ? `<button class="btn ghost" data-act="abrirCli" data-id="${cli.id}">Voltar</button>` : ''}<button class="btn pri" data-act="salvarCli" data-id="${cli?.id || ''}">${I.check}Salvar cliente</button></div>`, 'larga');
}

function abrirCob(id) {
  S._cobAberta = id; carregarUsosApp();
  const c = S.cobs.find(x => x.id === id); if (!c) return; const cli = cliDe(c) || {}, px = pixDe(c), cr = credito(c), sd = saldoCred(c), fd = faltaDin(c), ac = acertoPend(c);
  const pagoTotal = (c.valorPago || 0) + (c.acertoEm && sd > 0 ? sd : 0);
  const cred = cr ? `<div class="cred">
      <div class="cr-top"><b>${I.cut} Crédito na barbearia · ${MES_LONGO[+c.mes.slice(5) - 1]}</b>${fechado(c) ? '<i class="chip cancelada">mês fechado</i>' : '<i class="chip credito">em andamento</i>'}</div>
      <div class="cr-bar"><i style="width:${Math.min(100, usado(c) / cr * 100)}%" class="${sd < 0 ? 'neg' : ''}"></i></div>
      <div class="cr-k"><span><small>Crédito</small><b>${brl(cr)}</b></span><span><small>Usado</small><b>${brl(usado(c))}</b></span><span><small>${sd >= 0 ? 'Sobra' : 'Passou'}</small><b class="${sd < 0 ? 'neg' : 'ok'}">${brl(Math.abs(sd))}</b></span></div>
      <div class="usos">${usosDe(c).map(u => `<div class="uso ${u.app ? 'app' : ''}"><span>${dataCurta(u.em)}</span><b>${esc(u.desc || 'Corte')}${u.app ? `<small>lançado no balcão${u.por ? ' · ' + esc(u.por) : ''}</small>` : ''}</b><em>${brl(u.valor)}</em>${u.app || (fechado(c) && c.acertoEm) ? '' : `<button class="ib sm" data-act="usoDel" data-id="${c.id}" data-i="${(c.usos || []).indexOf(u)}">${I.x}</button>`}</div>`).join('') || '<p class="mut sm-t">Nenhum uso ainda neste mês.</p>'}</div>
      ${c.acertoEm ? '' : `<button class="btn sm" data-act="usoAdd" data-id="${c.id}">${I.plus}Usei o crédito (corte, perfume…)</button>`}
      <p class="cr-res ${sd > 0 ? '' : sd < 0 ? 'neg' : 'ok'}">${c.acertoEm ? `Acerto feito em ${dataCurta(c.acertoEm)}${sd ? ` (${brl(Math.abs(sd))})` : ''}` : sd > 0 ? `${fechado(c) ? 'Fechou o mês: ' : 'Se o mês fechar assim, '}<b>${esc((cli.nome || cli.empresa).split(' ')[0])} te paga ${brl(sd)}</b> do crédito que sobrou` : sd < 0 ? `Passou do crédito: <b>você paga ${brl(-sd)}</b> pra ${esc((cli.nome || cli.empresa).split(' ')[0])}` : 'Usou o crédito certinho: nada a acertar'}</p>
      ${!fechado(c) ? `<button class="btn sm ghost" data-act="fecharMes" data-id="${c.id}">Fechar o crédito do mês agora</button>` : ''}
    </div>` : '';
  sheet(`${shTop(esc(nomeCob(c, 1)), esc(cli.empresa))}
    <div class="fatura">
      <div class="ft-top"><div class="marca">HR<span>Smart</span></div><div class="ft-st">${chip(c)}</div></div>
      <div class="ft-l"><span>Cliente</span><b>${esc(cli.empresa)}</b></div>
      <div class="ft-l"><span>Referente a</span><b>${c.avulsa ? esc(nomeCob(c)) : `Sistema ${esc((cli.sistema || '').toLowerCase())} · ${mesNome(c.mes, 1)}`}</b></div>
      <div class="ft-l"><span>Vencimento</span><b>${parseYmd(c.venc).toLocaleDateString('pt-BR')}</b></div>
      <div class="ft-l"><span>${c.avulsa ? 'Valor' : 'Mensalidade em dinheiro'}</span><b>${brl(c.valor)} ${c.valor > 0 ? (c.pagoEm ? '<i class="chip paga">paga</i>' : '') : ''}</b></div>
      ${cr ? `<div class="ft-l"><span>Crédito em serviços</span><b>${brl(cr)} por mês</b></div>` : ''}
      ${ac && sd > 0 ? `<div class="ft-l"><span>Crédito que sobrou (acerto)</span><b>${brl(sd)}</b></div>` : ''}
      <div class="ft-v"><span>${fd + (ac && sd > 0 ? sd : 0) > 0 ? 'Valor a pagar' : 'Pago'}</span><b>${brl(fd + (ac && sd > 0 ? sd : 0) || pagoTotal)}</b></div>
      ${aReceberDe(c) > 0 ? (px ? `<div class="ft-pix"><div class="qr">${qrSvg(px)}</div><div><b>Pague com Pix</b><p>Abra o app do banco, escolha Pix → Ler QR Code, ou use o "copia e cola":</p><code>${esc(px)}</code><button class="btn sm" data-act="copiarPix" data-id="${c.id}">${I.copy}Copiar Pix copia e cola</button></div></div>` : `<p class="aviso">Cadastre sua chave Pix em Ajustes pra cobrança sair com QR Code.</p>`) : ''}
      ${c.pagoEm ? `<p class="mut">Recebido em ${dataCurta(c.pagoEm)} · ${FORMAS[c.forma] || ''}</p>` : ''}
    </div>
    ${cred}
    ${avisou(c) && fd ? `<button class="btn sm" data-act="naoCaiu" data-id="${c.id}">Conferi e o pagamento não caiu: lembrar de novo</button>` : ''}
    ${cli.bid && !c.avulsa ? `<label class="tg-l"><input type="checkbox" data-in="lembrete" data-id="${c.id}" ${c.lembreteApp !== false ? 'checked' : ''}><span><b>Lembrete dentro do sistema dele</b><small>O administrador vê a mensalidade e o Pix no próprio sistema${avisou(c) ? ' · <b class="ok">ele avisou pelo sistema que já pagou: confira no banco</b>' : ''}</small></span></label>` : ''}
    <div class="sh-foot col">
      ${aReceberDe(c) > 0 ? `<button class="btn wa" data-act="cobrar" data-id="${c.id}">${I.wa}Mandar cobrança no WhatsApp</button>` : ''}
      ${fd ? `<button class="btn ok" data-act="receber" data-id="${c.id}">${I.check}Recebi</button>` : ''}
      ${ac ? (sd > 0 ? `<button class="btn ok" data-act="acerto" data-id="${c.id}">${I.check}Recebi o acerto de ${brl(sd)}</button>` : `<button class="btn" data-act="acerto" data-id="${c.id}">${I.check}Paguei a diferença de ${brl(-sd)}</button>`) : ''}
      ${!aberta(c) && c.pagoEm && cli.whatsapp ? `<button class="btn wa" data-act="recibo" data-id="${c.id}">${I.wa}Mandar recibo no WhatsApp</button>` : ''}
      ${c.pagoEm || c.acertoEm ? `<button class="btn ghost" data-act="desfazer" data-id="${c.id}">Desfazer pagamento</button>` : ''}
      ${!c.pagoEm && !c.valorPago && !c.acertoEm ? `<button class="btn ghost" data-act="mudarCob" data-id="${c.id}">${I.edit}Mudar valor, vencimento ou cancelar</button>` : ''}
      <button class="btn ghost sm" data-act="imprimir">${I.print}Imprimir / salvar PDF</button>
    </div>`, 'larga cob');
}

// ======================================================= AÇÕES
const ACT = {}, IN = {};
ACT.entrar = async () => { try { await DB.login(); } catch (e) { toast('Não foi possível entrar: ' + (e.code || e.message), 'erro'); } };
ACT.sair = () => DB.modo === 'demo' ? (location.href = './') : DB.logout();
ACT.sexta = () => S.sexta?.abrir();
ACT.ir = el => { S.view = el.dataset.v; fechar(); render(); scrollTo(0, 0); $('#view').scrollTop = 0; };
// Resolvido: escreve o que mudou; o cliente vê um card "Tá resolvido" dentro do sistema dele
ACT.pedOk = el => {
  const x = (S.peds || []).find(p => p.id === el.dataset.id); if (!x) return;
  const sug = x.tipo === 'desligar' ? 'Pronto! Agora você liga e desliga isso em Ajustes › Funções do sistema.' : x.tipo === 'funcao' ? 'Pronto! A função nova já está no seu sistema.' : 'Pronto! Ajustamos do jeito que você pediu.';
  sheet(`${shTop('Resolver pedido', esc(x.loja || x.bid))}<div class="form"><p class="mut" style="margin:0 0 10px">"${esc(x.texto || '')}"</p>
    <label><span>Título do aviso</span><input id="rTit" maxlength="60" value="Atendemos seu pedido"></label>
    <label><span>O que mudou e onde achar (aparece pro cliente)</span><textarea id="rTxt" rows="4" maxlength="400">${esc(sug)}</textarea></label>
    <label><span>Abrir qual tela no botão "Ver agora"</span><select id="rIr"><option value="">Nenhuma</option><option value="ajustes" ${x.tipo === 'desligar' ? 'selected' : ''}>Ajustes › Funções do sistema</option><option value="vender">Caixa / Vender</option><option value="relatorios">Relatórios</option><option value="produtos">Produtos</option>${x.sistema === 'unhas' ? [['hoje', 'Hoje'], ['agenda', 'Agenda'], ['clientes', 'Clientes'], ['caixa', 'Caixa'], ['servicos', 'Serviços'], ['galeria', 'Minhas fotos'], ['atendente', 'Atendente'], ['numeros', 'Números']].map(([k, t]) => `<option value="${k}">${t}</option>`).join('') : ''}</select></label>
    ${fotosPed(x.id).length ? '<label class="chk" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="rApaga" checked><span>Apagar as fotos do pedido depois de enviar</span></label>' : ''}
    <button class="btn pri full" data-act="pedResolver" data-id="${x.id}">Enviar pro cliente</button></div>`);
};
ACT.pedResolver = async el => {
  const apaga = $('#rApaga')?.checked, tit = $('#rTit').value.trim() || 'Atendemos seu pedido', txt = $('#rTxt').value.trim(), ir = $('#rIr').value;
  if (txt.length < 3) return toast('Escreva o que mudou', 'erro');
  try { await DB.set('/hrsm_pedidos', el.dataset.id, { status: 'resolvido', resolvidoEm: new Date().toISOString(), resposta: txt.slice(0, 400), respostaTitulo: tit.slice(0, 60), ir }, true); fechar(); toast('Enviado: o cliente vai ver o aviso no sistema', 'ok');
    if (DB.modo === 'firebase') DB.token().then(t => fetch(AVISOS_HR + '/hr/resposta', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: el.dataset.id, idToken: t }) })).catch(() => { });
    if (apaga) for (const e of fotosPed(el.dataset.id)) await apagarDeVez(e); }
  catch (e) { toast('Não salvou: ' + (e.message || e), 'erro'); }
};
// Notificação mesmo com o painel fechado: inscreve este aparelho no serviço de avisos da HR Smart (só admin)
const AVISOS_HR = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev';
const temPush = () => 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator, iosSolto = () => /iP(hone|ad|od)/.test(navigator.userAgent) && !navigator.standalone;
const pushLigado = () => temPush() && Notification.permission === 'granted' && !!localStorage.getItem('hr_push');
async function inscreve() {   // liga este celular no servidor; repetir não duplica
  const reg = await navigator.serviceWorker.ready, { chave } = await (await fetch(AVISOS_HR + '/chave')).json(), u8 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
  const nova = () => reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(chave) });
  const manda = async sub => { const res = await fetch(AVISOS_HR + '/hr/inscrever', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: await DB.token(), sub: sub.toJSON() }) }), j = await res.json().catch(() => ({})); if (!res.ok) throw new Error(j.erro || 'HTTP ' + res.status); return j; };
  let sub = (await reg.pushManager.getSubscription()) || await nova();
  if ((await manda(sub)).morta) { await sub.unsubscribe(); sub = await nova(); if ((await manda(sub)).morta) { localStorage.removeItem('hr_push'); throw new Error('o navegador não deu um endereço novo'); } }
  localStorage.setItem('hr_push', String(Date.now()));
}
ACT.notifOn = async () => {
  if (DB.modo !== 'firebase') return toast('Na demonstração os avisos não ligam');
  if (iosSolto()) return toast('No iPhone, primeiro coloque o painel na Tela de Início', 'erro'); if (!temPush()) return toast('Este navegador não recebe avisos. Use o Chrome', 'erro');
  try { if (await Notification.requestPermission() !== 'granted') { toast('A notificação está bloqueada. Libere nas configurações do celular, em Notificações', 'erro'); return render(); } await inscreve(); render(); notifPronto(); }
  catch (e) { console.warn(e); toast('Não ligou: ' + (e.message || e), 'erro'); render(); }
};
const notifPronto = () => sheet(`${shTop('Avisos ligados', AQUI[0].toUpperCase() + AQUI.slice(1))}<p>Vamos conferir. Toque no botão, feche o aplicativo e apague a tela. O aviso chega em 15 segundos.</p><div class="sh-foot col"><button class="btn pri" data-act="notifTeste">Testar com a tela apagada</button><button class="btn ghost" data-act="fechar">Agora não</button></div>
  <details class="card"><summary>Não chegou ou não tocou?</summary><p class="mut">Tire o celular do silencioso e do Não perturbe.</p><p class="mut">Nas configurações do celular, em Aplicativos, abra o HR Smart (ou o Chrome), libere Notificações e deixe a Bateria sem restrição.</p></details>`);
ACT.notifTeste = async el => { el.disabled = true; try { const r = await fetch(AVISOS_HR + '/hr/teste', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: await DB.token(), espera: 1 }) }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro || 'HTTP ' + r.status); toast('Pode fechar e apagar a tela agora. Chega em 15 segundos', 'ok'); } catch (e) { toast('Não testou: ' + (e.message || e), 'erro'); } el.disabled = false; };
ACT.notifVer = () => pushLigado() ? notifPronto() : ACT.notifOn();
// aviso já ligado: confere a inscrição ao abrir (no máximo 1 vez por minuto), porque o navegador às vezes troca o endereço dela
const renovaPush = () => { if (DB.modo === 'firebase' && pushLigado() && Date.now() - (+localStorage.getItem('hr_push') || 0) > 6e4) inscreve().catch(e => { console.warn('aviso', e); if (S.view === 'inicio' && !pushLigado() && !sheetAberto()) render(); }); };
const AQUI = matchMedia('(pointer: coarse)').matches ? 'neste celular' : 'neste computador';
const blocoAvisos = () => pushLigado() || !('Notification' in window) && !iosSolto() ? '' : `<section class="card av-lig"><div><b>Ligue os avisos ${AQUI}</b><p class="mut">${iosSolto() ? 'No iPhone: toque em Compartilhar, depois em Adicionar à Tela de Início, e abra o painel por lá.' : 'Cliente se cadastrou ou pediu algo? O celular avisa com o aplicativo fechado e a tela apagada.'}</p></div>${iosSolto() ? '' : `<button class="btn pri" data-act="notifOn">${I.bell}Ligar avisos</button>`}</section>`;
// Pedido Certo não tem login: o código (código da loja + chave) deixa ele mandar pedido pro painel e ver o "Tá resolvido"
ACT.chavePC = async el => {
  const cli = S.clientes.find(x => x.id === el.dataset.id); if (!cli) return;
  const bid = cli.bid || cli.id, chave = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, '0')).join('');
  try { await DB.set('/hrsm_chaves', chave, { bid, loja: cli.empresa || '', criadoEm: new Date().toISOString() }, false); }
  catch (e) { return toast('Não salvou: ' + (e.message || e), 'erro'); }
  sheet(`${shTop('Código HR Smart', esc(cli.empresa || ''))}<div class="form"><p class="mut">No Pedido Certo da loja: <b>Configurações › Funções do sistema › Código HR Smart da loja</b>. Digite os dois:</p>
    <label><span>Código da loja</span><input readonly value="${esc(bid)}" onclick="this.select()"></label><label><span>Chave</span><input readonly value="${chave}" onclick="this.select()"></label>
    <p class="mut sm-t">Com isso o dono manda pedidos pra você e vê o aviso "Tá resolvido". Não mande a chave por grupo nem poste em lugar público.</p></div>`);
};
ACT.fechar = fechar;
ACT.aba = el => { S.aba = el.dataset.a; render(); };
IN.busca = el => { S.busca = el.value; const p = el.selectionStart; render(); const n = $('.busca'); n.focus(); n.setSelectionRange(p, p); };
ACT.abrirCli = el => abrirCli(el.dataset.id);
// Aplicativo do cliente, dentro da ficha: sem link ainda (gera com um toque), convite esperando, ou já usando (link para instalar de novo)
const GERA = { 'Barbearia': 'novoLink', 'Mercadinho': 'novoLinkMerc', 'Marmoraria': 'novoLinkMarm', 'Ateliê de costura': 'novoLinkAtl', 'Fotos na nuvem': 'novoLinkFot', 'Estúdio de unhas': 'novoLinkUnhas', 'Sobrancelhas e cílios': 'novoLinkUnhas', 'Estúdio completo': 'novoLinkUnhas' };
const nomeIgual = (a, b) => !!slugB(a) && slugB(a) === slugB(b);
const appDe = cli => { const l = todosApps(), u = (S.convites || []).find(c => c.usado && (c.cliente === cli.id || nomeIgual(c.empresa, cli.empresa)))?.bid; return l.find(a => a.b.id === cli.bid) || l.find(a => !a.cli && (a.b.id === u || nomeIgual(a.b.nome, cli.empresa))); };
const convDe = cli => (S.convites || []).filter(c => !c.usado && !c.cancelado && (c.cliente === cli.id || (cli.bid && c.bid === cli.bid) || nomeIgual(c.empresa, cli.empresa))).sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''))[0];
const linkApp = (f, b) => f === 'ests' ? linkReal(b) : new URL({ bars: '../barbearia/', mercs: '../mercadinho/', marms: '../marmoraria/', atls: atlGeral(b) ? '../fotos/' : '../atelie/' }[f], BASE()).href;
const msgApp = (cli, u) => `Oi${cli.nome ? ', ' + cli.nome.split(' ')[0] : ''}! Aqui é o Hangel, da *HR Smart*.\n\nPara colocar o aplicativo do *${cli.empresa}* no celular:\n\n1. Abra este link: ${u}\n2. Toque em instalar, a tela mostra onde\n3. Abra pelo ícone novo e entre com o mesmo e-mail de antes`;
function blocoApp(cli) {
  const g = GERA[cli.sistema], a = appDe(cli), c = a ? null : convDe(cli); if (!g && !a && !c) return '';
  const cx = (t, st, corpo) => `<section class="card ap-cx"><h4>${I.grid}Aplicativo${st}</h4><p>${t}</p>${corpo}</section>`, link = u => `<div class="link-box"><code>${esc(u.replace(/^https?:\/\//, ''))}</code></div>`;
  if (a) { const u = linkApp(a.f, a.b.id); return cx('Já está criado. Mande este link para instalar em outro celular ou de novo.', `<i class="chip ${a.l?.bloqueado ? 'atrasada' : 'paga'}">${a.l?.bloqueado ? 'Suspenso' : 'Em uso'}</i>`, `${link(u)}<div class="ap-b"><button class="btn wa" data-act="appZap" data-id="${esc(cli.id)}">${I.wa}Mandar</button><button class="btn" data-act="appCopia" data-u="${esc(u)}">${I.copy}Copiar</button></div>${FAM[a.f].pag(a.b.id).filter(([t]) => /Site|Página|Catálogo/.test(t)).map(([t, l]) => `<a class="btn full ghost" target="_blank" rel="noopener" href="${esc(l)}">${t}</a>`).join('')}`); }
  if (c) { const v = stConv(c).k === 'atrasada', u = linkConvite(c.id, c.tipo); return v ? cx('O link venceu antes de ser usado.', '<i class="chip atrasada">Venceu</i>', `<button class="btn pri full" data-act="appRenova" data-c="${esc(c.id)}" data-id="${esc(cli.id)}">Renovar por 60 dias</button>`)
    : cx(`O link está pronto e ainda não foi usado. ${c.email ? `Só funciona com ${esc(c.email)}.` : 'Vale para a primeira pessoa que abrir.'}`, '<i class="chip vence">Esperando</i>', `${link(u)}<div class="ap-b"><button class="btn wa" data-act="enviarLink" data-id="${esc(c.id)}">${I.wa}Mandar</button><button class="btn" data-act="appCopia" data-u="${esc(u)}">${I.copy}Copiar</button></div><button class="btn full ghost" data-act="editarLink" data-id="${esc(c.id)}">Mudar dados do link</button>`); }
  const direto = !['novoLink', 'novoLinkMerc'].includes(g);
  return cx(direto ? 'Ainda não tem link. Ele sai com os dados desta ficha e já instala o aplicativo.' : 'Ainda não tem link. Confira a configuração e gere.', '', `<button class="btn pri full" data-act="appGera" data-id="${esc(cli.id)}">Gerar o link do aplicativo</button>`);
}
ACT.appCopia = async el => { try { await navigator.clipboard.writeText(el.dataset.u); toast('Link copiado', 'ok'); } catch { toast('Não deu para copiar', 'erro'); } };
ACT.appZap = el => { const cli = S.clientes.find(c => c.id === el.dataset.id), a = cli && appDe(cli); if (!a) return; const m = msgApp(cli, linkApp(a.f, a.b.id)); open(cli.whatsapp ? waLink(cli.whatsapp, m) : 'https://wa.me/?text=' + encodeURIComponent(m), '_blank'); };
ACT.appRenova = async el => { el.disabled = true; try { await DB.set('/convites', el.dataset.c, { validoAte: addDays(hoje(), 60) }, true); toast('Link renovado', 'ok'); setTimeout(() => abrirCli(el.dataset.id), 200); } catch (e) { el.disabled = false; toast('Não renovou: ' + (e.code || e.message), 'erro'); } };
ACT.appGera = async el => {
  const cli = S.clientes.find(c => c.id === el.dataset.id), g = cli && GERA[cli.sistema]; if (!g) return; if (['novoLink', 'novoLinkMerc'].includes(g)) return ACT[g]({ dataset: { cli: cli.id } });
  if (!navigator.onLine && DB.modo !== 'demo') return toast('Sem internet para gerar o link', 'erro'); el.disabled = true; el.textContent = 'Gerando…';
  const logo = g === 'novoLinkAtl' ? await CV.logoDaConversa(cli).catch(e => (console.warn('logo da conversa', e), '')) : ''; ACT[g]({ dataset: { cli: cli.id } });
  if (logo && CMA) try { await marcaAtl(await (await fetch(logo)).blob()); } catch (e) { console.warn('logo da conversa', e); }
  const b = $(`[data-act=${g.replace('novoLink', 'criarLink')}]`); if (b) await ACT[b.dataset.act](b);
};
ACT.novoCli = () => { S._cliLogo = null; formCli(null); };
IN.cliLogo = el => { const f = el.files?.[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image(); im.onload = () => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), k = Math.max(n / im.width, n / im.height); x.drawImage(im, (n - im.width * k) / 2, (n - im.height * k) / 2, im.width * k, im.height * k); URL.revokeObjectURL(url); S._cliLogo = c.toDataURL('image/jpeg', 0.88); const box = el.closest('.cf-up'); box.querySelector('img')?.remove(); box.insertAdjacentHTML('afterbegin', `<img class="av lg logo" src="${S._cliLogo}" alt="">`); }; im.src = url; };
ACT.editCli = el => (S._cliLogo = null, formCli(S.clientes.find(x => x.id === el.dataset.id)));
ACT.abrirCob = el => abrirCob(el.dataset.id);
// "Loja: https://..." por linha → [{nome, url}]
function lerLinks(t) {
  return t.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)[:\-–]?\s*(https?:\/\/\S+)$/i) || l.match(/^(.*?)[:\-–]\s*((?:[\w-]+\.)+[a-z]{2,}\S*)$/i); if (!m) return null; const url = /^https?:/i.test(m[2]) ? m[2] : 'https://' + m[2]; return { nome: (m[1] || '').replace(/[:\-–\s]+$/, '').trim() || new URL(url).hostname, url }; }).filter(Boolean).slice(0, 12);
}
ACT.salvarCli = async el => {
  const emp = $('#fEmp').value.trim(); if (!emp) return toast('Informe o nome da empresa', 'erro');
  const id = el.dataset.id || novoId(), velho = S.clientes.find(x => x.id === id);
  const d = { empresa: emp, nome: $('#fNome').value.trim(), whatsapp: telLimpo($('#fZap').value), cidade: $('#fCid').value.trim(), sistema: $('#fSis').value, status: $('#fSt').value, inicio: $('#fIni').value || hoje().slice(0, 7),
    plano: { valor: +$('#fVal').value || 0, dia: Math.min(31, Math.max(1, +$('#fDia').value || 10)), permuta: $('#fPerm').value.trim(), permutaValor: +$('#fPermV').value || 0, permutaUnit: +$('#fPermU').value || 0 },
    ...(S._cliLogo ? { logo: S._cliLogo } : {}), implantacao: $('#fImp').value.trim(), bid: $('#fBid').value.trim().toLowerCase(), obs: $('#fObs').value.trim(), links: lerLinks($('#fLinks')?.value || ''), ...(velho ? {} : { criadoEm: new Date().toISOString() }) };
  // voltou depois de pausado ou cancelado: os meses parados não viram dívida
  if (velho && velho.status !== 'ativo' && d.status === 'ativo') { const ult = S.cobs.filter(c => c.cliente === id && !c.avulsa).map(c => c.mes).sort().pop(); if (ult) d.pausas = [...(velho.pausas || []), { de: ult, ate: hoje().slice(0, 7) }]; }
  await DB.set('/hrsm_clientes', id, d, true);
  // ajusta as cobranças em aberto que ainda não foram pagas com o valor novo
  if (velho) { const ops = S.cobs.filter(c => c.cliente === id && !c.avulsa && !c.mudada && aberta(c) && !c.pagoEm && !c.valorPago).map(c => ({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { valor: d.plano.valor, permuta: d.plano.permuta, permutaValor: d.plano.permutaValor, permutaUnit: d.plano.permutaUnit, venc: vencDe(d, c.mes) }, merge: true })); if (ops.length) await DB.batch(ops); }
  await gerarCobrancas(); toast('Cliente salvo', 'ok');
  setTimeout(() => { sincLicenca({ ...d, id }); abrirCli(id); }, 150);
};
function msgCobranca(c) {
  const cli = cliDe(c) || {}, falta = aReceberDe(c), s = status(c), px = pixDe(c), pn = (cli.nome || '').split(' ')[0], sd = saldoCred(c);
  if (!faltaDin(c) && acertoPend(c) && sd > 0) return `Oi, ${pn || 'tudo bem'}! 👋 Aqui é o Hangel, da *HR Smart*.\n\nFechando o crédito de *${mesNome(c.mes, 1)}* na barbearia: eram ${brl(credito(c))} e usei ${brl(usado(c))}${usosDe(c).length ? ` (${usosDe(c).map(u => dataCurta(u.em)).join(', ')})` : ''}.\n\n💰 *Sobrou ${brl(sd)}*, que fica pra acertar comigo.${px ? `\n\nPix copia e cola:\n\n${px}` : ''}\n\nObrigado pela parceria! 🤝`;
  return `Oi, ${pn || 'tudo bem'}! 👋 Aqui é o Hangel, da *HR Smart*.\n\n${s.k === 'atrasada' ? `${c.avulsa ? `O pagamento de *${c.desc}*` : `A mensalidade do sistema de *${mesNome(c.mes, 1)}*`} venceu dia ${dataCurta(c.venc)} e ainda está em aberto.` : `Passando pra lembrar ${c.avulsa ? `do pagamento de *${c.desc}*` : `da mensalidade do sistema de *${mesNome(c.mes, 1)}*`}, que vence ${s.k === 'hoje' ? '*hoje*' : `dia *${dataCurta(c.venc)}*`}.`}\n\n💰 *Valor: ${brl(falta)}*${credito(c) ? `\n✂️ Crédito na barbearia: ${brl(credito(c))} por mês` : ''}\n\n${px ? `Pra pagar é só copiar o Pix abaixo e colar no app do banco (Pix → Copia e Cola):\n\n${px}` : ''}\n\nQualquer dúvida é só chamar. Obrigado pela parceria! 🤝`;
}
ACT.cobrar = async el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c); if (!cli?.whatsapp) return toast('Cadastre o WhatsApp do cliente', 'erro');
  open(waLink(cli.whatsapp, msgCobranca(c)), '_blank');
  await DB.set('/hrsm_cobrancas', c.id, { enviadoEm: new Date().toISOString(), envios: (c.envios || 0) + 1 }, true);
};
ACT.copiarPix = async el => { const c = S.cobs.find(x => x.id === el.dataset.id); try { await navigator.clipboard.writeText(pixDe(c)); toast('Pix copiado', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
ACT.receber = el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c) || {}, falta = faltaDin(c);
  sheet(`${shTop('Recebi o pagamento', `${esc(cli.empresa)} · ${esc(nomeCob(c))}`)}
    ${credito(c) ? `<div class="rec-cred"><p>Foi pago com <b>perfume, corte ou outro produto</b> da loja dele? Lance no crédito:</p><button class="btn pri" data-act="usoAdd" data-id="${c.id}">${I.plus}Usei o crédito</button></div><p class="mut rec-ou">ou, se recebeu em dinheiro:</p>` : ''}
    <div class="form"><div class="row2"><label><span>Valor recebido (R$)</span><input id="rVal" type="number" step="0.01" value="${falta.toFixed(2)}"></label><label><span>Data</span><input id="rData" type="date" value="${hoje()}"></label></div>
    <label><span>Forma</span></label><div class="pays">${Object.entries(FORMAS).filter(([k]) => k !== 'permuta').map(([k, t], i) => `<button class="${i === 0 ? 'on' : ''}" data-act="forma" data-f="${k}">${t}</button>`).join('')}</div>
</div>
    <div class="sh-foot"><button class="btn ghost" data-act="abrirCob" data-id="${c.id}">Voltar</button><button class="btn ok" data-act="confReceber" data-id="${c.id}">${I.check}Confirmar</button></div>`);
  S._forma = 'pix';
};
ACT.forma = el => { S._forma = el.dataset.f; el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); };
ACT.confReceber = async el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), v = +$('#rVal').value || 0, total = (c.valorPago || 0) + v, quitou = total >= c.valor - 0.009;
  const d = { valorPago: Math.round(total * 100) / 100, forma: S._forma, ...(quitou ? { pagoEm: $('#rData').value || hoje() } : {}), pagamentos: [...(c.pagamentos || []), { v, em: $('#rData').value || hoje(), forma: S._forma }] };
  await DB.set('/hrsm_cobrancas', c.id, d, true);
  toast(quitou ? 'Pagamento registrado' : `Recebido ${brl(v)} · falta ${brl(c.valor - total)}`, 'ok');
  setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150);
};
ACT.usoAdd = el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c) || {};
  sheet(`${shTop('Usei o crédito', `${esc(cli.empresa)} · ${mesNome(c.mes, 1)} · corte, perfume ou outro produto`)}
    <div class="form"><div class="row2"><label><span>Data</span><input id="uData" type="date" value="${hoje().slice(0, 7) === c.mes ? hoje() : c.venc}"></label><label><span>Valor (R$)</span><input id="uVal" type="number" step="0.01" value="${cli.plano?.permutaUnit || 40}"></label></div>
    <label><span>O que foi</span><input id="uDesc" value="${esc(cli.plano?.permuta || 'Corte')}"></label>
    <div class="u-atal">${[[cli.plano?.permuta || 'Corte', cli.plano?.permutaUnit || 40], ['Perfume', ''], ['Produto', ''], ['Bebida', '']].map(([d, v]) => `<button class="btn sm" data-act="uAtal" data-d="${esc(d)}" data-v="${v}">${esc(d)}</button>`).join('')}</div></div>
    <div class="sh-foot"><button class="btn ghost" data-act="abrirCob" data-id="${c.id}">Voltar</button><button class="btn pri" data-act="usoSalvar" data-id="${c.id}">${I.check}Registrar</button></div>`);
};
ACT.uAtal = el => { $('#uDesc').value = el.dataset.d; if (el.dataset.v) $('#uVal').value = el.dataset.v; else { $('#uVal').value = ''; $('#uVal').focus(); } };
ACT.usoSalvar = async el => { const c = S.cobs.find(x => x.id === el.dataset.id), u = { em: $('#uData').value || hoje(), valor: +$('#uVal').value || 0, desc: $('#uDesc').value.trim() || 'Corte' }; await DB.set('/hrsm_cobrancas', c.id, { usos: [...(c.usos || []), u].sort((a, b) => a.em.localeCompare(b.em)) }, true); toast('Uso registrado', 'ok'); setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150); };
ACT.usoDel = async el => { const c = S.cobs.find(x => x.id === el.dataset.id); if (!confirm('Apagar este uso do crédito?')) return; const us = [...(c.usos || [])]; us.splice(+el.dataset.i, 1); await DB.set('/hrsm_cobrancas', c.id, { usos: us }, true); setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150); };
ACT.fecharMes = async el => { if (!confirm('Fechar o crédito deste mês agora? O que sobrou ou passou vira acerto.')) return; const c = S.cobs.find(x => x.id === el.dataset.id); await DB.set('/hrsm_cobrancas', c.id, { credFechado: true }, true); setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150); };
ACT.acerto = async el => { const c = S.cobs.find(x => x.id === el.dataset.id), sd = saldoCred(c); if (!confirm(sd > 0 ? `Confirmar que recebeu ${brl(sd)} do acerto do crédito?` : `Confirmar que pagou ${brl(-sd)} da diferença?`)) return; await DB.set('/hrsm_cobrancas', c.id, { acertoEm: hoje(), acertoValor: sd }, true); toast('Acerto registrado', 'ok'); setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150); };
ACT.desfazer = async el => { const c = S.cobs.find(x => x.id === el.dataset.id); if (!confirm('Desfazer o pagamento desta mensalidade?')) return; await DB.set('/hrsm_cobrancas', c.id, { pagoEm: null, valorPago: 0, forma: null, acertoEm: null, acertoValor: 0, pagamentos: [] }, true); setTimeout(() => { sincLicenca(cliDe(c)); abrirCob(c.id); }, 150); };
ACT.recibo = el => {
  const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c);
  if (!c?.pagoEm || !cli) return toast('Esta cobrança não está paga: não há recibo para mandar.');
  open(waLink(cli.whatsapp, `✅ *Recibo HR Smart*\n\nRecebemos ${brl(c.valorPago ?? c.valor)} de *${cli.empresa}*, referente a ${c.avulsa ? c.desc : `mensalidade do sistema de ${mesNome(c.mes, 1)}`}.\nPago em ${parseYmd(c.pagoEm).toLocaleDateString('pt-BR')} · ${FORMAS[c.forma] || ''}${credito(c) ? `\nCrédito na barbearia: usado ${brl(usado(c))} de ${brl(credito(c))}` : ''}\n\nObrigado pela parceria! 🤝`), '_blank');
};
IN.lembrete = async el => { const c = S.cobs.find(x => x.id === el.dataset.id); await DB.set('/hrsm_cobrancas', c.id, { lembreteApp: el.checked }, true); c.lembreteApp = el.checked; sincLicenca(cliDe(c)); toast(el.checked ? 'Lembrete ligado no sistema dele' : 'Lembrete desligado', 'ok'); };
ACT.imprimir = () => print();
ACT.naoCaiu = async el => { const c = S.cobs.find(x => x.id === el.dataset.id), cli = cliDe(c); await DB.set('/licencas', cli.bid, { informado: false }, true); fechar(); toast('O lembrete volta a aparecer no sistema dele', 'ok'); };
ACT.novaCob = el => sheet(`${shTop('Cobrança avulsa', 'Implantação, equipamento ou serviço fora da mensalidade')}<div class="form"><label><span>Cliente</span><select id="nvC">${S.clientes.filter(c => c.status === 'ativo' || c.id === el.dataset.cli).sort((a, b) => a.empresa.localeCompare(b.empresa)).map(c => `<option value="${c.id}" ${c.id === el.dataset.cli ? 'selected' : ''}>${esc(c.empresa)}</option>`).join('')}</select></label>
  <label><span>O que é</span><input id="nvD" value="Implantação" maxlength="60"></label><div class="row3"><label><span>Valor total (R$)</span><input id="nvV" type="number" step="0.01" min="0" inputmode="decimal"></label><label><span>1º vencimento</span><input id="nvE" type="date" value="${addDays(hoje(), 7)}"></label><label><span>Em quantas vezes</span><select id="nvP">${[1, 2, 3, 4, 5, 6, 10, 12].map(n => `<option>${n}</option>`).join('')}</select></label></div></div><div class="sh-foot"><button class="btn pri" data-act="novaCobOk">${I.check}Criar cobrança</button></div>`);
ACT.novaCobOk = async el => { const v = +$('#nvV').value || 0, cli = $('#nvC').value, d = $('#nvD').value.trim(); if (!cli) return toast('Escolha o cliente', 'erro'); if (!d) return toast('Escreva o que é', 'erro'); if (v <= 0) return toast('Coloque o valor', 'erro'); if (el.disabled) return; el.disabled = true; try { await DB.batch(avulsas(cli, d, v, $('#nvE').value || hoje(), +$('#nvP').value)); fechar(); toast('Cobrança criada', 'ok'); } catch (e) { el.disabled = false; toast('Não salvou: ' + (e.code || e.message), 'erro'); } };
ACT.mudarCob = el => { const c = S.cobs.find(x => x.id === el.dataset.id); sheet(`${shTop('Mudar só esta cobrança', `${esc((cliDe(c) || {}).empresa || '')} · ${esc(nomeCob(c))}`)}<div class="form"><div class="row2"><label><span>Valor (R$)</span><input id="mcV" type="number" step="0.01" min="0" inputmode="decimal" value="${c.valor}"></label><label><span>Vencimento</span><input id="mcE" type="date" value="${c.venc}"></label></div><p class="mut sm-t">Vale só para esta. Para mudar todos os meses, edite o cliente.</p></div><div class="sh-foot"><button class="btn ghost neg" data-act="cancelarCob" data-id="${c.id}">Cancelar esta cobrança</button><button class="btn pri" data-act="mudarCobOk" data-id="${c.id}">${I.check}Salvar</button></div>`); };
ACT.mudarCobOk = async el => { const id = el.dataset.id; await DB.set('/hrsm_cobrancas', id, { valor: Math.max(0, +$('#mcV').value || 0), venc: $('#mcE').value || hoje(), mudada: true }, true); toast('Cobrança mudada', 'ok'); setTimeout(() => { const c = S.cobs.find(x => x.id === id); sincLicenca(cliDe(c)); abrirCob(id); }, 150); };
ACT.cancelarCob = async el => { const id = el.dataset.id; if (!confirm('Cancelar esta cobrança? Ela sai da lista e o cliente não precisa pagar.')) return; await DB.set('/hrsm_cobrancas', id, { status: 'cancelada', canceladaEm: hoje() }, true); fechar(); toast('Cobrança cancelada', 'ok'); setTimeout(() => sincLicenca(cliDe(S.cobs.find(x => x.id === id))), 150); };
const baixa = (nome, txt, tipo) => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([txt], { type: tipo })); a.href = u; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
ACT.baixarCobs = () => { const q = v => { v = String(v ?? ''); return '"' + (/^[=+@\-\t]/.test(v) ? "'" : '') + v.replace(/"/g, '""') + '"'; }, n = v => (+v || 0).toFixed(2).replace('.', ',');
  const l = [...S.cobs].sort((a, b) => a.venc.localeCompare(b.venc)).map(c => [q((cliDe(c) || {}).empresa), q(nomeCob(c)), c.venc.split('-').reverse().join('/'), n(c.valor), n(recebs(c).reduce((t, p) => t + +p.v, 0)), c.pagoEm ? c.pagoEm.split('-').reverse().join('/') : '', q(FORMAS[c.forma] || ''), q(status(c).t)].join(';'));
  baixa(`cobrancas-hr-smart-${hoje()}.csv`, '\ufeffCliente;Cobrança;Vencimento;Valor;Recebido;Pago em;Forma;Situação\n' + l.join('\n'), 'text/csv;charset=utf-8'); toast('Planilha baixada', 'ok'); };
ACT.backup = () => { baixa(`copia-hr-smart-${hoje()}.json`, JSON.stringify({ em: new Date().toISOString(), config: S.cfg, clientes: S.clientes, cobrancas: S.cobs, licencas: S.lics || [], convites: S.convites || [], pedidos: S.peds || [] }, null, 1), 'application/json'); localStorage.setItem('hr_copia', hoje()); toast('Cópia baixada. Guarde no Drive', 'ok'); render(); };
ACT.salvarCfg = async () => {
  const pix = { tipo: $('#pxTipo').value, chave: $('#pxChave').value.trim(), nome: $('#pxNome').value.trim(), cidade: $('#pxCid').value.trim() };
  await DB.set('/hrsm', 'config', { pix, nome: $('#cfNome').value.trim(), whatsapp: telLimpo($('#cfZap').value), diasAviso: Math.min(15, Math.max(1, +$('#cfDias').value || 5)) }, true);
  toast('Ajustes salvos', 'ok'); setTimeout(() => S.clientes.forEach(sincLicenca), 300);
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  if (el.tagName !== 'A') e.preventDefault();
  const r = f(el); if (el.tagName !== 'A') window.HRBotao?.espera(el, r);
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && IN[el.dataset.in] && el.type !== 'checkbox') IN[el.dataset.in](el); });
document.addEventListener('change', e => { const el = e.target.closest('[data-in]'); if (el && IN[el.dataset.in] && el.type === 'checkbox') IN[el.dataset.in](el); });
addEventListener('keydown', e => { if (e.key === 'Escape' && sheetAberto()) fechar(); });

// ======================================================= ARQUIVOS QUE OS CLIENTES MANDARAM (pelo sistema deles)
const tamTxt = n => n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
function cardEnvios(soNovos) {
  const l = (S.envios || []).filter(e => !e.pedido && e.status !== 'enviando' && !e.apagado && (!soNovos || !e.visto)).sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
  if (soNovos && !l.length) return '';
  return `<section class="card"><h3>${I.copy} Arquivos que os clientes mandaram${l.filter(e => !e.visto).length ? ` <i class="chip hoje">${l.filter(e => !e.visto).length} novo${l.filter(e => !e.visto).length > 1 ? 's' : ''}</i>` : ''}</h3>
    <p class="mut sm-t">Planilhas, fotos e documentos enviados pelo próprio sistema do cliente (Ajustes → Enviar arquivos pra HR Smart). <b>Por segurança, apague assim que configurar</b>: o cliente é avisado no sistema dele que os arquivos foram apagados.</p>
    ${[...new Set(l.map(e => e.bid))].map(b => { const n = l.filter(e => e.bid === b).length; return n > 1 ? `<button class="btn sm" data-act="apagarEnviosDe" data-b="${esc(b)}">Configurei tudo · apagar os ${n} arquivos da ${esc(l.find(e => e.bid === b).empresa || b)}</button>` : ''; }).join('')}
    ${l.length ? l.slice(0, soNovos ? 6 : 40).map(e => `<div class="lc"><div class="lc-i"><i class="av" style="--c:${corDe(e.empresa || e.bid)}">${esc(iniciais(e.empresa || e.bid))}</i><span><b>${esc(e.nome)}</b><small>${esc(e.empresa || e.bid)} · ${tamTxt(e.tamanho || 0)} · ${new Date(e.criadoEm).toLocaleDateString('pt-BR')}${e.desc ? ` · ${esc(e.desc)}` : ''}</small></span>${e.visto ? '<i class="chip paga">Baixado</i>' : '<i class="chip hoje">Novo</i>'}</div>
      <div class="lc-b"><button class="btn sm pri" data-act="baixarEnvio" data-id="${e.id}">${I.check}Baixar</button><button class="btn sm ghost" data-act="apagarEnvio" data-id="${e.id}">Já configurei · apagar</button></div></div>`).join('') : '<p class="mut">Nenhum arquivo ainda.</p>'}
  </section>`;
}
ACT.baixarEnvio = async el => {
  const e = (S.envios || []).find(x => x.id === el.dataset.id); if (!e) return; el.disabled = true;
  try {
    const ps = await DB.query(`/envios/${e.id}/partes`); ps.sort((a, b) => +a.id - +b.id);
    const bin = atob(ps.map(p => p.d).join('')), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: e.tipo || 'application/octet-stream' }));
    const a = document.createElement('a'); a.href = url; a.download = e.nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    if (!e.visto) await DB.set('/envios', e.id, { visto: true, vistoEm: new Date().toISOString() }, true);
  } catch (err) { console.error(err); toast('Não deu pra baixar: ' + (err.code || err.message), 'erro'); }
  el.disabled = false;
};
// Apaga o conteúdo de vez (todas as partes). Fica só o nome e a data, pro cliente ver no sistema dele que foi apagado.
async function apagarDeVez(e) {
  const ps = await DB.query(`/envios/${e.id}/partes`).catch(() => []);
  for (const p of ps) await DB.del(`/envios/${e.id}/partes`, p.id);
  await DB.set('/envios', e.id, { apagado: true, apagadoEm: new Date().toISOString(), partes: 0, desc: '' }, true);
  S.envios = S.envios.filter(x => x.id !== e.id);
}
ACT.apagarEnvio = async el => {
  const e = (S.envios || []).find(x => x.id === el.dataset.id); if (!e || !confirm(`Apagar de vez "${e.nome}"? Não dá pra recuperar. ${e.empresa || 'O cliente'} vai ver no sistema que foi apagado.`)) return;
  await apagarDeVez(e); toast('Arquivo apagado de vez', 'ok'); render();
};
ACT.apagarEnviosDe = async el => {
  const l = (S.envios || []).filter(e => e.bid === el.dataset.b && !e.apagado); if (!l.length || !confirm(`Apagar de vez os ${l.length} arquivos da ${l[0].empresa || el.dataset.b}? Não dá pra recuperar.`)) return;
  for (const e of l) await apagarDeVez(e); toast(`${l.length} arquivos apagados`, 'ok'); render();
};
// ======================================================= APLICATIVOS E LINKS DE ACESSO
const BASE = () => /github\.io$/.test(location.hostname) ? 'https://hrsmart.app.br/painel/' : location.href; // link para cliente sai sempre no endereço definitivo
const bidConv = id => { const c = (S.convites || []).find(x => x.id === id) || (CU_ULT?.id === id ? CU_ULT : null); return c?.tipo === 'unhas' ? c.bid : ''; }; let CU_ULT = null; // estúdio: o convite já abre com a marca da dona
const atlGeral = b => !!(S.atls || []).find(x => x.id === b)?.geral; // Fotos na nuvem: mesmo cadastro do ateliê, só com as fotos e sem falar em ateliê
const nomeConv = id => { const c = (S.convites || []).find(x => x.id === id) || (CU_ULT?.id === id ? CU_ULT : null); return c?.empresa && ['unhas', 'marmoraria', 'atelie'].includes(c.tipo) ? '&n=' + encodeURIComponent(c.empresa.slice(0, 40)) : ''; }; // a tela de instalar já abre com o nome dela
const linkConvite = (id, tipo) => new URL(((tipo || (S.convites || []).find(c => c.id === id)?.tipo) === 'mercadinho' ? '../mercadinho/index.html' : (tipo || (S.convites || []).find(c => c.id === id)?.tipo) === 'unhas' ? '../unhas/convite.html' : (tipo || (S.convites || []).find(c => c.id === id)?.tipo) === 'marmoraria' ? '../marmoraria/convite.html' : (tipo || (S.convites || []).find(c => c.id === id)?.tipo) === 'atelie' ? ((S.convites || []).find(c => c.id === id) || CU_ULT || {}).geral ? '../fotos/convite.html' : '../atelie/convite.html' : '../barbearia/index.html') + '?convite=' + id + (bidConv(id) ? '&e=' + encodeURIComponent(bidConv(id)) : '') + nomeConv(id), BASE()).href;
const slugB = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
function stConv(c) { if (c.usado) return { k: 'paga', t: 'Usado' }; if (c.cancelado) return { k: 'cancelada', t: 'Cancelado' }; if (c.validoAte && c.validoAte < hoje()) return { k: 'atrasada', t: 'Venceu' }; return { k: 'vence', t: c.tipo === 'unhas' ? 'Aguardando ela entrar' : `Aguardando · até ${dataCurta(c.validoAte)}` }; }
const licDe = bid => (S.lics || []).find(l => l.id === bid);
async function carregarStats() {
  if (S._statsEm && Date.now() - S._statsEm < 120000) return; S._statsEm = Date.now();
  const de = addDays(hoje(), -6), st = {};
  await Promise.all((S.bars || []).map(async b => {
    try {
      const [ags, acs] = await Promise.all([DB.query(`/barbearias/${b.id}/agendamentos`, { campo: 'data', de, ate: hoje() }), DB.query('/acessos', { campo: 'bid', eq: b.id })]);
      st[b.id] = { semana: ags.filter(a => a.status === 'concluido').length, ult: ags.map(a => a.criadoEm || '').sort().pop() || '', equipe: acs.length };
    } catch (e) { st[b.id] = { erro: true }; }
  }));
  S.stats = st; if (S.view === 'apps') render();
}
// ---------- Links de teste (dados de exemplo) pra mostrar os sistemas a clientes ----------
const telHR = () => { let t = String(S.cfg?.whatsapp || '').replace(/\D/g, ''); if (t && t.length <= 11) t = '55' + t; return t; };
const DEMOS = {
  barbearia: { nome: 'Sistema da barbearia', url: '../barbearia/index.html?demo', extra: [['Link de agendamento', '../barbearia/agendar.html?demo']] },
  mercadinho: { nome: 'Sistema do mercadinho', url: '../mercadinho/index.html?demo' },
  unhas: { nome: 'Sistema do estúdio de unhas', url: '../unhas/index.html?demo', extra: [['Página da cliente', '../unhas/agendar.html?demo']] },
  olhar: { nome: 'Sistema de sobrancelhas e cílios', url: '../unhas/olhar.html', extra: [['Página da cliente', '../unhas/olhar.html?cliente']] },
  completo: { nome: 'Sistema de unhas, sobrancelhas e cílios', url: '../unhas/completo.html', extra: [['Página da cliente', '../unhas/completo.html?cliente']] },
  site: { nome: 'Site da HR Smart', url: '../site/' },
};
const urlDemo = (k, u) => { const x = new URL(u || DEMOS[k].url, BASE()); if (k === 'site' && telHR()) x.searchParams.set('w', telHR()); return x.href; };
function demoBar(k, txt) {
  const d = DEMOS[k];
  return `<div class="demo-b"><span>${txt || 'Teste com dados de exemplo: mostre pro cliente antes de vender'}</span><div class="app-b">
    <a class="btn sm pri" target="_blank" rel="noopener" href="${esc(urlDemo(k))}">Abrir ${k === 'site' ? 'o site' : 'o teste'}</a>
    ${(d.extra || []).map(([n, u]) => `<a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(urlDemo(k, u))}">${esc(n)}</a>`).join('')}
    <button class="btn sm" data-act="copiarDemo" data-k="${k}">${I.copy}Copiar link</button>
    <button class="btn sm wa" data-act="mandarDemo" data-k="${k}">${I.wa}Mandar no WhatsApp</button></div></div>`;
}
const textoDemo = k => k === 'site' ? `Conheça os sistemas da HR Smart e teste agora, sem cadastro: ${urlDemo('site')}`
  : `Olá! Este é o ${DEMOS[k].nome.toLowerCase()} da HR Smart. Esta é uma demonstração, com dados de exemplo, para você conhecer: ${urlDemo(k)}${k === 'barbearia' ? `\n\nLink de agendamento do cliente: ${urlDemo(k, DEMOS.barbearia.extra[0][1])}` : ''}`;
ACT.copiarDemo = async el => { try { await navigator.clipboard.writeText(textoDemo(el.dataset.k)); toast('Link de teste copiado', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
ACT.mandarDemo = el => window.open('https://wa.me/?text=' + encodeURIComponent(textoDemo(el.dataset.k)), '_blank');
// Regras do Firestore (ficam em barbearia/firestore.rules): copia e abre o console pra publicar, até pelo celular
let _regras = '';
const pegaRegras = () => fetch('../barbearia/firestore.rules?nc=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { if (t.includes('rules_version')) _regras = t; return _regras; }).catch(() => '');
ACT.copiarRegras = async () => {
  const url = 'https://console.firebase.google.com/project/hr-smart-barbearia/firestore/databases/-default-/rules';
  const t = _regras || await pegaRegras();
  if (!t) { toast('Não consegui pegar as regras. Tente de novo', 'erro'); return; }
  try { await navigator.clipboard.writeText(t); toast('Regras copiadas. Cole no Firebase e toque em Publicar', 'ok'); }
  catch { prompt('Copie tudo daqui (segure o dedo → Selecionar tudo → Copiar):', t); }
  window.open(url, '_blank');
};
// Todos os sistemas numa lista só: busca, filtro, situação e as outras ações no botão "Mais"
const FAM = { bars: { n: 'Barbearia', pag: b => [['Página de agendamento', '../barbearia/agendar.html?b=' + encodeURIComponent(b)]], win: 'copiarExe' }, mercs: { n: 'Mercadinho', pag: () => [['Abrir o sistema', '../mercadinho/']], win: 'copiarExeMerc' }, ests: { n: 'Estúdio', pag: b => [['Página da cliente', `../unhas/${b === 'ellen-nails' ? 'agendar' : 'agenda'}.html?b=` + encodeURIComponent(b)]] }, marms: { n: 'Marmoraria', pag: b => [['Catálogo online', '../marmoraria/catalogo.html?m=' + encodeURIComponent(b)]] }, atls: { n: 'Ateliê', pag: b => atlGeral(b) ? [] : [['Site do ateliê', '../atelie/vitrine.html?a=' + encodeURIComponent(b)]] } };
function todosApps() {
  return Object.keys(FAM).flatMap(f => (S[f] || []).map(b => { const l = licDe(b.id), cli = S.clientes.find(c => c.bid === b.id), ab = cli ? S.cobs.filter(c => c.cliente === cli.id && aberta(c)).sort((a, z) => a.venc.localeCompare(z.venc))[0] : null, st = f === 'bars' ? S.stats?.[b.id] : f === 'mercs' ? S.statsM?.[b.id] : null, t = sobraTeste(l);
    const parado = f === 'bars' && st && !st.erro && st.ult && diasEntre(st.ult.slice(0, 10), hoje()) >= 7, atraso = ab && status(ab).k === 'atrasada';
    const alerta = l?.bloqueado ? '' : t != null && t <= 2 ? (t > 0 ? 'Teste acabando' : 'Teste terminou') : atraso ? status(ab).t : parado ? 'Sem uso ' + quandoUso(st.ult) : !cli && l?.plano !== 'gratis' && l?.plano !== 'teste' ? 'Sem cobrança ligada' : '';
    return { f, b, l, cli, ab, st, alerta }; })).sort((x, y) => !!y.alerta - !!x.alerta || (x.b.nome || '').localeCompare(y.b.nome || ''));
}
function cardApp({ f, b, l, cli, st, alerta }) {
  const uso = f === 'bars' ? (st ? st.erro ? 'uso não carregou' : `${st.semana} atendimento${st.semana === 1 ? '' : 's'} em 7 dias${st.ult ? ' · último uso ' + quandoUso(st.ult) : ''}` : 'vendo o uso…') : f === 'mercs' ? (st ? st.erro ? 'uso não carregou' : `${st.vendas} venda${st.vendas === 1 ? '' : 's'} em 7 dias` : 'vendo o uso…') : '';
  return `<div class="app-l ${l?.bloqueado ? 'susp' : ''}"><div class="app-t">${b.logo ? `<img class="av lg" src="${esc(f === 'bars' ? srcLogo(b.logo) : b.logo)}" alt="">` : `<i class="av lg" style="--c:${corDe(b.nome || b.id)}">${esc(iniciais(b.nome || b.id))}</i>`}
    <span><b>${esc(b.nome || b.id)}</b><small>${esc(sistemaDe(b.id))}${b.cidade ? ' · ' + esc(b.cidade) : ''}</small>${uso ? `<small>${uso}</small>` : ''}</span></div>
    <div class="app-s">${l?.bloqueado ? '<i class="chip atrasada">Suspenso</i>' : '<i class="chip paga">No ar</i>'}${chipPlano(l)}${alerta && !/^Teste/.test(alerta) ? `<i class="chip vence">${esc(alerta)}</i>` : ''}</div>
    ${l?.bloqueado && l.motivo ? `<p class="mut sm-t">Eles veem: “${esc(l.motivo)}”</p>` : ''}
    <div class="app-b">${l?.bloqueado ? `<button class="btn sm ok" data-act="reativar" data-b="${b.id}">${I.check}Reativar</button>` : ''}${cli ? `<button class="btn sm" data-act="abrirCli" data-id="${cli.id}">${I.cash}Cliente e cobrança</button>` : `<button class="btn sm" data-act="vincular" data-b="${b.id}">${I.users}Ligar a um cliente</button>`}<button class="btn sm" data-act="combinado" data-b="${b.id}">Combinado</button><button class="btn sm ghost" data-act="maisApp" data-f="${f}" data-b="${b.id}">Mais</button></div></div>`;
}
ACT.maisApp = el => { const { f, b } = el.dataset, F = FAM[f], l = licDe(b), x = lojaDe(b), a = (act, t, ic = '') => `<button class="btn full" data-act="${act}" data-b="${esc(b)}">${ic}${t}</button>`;
  sheet(`${shTop(esc(x?.nome || b), `${esc(sistemaDe(b))} · código <code>${esc(b)}</code>${x?.criadoEm ? ` · desde ${dataCurta(diaDe(x.criadoEm))}` : ''}`)}<div class="mais-l">${F.pag(b).map(([t, u]) => `<a class="btn full" target="_blank" rel="noopener" href="${esc(u)}">${t}</a>`).join('')}
    ${f === 'ests' ? a('copiarReal', 'Copiar link do sistema dela', I.copy) : ''}${F.win ? a(F.win, 'Copiar link do programa Windows', I.copy) : ''}${f === 'mercs' ? a('copiarDonoMerc', 'Copiar link do app do dono', I.copy) : ''}${f === 'bars' ? a('implantar', 'Implantação: mandar planilha', I.plus) : ''}
    ${l?.bloqueado ? a('reativar', 'Reativar o sistema', I.check) : a('suspender', 'Suspender o sistema', I.alert).replace('btn full', 'btn full neg')}</div>`); };
ACT.filtroApp = el => { S.appF = el.dataset.f; render(); };
IN.buscaApp = el => { S.appB = el.value; const p = el.selectionStart; render(); const n = $('[data-in=buscaApp]'); n.focus(); n.setSelectionRange(p, p); };
ACT.novoSistema = () => sheet(`${shTop('Novo sistema para cliente', 'Gera o link de acesso. Quem entra por ele já é uso de verdade')}<div class="mais-l"><button class="btn full" data-act="novoLink">${I.cut}Barbearia</button><button class="btn full" data-act="novoLinkUnhas">${I.users}Unhas, sobrancelhas e cílios</button><button class="btn full" data-act="novoLinkMerc">${I.cart}Mercadinho</button><button class="btn full" data-act="novoLinkMarm">${I.plus}Marmoraria</button><button class="btn full" data-act="novoLinkAtl">${I.cut}Ateliê de costura</button><button class="btn full" data-act="novoLinkFot">${I.grid}Fotos na nuvem</button></div>`);
ACT.novoLinkFot = el => ACT.novoLinkAtl({ dataset: { ...(el?.dataset || {}), geral: '1' } });
function vApps() {
  carregarStats(); carregarStatsMerc();
  const todos = todosApps(), conv = [...(S.convites || [])].sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || '')), agu = conv.filter(c => stConv(c).k === 'vence'), velhos = conv.filter(c => stConv(c).k !== 'vence');
  const susp = todos.filter(x => x.l?.bloqueado).length, ale = todos.filter(x => x.alerta).length, f = S.appF || 'todos', q = (S.appB || '').toLowerCase();
  const l = todos.filter(x => (f === 'todos' || (f === 'alerta' ? x.alerta : f === 'susp' ? x.l?.bloqueado : x.f === f)) && (!q || `${x.b.nome} ${x.b.id} ${x.b.cidade || ''} ${x.cli?.empresa || ''}`.toLowerCase().includes(q)));
  const proprios = S.clientes.filter(c => (c.links || []).length && c.sistema !== 'Barbearia' && c.sistema !== 'Mercadinho'), outros = S.clientes.filter(c => c.status === 'ativo' && !c.bid && !(c.links || []).length && !chaveProprio(c) && !/^(Barbearia|Mercadinho|Estúdio|Sobrancelhas)/.test(c.sistema || ''));
  checarLinks(proprios);
  const linhaConv = c => { const s = stConv(c); return `<div class="lc"><div class="lc-i"><i class="av" style="--c:${corDe(c.empresa)}">${esc(iniciais(c.empresa))}</i><span><b>${esc(c.empresa)}</b><small>${c.usado ? `Entrou ${esc(c.usadoPor || '')} em ${dataCurta(diaDe(c.usadoEm))}` : `Criado ${dataCurta(diaDe(c.criadoEm))} · ${{ mercadinho: 'Mercadinho', unhas: 'Estúdio', marmoraria: 'Marmoraria', atelie: c.geral ? 'Fotos na nuvem' : 'Ateliê' }[c.tipo] || 'Barbearia'}`}</small></span><i class="chip ${s.k}">${s.t}</i></div>
      ${s.k === 'vence' ? `<div class="lc-b">${c.whatsapp ? `<button class="btn sm wa" data-act="enviarLink" data-id="${c.id}">${I.wa}Mandar</button>` : ''}<button class="btn sm" data-act="copiarLink" data-id="${c.id}">${I.copy}Copiar</button><button class="btn sm" data-act="editarLink" data-id="${c.id}">${I.edit}Configurar</button><button class="btn sm ghost" data-act="cancelarLink" data-id="${c.id}">Cancelar</button></div>` : ''}</div>`; };
  return `${topo('Aplicativos', 'Todos os sistemas dos clientes num lugar só', `<button class="btn pri" data-act="novoSistema">${I.plus}<span class="hm">Novo sistema</span></button>`)}
  <div class="kpis k3"><div class="kpi"><small>No ar</small><b>${todos.length - susp}</b><span>${susp ? `${susp} suspenso${susp > 1 ? 's' : ''}` : 'nenhum suspenso'}</span></div><button class="kpi ${ale ? 'alerta' : ''}" data-act="filtroApp" data-f="alerta"><small>Pedem atenção</small><b>${ale}</b><span>${ale ? 'toque para ver' : 'tudo certo'}</span></button><div class="kpi"><small>Links esperando</small><b>${agu.length}</b><span>dono ainda não entrou</span></div></div>
  ${agu.length || semAcesso().length || semLink().length ? `<section class="card"><h3>${I.bell} Falta entrar</h3>${agu.map(linhaConv).join('')}
    ${[...semAcesso().map(p => [p.empresa, `data-act="acessoReal" data-b="${esc(p.bid)}"`]), ...semLink().map(c => [c.empresa, `data-act="novoLink" data-cli="${c.id}"`])].map(([n, a]) => `<div class="lc"><div class="lc-i"><i class="av" style="--c:${corDe(n)}">${esc(iniciais(n))}</i><span><b>${esc(n)}</b><small>Ainda sem o acesso de verdade</small></span></div><div class="lc-b"><button class="btn sm" ${a}>${I.plus}Gerar o acesso</button></div></div>`).join('')}</section>` : ''}
  <div class="v-fil"><div class="seg-f">${[['todos', 'Todos', todos.length], ['alerta', 'Atenção', ale], ['bars', 'Barbearias', (S.bars || []).length], ['ests', 'Estúdios', (S.ests || []).length], ['mercs', 'Mercadinhos', (S.mercs || []).length], ['susp', 'Suspensos', susp]].filter(x => x[2] || x[0] === 'todos' || x[0] === f).map(([k, t, n]) => `<button class="${f === k ? 'on' : ''}" data-act="filtroApp" data-f="${k}">${t} <i>${n}</i></button>`).join('')}</div>${todos.length > 4 || q ? `<input data-in="buscaApp" placeholder="Buscar sistema" value="${esc(S.appB || '')}">` : ''}</div>
  <section class="card">${l.map(cardApp).join('') || `<div class="vazio">${I.grid}<b>${todos.length ? 'Nada com esse filtro' : 'Nenhum sistema ainda'}</b><span>${todos.length ? 'Escolha outro filtro.' : 'Toque em Novo sistema e mande o link para o cliente.'}</span></div>`}</section>
  ${secaoProprios(proprios)}
  ${outros.length ? `<section class="card"><h3>${I.gear} Instalados no aparelho do cliente</h3>${outros.map(c => { const ab = S.cobs.filter(x => x.cliente === c.id && aberta(x)).sort((a, b) => a.venc.localeCompare(b.venc))[0]; return `<button class="lc-i" data-act="abrirCli" data-id="${c.id}"><i class="av" style="--c:${corDe(c.empresa)}">${esc(iniciais(c.empresa))}</i><span><b>${esc(c.empresa)}</b><small>${esc(c.sistema)}</small></span>${ab ? chip(ab) : '<i class="chip paga">Em dia</i>'}</button>`; }).join('')}<p class="mut sm-t">Os dados ficam no aparelho do cliente: daqui você controla a cobrança, mas não suspende.</p></section>` : ''}
  ${cardEnvios(false)}
  ${velhos.length ? `<details class="card so-demo dm-d"><summary>Links já usados ou vencidos (${velhos.length})</summary>${velhos.map(linhaConv).join('')}</details>` : ''}
  ${blocoEspaco(false)}
  <section class="card"><h3>${I.grid} Site da HR Smart</h3>${demoBar('site', 'Página com todos os sistemas. As demonstrações ficam em Vender.')}</section>`;
}
// ---------- Lojas e sites com sistema próprio (Líder Encantadora, Belo Cavalheiro…): só acompanha, não mexe neles ----------
const MODELOS_PROPRIOS = {
  lider: { empresa: 'Líder Encantadora', nome: 'Keila', sistema: 'Loja / vitrine', cidade: 'Pilão Arcado', links: [
    { nome: 'Loja (site)', url: 'https://liderencantadora.com.br' }, { nome: 'Painel da loja', url: 'https://painel.liderencantadora.com.br' },
    { nome: 'Cartão digital', url: 'https://cartao.liderencantadora.com.br' }, { nome: 'App do ponto', url: 'https://lider-ponto.giliardhangel18.workers.dev' }] },
  belo: { empresa: 'Belo Cavalheiro', nome: '', sistema: 'Loja / vitrine', cidade: 'Pilão Arcado', links: [
    { nome: 'Loja (site)', url: 'https://belo-loja.pages.dev' }, { nome: 'Painel da loja', url: 'https://belo-painel.pages.dev' }, { nome: 'Cartão digital', url: 'https://belo-cartao.pages.dev' }] },
};
const chaveProprio = c => /l[ií]der/i.test(c?.empresa || '') ? 'lider' : /belo\s*cav/i.test(c?.empresa || '') ? 'belo' : '';
function secaoProprios(lista) {
  // Líder e Belo: se ainda não é cliente, oferece adicionar; se já é cliente mas sem os endereços, oferece colocar
  const falta = DB.modo === 'demo' ? [] : Object.entries(MODELOS_PROPRIOS).map(([k, m]) => { const c = S.clientes.find(x => chaveProprio(x) === k); return c && (c.links || []).length ? null : [k, m.empresa, c]; }).filter(Boolean);
  if (!lista.length && !falta.length) return '';
  return `<section class="card"><h3>${I.grid} Lojas e sites com sistema próprio</h3><p class="mut sm-t">Cada um continua com o próprio site, painel e login. Daqui você abre, vê se está no ar e controla a mensalidade.</p>
    ${lista.map(c => { const ab = S.cobs.filter(x => x.cliente === c.id && aberta(x)).sort((a, b) => a.venc.localeCompare(b.venc))[0], fora = c.links.filter(l => LK[l.url] === false).length;
      return `<div class="app-l"><div class="app-t">${avCli(c, 'lg')}<span><b>${esc(c.empresa)}</b><small>${esc(c.sistema || '')}${c.nome ? ' · ' + esc(c.nome) : ''} · ${c.links.length} ${c.links.length === 1 ? 'endereço' : 'endereços'}${c.plano ? '' : ' · <b class="neg">sem valor de mensalidade</b>'}</small></span>${fora ? `<i class="chip atrasada">${fora} fora do ar</i>` : c.links.every(l => LK[l.url]) ? '<i class="chip paga">Tudo no ar</i>' : '<i class="chip">Conferindo…</i>'}</div>
        <div class="lk-l">${c.links.map(l => linkBtn(l)).join('')}</div>
        <div class="app-b">${c.plano ? `<button class="btn sm" data-act="abrirCli" data-id="${c.id}">${I.cash}${ab ? 'Mensalidade em aberto' : 'Cobrança'}</button>` : `<button class="btn sm pri" data-act="editCli" data-id="${c.id}">${I.cash}Colocar a mensalidade</button>`}<button class="btn sm ghost" data-act="editCli" data-id="${c.id}">${I.edit}Editar links</button></div></div>`; }).join('')}
    ${falta.map(([k, n, c]) => `<div class="app-l nova"><div class="app-t"><i class="av lg" style="--c:${corDe(n)}">${esc(iniciais(n))}</i><span><b>${n}</b><small>${c ? 'Já é cliente · falta colocar os endereços do site e dos apps' : 'Ainda não está no HR Smart'}</small></span></div><div class="app-b"><button class="btn sm pri" data-act="addProprio" data-k="${k}">${I.plus}${c ? 'Colocar os endereços' : 'Adicionar ao HR Smart'}</button></div></div>`).join('')}
  </section>`;
}
const LK = {}; // url -> true (no ar) / false (fora) / undefined (conferindo)
const LKem = {};
function checarLinks(lista) {
  // confere cada endereço no máximo de 5 em 5 minutos
  const urls = [...new Set(lista.flatMap(c => c.links.map(l => l.url)))].filter(u => Date.now() - (LKem[u] || 0) > 5 * 60e3);
  urls.forEach(u => { LKem[u] = Date.now(); });
  urls.forEach(u => { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
    fetch(u, { mode: 'no-cors', cache: 'no-store', signal: ctl.signal }).then(() => { LK[u] = true; }).catch(() => { LK[u] = false; }).finally(() => { clearTimeout(to); if (S.view === 'apps') render(); }); });
}
const linkBtn = l => `<a class="lk ${LK[l.url] === false ? 'off' : LK[l.url] ? 'on' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener"><i></i><span><b>${esc(l.nome)}</b><small>${esc(l.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</small></span>${I.r || '›'}</a>`;
// Cadastra sozinho a Líder Encantadora e o Belo Cavalheiro (com os endereços). Não cria mensalidade: só quando você colocar o valor.
async function autoLojasProprias() {
  if (DB.modo === 'demo') return; // a demonstração é pública: nada de cliente de verdade
  const ops = [];
  for (const [k, m] of Object.entries(MODELOS_PROPRIOS)) {
    const c = S.clientes.find(x => chaveProprio(x) === k);
    if (!c) ops.push({ op: 'set', col: '/hrsm_clientes', id: 'loja_' + k, data: { empresa: m.empresa, nome: m.nome, sistema: m.sistema, cidade: m.cidade, status: 'ativo', inicio: hoje().slice(0, 7), links: m.links, criadoEm: new Date().toISOString(), auto: true }, merge: true });
    else if (!(c.links || []).length && m.links.length) ops.push({ op: 'set', col: '/hrsm_clientes', id: c.id, data: { links: m.links }, merge: true });
  }
  if (ops.length) { await DB.batch(ops); toast('Líder Encantadora e Belo Cavalheiro cadastrados em Apps', 'ok'); }
}
ACT.addProprio = el => { S._cliLogo = null; const k = el.dataset.k, m = MODELOS_PROPRIOS[k], c = S.clientes.find(x => chaveProprio(x) === k);
  formCli(c ? { ...c, links: (c.links || []).length ? c.links : m.links.map(x => ({ ...x })) } : { ...m, links: m.links.map(x => ({ ...x })) }); };

const EXES = { bittencourtt: 'Bittencourtt-Instalador.exe' }; // com a marca do cliente (desktop-barbearia/marcas)
const exeDe = bid => 'https://github.com/hrmarmoresegranitos5-jpg/hrsmart/releases/latest/download/' + (EXES[bid] || 'Barbearia-HR-Smart-Instalador.exe');
// ---- IMPLANTAÇÃO: a HR Smart manda a planilha pronta (histórico do caixa, clientes, produtos, serviços)
// e ela entra sozinha no sistema da barbearia quando o dono (ou o balcão) abrir: aparece "Importar agora".
const TIPOS_IMPL = { historico: 'Histórico do caixa (atendimentos, vendas, saídas e clientes)', clientes: 'Clientes', produtos: 'Produtos', servicos: 'Serviços e preços' };
ACT.implantar = el => { pegaRegras();
  const b = (S.bars || []).find(x => x.id === el.dataset.b) || { id: el.dataset.b, nome: el.dataset.b };
  sheet(`${shTop('Implantação · ' + esc(b.nome || b.id), 'Mande a planilha pronta: entra no sistema deles com um toque, sem precisar passar arquivo')}
    <div class="form">
      <label><span>O que é</span><select id="ipTipo">${Object.entries(TIPOS_IMPL).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
      <label class="chk" style="display:flex;gap:8px;align-items:flex-start;font-size:14px"><input type="checkbox" id="ipSubst" checked style="margin-top:3px"><span><b>Substituir o histórico já importado</b><br><small class="mut">Tira o que veio das planilhas antes e coloca de novo, certinho. O que foi lançado no sistema fica.</small></span></label>
      <label><span>Arquivos</span><input type="file" id="ipArq" accept=".csv,.txt,.xlsx,.xls" multiple></label>
      <p class="mut sm-t" id="ipInfo">Pode escolher <b>as planilhas do caixa direto</b> (as .xlsx de cada dia, todas de uma vez: segure o dedo numa e marque as outras) ou um arquivo .csv pronto.</p>
      ${implDe(b.id).length ? `<div class="mut sm-t">${implDe(b.id).map(x => `<div>${esc(TIPOS_IMPL[x.tipo] || x.tipo)} · ${esc(x.nome || '')} · <b>${x.status === 'importado' ? 'já entrou' : 'esperando eles abrirem'}</b></div>`).join('')}</div>` : ''}
    </div>
    <div class="sh-foot"><button class="btn pri" data-act="enviarImpl" data-b="${b.id}">${I.check}Mandar pro sistema deles</button></div>`);
  DB.query('/implantacoes', { campo: 'bid', eq: b.id }).then(l => { S.impl = { ...(S.impl || {}), [b.id]: l }; }).catch(() => {});
};
const implDe = bid => (S.impl?.[bid] || []).sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
ACT.enviarImpl = async el => {
  const fs = [...($('#ipArq')?.files || [])], tipo = $('#ipTipo').value, bid = el.dataset.b;
  if (!fs.length) return toast('Escolha o arquivo', 'erro');
  el.disabled = true; $('#ipInfo').textContent = 'Lendo…';
  try {
    const planilhas = fs.filter(f => /\.xlsx?$/i.test(f.name)); let txt, nomeArq = fs[0].name;
    if (planilhas.length) {
      if (tipo !== 'historico') { el.disabled = false; return toast('Planilhas .xlsx do caixa vão em "Histórico do caixa"', 'erro'); }
      const { planilhasParaHistorico } = await import('./caixa-planilhas.js?v=2');
      const { csv, resumo: r } = await planilhasParaHistorico(planilhas);
      if (!r.atendimentos && !r.vendas) { el.disabled = false; $('#ipInfo').textContent = 'Não achei cortes nessas planilhas.'; return; }
      txt = csv; nomeArq = `${planilhas.length} planilhas do caixa (${r.de.split('-').reverse().join('/')} a ${r.ate.split('-').reverse().join('/')})`;
      $('#ipInfo').innerHTML = `<b>${r.atendimentos}</b> cortes, <b>${r.vendas}</b> vendas, <b>${r.saidas}</b> saídas e <b>${r.clientes}</b> clientes · enviando…`;
    } else txt = (await Promise.all(fs.map(f => f.text()))).join('\n');
    const TAM = 600000, partes = Math.ceil(txt.length / TAM), id = novoId();
    for (let i = 0; i < partes; i++) await DB.set(`/implantacoes/${id}/partes`, String(i), { d: txt.slice(i * TAM, (i + 1) * TAM) }, false);
    await DB.set('/implantacoes', id, { bid, tipo, substituir: tipo === 'historico' && !!$('#ipSubst')?.checked, nome: nomeArq, tamanho: txt.length, partes, status: 'pendente', criadoEm: new Date().toISOString(), por: DB.user?.email || '' }, false);
    fechar(); toast('Mandado. Quando o dono ou o balcão abrir o sistema, aparece "Importar agora"', 'ok');
  } catch (e) {
    console.error(e); el.disabled = false;
    if (/permission/i.test(e.code || e.message || '')) { pegaRegras(); $('#ipInfo').innerHTML = `<b>Falta publicar as regras novas do Firebase.</b> Toque no botão abaixo: ele copia as regras e abre o Firebase. Lá, apague tudo, cole e toque em <b>Publicar</b>. Depois volte aqui e toque em Mandar de novo.<br><button class="btn sm pri" style="margin-top:8px" data-act="copiarRegras">${I.copy}Copiar regras e abrir o Firebase</button>`; }
    else $('#ipInfo').textContent = 'Erro: ' + (e.code || e.message);
  }
};
ACT.copiarExe = async el => { try { await navigator.clipboard.writeText(exeDe(el.dataset.b)); toast(EXES[el.dataset.b] ? 'Link do programa com a marca deles copiado' : 'Link do programa (geral, abre com a logo deles) copiado', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
const quandoUso = iso => { const d = diasEntre(diaDe(iso), hoje()); return d <= 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`; };
// ---------- Configurar o sistema do cliente (vai junto com o link; a barbearia nasce pronta) ----------
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const SERV_PADRAO = [['Corte', 30, 30], ['Barba', 20, 30], ['Corte + Barba', 45, 60], ['Sobrancelha', 10, 15], ['Pigmentação', 20, 30], ['Platinado', 90, 90], ['Corte infantil', 25, 30]];
const HOR_PADRAO = () => Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, { aberto: d !== 0, ini: '09:00', fim: d === 6 ? '18:00' : '19:00' }]));
function modeloPadrao(emp) { return { nome: emp || '', logo: '', instagram: '', endereco: '', barbeiros: [{ nome: '', comissao: 0, dono: true }], atendente: '', servicos: SERV_PADRAO.map(([nome, preco, duracao]) => ({ nome, preco, duracao })), horarios: HOR_PADRAO(), intervalo: 30, fidelidade: { ativo: true, meta: 10 }, online: { ativo: true, autoConfirmar: false } }; }
function modeloBittencourtt() { return { ...modeloPadrao('Bittencourtt Barbershop'), instagram: 'bittencourtt_barbershop', logo: 'img/logo.png', barbeiros: [{ nome: 'Hugo Bittencourtt', comissao: 0, dono: true }, { nome: 'Cassio Bittencourtt', comissao: 50 }], atendente: 'Breno Borges', servicos: [['Corte', 30, 30], ['Barba', 20, 30], ['Corte + Barba', 45, 60], ['Platinado', 90, 90], ['Sobrancelha', 10, 15], ['Pigmentação', 20, 30], ['Corte infantil', 25, 30]].map(([nome, preco, duracao]) => ({ nome, preco, duracao })) }; }
let CF = null; // configuração em edição
// clientes de barbearia que ainda não têm sistema nem link aguardando
const semLink = () => S.clientes.filter(c => c.status === 'ativo' && /barb/i.test((c.sistema || '') + ' ' + (c.empresa || '')) && !(S.bars || []).some(b => b.id === c.bid) && !(S.convites || []).some(v => v.cliente === c.id && stConv(v).k === 'vence'));
ACT.novoLink = el => {
  const cli = el?.dataset?.cli ? S.clientes.find(c => c.id === el.dataset.cli) : null, conv = el?.dataset?.conv ? (S.convites || []).find(c => c.id === el.dataset.conv) : null;
  CF = conv ? { convId: conv.id, email: conv.email || '', cliente: conv.cliente || '', empresa: conv.empresa, whatsapp: conv.whatsapp || '', cidade: conv.cidade || '', bid: conv.bid, dias: Math.max(1, diasEntre(hoje(), conv.validoAte || hoje()) || 7), m: JSON.parse(JSON.stringify(conv.modelo || modeloPadrao(conv.empresa))) }
    : { email: cli?.email || '', cliente: cli?.id || '', empresa: cli?.empresa || '', whatsapp: cli?.whatsapp || '', cidade: cli?.cidade || 'Pilão Arcado - BA', bid: cli?.bid || slugB(cli?.empresa || ''), dias: 7, m: { ...modeloPadrao(cli?.empresa), logo: logoCli(cli)?.startsWith('data:') ? logoCli(cli) : '' } };
  if (cli && !conv && /bittencourt/i.test(cli.empresa || '')) { const lg = CF.m.logo; CF.m = { ...modeloBittencourtt(), nome: cli.empresa, logo: lg || 'img/logo.png' }; }
  pintaConf();
};
// Cadastro pronto vindo de um link (#novo=<base64 de JSON>), montado pelo Claude/IA a partir do Instagram do cliente
async function lerNovo() {
  const h = location.hash.match(/^#novo=([\w\-=%]+)/); if (!h) return null;
  if (/^[a-z0-9-]{2,40}$/.test(h[1])) { try { const r = await fetch(`novos/${h[1]}.json?t=${Date.now()}`); if (r.ok) return await r.json(); } catch { } toast('Cadastro não encontrado', 'erro'); return null; } // link curto: painel/novos/<codigo>.json
  try { const b = decodeURIComponent(h[1]).replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)))); } catch { toast('Link de cadastro inválido', 'erro'); return null; }
}
async function abrirNovo() {
  const n = await lerNovo(); history.replaceState(null, '', location.pathname + location.search); if (!n) return;
  ACT.novoLink();
  const m = CF.m, hr = n.horarios || {};
  Object.assign(CF, { empresa: n.nome || '', whatsapp: telLimpo(n.zap || ''), cidade: n.cidade || '', email: n.email || '', bid: slugB(n.codigo || n.nome || ''), dias: +n.dias || 7 });
  Object.assign(m, { nome: n.nome || '', instagram: (n.insta || '').replace(/^@/, ''), endereco: n.end || '', atendente: n.atendente || '' });
  if (n.dono || n.barbeiros) m.barbeiros = [{ nome: n.dono || '', comissao: 0, dono: true }, ...(n.barbeiros || []).map(([nome, comissao]) => ({ nome, comissao: +comissao || 50 }))];
  if (n.servicos?.length) m.servicos = n.servicos.map(([nome, preco, duracao]) => ({ nome, preco: +preco || 0, duracao: +duracao || 30 }));
  for (let d = 0; d < 7; d++) if (d in hr) m.horarios[d] = hr[d] ? { aberto: true, ini: hr[d].split('-')[0], fim: hr[d].split('-')[1] } : { ...m.horarios[d], aberto: false };
  if (n.intervalo) m.intervalo = +n.intervalo;
  CF._bidMexeu = true; pintaConf(); toast('Cadastro pronto: confira e toque em "Gerar link pronto"', 'ok');
}
ACT.editarLink = el => (S.convites || []).find(c => c.id === el.dataset.id)?.tipo === 'atelie' ? ACT.novoLinkAtl({ dataset: { conv: el.dataset.id } }) : (S.convites || []).find(c => c.id === el.dataset.id)?.tipo === 'marmoraria' ? ACT.novoLinkMarm({ dataset: { conv: el.dataset.id } }) : (S.convites || []).find(c => c.id === el.dataset.id)?.tipo === 'unhas' ? ACT.novoLinkUnhas({ dataset: { conv: el.dataset.id } }) : (S.convites || []).find(c => c.id === el.dataset.id)?.tipo === 'mercadinho' ? ACT.novoLinkMerc({ dataset: { conv: el.dataset.id } }) : ACT.novoLink({ dataset: { conv: el.dataset.id } });
function pintaConf() {
  const m = CF.m, inp = (k, v, ph = '', t = 'text', ex = '') => `<input data-in="cf" data-k="${k}" type="${t}" value="${esc(v ?? '')}" placeholder="${esc(ph)}" ${ex}>`;
  const sc = $('#sheet .sh')?.scrollTop || 0, jaAberto = !$('#sheet').hidden && $('#sheet').classList.contains('cf');
  (jaAberto ? h => { $('#sheet .sh').innerHTML = h; } : h => sheet(h, 'larga cf'))(`${shTop(CF.convId ? 'Editar a configuração' : 'Configurar o sistema do cliente', 'Tudo que você preencher aqui já vem pronto quando o dono entrar pelo link')}
    <div class="cf-prev"><div class="cf-logo">${m.logo ? `<img src="${esc(srcLogo(m.logo))}" alt="">` : `<i style="--c:${corDe(m.nome || 'x')}">${esc(iniciais(m.nome || '?'))}</i>`}</div><div><b>${esc(m.nome || 'Nome da barbearia')}</b><small>${esc(CF.cidade || '')}${m.instagram ? ' · @' + esc(m.instagram) : ''}</small><span class="mut">${m.barbeiros.filter(b => b.nome).length} barbeiro(s) · ${m.servicos.length} serviços${m.atendente ? ' · atendente ' + esc(m.atendente.split(' ')[0]) : ''}</span></div>
      <div class="cf-mod"><small>Começar de</small><button class="btn sm" data-act="cfModelo" data-m="padrao">Modelo padrão</button><button class="btn sm" data-act="cfModelo" data-m="bitt">Igual à Bittencourtt</button></div></div>
    <div class="form">
      <h4>1 · Empresa</h4>
      <label><span>Cliente da cobrança</span><select data-in="cfCli"><option value="">Cliente novo (cadastro depois)</option>${S.clientes.filter(c => !c.bid || c.bid === CF.bid || !(S.bars || []).some(b => b.id === c.bid)).map(c => `<option value="${c.id}" ${CF.cliente === c.id ? 'selected' : ''}>${esc(c.empresa)}</option>`).join('')}</select></label>
      <div class="row2"><label><span>Nome da barbearia</span>${inp('m.nome', m.nome, 'Ex.: Barbearia do Zé')}</label><label><span>Logo</span><div class="cf-up"><label class="btn sm">${I.plus}${m.logo ? 'Trocar' : 'Escolher'} imagem<input type="file" accept="image/*" data-in="cfLogo" hidden></label>${m.logo ? '<button class="btn sm ghost" data-act="cfSemLogo">Tirar</button>' : ''}</div></label></div>
      <label><span>Gmail do dono (só esse Gmail consegue usar o link)</span>${inp('email', CF.email, 'dono@gmail.com', 'email')}</label>
      <div class="row3"><label><span>WhatsApp da barbearia</span>${inp('whatsapp', telBonito(CF.whatsapp), '(74) 9 9999-9999', 'tel')}</label><label><span>Cidade</span>${inp('cidade', CF.cidade, 'Pilão Arcado - BA')}</label><label><span>Instagram</span>${inp('m.instagram', m.instagram, 'sem o @')}</label></div>
      <label><span>Endereço (aparece na página de agendamento)</span>${inp('m.endereco', m.endereco, 'Rua, número, bairro')}</label>

      <h4>2 · Equipe</h4>
      <div class="cf-lista">${m.barbeiros.map((b, i) => `<div class="cf-row b"><input data-in="cfArr" data-a="barbeiros" data-i="${i}" data-f="nome" value="${esc(b.nome)}" placeholder="Nome do barbeiro"><label class="cf-pct"><input data-in="cfArr" data-a="barbeiros" data-i="${i}" data-f="comissao" type="number" min="0" max="100" value="${b.comissao || 0}"><span>% dos cortes</span></label><label class="cf-dono"><input type="radio" name="cfDono" data-in="cfDono" data-i="${i}" ${b.dono ? 'checked' : ''}><span>Dono</span></label>${m.barbeiros.length > 1 ? `<button class="ib" data-act="cfTira" data-a="barbeiros" data-i="${i}">${I.x}</button>` : ''}</div>`).join('')}</div>
      <button class="btn sm ghost" data-act="cfMais" data-a="barbeiros">${I.plus}Barbeiro</button>
      <label><span>Atendente do balcão (opcional)</span>${inp('m.atendente', m.atendente, 'Ex.: Breno Borges')}</label>
      <p class="mut sm-t">O dono que entra pelo link fica como administrador. Depois ele cadastra o Gmail de cada barbeiro e do atendente dentro do sistema.</p>

      <h4>3 · Cortes e preços</h4>
      <div class="cf-lista">${m.servicos.map((s, i) => `<div class="cf-row s"><input data-in="cfArr" data-a="servicos" data-i="${i}" data-f="nome" value="${esc(s.nome)}" placeholder="Serviço"><label class="cf-pre"><span>R$</span><input data-in="cfArr" data-a="servicos" data-i="${i}" data-f="preco" type="number" min="0" step="0.5" value="${s.preco}"></label><label class="cf-pre"><input data-in="cfArr" data-a="servicos" data-i="${i}" data-f="duracao" type="number" min="5" step="5" value="${s.duracao}"><span>min</span></label><button class="ib" data-act="cfTira" data-a="servicos" data-i="${i}">${I.x}</button></div>`).join('')}</div>
      <button class="btn sm ghost" data-act="cfMais" data-a="servicos">${I.plus}Serviço</button>

      <h4>4 · Horário de funcionamento</h4>
      <div class="cf-hor">${[1, 2, 3, 4, 5, 6, 0].map(d => { const h = m.horarios[d] || { aberto: false, ini: '09:00', fim: '18:00' }; return `<div class="cf-h ${h.aberto ? '' : 'off'}"><label class="cf-dia"><input type="checkbox" data-in="cfDia" data-d="${d}" ${h.aberto ? 'checked' : ''}><span>${DIAS[d]}</span></label>${h.aberto ? `<input type="time" data-in="cfHora" data-d="${d}" data-f="ini" value="${h.ini}"><span class="mut">às</span><input type="time" data-in="cfHora" data-d="${d}" data-f="fim" value="${h.fim}">` : '<span class="mut">Fechado</span>'}</div>`; }).join('')}</div>
      <div class="row2"><label><span>Os horários da agenda andam de</span><select data-in="cf" data-k="m.intervalo">${[15, 20, 30, 40, 60].map(n => `<option value="${n}" ${+m.intervalo === n ? 'selected' : ''}>${n} em ${n} minutos</option>`).join('')}</select></label>
      <label><span>Cartão fidelidade</span><select data-in="cf" data-k="m.fidmeta"><option value="0" ${!m.fidelidade.ativo ? 'selected' : ''}>Desligado</option>${[5, 8, 10, 12, 15].map(n => `<option value="${n}" ${m.fidelidade.ativo && m.fidelidade.meta === n ? 'selected' : ''}>A cada ${n} atendimentos, 1 corte grátis</option>`).join('')}</select></label></div>
      <label class="tg-l"><input type="checkbox" data-in="cfOnline" ${m.online.ativo ? 'checked' : ''}><span><b>Agendamento online pelo link</b><small>O cliente marca sozinho pelo Instagram/WhatsApp${m.online.autoConfirmar ? ' · confirma sozinho' : ' · a barbearia confirma'}</small></span></label>

      <h4>5 · Link</h4>
      <div class="row2"><label><span>Código do sistema</span>${inp('bid', CF.bid, 'barbearia-do-ze')}</label><label><span>Link vale por (dias)</span>${inp('dias', CF.dias, '7', 'number', 'min="1" max="60"')}</label></div>
    </div>
    <div class="sh-foot"><button class="btn ghost" data-act="fechar">Cancelar</button><button class="btn pri" data-act="criarLink">${I.check}${CF.convId ? 'Salvar configuração' : 'Gerar link pronto'}</button></div>`);
  const sh = $('#sheet .sh'); if (sh) sh.scrollTop = sc;
}
const setCF = (k, v) => { if (k.startsWith('m.')) CF.m[k.slice(2)] = v; else CF[k] = v; };
IN.cf = el => {
  const k = el.dataset.k; let v = el.value;
  if (k === 'm.intervalo') v = +v; if (k === 'dias') v = +v;
  if (k === 'm.fidmeta') { CF.m.fidelidade = +v ? { ativo: true, meta: +v } : { ativo: false, meta: 10 }; return; }
  if (k === 'bid') { v = slugB(v); CF._bidMexeu = true; }
  if (k === 'whatsapp') v = telLimpo(v);
  if (k === 'email') v = v.trim().toLowerCase();
  setCF(k, v);
  if (k === 'm.nome') { CF.empresa = v; if (!CF._bidMexeu && !CF.convId) { CF.bid = slugB(v); const b = $('[data-k=bid]'); if (b) b.value = CF.bid; } const p = $('.cf-prev b'); if (p) p.textContent = v || 'Nome da barbearia'; }
};
IN.cfCli = el => { CF.cliente = el.value; const c = S.clientes.find(x => x.id === el.value); if (c) { CF.m.nome = CF.m.nome || c.empresa; CF.empresa = CF.m.nome; CF.whatsapp = CF.whatsapp || c.whatsapp || ''; CF.cidade = c.cidade || CF.cidade; if (!CF._bidMexeu) CF.bid = c.bid || slugB(CF.m.nome); } pintaConf(); };
IN.cfArr = el => { const it = CF.m[el.dataset.a][+el.dataset.i], f = el.dataset.f; it[f] = ['comissao', 'preco', 'duracao'].includes(f) ? +el.value || 0 : el.value; };
IN.cfDono = el => { CF.m.barbeiros.forEach((b, i) => b.dono = i === +el.dataset.i); };
IN.cfDia = el => { const d = el.dataset.d, h = CF.m.horarios[d] || { ini: '09:00', fim: '18:00' }; CF.m.horarios[d] = { ...h, aberto: el.checked }; pintaConf(); };
IN.cfHora = el => { CF.m.horarios[el.dataset.d][el.dataset.f] = el.value; };
IN.cfOnline = el => { CF.m.online.ativo = el.checked; };
IN.cfLogo = el => {
  const f = el.files?.[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), s = Math.max(n / im.width, n / im.height); x.drawImage(im, (n - im.width * s) / 2, (n - im.height * s) / 2, im.width * s, im.height * s); URL.revokeObjectURL(url); CF.m.logo = c.toDataURL('image/png').length < 140000 ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.88); pintaConf(); };
  im.src = url;
};
ACT.cfSemLogo = () => { CF.m.logo = ''; pintaConf(); };
ACT.cfMais = el => { const a = el.dataset.a; CF.m[a].push(a === 'barbeiros' ? { nome: '', comissao: 50 } : { nome: '', preco: 0, duracao: 30 }); pintaConf(); setTimeout(() => { const l = document.querySelectorAll(`[data-a="${a}"][data-f="nome"]`); l[l.length - 1]?.focus(); }, 50); };
ACT.cfTira = el => { const a = el.dataset.a, i = +el.dataset.i; const era = CF.m[a][i]; CF.m[a].splice(i, 1); if (a === 'barbeiros' && era.dono && CF.m.barbeiros[0]) CF.m.barbeiros[0].dono = true; pintaConf(); };
ACT.cfModelo = async el => {
  if (!confirm('Trocar a equipe, os serviços e os horários pelo modelo escolhido?')) return;
  const a = CF.m, keep = { nome: a.nome, logo: a.logo, instagram: a.instagram, endereco: a.endereco, barbeiros: a.barbeiros?.length ? a.barbeiros : modeloPadrao().barbeiros, atendente: a.atendente || '' };
  const base = el.dataset.m === 'bitt' ? modeloBittencourtt() : modeloPadrao(keep.nome);
  CF.m = { ...base, ...keep }; // do modelo só vêm serviços, horários e regras; nome, logo, Instagram, endereço e equipe continuam os do cliente
  if (!CF.m.nome) CF.m.nome = keep.nome || '';
  CF.empresa = CF.m.nome; if (!CF._bidMexeu && !CF.convId) CF.bid = slugB(CF.m.nome); pintaConf();
};
ACT.criarLink = async el => {
  const m = CF.m; m.nome = (m.nome || '').trim(); CF.empresa = m.nome;
  if (!m.nome) return toast('Informe o nome da barbearia', 'erro');
  m.barbeiros = m.barbeiros.filter(b => b.nome.trim()); if (!m.barbeiros.length) return toast('Cadastre pelo menos um barbeiro', 'erro');
  if (!m.barbeiros.some(b => b.dono)) m.barbeiros[0].dono = true;
  m.servicos = m.servicos.filter(s => s.nome.trim()); if (!m.servicos.length) return toast('Cadastre pelo menos um serviço', 'erro');
  const bid = slugB(CF.bid || m.nome); if (!bid) return toast('Informe o código do sistema', 'erro');
  if ((S.bars || []).some(b => b.id === bid)) return toast('Já existe um sistema com esse código. Troque o código.', 'erro');
  if ((S.convites || []).some(c => c.bid === bid && c.id !== CF.convId && stConv(c).k === 'vence')) return toast('Já tem um link aguardando com esse código', 'erro');
  if (CF.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CF.email)) return toast('Gmail do dono inválido', 'erro');
  if (el) el.disabled = true;
  const id = CF.convId || Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  const d = { sistema: 'barbearia', empresa: m.nome, email: CF.email || '', whatsapp: CF.whatsapp || '', cidade: (CF.cidade || '').trim(), bid, cliente: CF.cliente || '', contato: S.cfg.whatsapp || '', validoAte: addDays(hoje(), Math.max(1, +CF.dias || 7)), usado: false, modelo: m, ...(CF.convId ? { editadoEm: new Date().toISOString() } : { criadoEm: new Date().toISOString() }) };
  try {
    await DB.set('/convites', id, d, !!CF.convId);
    if (CF.cliente) await DB.set('/hrsm_clientes', CF.cliente, { bid, ...(CF.email ? { email: CF.email } : {}) }, true);
    if (CF.convId) { fechar(); toast('Configuração salva', 'ok'); } else linkPronto(id, d);
  } catch (e) { toast('Erro: ' + (e.code || e.message), 'erro'); if (el) el.disabled = false; }
};
function linkPronto(id, d) {
  const url = linkConvite(id);
  sheet(`${shTop('Link pronto', `${esc(d.empresa)} · vale até ${dataCurta(d.validoAte)}`)}
    <div class="link-box"><code>${esc(url)}</code><button class="btn sm" data-act="copiarLink" data-id="${id}">${I.copy}Copiar</button></div>
    <ol class="passos"><li>Mande o link pro dono da barbearia</li><li>Ele abre e entra com o Gmail dele</li><li>Toca em <b>Criar minha barbearia</b>: o sistema já abre com a logo, a equipe, os cortes e os horários que você configurou. Aparece aqui em Apps</li></ol>
    <div class="sh-foot col">${d.whatsapp ? `<button class="btn wa" data-act="enviarLink" data-id="${id}">${I.wa}Mandar no WhatsApp</button>` : ''}<button class="btn ghost" data-act="ir" data-v="apps">Ok</button></div>`);
}
const msgLink = c => ['unhas', 'marmoraria', 'atelie'].includes(c.tipo) ? `Oi! Aqui é o Hangel, da *HR Smart*.\n\nSeu acesso ao sistema do *${c.empresa}* está pronto.\n\n1. Abra no celular: ${linkConvite(c.id, c.tipo)}\n2. Instale o aplicativo, a tela mostra onde tocar\n3. Abra pelo ícone novo e crie seu acesso${c.email ? ', com o e-mail *' + c.email + '*' : ''}\n\nO convite é só seu e funciona uma vez.` : c.tipo === 'mercadinho' ? `Oi! 👋 Aqui é o Hangel, da *HR Smart*.\n\nSeu acesso ao sistema do *${c.empresa}* está pronto 🛒\n\n1. Abra este link: ${linkConvite(c.id, 'mercadinho')}\n2. Entre com o Gmail ${c.email ? '*' + c.email + '*' : 'que vai ser o administrador'}\n3. Toque em *Criar meu mercadinho*\n\nO link vale até ${dataCurta(c.validoAte)} e é só pra você. Qualquer dúvida, me chama!` : `Oi! 👋 Aqui é o Hangel, da *HR Smart*.\n\nSeu acesso ao sistema da *${c.empresa}* está pronto 💈\n\n1. Abra este link: ${linkConvite(c.id)}\n2. Entre com o Gmail ${c.email ? '*' + c.email + '*' : 'que vai ser o administrador'}\n3. Toque em *Criar minha barbearia*\n\nO link vale até ${dataCurta(c.validoAte)} e é só pra você. Qualquer dúvida, me chama!`;
ACT.copiarLink = async el => { try { await navigator.clipboard.writeText(linkConvite(el.dataset.id, el.dataset.t)); toast('Link copiado', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
ACT.enviarLink = el => { const c = { id: el.dataset.id, ...(S.convites || []).find(x => x.id === el.dataset.id) }; open(waLink(c.whatsapp, msgLink(c)), '_blank'); };
ACT.cancelarLink = async el => { if (!confirm('Cancelar este link? Quem tiver ele não consegue mais criar a barbearia.')) return; await DB.set('/convites', el.dataset.id, { cancelado: true }, true); toast('Link cancelado'); };
ACT.suspender = el => {
  const b = [...(S.bars || []), ...(S.mercs || []), ...(S.ests || []), ...(S.marms || []), ...(S.atls || [])].find(x => x.id === el.dataset.b);
  sheet(`${shTop('Suspender o sistema', esc(b?.nome || ''))}
    <p class="mut">Ao suspender, todo mundo do sistema (dono e equipe) vê uma tela de "Sistema suspenso" com um botão pra falar com você. Os dados ficam guardados e voltam quando você reativar.</p>
    <div class="form"><label><span>Mensagem que eles vão ver</span><textarea id="sMot" rows="2">Mensalidade em atraso. Fale com a HR Smart pra liberar o sistema.</textarea></label></div>
    <div class="sh-foot"><button class="btn ghost" data-act="fechar">Voltar</button><button class="btn" style="border-color:var(--red);color:var(--red)" data-act="confSusp" data-b="${el.dataset.b}">${I.alert}Suspender agora</button></div>`);
};
ACT.confSusp = async el => { await DB.set('/licencas', el.dataset.b, { bloqueado: true, motivo: $('#sMot').value.trim(), bloqueadoEm: new Date().toISOString(), contato: S.cfg.whatsapp || '' }, true); fechar(); toast('Sistema suspenso', 'ok'); };
ACT.reativar = async el => { await DB.set('/licencas', el.dataset.b, { bloqueado: false, motivo: '' }, true); toast('Sistema liberado de novo', 'ok'); };
ACT.vincular = el => {
  sheet(`${shTop('Ligar a um cliente', 'A mensalidade desse cliente passa a aparecer dentro do sistema')}
    <div class="lista">${S.clientes.map(c => `<button class="lc-i" data-act="confVinc" data-b="${el.dataset.b}" data-id="${c.id}"><i class="av" style="--c:${corDe(c.empresa)}">${esc(iniciais(c.empresa))}</i><span><b>${esc(c.empresa)}</b><small>${esc(c.sistema || '')}${c.bid ? ' · ligado a ' + esc(c.bid) : ''}</small></span>${I.r}</button>`).join('') || '<p class="mut">Cadastre o cliente primeiro em Clientes.</p>'}</div>`);
};
ACT.confVinc = async el => { await DB.set('/hrsm_clientes', el.dataset.id, { bid: el.dataset.b }, true); fechar(); toast('Cliente ligado ao sistema', 'ok'); setTimeout(() => sincLicenca({ ...S.clientes.find(c => c.id === el.dataset.id), bid: el.dataset.b }), 200); };


// ======================================================= MERCADINHO (sistema mercadinho/ · mesmo Firebase)
I.cart = '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>';
async function carregarStatsMerc() {
  const n = (S.mercs || []).length;
  if (S._statsMN === n && Date.now() - (S._statsMEm || 0) < 120000) return; S._statsMN = n; S._statsMEm = Date.now();
  const de = new Date(Date.now() - 7 * 864e5).toISOString(), st = {};
  await Promise.all((S.mercs || []).map(async m => {
    try {
      const [vs, acs] = await Promise.all([DB.query(`/mercadinhos/${m.id}/vendas`, { campo: 'criado_em', de }), DB.query('/acessos', { campo: 'bid', eq: m.id })]);
      const ok = vs.filter(v => v.status !== 'cancelada');
      st[m.id] = { vendas: ok.length, total: ok.reduce((t, v) => t + (+v.total || 0), 0), equipe: acs.length };
    } catch (e) { st[m.id] = { erro: true }; }
  }));
  S.statsM = st; if (S.view === 'apps') render();
}
const EXES_M = {}; // instaladores com a marca do cliente (desktop-mercadinho/marcas): { 'codigo': 'Nome-Instalador.exe' }
const exeMerc = bid => 'https://github.com/hrmarmoresegranitos5-jpg/hrsmart/releases/download/mercadinho-app/' + (EXES_M[bid] || 'Mercadinho-HR-Smart-Instalador.exe');
ACT.copiarExeMerc = async el => { try { await navigator.clipboard.writeText(exeMerc(el.dataset.b)); toast(EXES_M[el.dataset.b] ? 'Link do programa com a marca deles copiado' : 'Link do programa copiado (abre com a logo deles depois do primeiro acesso)', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
ACT.copiarDonoMerc = async () => { try { await navigator.clipboard.writeText(new URL('../mercadinho/dono/', location.href).href); toast('Link do app do dono copiado', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
// ---------- Configurar o mercadinho do cliente (vai junto com o link) ----------
let CM = null;
ACT.novoLinkMerc = el => {
  const cli = el?.dataset?.cli ? S.clientes.find(c => c.id === el.dataset.cli) : null, conv = el?.dataset?.conv ? (S.convites || []).find(c => c.id === el.dataset.conv) : null;
  const base = { nome: '', logo: '', cnpj: '', endereco: '', largura: 58, balanca: true, descontoCaixaPct: 5, msgCupom: 'Obrigado pela preferência! Volte sempre.', equipe: [''] };
  CM = conv ? { convId: conv.id, email: conv.email || '', cliente: conv.cliente || '', whatsapp: conv.whatsapp || '', cidade: conv.cidade || '', bid: conv.bid, dias: Math.max(1, diasEntre(hoje(), conv.validoAte || hoje()) || 7), m: { ...base, ...JSON.parse(JSON.stringify(conv.modelo || {})), nome: conv.empresa } }
    : { email: cli?.email || '', cliente: cli?.id || '', whatsapp: cli?.whatsapp || '', cidade: cli?.cidade || 'Pilão Arcado - BA', bid: cli?.bid || slugB(cli?.empresa || ''), dias: 7, m: { ...base, nome: cli?.empresa || '' } };
  if (!CM.m.equipe?.length) CM.m.equipe = [''];
  pintaConfMerc();
};
function pintaConfMerc() {
  const m = CM.m, inp = (k, v, ph = '', t = 'text', ex = '') => `<input data-in="cm" data-k="${k}" type="${t}" value="${esc(v ?? '')}" placeholder="${esc(ph)}" ${ex}>`;
  const sc = $('#sheet .sh')?.scrollTop || 0, jaAberto = !$('#sheet').hidden && $('#sheet').classList.contains('cm');
  (jaAberto ? h => { $('#sheet .sh').innerHTML = h; } : h => sheet(h, 'larga cf cm'))(`${shTop(CM.convId ? 'Editar o mercadinho' : 'Configurar o mercadinho do cliente', 'Tudo que você preencher aqui já vem pronto quando o dono entrar pelo link')}
    <div class="cf-prev"><div class="cf-logo">${m.logo ? `<img src="${esc(m.logo)}" alt="">` : `<i style="--c:${corDe(m.nome || 'x')}">${esc(iniciais(m.nome || '?'))}</i>`}</div><div><b>${esc(m.nome || 'Nome do mercadinho')}</b><small>${esc(CM.cidade || '')}</small><span class="mut">Caixa com leitor, estoque, fiado e fechamento · impressora ${m.largura} mm${m.balanca ? ' · com balança' : ''}</span></div></div>
    <div class="form">
      <h4>1 · Empresa</h4>
      <label><span>Cliente da cobrança</span><select data-in="cmCli"><option value="">Cliente novo (cadastro depois)</option>${S.clientes.filter(c => !c.bid || c.bid === CM.bid || ![...(S.bars || []), ...(S.mercs || [])].some(b => b.id === c.bid)).map(c => `<option value="${c.id}" ${CM.cliente === c.id ? 'selected' : ''}>${esc(c.empresa)}</option>`).join('')}</select></label>
      <div class="row2"><label><span>Nome do mercadinho</span>${inp('m.nome', m.nome, 'Ex.: Mercadinho do Zé')}</label><label><span>Logo</span><div class="cf-up"><label class="btn sm">${I.plus}${m.logo ? 'Trocar' : 'Escolher'} imagem<input type="file" accept="image/*" data-in="cmLogo" hidden></label>${m.logo ? '<button class="btn sm ghost" data-act="cmSemLogo">Tirar</button>' : ''}</div></label></div>
      <label><span>Gmail do dono (só esse Gmail consegue usar o link)</span>${inp('email', CM.email, 'dono@gmail.com', 'email')}</label>
      <div class="row3"><label><span>WhatsApp do mercadinho</span>${inp('whatsapp', telBonito(CM.whatsapp), '(74) 9 9999-9999', 'tel')}</label><label><span>Cidade</span>${inp('cidade', CM.cidade, 'Pilão Arcado - BA')}</label><label><span>CNPJ (opcional)</span>${inp('m.cnpj', m.cnpj, '00.000.000/0001-00')}</label></div>
      <label><span>Endereço (sai no cupom)</span>${inp('m.endereco', m.endereco, 'Rua, número, bairro')}</label>

      <h4>2 · Caixa</h4>
      <div class="row3"><label><span>Impressora térmica</span><select data-in="cm" data-k="m.largura">${[58, 80].map(n => `<option value="${n}" ${+m.largura === n ? 'selected' : ''}>${n} mm</option>`).join('')}</select></label>
        <label><span>Desconto que o caixa dá sem o dono</span><select data-in="cm" data-k="m.descontoCaixaPct">${[0, 3, 5, 10].map(n => `<option value="${n}" ${+m.descontoCaixaPct === n ? 'selected' : ''}>${n ? 'Até ' + n + '%' : 'Nenhum'}</option>`).join('')}</select></label>
        <label><span>Mensagem no fim do cupom</span>${inp('m.msgCupom', m.msgCupom)}</label></div>
      <label class="tg-l"><input type="checkbox" data-in="cmBal" ${m.balanca ? 'checked' : ''}><span><b>Usa balança com etiqueta</b><small>Lê sozinho o código da etiqueta (pão, frios, carne, hortifrúti)</small></span></label>

      <h4>3 · Equipe do caixa</h4>
      <div class="cf-lista">${m.equipe.map((n, i) => `<div class="cf-row" style="grid-template-columns:1fr 38px"><input data-in="cmEq" data-i="${i}" value="${esc(n)}" placeholder="Nome de quem vai usar o caixa">${m.equipe.length > 1 ? `<button class="ib" data-act="cmTiraEq" data-i="${i}">${I.x}</button>` : '<span></span>'}</div>`).join('')}</div>
      <button class="btn sm ghost" data-act="cmMaisEq">${I.plus}Pessoa</button>
      <p class="mut sm-t">O dono entra pelo link como administrador. Dentro do sistema (Ajustes → Equipe), ele gera um código de 15 minutos pra cada pessoa entrar com o Gmail dela.</p>

      <h4>4 · Link</h4>
      <div class="row2"><label><span>Código do sistema</span>${inp('bid', CM.bid, 'mercadinho-do-ze')}</label><label><span>Link vale por (dias)</span>${inp('dias', CM.dias, '7', 'number', 'min="1" max="60"')}</label></div>
    </div>
    <div class="sh-foot"><button class="btn ghost" data-act="fechar">Cancelar</button><button class="btn pri" data-act="criarLinkMerc">${I.check}${CM.convId ? 'Salvar configuração' : 'Gerar link pronto'}</button></div>`);
  const sh = $('#sheet .sh'); if (sh) sh.scrollTop = sc;
}
IN.cm = el => {
  const k = el.dataset.k; let v = el.value;
  if (['m.largura', 'm.descontoCaixaPct', 'dias'].includes(k)) v = +v;
  if (k === 'bid') { v = slugB(v); CM._bidMexeu = true; }
  if (k === 'whatsapp') v = telLimpo(v);
  if (k === 'email') v = v.trim().toLowerCase();
  if (k.startsWith('m.')) CM.m[k.slice(2)] = v; else CM[k] = v;
  if (k === 'm.nome') { if (!CM._bidMexeu && !CM.convId) { CM.bid = slugB(v); const b = $('[data-in=cm][data-k=bid]'); if (b) b.value = CM.bid; } const p = $('.cf-prev b'); if (p) p.textContent = v || 'Nome do mercadinho'; }
};
IN.cmCli = el => { CM.cliente = el.value; const c = S.clientes.find(x => x.id === el.value); if (c) { CM.m.nome = CM.m.nome || c.empresa; CM.whatsapp = CM.whatsapp || c.whatsapp || ''; CM.cidade = c.cidade || CM.cidade; CM.email = CM.email || c.email || ''; if (!CM._bidMexeu) CM.bid = c.bid || slugB(CM.m.nome); } pintaConfMerc(); };
IN.cmEq = el => { CM.m.equipe[+el.dataset.i] = el.value; };
IN.cmBal = el => { CM.m.balanca = el.checked; };
IN.cmLogo = el => {
  const f = el.files?.[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), s = Math.max(n / im.width, n / im.height); x.drawImage(im, (n - im.width * s) / 2, (n - im.height * s) / 2, im.width * s, im.height * s); URL.revokeObjectURL(url); CM.m.logo = c.toDataURL('image/png').length < 140000 ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.88); pintaConfMerc(); };
  im.src = url;
};
ACT.cmSemLogo = () => { CM.m.logo = ''; pintaConfMerc(); };
ACT.cmMaisEq = () => { CM.m.equipe.push(''); pintaConfMerc(); setTimeout(() => { const l = document.querySelectorAll('[data-in=cmEq]'); l[l.length - 1]?.focus(); }, 50); };
ACT.cmTiraEq = el => { CM.m.equipe.splice(+el.dataset.i, 1); pintaConfMerc(); };
ACT.criarLinkMerc = async el => {
  const m = CM.m; m.nome = (m.nome || '').trim();
  if (!m.nome) return toast('Informe o nome do mercadinho', 'erro');
  m.equipe = m.equipe.map(n => n.trim()).filter(Boolean);
  const bid = slugB(CM.bid || m.nome); if (!bid) return toast('Informe o código do sistema', 'erro');
  if ([...(S.bars || []), ...(S.mercs || []), ...(S.ests || []), ...(S.marms || []), ...(S.atls || [])].some(b => b.id === bid)) return toast('Já existe um sistema com esse código. Troque o código.', 'erro');
  if ((S.convites || []).some(c => c.bid === bid && c.id !== CM.convId && stConv(c).k === 'vence')) return toast('Já tem um link aguardando com esse código', 'erro');
  if (CM.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CM.email)) return toast('Gmail do dono inválido', 'erro');
  if (el) el.disabled = true;
  const id = CM.convId || Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  const d = { tipo: 'mercadinho', sistema: 'mercadinho', empresa: m.nome, email: CM.email || '', whatsapp: CM.whatsapp || '', cidade: (CM.cidade || '').trim(), bid, cliente: CM.cliente || '', contato: S.cfg.whatsapp || '', validoAte: addDays(hoje(), Math.max(1, +CM.dias || 7)), usado: false, modelo: m, ...(CM.convId ? { editadoEm: new Date().toISOString() } : { criadoEm: new Date().toISOString() }) };
  try {
    await DB.set('/convites', id, d, !!CM.convId);
    if (CM.cliente) await DB.set('/hrsm_clientes', CM.cliente, { bid, sistema: 'Mercadinho', ...(CM.email ? { email: CM.email } : {}) }, true);
    if (CM.convId) { fechar(); toast('Configuração salva', 'ok'); } else linkProntoMerc(id, d);
  } catch (e) { toast('Erro: ' + (e.code || e.message), 'erro'); if (el) el.disabled = false; }
};
function linkProntoMerc(id, d) {
  const url = linkConvite(id, 'mercadinho');
  sheet(`${shTop('Link pronto', `${esc(d.empresa)} · vale até ${dataCurta(d.validoAte)}`)}
    <div class="link-box"><code>${esc(url)}</code><button class="btn sm" data-act="copiarLink" data-id="${id}" data-t="mercadinho">${I.copy}Copiar</button></div>
    <ol class="passos"><li>Mande o link pro dono do mercadinho</li><li>Ele abre e entra com o Gmail dele</li><li>Toca em <b>Criar meu mercadinho</b>: o sistema já abre com a logo e os ajustes do caixa que você configurou. Aparece aqui em Apps</li><li>Depois ele cadastra os produtos (um por um, bipando, ou pela planilha) e gera o acesso de cada caixa</li></ol>
    <div class="sh-foot col">${d.whatsapp ? `<button class="btn wa" data-act="enviarLink" data-id="${id}">${I.wa}Mandar no WhatsApp</button>` : ''}<button class="btn ghost" data-act="ir" data-v="apps">Ok</button></div>`);
}

// ======================================================= INSTALAR (celular e computador)
let EVT_INST = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); EVT_INST = e; render(); });
addEventListener('appinstalled', () => { EVT_INST = null; toast('HR Smart instalado', 'ok'); render(); });
const instalado = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch { return false; } };
const blocoInst = () => instalado() ? '' : `<section class="card inst"><div><b>${I.home} Instalar o HR Smart</b><span class="mut">No celular e no computador: ícone próprio e abre como aplicativo, sem procurar o link.</span></div><button class="btn pri" data-act="instalar">Instalar</button></section>`;
ACT.instalar = async () => {
  if (window.HRInstalar?.celular) return HRInstalar.abre({ nome: 'HR Smart', sub: 'Painel da empresa', depois: 'Depois, é só abrir pelo ícone.' });
  if (EVT_INST) { EVT_INST.prompt(); await EVT_INST.userChoice.catch(() => {}); EVT_INST = null; render(); return; }
  const ua = navigator.userAgent, ios = /iphone|ipad/i.test(ua), and = /android/i.test(ua);
  sheet(`${shTop('Instalar o HR Smart', ios ? 'iPhone' : and ? 'Celular Android' : 'Computador')}
    <ol class="passos">${ios ? '<li>Abra este endereço no <b>Safari</b></li><li>Toque em <b>Compartilhar</b> (quadrado com seta)</li><li><b>Adicionar à Tela de Início</b></li>'
      : and ? '<li>Abra no <b>Chrome</b></li><li>Toque nos <b>3 pontinhos ⋮</b></li><li><b>Instalar app</b> (ou "Adicionar à tela inicial")</li>'
      : '<li>Abra no <b>Chrome</b> ou no <b>Edge</b></li><li>Clique no ícone <b>Instalar</b> na ponta direita da barra de endereço (monitor com setinha)</li><li>Se não aparecer: <b>⋮ → Transmitir, salvar e compartilhar → Instalar página como app</b></li><li>Dica: clique com o botão direito no ícone da barra de tarefas → <b>Fixar</b></li>'}</ol>
    <div class="link-box"><code>${esc(location.origin + location.pathname)}</code><button class="btn sm" data-act="copiarPainel">${I.copy}Copiar</button></div>
    <div class="sh-foot"><button class="btn pri" data-act="fechar">Entendi</button></div>`);
};
ACT.copiarPainel = async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname); toast('Link copiado', 'ok'); } catch {} };

// ======================================================= ESTÚDIO DE UNHAS (sistema unhas/ · mesmo Firebase). Dados das clientes não aparecem aqui.
// Quem já é cliente e ainda não tem o acesso de verdade (só viu a demonstração): um toque abre o convite preenchido
const EST_PRONTOS = [{ empresa: 'Ellen Nails', bid: 'ellen-nails', ramo: 'unhas', plano: 'gratis' }, { empresa: 'Suellen Parlandim Beauty', bid: 'suellen-parlandim', ramo: 'olhar', plano: 'teste' }];
const semAcesso = () => { const tem = b => (S.ests || []).some(e => e.id === b) || (S.convites || []).some(c => c.bid === b && stConv(c).k === 'vence');
  return [...EST_PRONTOS, ...S.clientes.filter(c => ['Estúdio de unhas', 'Sobrancelhas e cílios', 'Estúdio completo'].includes(c.sistema) && !c.bid && !EST_PRONTOS.some(p => slugB(c.empresa || '').startsWith(p.bid.split('-')[0]))).map(c => ({ empresa: c.empresa, bid: slugB(c.empresa || ''), ramo: { 'Estúdio de unhas': 'unhas', 'Estúdio completo': 'completo' }[c.sistema] || 'olhar', plano: 'teste', whatsapp: c.whatsapp || '', cidade: c.cidade || '' }))].filter(p => p.bid && !tem(p.bid)); };
const linkReal = bid => new URL('../unhas/index.html?e=' + encodeURIComponent(bid), BASE()).href;
ACT.copiarReal = async el => { try { await navigator.clipboard.writeText(linkReal(el.dataset.b)); toast('Link do sistema dela copiado', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
ACT.acessoReal = el => ACT.novoLinkUnhas({ dataset: {} }, semAcesso().find(p => p.bid === el.dataset.b));
let CU = null; const planoCli = c => c.status !== 'ativo' ? { plano: 'teste' } : deGraca(c) ? { plano: 'gratis' } : { plano: 'mensal', ...(+c.plano?.valor ? { valorMes: +c.plano.valor } : {}) };
ACT.novoLinkUnhas = (el, pr) => {
  const c = (S.convites || []).find(x => x.id === el?.dataset?.conv);
  CU = c ? { id: c.id, empresa: c.empresa, email: c.email || '', whatsapp: c.whatsapp || '', cidade: c.cidade || '', bid: c.bid, dias: 7, ramo: c.modelo?.ramo || 'unhas' } : { empresa: '', email: '', whatsapp: '', cidade: 'Pilão Arcado', bid: '', dias: 7, ramo: 'unhas' };
  const cli = S.clientes.find(x => x.id === el?.dataset?.cli); if (cli && !c) Object.assign(CU, { empresa: cli.empresa, email: cli.email || '', whatsapp: cli.whatsapp || '', cidade: cli.cidade || CU.cidade, bid: slugB(cli.empresa), ramo: { 'Estúdio de unhas': 'unhas', 'Estúdio completo': 'completo' }[cli.sistema] || 'olhar', _b: 1, cli: cli.id, ...planoCli(cli) });
  if (pr?.bid) Object.assign(CU, pr, { cidade: pr.cidade || CU.cidade, _b: 1 });
  const inp = (k, v, ph = '', t = 'text') => `<input data-in="cu" data-k="${k}" type="${t}" value="${esc(v ?? '')}" placeholder="${esc(ph)}">`;
  sheet(`${shTop(c ? 'Editar o estúdio' : 'Novo estúdio', 'Os serviços do ramo já vêm cadastrados. A dona só coloca os preços.')}<div class="form">
    <label><span>O que ela faz</span><select data-in="cu" data-k="ramo">${[['unhas', 'Unhas'], ['olhar', 'Sobrancelhas e cílios'], ['completo', 'Unhas, sobrancelhas e cílios']].map(([k, t]) => `<option value="${k}" ${CU.ramo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label><span>Nome do estúdio</span>${inp('empresa', CU.empresa, 'Ex.: Ellen Nails')}</label><label><span>E-mail da dona (pode deixar vazio)</span>${inp('email', CU.email, 'dona@gmail.com', 'email')}<small class="mut">Preenchido: só esse e-mail usa o convite. Vazio: vale para a primeira pessoa que abrir, então mande só para ela.</small></label>
    <div class="row2"><label><span>WhatsApp</span>${inp('whatsapp', telBonito(CU.whatsapp), '(74) 9 9999-9999', 'tel')}</label><label><span>Cidade</span>${inp('cidade', CU.cidade)}</label></div>
    <label><span>Código (vai no link)</span>${inp('bid', CU.bid, 'ellen-nails')}</label>${CU.id ? '' : campoPlano({ plano: CU.plano || 'teste', ...(CU.valorMes ? { valorMes: CU.valorMes } : {}) }, 'Estúdio de unhas')}</div>
    <div class="sh-foot"><button class="btn ghost" data-act="fechar">Cancelar</button><button class="btn pri" data-act="criarLinkUnhas">${I.check}${c ? 'Salvar' : 'Gerar link pronto'}</button></div>`);
};
IN.cu = el => { const k = el.dataset.k; let v = el.value; if (k === 'bid') { v = slugB(v); CU._b = 1; } if (k === 'whatsapp') v = telLimpo(v); if (k === 'email') v = v.trim().toLowerCase(); CU[k] = v; if (k === 'empresa' && !CU._b && !CU.id) { CU.bid = slugB(v); const b = $('[data-in=cu][data-k=bid]'); if (b) b.value = CU.bid; } };
ACT.criarLinkUnhas = async el => {
  const empresa = (CU.empresa || '').trim(), bid = slugB(CU.bid || empresa); if (!empresa || !bid) return toast('Informe o nome do estúdio', 'erro');
  if (CU.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CU.email)) return toast('Confira o e-mail da dona', 'erro');
  if ([...(S.bars || []), ...(S.mercs || []), ...(S.ests || []), ...(S.marms || []), ...(S.atls || [])].some(b => b.id === bid)) return toast('Já existe um sistema com esse código. Troque o código.', 'erro');
  if ((S.convites || []).some(c => c.bid === bid && c.id !== CU.id && stConv(c).k === 'vence')) return toast('Já tem um link aguardando com esse código', 'erro');
  if (el) el.disabled = true;
  const id = CU.id || Array.from(crypto.getRandomValues(new Uint8Array(16)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  const pl = CU.id ? null : lePlano(); const d = { tipo: 'unhas', sistema: 'unhas', empresa, email: CU.email, whatsapp: CU.whatsapp || '', cidade: (CU.cidade || '').trim(), bid, validoAte: addDays(hoje(), 60), usado: false, modelo: { ramo: CU.ramo || 'unhas' }, ...(CU.id ? { editadoEm: new Date().toISOString() } : { criadoEm: new Date().toISOString() }) };
  try { if (pl) await DB.set('/licencas', bid, { ...pl, contato: S.cfg?.whatsapp || '' }, true); await DB.set('/convites', id, d, !!CU.id); if (CU.cli) await DB.set('/hrsm_clientes', CU.cli, { bid }, true); if (CU.id) { fechar(); return toast('Salvo', 'ok'); }
    CU_ULT = { ...d, id }; const url = linkConvite(id, 'unhas'); sheet(`${shTop('Link pronto', esc(empresa))}<div class="link-box"><code>${esc(url)}</code><button class="btn sm" data-act="copiarLink" data-id="${id}" data-t="unhas">${I.copy}Copiar</button></div><ol class="passos"><li>Mande o convite para a dona. Ele funciona uma vez só</li><li>Ela instala o aplicativo: a tela mostra onde tocar</li><li>Abre pelo ícone novo e cria o acesso${CU.email ? `, com ${esc(CU.email)}` : ''}</li></ol><div class="sh-foot"><button class="btn wa" data-act="enviarLink" data-id="${id}">${I.wa}Mandar no WhatsApp</button><button class="btn pri" data-act="fechar">Pronto</button></div>`);
  } catch (e) { toast('Erro: ' + (e.code || e.message), 'erro'); if (el) el.disabled = false; }
};

// ======================================================= MARMORARIA (sistema marmoraria/ · mesmo Firebase). Dados dos clientes dela não aparecem aqui.
let CMM = null;
ACT.novoLinkMarm = el => {
  const c = (S.convites || []).find(x => x.id === el?.dataset?.conv); CMM = c ? { id: c.id, empresa: c.empresa, email: c.email || '', whatsapp: c.whatsapp || '', cidade: c.cidade || '', bid: c.bid } : { empresa: '', email: '', whatsapp: '', cidade: '', bid: '' };
  const cli = S.clientes.find(x => x.id === el?.dataset?.cli); if (cli && !c) Object.assign(CMM, { empresa: cli.empresa, email: cli.email || '', whatsapp: cli.whatsapp || '', cidade: cli.cidade || '', bid: slugB(cli.empresa), _b: 1, cli: cli.id, ...planoCli(cli) });
  const inp = (k, v, ph = '', t = 'text') => `<input data-in="cm" data-k="${k}" type="${t}" value="${esc(v ?? '')}" placeholder="${esc(ph)}">`;
  sheet(`${shTop(c ? 'Editar a marmoraria' : 'Nova marmoraria', 'As pedras, cubas e serviços já vêm cadastrados com preços de exemplo. O dono troca pelos dele.')}<div class="form">
    <label><span>Nome da marmoraria</span>${inp('empresa', CMM.empresa, 'Ex.: Marmoraria Modelo')}</label><label><span>E-mail do dono (pode deixar vazio)</span>${inp('email', CMM.email, 'dono@gmail.com', 'email')}<small class="mut">Preenchido: só esse e-mail usa o convite. Vazio: vale para a primeira pessoa que abrir.</small></label>
    <div class="row2"><label><span>WhatsApp</span>${inp('whatsapp', telBonito(CMM.whatsapp), '(74) 9 9999-9999', 'tel')}</label><label><span>Cidade</span>${inp('cidade', CMM.cidade)}</label></div>
    <label><span>Código (vai no link do catálogo)</span>${CMM.id ? `<input value="${esc(CMM.bid)}" disabled>` : inp('bid', CMM.bid, 'marmoraria-modelo')}</label>${CMM.id ? '' : campoPlano({ plano: CMM.plano || 'teste', ...(CMM.valorMes ? { valorMes: CMM.valorMes } : {}) }, 'Marmoraria')}</div>
    <div class="sh-foot"><button class="btn ghost" data-act="fechar">Cancelar</button><button class="btn pri" data-act="criarLinkMarm">${I.check}${c ? 'Salvar' : 'Gerar link pronto'}</button></div>`);
};
IN.cm = el => { const k = el.dataset.k; let v = el.value; if (k === 'bid') { v = slugB(v); CMM._b = 1; } if (k === 'whatsapp') v = telLimpo(v); if (k === 'email') v = v.trim().toLowerCase(); CMM[k] = v; if (k === 'empresa' && !CMM._b && !CMM.id) { CMM.bid = slugB(v); const b = $('[data-in=cm][data-k=bid]'); if (b) b.value = CMM.bid; } };
ACT.criarLinkMarm = async el => {
  const empresa = (CMM.empresa || '').trim(), bid = slugB(CMM.bid || empresa); if (!empresa || !bid) return toast('Informe o nome da marmoraria', 'erro'); if (CMM.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CMM.email)) return toast('Confira o e-mail do dono', 'erro');
  if (!CMM.id && (lojaDe(bid) || licDe(bid) || (S.convites || []).some(c => c.bid === bid && !c.cancelado))) return toast('Já existe um sistema ou convite com esse código. Troque o código.', 'erro');
  el.disabled = true; const id = CMM.id || Array.from(crypto.getRandomValues(new Uint8Array(16)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''), ag = new Date().toISOString(), pl = CMM.id ? null : lePlano(), d = { tipo: 'marmoraria', sistema: 'marmoraria', empresa, email: CMM.email, whatsapp: CMM.whatsapp || '', cidade: (CMM.cidade || '').trim(), bid, validoAte: addDays(hoje(), 60), usado: false, ...(CMM.id ? { editadoEm: ag } : { criadoEm: ag }) };
  try { if (pl) await DB.set('/licencas', bid, { ...pl, contato: S.cfg?.whatsapp || '' }, true); await DB.set('/convites', id, d, !!CMM.id); if (CMM.cli) await DB.set('/hrsm_clientes', CMM.cli, { bid }, true); if (CMM.id) { fechar(); return toast('Salvo', 'ok'); }
    sheet(`${shTop('Link pronto', esc(empresa))}<div class="link-box"><code>${esc(linkConvite(id, 'marmoraria'))}</code><button class="btn sm" data-act="copiarLink" data-id="${id}" data-t="marmoraria">${I.copy}Copiar</button></div><ol class="passos"><li>Mande o convite para o dono. Ele funciona uma vez só</li><li>Ele instala o aplicativo: a tela mostra onde tocar</li><li>Abre pelo ícone novo e cria o acesso</li></ol><div class="sh-foot"><button class="btn wa" data-act="enviarLink" data-id="${id}">${I.wa}Mandar no WhatsApp</button><button class="btn pri" data-act="fechar">Pronto</button></div>`);
  } catch (e) { toast('Erro: ' + (e.code || e.message), 'erro'); el.disabled = false; }
};

// ======================================================= ATELIÊ (sistema atelie/ · mesmo Firebase). Dados dos clientes dela não aparecem aqui.
let CMA = null;
const logoAtl = () => `${CMA.marca?.logo ? `<img class="av lg logo" src="${esc(CMA.marca.logo)}" alt="Logo escolhida">` : ''}<label class="btn sm">${I.plus}${CMA.marca?.logo ? 'Trocar' : 'Escolher'} imagem<input type="file" accept="image/*" data-atl-logo hidden></label>`;
// A logo vai dentro do convite (pequena) com as cores tiradas dela: no primeiro acesso o sistema já nasce com a marca
async function marcaAtl(arq) {
  const im = await createImageBitmap(arq, { imageOrientation: 'from-image' }), k = Math.min(1, 420 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  let logo = c.toDataURL('image/png'); if (logo.length > 300000) { const x = c.getContext('2d'); x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); logo = c.toDataURL('image/jpeg', .88); }
  if (!window.HRCores) await import('../../kit/cores/cores.js'); const ps = await HRCores.paletasDaLogo(logo).catch(() => []);
  CMA.marca = { logo, cor: ps[0]?.cor || '', amb: ps[0]?.amb || '', paletas: ps.slice(0, 6) }; const x = $('#atlLogo'); if (x) x.innerHTML = logoAtl();
}
document.addEventListener('change', async e => { if (e.target.matches('[data-atl-modo]') && CMA) CMA.modo = e.target.value; const i = e.target.closest('[data-atl-logo]'), arq = i?.files[0]; if (arq && CMA) try { await marcaAtl(arq); } catch (x) { console.error(x); toast('Não consegui abrir essa imagem', 'erro'); } });
ACT.novoLinkAtl = el => {
  const c = (S.convites || []).find(x => x.id === el?.dataset?.conv), cli = S.clientes.find(x => x.id === el?.dataset?.cli); CMA = c ? { id: c.id, empresa: c.empresa, email: c.email || '', whatsapp: c.whatsapp || '', cidade: c.cidade || '', bid: c.bid, instagram: c.instagram || '', marca: c.marca || null, modo: c.modo || '', geral: !!c.geral } : { empresa: cli?.empresa || '', email: cli?.email || '', whatsapp: cli?.whatsapp || '', cidade: cli?.cidade || '', bid: slugB(cli?.empresa || ''), instagram: '', marca: null, cli: cli?.id || '', ...(el?.dataset?.geral || cli?.sistema === 'Fotos na nuvem' ? { geral: true, modo: 'fotos' } : {}) };
  const inp = (k, v, ph = '', t = 'text') => `<input data-in="ca" data-k="${k}" type="${t}" value="${esc(v ?? '')}" placeholder="${esc(ph)}">`;
  sheet(`${shTop(CMA.geral ? c ? 'Editar Fotos na nuvem' : 'Fotos na nuvem' : c ? 'Editar o ateliê' : 'Novo ateliê', CMA.geral ? 'Para qualquer negócio: câmera, galeria na nuvem, álbum por link e post. Com a logo aqui, já abre com a marca do cliente.' : 'Com a logo aqui, o sistema já abre com a marca e as cores dela.')}<div class="form">
    <label><span>Nome do ${CMA.geral ? 'negócio' : 'ateliê'}</span>${inp('empresa', CMA.empresa, CMA.geral ? 'Ex.: Doce Modelo' : 'Ex.: Ateliê Modelo')}</label><label><span>Logo (pode deixar para ela pôr)</span><div class="cf-up" id="atlLogo">${logoAtl()}</div></label><label><span>E-mail ${CMA.geral ? "do dono" : "da dona"} (pode deixar vazio)</span>${inp('email', CMA.email, 'dona@gmail.com', 'email')}<small class="mut">Preenchido: só esse e-mail usa o convite. Vazio: vale para a primeira pessoa que abrir.</small></label>
    <div class="row2"><label><span>WhatsApp</span>${inp('whatsapp', telBonito(CMA.whatsapp), '(74) 9 9999-9999', 'tel')}</label><label><span>Cidade</span>${inp('cidade', CMA.cidade)}</label></div>
    <label><span>Instagram</span>${inp('instagram', CMA.instagram, 'sem o @')}</label><label><span>Código (vai no link do site)</span>${CMA.id ? `<input value="${esc(CMA.bid)}" disabled>` : inp('bid', CMA.bid, 'atelie-modelo')}</label>${CMA.geral ? '' : `<label><span>Como ela vai usar</span><select data-atl-modo><option value="">Sistema completo</option><option value="fotos" ${CMA.modo === 'fotos' ? 'selected' : ''}>Só fotos na nuvem</option></select><small class="mut">Só fotos: abre nas fotos, com o botão da câmera, sem nada para cadastrar. Ela liga o resto em Ajustes quando quiser.</small></label>`}${CMA.id ? '' : campoPlano({ plano: el?.dataset?.gratis ? 'gratis' : cli?.status === 'ativo' && !deGraca(cli) ? 'mensal' : cli && deGraca(cli) && cli.status === 'ativo' ? 'gratis' : 'teste', ...(cli?.plano?.valor ? { valorMes: cli.plano.valor } : {}) }, CMA.geral ? 'Fotos na nuvem' : 'Ateliê de costura')}</div>
    <div class="sh-foot"><button class="btn ghost" data-act="fechar">Cancelar</button><button class="btn pri" data-act="criarLinkAtl">${I.check}${c ? 'Salvar' : 'Gerar link pronto'}</button></div>`);
};
IN.ca = el => { const k = el.dataset.k; let v = el.value; if (k === 'bid') { v = slugB(v); CMA._b = 1; } if (k === 'whatsapp') v = telLimpo(v); if (k === 'email') v = v.trim().toLowerCase(); if (k === 'instagram') v = v.trim().replace(/^.*instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, ''); CMA[k] = v; if (k === 'empresa' && !CMA._b && !CMA.id) { CMA.bid = slugB(v); const b = $('[data-in=ca][data-k=bid]'); if (b) b.value = CMA.bid; } };
ACT.criarLinkAtl = async el => {
  const empresa = (CMA.empresa || '').trim(), bid = slugB(CMA.bid || empresa); if (!empresa || !bid) return toast('Informe o nome', 'erro'); if (CMA.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CMA.email)) return toast('Confira o e-mail da dona', 'erro');
  if (!CMA.id && (lojaDe(bid) || licDe(bid) || (S.convites || []).some(c => c.bid === bid && !c.cancelado))) return toast('Já existe um sistema ou convite com esse código. Troque o código.', 'erro');
  el.disabled = true; const id = CMA.id || Array.from(crypto.getRandomValues(new Uint8Array(16)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''), ag = new Date().toISOString(), pl = CMA.id ? null : lePlano(), d = { tipo: 'atelie', sistema: 'atelie', empresa, email: CMA.email, whatsapp: CMA.whatsapp || '', cidade: (CMA.cidade || '').trim(), bid, instagram: CMA.instagram || '', marca: CMA.marca || null, modo: CMA.modo || '', ...(CMA.geral ? { geral: true } : {}), validoAte: addDays(hoje(), 60), usado: false, ...(CMA.id ? { editadoEm: ag } : { criadoEm: ag }) };
  try { if (pl) await DB.set('/licencas', bid, { ...pl, contato: S.cfg?.whatsapp || '' }, true); await DB.set('/convites', id, d, !!CMA.id); if (CMA.cli) await DB.set('/hrsm_clientes', CMA.cli, { bid }, true); if (CMA.id) { fechar(); return toast('Salvo', 'ok'); }
    sheet(`${shTop('Link pronto', esc(empresa))}<div class="link-box"><code>${esc(linkConvite(id, 'atelie'))}</code><button class="btn sm" data-act="copiarLink" data-id="${id}" data-t="atelie">${I.copy}Copiar</button></div><ol class="passos"><li>Mande o convite para a dona. Ele funciona uma vez só</li><li>Ela instala o aplicativo: a tela mostra onde tocar</li><li>Abre pelo ícone novo e cria o acesso</li></ol><div class="sh-foot"><button class="btn wa" data-act="enviarLink" data-id="${id}">${I.wa}Mandar no WhatsApp</button><button class="btn pri" data-act="fechar">Pronto</button></div>`);
  } catch (e) { toast('Erro: ' + (e.code || e.message), 'erro'); el.disabled = false; }
};

// ======================================================= PEDIDOS COM FOTOS (o cliente manda de dentro do sistema; as fotos vêm em /envios com `pedido`)
const fotosPed = id => (S.envios || []).filter(e => e.pedido === id && e.status !== 'enviando' && !e.apagado).sort((a, b) => a.ordem - b.ordem);
const FT = {};
async function fotoPed(e) { return FT[e.id] = FT[e.id] || DB.query(`/envios/${e.id}/partes`).then(p => 'data:image/jpeg;base64,' + p.sort((a, b) => +a.id - +b.id).map(x => x.d).join('')).catch(x => { delete FT[e.id]; throw x; }); }
const pintaFotos = () => document.querySelectorAll('img[data-ft]:not([src])').forEach(i => { const e = (S.envios || []).find(x => x.id === i.dataset.ft); if (e) fotoPed(e).then(u => { i.src = u; }).catch(() => { i.alt = 'Não abriu'; }); });
const tiraPed = id => { const l = fotosPed(id); if (!l.length) return ''; setTimeout(pintaFotos, 30); return `<div class="ped-ft">${l.map((e, i) => `<button data-act="pedAbrir" data-id="${id}"><img data-ft="${e.id}" alt="Foto ${i + 1}"><small>${esc(e.desc || 'Sem legenda')}</small></button>`).join('')}</div>`; };
ACT.pedAbrir = el => {
  const x = (S.peds || []).find(p => p.id === el.dataset.id); if (!x) return; const l = fotosPed(x.id);
  sheet(`${shTop(esc(x.loja || x.bid), `${TIPO_PED[x.tipo] || 'Pedido'} · ${dataCurta(diaDe(x.em))} ${new Date(x.em).toTimeString().slice(0, 5)}`)}<p class="ped-tx">${esc(x.texto || '')}</p>${l.map((e, i) => `<figure class="ped-g"><img data-ft="${e.id}" alt="Foto ${i + 1}"><figcaption><b>${i + 1}</b> ${esc(e.desc || 'Sem legenda')}</figcaption></figure>`).join('')}
    <div class="sh-foot col"><button class="btn pri" data-act="pedClaude" data-id="${x.id}">${I.copy}Mandar pro Claude</button><button class="btn ok" data-act="pedOk" data-id="${x.id}">Já fiz: avisar o cliente</button></div>`); pintaFotos();
};
ACT.pedFaz = async el => { el.disabled = true; try { await DB.set('/hrsm_pedidos', el.dataset.id, { fazendo: new Date().toISOString() }, true); toast('O cliente vai ver que você está fazendo', 'ok'); } catch (e) { toast('Não salvou: ' + (e.code || e.message), 'erro'); } };
// Tudo pronto pra mandar: cada foto vira uma imagem com a legenda embaixo, e o texto do pedido vai junto
const PASTA = { unhas: 'unhas/', barbearia: 'barbearia/', mercadinho: 'mercadinho/', padaria: 'mercadinho/', pedidocerto: 'pedidocerto/', celulares: 'celulares/', marmoraria: 'marmoraria/', atelie: 'atelie/' };
function textoPed(x, l) { return [`Pedido de um cliente da HR Smart para você ajustar no sistema.`, `Cliente: ${x.loja || x.bid} (código ${x.bid})`, `Sistema: ${x.sistema || ''}${PASTA[x.sistema] ? `, pasta ${PASTA[x.sistema]} do repositório hrsmart` : ''}`, `Tipo: ${TIPO_PED[x.tipo] || 'Pedido'}`, '', ...(l.length && /^Foto \d: /.test(x.texto || '') ? ['O pedido está nas legendas das fotos.'] : ['O que ele pediu:', x.texto || '']), ...(l.length ? ['', 'Fotos (o círculo vermelho mostra o lugar):', ...l.map((e, i) => `${i + 1}. ${e.desc || 'sem legenda'}`)] : []), '', 'Quando terminar, me diga em uma frase o que mudou e onde achar, para eu responder o cliente.'].join('\n'); }
async function cartaz(x, e, i, n) {
  const im = new Image(); im.src = await fotoPed(e); await im.decode(); const W = 1080, k = Math.min(W / im.width, 1500 / im.height), w = im.width * k, h = im.height * k, c = document.createElement('canvas'), g = c.getContext('2d'), F = '"Manrope",system-ui,sans-serif';
  g.font = `600 38px ${F}`; const li = []; let a = ''; (e.desc || 'Sem legenda').split(/\s+/).forEach(p => { if (g.measureText(a + ' ' + p).width > W - 190) { li.push(a); a = p; } else a = a ? a + ' ' + p : p; }); li.push(a);
  c.width = W; c.height = Math.round(h + 110 + li.length * 50); g.fillStyle = '#fff'; g.fillRect(0, 0, W, c.height); g.fillStyle = '#ececec'; g.fillRect(0, 0, W, h); g.drawImage(im, (W - w) / 2, 0, w, h);
  g.fillStyle = '#161617'; g.beginPath(); g.arc(80, h + 66, 36, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 36px ${F}`; g.textAlign = 'center'; g.fillText(i + 1, 80, h + 79); g.textAlign = 'left'; g.fillStyle = '#161617'; g.font = `600 38px ${F}`; li.forEach((t, j) => g.fillText(t, 140, h + 79 + j * 50));
  g.fillStyle = '#666'; g.font = `500 26px ${F}`; g.fillText(`${x.loja || x.bid} · foto ${i + 1} de ${n}`, 140, c.height - 22);
  return new File([await new Promise(r => c.toBlob(r, 'image/jpeg', .9))], `pedido-${x.bid}-${i + 1}.jpg`, { type: 'image/jpeg' });
}
ACT.pedClaude = async el => {
  const x = (S.peds || []).find(p => p.id === el.dataset.id); if (!x) return; const l = fotosPed(x.id), txt = textoPed(x, l); el.disabled = true; const t = el.innerHTML; el.textContent = 'Preparando…';
  let copiou = false; try { await navigator.clipboard.writeText(txt); copiou = true; } catch { }
  try {
    const fs = []; for (const [i, e] of l.entries()) fs.push(await cartaz(x, e, i, l.length));
    const d = { text: txt, ...(fs.length ? { files: fs } : {}) };
    if (navigator.canShare?.(d)) { try { await navigator.share(d); } catch (e) { if (e.name !== 'AbortError') throw e; } }
    else { fs.forEach(f => { const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }); }
    toast(`${copiou ? 'Texto copiado: cole no Claude' : 'Abra o Claude'}${fs.length && !navigator.canShare?.(d) ? ' e anexe as fotos baixadas' : ''}`, 'ok');
  } catch (e) { console.error(e); toast(copiou ? 'O texto foi copiado, mas as fotos não abriram' : 'Não deu pra preparar', 'erro'); }
  el.disabled = false; el.innerHTML = t;
};

// ======================================================= COMBINADO COM CADA CLIENTE: teste grátis, mensalidade ou de graça (fica em /licencas/{código})
const PLANOS = { teste: ['Teste grátis de 7 dias', 'Depois disso o sistema pausa e guarda tudo'], mensal: ['Mensalidade', 'Cliente pagando'], gratis: ['De graça', 'Sem prazo e sem cobrança'] };
const sistemaDe = bid => atlGeral(bid) ? 'Fotos na nuvem' : (S.atls || []).some(b => b.id === bid) ? 'Ateliê de costura' : (S.marms || []).some(b => b.id === bid) ? 'Marmoraria' : (S.bars || []).some(b => b.id === bid) ? 'Barbearia' : (S.mercs || []).some(b => b.id === bid) ? 'Mercadinho' : ({ olhar: 'Sobrancelhas e cílios', completo: 'Estúdio completo' })[(S.ests || []).find(b => b.id === bid)?.ramo] || 'Estúdio de unhas';
const lojaDe = bid => [...(S.bars || []), ...(S.mercs || []), ...(S.ests || []), ...(S.marms || []), ...(S.atls || [])].find(b => b.id === bid);
const sugTxt = s => SUG[s] ? `sugestão para ${s}: ${brl(SUG[s])}` : '';
function sobraTeste(l) { if (l?.plano !== 'teste') return null; const de = diaDe(l.testeDe || lojaDe(l.id)?.criadoEm); return de ? (+l.testeDias || 7) - Math.max(0, diasEntre(de, hoje())) : null; }
function chipPlano(l) { if (!l?.plano) return ''; const f = sobraTeste(l); return l.plano === 'teste' ? `<i class="chip ${f > 2 || f == null ? 'aberta' : f > 0 ? 'hoje' : 'atrasada'}">${f == null ? 'Teste: ainda não entrou' : f > 0 ? `Teste: ${f === 1 ? 'último dia' : `faltam ${f} dias`}` : 'Teste terminou'}</i>` : l.plano === 'gratis' ? '<i class="chip credito">De graça</i>' : `<i class="chip aberta">${l.valorMes ? brl(l.valorMes) + '/mês' : 'Mensalidade'}</i>`; }
const campoPlano = (l, sis) => `<fieldset class="pl"><legend>O que ficou combinado</legend>${Object.entries(PLANOS).map(([k, [t, x]]) => `<label><input type="radio" name="plano" value="${k}" ${(l.plano || 'mensal') === k ? 'checked' : ''}><span><b>${t}</b><small>${x}</small></span></label>`).join('')}<label class="pl-v"><span>Mensalidade (R$)</span><input id="plV" type="number" step="0.01" min="0" inputmode="decimal" value="${l.valorMes ?? SUG[sis] ?? ''}"><small class="mut">${sugTxt(sis)}. No teste, o cliente vê este valor. Deixe vazio para não mostrar.</small></label></fieldset>`;
const lePlano = () => { const k = $('[name=plano]:checked')?.value || 'mensal'; return { plano: k, valorMes: k === 'gratis' ? 0 : Math.max(0, +$('#plV').value || 0), ...(k === 'teste' ? { testeDias: 7 } : {}) }; };
IN.sugere = el => { const s = $('#fSug'); if (s) s.textContent = sugTxt(el.value); if ($('#fVal') && !$('#fVal').value && SUG[el.value]) $('#fVal').placeholder = SUG[el.value]; };
ACT.combinado = el => { const b = el.dataset.b, l = licDe(b) || {}, x = lojaDe(b); sheet(`${shTop('Teste, mensalidade ou grátis', esc(x?.nome || b))}<div class="form">${campoPlano(l, sistemaDe(b))}</div><div class="sh-foot"><button class="btn ghost" data-act="fechar">Cancelar</button><button class="btn pri" data-act="combinar" data-b="${esc(b)}">${I.check}Salvar</button></div>`); };
ACT.combinar = async el => {
  const b = el.dataset.b, l = licDe(b) || {}, p = lePlano(), eraFim = l.bloqueado && l.motivoTeste;
  if (p.plano === 'teste' && l.plano !== 'teste') p.testeDe = hoje();   // quem já usa começa a contar hoje; estúdio novo conta do dia em que criou
  el.disabled = true; try { await DB.set('/licencas', b, { ...p, contato: l.contato || S.cfg?.whatsapp || '', ...(eraFim && p.plano !== 'teste' ? { bloqueado: false, motivo: '', motivoTeste: false } : {}) }, true); fechar();
    toast(PLANOS[p.plano][0] + ': salvo', 'ok'); if (p.plano === 'mensal' && !S.clientes.some(c => c.bid === b)) setTimeout(() => { const x = lojaDe(b) || {}; S._cliLogo = null; formCli({ empresa: x.nome || '', whatsapp: x.whatsapp || '', cidade: x.cidade || '', sistema: sistemaDe(b), bid: b, plano: { valor: p.valorMes || '', dia: new Date().getDate() } }); }, 260); }
  catch (e) { el.disabled = false; toast('Não salvou: ' + (e.code || e.message), 'erro'); }
};
ACT.maisTeste = async el => { const l = licDe(el.dataset.b), f = sobraTeste(l); el.disabled = true; await DB.set('/licencas', l.id, { testeDias: (+l.testeDias || 7) + 7 - Math.min(0, f || 0), ...(l.motivoTeste ? { bloqueado: false, motivo: '', motivoTeste: false } : {}) }, true); toast('Mais 7 dias de teste', 'ok'); };
function blocoTestes() {
  const l = (S.lics || []).filter(x => x.plano === 'teste' && lojaDe(x.id)).map(x => ({ ...x, f: sobraTeste(x) })).sort((a, b) => a.f - b.f), pc = pcTestes() + CV.testes(); if (!l.length && !pc) return '';
  return `<section class="card"><h3>${I.bell} Testes grátis</h3>${l.map(x => `<div class="ped-i"><div><b>${esc(lojaDe(x.id).nome || x.id)}</b> ${chipPlano(x)}<br><small class="mut">${sistemaDe(x.id)}${x.valorMes ? ` · depois, ${brl(x.valorMes)} por mês` : ''}</small></div><div class="ped-b"><button class="btn sm" data-act="maisTeste" data-b="${esc(x.id)}">Mais 7 dias</button><button class="btn sm pri" data-act="combinado" data-b="${esc(x.id)}">Combinar</button></div></div>`).join('')}${pc}</section>`;
}
// ---------- Quem instalou e pediu teste grátis (kit/teste): o Hangel libera ou não. Fica em /hrsm_pedidos, tipo 'teste' ----------
const soFotosPed = x => x.sistema === 'atelie' && /^Só fotos na nuvem/.test(x.texto || '');
const SIS_T = { barbearia: 'Barbearia', mercadinho: 'Mercadinho', padaria: 'Padaria', unhas: 'Estúdio', marmoraria: 'Marmoraria', atelie: 'Ateliê', pedidocerto: 'Pedido Certo' }, RAMO_T = { unhas: 'unhas', olhar: 'sobrancelhas e cílios', completo: 'unhas, sobrancelhas e cílios' };
const nomeSisT = x => (SIS_T[x.sistema] || x.sistema || '') + (x.ramo ? ' de ' + (RAMO_T[x.ramo] || x.ramo) : '') + (x.sistema === 'pedidocerto' ? ' no computador' : '');
const zapT = x => x.whatsapp ? `<a class="btn sm" target="_blank" rel="noopener" href="${waLink(x.whatsapp, `Oi, ${x.nome || ''}! Aqui é o Hangel, da HR Smart. Recebi seu pedido de teste do sistema para ${x.loja}.`)}">${I.wa}WhatsApp</a>` : '';
function blocoQuerTestar() {
  const t = (S.peds || []).filter(x => x.tipo === 'teste'), l = t.filter(x => x.status === 'novo').sort((a, b) => (b.em || '').localeCompare(a.em || '')), n = t.filter(x => x.status === 'recusado').sort((a, b) => (b.em || '').localeCompare(a.em || '')).slice(0, 10); if (!l.length && !n.length) return '';
  const it = (x, b) => `<div class="ped-i"><div><b>${esc(x.loja)}</b> <small class="mut">${esc(nomeSisT(x))} · ${dataCurta(diaDe(x.em))}</small><br><small class="mut">${esc(x.nome || '')} · ${esc(x.cidade || '')} · ${esc(telBonito(x.whatsapp))}${x.email ? '<br>' + esc(x.email) : ''}</small></div><div class="ped-b">${b}</div></div>`;
  return `<section class="card ${l.length ? 'ped-cli' : ''}"><div class="ped-cab"><h2>${I.bell} Querem testar grátis ${l.length ? `<i class="ped-n">${l.length}</i>` : ''}</h2></div>
    ${l.map(x => it(x, `<button class="btn sm pri" data-act="testeLib" data-id="${esc(x.id)}">${I.check}Liberar</button>${zapT(x)}<button class="btn sm ghost" data-act="testeNao" data-id="${esc(x.id)}">Não liberar</button>`)).join('')}
    ${n.length ? `<details><summary class="mut">Não liberados (${n.length})</summary>${n.map(x => it(x, `<button class="btn sm" data-act="testeLib" data-id="${esc(x.id)}">Liberar agora</button>${zapT(x)}`)).join('')}</details>` : ''}</section>`;
}
let TD = 7;
ACT.testeLib = el => {
  const x = (S.peds || []).find(p => p.id === el.dataset.id); if (!x) return; TD = 7;
  sheet(`${shTop('Liberar teste grátis', `${esc(x.loja)} · ${esc(nomeSisT(x))}`)}<div class="form"><label><span>Por quantos dias</span><span class="tst-d"><button type="button" class="btn" data-act="testeDias" data-n="-1" aria-label="Um dia a menos">−</button><b id="tstD" aria-live="polite">7 dias</b><button type="button" class="btn" data-act="testeDias" data-n="1" aria-label="Um dia a mais">+</button></span></label>
    <label><span>Mensalidade depois do teste (R$)</span><input id="tstV" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Pode deixar vazio"><small class="mut">${x.sistema === 'pedidocerto' ? 'Fica anotada aqui no painel.' : 'O cliente vê este valor durante o teste. Vazio, ele não vê nada.'}</small></label>
    <p class="mut">${x.sistema === 'pedidocerto' ? 'O programa abre sozinho no computador dele. No fim dos dias ele pausa e guarda os dados.' : `A tela de ${esc(x.nome)} abre sozinha para criar o sistema. Só entra com ${esc(x.email)}.`}</p></div>
    <div class="sh-foot"><button class="btn ghost" data-act="fechar">Cancelar</button><button class="btn pri" data-act="testeLibOk" data-id="${esc(x.id)}">${I.check}Liberar</button></div>`);
};
ACT.testeDias = el => { TD = Math.min(60, Math.max(1, TD + +el.dataset.n)); $('#tstD').textContent = TD === 1 ? '1 dia' : TD + ' dias'; };
ACT.testeLibOk = async el => {
  const x = (S.peds || []).find(p => p.id === el.dataset.id); if (!x) return; const ag = new Date().toISOString(), contato = S.cfg?.whatsapp || '', valor = Math.max(0, +$('#tstV').value || 0), fim = { status: 'liberado', liberadoEm: ag, testeDias: TD, valorMes: valor, contato };
  // só diz "liberado" com a confirmação da nuvem: sair do painel antes disso deixava o pedido parado neste celular
  const certo = f => { DB._certeza = true; try { return f(); } finally { DB._certeza = false; } }, rot = el.innerHTML; el.disabled = true; el.textContent = 'Liberando…';
  const demora = setTimeout(() => { el.textContent = 'Enviando…'; toast('A internet está lenta. Deixe o painel aberto até aparecer Teste liberado'); }, 5000);
  try {
    if (x.sistema === 'pedidocerto') await certo(() => DB.set('/hrsm_pedidos', x.id, { ...fim, ate: addDays(hoje(), TD - 1) }, true));
    else {
      const usado = b => lojaDe(b) || (S.convites || []).some(c => c.bid === b) || licDe(b), base = slugB(x.loja) || SIS_T[x.sistema].toLowerCase(); let bid = base; for (let i = 2; usado(bid); i++) bid = base.slice(0, 26) + '-' + i;
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''), merc = ['mercadinho', 'padaria'].includes(x.sistema);
      const modelo = ['marmoraria', 'atelie'].includes(x.sistema) ? {} : x.sistema === 'unhas' ? { ramo: x.ramo || 'unhas' } : merc ? { nome: x.loja, logo: '', cnpj: '', endereco: '', largura: 58, balanca: true, descontoCaixaPct: 5, msgCupom: 'Obrigado pela preferência! Volte sempre.', equipe: [], ...(x.sistema === 'padaria' ? { segmento: 'padaria' } : {}) } : { ...modeloPadrao(x.loja), barbeiros: [{ nome: x.nome, comissao: 0, dono: true }] };
      await certo(() => DB.batch([
        { op: 'set', col: '/licencas', id: bid, data: { plano: 'teste', testeDias: TD, valorMes: valor, contato }, merge: true },
        { op: 'set', col: '/convites', id, data: { ...(['unhas', 'marmoraria', 'atelie'].includes(x.sistema) ? { tipo: x.sistema } : merc ? { tipo: 'mercadinho' } : {}), sistema: x.sistema === 'padaria' ? 'mercadinho' : x.sistema, empresa: x.loja, email: x.email, whatsapp: x.whatsapp, cidade: x.cidade, bid, cliente: '', ...(soFotosPed(x) ? { geral: true, modo: 'fotos' } : {}), contato, validoAte: addDays(hoje(), 60), usado: false, criadoEm: ag, modelo, pedido: x.id } },
        { op: 'set', col: '/hrsm_pedidos', id: x.id, data: { ...fim, convite: id, lojaBid: bid }, merge: true }]));
    }
    const tx = `Oi, ${x.nome}! Aqui é o Hangel, da HR Smart. Seu teste grátis de ${TD === 1 ? '1 dia' : TD + ' dias'} para ${x.loja} está liberado. É só abrir o ${x.sistema === 'pedidocerto' ? 'Pedido Certo no computador' : 'aplicativo'} de novo.`;
    sheet(`${shTop('Teste liberado', esc(x.loja))}<p>O sistema abre sozinho para ele. Se quiser, avise também pelo WhatsApp.</p><div class="sh-foot"><button class="btn ghost" data-act="fechar">Pronto</button>${x.whatsapp ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(x.whatsapp, tx)}">${I.wa}Avisar</a>` : ''}</div>`);
  } catch (e) { console.error(e); el.disabled = false; el.innerHTML = rot; toast('Não liberou: ' + (e.code || e.message), 'erro'); } finally { clearTimeout(demora); }
};
ACT.testeNao = async el => { const x = (S.peds || []).find(p => p.id === el.dataset.id); if (!x || !confirm(`Não liberar o teste de ${x.loja}? Dá para mudar de ideia depois.`)) return; try { await DB.set('/hrsm_pedidos', x.id, { status: 'recusado', recusadoEm: new Date().toISOString(), contato: S.cfg?.whatsapp || '' }, true); toast('Não liberado'); } catch (e) { toast('Não salvou: ' + (e.code || e.message), 'erro'); } };
// Pedido Certo no computador: não tem login nem licença, então o prazo fica no próprio pedido e o programa confere pela internet
function pcTestes() {
  return (S.peds || []).filter(x => x.tipo === 'teste' && x.sistema === 'pedidocerto' && ['liberado', 'pausado'].includes(x.status)).sort((a, b) => (a.ate || '9').localeCompare(b.ate || '9')).map(x => { const f = x.ate ? diasEntre(hoje(), x.ate) + 1 : null, p = x.status === 'pausado';
    return `<div class="ped-i"><div><b>${esc(x.loja)}</b> <i class="chip ${p || (f != null && f <= 0) ? 'atrasada' : f == null ? 'aberta' : f > 2 ? 'aberta' : 'hoje'}">${p ? 'Pausado' : f == null ? 'Sem prazo' : f <= 0 ? 'Teste terminou' : f === 1 ? 'Teste: último dia' : `Teste: faltam ${f} dias`}</i><br><small class="mut">Pedido Certo no computador${x.valorMes ? ` · depois, ${brl(x.valorMes)} por mês` : ''}</small></div><div class="ped-b">${p ? `<button class="btn sm pri" data-act="pcMuda" data-id="${esc(x.id)}" data-k="volta">Voltar a liberar</button>` : `${f != null ? `<button class="btn sm" data-act="pcMuda" data-id="${esc(x.id)}" data-k="mais">Mais 7 dias</button><button class="btn sm pri" data-act="pcMuda" data-id="${esc(x.id)}" data-k="sempre">Virou cliente</button>` : ''}<button class="btn sm ghost" data-act="pcMuda" data-id="${esc(x.id)}" data-k="pausa">Pausar</button>`}${zapT(x)}</div></div>`; }).join('');
}
ACT.pcMuda = async el => {
  const x = (S.peds || []).find(p => p.id === el.dataset.id), k = el.dataset.k; if (!x) return; if (k === 'pausa' && !confirm(`Pausar o Pedido Certo de ${x.loja}? O programa para de abrir assim que conferir pela internet. Os dados ficam guardados.`)) return;
  const d = { mais: { status: 'liberado', ate: (x.ate || '') >= hoje() ? addDays(x.ate, 7) : addDays(hoje(), 6) }, sempre: { status: 'liberado', ate: '' }, pausa: { status: 'pausado' }, volta: { status: 'liberado' } }[k];
  el.disabled = true; try { await DB.set('/hrsm_pedidos', x.id, { ...d, contato: S.cfg?.whatsapp || '' }, true); toast({ mais: 'Mais 7 dias de teste', sempre: 'Liberado sem prazo. Cadastre a mensalidade em Clientes', pausa: 'Pausado', volta: 'Liberado de novo' }[k], 'ok'); } catch (e) { el.disabled = false; toast('Não salvou: ' + (e.code || e.message), 'erro'); }
};
// Os estúdios pausam sozinhos no fim do teste. Nos outros sistemas quem pausa é o painel, com a mesma tela de "sistema suspenso" que eles já têm.
async function checaTestes() {
  for (const l of S.lics || []) { const f = sobraTeste(l), x = lojaDe(l.id); if (!x || f == null || f > 0 || l.fimAvisado === l.testeDias) continue;
    const est = (S.ests || []).some(e => e.id === l.id); try { await DB.set('/licencas', l.id, { fimAvisado: +l.testeDias || 7, ...(est ? {} : { bloqueado: true, motivoTeste: true, motivo: 'Seu teste grátis terminou. Seus dados estão guardados: fale com a HR Smart para continuar.', bloqueadoEm: new Date().toISOString(), contato: l.contato || S.cfg?.whatsapp || '' }) }, true); } catch { continue; }
    window.HRAviso?.mostra({ id: 'fim' + l.id, tipo: 'alerta', titulo: `O teste terminou: ${x.nome || l.id}`, texto: 'O sistema pausou e os dados estão guardados.', tempo: 0, acoes: [{ t: 'Combinar', pri: 1, faz: () => ACT.combinado({ dataset: { b: l.id } }) }, { t: 'Depois' }] }); }
}
if (window.HRAviso) HRAviso.espera = () => sheetAberto() || $('#app').hidden;

// ======================================================= EXEMPLO (?demo) · só nomes inventados: esta tela é pública
async function demo() {
  ['hrsm', 'hrsm_clientes', 'hrsm_cobrancas', 'licencas', 'barbearias', 'convites'].forEach(k => LS.removeItem('bb_root_' + k));
  const H = hoje(), atual = H.slice(0, 7), m = n => mesAdd(atual, n);
  await DB.set('/hrsm', 'config', { admins: ['hangel@hrsmart.demo'], pix: { tipo: 'email', chave: 'hrsmart@exemplo.com', nome: 'Giliard Hangel', cidade: 'Pilao Arcado' }, whatsapp: '5574999990000', diasAviso: 5 }, false);
  const cl = [
    ['bitt', 'Barbearia Modelo', 'Paulo Mendes', 'Barbearia', 20, 'Corte, barba e sobrancelha', 80, 10, m(0), 'Grátis (promoção de lançamento)', 'barbearia-modelo', 'Preço garantido por 12 meses. Corte = corte + barba + sobrancelha.'],
    ['conect', 'Assistência Exemplo', 'Carlos', 'Ordem de serviço (assistência)', 79, '', 0, 5, m(-4), 'R$ 197', '', ''],
    ['lider', 'Loja Primavera', 'Marta', 'Loja / vitrine', 59, '', 0, 15, m(-3), 'Grátis', '', ''],
    ['belo', 'Moda Alinhada', 'Tiago', 'Loja / vitrine', 59, '', 0, 20, m(-2), 'R$ 150', '', ''],
    ['studio', 'Studio Ana Nails', 'Ana Paula', 'Barbearia', 89, '', 0, 8, m(-5), 'R$ 197', '', 'Usa o sistema de agenda (versão salão).'],
    ['auto', 'Auto Peças Sertão', 'Marcos', 'Financeiro', 49, '', 0, 25, m(-1), 'Grátis', '', ''],
  ];
  const ops = [];
  cl.forEach(([id, empresa, nome, sistema, valor, permuta, permutaValor, dia, inicio, implantacao, bid, obs], i) => ops.push({ op: 'set', col: '/hrsm_clientes', id, data: { empresa, nome, sistema, whatsapp: '557499' + String(1234567 + i * 11111), cidade: 'Pilão Arcado', status: 'ativo', inicio, plano: { valor, permuta, permutaValor, permutaUnit: permutaValor ? 40 : 0, dia }, implantacao, bid, obs } }));
  await DB.batch(ops); S.clientes = (await DB.query('/hrsm_clientes')); S.cfg = await DB.get('/hrsm', 'config'); S.cobs = [];
  await gerarCobrancas(); S.cobs = await DB.query('/hrsm_cobrancas');
  // histórico: quase todos em dia; a assistência está com o mês passado atrasado e o Auto Peças pagou metade
  const pg = [];
  S.cobs.forEach(c => {
    const venc = c.venc, passado = c.mes < atual;
    if (c.cliente === 'conect' && c.mes === m(-1)) return;
    if (c.cliente === 'auto' && c.mes === m(-1)) { pg.push({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { valorPago: 25, forma: 'pix', pagamentos: [{ v: 25, em: addDays(venc, 2), forma: 'pix' }] }, merge: true }); return; }
    if (passado || (c.mes === atual && venc < H && c.cliente !== 'studio')) pg.push({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { pagoEm: addDays(venc, [0, -1, 2, 0, 1][c.mes.charCodeAt(6) % 5]), valorPago: c.valor, forma: ['pix', 'pix', 'dinheiro', 'pix'][c.cliente.length % 4] }, merge: true });
  });
  await DB.batch(pg);
  const o = [];
  o.push({ op: 'set', col: '/hrsm_cobrancas', id: 'bitt_' + atual, data: { usos: [{ em: addDays(H, -3), valor: 40, desc: 'Corte, barba e sobrancelha' }] }, merge: true }); const ag = new Date().toISOString();
  [['barbearia-modelo', 'Barbearia Modelo', 'Pilão Arcado - BA', '', addDays(H, -9)], ['barbearia-do-ze', 'Barbearia do Zé', 'Remanso - BA', '', addDays(H, -40)], ['studio-ana', 'Studio Ana Nails', 'Pilão Arcado - BA', '', addDays(H, -150)]]
    .forEach(([id, nome, cidade, logo, cri]) => o.push({ op: 'set', col: '/barbearias', id, data: { nome, cidade, logo, criadoEm: cri + 'T10:00:00.000Z' } }));
  o.push({ op: 'set', col: '/hrsm_clientes', id: 'studio', data: { bid: 'studio-ana' }, merge: true });
  o.push({ op: 'set', col: '/hrsm_pedidos', id: 'ped_exemplo', data: { bid: 'barbearia-modelo', loja: 'Barbearia Modelo', sistema: 'barbearia', tipo: 'desligar', texto: 'Quero esconder o fiado, aqui ninguém compra fiado.', nome: 'Dono', whatsapp: '5574999887766', status: 'novo', em: new Date().toISOString() } });
  o.push({ op: 'set', col: '/hrsm_pedidos', id: 'p00000000000000000000000000a1', data: { tipo: 'teste', sistema: 'pedidocerto', bid: '', loja: 'Lanche da Praça', nome: 'Rita', whatsapp: '5574999990011', cidade: 'Remanso', email: '', ramo: '', texto: 'Quer testar grátis.', status: 'novo', em: ag } });
  o.push({ op: 'set', col: '/hrsm_pedidos', id: 'p00000000000000000000000000a2', data: { tipo: 'teste', sistema: 'padaria', bid: '', loja: 'Padaria Exemplo', nome: 'João', whatsapp: '5574999990022', cidade: 'Casa Nova', email: 'joao@exemplo.com', ramo: '', texto: 'Quer testar grátis.', status: 'novo', em: ag } });
  o.push({ op: 'set', col: '/hrsm_pedidos', id: 'p00000000000000000000000000a3', data: { tipo: 'teste', sistema: 'pedidocerto', bid: '', loja: 'Pastel Modelo', nome: 'Leo', whatsapp: '5574999990033', cidade: 'Pilão Arcado', email: '', ramo: '', texto: 'Quer testar grátis.', status: 'liberado', ate: addDays(H, 4), valorMes: 79, em: ag } });
  o.push({ op: 'set', col: '/licencas', id: 'barbearia-do-ze', data: { bloqueado: true, motivo: 'Mensalidade em atraso. Fale com a HR Smart pra liberar o sistema.' } });
  o.push({ op: 'set', col: '/convites', id: 'k7p2m9xq', data: { sistema: 'barbearia', empresa: 'Barbearia Navalha de Ouro', whatsapp: '5574999887766', bid: 'navalha-de-ouro', validoAte: addDays(H, 5), usado: false, criadoEm: ag, modelo: { ...modeloPadrao('Barbearia Navalha de Ouro'), barbeiros: [{ nome: 'Rafael Souza', comissao: 0, dono: true }, { nome: 'Diego Alves', comissao: 40 }], atendente: 'Larissa' } } });
  o.push({ op: 'set', col: '/convites', id: 'b3tt8c2a', data: { sistema: 'barbearia', empresa: 'Barbearia Modelo', bid: 'barbearia-modelo', validoAte: addDays(H, -2), usado: true, usadoPor: 'paulo@exemplo.com', usadoEm: addDays(H, -9) + 'T10:00:00.000Z', criadoEm: addDays(H, -10) + 'T10:00:00.000Z' } });
  await DB.batch(o);
  S.stats = { 'barbearia-modelo': { semana: 96, ult: ag, equipe: 4 }, 'barbearia-do-ze': { semana: 0, ult: addDays(H, -12), equipe: 2 }, 'studio-ana': { semana: 41, ult: addDays(H, -1), equipe: 3 } }; S._statsEm = Date.now() + 1e12;
}
boot();
// Atualização: quando sai versão nova, o app recarrega sozinho uma vez (sem precisar limpar nada)
try {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const tinha = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { const up = () => r.update().catch(() => {}); addEventListener('visibilitychange', () => document.visibilityState === 'visible' && up()); setInterval(up, 30 * 60e3); }).catch(() => {});
    // A página já chega nova pela internet (o sw.js busca a rede primeiro): recarregar ao abrir só fazia a animação tocar duas vezes.
    // Com o painel aberto há tempo, a versão nova entra quando ele sai da frente, sem ninguém ver.
    let nova = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && performance.now() > 60e3) nova = true; });
    addEventListener('visibilitychange', () => { if (nova && document.visibilityState === 'hidden' && !sheetAberto()) location.reload(); });
  }
} catch {}
// Cara de aplicativo: sem menu de "copiar imagem" ao segurar, sem arrastar imagens
addEventListener('contextmenu', e => { if (!e.target.closest('input, textarea, code, .link-box')) e.preventDefault(); });
addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });

// ======================================================= VENDAS: lojas pra prospectar + demonstrações de todos os sistemas
// Fica em /hrsm/config.prospects (mesma permissão do resto do painel, sem regra nova no Firestore).
const SEGMENTOS = {
  mercadinho: { nome: 'Mercadinho / mercearia', demo: n => `../mercadinho/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema do mercadinho' },
  padaria: { nome: 'Padaria', demo: n => `../mercadinho/padaria.html?loja=${encodeURIComponent(n)}`, sistema: 'Sistema da padaria' },
  celulares: { nome: 'Loja de celular / iPhone', demo: n => `../celulares/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema da loja de celulares' },
  barbearia: { nome: 'Barbearia / salão', demo: n => `../barbearia/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema da barbearia' },
  construcao: { nome: 'Material de construção', demo: n => `../mercadinho/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema de caixa e estoque' },
  farmacia: { nome: 'Farmácia', demo: n => `../mercadinho/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema de caixa e estoque' },
  roupas: { nome: 'Loja de roupas', demo: () => '../site/', sistema: 'Loja online + caixa' },
  bar: { nome: 'Bar / lanchonete', demo: n => `../mercadinho/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema de caixa' },
  unhas: { nome: 'Estúdio de unhas', demo: n => `../unhas/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema do estúdio de unhas' },
  olhar: { nome: 'Sobrancelhas e cílios', demo: n => `../unhas/olhar.html?loja=${encodeURIComponent(n)}`, sistema: 'Sistema de sobrancelhas e cílios' },
  completo: { nome: 'Unhas, sobrancelhas e cílios', demo: n => `../unhas/completo.html?loja=${encodeURIComponent(n)}`, sistema: 'Sistema de unhas, sobrancelhas e cílios' },
  marmoraria: { nome: 'Marmoraria', demo: n => `../marmoraria/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema da marmoraria' },
  fotos: { nome: 'Fotos na nuvem', demo: n => `../fotos/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Fotos na nuvem' },
  atelie: { nome: 'Ateliê', demo: n => `../atelie/index.html?demo&loja=${encodeURIComponent(n)}`, sistema: 'Sistema do ateliê' },
  outro: { nome: 'Outro', demo: () => '../site/', sistema: 'Sistemas da HR Smart' },
};
const ETAPAS = [['novo', 'Para contatar'], ['contato', 'Contatado'], ['demo', 'Demo enviada'], ['negocia', 'Negociando'], ['fechado', 'Fechou'], ['perdido', 'Não quis']];
const etapaNome = k => (ETAPAS.find(e => e[0] === k) || ETAPAS[0])[1];
// Pesquisa de dez/2026 (dados públicos: listas de empresas, Instagram e Facebook)
const PESQUISA_PA = [
  ['Padaria Viana', 'padaria', 'Av. Rodolfo de Queiroz Filho, 88', '', 'Padaria com CNPJ desde antes; caixa com balança e encomendas'],
  ['Padaria Primo', 'padaria', '', '', 'Uma das maiores padarias da cidade pelo capital social'],
  ['Panificadora e Confeitaria Trigo Nobre', 'padaria', '', '', 'Aberta em jul/2025: começando, bom momento pra entrar com sistema'],
  ['Padaria Nascimento', 'padaria', 'R. Barão de Cotegipe', '', ''],
  ['Maya Cell', 'celulares', 'Pilão Arcado · @mayacell_pilao', '74998125039', 'iPhone, Xiaomi e Realme · 18x · envia pro Brasil · dono Madson Soares'],
  ['AppleDroid Assistência & Acessórios', 'celulares', '', '', 'Assistência especializada em smartphone (Facebook)'],
  ['Mathias Cell', 'celulares', 'Av. Rodolfo de Queirós, Centro', '', ''],
  ['Batehl-System', 'celulares', 'R. Antônio Queirós, 386', '', ''],
  ['Lucas Ramos — assistência técnica e vendas', 'celulares', 'R. Francisco Queirós', '', ''],
  ['Emerson Assistência Técnica', 'celulares', 'R. Arlindo Lins, 795', '', ''],
  ['Data Cell Assistência Técnica', 'celulares', 'R. Joaquina', '', ''],
  ['JM Cell Assistência Técnica Especializada', 'celulares', 'R. Joaquina, 187', '', ''],
  ['Mercadinho Doce Lar', 'mercadinho', '', '@mercadinho.doce.lar', 'Dono Jacob da Mata · demo já montada · balança e fiado'],
  ['Lojão Caruaru Pilão Arcado', 'roupas', 'R. João Ribeiro do Vale, 228', '@caruaru_pilao_arcado', 'Moda feminina, masculina e infantil · 4 mil seguidores'],
  ['Vanynha Loja (Império Moda)', 'roupas', 'R. Joaquim de Freitas', '@imperio_moda0204', 'Moda masculina e feminina'],
  ['F & A Material de Construção', 'construcao', 'Av. Dep. Rodolfo Queiroz, 2793', '74999801423', ''],
  ['Jenielson de Souza Piqui (material de construção)', 'construcao', 'Av. Dep. Rodolfo Queiroz, 51', '7435342295', ''],
  ['A R dos Santos (material de construção)', 'construcao', 'Av. Dep. Rodolfo Queiroz, 591', '74988262786', ''],
  ['Marcelo Ferreira Santos (material de construção)', 'construcao', 'Av. João Ribeiro do Valle, 123', '74999960431', ''],
  ['AM Mix Materiais de Construção', 'construcao', '', '', 'Aberta em mai/2025'],
  ['Farmácias Roberto', 'farmacia', '', '', ''],
  ['Pharmacenter', 'farmacia', 'Centro', '', ''],
  ['Geladão Beer', 'bar', '', '74999022413', 'Bar de quinta a domingo · @geladaobeeer'],
];
const prospects = () => S.cfg?.prospects || [];
const salvaProspects = async lista => { S.cfg.prospects = lista; await DB.set('/hrsm', 'config', { prospects: lista }, true); };
const urlProspect = p => new URL((SEGMENTOS[p.seg] || SEGMENTOS.outro).demo(p.nome), BASE()).href;
const telZap = t => { t = String(t || '').replace(/\D/g, ''); if (!t) return ''; if (t.length <= 11) t = '55' + t; return t.length >= 12 ? t : ''; };
const DEMOS_TODAS = [
  ['Mercadinho', '../mercadinho/index.html?demo', 'Caixa com leitor e balança, fiado, estoque e app do dono'],
  ['Padaria', '../mercadinho/padaria.html?loja=Padaria%20Modelo', 'Pães por peso, salgados, bolos e encomendas'],
  ['Loja de celulares / iPhone', '../celulares/index.html?demo&loja=Maya%20Cell', 'Estoque por IMEI, entrada + 18x, troca avaliada, orçamento pro WhatsApp, vitrine online, lista de espera e envios'],
  ['Barbearia', '../barbearia/index.html?demo', 'Agenda, fila, caixa, comissões e assistente no WhatsApp'],
  ['Agendamento online (barbearia)', '../barbearia/agendar.html?demo', 'O link que o cliente da barbearia usa pra marcar'],
  ['Estúdio de unhas', '../unhas/index.html?demo', 'Agenda online com sinal no Pix, clientes, caixa e atendente que lembra da manutenção'],
  ['Sobrancelhas e cílios', '../unhas/olhar.html', 'Agenda online, ficha de saúde do olhar, mapping de cada cliente e atendente'],
  ['Estúdio completo', '../unhas/completo.html', 'Unhas, sobrancelhas e cílios no mesmo sistema: ficha, cuidados e retorno de cada serviço'],
  ['Marmoraria', '../marmoraria/index.html?demo', 'Orçamento com medidas e bordas, catálogo de pedras e cubas, proposta em PDF, ficha de corte e produção'],
  ['Ateliê de costura', '../atelie/index.html?demo', 'Encomendas com medidas e provas, roupas prontas, tecidos por metro, caixa, fotos e posts'],
  ['Fotos na nuvem', '../fotos/index.html?demo', 'Para qualquer negócio: tira a foto sem encher o celular, guarda na nuvem, manda álbum por link e faz post'],
  ['Álbum por link', '../fotos/album.html?demo', 'O que a cliente recebe: vê as fotos, marca as de que gostou e responde no WhatsApp'],
  ['Site do ateliê', '../atelie/vitrine.html?demo', 'O link que a cliente usa para ver roupas e tecidos e montar a peça dela'],
  ['Catálogo online (marmoraria)', '../marmoraria/catalogo.html?demo', 'O link que o cliente da marmoraria usa para escolher a pedra'],
  ['Site da HR Smart', '../site/', 'Vitrine com todos os sistemas'],
];
function vVendas() {
  const ps = prospects();
  return VD.tela({
    pesquisa: !ps.length ? `<section class="card vz-pesq"><h3>${I.users} Lojas de Pilão Arcado</h3><p class="mut sm-t">Pesquisei ${PESQUISA_PA.length} lojas da cidade. Coloque na sua lista com um toque.</p><button class="btn" data-act="vImportar">${I.plus}Colocar as ${PESQUISA_PA.length} lojas na lista</button></section>` : '',
    demos: `<details class="card so-demo dm-d"><summary>Demonstrações de todos os sistemas</summary><div class="dm-l">${DEMOS_TODAS.map(([n, u, d], i) => `<div class="dm"><div><b>${esc(n)}</b><span>${esc(d)}</span></div><div class="app-b"><a class="btn sm" target="_blank" rel="noopener" href="${esc(new URL(u, BASE()).href)}">Abrir</a><button class="btn sm" data-act="vCopDemo" data-i="${i}">${I.copy}Copiar</button></div></div>`).join('')}</div></details>`,
  });
}
ACT.vFiltro = el => { S.vFiltro = el.dataset.f; render(); };
ACT.vCopDemo = async el => { const [n, u] = DEMOS_TODAS[+el.dataset.i]; try { await navigator.clipboard.writeText(`Teste o ${n.toLowerCase().startsWith('site') ? '' : 'sistema de '}${n} da HR Smart, com dados de exemplo: ${new URL(u, BASE()).href}`); toast('Link copiado', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
ACT.vImportar = async () => {
  const ag = new Date().toISOString(), ja = new Set(prospects().map(p => p.nome.toLowerCase()));
  const novos = PESQUISA_PA.filter(([n]) => !ja.has(n.toLowerCase())).map(([nome, seg, end, contato, obs]) => ({ id: novoId(), nome, seg, end, zap: /^\d+$/.test(contato) ? contato : '', insta: contato.startsWith('@') ? contato : '', obs, etapa: nome === 'Mercadinho Doce Lar' ? 'demo' : 'novo', criadoEm: ag, fonte: 'pesquisa' }));
  await salvaProspects([...prospects(), ...novos]); toast(`${novos.length} lojas na sua lista`, 'ok'); render();
};
const achaP = id => prospects().find(p => p.id === id);
const marcaP = async (id, d) => { const l = prospects().map(p => p.id === id ? { ...p, ...d, atualizadoEm: new Date().toISOString() } : p); await salvaProspects(l); };
ACT.vEtapa = el => { const p = achaP(el.dataset.id);
  sheet(`${shTop(esc(p.nome), 'Em que pé está a conversa?')}<div class="v-et">${ETAPAS.map(([k, n]) => `<button class="btn ${p.etapa === k ? 'pri' : ''}" data-act="vSetEt" data-id="${p.id}" data-e="${k}">${n}</button>`).join('')}</div>`); };
ACT.vSetEt = async el => { await marcaP(el.dataset.id, { etapa: el.dataset.e }); fechar(); render(); toast('Atualizado', 'ok'); };
ACT.vNovo = () => formP(null);
ACT.vEdit = el => formP(achaP(el.dataset.id));
const CV = conversas({ S, $, esc, I, DB, ACT, sheet, shTop, fechar, toast, render, linhaTopo: topo, telZap, waLink, brl, hoje, addDays, novoId, slugB, SUG, SISTEMAS, formCli, gerar: gerarCobrancas, mesAdd, lojaDe, licDe, API: AVISOS_HR });
const ER = erros({ S, esc, I, DB, ACT, sheet, shTop, toast, render, fechada: () => !sheetAberto(), API: AVISOS_HR });
const abreHash = () => { if (location.hash === '#erros') { history.replaceState(null, '', location.pathname + location.search); ER.carrega().then(() => ACT.erVer()); } if (location.hash === '#conversas') { history.replaceState(null, '', location.pathname + location.search); ACT.cvIr(); } if (location.hash === '#cerebro') { history.replaceState(null, '', location.pathname + location.search); S.view = 'cerebro'; fechar(); render(); scrollTo(0, 0); } };
addEventListener('hashchange', abreHash);
const CB = cerebro({ S, $, esc, DB, I, ACT, IN, sheet, shTop, toast, topo, hoje, addDays, mesAdd, mesNome, MES, brl, brlK, status, aberta, aReceberDe, recebidoEm, cliDe, sobraTeste, lojaDe, licDe, deGraca, LK, checarLinks, AVISOS: AVISOS_HR, temAviso: pushLigado, fechar, telZap, waLink, dataCurta, API_LOJA: 'https://hrsmart.app.br/admin/painel' });
const VD = vender({ S, $, esc, brl, I, DB, ACT, IN, sheet, shTop, fechar, toast, render, topo, hoje, addDays, dataCurta, novoId, mesAdd, mesNome, slugB, SEG: SEGMENTOS, ETAPAS, etapaNome, SUG, SISTEMAS, prospects, salva: salvaProspects, urlDe: urlProspect, telZap, waLink, gerar: gerarCobrancas, abrirCli, telLimpo, avulsas });
function formP(p) {
  p = p || { etapa: 'novo', seg: 'mercadinho' };
  sheet(`${shTop(p.id ? 'Editar loja' : 'Nova loja', 'Loja pra oferecer um sistema')}<div class="form">
    <div class="row2"><label><span>Nome da loja</span><input id="pfN" value="${esc(p.nome || '')}"></label>
    <label><span>Tipo</span><select id="pfS">${Object.entries(SEGMENTOS).map(([k, s]) => `<option value="${k}" ${p.seg === k ? 'selected' : ''}>${s.nome}</option>`).join('')}</select></label></div>
    <div class="row2"><label><span>WhatsApp</span><input id="pfZ" inputmode="tel" value="${esc(p.zap || '')}" placeholder="(74) 9...."></label>
    <label><span>Instagram</span><input id="pfI" value="${esc(p.insta || '')}" placeholder="@loja"></label></div>
    <div class="row2"><label><span>Endereço</span><input id="pfE" value="${esc(p.end || '')}"></label>
    <label><span>Dono / contato</span><input id="pfD" value="${esc(p.dono || '')}"></label></div>
    <div class="row2"><label><span>Próximo passo (data)</span><input type="date" id="pfP" value="${esc(p.prox || '')}"></label>
    <label><span>O que fazer</span><input id="pfPs" value="${esc(p.passo || '')}" placeholder="Ex.: passar lá e mostrar no notebook"></label></div>
    <label><span>Anotações</span><textarea id="pfO" rows="3">${esc(p.obs || '')}</textarea></label></div>
    <div class="sh-foot">${p.id ? `<button class="btn ghost neg" data-act="vDel" data-id="${p.id}">Apagar</button>` : ''}<button class="btn pri" data-act="vSalvar" data-id="${p.id || ''}">Salvar</button></div>`);
}
ACT.vSalvar = async el => {
  const g = id => $('#' + id).value.trim(), nome = g('pfN'); if (!nome) return toast('Coloque o nome da loja', 'erro');
  const d = { nome, seg: g('pfS'), zap: g('pfZ').replace(/\D/g, ''), insta: g('pfI'), end: g('pfE'), dono: g('pfD'), prox: g('pfP'), passo: g('pfPs'), obs: g('pfO') };
  if (el.dataset.id) await marcaP(el.dataset.id, d); else await salvaProspects([...prospects(), { id: novoId(), etapa: 'novo', criadoEm: new Date().toISOString(), ...d }]);
  fechar(); render(); toast('Salvo', 'ok');
};
ACT.vDel = async el => { if (!confirm('Apagar esta loja da lista?')) return; await salvaProspects(prospects().filter(p => p.id !== el.dataset.id)); fechar(); render(); };
document.addEventListener('input', e => { if (e.target.id === 'vBusca') { S.vBusca = e.target.value; clearTimeout(S._vb); S._vb = setTimeout(() => { render(); const i = $('#vBusca'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); } });
