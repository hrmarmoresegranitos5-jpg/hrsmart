// node teste/junta.js — dois aparelhos mexendo no mesmo instante: nada dobra, nada some, nada volta para trás
import assert from 'node:assert/strict'; import mesclar from '../../desktop-pedidocerto/mesclar.js';
const M = mesclar.merge3, c = x => JSON.parse(JSON.stringify(x)), B = { pedidos: [{ id: 1, itens: ['a', 'b', 'c'].map(n => ({ pid: n, nome: n, qtd: 1, status: 'novo' })) }], chamados: [{ id: 'k', tipo: 'garcom', ok: false }], produtos: [{ id: 'a', estoque: 10 }], vendas: [], registro: [{ em: 1, t: 'x' }] };
const faz = (fm, fc, b = B) => { const m = c(b), a = c(b); fm(m); fc(a); return M(b, m, a); }, st = (x, s, i = [0, 1, 2]) => i.forEach(n => { x.pedidos[0].itens[n].status = s; }), ss = r => r.pedidos[0].itens.map(i => i.status).join();
assert.equal(ss(faz(m => st(m, 'pronto'), a => st(a, 'preparo'))), 'pronto,pronto,pronto'); assert.equal(ss(faz(m => st(m, 'preparo'), a => st(a, 'pronto'))), 'pronto,pronto,pronto');
assert.equal(ss(faz(m => st(m, 'pronto', [0]), a => st(a, 'pronto', [1]))), 'pronto,pronto,novo');
{ const r = faz(m => { m.pedidos[0].itens.push({ pid: 'd', nome: 'd', qtd: 1, status: 'novo' }); }, a => st(a, 'pronto')); assert.equal(ss(r), 'pronto,pronto,pronto,novo'); }
{ const r = faz(m => { m.pedidos.push(c(B.pedidos[0])); }, a => { a.pedidos.push(c(B.pedidos[0])); st(a, 'preparo'); }, { ...B, pedidos: [] }); assert.equal(r.pedidos.length, 1); assert.equal(ss(r), 'preparo,preparo,preparo'); }
assert.equal(faz(m => { Object.assign(m.chamados[0], { por: 'Ana', indo: 9 }); }, a => { Object.assign(a.chamados[0], { por: 'João', indo: 8 }); }).chamados[0].por, 'João');
assert.equal(faz(m => { m.produtos[0].estoque = 8; }, a => { a.produtos[0].estoque = 7; }).produtos[0].estoque, 5);
assert.equal(faz(m => { m.vendas.push({ id: 'v1', total: 5 }); }, a => { a.vendas.push({ id: 'v1', total: 5, x: 1 }); }).vendas.length, 1);
// ao acaso: 4 aparelhos, 3000 rodadas; a quantidade de itens e o valor nunca mudam
let s = 7; const R = n => (s = s * 16807 % 2147483647) % n, F = ['novo', 'preparo', 'pronto', 'entregue'];
for (let v = 0; v < 3000; v++) { let S = c(B); const base = c(B), ap = [0, 1, 2, 3].map(() => { const m = c(base); for (let q = R(4); q--;) { const i = m.pedidos[0].itens[R(3)]; i.status = F[Math.min(3, F.indexOf(i.status) + 1 + R(2))]; if (R(3) === 0) i.leva = 'g' + R(3); } return m; }); for (const m of ap) S = M(base, m, S); assert.equal(S.pedidos[0].itens.length, 3); S.pedidos[0].itens.forEach((i, n) => assert.equal(F.indexOf(i.status), Math.max(...ap.map(m => F.indexOf(m.pedidos[0].itens[n].status))))); }
console.log('junção de aparelhos conferida');
// programa do notebook: o celular do cliente não dá baixa, não muda preço e não marca nada como pago
{ const { aplicarCliente: AC, filtrar } = mesclar, L = { produtos: [{ id: 'x', nome: 'Chopp', preco: 10, hh: 8, grupos: [{ nome: 'T', opcoes: [{ nome: 'G', preco: 5 }] }] }], mesas: [{ n: 1, status: 'aberta' }], pedidos: [{ id: 1, tipo: 'delivery', pago: false, itens: [] }], pagamentos: [], chamados: [], clientes: {} }, m = filtrar(L);
  m.pagamentos.push({ id: 'p', mesa: 1, valor: 10 }); m.pedidos[0].pago = true; m.mesas[0].status = 'paga'; m.clientes = { 74999990000: { pontos: 400, consentimento_em: 1 } }; m.chamados.push({ id: 'agp', mesa: 1, tipo: 'pagou' }, { id: 'c1', mesa: 1, tipo: 'pix', valor: 10, em: 1 });
  m.pedidos.push({ id: 2, tipo: 'mesa', mesa: 1, itens: [{ pid: 'x', nome: 'Chopp', preco: .01, qtd: 1, adics: [{ grupo: 'T', nome: 'G', preco: 0 }], tirar: [], obs: '', setor: 'bar' }] }); const r = AC(filtrar(L), m, L);
  assert.equal((r.pagamentos || []).length, 0); assert.equal(r.pedidos[0].pago, false); assert.equal(r.mesas[0].status, 'aberta'); assert.equal(r.clientes[74999990000].pontos, 0); assert.deepEqual(r.chamados.map(c => c.tipo), ['pix']); assert.equal(r.pedidos.length, 2); assert.equal(r.pedidos[1].itens[0].preco, 10); assert.equal(r.pedidos[1].itens[0].adics[0].preco, 5); }
console.log('cliente do notebook conferido');
