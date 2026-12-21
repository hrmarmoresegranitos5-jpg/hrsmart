// Apresentação da demonstração (Padrão HR 49 e 56): cards de 1 linha, passos guiados e voz. Motor em ../kit/apresentacao.
export function ligarApresentacao({ ir, redesenha, nome }) {
  const T = window.HRTour; if (!T) return null;
  const v = (tela, p) => ({ ...p, antes: () => ir(tela) });
  const TELAS = {
    inicio: { t: 'Painel do dia', l: ['Vendas de hoje, do mês e o que tem no estoque.', '<b>Precisa de atenção</b> junta quem avisar, o que despachar e o que está pronto.'], passos: [
      { alvo: '#main .kpis', t: 'A loja num olhar', x: 'Quanto vendeu hoje e no mês, e quanto dinheiro está parado no estoque.' },
      { alvo: '#main .card', t: 'O que resolver agora', x: 'Cliente esperando aparelho que já chegou, envio para despachar, conserto pronto. Tudo com um botão.' }] },
    estoque: { t: 'Estoque por IMEI', l: ['Cada aparelho tem IMEI, cor, memória e saúde da bateria.', 'Busque pelo modelo ou bipe o IMEI.', 'Imprima a etiqueta do aparelho.'], passos: [
      { alvo: '#apB', t: 'Ache qualquer aparelho', x: 'Digite o modelo, a cor ou bipe o código do IMEI.' },
      { alvo: '#apNovo', t: 'Cadastrar aparelho', x: 'Novo ou seminovo, com o custo, o preço e o estado. O lucro aparece na hora.' },
      { alvo: '#apEtq', t: 'Etiquetas', x: 'Imprime a etiqueta com modelo e preço para a vitrine.' }] },
    vender: { t: 'Vender: passo a passo', l: ['Escolha o aparelho, os acessórios e o cliente.', 'Aceita usado na troca, entrada e parcelas.', 'O resumo vai somando ao lado.'], passos: [
      { alvo: '#vBusca', t: 'Comece pelo aparelho', x: 'Bipe o IMEI ou digite o modelo.' },
      { alvo: '#vTroca', t: 'Usado na troca', x: 'O sistema avalia o aparelho do cliente e já desconta do preço.' },
      { alvo: '#vParc', t: 'Parcelas na ponta da língua', x: 'Mostra cada parcela já com a taxa da sua maquininha. Sem conta no papel.' },
      { alvo: '#vFim', t: 'Concluir a venda', x: 'Sai o recibo com a garantia, e o aparelho baixa do estoque.' }] },
    orcamento: { t: 'Orçamento rápido', l: ['Escolha o modelo, a entrada e a troca.', 'A proposta sai pronta para mandar ao cliente.'], passos: [
      { alvo: '#oB', t: 'O cliente perguntou o preço?', x: 'Digite o modelo e toque no aparelho.' },
      { alvo: '#oRes', t: 'Proposta pronta', x: 'À vista e parcelado, com entrada e troca. É só mandar no WhatsApp.' }] },
    espera: { t: 'Lista de espera e reservas', l: ['Não tem o modelo? Anote o cliente.', 'Quando o aparelho entra no estoque, o sistema avisa quem estava esperando.'], passos: [
      { alvo: '#eNovo', t: 'Não perca a venda', x: 'Anote o que o cliente quer. Quando chegar, o sistema te lembra.' },
      { alvo: '#main .lista-v', t: 'Já tem no estoque', x: 'Toque em <b>Avisar</b> e a mensagem do WhatsApp já vem escrita.' }] },
    envios: { t: 'Envios para todo o Brasil', l: ['Veja o que falta separar e o que está a caminho.', 'Avise o cliente e imprima a etiqueta.'], passos: [
      { alvo: '#main .chips', t: 'Nada fica para trás', x: 'Separar, a caminho e entregue: cada pedido no lugar certo.' },
      { alvo: '#main .card.os', t: 'Despachar', x: 'Imprima a etiqueta, marque como despachado e avise o cliente.' }] },
    clientes: { t: 'Clientes', l: ['Tudo que cada cliente comprou.', 'Veja quem comprou mais de uma vez.'], passos: [
      { alvo: '#cB', t: 'Ache o cliente', x: 'Pelo nome, telefone ou cidade, com tudo que ele já comprou.' },
      { alvo: '#main .chips', t: 'Venda de novo', x: 'Separe quem já compra sempre e quem está na hora de trocar de aparelho.' }] },
    os: { t: 'Assistência técnica', l: ['Cada conserto tem uma ordem de serviço.', 'Quando fica pronto, avise o cliente no WhatsApp.'], passos: [
      { alvo: '#osNova', t: 'Entrou para conserto', x: 'Anote o aparelho, o defeito e o valor combinado.' },
      { alvo: '#main .card.os', t: 'Do recebido ao entregue', x: 'Cada conserto mostra em que pé está. Ficou pronto? Avise e receba.' }] },
    relatorios: { t: 'Relatórios', l: ['Faturamento, lucro, taxas e trocas do período.', 'Baixe a planilha quando precisar.'], passos: [
      { alvo: '#main .kpis', t: 'Lucro de verdade', x: 'O lucro já vem sem o custo do aparelho e sem as taxas da maquininha.' },
      { alvo: '#rCsv', t: 'Leve para o contador', x: 'Baixe uma planilha com as vendas do período.' }] },
    ajustes: { t: 'Ajustes da loja', l: ['Nome, contato, cor e garantia.', 'Coloque aqui as taxas da sua maquininha.'], passos: [
      { alvo: '#f_loja', t: 'Com a cara da sua loja', x: 'Nome, cor e contato aparecem no sistema e na vitrine.' },
      { alvo: '#ajT', t: 'Suas taxas', x: 'Copie as taxas da sua maquininha: as parcelas saem certas.' }] },
  };
  const p = (tela, i, x) => v(tela, { ...TELAS[tela].passos[i], ...(x ? { x } : {}) });
  T.geral = () => [
    { t: 'Olá!', x: `Este é o sistema da <b>${nome}</b>. Em 2 minutos eu mostro o dia a dia. Prefere mexer sozinho? Toque em <b>Explorar</b>.`, voz: 'Olá! Este é o sistema da sua loja de celulares. Em dois minutinhos eu te mostro o dia a dia. Vamos lá?' },
    p('inicio', 0), p('inicio', 1), p('estoque', 0), p('estoque', 1), p('orcamento', 1), p('vender', 1), p('vender', 2), p('vender', 3), p('espera', 1), p('envios', 1), p('os', 1), p('relatorios', 0),
    v('inicio', { t: 'Pronto!', x: 'Tem ainda a vitrine online, com o estoque sempre atualizado. Agora é com você: toque em qualquer botão e teste à vontade.' }),
  ];
  T.op = { abriu: redesenha, fechou: redesenha };
  return { card: tela => TELAS[tela] ? T.card(tela, TELAS[tela], redesenha) : '', convite: () => T.convite(T.geral(), T.op), ajuda: tela => { T.voltar(tela); redesenha(); }, botao: T.botao };
}
