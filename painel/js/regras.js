// HR Smart · regras das cobranças: uma conta só para o painel e para o Sexta-feira.
// Saiu de painel.js em 28/12/2026. Sem tela aqui: recebe o estado (S.cfg, S.clientes, S.cobs, S.lics, S.usosApp) e o banco.
import { addDays, brl, dataCurta, diasEntre, hoje, novoId, pad, parseYmd, ymd, MES, MES_LONGO } from '../../barbearia/js/core.js?v=72';
import { pixCopiaCola } from './pix.js?v=1';
export const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', transferencia: 'Transferência', cartao: 'Cartão', permuta: 'Permuta (produto)' };
export const SISTEMAS = ['Barbearia', 'Mercadinho', 'Estúdio de unhas', 'Sobrancelhas e cílios', 'Estúdio completo', 'Marmoraria', 'Ateliê de costura', 'Fotos na nuvem', 'Pedido Certo (lanchonete)', 'Ordem de serviço (assistência)', 'Loja / vitrine', 'Financeiro', 'Site', 'Outro'];
// Mensalidade sugerida por sistema (igual à tabela de docs/PADRAO-ORCAMENTO-HR.md; testes/orcamento.py confere). É só o ponto de partida: o valor combinado é digitado em cada cliente.
export const SUG = { Barbearia: 99.9, Mercadinho: 99.9, 'Estúdio de unhas': 49.9, 'Sobrancelhas e cílios': 49.9, 'Estúdio completo': 69.9, Marmoraria: 129.9, 'Ateliê de costura': 59.9, 'Fotos na nuvem': 19.9, 'Pedido Certo (lanchonete)': 89.9, 'Ordem de serviço (assistência)': 49.9, 'Loja / vitrine': 59.9 };
// sem mensalidade e sem permuta: não gera cobrança
export const deGraca = c => !!c.plano && !(+c.plano.valor > 0) && !(+c.plano.permutaValor > 0) && !c.plano.permuta;
export const mesNome = (m, longo) => { const [y, mm] = m.split('-').map(Number); return longo ? `${MES_LONGO[mm - 1]} de ${y}` : `${MES[mm - 1]}/${String(y).slice(2)}`; };
export const mesAdd = (m, n) => { const [y, mm] = m.split('-').map(Number), d = new Date(y, mm - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const diaDe = s => !s ? '' : String(s).length > 10 ? ymd(new Date(s)) : String(s);

export function regras({ S, DB }) {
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
// Cada pagamento entra no mês em que caiu, também quando o cliente paga só uma parte. Pago com produto (permuta) quita, mas não é dinheiro: fica fora do "recebido"
const recebs = c => { const l = (c.pagamentos || []).filter(p => +p.v), t = l.reduce((a, p) => a + +p.v, 0), falta = Math.round(((c.pagoEm ? c.valorPago ?? c.valor : c.valorPago || 0) - t) * 100) / 100; return falta > 0.009 ? [...l, { v: falta, em: c.pagoEm || c.venc, forma: c.forma }] : l; };
const recebidoEm = m => S.cobs.reduce((t, c) => t + recebs(c).filter(p => p.forma !== 'permuta' && (p.em || '').startsWith(m)).reduce((a, p) => a + +p.v, 0) + (c.acertoEm?.startsWith(m) && c.acertoValor > 0 ? c.acertoValor : 0), 0);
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
// so: gera apenas as deste cliente (o Sexta-feira usa ao cadastrar)
async function gerarCobrancas(so) {
  if (!so) await corrigirDuplo().catch(() => {});
  const atual = hoje().slice(0, 7), ops = [];
  for (const cli of S.clientes.filter(x => (!so || x.id === so) && x.status === 'ativo' && x.plano && !deGraca(x))) {
    let m = cli.inicio || atual; const lim = mesAdd(atual, diasEntre(hoje(), vencDe(cli, mesAdd(atual, 1))) <= (S.cfg?.diasAviso ?? 5) ? 1 : 0);
    for (let n = 0; m <= lim && n < 36; m = mesAdd(m, 1), n++) {
      const id = `${cli.id}_${m}`; if (S.cobs.some(c => c.id === id) || (cli.pausas || []).some(p => m > p.de && m < p.ate)) continue;
      ops.push({ op: 'set', col: '/hrsm_cobrancas', id, data: { cliente: cli.id, mes: m, venc: vencDe(cli, m), valor: +cli.plano.valor || 0, permuta: cli.plano.permuta || '', permutaValor: +cli.plano.permutaValor || 0, permutaUnit: +cli.plano.permutaUnit || 0, usos: [], status: 'aberta', txid: txidDe(cli, m), lembreteApp: true, criadaEm: new Date().toISOString() } });
    }
  }
  if (ops.length) await DB.batch(ops);
}
// Usos do crédito lançados dentro do sistema do cliente (barbearia)
async function lerUsosApp() {
  const out = {};
  await Promise.all(S.clientes.filter(c => c.bid && +c.plano?.permutaValor).map(async cli => {
    const cs = S.cobs.filter(c => c.cliente === cli.id && credito(c) && !c.acertoEm); if (!cs.length) return;
    const meses = cs.map(c => c.mes).sort(), de = meses[0] + '-01', ate = meses[meses.length - 1] + '-31';
    try {
      const ags = DB.modo === 'demo' ? [] : await DB.query(`/barbearias/${cli.bid}/agendamentos`, { campo: 'data', de: addDays(de, -5), ate: addDays(ate, 5) });
      ags.filter(a => a.pagamento?.forma === 'credito_hr').forEach(a => { const em = diaDe(a.pagamento.em || a.data), mes = em.slice(0, 7), c = cs.find(x => x.mes === mes); if (c) (out[c.id] = out[c.id] || []).push({ em, valor: a.pagamento.total || 0, desc: (a.servicos || []).map(x => x.nome).join(' + ') || 'Corte', app: true, por: (a.pagamento.recebidoPor || '').split('@')[0] }); });
    } catch (e) { console.warn('usos', cli.bid, e); }
  }));
  S.usosApp = out; return out;
}
// Lembrete dentro do sistema do cliente (ex.: barbearia): o administrador de lá vê a mensalidade e o Pix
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

function msgCobranca(c) {
  const cli = cliDe(c) || {}, falta = aReceberDe(c), s = status(c), px = pixDe(c), pn = (cli.nome || '').split(' ')[0], sd = saldoCred(c);
  if (!faltaDin(c) && acertoPend(c) && sd > 0) return `Oi, ${pn || 'tudo bem'}! 👋 Aqui é o Hangel, da *HR Smart*.\n\nFechando o crédito de *${mesNome(c.mes, 1)}* na barbearia: eram ${brl(credito(c))} e usei ${brl(usado(c))}${usosDe(c).length ? ` (${usosDe(c).map(u => dataCurta(u.em)).join(', ')})` : ''}.\n\n💰 *Sobrou ${brl(sd)}*, que fica pra acertar comigo.${px ? `\n\nPix copia e cola:\n\n${px}` : ''}\n\nObrigado pela parceria! 🤝`;
  return `Oi, ${pn || 'tudo bem'}! 👋 Aqui é o Hangel, da *HR Smart*.\n\n${s.k === 'atrasada' ? `${c.avulsa ? `O pagamento de *${c.desc}*` : `A mensalidade do sistema de *${mesNome(c.mes, 1)}*`} venceu dia ${dataCurta(c.venc)} e ainda está em aberto.` : `Passando pra lembrar ${c.avulsa ? `do pagamento de *${c.desc}*` : `da mensalidade do sistema de *${mesNome(c.mes, 1)}*`}, que vence ${s.k === 'hoje' ? '*hoje*' : `dia *${dataCurta(c.venc)}*`}.`}\n\n💰 *Valor: ${brl(falta)}*${credito(c) ? `\n✂️ Crédito na barbearia: ${brl(credito(c))} por mês` : ''}\n\n${px ? `Pra pagar é só copiar o Pix abaixo e colar no app do banco (Pix → Copia e Cola):\n\n${px}` : ''}\n\nQualquer dúvida é só chamar. Obrigado pela parceria! 🤝`;
}
const msgRecibo = c => { const cli = cliDe(c) || {}; return `✅ *Recibo HR Smart*\n\nRecebemos ${brl(c.valorPago ?? c.valor)} de *${cli.empresa}*, referente a ${c.avulsa ? c.desc : `mensalidade do sistema de ${mesNome(c.mes, 1)}`}.\nPago em ${parseYmd(c.pagoEm).toLocaleDateString('pt-BR')} · ${FORMAS[c.forma] || ''}${credito(c) ? `\nCrédito na barbearia: usado ${brl(usado(c))} de ${brl(credito(c))}` : ''}\n\nObrigado pela parceria! 🤝`; };
// O que muda na cobrança quando entra um pagamento. Quitou: ganha a data
function dadosPagamento(c, v, forma, em = hoje(), extra = {}) {
  const total = (c.valorPago || 0) + v, quitou = total >= c.valor - 0.009;
  return { valorPago: Math.round(total * 100) / 100, forma, ...(quitou ? { pagoEm: em } : {}), pagamentos: [...(c.pagamentos || []), { v, em, forma, ...extra }] };
}
const dadosUso = (c, u) => ({ usos: [...(c.usos || []), u].sort((a, b) => a.em.localeCompare(b.em)) });
// Grava o cliente e acerta as cobranças em aberto que ainda não foram pagas
async function gravarCliente(id, d, velho) {
  // voltou depois de pausado ou cancelado: os meses parados não viram dívida
  if (velho && velho.status !== 'ativo' && d.status === 'ativo') { const ult = S.cobs.filter(c => c.cliente === id && !c.avulsa).map(c => c.mes).sort().pop(); if (ult) d.pausas = [...(velho.pausas || []), { de: ult, ate: hoje().slice(0, 7) }]; }
  await DB.set('/hrsm_clientes', id, d, true);
  // ajusta as cobranças em aberto que ainda não foram pagas com o valor novo
  if (velho) { const ops = S.cobs.filter(c => c.cliente === id && !c.avulsa && !c.mudada && aberta(c) && !c.pagoEm && !c.valorPago).map(c => ({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { valor: d.plano.valor, permuta: d.plano.permuta, permutaValor: d.plano.permutaValor, permutaUnit: d.plano.permutaUnit, venc: vencDe(d, c.mes) }, merge: true })); if (ops.length) await DB.batch(ops); }
}
return { deGraca, nomeCob, avulsas, credito, usosDe, usado, saldoCred, fechado, acertoPend, recebs, recebidoEm, faltaDin, aReceberDe, status, avisou, aberta, cliDe, vencDe, txidDe, pixDe, gerarCobrancas, sincLicenca, msgCobranca, msgRecibo, gravarCliente, dadosPagamento, dadosUso, lerUsosApp };
}
