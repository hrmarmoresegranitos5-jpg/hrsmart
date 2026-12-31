// Bom dia do chefe: um aviso por dia, na hora escolhida, com quem está devendo, pedidos dos clientes, visitas e lembretes e lojas para chamar.
// O servidor de avisos não tem login no banco: quem prepara é este arquivo, que manda um resumo curto (nomes e datas, sem valor, telefone nem texto do pedido)
// quando o painel ou o Sexta-feira está aberto e algo mudou. De manhã o servidor monta o texto com a data do dia, então "vence dia 5" vira "hoje" sozinho.
// textoDia é igual ao de avisos-worker/worker.js: testes/bom-dia.mjs confere os dois.
const API = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev/hr/dia', LS = localStorage;
export const PADRAO = { on: true, hora: '07:30', nomes: true };
// ---- textoDia (início)
export function textoDia(d, H, o = {}) {
  const dias = q => Math.round((Date.parse(H) - Date.parse(String(q).slice(0, 10))) / 864e5), V = o.nomes !== false, l = [], pl = (n, u, v) => `${n} ${n === 1 ? u : v}`, hr = q => String(q).slice(11, 16).replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
  const lista = a => a.slice(0, 3).join(', ') + (a.length > 3 ? ` e mais ${a.length - 3}` : ''), junta = a => [...a.reduce((m, [n, q]) => m.set(n, m.has(n) && m.get(n) < q ? m.get(n) : q), new Map())];
  const cb = (d.cobrar || []).filter(x => x[1] <= H), at = junta(cb.filter(x => !x[2] && x[1] < H)).sort((a, b) => a[1] < b[1] ? -1 : 1), hj = junta(cb.filter(x => !x[2] && x[1] === H)), pg = junta(cb.filter(x => x[2]));
  if (at.length) l.push(V ? `Devendo: ${lista(at.map(([n, q]) => `${n} (${pl(dias(q), 'dia', 'dias')})`))}` : `${pl(at.length, 'cliente devendo', 'clientes devendo')}`);
  if (hj.length) l.push(V ? `Vence hoje: ${lista(hj.map(x => x[0]))}` : `${pl(hj.length, 'mensalidade vence', 'mensalidades vencem')} hoje`);
  if (pg.length) l.push(V ? `Disse que pagou: ${lista(pg.map(x => x[0]))}` : `${pl(pg.length, 'pagamento', 'pagamentos')} para conferir`);
  const pd = d.ped || []; if (pd.length) l.push(pl(pd.length, 'pedido de cliente', 'pedidos de clientes') + (V ? `: ${lista([...new Set(pd.map(x => x[1]))])}` : ''));
  const lb = (d.lemb || []).filter(x => x[1].slice(0, 10) <= H).sort((a, b) => a[1] < b[1] ? -1 : 1), de = lb.filter(x => x[1].slice(0, 10) === H), velho = lb.length - de.length;
  if (V) de.slice(0, 3).forEach(([t, q]) => l.push(`${q.length > 10 ? hr(q) : 'Hoje'}: ${t}`)); else if (de.length) l.push(`${pl(de.length, 'compromisso', 'compromissos')} hoje`);
  if (V && de.length > 3) l.push(`Mais ${pl(de.length - 3, 'compromisso', 'compromissos')}`); if (velho) l.push(`${pl(velho, 'lembrete ficou', 'lembretes ficaram')} para trás`);
  const ch = (d.chamar || []).filter(x => x[1] <= H); if (ch.length) l.push(V ? `Chamar: ${lista(ch.map(x => x[0]))}` : `${pl(ch.length, 'loja', 'lojas')} para chamar`);
  if (!l.length) l.push('Dia livre: ninguém devendo e nenhum pedido.'); if (o.parado >= 3) l.push(`Resumo de ${o.parado} dias atrás. Abra o painel para atualizar.`); return l.join('\n');
}
// ---- textoDia (fim)
const cedo = n => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 40);
export function resumoDia(S, { status, cliDe, avisou }) {
  return {
    cobrar: S.cobs.map(c => [c, status(c), cliDe(c)]).filter(([, s, cli]) => s.d != null && s.d <= 40 && cli && !['inativo', 'cancelado'].includes(cli.status)).map(([c, , cli]) => [cedo(cli.empresa || cli.nome || 'Cliente'), c.venc, ...(avisou(c) ? [1] : [])]).sort((a, b) => a[1] < b[1] ? -1 : 1).slice(0, 80),
    ped: (S.peds || []).filter(x => x.status === 'novo').map(x => [x.id, cedo(x.loja || x.nome || 'Cliente')]).slice(0, 40),
    lemb: (S.cfg?.lembretes || []).filter(l => !l.feito && l.quando).map(l => [String(l.texto || '').replace(/\s+/g, ' ').trim().slice(0, 70), String(l.quando).slice(0, 16)]).sort((a, b) => a[1] < b[1] ? -1 : 1).slice(0, 40),
    chamar: (S.cfg?.prospects || []).filter(p => p.prox && !['fechado', 'perdido'].includes(p.etapa)).map(p => [cedo(p.nome), String(p.prox).slice(0, 10)]).sort((a, b) => a[1] < b[1] ? -1 : 1).slice(0, 40)
  };
}
// sinc(): chame à vontade; só manda quando os dados chegaram e mudaram, ou uma vez por dia. agora(): manda um aviso já, para ver como chega
export function bomDia({ S, DB, R, demo }) {
  let t = 0, ult = ''; const conf = () => ({ ...PADRAO, ...(S.cfg?.bomDia || {}) }), pronto = () => S.cfg && ['clientes', 'cobs'].every(k => S.prontos.has(k)) && S.peds && S.lics;
  async function manda(mais) { const c = conf(), r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: await DB.token(), on: !!c.on, hora: c.hora, nomes: c.nomes !== false, d: c.on || mais ? resumoDia(S, R) : {}, ...mais }) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'HTTP ' + r.status); return j; }
  function sinc() {
    if (demo() || !pronto()) return; clearTimeout(t); t = setTimeout(async () => {
      if (!navigator.onLine) return; const c = conf(), k = new Date().toLocaleDateString('sv') + JSON.stringify([c, c.on ? resumoDia(S, R) : 0]); if (k === ult || k === LS.getItem('hr_dia')) return; ult = k;
      try { await manda(); LS.setItem('hr_dia', k); } catch (e) { console.warn('bom dia', e.message); setTimeout(() => { ult = ''; }, 3e5); }
    }, 4000);
  }
  return { sinc, conf, agora: () => manda({ agora: 1 }), previa: () => textoDia(resumoDia(S, R), new Date().toLocaleDateString('sv'), { nomes: conf().nomes }) };
}
