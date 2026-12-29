// Quem recebe aviso no celular, e com que palavras. Aparece na tela de bloqueio: nunca leva nome, telefone nem endereço do cliente.
import '../provedor/sistema/regua.js';
import { pode } from './regras.js';
const col = k => k.split('/')[0], R = v => 'R$ ' + Number(v).toFixed(2).replace('.', ','), FUSO = 3 * 36e5, dia0 = t => Math.floor((t - FUSO) / 864e5) * 864e5 + FUSO;
// tipo -> quem pode receber (além de cada aparelho escolher o que quer)
export const QUEM = { pago: ['cob'], pedido: ['cob', 'aj', 'rede'], parou: ['rede', 'cob'], nota: ['aj', 'cob'], pronta: ['cob', 'aj'], caixa: ['dono'], aparelho: ['dono'], dia: ['cob'], visita: null };
export const recebe = (u, quer, d) => !!u && quer?.[d.tipo] !== 0 && (d.tipo === 'visita' ? !!u.tec && u.tec === d.tec : d.tipo === 'teste' || (QUEM[d.tipo] ? u.dono || pode(u, QUEM[d.tipo]) : false));
const quando = (n, agora) => { const d = Math.round((dia0(n.dia) - dia0(agora)) / 864e5); return `${d <= 0 ? 'Hoje' : d === 1 ? 'Amanhã' : new Date(n.dia - FUSO).toISOString().slice(8, 10) + '/' + new Date(n.dia - FUSO).toISOString().slice(5, 7)}${n.hora ? ' às ' + n.hora : ''}`; };
export function novidades(mud, agora = Date.now()) {
  const l = []; for (const [k, a, n] of mud) { const c = col(k); if (!n) continue;
    if (c === 'faturas' && n.diz && !a?.diz && !n.pago) l.push({ tipo: 'pago', titulo: 'Avisou que pagou', texto: `${R(n.valor)}. Confira no banco.`, url: '#/p/inicio/dizem', tag: 'pago' + n.id });
    if (c === 'notas' && !a && n.n <= 3) l.push({ tipo: 'nota', titulo: `Nota ${n.n} na visita`, texto: `Com ${n.tec}. Ligue antes que ele cancele.`, url: '#/p/inicio/notas', tag: 'nota' + n.id });
    if (c === 'cxs' && !a && n.dif) l.push({ tipo: 'caixa', titulo: n.dif < 0 ? 'Faltou no caixa' : 'Sobrou no caixa', texto: `${R(Math.abs(n.dif))}, fechado por ${n.q}`, url: '#/p/caixa', tag: 'cx' + n.t });
    if (c !== 'os') continue;
    if (!a && n.site) l.push({ tipo: 'pedido', titulo: 'Novo pedido', texto: `Instalação em ${n.bairro}`, url: '#/p/chamados/' + n.id, tag: 'os' + n.id });
    if (!a && n.link) l.push({ tipo: 'parou', titulo: 'Internet parou', texto: 'Um cliente abriu chamado. Toque para ver.', url: '#/p/chamados/' + n.id, tag: 'os' + n.id });
    if (n.tec && n.st === 'agendado' && (a?.tec !== n.tec || a.dia !== n.dia || a.hora !== n.hora)) l.push({ tipo: 'visita', tec: n.tec, titulo: a?.tec === n.tec ? 'Visita mudou' : 'Nova visita', texto: `${n.tipo}. ${quando(n, agora)}`, url: '#/t/' + n.id, tag: 'vis' + n.id });
    if (a?.tec && a.tec !== n.tec && a.st === 'agendado') l.push({ tipo: 'visita', tec: a.tec, titulo: 'Visita retirada', texto: 'Passou para outra pessoa.', url: '#/t', tag: 'vis' + n.id });
    if (a && a.st !== 'feito' && n.st === 'feito') l.push({ tipo: 'pronta', titulo: 'Visita terminada', texto: `${n.tec || 'Técnico'}, ${n.tipo}`, url: '#/p/chamados', tag: 'fim' + n.id });
  } return l.slice(0, 6);
}
// 8 da manhã na Bahia, menos domingo
export function proxima8(agora = Date.now()) { let t = dia0(agora) + 8 * 36e5; while (t <= agora || new Date(t - FUSO).getUTCDay() === 0) t += 864e5; return t; }
export function doDia(faturas, cli, regua, agora = Date.now()) { const h = dia0(agora), n = faturas.filter(f => globalThis.REGUA.passo(f, cli(f.c), regua, h) != null).length; return n ? { tipo: 'dia', titulo: n === 1 ? '1 aviso para mandar' : `${n} avisos para mandar`, texto: 'As mensagens de hoje já estão prontas.', url: '#/p/inicio/avisos', tag: 'dia' } : null; }
