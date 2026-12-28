// Mensagem colada, desconto de queda e pausa: node testes/provedor-conta.mjs
import '../provedor/conta.js'; const C = globalThis.CONTA; let er = 0; const ok = (c, t) => { console.log(c ? 'ok ' : 'ERRO', t); if (!c) er++; }, ig = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const H = 36e5, D = (m, d, h = 0) => +new Date(2027, m - 1, d, h);
ok(C.credito(89.9, 720) === 1.5 && C.credito(89.9, 43200) === 89.9 && C.credito(89.9, 90000) === 89.9 && C.credito(100, 540) === 1.25, 'queda: mensalidade ÷ 43.200 × minutos, nunca mais que a mensalidade');
ok(C.livre(0, 10 * H, [[2 * H, 4 * H]]) === 480 && C.livre(0, 10 * H, [[-H, 11 * H]]) === 0 && C.livre(0, 10 * H, [[H, 3 * H], [2 * H, 5 * H]]) === 360, 'a mesma hora não é descontada duas vezes');
ok(C.usados(D(3, 10), []) === 30 && C.usados(D(3, 10), [{ de: D(1, 1), ate: D(5, 1) }]) === 0, 'mês todo pausado: nada; sem pausa: 30 dias');
{ const p = [{ de: D(1, 20), ate: D(3, 1) }]; const u = [D(2, 10), D(3, 10), D(4, 10)].map(v => C.usados(v, p)); ok(ig(u, [9, 9, 30]), `pausa de 20/1 a 1/3: usa ${u}`); ok(C.proporcional(90, D(2, 10), p).v === 27, 'valor pelos dias usados'); }
ok(C.usados(D(3, 10), [{ de: D(2, 10), ate: D(2, 20) }, { de: D(2, 15), ate: D(2, 25) }]) === 15, 'pausas que se cruzam contam uma vez');
const pp = o => C.podePausar({ hoje: D(1, 10), de: D(1, 10), ate: D(3, 10), ...o }); ok(!pp({}) && pp({ ate: D(2, 8) }) && !pp({ ate: D(2, 9) }) && pp({ ate: D(5, 11) }) && !pp({ ate: D(5, 10) }) && pp({ de: D(1, 9) }) && pp({ atrasada: 1 }) && pp({ ultima: D(1, 11) - 365 * 24 * H }) && !pp({ ultima: D(1, 11) - 365 * 24 * H, dono: 1 }) && !pp({ ultima: D(1, 10) - 365 * 24 * H }) && pp({ ate: NaN }), 'pausa: 30 a 120 dias, em dia, uma por ano');
const K = { bairros: ['Centro', 'Farofa', 'Alta da Codorna'], planos: [{ id: 'p1', mega: 100 }, { id: 'p3', mega: 300 }, { id: 'v', mega: 300, velho: 1 }] }, m = t => C.mensagem(t, K);
const cs = [
  ['ficha', 'Nome: maria da silva reis\nWhatsApp: (74) 99912-3456\nRua: Rua das Flores, 120\nBairro: centro\nPlano: 300 mega\nVencimento: dia 10', { tel: '74 99912-3456', plano: 'p3', dv: 10, bairro: 'Centro', rua: 'Rua das Flores, 120', nome: 'Maria da Silva Reis' }],
  ['conversa', 'Bom dia, quero instalar internet\nMeu nome é João Alves\nmoro na rua do campo 48, farofa\n74 98888-1234\nquero o de 100 megas, vencimento dia 5', { tel: '74 98888-1234', plano: 'p1', dv: 5, bairro: 'Farofa', rua: 'Rua do campo 48', nome: 'João Alves' }],
  ['linhas soltas', 'ANA PAULA DIAS\nTravessa do Sol, 9 - Alta da Codorna\n+55 74 9 9911 2233', { tel: '74 99911-2233', bairro: 'Alta da Codorna', rua: 'Travessa do Sol, 9', nome: 'Ana Paula Dias' }],
  ['copiada do WhatsApp', '[10:32, 28/12/2026] Cliente: José Lima\n[10:32, 28/12/2026] Cliente: Rua Nova, 7, Centro', { bairro: 'Centro', rua: 'Rua Nova, 7', nome: 'José Lima' }]];
const norm = o => Object.fromEntries(Object.entries(o).sort()); for (const [n, t, e] of cs) { const r = m(t); ok(ig(norm(r), norm(e)), `mensagem, ${n}${ig(norm(r), norm(e)) ? '' : ': ' + JSON.stringify(r)}`); }
{ const r = m('Ana Lima\nCPF 123.456.789-09\nRua Nova, 7\nplano 700 mega\nBairro: Vila Nova'); ok(r.cpf === 1 && !r.tel && !JSON.stringify(r).includes('456') && r.semPlano === 700 && r.semBairro === 'Vila Nova', 'CPF não vira telefone nem é guardado; plano e bairro que não existem são avisados'); }
ok(ig(m(''), {}) && ig(m('oi bom dia'), {}) && !m('quero instalar internet em casa').nome, 'conversa sem dados não inventa'); ok(C.fone('5574988881234') === '74 98888-1234' && C.fone('7438881234') === '74 3888-1234' && C.fone('123') === '', 'telefone');
ok(C.preenche('Oi, {nome}!\nValor: {valor}\nFim {x}', { nome: 'Ana', valor: '' }) === 'Oi, Ana!\nFim {x}', 'mensagem pronta: linha sem dado some');
console.log(er ? 'COM ERRO' : 'TUDO CERTO'); process.exit(er ? 1 : 0);
