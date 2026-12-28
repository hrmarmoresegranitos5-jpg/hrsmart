// Quem pode ler e mexer em quê. Vale no servidor: esconder o botão na tela não basta.
// Partes: cob (cobranças e caixa), din (resultado e contas), rede, aj (ajustes, planos, equipe). Dono pode tudo.
const LER = { faturas: ['cob', 'din'], acordos: ['cob', 'din'], movs: ['cob', 'din'], cxs: ['cob', 'din'], cx: ['cob', 'din'], docs: ['cob'], contas: ['din'], notas: ['aj', 'cob'], chegou: ['cob', 'din'], creds: ['cob', 'din', 'aj'] };
const MEXER = { chegou: ['cob'], creds: ['cob', 'aj', 'din'], frases: ['aj'], acordos: ['cob'], movs: ['cob'], cxs: ['cob'], cx: ['cob'], docs: ['cob'], contas: ['din'], planos: ['aj'], caixas: ['aj', 'rede'], tecs: ['aj'], cfg: ['aj'], regua: ['aj'], mod: ['aj'], bairros: ['aj', 'rede'], empresa: ['dono'], saiu: ['cob', 'aj'], notas: ['aj', 'cob'], fotos: ['aj'] };
const LIVRE = new Set(['clientes', 'os', 'conv', 'ats', 'est', 'quedas', 'vales', 'inter', 'saiu']);   // toda a equipe usa
const SO_CRIA = new Set(['movs', 'cxs', 'acordos', 'ats']);                                              // registro de dinheiro e protocolo não se reescreve
export const pode = (u, l) => !!u && (u.dono || l.some(p => p !== 'dono' && u.ve && u.ve[p]));
const col = k => k.split('/')[0];
export const le = (u, k) => { const l = LER[col(k)]; return !l || pode(u, l); };
const dia = t => new Date(t - 3 * 36e5).toISOString().slice(0, 10);   // dia na hora da Bahia
const muda = (a, b, l) => l.some(k => JSON.stringify(a?.[k]) !== JSON.stringify(b?.[k]));
const din = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e6;

// a = como está no banco (null se não existe); n = como querem deixar (null = apagar). Devolve '' se pode ou o motivo.
export function confere(u, k, a, n, ver, agora = Date.now()) {
  const c = col(k); if (!LIVRE.has(c) && !MEXER[c] && c !== 'faturas') return 'campo desconhecido';
  if (SO_CRIA.has(c) && a) { if (c === 'ats' && n === null && pode(u, ['aj'])) return ''; return 'não se altera'; }
  if (c === 'faturas') {
    if (a && a.pago) { const volta = n && !n.pago && n.valor === a.valor && n.venc === a.venc && n.c === a.c; if (!volta) return 'fatura já paga'; if (dia(a.pago) !== dia(agora) && !u.dono) return 'só no mesmo dia'; return pode(u, ['cob']) ? '' : 'sem acesso'; }
    if (n && (!din(n.valor) || !n.c || !Number.isFinite(n.venc))) return 'valor errado'; if (n?.pago && (!Number.isFinite(n.pago) || n.pago > agora + 6e5 || !n.forma || (n.rec !== undefined && !din(n.rec)))) return 'pagamento errado';
    if (n?.ch && n.pago) { const q = ver('chegou/' + n.ch); if (!q || q.rb !== n.rb) return 'esse Pix já foi usado'; if (n.rec > q.v + .011) return 'pagamento errado'; }   // um Pix do banco não paga conta de duas pessoas
    if (a && n && a.c !== n.c) return 'fatura não troca de cliente'; if (a && n && a.valor !== n.valor && !pode(u, ['aj', 'din'])) return 'só o dono muda o valor';   // senão o desconto passaria por baixo do limite de 10%
    if (a && !n && !u.dono && pode(u, ['aj']) && ver('clientes/' + a.c)?.pausa) return '';   // mês inteiro pausado não tem fatura
    if (a && !n && !u.dono && !(ver.acordo && ver.acordo(a.c))) return 'fatura só sai em acordo';
    if (pode(u, ['cob'])) { if (n?.pago && n.rec !== undefined && !u.dono && !(u.ve && u.ve.din) && n.rec < n.valor * .9 - .011) return 'desconto acima de 10%'; return ''; }
    if (a || !n || n.pago) return 'sem acesso'; const cl = ver('clientes/' + n.c), p = cl && ver('planos/' + cl.plano); return p && Math.abs(p.preco - n.valor) < .011 && !ver.fat(n.c) ? '' : 'sem acesso';   // técnico terminou a instalação: nasce só a primeira fatura, no preço do plano
  }
  if (c === 'clientes') { if (n === null) return u.dono ? '' : 'sem acesso'; if (a && muda(a, n, ['st', 'plano', 'aviso', 'confia', 'dv', 'premiado', 'pausa', 'pausas']) && !pode(u, ['cob', 'aj'])) return 'sem acesso'; if (a && n.apagado && !a.apagado && !pode(u, ['aj'])) return 'sem acesso'; if (a?.contrato && muda(a, n, ['contrato']) && !pode(u, ['aj'])) return 'contrato já assinado'; return ''; }
  if (MEXER[c] && !pode(u, MEXER[c]) && !(c === 'empresa' && u.dono)) { if (c === 'saiu' && a && n && !Object.keys({ ...a, ...n }).some(q => q !== 'dev' && JSON.stringify(a[q]) !== JSON.stringify(n[q]))) return ''; return 'sem acesso'; }   // técnico só marca que o aparelho voltou
  if (c === 'fotos') return a && !n && pode(u, ['aj']) ? '' : 'sem acesso';   // a foto entra por outro caminho (empresa.js); aqui só se apaga
  if (c === 'chegou') { const uso = a?.rb && (!ver.rb || ver.rb(a.rb)); if (!n) return uso ? 'esse Pix já foi usado' : ''; if (!a) return n.via !== 'Extrato' || !din(n.v) || !n.v || !Number.isFinite(n.t) || n.t > agora + 864e5 ? 'pedido errado' : ''; if (muda(a, n, ['id', 'v', 't', 'via']) || (n.nome !== undefined && n.nome !== a.nome)) return 'não se altera'; return uso && n.rb && n.rb !== a.rb ? 'esse Pix já foi usado' : ''; }   // "Banco" só o servidor grava
  if (c === 'creds') { if (!n) return a?.f ? 'não se altera' : ''; if (a) return muda(a, n, ['id', 'c', 'v', 'min', 'a', 'b']) ? 'não se altera' : ''; const cl = ver('clientes/' + n.c), p = cl && ver('planos/' + cl.plano), m = (n.b - n.a) / 6e4; return p && din(n.v) && n.b <= agora + 6e5 && m > 0 && n.min >= 0 && n.min <= m + 1 && n.v <= Math.min(p.preco, p.preco / 43200 * n.min) + .011 ? '' : 'valor errado'; }   // desconto de queda nunca passa do que a conta dá
  if (c === 'frases') return n && (typeof n.tt !== 'string' || typeof n.tx !== 'string' || n.tx.length > 1000) ? 'pedido errado' : '';
  if (c === 'notas') return a && n && !muda(a, n, ['id', 'c', 'tec', 'n', 'tx', 't', 'tipo']) ? '' : 'só o cliente dá a nota';
  if (c === 'os' && n === null && !u.dono) return 'sem acesso';
  return '';
}
// frase curta para o histórico: sem nome nem telefone, só o código do registro
export function frase(k, a, n) {
  const c = col(k), r = v => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
  if (c === 'faturas') return !n ? 'Tirou uma fatura' : !a ? `Criou fatura de ${r(n.valor)}` : n.pago && !a.pago ? `Recebeu ${r(n.rec ?? n.valor)} em ${String(n.forma).slice(0, 12)}` : a.pago && !n.pago ? `Desfez recebimento de ${r(a.rec ?? a.valor)}` : a.valor !== n.valor ? `Mudou a fatura de ${r(a.valor)} para ${r(n.valor)}` : a.venc !== n.venc ? 'Mudou o vencimento' : n.prom && n.prom !== a.prom ? 'Anotou prazo para pagar' : muda(a, n, ['av']) && n.av ? 'Mandou aviso de cobrança' : '';
  if (c === 'clientes') return !n ? 'Apagou cliente' : !a ? 'Cadastrou cliente' : n.apagado && !a.apagado ? 'Apagou os dados do cliente' : !!a.corte !== !!n.corte ? n.corte ? 'Cortou no equipamento' : 'Religou no equipamento' : a.st !== n.st ? ({ suspenso: 'Suspendeu a internet', ativo: 'Religou a internet', cancelado: 'Cancelou a internet', pausado: 'Pausou a internet' }[n.st] || 'Mudou a situação') : a.plano !== n.plano ? 'Trocou o plano' : muda(a, n, ['confia']) && n.confia ? 'Liberou na confiança' : n.contrato && !a.contrato ? 'Contrato assinado' : muda(a, n, ['nome', 'tel', 'rua', 'bairro', 'cx', 'porta', 'dv']) ? 'Mudou o cadastro' : '';
  if (c === 'os') return !n ? 'Apagou chamado' : !a ? `Abriu chamado: ${String(n.tipo).slice(0, 30)}` : a.st !== n.st && n.st === 'feito' ? 'Terminou a visita' : a.tec !== n.tec ? (n.tec ? `Passou a visita para ${String(n.tec).slice(0, 20)}` : 'Tirou o técnico da visita') : '';
  if (c === 'movs') return n.k === 's' ? `Retirou ${r(n.v)} do caixa` : `Colocou ${r(n.v)} no caixa`; if (c === 'cx') return n ? 'Abriu o caixa' : ''; if (c === 'cxs') return `Fechou o caixa com ${r(n.cont)}${n.dif ? `, diferença de ${r(Math.abs(n.dif))}${n.dif < 0 ? ' a menos' : ' a mais'}` : ''}`; if (c === 'acordos') return `Fez acordo de ${r(n.v)}`;
  if (c === 'creds') return !a && n ? `Deu desconto de queda de ${r(n.v)}` : ''; if (c === 'frases') return !n ? 'Apagou uma mensagem pronta' : 'Mudou as mensagens prontas';
  if (c === 'chegou') return n?.nao && !a?.nao ? `Marcou ${r(n.v)} como não sendo de cliente` : a?.rb && n && !n.rb ? `Desligou um Pix de ${r(n.v)}` : '';
  if (c === 'fotos') return !n ? 'Apagou uma foto' : ''; if (c === 'notas') return n?.ok && !a?.ok ? 'Resolveu uma nota baixa' : '';
  if (c === 'planos') return !a ? 'Criou plano' : !n ? 'Apagou plano' : 'Mudou plano'; if (c === 'contas') return n?.pago && !a?.pago ? `Pagou conta de ${r(n.v)}` : !a ? 'Anotou conta' : ''; if (c === 'empresa') return muda(a, n, ['pix']) ? 'Mudou a chave Pix' : 'Mudou os dados da empresa'; if (c === 'cfg' || c === 'mod') return 'Mudou os ajustes'; return '';
}
