// O mesmo sistema para ramos diferentes. Cada ramo muda serviços, ficha de saúde, preferências, textos e exemplo. Guardado em loja.ramo ('unhas' quando vazio).
import { TEXTOS, MODULOS, $ } from './core.js?v=16';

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
    dica: { obs: 'Formato, cor ou ideia de desenho', gasto: 'Ex.: gel, energia, curso', entrada: 'Ex.: venda de óleo de cutícula', material: 'Estoque de gel, lixa, esmalte e aviso de que está acabando', premio: 'Uma esmaltação em gel', tec: 'Ex.: descolou o anelar, unha fina' },
    tecnica: [{ k: 'unh', t: 'Unhas', ids: [], grupos: ['Alongamento', 'Unha natural'], campos: [{ k: 'formato', t: 'Formato', op: ['Quadrada', 'Oval', 'Amendoada', 'Bailarina', 'Stiletto', 'Redonda'] }, { k: 'tamanho', t: 'Tamanho', op: ['Curto', 'Médio', 'Longo'] }, { k: 'molde', t: 'Molde ou tip, do polegar ao mindinho', ex: 'Ex.: 1, 5, 4, 5, 8' }, { k: 'produto', t: 'Gel ou base que usou', ex: 'Ex.: gel construtor nude' }, { k: 'cor', t: 'Cor e desenho', ex: 'Ex.: vermelho 32, francesinha' }] }],
    gostoDe: t => t.unh ? Object.fromEntries(Object.entries({ formato: t.unh.formato, tamanho: t.unh.tamanho, cores: t.unh.cor }).filter(x => x[1])) : {},
    rotina: { a: ['Esterilizar alicates e espátulas', 'Limpar a mesa e trocar a toalha', 'Testar a cabine', 'Conferir a agenda de hoje'], f: ['Lavar e esterilizar os materiais', 'Tirar o pó e limpar a mesa', 'Repor lixas e algodão', 'Conferir o caixa', 'Ver a agenda de amanhã'] },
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
    dica: { obs: 'Efeito que você gosta ou se é a primeira vez', gasto: 'Ex.: cola, fios, curso', entrada: 'Ex.: venda de escovinha', material: 'Estoque de cola, fios, henna e aviso de que está acabando', premio: 'Um design de sobrancelhas', tec: 'Ex.: olho lacrimejou, trocar o micropore' },
    tecnica: [
      { k: 'cil', t: 'Cílios', ids: ['fio', 'brasil', 'russo', 'manutc', 'lash'], grupos: ['Cílios'], campos: [{ k: 'efeito', t: 'Efeito', op: ['Natural', 'Boneca', 'Gatinho', 'Esquilo', 'Fox'] }, { k: 'z', t: 'Mapping', ini: [8, 9, 10, 10, 9], pre: { Natural: [8, 9, 10, 10, 9], Boneca: [8, 10, 12, 10, 9], Gatinho: [8, 9, 10, 12, 13], Esquilo: [8, 10, 12, 13, 10], Fox: [8, 9, 11, 13, 14] } }, { k: 'curva', t: 'Curvatura', op: ['B', 'C', 'CC', 'D', 'L', 'M'] }, { k: 'fio', t: 'Espessura', op: ['0.03', '0.05', '0.07', '0.10', '0.15'] }, { k: 'cola', t: 'Cola ou produto', ex: 'Ex.: cola da marca que usou, tempo do lifting' }] },
      { k: 'sob', t: 'Sobrancelhas', ids: ['design', 'henna', 'brow'], grupos: ['Sobrancelhas'], campos: [{ k: 'formato', t: 'Formato', op: ['Natural', 'Arqueada', 'Reta', 'Levantada'] }, { k: 'cor', t: 'Cor da henna ou tinta', op: ['Sem cor', 'Castanho claro', 'Castanho médio', 'Castanho escuro', 'Preto'] }, { k: 'tempo', t: 'Tempo de ação', ex: 'Ex.: 12 minutos' }, { k: 'medida', t: 'Medidas e falhas', ex: 'Ex.: falha na ponta esquerda' }] }],
    gostoDe: t => ({ ...(t.cil?.efeito ? { formato: t.cil.efeito } : {}), ...(t.cil?.curva ? { tamanho: t.cil.curva } : {}), ...(t.cil?.z || t.sob?.formato ? { cores: [t.cil?.z && `${t.cil.z.join('-')} mm${t.cil.fio ? `, fio ${t.cil.fio}` : ''}`, t.sob?.formato && `sobrancelha ${t.sob.formato.toLowerCase()}${t.sob.cor && t.sob.cor !== 'Sem cor' ? `, ${t.sob.cor.toLowerCase()}` : ''}`].filter(Boolean).join('; ').slice(0, 80) } : {}) }),
    rotina: { a: ['Esterilizar pinças e tesouras', 'Trocar o lençol da maca e a touca', 'Agitar e testar a cola', 'Separar fios e descartáveis', 'Conferir a agenda de hoje'], f: ['Lavar e esterilizar as pinças', 'Fechar bem a cola e guardar', 'Repor micropore e escovinhas', 'Conferir o caixa', 'Ver a agenda de amanhã'] },
    textos: { retorno: 'Oi, {nome}! Já faz {dias} dias que você fez {servico}. Está na hora de cuidar de novo para o olhar continuar bonito. Quer marcar? {link}', cuidados: 'Oi, {nome}! Obrigada pela visita. Para durar mais: não molhe nas primeiras 24 horas, não esfregue os olhos e evite produto com óleo na região. Se arder, coçar ou incomodar, me chame.' },
    ia: {
      quem: 'especialista em sobrancelhas e cílios', cuidados: 'não molhar nas primeiras 24 horas, não esfregar os olhos, evitar produto com óleo na região', mexer: 'evita esfregar ou puxar os fios',
      retorno: ['Oi, {nome}! Já faz {dias} dias que fizemos {servico}. Está na hora de cuidar de novo para o seu olhar continuar bonito. Escolha seu horário aqui: {link}', 'Oi, {nome}, tudo bem? Passando para lembrar do seu retorno, já são {dias} dias. Meus horários livres estão aqui: {link}', '{nome}, como está o resultado? Com {dias} dias já dá para refazer o acabamento. Se quiser marcar: {link}', 'Oi, {nome}! Lembrei de você: está no tempo certo do retorno. Quer que eu separe um horário ou prefere escolher por aqui? {link}'],
      depois: ['Oi, {nome}! Gostou do resultado? Para durar mais, não molhe hoje, não esfregue os olhos e evite produto com óleo na região. Se algo incomodar, me chame.', '{nome}, foi muito bom te atender! Nada de esfregar os olhos nem puxar os fios, tá? Qualquer coisa, estou aqui.'],
      sumida: 'cuidar do olhar',
    },
  },
};
export let RM = RAMOS.unhas;
export function usaRamo(k) { RM = RAMOS[k] || RAMOS.unhas; Object.assign(TEXTOS, RM.textos); MODULOS.materiais[1] = RM.dica.material; return RM; }
// na demonstração o ramo vem do endereço: ?demo&ramo=olhar
export const ramoDemo = () => { const r = new URLSearchParams(location.search).get('ramo'); return RAMOS[r] ? r : 'unhas'; };
// páginas da cliente: a da Ellen tem prévia própria no WhatsApp; as outras usam a prévia geral
export const paginaDe = bid => bid === 'ellen-nails' || bid === 'demo' ? 'agendar.html' : 'agenda.html';
