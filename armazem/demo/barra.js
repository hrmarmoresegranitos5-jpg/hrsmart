/* Faixa da demonstração + Apresentação guiada com voz (Padrão HR 49 e 56). Motor em ../../kit/apresentacao. */
(() => {
  const onde = document.currentScript.dataset.onde, painel = onde === 'painel', T = window.HRTour;
  if (painel) { const h = document.documentElement; h.classList.add('vj'); h.style.setProperty('--vj-cor', '#7d8796'); }
  const b = document.createElement('div'); b.className = 'ag-barra'; b.setAttribute('role', 'note');
  b.innerHTML = `<span>Demonstração<small>Dados de exemplo</small></span><button type="button" data-ag-ap>Apresentação</button><a href="${painel ? '../loja/' : '../painel/'}">${painel ? 'Ver site' : 'Ver painel'}</a>`;
  document.body.prepend(b);
  const aba = n => () => document.querySelector(`[data-tab="${n}"]`)?.click(), topo = () => scrollTo({ top: 0 });
  const PAINEL = [
    { t: 'O caixa da loja', x: 'Bipe a etiqueta ou escreva o nome da peça. Escolha a forma de pagamento e finalize.', alvo: '#vdScan', antes: aba('vender') },
    { t: 'Pix, cartão, dinheiro e carnê', x: 'No cartão, o sistema calcula as parcelas e quanto cai na conta. No carnê, imprime as parcelas do cliente.', alvo: '#vdFormas', antes: aba('vender') },
    { t: 'Estoque por tamanho e cor', x: 'Cada venda baixa a peça certa. Se está acabando, o sistema avisa.', alvo: '#adminProducts .admin-item', antes: aba('produtos') },
    { t: 'Pedidos do site', x: 'O cliente escolhe no site e o pedido chega aqui, com tamanho, cor e telefone.', alvo: '#adminOrders .admin-item', antes: aba('pedidos') },
    { t: 'Clientes e carnê', x: 'Quem comprou, quanto deve e quem está atrasado. A cobrança vai pronta para o WhatsApp.', alvo: '#tab-clientes', antes: aba('clientes') },
    { t: 'Caixa do dia', x: 'Entradas, despesas e quanto tem que ter na gaveta na hora de fechar.', alvo: '#cxResumo', antes: aba('caixa') },
    { t: 'Resultados', x: 'Quanto vendeu, quanto lucrou e o que está parado na loja.', alvo: '#tab-resultados', antes: aba('resultados') },
    { t: 'Agora é com você', x: 'Toque em qualquer botão e teste à vontade. Nada aqui é de verdade.', antes: aba('vender') }];
  const LOJA = [
    { t: 'O site da loja', x: 'O cliente vê as peças a qualquer hora, sem precisar perguntar o preço.', alvo: '.lhero', antes: topo },
    { t: 'Busca e categorias', x: 'Ele acha a peça pelo nome ou pela categoria.', alvo: '#filters' },
    { t: 'Só o que tem', x: 'Tamanho e cor vêm do estoque da loja. Vendeu no balcão, sai do site.', alvo: '#products .product' },
    { t: 'Pedido pelo WhatsApp', x: 'O cliente monta a sacola e o pedido chega escrito no WhatsApp da loja e no painel.', alvo: '#mobileCart,#openCart' },
    { t: 'Agora é com você', x: 'Escolha uma peça e faça um pedido de teste. Depois veja ele chegar no painel.' }];
  const abre = () => T?.iniciar(painel ? PAINEL : LOJA, { convite: true });
  b.querySelector('[data-ag-ap]').onclick = () => { window.HRVoz?.destrava?.(); abre(); };
  addEventListener('adg-ia', () => { const st = document.getElementById('iaDescSt'); setTimeout(() => { if (st) st.textContent = 'Exemplo da demonstração. No sistema de verdade, a IA lê a foto.'; }, 300); });
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('../sw.js').catch(() => {}));
  window.AG_FALAS = [...PAINEL, ...LOJA];
})();
