// Pix que confirma sozinho (Mercado Pago). O código de acesso do dono fica só no banco da loja: nunca vai para tela, registro ou aviso.
// Nada vira pago pelo que chega de fora: o aviso do Mercado Pago só faz o servidor ir lá conferir (situação, valor e a nossa referência).
import { contaMesa, totalPedido } from './regras.js';
const L = a => Array.isArray(a) ? a : [], r2 = v => Math.round(v * 100) / 100, reais = v => 'R$ ' + v.toFixed(2).replace('.', ',');
export const VALE = 30 * 60e3;   // minutos que o código fica valendo
export async function mp(env, token, m, rota, corpo, chave) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
  try {
    const r = await fetch((env.MP_TESTE || 'https://api.mercadopago.com') + rota, { method: m, signal: c.signal, headers: { Authorization: 'Bearer ' + token, ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(chave ? { 'X-Idempotency-Key': chave } : {}) }, ...(corpo ? { body: JSON.stringify(corpo) } : {}) });
    return { st: r.status, d: await r.json().catch(() => ({})) };
  } catch (e) { return { st: 0, d: {} }; } finally { clearTimeout(t); }
}
export const cobranca = ({ valor, ref, nome, url, vence }) => ({ transaction_amount: valor, description: nome, payment_method_id: 'pix', external_reference: ref, notification_url: url, date_of_expiration: new Date(vence + 5 * 6e4 - 3 * 36e5).toISOString().replace('Z', '-03:00'), payer: { email: 'cliente@hrsmart.app.br' } });   // nada do cliente vai junto
// o pagamento que o Mercado Pago devolveu vale para esta cobrança?
export const vale = (d, x, ref) => !!d && d.status === 'approved' && String(d.external_reference) === ref && Math.round(Number(d.transaction_amount) * 100) === x.valor && (!d.currency_id || d.currency_id === 'BRL');
// quanto e para quê: o cliente não escolhe o valor do próprio pedido de retirada
export function alvo(S, d, c) {
  const o = d && typeof d === 'object' ? d : {}; let valor = r2(Number(o.valor)); if (!(valor > 0 && valor <= 20000)) valor = 0;
  if (o.pedido != null) { const p = L(S.pedidos).find(x => x.id === Number(o.pedido) && x.tipo === 'delivery'); if (!p || !c.eq && p.cli !== c.cli) return { erro: 'Pedido não encontrado.' }; if (p.pago) return { erro: 'Este pedido já está pago.' }; if (p.etapa === 'cancelado') return { erro: 'Este pedido foi cancelado.' }; return { k: 'pedido', r: String(p.id), ab: p.em, valor: totalPedido(p) }; }
  if (o.mesa != null) { const m = L(S.mesas).find(x => x.n === Number(o.mesa)); if (!m || m.status === 'livre' || !c.eq && m.codigo !== c.mesa) return { erro: 'A mesa não está aberta.' }; const f = contaMesa(S, m).resta; if (f <= .009) return { erro: 'Esta conta já está paga.' }; if (!valor) return { erro: 'Confira o valor.' }; return { k: 'mesa', r: String(m.n), ab: m.abertaEm || 0, valor: Math.min(valor, f), quem: String(o.quem || '').replace(/[<>&"]/g, '').trim().slice(0, 20) }; }
  if (o.balcao && c.eq) return valor ? { k: 'balcao', r: '', ab: 0, valor } : { erro: 'Confira o valor.' };
  return { erro: 'dados' };
}
// põe o pagamento na loja. Devolve { estado, avisa }: avisa = dinheiro que chegou mas não tem mais onde entrar
export function lanca(S, x, agora) {
  const v = x.valor / 100, id = 'pa' + x.id, reg = t => [{ em: agora, acao: t, quem: 'Pix automático' }, ...L(S.registro)].slice(0, 200), solto = t => ({ estado: { ...S, registro: reg(t) }, avisa: t });
  if (x.k === 'balcao') return { estado: S };
  if (x.k === 'pedido') {
    const i = L(S.pedidos).findIndex(p => String(p.id) === x.r && p.em === x.ab), p = S.pedidos[i], t = `Pix de ${reais(v)} do pedido #${x.r}`;
    if (!p) return solto(t + ' caiu, mas o pedido não está mais aqui'); if (p.pago) return p.pix === x.id ? { estado: S } : solto(t + ' caiu, mas ele já estava pago. Devolva ao cliente');
    if (p.etapa === 'cancelado') return solto(t + ' caiu, mas o pedido foi cancelado. Devolva ao cliente');
    const l = S.pedidos.slice(); l[i] = { ...p, pago: true, pag: 'Pix', pix: x.id }; return { estado: { ...S, pedidos: l, registro: reg(t + ' confirmado') } };
  }
  if (L(S.pagamentos).some(p => p.id === id)) return { estado: S };
  const i = L(S.mesas).findIndex(m => String(m.n) === x.r), m = S.mesas[i], t = `Pix de ${reais(v)} da mesa ${x.r}${x.quem ? ', ' + x.quem : ''}`;
  if (!m || m.status === 'livre' || (m.abertaEm || 0) !== x.ab) return solto(t + ' caiu depois que ela foi fechada. Confira no caixa');
  const falta = contaMesa(S, m).resta, r = { ...S, pagamentos: [...L(S.pagamentos), { id, mesa: m.n, valor: v, forma: 'Pix', auto: true, ...(x.quem ? { quem: x.quem } : {}), por: 'Pix automático', em: agora }], registro: reg(t + ' confirmado') };
  r.chamados = L(S.chamados).map(c => !c.ok && c.mesa === m.n && (c.tipo === 'pagando' || c.tipo === 'pix') && (c.quem || '') === (x.quem || '') && Math.abs((c.valor || 0) - v) < .01 ? { ...c, ok: true } : c);
  if (contaMesa(r, m).resta <= .009) { r.mesas = S.mesas.slice(); r.mesas[i] = { ...m, status: 'paga' }; }
  return { estado: r, ...(v > falta + .009 ? { avisa: `${t}: pagou ${reais(r2(v - falta))} a mais. Confira no caixa` } : {}) };
}
