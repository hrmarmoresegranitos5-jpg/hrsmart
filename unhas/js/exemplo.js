// Dados de demonstração: clientes, valores e movimentos inventados. Só entram com ?demo e ficam neste aparelho.
import { DB } from './db.js?v=73';
import { hoje, soma, HORARIO_PADRAO, slotsDe, calcula, deYmd, cartao } from './core.js?v=73';
import { RM, usaRamo, ramoDemo, servicosDe } from './ramos.js?v=73';
import { publica } from './loja.js?v=73';
import { fotoIdeia, IDEIAS } from './ideias.js?v=72';

export const servico = ([id, nome, grupo, min, retorno, desc, preco], i, comPreco) => ({ id, nome, grupo, min, retorno, desc, preco: comPreco ? preco : 0, online: comPreco, ordem: i });
export const LOJA_BASE = {
  nome: 'Ellen Nails', sub: 'Nail designer', cidade: '', endereco: '', enderecoDepois: true, whatsapp: '', instagram: '', logo: '', cor: '#a978c4', horarios: HORARIO_PADRAO,
  online: { ativo: false, antecedenciaH: 3, diasMax: 60, sinal: 'pct', sinalValor: 30, horasSinal: 3, pixChave: '', pixTipo: 'celular', pixNome: '', recado: '' },
  politica: 'Para remarcar ou cancelar, avise com pelo menos 24 horas. Avisando a tempo, o sinal vale para a nova data. Tolerância de atraso de 15 minutos.',
  arte: { preco: 0, min: 5 }, cartao: { ate: 3, semJuros: 1, margem: 0, taxas: {} }, fidelidade: { meta: 10, premio: 'Uma nail art de presente' }, textos: {},
  modulos: { sinal: false, ficha: true, fotos: true, tecnica: true, encaixe: true, retorno: true, atendente: true },
  atendente: { antes: 2, retorno: true, lembrete: true, cuidados: false, sumida: false, jeito: '' },
};
export const FOTOS_ELLEN = [['trab3.jpg', 'Francesinha clássica'], ['trab1.jpg', 'Vermelho com nail art marmorizada'], ['trab4.jpg', 'Filete dourado e pedraria'], ['trab2.jpg', 'Nude com brilho'], ['trab5.jpg', 'Natural com brilho na cutícula']];
export const foto = u => fetch(u).then(r => r.blob()).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }));

export async function semear() {
  if (ramoDemo() !== 'unhas') return (await import('./exemplo-olhar.js?v=76')).semear(); // serve para olhar e completo
  const h = hoje(), S = servicosDe('demo').map((s, i) => servico(s, i, true)), base = new URL('../exemplo/', import.meta.url).href;
  // ?demo&loja=Nome: a loja que vai ver a demonstração, sem a marca nem os trabalhos da Ellen (as fotos são as ideias livres da internet)
  const q0 = new URLSearchParams(location.search), outra = (q0.get('loja') || '').slice(0, 40), corQ = /^[0-9a-f]{6}$/i.test(q0.get('cor') || '') ? '#' + q0.get('cor') : '#9a4f6e';
  const web = outra ? IDEIAS.slice(0, 5) : [], [logo, ...fotos] = outra ? ['', ...await Promise.all(web.map(i => foto(fotoIdeia(i.id, 900)).then(f => /^data:image/.test(f) ? f : Promise.reject()).catch(() => fotoIdeia(i.id, 900))))] : await Promise.all(['logo.png', 'trab1.jpg', 'trab2.jpg', 'trab3.jpg', 'trab4.jpg', 'trab5.jpg'].map(n => foto(base + n)));
  const loja = { ...LOJA_BASE, logo, instagram: 'ellen_nail_designers', whatsapp: '74900000000', endereco: 'Rua do Exemplo, 10', cidade: 'Pilão Arcado', arte: { preco: 5, min: 5 },
    online: { ...LOJA_BASE.online, ativo: true, pixChave: 'exemplo@demonstracao.com', pixTipo: 'email', pixNome: 'Demonstracao' },
    atendente: { antes: 2, retorno: true, lembrete: true, cuidados: true, sumida: true, jeito: '' }, cartao: { ate: 3, semJuros: 1, margem: 0, taxas: { debito: 1.99, 1: 4.2, 2: 6.1, 3: 7 } },
    modulos: { sinal: false, arte: true, ficha: true, fotos: true, retorno: true, atendente: true, fidelidade: true, parcelado: true, fiado: true, materiais: true, tecnica: true, rotina: true, encaixe: true, termo: true, metas: true }, ...(outra ? {} : { precos: false }), meta: 3000, custos: outra ? { along: 32, fibra: 38, manut: 16, banho: 12, esgel: 7, mao: 4, pe: 5, spa: 14, maope: 8 } : { postica: 18 }, ...(outra ? { nome: outra, instagram: '', cor: corQ, cores: [corQ] } : {}), ...window.HRCara?.loja };
  const nomes = ['Marina Alves', 'Jéssica Rocha', 'Tainá Souza', 'Bruna Carvalho', 'Luana Ribeiro', 'Priscila Dias', 'Rafaela Nunes', 'Camila Torres', 'Sandra Melo', 'Vitória Gomes'];
  const m = { [`estudios/${DB.bid}`]: {}, estudios: { [DB.bid]: loja } }, P = c => m[`estudios/${DB.bid}/${c}`] = m[`estudios/${DB.bid}/${c}`] || {};
  P('publico').loja = publica(loja); S.forEach(s => P('servicos')[s.id] = s);
  const gosto = [['Amendoada', 'Médio', 'Nude e francesinha'], ['Quadrada', 'Curto', 'Vermelho'], ['Bailarina', 'Longo', 'Brilho e pedraria'], ['Oval', 'Curto', 'Clarinhos']];
  nomes.forEach((nome, i) => P('clientes')['c' + i] = { nome, tel: '749000000' + String(i + 1).padStart(2, '0'), criadoEm: soma(h, -90), formato: gosto[i % 4][0], tamanho: gosto[i % 4][1], cores: gosto[i % 4][2], obs: i === 2 ? 'Gosta de atendimento cedo.' : '', fotosOk: i < 3, resgates: 0 });
  const util = (n, passo) => { let d = soma(h, n); while (deYmd(d).getDay() === 0) d = soma(d, passo); return d; };
  let k = 0;
  // cada cliente do exemplo com o serviço dela, quando a lista não é só a postiça da Ellen
  const tem = i => S.some(s => s.id === i), pe = tem('spa') ? 'spa' : 'pe', mp = tem('maope') ? ['maope'] : ['mao', 'pe'], SVC = [['manut'], ['esgel'], ['banho'], ['manut'], mp, ['along'], ['esgel'], ['banho'], [pe], ['manut']];
  const nomeSv = c => outra ? SVC[c].map(i => S.find(s => s.id === i).nome).join(' + ') : 'Postiça realista';
  const marca = (c, data, hora, ids, arte, status, x = {}) => {
    if (outra) ids = x.ids || SVC[c];
    const id = 'demo' + String(++k).padStart(28, '0'), q = calcula(ids, arte, S, loja), cli = P('clientes')['c' + c] || {}, slots = slotsDe(data, hora, q.min), nome = x.nome || cli.nome;
    if (slots.some(s => P('slots')[s])) return;
    slots.forEach(s => P('slots')[s] = { data, hora: s.slice(11), agId: id });
    const sinal = 0;
    P('agendamentos')[id] = { data, hora, servicos: ids, ...q, clienteNome: nome, clienteTel: x.tel || cli.tel, clienteId: x.nome ? '' : 'c' + c, obs: x.obs || '', status, origem: x.origem || 'painel', slots, sinal, sinalPago: false, criadoEm: new Date().toISOString() };
    P('acompanhar')[id] = { nome: nome.split(' ')[0], data, hora, min: q.min, itens: q.itens.map(i => i.nome), arte, valor: q.valor, sinal, sinalPago: false, status, ...(x.pedido ? { pedido: x.pedido, pedidoEm: new Date().toISOString() } : {}) };
    if (status === 'atendido') { const formas = ['pix', 'credito', 'dinheiro', 'pix', 'debito'], f = formas[k % 5], cc = f === 'credito' ? cartao(q.valor, 2, loja.cartao) : null, v = cc ? cc.total : q.valor;
      P('caixa')['ag_' + id] = { tipo: 'entrada', data, valor: v, liquido: cc ? cc.liquido : f === 'debito' ? Math.round(v * 98.01) / 100 : v, forma: f, parcelas: cc ? 2 : 1, desc: q.itens.map(i => i.nome).join(' + '), nome, agId: id, em: data + 'T18:00:00' }; }
    return id;
  };
  for (let w = 13; w >= 1; w--) for (let j = 0; j < 4; j++) { const d = util(-w * 6 - j, -1), quem = (w * 3 + j) % 10; if (d < h && !([3, 8, 9].includes(quem) && w < 5)) marca(quem, d, ['08:00', '14:00', '08:30', '15:00'][j], ['postica'], j === 1 ? 2 : 0, 'atendido'); }
  marca(3, util(-20, -1), '16:30', ['postica'], 0, 'atendido'); marca(8, util(-23, -1), '16:00', ['postica'], 0, 'atendido'); marca(9, util(-34, -1), '16:00', ['postica'], 0, 'atendido');
  P('clientes').c9.chamadaEm = soma(h, -9); P('clientes').c9.chamadaN = 1; P('clientes').c9.chamadaDe = util(-34, -1);
  const hj = deYmd(h).getDay() === 0 ? soma(h, 1) : h;
  marca(0, hj, '08:00', ['postica'], 0, 'confirmado'); marca(4, hj, '14:00', ['postica'], 0, 'confirmado'); if (outra) { marca(1, hj, '10:00', 0, 0, 'confirmado'); marca(6, hj, '16:30', 0, 0, 'confirmado'); }
  const am = util(1, 1), d2 = util(2, 1); marca(2, am, '08:00', ['postica'], 2, 'confirmado'); marca(5, am, '14:00', ['postica'], 0, 'confirmado'); marca(7, d2, '09:00', ['postica'], 0, 'confirmado', { origem: 'online', pedido: 'remarcar' });
  marca(0, d2, '14:00', ['postica'], 3, 'pendente', { ids: ['along'], origem: 'online', nome: 'Débora Lima', tel: '74900000020', obs: 'Queria francesinha com brilho em duas unhas.' });
  [[outra ? 'Moldes e gel' : 'Tips e gel', 148, 6], ['Lixas e brocas', 62, 12], ['Energia do espaço', 85, 9], ['Esmaltes novos', 74, 33], ['Gel e cola', 132, 40]].forEach(([desc, valor, n], i) => P('caixa')['g' + i] = { tipo: 'saida', data: soma(h, -n), valor, liquido: valor, forma: 'pix', desc, cat: 'Material', em: soma(h, -n) + 'T09:00:00' });
  [['Gel construtor nude', 1, 2, 'pote'], [outra ? 'Caixa de moldes' : 'Caixa de tips realistas', 6, 2, 'caixa'], ['Lixa 100/180', 14, 10, 'un'], ['Óleo de cutícula', 1, 1, 'frasco'], ['Luva descartável', 40, 20, 'par']].forEach(([nome, qtd, min, un], i) => P('materiais')['m' + i] = { nome, qtd, min, un });
  P('areceber').r1 = { nome: 'Bruna Carvalho', clienteId: 'c3', valor: 50, venc: soma(h, -2), desc: nomeSv(3), em: h };
  [0, 1, 2].forEach(i => P('areceber')['r2' + (i ? '_' + (i + 1) : '')] = { nome: 'Luana Ribeiro', clienteId: 'c4', valor: 40, cheio: 40, venc: soma(h, -20 + i * 30), desc: nomeSv(4), em: soma(h, -50), carne: 'r2', n: i + 1, de: 3, ...(i ? {} : { pagoEm: soma(h, -20) }) });
  P('clientes').c8.selosAntes = 2;
  P('fichas').c1 = { alergia: 'sim', alergiaQual: 'Acetona forte resseca muito', obs: '', aceiteEm: soma(h, -60) };
  const leg = ['Vermelho com nail art marmorizada', 'Nude com brilho', 'Francesinha clássica', 'Filete dourado e pedraria', 'Natural com brilho na cutícula'];
  [2, 0, 3, 1, 4].forEach((n, i) => P('galeria')['f' + i] = { img: fotos[n], legenda: outra ? web[n].nome : leg[n], ordem: i, ...(outra ? (v => ({ sv: v, preco: S.find(s => s.id === v).preco }))(['esgel', 'along', 'along', 'along', 'along'][i]) : {}), desc: outra ? '' : 'Postiça realista feita sob medida para a sua mão.' });
  P('fotos').p1 = { clienteId: 'c0', img: fotos[2], quando: 'depois', data: soma(h, -21) };
  DB.poe(m);
}
