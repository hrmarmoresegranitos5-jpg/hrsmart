/* Roteiro da apresentação para pizzaria com marca própria (motor em mostra.js).
   Um pedido só, o da Marina, do celular dela até a porta de casa; depois o salão e o dono. Frases gravadas em kit/apresentacao/voz. */
(window.PCRoteiros = window.PCRoteiros || {}).pizzaria = function (H) {
  'use strict';
  const { el, visto, bt, cartao, dono, garcom, comOntem } = H, TEL = '74900000001';
  const Z = () => S.produtos.find(p => p.monte === 'pizza');
  const pizza = (tam, sab, borda, st, q) => ({ ...PCMonte.refaz(Z(), { qtd: q || 1, adics: [{ grupo: 'Tamanho', nome: tam }, ...sab.map(x => ({ grupo: 'Sabores', nome: (sab.length > 1 ? '1/' + sab.length + ' ' : '') + x, op: x })), { grupo: 'Borda', nome: borda || 'Tradicional' }] }), status: st || 'novo' });
  const item = (id, q, op, st) => ({ ...montaItem(S.produtos.find(p => p.id === id), q, { op }), status: st || 'novo' });
  const DELA = st => [pizza('G', ['Calabresa', 'Frango com catupiry'], 'Catupiry', st), item('z8', 1, ['Guaraná'], st)];
  const MARINA = { nome: 'Marina (exemplo)', tel: TEL, bairro: 'Centro', rua: 'Rua de exemplo, 120', ref: 'Portão branco' };
  // o pedido da Marina na etapa que o passo precisa
  function dela(st, mais) { S.pedidos = S.pedidos.filter(p => p.id !== 5100); const p = { id: 5100, tipo: 'delivery', modo: 'entrega', em: now() - 25e3, origem: 'cardápio online', cliente: { ...MARINA, consentimento_em: now() }, taxa: 4, pag: 'Dinheiro', trocoPara: 100, pago: false, desc: 0, cupom: '', etapa: 'recebido', itens: DELA(st), ...mais }; marcaPrevisao(p); S.pedidos.push(p); return p; }
  function noite() {
    const L = S.loja, t = now(); S.mesas.forEach(m => { m.status = 'livre'; m.abertaEm = 0; m.garcom = ''; }); S.pedidos = []; S.pagamentos = []; S.chamados = []; S.rascunhos = {}; delete S.brasa; L.respeitarHorario = false; L.pausado = false; S.natal = false; L.natal = false;
    if (vendasEntre(ini(0), ini(-1)).length < 4) try { gerarDemoJa(true); } catch (e) { console.warn(e); }
    comOntem(t); S.vendas.forEach(v => { if (v.tipo === 'delivery') v.prestado = true; });
    let id = 5000; const poe = (min, x) => { const p = { id: id += 7, em: t - min * 6e4, ...x }; marcaPrevisao(p); p.prometido = Math.max(p.prometido || 0, t + 6 * 6e4); S.pedidos.push(p); };
    const ent = (nome, bairro, rua, k) => ({ tipo: 'delivery', modo: 'entrega', origem: 'cardápio online', cliente: { nome, tel: '749000000' + k, bairro, rua, ref: '' }, taxa: 3, pag: 'Pix', pago: true, desc: 0, cupom: '', etapa: 'recebido' }), ac = m => ({ aceito: t - m * 6e4 });
    poe(13, { ...ent('Rafael (exemplo)', 'Dom Tomás', 'Rua de exemplo, 45', '02'), ...ac(12), itens: [pizza('GG', ['Portuguesa', 'Mussarela', 'Carne de sol'], 'Cheddar', 'preparo')] });
    poe(6, { ...ent('Dona Célia (exemplo)', '', '', '03'), modo: 'retirada', taxa: 0, ...ac(5), itens: [pizza('M', ['Marguerita'], '', 'preparo'), item('z6', 2, 0, 'preparo')] });
    const mesa = (n, quem, min, itens) => { Object.assign(mesaByN(n), { status: 'aberta', abertaEm: t - (min + 4) * 6e4, garcom: quem, serv: true }); poe(min, { tipo: 'mesa', mesa: n, origem: 'garçom ' + quem, ...ac(min), itens }); };
    mesa(3, 'Ana', 22, [pizza('G', ['Calabresa', 'Portuguesa'], '', 'entregue'), item('z8', 1, ['Coca-Cola'], 'entregue')]); mesa(6, 'João', 4, [pizza('G', ['Bacon com milho', 'Mussarela'], 'Catupiry', 'preparo')]);
    const c = (k, nome, pedidos, pontos, dias, of) => { S.clientes['749000000' + k] = { nome, pedidos, pontos, ultimo: t - dias * 864e5, consentimento_em: t - 60 * 864e5, ...(of ? { ofertas_em: t - 60 * 864e5 } : {}) }; };
    c('01', 'Marina (exemplo)', 9, 62, 6, 1); S.clientes[TEL] = { ...S.clientes['74900000001'], end: { rua: MARINA.rua, bairro: MARINA.bairro, ref: MARINA.ref } }; c('02', 'Rafael (exemplo)', 6, 41, 3, 1); c('03', 'Dona Célia (exemplo)', 7, 55, 24, 1); c('04', 'Jonas (exemplo)', 3, 18, 31, 1); c('05', 'Tati (exemplo)', 1, 6, 2);
  }
  const link = () => { ui.view = 'cliente'; ui.cli.tel = ''; ui.calcN = 0; setMesa('delivery'); };
  const pedido = () => { link(); ui.cli.del = 5100; render(); };
  const montar = pronto => { link(); PCMonte.abrir(Z(), 'cli'); if (pronto) { document.querySelector('.mt [data-tam="2"]').click(); sab(/^Calabresa/)().click(); sab(/^Frango/)().click(); } };
  const sab = rx => () => [...document.querySelectorAll('.mt .mt-p')].find(e => visto(e) && rx.test(e.innerText.trim())), borda = rx => () => [...document.querySelectorAll('.mt .mt-ex button')].find(e => visto(e) && rx.test(e.innerText.trim()));
  const caixa = () => { ui.cx.sel = null; ui.cx.aba = 'pedidos'; ui.atd = { on: false, cart: [], cat: '' }; setView('caixa'); };
  const entrega = () => { ui.ent.nome = 'Carlos'; SS.setItem('pc_ent', 'Carlos'); setView('entregador'); };
  const comanda = () => document.querySelector('.cmc[data-pid="5100"]'), poeEm = (q, v) => { const e = el(q); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } };
  const CAPS = ['O cliente pede', 'O caixa', 'O forno', 'A entrega', 'O salão', 'O dono'];
  const P = [
    { c: 0, t: 'O cardápio abre num link', x: 'Vai no Instagram e no WhatsApp. O cliente não instala nada.',
      voz: 'Tudo começa com um link. Você coloca no Instagram e no WhatsApp, o cliente toca, e o cardápio abre com a marca da sua pizzaria. Ele não precisa instalar nada.', vai: link },
    { c: 0, t: 'Meio a meio sem confusão', x: 'O cliente escolhe os sabores e vê a pizza se formar.',
      voz: 'Agora, a pizza. O cliente escolhe o tamanho, toca no primeiro sabor, toca no segundo, e vê a pizza meio a meio se formando na tela. O preço muda junto, na hora.', vai: () => montar(), min: 12,
      ev: [[2.6, 'toca', '.mt [data-tam="2"]'], [4.6, 'toca', sab(/^Calabresa/)], [6.6, 'toca', sab(/^Frango/)], [9, 'alvo', '.mt-pe']] },
    { c: 0, t: 'Borda recheada soma sozinha', x: 'Você escolhe se cobra pela média ou pelo sabor mais caro.',
      voz: 'Quer borda recheada? Um toque, e o valor já entra no preço. E você decide como cobrar o meio a meio: pela média dos sabores, ou pelo mais caro.', vai: () => montar(1), min: 10.5, ev: [[2, 'toca', borda(/^Catupiry/)], [4, 'alvo', '.mt-pe'], [8, 'toca', '.mt [data-mt="por"]']] },
    { c: 0, t: 'Quantas pizzas pedir?', x: 'Ele diz quantas pessoas são e o sistema sugere o pedido.',
      voz: 'E quando a turma é grande? O cliente diz quantas pessoas são, e o sistema sugere quantas pizzas pedir.', vai: link, alvo: '.card.calc', ev: [[3.2, 'toca', bt(/^10$/, '#app .calc')], [4.4, 'alvo', '.calc-l']] },
    { c: 0, t: 'Endereço certo, taxa certa', x: 'Cada bairro com a sua taxa. O cliente já diz se precisa de troco.',
      voz: 'Para fechar, ele coloca o endereço e escolhe o bairro. A taxa de entrega entra sozinha, e ele já diz como vai pagar, e se precisa de troco. Você não pergunta mais nada.', vai() { link(); ui.cli.cart = DELA().map(({ status, ...i }) => i); render(); checkout(); }, min: 14,
      ev: [[1, 'alvo', () => el('dbairro')], [2.4, 'faz', () => { const i = S.bairros.findIndex(b => b.nome === 'Centro'); poeEm('dbairro', i < 0 ? 0 : i); }], [3.4, 'escreve', '#drua', 'Rua de exemplo, 120'], [7, 'toca', bt(/^Dinheiro/, '#mbox')], [9, 'toca', bt(/^R\$ 100$/, '#mbox')], [11, 'alvo', '#mbox .ck-pe']] },
    { c: 0, t: 'O cliente acompanha', x: 'Recebido, no forno, saiu para entrega. Sem perguntar no WhatsApp.',
      voz: 'Depois de pedir, ele acompanha tudo pelo celular: recebido, em produção, saiu para entrega. Ninguém precisa ficar perguntando se a pizza já saiu.', vai() { dela(); pedido(); }, alvo: '.steps', ev: [[3.6, 'faz', () => { dela('preparo', { aceito: now() }); save(); }], [6, 'faz', () => { dela('entregue', { aceito: now(), etapa: 'saiu', entregador: 'Carlos', saiuEm: now() }); save(); }], [6.2, 'alvo', '#app .okbox']] },

    { c: 1, k: 'caixa', t: 'O pedido chega escrito', x: 'Sabores, borda, valor e pagamento. É só aceitar.',
      voz: 'No caixa, o pedido já chega escrito, com os sabores, a borda, o valor e a forma de pagamento. Você confere e toca em aceitar. Ele vai direto para o forno.', vai() { dela(); caixa(); }, alvo: comanda, min: 11, ev: [[6, 'toca', () => { const c = comanda(); return c && c.querySelector('.btn.ok'); }], [7.6, 'alvo', comanda]] },
    { c: 1, t: 'Ligou ou mandou mensagem?', x: 'Digite o telefone: nome e endereço de quem já pediu aparecem.',
      voz: 'Tem cliente que prefere ligar ou mandar mensagem? Sem problema. Você lança o pedido aqui, e digita o telefone. Se ele já pediu antes, o nome e o endereço aparecem sozinhos.', vai() { caixa(); ui.atd = { on: true, cart: [pizza('G', ['Calabresa', 'Frango com catupiry'], 'Catupiry')], cat: '' }; render(); atdCheckout(); }, alvo: '#atel', min: 13, ev: [[4.4, 'escreve', '#atel', TEL], [7, 'faz', () => atdBusca()], [7.2, 'alvo', '#anome']] },
    { c: 1, t: 'O dia fechado em um toque', x: 'Quantas vendas, quanto entrou em cada forma e o total.',
      voz: 'No fim da noite, um toque fecha o dia: quantas vendas, quanto entrou em cada forma de pagamento, e o total.', vai: caixa, ev: [[1.8, 'toca', bt(/Fechamento do dia/)]] },

    { c: 2, k: 'cozinha', t: 'No forno, só uma televisão', x: 'Tamanho, sabores e borda, em ordem de chegada.',
      voz: 'Perto do forno, basta uma televisão. Os pedidos aceitos aparecem sozinhos, em ordem de chegada, com o tamanho, os sabores e a borda. Passou de dez minutos, fica amarelo. Passou de vinte, vermelho. Se preferir papel, a comanda sai na impressora.', vai() { dela('preparo', { aceito: now() }); ui.coz.setor = 'todos'; ui.coz.tv = 1; setView('cozinha'); }, alvo: '.kc' },
    { c: 2, t: 'Saiu do forno, todo mundo vê', x: 'Um toque e o aviso aparece no cardápio dos clientes.',
      voz: 'E tem um truque para vender mais. Saiu pizza do forno? Um toque, e o cardápio de quem está olhando mostra que acabou de sair. Dá fome na hora.', vai: caixa, alvo: '.brasa-coz', min: 10.5, ev: [[4, 'toca', bt(/^Pizza do seu jeito/, '#app .brasa-coz')], [6, 'faz', link], [6.3, 'alvo', '.brasa']] },

    { c: 3, k: 'entregador', t: 'O entregador tem o app dele', x: 'Pedido pronto toca no celular. Um pega, some para os outros.',
      voz: 'Ficou pronta? O pedido aparece no celular do entregador, com o endereço, o valor e o troco que ele precisa levar. Ele toca em pegar a entrega, e o pedido fica com ele.', vai() { dela('pronto', { aceito: now() - 12 * 6e4, em: now() - 14 * 6e4 }); entrega(); }, alvo: '.ecard', min: 11.5, ev: [[7, 'toca', bt(/Pegar esta entrega/)]] },
    { c: 3, t: 'Rota e aviso num toque', x: 'Abre o mapa, liga para o cliente ou avisa que está na porta.',
      voz: 'Na rua, um toque abre a rota no mapa. Outro liga para o cliente, ou avisa no WhatsApp que ele está chegando. Entregou, toca em entreguei, e o caixa já sabe.', vai() { dela('entregue', { aceito: now() - 18 * 6e4, em: now() - 20 * 6e4, etapa: 'saiu', entregador: 'Carlos', saiuEm: now() - 4 * 6e4 }); entrega(); }, alvo: '.ecard .ebts', min: 12, ev: [[7.6, 'toca', bt(/Entreguei/)], [9.4, 'toca', bt(/^Dinheiro$/, '#mbox')]] },
    { c: 3, t: 'O dinheiro da rua não se perde', x: 'O caixa vê quanto cada entregador tem para prestar conta.',
      voz: 'E o dinheiro que está na rua? O caixa vê quanto está com cada entregador. Ele voltou, entregou o dinheiro, você toca em recebi, e pronto.', vai() { S.vendas.push({ id: 'moe', tipo: 'delivery', ref: '#5100 Marina (exemplo)', em: now(), sub: 74, serv: 0, taxa: 4, total: 78, garcom: '', entregador: 'Carlos', itens: [], custo: 0, formas: [{ forma: 'Dinheiro', valor: 78 }] }); caixa(); }, alvo: () => [...document.querySelectorAll('#app .aviso')].find(e => visto(e) && /entregador/i.test(e.innerText)) },

    { c: 4, t: 'Na mesa, pede pelo código', x: 'O cliente aponta a câmera para a mesa, escolhe e pede.',
      voz: 'Atende no salão também? O cliente aponta a câmera para o código da mesa, monta a pizza e pede. O pedido já chega no caixa com o número da mesa.', vai() { ui.view = 'cliente'; setMesa(mesaByN(3).codigo); } },
    { c: 4, k: 'garcom', t: 'O garçom vê todas as mesas', x: 'Quem está esperando, quanto já consumiu e quem está chamando.',
      voz: 'E o garçom acompanha todas as mesas no celular: quanto cada uma consumiu, quem está chamando, e o que já ficou pronto. Sem papel, e sem correr até o balcão.', vai: () => garcom(), alvo: '.gmesas', ev: [[4.4, 'faz', () => { S.chamados.push({ id: 'mz1', mesa: 6, tipo: 'garcom', em: now(), ok: false }); save(); }], [5.2, 'alvo', '#atQ .at-cai']] },

    { c: 5, k: 'inicio', t: 'A pizzaria no seu celular', x: 'Vendas de hoje, comparação com ontem e o que está acontecendo.',
      voz: 'E você, que é o dono, acompanha tudo do celular, mesmo longe da pizzaria: quanto vendeu hoje, e a comparação com ontem.', vai() { el('atQ')?.replaceChildren(); dono('inicio'); }, alvo: '.kgrid' },
    { c: 5, k: 'relatorios', t: 'Relatórios sem planilha', x: 'O que mais vende, os melhores dias e horários.',
      voz: 'Nos relatórios você vê o que mais vende, os melhores dias e horários, e quanto entrou em cada período. Sem planilha.', vai: () => dono('relatorios'), alvo: cartao(/^Faturamento por/), ev: [[4.6, 'alvo', cartao(/^Produtos/)]] },
    { c: 5, k: 'cardapio', t: 'Acabou um sabor? Desligue', x: 'Preço e sabor mudam uma vez e valem em todo lugar.',
      voz: 'Acabou a calabresa, ou mudou o preço? Você muda uma vez aqui, e vale na hora para o cliente, para o garçom e para o caixa. Ninguém vende o que não tem.', vai() { dono('cardapio'); const d = document.querySelector('.mt-dono details'); if (d) d.open = true; }, alvo: () => sabLinha(), min: 11, ev: [[3, 'toca', () => sabLinha()?.querySelector('input[type=checkbox]')], [5, 'faz', () => { link(); PCMonte.abrir(Z(), 'cli'); }], [5.4, 'alvo', () => document.querySelector('.mt .mt-i.esg')]] },
    { c: 5, k: 'clientes', t: 'Chame de volta quem sumiu', x: 'Veja quem parou de pedir e mande uma oferta no WhatsApp.',
      voz: 'O sistema também mostra quem é fiel e quem sumiu. Você manda uma oferta pelo WhatsApp para chamar de volta, só para quem autorizou receber.', vai: () => dono('clientes'), ev: [[2.4, 'toca', bt(/^Sumidos/)]] },
    { c: 5, k: 'loja', t: 'Ligue só o que você usa', x: 'Cada função tem um botão. Precisa de outra? A HR Smart faz.',
      voz: 'E o sistema fica do seu jeito. Você liga só o que usa, e desliga o resto. Precisa de alguma coisa diferente? É só pedir, que a gente faz.', vai: () => dono('loja'), alvo: () => { const f = [...document.querySelectorAll('.fn')].find(visto); return f && f.closest('.card') || f; } }];
  const sabLinha = () => [...document.querySelectorAll('#app .mt-ln')].find(e => visto(e) && /^Calabresa/.test(e.innerText.trim()) && e.querySelector('input[type=checkbox]'));
  return { CAPS, P, noite, FALA_FIM: 'Esse é o sistema da sua pizzaria: do celular do cliente até a porta da casa dele, tudo no mesmo lugar. Agora é com você. Toque em qualquer tela e teste à vontade.',
    CAPA: { foto: 'fotos/pizza/capa.webp', texto: 'Siga um pedido do começo ao fim: o cliente monta a pizza, o caixa aceita, o forno assa e o entregador leva.', fimFoto: 'fotos/pizza/fim.webp', fim: 'Pronto para a próxima fornada', fimTexto: 'Do celular do cliente até a porta da casa dele, tudo no mesmo lugar. Toque em qualquer tela e teste à vontade.', quero: 'Quero na minha pizzaria', zap: n => `Vi a apresentação do sistema da ${n} e quero usar.` } };
};
