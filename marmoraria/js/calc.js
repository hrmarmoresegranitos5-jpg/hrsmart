// Cálculo do orçamento de marmoraria. Puro (sem tela, sem banco): testado em testes/marmoraria-calc.mjs
// Medidas em cm, dinheiro em R$. Nada aqui arredonda antes do fim da linha.
import { ACAB } from './acab.js?v=14';
import MProj from './projeto.js?v=14';
import { gastoS, gastoAmb, cortesS, polidos } from './simples.js?v=14';
export const r2 = v => Math.round((+v || 0) * 100 + 1e-7) / 100;
export { ACAB, MProj };
export const TIPOS = ['Cozinha', 'Banheiro', 'Lavabo', 'Área gourmet', 'Soleira', 'Peitoril', 'Balcão', 'Área de serviço', 'Escada', 'Fachada', 'Divisória', 'Piscina', 'Rodapé de box', 'Túmulo', 'Só instalação', 'Outro'];
// ambientes de bancada: a fixação é perguntada e a instalação é cobrada por ponto (tubo ou perfil)
export const FIXA = ['Cozinha', 'Banheiro', 'Lavabo', 'Área gourmet', 'Balcão', 'Área de serviço', 'Outro'];
// módulos que aparecem primeiro em cada ambiente
export const GRUPO = { Cozinha: 'cozinha', 'Área gourmet': 'cozinha', Banheiro: 'banheiro', Lavabo: 'banheiro', 'Área de serviço': 'banheiro', Soleira: 'soleira', Peitoril: 'soleira', Escada: 'escada', Piscina: 'piscina' };
export const SV_PECA = ['cuba', 'torneira', 'cooktop', 'americano', 'molhada'];
const n0 = v => parseFloat(String(v ?? '').replace(',', '.')) || 0, qtd = p => Math.max(1, Math.round(n0(p.qtd) || 1));
/* O que uma peça montada no desenho gasta: pedra (m²), acabamento por metro, recortes e cubas.
   Sai da mesma lista de corte que vai para a oficina. O tampo do rebaixo americano entra no m²; o preço do serviço é só a mão de obra. */
export function gasto(p) {
  if (!p.tipo) return gastoS(p);
  const q = qtd(p), G = { m2: 0, ac: {}, sv: {}, cubas: [] }, ac = (t, alt, m) => { if (!(m > 0)) return; const k = t + '|' + alt; (G.ac[k] = G.ac[k] || { t, alt, m: 0 }).m += m; }, sv = (k, n) => { if (n > 0) G.sv[k] = (G.sv[k] || 0) + n; };
  const S = p.tipo === 'nicho' ? 'sainha45' : { reta: 'sainha', 45: 'sainha45', boleada: 'sainhaB' }[p.saia] || 'sainha';
  for (const x of MProj.corte(p)) { G.m2 += x.c * x.l / 1e4 * x.qtd; if (x.tipo === 'saia') ac(S, p.tipo === 'nicho' ? n0(p.mold) : n0(p.saiaAlt), x.c / 100 * x.qtd); if (x.tipo === 'frontao') ac(p.frT === 'chanfrado' ? 'frontaoC' : 'frontao', n0(p.fr), x.c / 100 * x.qtd); }
  if (p.saia === 'slim' && MProj.oblq(p) && !MProj.ehSoleira(p)) for (const x of MProj.corte({ ...p, saia: 'reta', saiaAlt: 4 })) if (x.tipo === 'saia') ac('slim', 0, x.c / 100 * x.qtd);
  if (MProj.ehSoleira(p)) for (const k of MProj.ladosAcab(p)) ac({ boleado: 'boleado', chanfrado: 'chanfrado' }[p.acabTipo] || 'reto', 0, (k === 'fr' || k === 'fd' ? n0(p.A) : n0(p.p)) / 100 * q);
  for (const x of polidos(p)) ac(x.s, 0, x.m * q);
  if (MProj.oblq(p)) for (const r of MProj.recortes(p, MProj.geo(p))) { if (r.t === 'cook') sv('cooktop', q); if (r.t === 'reb') sv(r.n ? 'molhada' : 'americano', q); if (r.t === 'cuba') { const c = p.cuba, n = q * (n0(c.q) || 1); if (!c.item) sv('cuba', n); sv('torneira', MProj.torneiras(p) * n); if (c.item) G.cubas.push({ id: c.item, q: n, dele: !!c.dele }); } }
  return G;
}
const nq = v => String(r2(v)).replace('.', ',');

/* q = orçamento; T = tabela de preços { itens: {id: {nome, preco, custo, inst, instDele, tipo}}, acab: {k: preço/m}, sv: [{id, n, un, pr}] , cfg }
   O orçamento guarda a própria tabela (q.tab) quando é salvo: mudar o catálogo depois não muda o que já foi passado ao cliente. */
export function calcular(q, T) {
  const cfg = T.cfg || {}, perda = 1 + (cfg.perda ?? 10) / 100, moCusto = (cfg.custoMO ?? 45) / 100, tab = q.tab || {};
  const item = id => tab.itens?.[id] || T.itens[id], prAcab = k => tab.acab?.[k] ?? T.acab[k] ?? 0, svs = Object.fromEntries((T.sv || []).map(s => [s.id, s])), svDe = id => tab.sv?.[id] || svs[id];
  const R = { ambientes: [], m2: 0, pedra: 0, mo: 0, produtos: 0, livre: 0, bruto: 0, custoPedra: 0, custoProd: 0, falta: [], semCusto: false, pedras: {} };
  for (const a of q.ambientes || []) {
    const st = item(a.pedra), L = [], A = { tipo: a.tipo, pedra: st, m2: 0, linhas: L, total: 0, id: a.id }; let mo = 0, prod = 0, livre = 0, mAc = {};
    const svT = { ...(a.sv || {}) }, cubT = (a.cubas || []).map(c => ({ ...c }));
    for (const p of a.pecas || []) {
      const G = gasto(p); A.m2 += G.m2; for (const [k, x] of Object.entries(G.ac)) (mAc[k] = mAc[k] || { ...x, m: 0 }).m += x.m; for (const [k, n] of Object.entries(G.sv)) svT[k] = (+svT[k] || 0) + n;
      for (const x of G.cubas) { const c = cubT.find(c => c.id === x.id && !!c.dele === x.dele); c ? c.q += x.q : cubT.push({ ...x }); }
    }
    { const G = gastoAmb(a); A.m2 += G.m2; for (const [k, x] of Object.entries(G.ac)) (mAc[k] = mAc[k] || { ...x, m: 0 }).m += x.m; } if (a.movel) { livre += +a.movel.v || 0; L.push({ g: 'sv', t: a.movel.d || 'Móvel planejado', d: '', v: r2(+a.movel.v || 0) }); }
    for (const x of Object.values(mAc)) { const v = x.m * prAcab(x.t); mo += v; L.push({ g: 'acab', t: ACAB[x.t].n + (x.alt ? ` de ${nq(x.alt)} cm` : ''), d: nq(x.m) + ' m', v: r2(v) }); }
    for (const [id, v0] of Object.entries(svT)) { const s = svDe(id); if (!s || !(+v0 > 0)) continue; const v = s.un === 'livre' ? +v0 : s.pr * v0; if (s.un === 'livre' || s.un === 'km') livre += v; else mo += v; L.push({ g: 'sv', t: s.n, d: s.un === 'livre' || (s.un === 'un' && +v0 === 1) ? '' : `${nq(v0)}${s.un === 'un' ? ' un.' : ' ' + s.un}`, v: r2(v) }); }
    for (const c of cubT) { const x = item(c.id); if (!x) continue; const n = +c.q || 1, p = c.dele ? 0 : +x.preco || 0, ins = +(c.dele ? x.instDele ?? x.inst : x.inst) || 0; prod += p * n; mo += ins * n; R.custoProd += c.dele ? 0 : (+x.custo || 0) * n; if (p) L.push({ g: 'cuba', t: x.nome, d: n > 1 ? n + ' un.' : '', v: r2(p * n) }); if (ins || c.dele) L.push({ g: 'cuba', t: c.dele ? `Instalar ${x.nome} (do cliente)` : 'Colar e instalar a cuba', d: n > 1 ? n + ' un.' : '', v: r2(ins * n) }); }
    for (const [id, n] of Object.entries(a.ac || {})) { const x = item(id); if (!x || !(+n > 0)) continue; prod += (+x.preco || 0) * n; R.custoProd += (+x.custo || 0) * n; L.push({ g: 'ac', t: x.nome, d: n > 1 ? n + ' un.' : '', v: r2((+x.preco || 0) * n) }); }
    const vp = A.m2 * (+st?.preco || 0); if (A.m2 && !st) R.falta.push(`Escolha a pedra: ${a.tipo}`); if (A.m2 && st && !(+st.preco > 0)) R.falta.push(`${st.nome} está sem preço`);
    if (A.m2) { L.unshift({ g: 'pedra', t: st?.nome || 'Pedra a escolher', d: A.m2.toFixed(2).replace('.', ',') + ' m²', v: r2(vp) }); R.custoPedra += A.m2 * perda * (+st?.custo || 0); if (st && !(+st.custo > 0)) R.semCusto = true; if (st) { const k = R.pedras[a.pedra] = R.pedras[a.pedra] || { nome: st.nome, m2: 0 }; k.m2 += A.m2; } }
    A.total = r2(L.reduce((t, x) => t + x.v, 0)); R.m2 += A.m2; R.pedra += vp; R.mo += mo; R.produtos += prod; R.livre += livre; R.ambientes.push(A);
  }
  const soma = r2(R.ambientes.reduce((t, a) => t + a.total, 0)), d = q.desc || {}; R.urg = r2(soma * (+q.urg || 0) / 100); R.bruto = r2(soma + R.urg);
  if (d.t === 'fix' && +d.v > 0 && R.bruto) { R.vista = r2(+d.v); R.desconto = r2(Math.max(0, R.bruto - R.vista)); } else { R.desconto = d.t === 'fix' ? 0 : r2(Math.min(R.bruto, d.t === 'rs' ? +d.v || 0 : R.bruto * Math.min(100, +d.v || 0) / 100)); R.vista = r2(R.bruto - R.desconto); }
  R.custoMO = r2(R.mo * moCusto); R.custoPedra = r2(R.custoPedra); R.custo = r2(R.custoPedra + R.custoProd + R.custoMO + R.livre * (cfg.livreCusto ?? 1)); R.lucro = r2(R.vista - R.custo); R.margem = R.vista ? R.lucro / R.vista * 100 : 0;
  const m2c = +cfg.chapaC > 0 ? cfg.chapaC * cfg.chapaL / 1e4 : 5; R.chapas = Object.values(R.pedras).reduce((t, x) => t + Math.max(1, Math.ceil(x.m2 * perda / m2c - 1e-9)), 0);
  return R;
}
// Cartão (PADRAO-HR-SMART 1b): até "sem juros" a loja paga a taxa; acima, o cliente paga a taxa daquela parcela, para a loja receber o preço cheio.
// Modo 'prazo': o valor a prazo é o à vista mais uma porcentagem só, dividido em 8x ou 10x (as opções da loja).
export function cartao(valor, n, c) {
  if (c.modo === 'prazo') { const tot = r2(valor * (1 + (+c.pct || 0) / 100)), taxa = +(c.taxas?.[n]) || 0; return { n, sem: !(+c.pct > 0), taxa, total: tot, cada: r2(tot / n), acrescimo: r2(tot - valor), recebe: r2(tot * (1 - taxa / 100)) }; }
  const taxa = +(c.taxas?.[n]) || 0, sem = n <= (+c.semJuros || 1); let tot = sem ? r2(valor) : valor * (1 + (+c.margem || 0) / 100) / (1 - taxa / 100); const cada = (sem ? Math.floor(tot / n * 100 + 1e-6) : Math.ceil(tot / n * 100 - 1e-6)) / 100; // sem juros nunca passa do preço
  if (!sem) tot = r2(cada * n); return { n, sem, taxa, total: tot, cada, acrescimo: r2(tot - valor), recebe: r2(tot * (1 - taxa / 100)) };
}
export const parcelas = (valor, c) => c.modo === 'prazo' ? (c.ops?.length ? c.ops : [10]).map(n => cartao(valor, +n, c)) : Array.from({ length: Math.max(1, Math.min(12, +c.ate || 1)) }, (_, i) => cartao(valor, i + 1, c));

// tabela congelada: só o que este orçamento usa
export function congela(q, T) {
  const tab = { itens: {}, acab: {}, sv: {} }, velha = q.tab || {}, poe = id => { const x = velha.itens?.[id] || T.itens[id]; if (x) tab.itens[id] = Object.fromEntries(['nome', 'preco', 'custo', 'inst', 'instDele', 'tipo'].filter(k => x[k] != null).map(k => [k, x[k]])); };
  for (const a of q.ambientes) {
    const G = [...a.pecas.map(gasto), { sv: {}, cubas: [], ...gastoAmb(a) }]; poe(a.pedra); (a.cubas || []).forEach(c => poe(c.id)); Object.keys(a.ac || {}).forEach(poe); G.forEach(g => { g.cubas.forEach(c => poe(c.id)); Object.values(g.ac).forEach(x => { tab.acab[x.t] = velha.acab?.[x.t] ?? T.acab[x.t] ?? 0; }); });
    [...Object.keys(a.sv || {}), ...G.flatMap(g => Object.keys(g.sv))].forEach(id => { const s = velha.sv?.[id] || T.sv.find(s => s.id === id); if (s) tab.sv[id] = { n: s.n, un: s.un, pr: s.pr }; });
  }
  return tab;
}

// ---------- corte ----------
// Tudo que sai da chapa, por pedra. É a mesma lista da folha da oficina.
export function cortes(q) {
  const l = {}; for (const a of q.ambientes || []) for (const x of cortesS(a)) (l[a.pedra] = l[a.pedra] || []).push({ ...x, amb: a.tipo });
  return l;
}
// Encaixe simples em prateleiras (faixas horizontais): estimativa para saber quantas chapas pedir, não é plano de máquina.
export function encaixe(pcs, W, H, serra = .5) {
  const ch = [], fora = [], ord = pcs.map(p => { let { w, h } = p; if (w > W && h <= W && w <= H) [w, h] = [h, w]; return { ...p, w, h }; }).sort((a, b) => b.h - a.h || b.w - a.w);
  for (const p of ord) {
    if (p.w > W || p.h > H) { fora.push(p); continue; } let ok = false;
    for (const c of ch) { for (const f of c.f) { if (p.h <= f.h && f.x + p.w <= W) { c.p.push({ ...p, x: f.x, y: f.y }); f.x += p.w + serra; ok = true; break; } } if (ok) break; if (c.y + p.h <= H) { c.p.push({ ...p, x: 0, y: c.y }); c.f.push({ y: c.y, h: p.h, x: p.w + serra }); c.y += p.h + serra; ok = true; break; } }
    if (!ok) ch.push({ p: [{ ...p, x: 0, y: 0 }], f: [{ y: 0, h: p.h, x: p.w + serra }], y: p.h + serra });
  }
  return { chapas: ch.map(c => ({ p: c.p, uso: c.p.reduce((t, p) => t + p.w * p.h, 0) / (W * H) })), fora };
}
