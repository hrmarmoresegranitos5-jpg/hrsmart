/* guia.js — "Me mostrar" no sistema de verdade (Padrão HR 49): apresentação curta da tela em que a pessoa está, com contorno no que explica.
   Não muda dados nem abre a aba Dono: só mostra o que já está na tela. Passo cujo alvo não está visível é pulado. */
(function () {
  'use strict';
  const $$ = s => document.querySelector(s), calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = {
    pdv: [['.pv-s', 'Procure digitando', 'Comece a escrever o nome em qualquer lugar da tela. Escreva 3x caneca e aperte Enter para colocar três.'], ['.pv-c', 'Escolha o tipo', 'Mais vendidos vem primeiro. Toque em outro tipo para ver o resto do cardápio.'], ['.pv-gr', 'Toque no produto', 'Ele entra na conta. Se tem tamanho ou sabor, o sistema pergunta.'], ['.pv-cp', 'A conta', 'Mais e menos mudam a quantidade. O total fica sempre à vista.'], ['.pv-b [data-pv=receber]', 'Receber', 'Dinheiro com troco, Pix, débito e crédito. Para dividir, digite só uma parte.'], ['.pv-b [data-pv=mesa]', 'Mesa ou comanda', 'O cliente vai pagar no fim? Lance na conta dele.'], ['.cxf', 'Abrir e fechar', 'Abra com o troco da gaveta. No fim, conte o dinheiro e o sistema diz se bateu.'], ['.pv-k', 'Atalhos do teclado', 'As teclas F2 a F10 fazem tudo sem mouse.']],
    caixa: [['.cxab', 'As abas do Caixa', 'Venda é o balcão. Pedidos espera você aceitar. Mesas e contas é onde o cliente paga.'], ['.cmd', 'Pedidos para aceitar', 'Aceite para ir ao preparo. Quando sair, toque em Pronto.'], ['.cols>div:first-child .card', 'Mesas abertas', 'Toque na mesa para ver a conta e receber.'], ['.cols>div:last-child .card', 'A conta', 'Receba tudo ou uma parte. Com tudo pago, feche e libere a mesa.']],
    cozinha: [['.kc', 'Um cartão por pedido', 'O mais antigo vem primeiro. Amarelo passou de 10 minutos e vermelho, de 20.'], ['#app .chip', 'Bar ou cozinha', 'Escolha para ver só a sua parte.'], ['[onclick*=tvAbre]', 'Na TV', 'Abre grande, para ver de longe.']],
    garcom: [['.gkpi', 'Como está o salão', 'Quantas mesas ocupadas, livres, chamando e com pedido pronto.'], ['.gavisos', 'Fazer agora', 'Quem chamou e o que ficou pronto. Toque em Tô indo e some para os outros.'], ['.gmesas', 'As mesas', 'Toque na mesa para abrir, lançar e ver a conta.']],
    inicio: [['.kgrid', 'O dia em números', 'Comparado com ontem na mesma hora. Toque no faturamento para ver os detalhes.'], ['.atal', 'Vá direto', 'Cada número abre a tela dele.'], ['.pnm .g2', 'Gráficos', 'A que horas mais vende e como pagam.']],
    pedidos: [['.pnm .tabs', 'Escolha o período', 'Hoje, ontem, 7 ou 30 dias, e o tipo de pedido.'], ['.pnm .busca', 'Procure', 'Por número, nome do cliente ou mesa.'], ['.pnm .tbl', 'Os pedidos', 'Toque em um para ver os itens e imprimir de novo.']],
    relatorios: [['.pnm .tabs', 'Escolha o período', 'Tudo na tela muda junto.'], ['.kgrid', 'O resumo', 'Quanto entrou, quantas vendas, serviço e entregas.'], ['.pnm .card .graf', 'Dia por dia', 'Mostra os dias mais fortes.']],
    dinheiro: [['.gs-top .tabs', 'Quatro partes', 'O mês, as contas, a equipe e as taxas da maquininha.'], ['.gs-s', 'O que sobra', 'O que entrou menos contas, equipe e taxas.'], ['.gs-bar', 'Para onde vai', 'Cada cor é uma parte do dinheiro do mês.'], ['.gs [data-gs=conta]', 'Lance as contas', 'Conta que repete você cadastra uma vez só.'], ['.gs-e', 'Quanto cada um recebe', 'O sistema soma o serviço ou os dias e tira os vales.'], ['.gs-tx', 'Taxas do cartão', 'Copie do aplicativo da maquininha.']],
    cardapio: [['.pnm table,.pnm .card:not(.ajuda)', 'Mude direto na linha', 'Preço, nome e foto valem na hora para o cliente e para o caixa.']],
    estoque: [['.gs-ch', 'Chegou mercadoria', 'Some a compra inteira de uma vez e já lance a nota nas contas.'], ['.pnm .tbl', 'Controle o que é contado', 'Ligue em lata, garrafa e porção. Cada venda dá baixa sozinha.']],
    mesas: [['.pnm .qrc,.pnm .card:not(.ajuda),.pnm .grid', 'O QR de cada mesa', 'Imprima e cole. O cliente aponta a câmera e pede.']],
    celular: [['.pnm .qrc,.pnm .card:not(.ajuda)', 'Ligue os celulares', 'Aponte a câmera do celular da equipe para o código da função.']],
    clientes: [['.pnm .tbl,.pnm .card:not(.ajuda)', 'Quem compra e quem sumiu', 'Mande um cupom para trazer de volta.']],
    loja: [['.pnm .card:not(.ajuda)', 'Aparência e marca', 'A logo e as cores do cardápio e do sistema.'], ['.fn', 'Ligue só o que usa', 'Desligar esconde, nada é apagado.']],
    registro: [['.pnm .card:not(.ajuda)', 'Quem fez o quê', 'Tudo que foi aberto, cancelado ou recebido, com a hora.']]
  };
  const ve = s => [...document.querySelectorAll(s)].find(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; });
  let L = [], n = 0, min = 0;
  const passos = k => (G[k] || []).filter(p => ve(p[0]));
  const tem = k => !!G[k];
  function abre(k) { ui._aj = ''; window._tourOn = true; render(); L = passos(k); n = 0; min = 0; if (!L.length) return fim(); pinta(); }
  function lugar() {
    const el = $$('#tour'), a = $$('.tour-alvo'); if (!el || !a || !L.length) return; el.style.cssText = ''; if (innerWidth < 900 || min) return; const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, m = 16, e0 = 226;
    const cs = [[innerWidth - w - m, innerHeight - h - m], [innerWidth - w - m, m], [e0, innerHeight - h - m], [e0, m], [r.left - w - m, Math.max(m, Math.min(r.top, innerHeight - h - m))], [(innerWidth - w + e0) / 2, innerHeight - h - m]], cobre = ([x, y]) => x < e0 - 1 ? 1e9 : Math.max(0, Math.min(x + w, r.right) - Math.max(x, r.left)) * Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top));
    const [x, y] = cs.reduce((b, c) => cobre(c) < cobre(b) ? c : b); el.style.cssText = `left:${x}px;top:${y}px;right:auto;bottom:auto;margin:0;transform:none`;
  }
  function marca() { document.querySelectorAll('.tour-alvo').forEach(e => e.classList.remove('tour-alvo')); const a = L[n] && ve(L[n][0]); if (a) a.classList.add('tour-alvo'); return a; }
  function pinta() {
    const p = L[n], a = marca(); if (a) { const r = a.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) a.scrollIntoView({ block: r.height > innerHeight * .6 ? 'start' : 'center', behavior: calmo() ? 'auto' : 'smooth' }); }
    let el = $$('#tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Apresentação'); document.body.append(el); } el.className = min ? 'compacto' : '';
    el.innerHTML = `<div class="tour-cab"><span>Apresentação · ${n + 1}/${L.length}</span><span class="row"><button class="btn sm" data-gu="min" aria-label="${min ? 'Abrir' : 'Minimizar'}">${min ? '▴' : '▾'}</button><button class="btn sm" data-gu="fim" aria-label="Fechar a apresentação">×</button></span></div><div class="tour-bar"><i style="width:${(n + 1) / L.length * 100}%"></i></div><h3>${p[1]}</h3><div class="tour-x">${p[2]}</div><div class="tour-bts">${n ? '<button class="btn" data-gu="ant">Voltar</button>' : '<span></span>'}<button class="btn acc hr-bt3d" data-gu="prox">${n === L.length - 1 ? 'Terminar' : 'Próximo'}</button></div>`;
    lugar(); if (window.posTour && innerWidth < 900) posTour(); setTimeout(() => { lugar(); if (innerWidth < 900) posTour(); }, 420);
  }
  function fim() { L = []; window._tourOn = false; const e = $$('#tour'); if (e) e.remove(); document.querySelectorAll('.tour-alvo').forEach(x => x.classList.remove('tour-alvo')); render(); }
  const A = { prox: () => n >= L.length - 1 ? fim() : (n++, pinta()), ant: () => { n = Math.max(0, n - 1); pinta(); }, min: () => { min = min ? 0 : 1; pinta(); }, fim };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gu]'); if (b) return A[b.dataset.gu](); if (L.length && e.target.closest && e.target.closest('#demo button[data-v],.side nav button,.cxab button')) setTimeout(fim, 0); });   // mudou de tela no meio: a apresentação termina
  addEventListener('keydown', e => { if (!L.length || $$('#modal').classList.contains('on')) return; const a = { ArrowRight: 'prox', ArrowLeft: 'ant', Escape: 'fim' }[e.key]; if (a && !(e.target.value && a !== 'fim')) { e.preventDefault(); e.stopImmediatePropagation(); A[a](); } }, true);
  addEventListener('resize', lugar); const R0 = window.render; window.render = function () { R0.apply(this, arguments); if (L.length) { marca(); lugar(); } };
  window.PCGuia = { abre, tem, passos, telas: Object.keys(G) };
})();
