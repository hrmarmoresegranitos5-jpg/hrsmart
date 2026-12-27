// O mesmo sistema para ramos diferentes. Cada ramo muda serviços, ficha de saúde, preferências, textos e exemplo. Guardado em loja.ramo ('unhas' quando vazio).
import { TEXTOS, MODULOS, $ } from './core.js?v=68';

export const RAMOS = {
  unhas: {
    k: 'unhas', nome: 'Unhas', sub: 'Nail designer', evento: 'Unhas', foto: 'Unhas feitas por', arte: true, cor: '#a978c4', longo: ['along', 'fibra', 'manut', 'manutd'], m1: 'manut', m2: 'manutd',
    servicos: [ // código, nome, grupo, minutos, volta em (dias), descrição, preço de exemplo
      ['along', 'Alongamento em gel', 'Alongamento', 180, 21, 'Molde e gel, com acabamento natural.', 150], ['fibra', 'Alongamento em fibra de vidro', 'Alongamento', 180, 21, 'Fino, leve e resistente.', 170],
      ['manut', 'Manutenção (até 30 dias)', 'Alongamento', 120, 21, 'Preenche o crescimento e refaz o acabamento.', 90], ['manutd', 'Manutenção (depois de 30 dias)', 'Alongamento', 150, 21, 'Leva mais tempo porque a unha cresceu mais.', 110],
      ['banho', 'Banho de gel', 'Unha natural', 90, 21, 'Camada fina de gel que protege a sua unha.', 80], ['esgel', 'Esmaltação em gel', 'Unha natural', 60, 15, 'Cor com brilho que não descasca fácil.', 50],
      ['mao', 'Manicure tradicional', 'Unha natural', 60, 0, 'Cutícula, lixa e esmalte comum.', 30], ['pe', 'Pedicure tradicional', 'Pés', 60, 0, 'Cutícula, lixa e esmalte comum.', 35],
      ['remo', 'Remoção de alongamento', 'Cuidados', 60, 0, 'Retira com cuidado, sem ferir a unha.', 40], ['repo', 'Reposição de uma unha', 'Cuidados', 30, 0, 'Quebrou uma? A gente refaz.', 15]],
    ficha: [['alergia', 'Tem alergia a esmalte, gel, acetona ou outro produto?', 'Alergia'], ['pele', 'Está com micose, ferida ou inflamação nas unhas ou na pele?', 'Micose ou ferida'], ['diabetes', 'Tem diabetes ou problema de cicatrização?', 'Diabetes ou cicatrização'], ['gestante', 'Está grávida ou amamentando?', 'Gestante ou amamentando'], ['remedio', 'Usa remédio que afina o sangue ou faz tratamento de saúde?', 'Remédio ou tratamento']],
    gosto: { formato: ['Formato', ['Quadrada', 'Oval', 'Amendoada', 'Bailarina', 'Stiletto', 'Redonda']], tamanho: ['Tamanho', ['Curto', 'Médio', 'Longo']], cores: ['Cores e estilo', 'Cores'], vazio: 'Anote formato, tamanho e cores para não precisar perguntar de novo.' },
    dica: { obs: 'Formato, cor ou ideia de desenho', gasto: 'Ex.: gel, energia, curso', entrada: 'Ex.: venda de óleo de cutícula', material: 'Estoque de gel, lixa, esmalte e aviso de que está acabando', premio: 'Uma esmaltação em gel', tec: 'Ex.: descolou o anelar, unha fina', teste: 'Ex.: gel construtor' },
    tecnica: [{ k: 'unh', t: 'Unhas', ids: [], grupos: ['Unhas', 'Alongamento', 'Unha natural'], campos: [{ k: 'formato', t: 'Formato', op: ['Quadrada', 'Oval', 'Amendoada', 'Bailarina', 'Stiletto', 'Redonda'] }, { k: 'tamanho', t: 'Tamanho', op: ['Curto', 'Médio', 'Longo'] }, { k: 'molde', t: 'Molde ou tip, do polegar ao mindinho', ex: 'Ex.: 1, 5, 4, 5, 8' }, { k: 'produto', t: 'Gel ou base que usou', ex: 'Ex.: gel construtor nude' }, { k: 'cor', t: 'Cor e desenho', ex: 'Ex.: vermelho 32, francesinha' }] }],
    gostoDe: t => t.unh ? Object.fromEntries(Object.entries({ formato: t.unh.formato, tamanho: t.unh.tamanho, cores: t.unh.cor }).filter(x => x[1])) : {},
    termo: 'Fui informada sobre como o procedimento é feito, quanto tempo dura e como cuidar depois.\nContei à profissional sobre alergias, doenças de pele ou de unha, gravidez, remédios e tratamentos que faço.\nSei que gel, esmalte, cola, acetona e outros produtos podem causar irritação ou alergia, mesmo em quem nunca teve.\nSe eu sentir ardor, coceira, dor ou inchaço, aviso a profissional na hora e procuro um médico se precisar.\nSei que o resultado e a duração mudam de pessoa para pessoa e dependem dos meus cuidados em casa.\nAutorizo a realização do procedimento e o registro destes dados para o meu atendimento.',
    rotina: { a: ['Esterilizar alicates e espátulas', 'Limpar a mesa e trocar a toalha', 'Testar a cabine', 'Conferir a agenda de hoje'], f: ['Lavar e esterilizar os materiais', 'Tirar o pó e limpar a mesa', 'Repor lixas e algodão', 'Conferir o caixa', 'Ver a agenda de amanhã'] },
    antes: ['Venha sem esmalte, se puder.', 'Separe a foto do modelo que você quer.', 'Avise antes se alguma unha estiver machucada.'],
    depois: ['Use luva na limpeza.', 'Passe óleo de cutícula todo dia.', 'Não use a unha como ferramenta.', 'Se descolar ou incomodar, fale comigo.'],
    textos: { retorno: TEXTOS.retorno, cuidados: TEXTOS.cuidados },
    ia: {
      quem: 'nail designer', cuidados: 'luva na limpeza, óleo de cutícula, não usar a unha como ferramenta', mexer: 'evita mexer na unha',
      retorno: ['Oi, {nome}! Já faz {dias} dias que fizemos {servico}. Está na hora da manutenção para suas unhas continuarem firmes e bonitas. Escolha seu horário aqui: {link}', 'Oi, {nome}, tudo bem? Passando para lembrar da manutenção das unhas, já são {dias} dias. Meus horários livres estão aqui: {link}', '{nome}, como estão as unhas? Com {dias} dias já dá para cuidar do crescimento e refazer o acabamento. Se quiser marcar: {link}', 'Oi, {nome}! Lembrei de você: está no tempo certo da manutenção. Quer que eu separe um horário ou prefere escolher por aqui? {link}'],
      depois: ['Oi, {nome}! Gostou do resultado? Para durar mais, use luva na limpeza e passe óleo de cutícula todo dia. Se algo incomodar, me chame.', '{nome}, foi muito bom te atender! Cuide bem delas: luva na limpeza e nada de usar a unha como ferramenta. Qualquer coisa, estou aqui.'],
      sumida: 'cuidar das unhas',
    },
  },
  olhar: {
    k: 'olhar', nome: 'Sobrancelhas e cílios', sub: 'Sobrancelhas e cílios', evento: 'Sobrancelhas e cílios', foto: 'Trabalho de', arte: false, cor: '#a0655a', longo: ['fio', 'brasil', 'russo', 'manutc'], m1: 'manutc', m2: '',
    servicos: [
      ['design', 'Design de sobrancelhas', 'Sobrancelhas', 30, 21, 'Medida do seu rosto e acabamento na pinça.', 35], ['henna', 'Design com henna', 'Sobrancelhas', 60, 21, 'Design e cor que preenche as falhas.', 50], ['brow', 'Brow lamination', 'Sobrancelhas', 60, 45, 'Alinha os fios e deixa a sobrancelha cheia.', 120],
      ['fio', 'Extensão fio a fio', 'Cílios', 120, 21, 'Um fio em cada cílio, efeito natural.', 130], ['brasil', 'Volume brasileiro', 'Cílios', 120, 21, 'Fios em Y, mais cheio e leve.', 150], ['russo', 'Volume russo', 'Cílios', 180, 21, 'Leques finos, olhar bem marcado.', 200],
      ['manutc', 'Manutenção de cílios', 'Cílios', 90, 21, 'Repõe os fios que caíram e refaz o mapping.', 80], ['lash', 'Lash lifting', 'Cílios', 60, 45, 'Curva os seus próprios cílios, sem extensão.', 110],
      ['remoc', 'Remoção de extensão', 'Cuidados', 30, 0, 'Retira com produto próprio, sem puxar.', 30], ['buco', 'Epilação de buço', 'Cuidados', 30, 21, 'Rápida e delicada.', 15]],
    ficha: [['alergia', 'Tem alergia a cola, henna, tinta, látex ou esparadrapo?', 'Alergia'], ['olhos', 'Está com conjuntivite, terçol, irritação ou fez cirurgia nos olhos há pouco tempo?', 'Cuidado com os olhos'], ['lentes', 'Usa lente de contato?', 'Usa lente'], ['pele', 'Usa ácido no rosto ou está com ferida ou inflamação perto dos olhos?', 'Pele sensível'], ['gestante', 'Está grávida ou amamentando?', 'Gestante ou amamentando'], ['remedio', 'Faz tratamento de saúde ou usa remédio que faz cair pelos?', 'Remédio ou tratamento']],
    gosto: { formato: ['Efeito', ['Natural', 'Boneca', 'Gatinho', 'Esquilo', 'Fox']], tamanho: ['Curvatura', ['B', 'C', 'CC', 'D', 'L', 'M']], cores: ['Mapping e design', 'Mapping e design'], vazio: 'Anote efeito, curvatura e mapping para não precisar perguntar de novo.' },
    dica: { obs: 'Efeito que você gosta ou se é a primeira vez', gasto: 'Ex.: cola, fios, curso', entrada: 'Ex.: venda de escovinha', material: 'Estoque de cola, fios, henna e aviso de que está acabando', premio: 'Um design de sobrancelhas', tec: 'Ex.: olho lacrimejou, trocar o micropore', teste: 'Ex.: cola de extensão, henna' },
    tecnica: [
      { k: 'cil', t: 'Cílios', ids: ['fio', 'brasil', 'russo', 'manutc', 'lash'], grupos: ['Cílios'], campos: [{ k: 'efeito', t: 'Efeito', op: ['Natural', 'Boneca', 'Gatinho', 'Esquilo', 'Fox'] }, { k: 'z', t: 'Mapping', ini: [8, 9, 10, 10, 9], pre: { Natural: [8, 9, 10, 10, 9], Boneca: [8, 10, 12, 10, 9], Gatinho: [8, 9, 10, 12, 13], Esquilo: [8, 10, 12, 13, 10], Fox: [8, 9, 11, 13, 14] } }, { k: 'curva', t: 'Curvatura', op: ['B', 'C', 'CC', 'D', 'L', 'M'] }, { k: 'fio', t: 'Espessura', op: ['0.03', '0.05', '0.07', '0.10', '0.15'] }, { k: 'cola', t: 'Cola ou produto', ex: 'Ex.: cola da marca que usou, tempo do lifting' }] },
      { k: 'sob', t: 'Sobrancelhas', ids: ['design', 'henna', 'brow'], grupos: ['Sobrancelhas'], campos: [{ k: 'formato', t: 'Formato', op: ['Natural', 'Arqueada', 'Reta', 'Levantada'] }, { k: 'cor', t: 'Cor da henna ou tinta', op: ['Sem cor', 'Castanho claro', 'Castanho médio', 'Castanho escuro', 'Preto'] }, { k: 'tempo', t: 'Tempo de ação', ex: 'Ex.: 12 minutos' }, { k: 'medida', t: 'Medidas e falhas', ex: 'Ex.: falha na ponta esquerda' }] }],
    gostoDe: t => ({ ...(t.cil?.efeito ? { formato: t.cil.efeito } : {}), ...(t.cil?.curva ? { tamanho: t.cil.curva } : {}), ...(t.cil?.z || t.sob?.formato ? { cores: [t.cil?.z && `${t.cil.z.join('-')} mm${t.cil.fio ? `, fio ${t.cil.fio}` : ''}`, t.sob?.formato && `sobrancelha ${t.sob.formato.toLowerCase()}${t.sob.cor && t.sob.cor !== 'Sem cor' ? `, ${t.sob.cor.toLowerCase()}` : ''}`].filter(Boolean).join('; ').slice(0, 80) } : {}) }),
    termo: 'Fui informada sobre como o procedimento é feito, quanto tempo dura e como cuidar depois.\nContei à profissional sobre alergias, problemas nos olhos ou na pele, uso de lente, gravidez, remédios e tratamentos que faço.\nSei que cola, henna, tinta, ativos e fitas podem causar irritação ou alergia, mesmo em quem nunca teve, e que o teste de alergia ajuda, mas não elimina o risco.\nVou ficar de olhos fechados quando a profissional pedir e aviso na hora se sentir ardor, coceira ou incômodo.\nSe tiver vermelhidão, inchaço, dor ou mudança na visão, procuro atendimento médico e aviso a profissional.\nSei que o resultado e a duração mudam de pessoa para pessoa e dependem dos meus cuidados em casa.\nAutorizo a realização do procedimento e o registro destes dados para o meu atendimento.',
    rotina: { a: ['Esterilizar pinças e tesouras', 'Trocar o lençol da maca e a touca', 'Agitar e testar a cola', 'Separar fios e descartáveis', 'Conferir a agenda de hoje'], f: ['Lavar e esterilizar as pinças', 'Fechar bem a cola e guardar', 'Repor micropore e escovinhas', 'Conferir o caixa', 'Ver a agenda de amanhã'] },
    antes: ['Venha sem maquiagem nos olhos e nas sobrancelhas.', 'Se usa lente de contato, traga o estojo para guardar.', 'Avise antes se os olhos ou a pele estiverem irritados.'],
    depois: ['Não molhe nas primeiras 24 horas.', 'Não esfregue os olhos.', 'Evite produto com óleo na região.', 'Se arder, coçar ou incomodar, fale comigo.'],
    textos: { retorno: 'Oi, {nome}! Já faz {dias} dias que você fez {servico}. Está na hora de cuidar de novo para o olhar continuar bonito. Quer marcar? {link}', cuidados: 'Oi, {nome}! Obrigada pela visita. Para durar mais: não molhe nas primeiras 24 horas, não esfregue os olhos e evite produto com óleo na região. Se arder, coçar ou incomodar, me chame.' },
    ia: {
      quem: 'especialista em sobrancelhas e cílios', cuidados: 'não molhar nas primeiras 24 horas, não esfregar os olhos, evitar produto com óleo na região', mexer: 'evita esfregar ou puxar os fios',
      retorno: ['Oi, {nome}! Já faz {dias} dias que fizemos {servico}. Está na hora de cuidar de novo para o seu olhar continuar bonito. Escolha seu horário aqui: {link}', 'Oi, {nome}, tudo bem? Passando para lembrar do seu retorno, já são {dias} dias. Meus horários livres estão aqui: {link}', '{nome}, como está o resultado? Com {dias} dias já dá para refazer o acabamento. Se quiser marcar: {link}', 'Oi, {nome}! Lembrei de você: está no tempo certo do retorno. Quer que eu separe um horário ou prefere escolher por aqui? {link}'],
      depois: ['Oi, {nome}! Gostou do resultado? Para durar mais, não molhe hoje, não esfregue os olhos e evite produto com óleo na região. Se algo incomodar, me chame.', '{nome}, foi muito bom te atender! Nada de esfregar os olhos nem puxar os fios, tá? Qualquer coisa, estou aqui.'],
      sumida: 'cuidar do olhar',
    },
  },
};
// Ramo completo: unhas, sobrancelhas e cílios no mesmo estúdio. É a soma dos dois blocos de cima; o que muda conforme o serviço marcado
// (ficha de saúde, cuidados, retorno, textos) sai do bloco daquele serviço, por `lados`.
const U = RAMOS.unhas, O = RAMOS.olhar, troca = (s, g) => s.map((x, i) => i === 2 ? g : x);
RAMOS.completo = {
  k: 'completo', nome: 'Unhas, sobrancelhas e cílios', sub: 'Unhas, sobrancelhas e cílios', evento: 'Horário no estúdio', foto: 'Trabalho de', arte: true, cor: '#9a4f6e', longo: [...U.longo, ...O.longo], m1: 'manut', m2: 'manutd', linhas: [U, O],
  areas: { 'Alongamento': 'unhas', 'Unha natural': 'unhas', 'Pés': 'unhas', 'Unhas': 'unhas', 'Cuidados das unhas': 'unhas', 'Sobrancelhas': 'sob', 'Cílios': 'cil', 'Cuidados do olhar': 'olhar' },
  servicos: [...U.servicos.map(s => s[2] === 'Cuidados' ? troca(s, 'Cuidados das unhas') : s), ...O.servicos.map(s => s[2] === 'Cuidados' ? troca(s, 'Cuidados do olhar') : s)],
  // o 4º item diz de que lado é a pergunta: a cliente só responde o que tem a ver com o que marcou
  ficha: [['alergia', 'Tem alergia a esmalte, gel, cola, henna, tinta, látex ou outro produto?', 'Alergia'], ['pele', 'Está com ferida, micose ou inflamação nas unhas, na pele ou perto dos olhos?', 'Ferida, micose ou inflamação'], ['olhos', O.ficha.find(x => x[0] === 'olhos')[1], 'Cuidado com os olhos', 'olhar'], ['lentes', 'Usa lente de contato?', 'Usa lente', 'olhar'], ['diabetes', 'Tem diabetes ou problema de cicatrização?', 'Diabetes ou cicatrização', 'unhas'], ['gestante', 'Está grávida ou amamentando?', 'Gestante ou amamentando'], ['remedio', 'Faz tratamento de saúde, usa ácido no rosto ou remédio que afina o sangue ou faz cair pelos?', 'Remédio ou tratamento']],
  gosto: { formato: ['Formato da unha', U.gosto.formato[1]], tamanho: ['Tamanho da unha', U.gosto.tamanho[1]], cores: ['Cores e estilo das unhas', 'Cores'], mais: [['efeito', 'Efeito dos cílios', O.gosto.formato[1]], ['curva', 'Curvatura', O.gosto.tamanho[1]], ['mapa', 'Mapping e design']], vazio: 'Anote formato, cores, efeito e mapping para não precisar perguntar de novo.' },
  dica: { obs: 'Formato, cor, efeito ou se é a primeira vez', gasto: 'Ex.: gel, cola, henna, energia', entrada: 'Ex.: venda de óleo ou escovinha', material: 'Estoque de gel, esmalte, cola, fios, henna e aviso de que está acabando', premio: 'Um design de sobrancelhas', tec: 'Ex.: descolou o anelar, olho lacrimejou', teste: 'Ex.: cola de extensão, henna, gel' },
  tecnica: [...U.tecnica, ...O.tecnica],
  gostoDe: t => { const o = O.gostoDe(t); return { ...U.gostoDe(t), ...(o.formato ? { efeito: o.formato } : {}), ...(o.tamanho ? { curva: o.tamanho } : {}), ...(o.cores ? { mapa: o.cores } : {}) }; },
  termo: 'Fui informada sobre como o procedimento é feito, quanto tempo dura e como cuidar depois.\nContei à profissional sobre alergias, problemas nas unhas, na pele ou nos olhos, uso de lente, diabetes, gravidez, remédios e tratamentos que faço.\nSei que gel, esmalte, cola, henna, tinta, acetona, ativos e fitas podem causar irritação ou alergia, mesmo em quem nunca teve, e que o teste de alergia ajuda, mas não elimina o risco.\nNos cílios e sobrancelhas, fico de olhos fechados quando a profissional pedir e aviso na hora se sentir ardor, coceira ou incômodo.\nSe tiver vermelhidão, inchaço, dor ou mudança na visão, procuro atendimento médico e aviso a profissional.\nSei que o resultado e a duração mudam de pessoa para pessoa e dependem dos meus cuidados em casa.\nAutorizo a realização do procedimento e o registro destes dados para o meu atendimento.',
  rotina: { a: ['Esterilizar alicates, pinças e tesouras', 'Limpar a mesa e trocar a toalha', 'Trocar o lençol da maca e a touca', 'Testar a cabine e a cola', 'Conferir a agenda de hoje'], f: ['Lavar e esterilizar os materiais', 'Fechar bem a cola e guardar', 'Limpar a mesa e a maca', 'Repor lixas, micropore e escovinhas', 'Conferir o caixa', 'Ver a agenda de amanhã'] },
  antes: [...U.antes, ...O.antes], depois: [...U.depois.slice(0, 3), 'Nos cílios e sobrancelhas, não molhe nas primeiras 24 horas e não esfregue.', 'Evite produto com óleo perto dos olhos.', 'Se descolar, arder, coçar ou incomodar, fale comigo.'],
  textos: { retorno: 'Oi, {nome}! Já faz {dias} dias que você fez {servico}. Está na hora de cuidar de novo. Quer marcar? {link}', cuidados: 'Oi, {nome}! Obrigada pela visita. Nas unhas, use luva na limpeza e óleo de cutícula todo dia. Nos cílios e sobrancelhas, não molhe nas primeiras 24 horas, não esfregue e evite produto com óleo. Se arder, coçar ou incomodar, me chame.' },
  ia: {
    quem: 'profissional de unhas, sobrancelhas e cílios', cuidados: 'nas unhas, luva na limpeza e óleo de cutícula; nos cílios e sobrancelhas, não molhar nas primeiras 24 horas nem esfregar', mexer: 'evita mexer no local', sumida: 'se cuidar',
    retorno: O.ia.retorno.map(t => t.replace('para o seu olhar continuar bonito', 'para o resultado continuar bonito')),
    depois: ['Oi, {nome}! Gostou do resultado? Nas unhas, use luva na limpeza. Nos cílios e sobrancelhas, não molhe hoje e não esfregue. Se algo incomodar, me chame.', '{nome}, foi muito bom te atender! Cuide bem das unhas e nada de esfregar os olhos, tá? Qualquer coisa, estou aqui.'],
  },
};
// área do serviço: unhas, sob, cil ou olhar (cuidados do rosto). Grupo criado pela dona fica sem área e recebe a versão geral
const AREA_ID = Object.fromEntries(RAMOS.completo.servicos.map(s => [s[0], RAMOS.completo.areas[s[2]]]));
export const areaDe = s => !RM.areas || !s ? '' : RM.areas[s.grupo] || AREA_ID[s.sv || s.id] || '';
// combo guarda as áreas dos serviços dele
export const areasDe = s => s?.areas?.length ? s.areas : [areaDe(s)];
// lados (unhas, olhar) do que foi marcado; vazio = não dá para saber, vale a versão geral
export const ladosDe = svs => { if (!RM.areas) return []; const l = [...new Set((svs || []).flatMap(areasDe).map(a => a && (a === 'geral' ? '' : a === 'unhas' ? a : 'olhar')))]; return l.length && l.every(Boolean) ? l : []; };
export const doLado = (campo, lados) => lados?.length === 1 ? RAMOS[lados[0]][campo] : RM[campo];
export const linhaDe = id => (RM.linhas || [RM]).find(l => l.longo.includes(id));
export let RM = RAMOS.unhas;
export function usaRamo(k) { RM = RAMOS[k] || RAMOS.unhas; Object.assign(TEXTOS, RM.textos); MODULOS.materiais[1] = RM.dica.material; return RM; }
// na demonstração o ramo vem do endereço: ?demo&ramo=olhar
export const ramoDemo = () => { const r = new URLSearchParams(location.search).get('ramo'); return RAMOS[r] ? r : 'unhas'; };
// a Ellen só faz postiça realista: a lista dela (e a da demonstração, que leva a marca dela) começa só com esse serviço. Os outros estúdios recebem a lista completa do ramo.
export const POSTICA = [['postica', 'Postiça realista', 'Unhas', 120, 15, 'Unhas postiças com acabamento bem natural.', 80]];
// demonstração com o nome de outro estúdio (?demo&loja=): lista completa do ramo, ou a que está em marcas-demo.js
const lojaDemo = () => new URLSearchParams(location.search).get('loja');
export const servicosDe = bid => bid === 'ellen-nails' || (bid === 'demo' && RM.k === 'unhas' && !lojaDemo()) ? POSTICA : (bid === 'demo' && window.marcaDemo?.()?.servicos) || RM.servicos;
// páginas da cliente: a da Ellen tem prévia própria no WhatsApp; as outras usam a prévia geral
// endereço curto da bio (dominio-worker): leva para a página da cliente
export const CURTO = { 'ellen-nails': 'https://hrsmart.app.br/ellen-nails' };
export const paginaDe = bid => bid === 'ellen-nails' || bid === 'demo' ? 'agendar.html' : 'agenda.html';
