/* Faixa da demonstração + Apresentação guiada com voz (Padrão HR 49 e 56). Motor em ../../kit/apresentacao. */
(() => {
  const onde = document.currentScript.dataset.onde, painel = onde === 'painel', cartao = onde === 'cartao', T = window.HRTour;
  if (painel) { const h = document.documentElement; h.classList.add('vj'); h.style.setProperty('--vj-cor', '#7d8796'); }
  const b = document.createElement('div'); b.className = 'ag-barra'; b.setAttribute('role', 'note');
  b.innerHTML = `<span>Demonstração<small>Dados de exemplo</small></span>${cartao ? '' : '<button type="button" data-ag-ap>Apresentação</button>'}<a href="${painel ? '../loja/' : '../painel/'}">${painel ? 'Ver site' : 'Ver painel'}</a>`;
  document.body.prepend(b);
  const aba = n => () => document.querySelector(`[data-tab="${n}"]`)?.click(), topo = () => scrollTo({ top: 0 });
  const clica = (n, q, ms = 350) => () => { aba(n)(); setTimeout(() => { const e = document.querySelector(q); e && e.scrollIntoView({ block: 'center' }); }, ms); };
  const secao = tx => () => { aba('resultados')(); const acha = () => { const e = [...document.querySelectorAll('.rs-sec')].find(x => x.innerText.includes(tx)); if (!e) return setTimeout(acha, 200); document.querySelectorAll('[data-ag-sec]').forEach(x => x.removeAttribute('data-ag-sec')); e.dataset.agSec = 1; scrollTo(0, e.getBoundingClientRect().top + scrollY - 90); }; setTimeout(acha, 200); };
  const PAINEL = [
    { t: 'O caixa da loja', x: 'Bipe a etiqueta ou escreva o nome da peça. Escolha a forma de pagamento e finalize.', alvo: '#vdScan', antes: aba('vender') },
    { t: 'Pix, cartão, dinheiro e carnê', x: 'No cartão, o sistema calcula as parcelas e quanto cai na conta. Dá para dividir em duas formas.', alvo: '#vdFormas', antes: aba('vender') },
    { t: 'Cupom na impressora', x: 'O cupom sai na impressora térmica com o nome da loja. No celular, vira PDF para mandar.', alvo: '#vdFim', antes: aba('vender') },
    { t: 'Orçamento com foto', x: 'Monte com as peças e mande no WhatsApp em PDF ou imagem. Se o cliente fechar, vira venda com um toque.', alvo: '#vdOrcs', antes: aba('vender') },
    { t: 'Troca e devolução', x: 'Toque em Devolução e bipe a peça. Ela volta para o estoque sozinha.', alvo: '#vdDev', antes: aba('vender') },
    { t: 'Localizar uma venda', x: 'Ache pelo cliente, pela peça ou pelo número. Dali você imprime de novo ou cancela.', alvo: '#vdLoc', antes: aba('vender') },
    { t: 'Sem internet, continua', x: 'A venda fica guardada no aparelho e sobe sozinha quando a internet volta. Nunca entra duas vezes.', antes: aba('vender') },
    { t: 'Estoque por tamanho e cor', x: 'Cada venda baixa a peça certa. Se está acabando, o sistema avisa.', alvo: '#adminProducts .admin-item', antes: aba('produtos') },
    { t: 'Nota do fornecedor', x: 'Tire foto da nota. A inteligência artificial lê as peças, as cores e os tamanhos, e você confere antes de entrar.', alvo: '#plNota', antes: aba('produtos') },
    { t: 'Etiqueta com código de barras', x: 'Imprima a etiqueta de cada tamanho e cor, na impressora de etiquetas ou em folha.', alvo: '#etLoteBtn', antes: aba('produtos') },
    { t: 'Preço de venda na hora', x: 'Na peça nova, coloque o preço de compra e a margem. O preço de venda sai pronto.', alvo: '#plNova', antes: aba('produtos') },
    { t: 'Pedidos do site', x: 'O cliente escolhe no site e o pedido chega aqui, com tamanho, cor e telefone.', alvo: '#adminOrders .admin-item', antes: aba('pedidos') },
    { t: 'Clientes e carnê', x: 'Quem comprou, quanto deve e quem está atrasado. A cobrança vai pronta para o WhatsApp.', alvo: '#clLista .cl-it', antes: aba('clientes') },
    { t: 'Carnê, promissória e boleto', x: 'O carnê e a promissória saem impressos. O boleto com cobrança automática é opcional, com a conta da loja no Asaas.', alvo: '#clLista .cl-it', antes: aba('clientes') },
    { t: 'Taxas da maquininha', x: 'Copie as taxas uma vez e diga até quantas vezes é sem juros. O caixa e o site seguem a mesma regra.', alvo: '#cartaoCards', antes: aba('cartao') },
    { t: 'Caixa do dia', x: 'Entradas, despesas e quanto tem que ter na gaveta na hora de fechar.', alvo: '#cxResumo', antes: aba('caixa') },
    { t: 'Lucro do mês', x: 'Vendido, custo das peças, despesas e taxas. No fim, o que sobrou de verdade.', alvo: '[data-ag-sec]', antes: secao('Lucro do mês') },
    { t: 'O que repor e o que parou', x: 'O sistema mostra o que vende e está acabando, e o que está parado na loja.', alvo: '[data-ag-sec]', antes: secao('O que repor') },
    { t: 'Melhores clientes e comissão', x: 'Quem mais compra, quem sumiu e quanto cada vendedor tem para receber.', alvo: '[data-ag-sec]', antes: secao('Melhores clientes') },
    { t: 'Avaliações', x: 'Avaliação com foto só entra no site depois que você aprova.', alvo: '#avBox', antes: aba('avaliacoes') },
    { t: 'Aniversário do cliente', x: 'O sistema avisa quem faz aniversário. Mande os parabéns com um presente.', alvo: '#niverHoje', antes: aba('niver') },
    { t: 'Plaquinha no balcão', x: 'O cliente encosta o celular e abre o cartão digital, com WhatsApp, Instagram, site e Wi-Fi.', alvo: '#nfcOpen', antes: clica('nfc', '#nfcOpen') },
    { t: 'Ligue só o que usar', x: 'Carnê, orçamento, aniversários e plaquinha têm botão de ligar e desligar.', alvo: '#ljFuncoes', antes: () => { aba('dados')(); setTimeout(() => { const d = document.getElementById('ljFuncoes'); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } }, 300); } },
    { t: 'Agora é com você', x: 'Toque em qualquer botão e teste à vontade. Nada aqui é de verdade.', antes: aba('vender') }];
  const LOJA = [
    { t: 'O site da loja', x: 'O cliente vê as peças a qualquer hora, sem precisar perguntar o preço.', alvo: '.lhero', antes: topo },
    { t: 'Busca e categorias', x: 'Ele acha a peça pelo nome ou pela categoria.', alvo: '#filters' },
    { t: 'Só o que tem', x: 'Tamanho e cor vêm do estoque da loja. Vendeu no balcão, sai do site.', alvo: '#products .product' },
    { t: 'Avise-me quando chegar', x: 'Se a peça acabou, o cliente deixa o contato. Quando ela chega, você avisa todo mundo.', alvo: '#products .product.is-out', antes: () => document.querySelector('#products .product.is-out')?.scrollIntoView({ block: 'center' }) },
    { t: 'Pedido pelo WhatsApp', x: 'O cliente monta a sacola e o pedido chega escrito no WhatsApp da loja e no painel.', alvo: '#mobileCart,#openCart' },
    { t: 'Agora é com você', x: 'Escolha uma peça e faça um pedido de teste. Depois veja ele chegar no painel.' }];
  const abre = () => T?.iniciar(painel ? PAINEL : LOJA, { convite: true });
  const ap = b.querySelector('[data-ag-ap]'); if (ap) ap.onclick = () => { window.HRVoz?.destrava?.(); abre(); };
  addEventListener('adg-ia', () => { const st = document.getElementById('iaDescSt'); setTimeout(() => { if (st) st.textContent = 'Exemplo da demonstração. No sistema de verdade, a IA lê a foto.'; }, 300); });
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('../sw.js').catch(() => {}));
  window.AG_FALAS = [...PAINEL, ...LOJA];
})();
