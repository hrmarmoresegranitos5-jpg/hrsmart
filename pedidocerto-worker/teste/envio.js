// Prova do envio por partes: mudanças ao acaso, e cada aparelho tem de ficar igual ao que receberia se pedisse tudo de novo.
// Também confere que o cliente nunca recebe nada fora da visão dele. Uso: node teste/envio.js [rodadas]
import assert from 'node:assert/strict'; import n from '../../pedidocerto/nuvem.js'; import mesclar from '../../desktop-pedidocerto/mesclar.js';
import { visao, semDono, aplicaCliente, protege, numeroLivre, separaVelhos } from '../regras.js';
import { Diario, Indice, baseDe, parteEquipe, partePublica, parteCliente, ecoCliente, afetados, visaoRapida, comEco } from '../envio.js';
const { dif, aplica, vazio, ch, juntaDif, baseDaVolta } = n, { merge3 } = mesclar, R = Number(process.argv[2]) || 6000; let s = Number(process.argv[3]) || 11; const A = k => (s = s * 16807 % 2147483647) % k, J = x => JSON.parse(JSON.stringify(x));
const gela = o => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(gela); } return o; };
const t0 = Date.now(), prod = [...Array(12)].map((_, i) => ({ id: 'p' + i, nome: 'P' + i, preco: 5 + i, custo: 2, setor: 'bar', grupos: [], removiveis: [], estoque: i % 3 ? null : 40 }));
let S = gela({ loja: { nome: 'B', modulos: { libcel: 1 }, hrChave: 'segredo', respeitarHorario: false, taxa: 3 }, setores: ['bar'], produtos: prod, mesas: [...Array(8)].map((_, i) => ({ n: i + 1, codigo: 'M' + i + 'A', status: i % 2 ? 'aberta' : 'livre', abertaEm: i % 2 ? t0 : 0 })), pedidos: [], vendas: [], pagamentos: [], chamados: [], espera: [], fones: [], rascunhos: {}, clientes: {}, registro: [], garcons: [], cupons: [], caixas: [], mudancas: [], gContas: [{ id: 'c0', v: 9 }], gRegras: { Ana: { v: 1 } } });
let ver = 1; const diario = new Diario(1), ix = new Indice(S), af = [];
function mudar(novo) { const d = dif(S, novo, 1); if (vazio(d)) return; assert.deepEqual(J(aplica(S, J({ m: d.m, f: d.f }))), J(novo)); gela(novo); ver++; diario.anota(ver, d, S); const a = afetados(novo, S, d), v = S; S = novo; ix.muda(d, S); af.push({ ver, a, v }); const un = S.pedidos.concat(S.espera).filter(p => p.cli).map(p => p.cli + '|' + (p.ido || p.id)); assert.equal(new Set(un).size, un.length, 'pedido do cliente em dobro'); if (af.length > 60) af.shift(); }
// dos aparelhos da equipe, o primeiro é do dono; os outros não podem ver conta nem salário
const clis = [...Array(14)].map((_, i) => ({ c: { cli: 'k' + i % 11, mesa: i % 9 === 8 ? '' : 'M' + i % 8 + 'A' }, ver: 1, base: null })), eqs = [...Array(3)].map((_, i) => ({ ver: 1, sem: i > 0, base: J(i ? semDono(S) : S) })), ve = e => e.sem ? semDono(S) : S; clis.forEach(x => { x.base = J(visao(S, x.c)); });
const ordena = v => { const o = J(v); for (const k in o) if (Array.isArray(o[k]) && o[k].length && ch(o[k][0])) o[k].sort((a, b) => ch(a) < ch(b) ? -1 : 1); return o; }, igual = (a, b, m) => assert.deepEqual(ordena(a), ordena(b), m);
const T = d => { const t = diario.desde(d); assert.ok(t); return t; }, pubDe = d => partePublica(S, T(d), ix);
const nid = (m, k) => { let n; do n = 100000 + A(k); while (m.pedidos.some(p => p.id === n)); return n; };   // como novoId: não repete o que o aparelho já vê
const it = (x = {}) => ({ pid: 'p' + A(12), nome: 'x', qtd: 1 + A(2), preco: 1, setor: 'bar', adics: [], tirar: [], obs: '', status: 'novo', ...x });
function equipe(e) {   // mexe em cima da cópia dele, que pode estar atrasada, e manda só o que mudou
  const m = J(e.base), op = A(15), p = m.pedidos.length && m.pedidos[A(m.pedidos.length)], me = m.mesas[A(m.mesas.length)];
  if (op < 4) { if (p) p.itens.forEach(i => { if (i.status !== 'cancelado') i.status = ['preparo', 'pronto', 'entregue'][A(3)]; }); }
  else if (op === 4) m.pedidos.push({ id: nid(m, 80), tipo: 'mesa', mesa: me.n, origem: 'garcom', em: t0 + A(1e9), itens: [it()] });
  else if (op === 5) { me.status = me.status === 'livre' ? 'aberta' : 'livre'; me.abertaEm = me.status === 'livre' ? 0 : t0 + A(1e6); if (me.status === 'livre') m.pedidos.forEach(x => { if (x.mesa === me.n) x.fechado = true; }); m.vendas.push({ id: 'v' + s, em: t0 + A(1e6), tipo: 'mesa', total: A(90), ref: 'M', itens: [], formas: [], ...(A(4) ? {} : { nota: 1 + A(5) }) }); }
  else if (op === 6) { const x = m.espera[0]; if (x && !m.pedidos.some(p => p.id === x.id)) { m.espera.shift(); const { ab, ...q } = x; q.em = t0 + A(1e9); m.pedidos.push(q); m.fones.push({ id: 'f' + s, cli: x.cli, mesa: x.mesa, ab }); } }
  else if (op === 7) m.chamados.forEach(c => { if (A(2)) c.ok = true; }); else if (op === 8) m.pagamentos.push({ id: 'g' + s, mesa: me.n, valor: A(50), forma: 'Pix', em: t0 + A(2) * 5e8 + A(4e7), ...(A(4) ? { quem: ['Ana', 'Bia'][A(2)] } : {}) });
  else if (op === 9) { m.produtos[A(m.produtos.length)].preco = A(30); if (!A(3)) m.produtos.reverse(); } else if (op === 10) m.loja.taxa = A(9); else if (op === 11 && p) m.pedidos = m.pedidos.filter(x => x !== p);
  else if (op === 12) m.pagamentos.forEach(x => { if (A(3)) x.fechado = true; }); else if (op === 13) { const a = A(8) + 1; m.pedidos.forEach(x => { if (x.mesa === me.n && !x.fechado) x.mesa = a; }); } else if (op === 14) { delete m.rascunhos; if (A(2)) m.rascunhos = {}; if (!A(6)) { m.fones = []; m.notaX = A(3); } }
  if (!A(5)) { m.gContas = [...(m.gContas || []), { id: 'c' + s, v: A(99) }]; if (A(2)) m.gRegras = { ...(m.gRegras || {}), Ana: { v: A(99) } }; if (!A(4)) delete m.gRegras; }
  m.registro.unshift({ em: t0 + s, acao: 'a' + op, quem: 'x' }); m.registro = m.registro.slice(0, 200);
  const d = J(dif(e.base, m)), t = T(e.ver), vo = J(dif(aplica(e.base, d), e.base)), antes = new Set(S.pedidos.map(ch)); const usa = A(2) ? baseDe(S, t, ix) : baseDaVolta(d, vo), r = juntaDif(S, d, usa, merge3, numeroLivre);
  for (const c of antes) if (!r.S.pedidos.some(x => ch(x) === c)) assert.ok(d.m.pedidos && d.m.pedidos.d.includes(c), 'sumiu pedido'); const de = e.ver, antesG = S.gContas; for (const x of S.espera) assert.ok(r.S.espera.some(y => y.id === x.id) || r.S.pedidos.some(y => y.id === x.id && y.cli === x.cli), 'sumiu pedido que esperava o garçom'); mudar(protege(S, r.S, e.sem ? 'equipe' : 'dono'));
  if (e.sem) assert.ok(antesG === S.gContas, 'equipe mexeu na conta do dono'); e.base = aplica(aplica(e.base, d), J(parteEquipe(S, comEco(T(de), d), ix, 0, e.sem))); e.ver = ver; igual(e.base, ve(e), 'equipe depois de enviar (op ' + op + ')'); assert.deepEqual(J(e.base.registro), J(S.registro));
}
function cliente(x) {
  const m = J(x.base), op = A(8), me = m.mesas[0];
  if (op < 4) { const del = !me || !A(5); m.pedidos.push(del ? { id: nid(m, 80), tipo: 'delivery', modo: 'retirada', em: t0 + A(1e9), pag: 'Pix', cliente: { nome: 'Ana', tel: '7499999' + (1000 + A(9)) }, itens: [it()] } : { id: nid(m, 80), tipo: 'mesa', mesa: me.n, em: t0 + A(1e9), itens: [it(A(3) ? { quem: ['Ana', 'Bia'][A(2)] } : {})] }); }
  else if (op === 4 && me) m.chamados.push({ id: 'c' + String(s).padStart(4, '0').slice(0, 10), mesa: me.n, tipo: A(2) ? 'garcom' : 'conta', em: 1, ok: false }); else if (op === 5 && me) m.rascunhos[me.n] = { ...(m.rascunhos[me.n] || {}), ['dev' + A(3) + 'x']: { itens: A(3) ? [{ nome: 'P', qtd: 1 }] : [] } };
  else if (op === 6) m.pedidos.forEach(p => { if (p.tipo !== 'fila' && A(2)) p.itens.forEach(i => { i.status = 'cancelado'; }); }); else { m.loja.nome = 'HACK'; m.vendas = [{ id: 'z', total: 9 }]; m.pedidos = m.pedidos.slice(1); if (m.produtos[0]) m.produtos[0].preco = 0; delete m.setores; }
  const d = J(dif(x.base, m)); if (vazio(d)) return; const de = x.ver, r = aplicaCliente(S, d, x.c), antes = S; mudar(r.estado); assert.equal(S.loja.nome, 'B');
  for (const p of (d.m.pedidos || { s: [] }).s) { if (p.tipo === 'fila' || p.itens.some(i => i.status !== 'novo') || antes.pedidos.concat(antes.espera).some(q => q.id === p.id && q.cli === x.c.cli)) continue; const alvo = (r.trocas.find(q => q.de === p.id) || { para: p.id }).para; assert.ok(r.recusas.some(q => q.id === p.id) || S.pedidos.concat(S.espera).some(q => q.id === alvo && q.cli === x.c.cli), 'pedido do cliente sumiu sem aviso'); }
  const t = T(de), eco = d.m.pedidos ? [...d.m.pedidos.s.map(ch), ...d.m.pedidos.d, ...r.trocas.map(y => 'i' + y.para)] : [], q = J(ecoCliente(S, parteCliente(S, t, ix, x.c, pubDe(de), eco), d, x.c)); x.base = aplica(aplica(x.base, d), q); x.ver = ver; igual(x.base, visao(S, x.c), 'cliente depois de enviar (op ' + op + ')');
}
for (let i = 0; i < R; i++) {
  const e = eqs[A(3)]; if (A(3)) equipe(e); else cliente(clis[A(clis.length)]); if (!A(400)) { const r = separaVelhos({ ...S }, t0 + 4e10); if (r) mudar(r.estado); }
  if (S.pedidos.length > 45) mudar({ ...S, pedidos: S.pedidos.slice(-12) });
  if (!A(4)) { const x = eqs[A(3)]; if (x.ver < ver) { const de = x.ver, adi = A(2) ? de : Math.max(1, de - A(5)); x.base = aplica(x.base, J(parteEquipe(S, T(adi), ix, 0, x.sem))); x.ver = ver; igual(x.base, ve(x), 'equipe avisada'); if (x.sem) assert.ok(!('gContas' in x.base) && !('gRegras' in x.base)); } }
  if (!A(4)) for (const x of clis) { if (A(2) || x.ver >= ver) continue; const de = Math.max(1, x.ver - (A(2) ? 0 : A(25))); x.base = aplica(x.base, J(parteCliente(S, T(de), ix, x.c, pubDe(de)))); x.ver = ver; igual(x.base, visao(S, x.c), 'cliente avisado'); }
  // quem não foi marcado como afetado fica certo só com a parte comum
  if (!A(3)) { const x = clis[A(clis.length)], de = Math.max(1, x.ver - A(12)), j = af.filter(y => y.ver > de); if (x.ver < ver && j.length && af[0].ver <= de + 1 && !j.some(y => !y.a || y.a.mesas.has(x.c.mesa) || y.a.clis.has(x.c.cli))) { const p = pubDe(de); if (p) { x.base = aplica(x.base, J(p)); x.ver = ver; igual(x.base, visao(S, x.c), 'só a parte comum'); assert.ok(!JSON.stringify(p).includes('segredo')); } } }
  if (!A(5)) { const x = clis[A(clis.length)]; igual(visaoRapida(S, ix, x.c), visao(S, x.c), 'visão pelo índice'); }
}
console.log(`envio conferido: ${R} mudanças ao acaso, versão ${ver}, tudo igual à visão completa`);
