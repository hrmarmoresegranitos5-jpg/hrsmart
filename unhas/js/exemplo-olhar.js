// Demonstração do ramo sobrancelhas e cílios (?demo&ramo=olhar&loja=Nome&cor=a0655a). Tudo inventado; as fotos são desenhos.
import { DB } from './db.js?v=52';
import { hoje, soma, slotsDe, calcula, deYmd, cartao, paletasDaLogo, reduzFoto } from './core.js?v=52';
import { publica } from './loja.js?v=52';
import { fotoIdeia, IDEIAS } from './ideias.js?v=52';
import { usaRamo, ramoDemo } from './ramos.js?v=52';
import { LOJA_BASE, servico, foto } from './exemplo.js?v=52';

export async function semear() {
  const T = ramoDemo() === 'completo', R = usaRamo(T ? 'completo' : 'olhar'), q = new URLSearchParams(location.search), h = hoje(), S = R.servicos.map((s, i) => servico(s, i, true)), base = new URL('../exemplo-olhar/', import.meta.url).href;
  const M = window.marcaDemo?.(), raiz = new URL('../', import.meta.url).href, logo = M ? await fetch(raiz + M.logo).then(r => r.blob()).then(b => reduzFoto(b, 320, .9, true, true)) : '';
  const fotos = await Promise.all(M ? M.fotos.map(n => foto(`${raiz}${M.pasta}${n}.jpg`)) : [1, 2, 3, 4].map(n => foto(`${base}foto${n}.jpg`))), cor = /^[0-9a-f]{6}$/i.test(q.get('cor') || '') ? '#' + q.get('cor') : R.cor;
  const loja = { ...LOJA_BASE, ramo: R.k, capaOlho: !T, nome: (q.get('loja') || (T ? 'Estúdio Modelo' : 'Estúdio Olhar')).slice(0, 40), sub: R.sub, cor, cores: [cor], logo, instagram: '', whatsapp: '74900000000', endereco: 'Rua do Exemplo, 10', cidade: 'Pilão Arcado', ...(M ? { nome: M.nome, sub: M.sub, frase: M.frase, cidade: M.cidade, endereco: M.endereco, cor: M.cor, amb: M.amb, letra: M.letra, paletas: await paletasDaLogo(logo).then(p => p.map((x, i) => i ? x : { ...x, cor: M.cor, amb: M.amb })) } : {}),
    online: { ...LOJA_BASE.online, ativo: true, pixChave: 'exemplo@demonstracao.com', pixTipo: 'email', pixNome: 'Demonstracao' }, atendente: { antes: 2, retorno: true, lembrete: true, cuidados: true, sumida: true, jeito: '' },
    cartao: { ate: 3, semJuros: 1, margem: 0, taxas: { debito: 1.99, 1: 4.2, 2: 6.1, 3: 7 } }, fidelidade: { meta: 10, premio: R.dica.premio },
    ...(T ? { arte: { preco: 5, min: 5 } } : {}), modulos: { sinal: true, arte: T, ficha: true, fotos: true, retorno: true, atendente: true, fidelidade: true, parcelado: true, fiado: true, materiais: true, tecnica: true, rotina: true, encaixe: true, termo: true, metas: true }, meta: 3000, custos: { design: 3, henna: 6, brow: 22, fio: 18, brasil: 20, russo: 24, manutc: 12, lash: 20, buco: 2, ...(T ? { along: 28, banho: 12, esgel: 9, manut: 15 } : {}) }, rotinaFeita: { d: h, a: R.rotina.a.slice(0, 2), f: [] } };
  const m = { [`estudios/${DB.bid}`]: {}, estudios: { [DB.bid]: loja } }, P = c => m[`estudios/${DB.bid}/${c}`] = m[`estudios/${DB.bid}/${c}`] || {};
  P('publico').loja = publica(loja); if (T) S.unshift({ id: 'combo_1', nome: 'Unhas e sobrancelha', grupo: 'Combos', de: ['esgel', 'design'], areas: ['unhas', 'sob'], ret: { unhas: 15, sob: 21 }, preco: 75, min: 90, retorno: 15, desc: 'Esmaltação em gel, Design de sobrancelhas', online: true, ordem: -1 });
  S.forEach(s => P('servicos')[s.id] = s);
  const nomes = ['Aline Castro', 'Renata Lopes', 'Júlia Barros', 'Carla Mendes', 'Patrícia Lima', 'Fernanda Reis', 'Larissa Pinto', 'Bianca Moura', 'Simone Prado', 'Eduarda Farias'];
  const gosto = [['Natural', 'C', '8 a 11 mm, sobrancelha arqueada'], ['Boneca', 'CC', '9 a 12 mm no centro'], ['Gatinho', 'D', '8 a 13 mm no canto'], ['Natural', '', 'Sobrancelha reta, henna castanho médio']];
  nomes.forEach((nome, i) => P('clientes')['c' + i] = { nome, tel: '749000000' + String(i + 1).padStart(2, '0'), criadoEm: soma(h, -90), formato: gosto[i % 4][0], tamanho: gosto[i % 4][1], cores: gosto[i % 4][2], obs: i === 2 ? 'Prefere o primeiro horário.' : '', fotosOk: i < 3, resgates: 0 });
  const util = (n, p) => { let d = soma(h, n); while (deYmd(d).getDay() === 0) d = soma(d, p); return d; }; let k = 0;
  // o que ela anotou em cada visita e quanto tempo levou de verdade
  const EF = ['Natural', 'Boneca', 'Gatinho'], TC = R.tecnica.find(t => t.k === 'cil'), TS = R.tecnica.find(t => t.k === 'sob'), PRE = TC.campos.find(c => c.k === 'z').pre;
  const feito = (c, data, hora, ids, m) => { const cil = ids.some(i => TC.ids.includes(i)), sob = ids.some(i => TS.ids.includes(i)), e = EF[c % 3], i = new Date(`${data}T${hora}:00`).getTime(); return { comecouEm: new Date(i).toISOString(), terminouEm: new Date(i + (m + (cil ? 12 : -4) + (c % 4) * 3) * 6e4).toISOString(), tecnica: { ...(cil ? { cil: { efeito: e, z: PRE[e], curva: ['C', 'CC', 'D'][c % 3], fio: ids[0] === 'fio' ? '0.15' : ids[0] === 'russo' ? '0.05' : '0.07' } } : {}), ...(sob ? { sob: { formato: ['Natural', 'Arqueada', 'Reta'][c % 3], cor: ids.includes('henna') ? 'Castanho médio' : 'Sem cor', ...(ids.includes('henna') ? { tempo: '12 minutos' } : {}) } } : {}), ...(ids.some(i => ['along', 'fibra', 'manut', 'banho', 'esgel'].includes(i)) ? { unh: { formato: ['Amendoada', 'Quadrada', 'Oval'][c % 3], tamanho: ['Médio', 'Curto', 'Longo'][c % 3], cor: ['Nude', 'Vermelho', 'Francesinha'][c % 3] } } : {}) } }; };
  const marca = (c, data, hora, ids, status, x = {}) => {
    const id = 'demo' + String(++k).padStart(28, '0'), t = calcula(ids, 0, S, loja), cli = P('clientes')['c' + c] || {}, slots = slotsDe(data, hora, t.min), nome = x.nome || cli.nome; if (slots.some(s => P('slots')[s])) return;
    slots.forEach(s => P('slots')[s] = { data, hora: s.slice(11), agId: id }); const sinal = status === 'atendido' ? 0 : Math.round(t.valor * .3 * 100) / 100, em = new Date().toISOString();
    P('agendamentos')[id] = { data, hora, servicos: ids, ...t, clienteNome: nome, clienteTel: x.tel || cli.tel, clienteId: x.nome ? '' : 'c' + c, obs: x.obs || '', status, origem: x.origem || 'painel', slots, sinal, sinalPago: status === 'confirmado' && k % 3 === 0, criadoEm: em, ...(status === 'atendido' ? feito(c, data, hora, ids, t.min) : {}) };
    P('acompanhar')[id] = { nome: nome.split(' ')[0], data, hora, min: t.min, itens: t.itens.map(i => i.nome), arte: 0, valor: t.valor, sinal, sinalPago: false, status, ...(x.pedido ? { pedido: x.pedido, pedidoEm: em } : {}) };
    if (status === 'atendido') { const f = ['pix', 'credito', 'dinheiro', 'pix', 'debito'][k % 5], cc = f === 'credito' ? cartao(t.valor, 2, loja.cartao) : null, v = cc ? cc.total : t.valor; P('caixa')['ag_' + id] = { tipo: 'entrada', data, valor: v, liquido: cc ? cc.liquido : f === 'debito' ? Math.round(v * 98.01) / 100 : v, forma: f, parcelas: cc ? 2 : 1, desc: t.itens.map(i => i.nome).join(' + '), nome, agId: id, em: data + 'T18:00:00' }; }
  };
  const ids = T ? [['fio'], ['esgel'], ['manut'], ['henna'], ['along'], ['design', 'esgel'], ['manutc'], ['mao', 'pe']] : [['fio'], ['design'], ['manutc'], ['henna'], ['brasil'], ['design', 'buco'], ['manutc'], ['lash']];
  for (let w = 13; w >= 1; w--) for (let j = 0; j < 4; j++) { const d = util(-w * 6 - j, -1), quem = (w * 3 + j) % 10; if (d < h && !([3, 8, 9].includes(quem) && w < 5)) marca(quem, d, ['08:00', '14:00', '09:00', '15:00'][j], ids[(w + j * 2) % 8], 'atendido'); }
  marca(3, util(-20, -1), '16:30', ['henna'], 'atendido'); marca(8, util(-23, -1), '16:00', ['brasil'], 'atendido'); marca(9, util(-34, -1), '16:00', ['fio'], 'atendido');
  Object.assign(P('clientes').c9, { chamadaEm: soma(h, -9), chamadaN: 1, chamadaDe: util(-34, -1) });
  const hj = deYmd(h).getDay() === 0 ? soma(h, 1) : h, am = util(1, 1), d2 = util(2, 1);
  marca(0, hj, '08:00', ['manutc'], 'confirmado'); marca(1, hj, '10:00', T ? ['combo_1'] : ['design'], 'confirmado'); marca(4, hj, '14:00', T ? ['manut'] : ['brasil'], 'confirmado'); marca(6, hj, '16:30', ['henna'], 'confirmado');
  marca(2, am, '08:00', ['russo'], 'confirmado'); marca(5, am, '14:00', ['design', 'buco'], 'confirmado'); marca(7, d2, '09:00', ['manutc'], 'confirmado', { origem: 'online', pedido: 'remarcar' }); marca(0, d2, '14:00', ['fio'], 'pendente', { origem: 'online', nome: 'Débora Lima', tel: '74900000020', obs: 'É a primeira vez, queria bem natural.' });
  [['Cola e fios', 148, 6], ['Escovinhas e micropore', 42, 12], ['Energia do espaço', 85, 9], ['Henna e pinças', 74, 33]].forEach(([desc, valor, n], i) => P('caixa')['g' + i] = { tipo: 'saida', data: soma(h, -n), valor, liquido: valor, forma: 'pix', desc, em: soma(h, -n) + 'T09:00:00' });
  [['Cola para extensão', 1, 1, 'frasco'], ['Fios 0.07 curvatura C', 4, 2, 'caixa'], ['Micropore', 6, 3, 'rolo'], ['Henna castanho médio', 1, 1, 'pote'], ['Escovinha descartável', 60, 30, 'un']].forEach(([nome, qtd, min, un], i) => P('materiais')['m' + i] = { nome, qtd, min, un }); Object.assign(P('materiais').m0, { abertoEm: soma(h, -28), dura: 30 });
  P('areceber').r1 = { nome: nomes[3], clienteId: 'c3', valor: 50, venc: soma(h, -2), desc: 'Design com henna', em: h }; P('fichas').c1 = { alergia: 'sim', alergiaQual: 'Esparadrapo comum irrita, usar micropore', lentes: 'sim', aceiteEm: soma(h, -60) };
  ['Volume brasileiro', 'Design com henna', 'Fio a fio, efeito natural', 'Lash lifting'].forEach((l, i) => P('galeria')['f' + i] = { img: fotos[i], legenda: l, ordem: i });
  const [fa, fd] = await Promise.all(['antes', 'depois'].map(n => foto(`${base}${n}.jpg`))); P('fotos').p1 = { clienteId: 'c0', img: fd, quando: 'depois', data: soma(h, -21) }; P('fotos').p0 = { clienteId: 'c0', img: fa, quando: 'antes', data: soma(h, -21) };
  Object.assign(P('clientes').c3, { espera: { sv: 'design', turno: 'q', em: soma(h, -2) } }); Object.assign(P('clientes').c8, { espera: { sv: 'manutc', turno: 'm', em: soma(h, -1) } }); P('fichas').teste_c7 = { produto: 'Cola de extensão', data: soma(h, -2), espera: 2, resultado: '' };
  if (T) { // fotos de unhas do banco gratuito Pexels, as mesmas da aba Ideias; sem internet entra só o endereço
    const u = IDEIAS.slice(0, 3), im = await Promise.all(u.map(i => foto(fotoIdeia(i.id, 900)).then(f => /^data:image/.test(f) ? f : Promise.reject()).catch(() => fotoIdeia(i.id, 900))));
    u.forEach((i, n) => P('galeria')['u' + n] = { img: im[n], legenda: i.nome, ordem: n * 2 - 1, sv: 'esgel', preco: [60, 70, 65][n], desc: 'Esmaltação em gel com o desenho da foto.' }); [2, 1, 3, 0].forEach((k, n) => Object.assign(P('galeria')['f' + k], { ordem: n * 2, sv: ['brasil', 'henna', 'fio', 'lash'][k], preco: [150, 50, 130, 110][k] }));
    [['Gel construtor nude', 1, 2, 'pote'], ['Lixa 100/180', 14, 10, 'un']].forEach(([nome, qtd, min, un], i) => P('materiais')['u' + i] = { nome, qtd, min, un });
    nomes.forEach((_, i) => { const c = P('clientes')['c' + i]; Object.assign(c, { efeito: c.formato, curva: c.tamanho, mapa: c.cores, formato: ['Amendoada', 'Quadrada', 'Oval'][i % 3], tamanho: ['Médio', 'Curto', 'Longo'][i % 3], cores: ['Nude', 'Vermelho', 'Francesinha'][i % 3] }); });
  }
  DB.poe(m);
}
