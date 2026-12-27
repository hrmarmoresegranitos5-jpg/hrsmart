/* Perguntas da conversa de entrada, por tipo de negócio. A página do cliente e o painel usam a mesma lista.
   k = nome curto e fixo (só letras; não mudar depois de usado) · q = título no resumo · t = o que a HR Smart pergunta · r = respostas prontas */
(function (g) {
  'use strict';
  const EQUIP = t => ({ k: 'aparelhos', q: 'Aparelhos e internet', t: 'O que já tem aí? ' + t + ' Conte também se a internet cai muito.' });
  const DIAS = { k: 'horario', q: 'Dias e horário', t: 'Quais dias abre, e de que horas até que horas? Se algum dia for diferente, me conte.' };
  const LOGO = { k: 'logo', q: 'Logo', t: 'Mande a sua logo. Se não tiver o arquivo, serve uma foto da fachada, da camisa ou do cartão.', r: ['Ainda não tenho logo'] };
  const LUGAR = { k: 'endereco', q: 'Endereço e contato', t: 'Qual o endereço e a cidade, com um ponto de referência? E o WhatsApp e o Instagram do negócio?' };
  const LOGIN = { k: 'email', q: 'E-mail do dono', t: 'Qual o seu e-mail do Gmail? É com ele que você entra como dono. Mande só o e-mail, nunca a senha.' };
  const PAGA = { k: 'pagamento', q: 'Formas de pagamento', t: 'Como os clientes pagam? Se parcela no cartão ou vende fiado, me explique como faz.', r: ['Pix, dinheiro e cartão', 'Também vendo fiado'] };
  const HOJE = { k: 'hoje', q: 'Como faz hoje', t: 'Como você controla tudo hoje, e o que mais dá trabalho? Pode mandar um áudio, do jeito que falar está bom.' };
  const MAIS = { k: 'mais', q: 'Algo a mais', t: 'Quer pedir ou contar mais alguma coisa? Uma ideia, uma dúvida, algo que não pode faltar.', r: ['Era só isso'] };
  const EQUIPE = t => ({ k: 'equipe', q: 'Equipe', t });
  // abrem toda conversa e viram a ficha do cliente no painel. um = uma resposta escrita já passa para a próxima
  const FICHA = [{ k: 'dono', q: 'Seu nome completo', t: 'Pra começar, qual o seu nome completo?', um: 1 }, { k: 'empresa', q: 'Nome do negócio', t: 'E o nome do negócio, do jeito que você quer que apareça no sistema?', um: 1 }];
  const T = {
    bar: ['Bar ou choperia', [
      { k: 'cardapio', q: 'Cardápio com preços', t: 'Mande fotos do cardápio inteiro, com os preços. Pode mandar quantas quiser. Não esqueça os tamanhos do chopp e das doses.' }, { k: 'fotos', q: 'Fotos dos produtos', t: 'Tem fotos suas das bebidas e dos petiscos? Mande as melhores.', r: ['Não tenho fotos ainda'] }, LOGO,
      { k: 'mesas', q: 'Mesas', t: 'Quantas mesas tem? Elas têm número? O Wi-Fi pega em todas?' }, EQUIPE('Qual o nome de cada garçom, e quem fica no caixa e na cozinha?'), DIAS,
      { k: 'taxas', q: '10%, couvert e happy hour', t: 'Cobra os 10% do garçom? Tem couvert ou música ao vivo? Tem happy hour, com que dia, hora e preço?' }, PAGA, LUGAR, EQUIP('Notebook, TV para a cozinha, impressora de cupom, maquininha.'), LOGIN, HOJE, MAIS]],
    comida: ['Lanchonete ou restaurante', [
      { k: 'cardapio', q: 'Cardápio com preços', t: 'Mande fotos do cardápio inteiro, com os preços. Conte também os adicionais, os tamanhos e o que dá para tirar.' }, { k: 'fotos', q: 'Fotos dos produtos', t: 'Tem fotos suas dos lanches e pratos? Mande as melhores.', r: ['Não tenho fotos ainda'] }, LOGO,
      { k: 'mesas', q: 'Mesas e retirada', t: 'Atende em mesa? Quantas são? Também faz para retirar no balcão?' }, { k: 'entrega', q: 'Entrega', t: 'Faz entrega? Em quais bairros, quanto cobra em cada um e quem entrega?', r: ['Não faço entrega'] }, EQUIPE('Qual o nome de quem atende, de quem fica no caixa e de quem fica na cozinha?'), DIAS, PAGA, LUGAR, EQUIP('Notebook, TV para a cozinha, impressora de cupom, maquininha.'), LOGIN, HOJE, MAIS]],
    beleza: ['Barbearia, salão ou estúdio', [
      { k: 'servicos', q: 'Serviços e preços', t: 'Quais serviços você faz, quanto custa e quanto tempo leva cada um? Pode ser foto da tabela ou áudio.' }, { k: 'fotos', q: 'Fotos dos trabalhos', t: 'Mande fotos dos seus melhores trabalhos. Se aparecer o rosto de alguém, mande só se a pessoa autorizou.', r: ['Mando depois'] }, LOGO,
      EQUIPE('Quem atende aí? Mande o nome de cada pessoa, o que ela faz e a comissão, se tiver.'), { ...DIAS, t: 'Quais dias atende, de que horas até que horas, e qual a pausa do almoço?' }, { k: 'agenda', q: 'Agendamento', t: 'O cliente marca horário ou vai por ordem de chegada? Cobra sinal para marcar?' }, PAGA, LUGAR, EQUIP('Celular, notebook, maquininha.'), LOGIN, HOJE, MAIS]],
    loja: ['Loja, mercadinho ou padaria', [
      { k: 'produtos', q: 'Produtos e preços', t: 'O que você vende? Mande fotos das prateleiras, da tabela de preços ou de uma planilha impressa.' }, { k: 'quantos', q: 'Quantidade de produtos', t: 'Mais ou menos quantos produtos diferentes tem? Eles têm código de barras? Vende algo por peso?' }, LOGO, EQUIPE('Quem trabalha aí? Mande o nome de quem vende e de quem fica no caixa.'), DIAS, PAGA, { k: 'entrega', q: 'Entrega e encomenda', t: 'Faz entrega ou aceita encomenda? Como funciona?', r: ['Não faço'] }, LUGAR, EQUIP('Notebook, leitor de código, balança, impressora, maquininha.'), LOGIN, HOJE, MAIS]],
    atelie: ['Ateliê de costura', [
      { k: 'servicos', q: 'O que faz e preços', t: 'O que você faz no ateliê: roupa sob medida, conserto, festa, uniforme? E quanto costuma cobrar em cada um? Pode mandar um áudio.' }, { k: 'fotos', q: 'Fotos dos trabalhos', t: 'Mande fotos das suas melhores peças. Se aparecer o rosto de alguém, mande só se a pessoa autorizou.', r: ['Mando depois'] }, LOGO,
      { k: 'tecidos', q: 'Tecidos', t: 'Você vende tecido por metro? Mande fotos dos que tem, com o preço do metro e mais ou menos quantos metros.', r: ['Não vendo tecido'] }, { k: 'prontas', q: 'Roupas prontas', t: 'Tem roupa pronta para vender? Mande fotos, com o preço e os tamanhos.', r: ['Só faço sob medida'] },
      { k: 'medidas', q: 'Medidas', t: 'Quais medidas você tira da cliente? Se anota em caderno, uma foto de uma página já ajuda. Cubra o nome da pessoa.' }, { k: 'prazo', q: 'Prazo, prova e sinal', t: 'Em quantos dias costuma entregar? Marca prova? Pede sinal na encomenda?' }, { ...DIAS, t: 'Quais dias atende, e de que horas até que horas?' }, PAGA, LUGAR, EQUIP('Celular, notebook, maquininha.'), LOGIN, HOJE, MAIS]],
    outro: ['Outro negócio', [
      { k: 'negocio', q: 'O negócio', t: 'Me conte o que você faz e como um cliente é atendido, do começo ao fim. Pode mandar um áudio.' }, { k: 'servicos', q: 'Produtos ou serviços', t: 'O que você vende ou faz, e quanto custa? Foto da tabela serve.' }, { k: 'fotos', q: 'Fotos', t: 'Mande fotos dos seus produtos ou trabalhos.', r: ['Mando depois'] }, LOGO, EQUIPE('Quem trabalha com você, e o que cada um faz?'), DIAS, PAGA, LUGAR, EQUIP('Celular, notebook, impressora, maquininha.'), LOGIN, HOJE, MAIS]],
  };
  g.HRRoteiro = { tipos: Object.entries(T).map(([k, v]) => [k, v[0]]), nome: k => (T[k] || T.outro)[0], de: k => [...FICHA, ...(T[k] || T.outro)[1]] };
})(globalThis);
