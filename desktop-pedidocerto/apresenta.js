/* apresenta.js — só na noite de exemplo, no notebook: a apresentação para o cliente, com voz (Padrão HR 49 e 56, kit/apresentacao).
   Passa pelas telas de verdade, com o movimento andando: caixa, celulares, TV, impressora, cardápio do cliente e dono. Não vende nem muda preço: só mostra.
   Fala nova ou mudada: gravar de novo (kit/LEIA em docs/HANDOFF.md, "apresentação do Barão") e pôr o mp3 em desktop-pedidocerto/voz-apresenta. Sem gravação, fica o texto. */
(function () {
  'use strict';
  const $$ = s => document.querySelector(s); let carro = null, volta = null;
  const dono = v => v ? SS.setItem('pc_dono', '1') : SS.removeItem('pc_dono');
  const cena = (k, m) => { try { LS.setItem('pc_palco_' + k, m); } catch (e) { } };
  function vai(v, o = {}) {
    closeModal(); ui._aj = ''; if (window.PCAtend && PCAtend.on()) { const q = !!o.atende; if (PCAtend.ligado() !== q) { dono(0); PCAtend.modo(q); } }
    if (o.m) cena(v, o.m); if (v === 'caixa') ui.cx.aba = 'venda'; if (v === 'painel') { dono(1); ui.pn.tab = o.tab || 'inicio'; }
    if (o.vende) { const p = i => S.produtos.find(x => x.id === i), a = [/^heineken 600/i, /passarinho/i, /^refrigerante lata/i].map(r => S.produtos.find(x => r.test(x.nome) && !x.grupos.length)).filter(Boolean); ui.pdv.cart = (a.length ? a : [p('ba-agua') || S.produtos[0]]).map((x, i) => montaItem(x, i ? 1 : 2)); }
    if (ui.view !== v || v === 'painel') setView(v); else render();
  }
  const PASSOS = [
    { t: 'O sistema do bar inteiro', x: 'Esta é uma noite de exemplo, com o movimento acontecendo agora. Em 3 minutos você vê o caixa, os garçons, a cozinha e o que só o dono vê.', antes: () => vai('caixa'),
      voz: 'Olá! Este é o sistema do bar inteiro, funcionando. É uma noite de exemplo, com os pedidos caindo agora mesmo. Em três minutinhos, você vai ver o caixa, os garçons, a cozinha, e aquilo que só o dono vê.' },
    { t: 'Venda rápida no balcão', x: 'O computador já abre aqui. Toque no produto ou escreva o nome, e a conta soma sozinha.', alvo: '.pv-cp', antes: () => vai('caixa', { atende: 1, vende: 1 }),
      voz: 'O computador do caixa já abre pronto para vender. É só tocar no produto, ou escrever o nome, que a conta soma sozinha. Dinheiro, Pix ou cartão, com o troco já calculado.' },
    { t: 'O atendente só vê o caixa', x: 'Precisou mudar um preço ou avisar que acabou? Ele toca em Mudar algo, diz quem é, e o dono fica sabendo.', alvo: '#atModo', se: () => !!(window.PCAtend && PCAtend.on()), antes: () => vai('caixa', { atende: 1, vende: 1 }),
      voz: 'E repare: o atendente só vê o caixa. Se precisar mudar um preço, ou avisar que um produto acabou, ele toca em mudar algo e diz quem é. Cada mudança fica anotada para o dono conferir.' },
    { t: 'Os celulares dos garçons', x: 'São os celulares da Ana e do João, ao vivo. Mesa chamou ou pedido ficou pronto, aparece nos dois na hora.', alvo: '.pl-c', antes: () => vai('garcom', { m: 'cel' }),
      voz: 'Agora, o salão. Estes são os celulares dos garçons, ao vivo. A mesa chamou, ou o pedido ficou pronto, e aparece nos dois na mesma hora. Quem toca em, tô indo, assume, e o outro já sabe que não precisa ir.' },
    { t: 'O cliente pede da mesa', x: 'Ele aponta a câmera para o código da mesa e vê o cardápio com foto. Nada para baixar.', alvo: '.pl-c', antes: () => vai('cliente', { m: 'cel' }),
      voz: 'O cliente também pode pedir sozinho. Ele aponta a câmera para o código da mesa, vê o cardápio com foto, e faz o pedido. Não precisa baixar nada. E o primeiro pedido de cada celular, a equipe confirma.' },
    { t: 'Na cozinha, uma TV', x: 'Letra grande, para ver de longe. O pedido mais antigo vem primeiro e muda de cor quando demora.', alvo: '.pl-tv', antes: () => vai('cozinha', { m: 'tv' }),
      voz: 'Na cozinha, você escolhe. Pode ser uma televisão, com letra grande para ver de longe. O pedido mais antigo vem primeiro, e muda de cor quando está demorando.' },
    { t: 'Ou a impressora', x: 'A comanda sai sozinha: a comida na cozinha e a bebida no bar.', alvo: '.pl-m', antes: () => vai('cozinha', { m: 'imp' }),
      voz: 'Ou pode ser na impressora. A comanda sai sozinha, a comida na cozinha e a bebida no bar. Sem papel escrito à mão, e sem ninguém gritar o pedido.' },
    { t: 'Só o dono entra aqui', x: 'Com um PIN de 8 letras e números. O faturamento, comparado com ontem na mesma hora.', alvo: '.kgrid', antes: () => vai('painel'),
      voz: 'Esta parte é só do dono, protegida por uma senha de oito letras e números. Aqui está quanto o bar já faturou hoje, comparado com ontem, na mesma hora.' },
    { t: 'O que mais vende', x: 'Dia por dia, por produto e por forma de pagamento. Também no celular do dono, de onde ele estiver.', antes: () => vai('painel', { tab: 'relatorios' }),
      voz: 'E os relatórios mostram os dias mais fortes, o que mais vende, e como os clientes pagam. O dono acompanha tudo isso pelo celular, de onde ele estiver.' },
    { t: 'Caiu a internet?', x: 'O caixa continua vendendo. Quando a internet volta, tudo sobe sozinho.', antes: () => vai('caixa', { vende: 1 }),
      voz: 'E se a internet cair? O caixa continua vendendo normalmente. Quando ela voltar, tudo o que foi vendido sobe sozinho.' },
    { t: 'Agora experimente', x: 'Toque onde quiser. Aqui é tudo de exemplo, nada se perde.', antes: () => vai('caixa'),
      voz: 'Pronto! Agora é a sua vez. Pode tocar onde quiser. Aqui é tudo de exemplo, então não tem como errar.' }
  ];
  const css = `#hrt,.hrv{--hrt-bg:var(--vj-base,var(--bg));--hrt-tx:var(--tx);--hrt-suave:var(--mut);--hrt-linha:var(--line);--hrt-cor:var(--acc);--hrt-cor-tx:var(--tx);--hrt-sobre:var(--bg)}#hrt{width:min(420px,calc(100vw - 24px));padding:18px 20px 20px;border-radius:22px}#hrt h3{font-size:23px;letter-spacing:-.01em}#hrt .hrt-x{font-size:17px}#hrt .hrt-bts button{min-height:52px;font-size:16px;padding:0 22px}#hrt .hrt-ic,#hrt .hrv{min-width:44px;min-height:44px}#hrt .hrt-cab{font-size:14px}#hrt.compacto{padding:8px 12px}#hrt.compacto .hrt-bts button{min-height:44px}.hrt-alvo{outline-color:var(--tx)!important}html.apresenta :is(#plVolta,#toast,#natalAv){display:none!important}html.apresenta #palco .pl-a{visibility:hidden}@media(prefers-reduced-motion:reduce){#hrt,.hrt-alvo,.hrv i b{animation:none!important}}`;
  // o cartão procura o canto que menos cobre o que está sendo mostrado
  function lugar() {
    const el = $$('#hrt'), a = $$('.hrt-alvo'); if (!el || el.classList.contains('compacto')) { if (el) el.style.cssText = ''; return; } const w = el.offsetWidth, h = el.offsetHeight, m = 20, e0 = 230, r = a ? a.getBoundingClientRect() : { left: 0, right: 0, top: 0, bottom: 0 };
    const cs = [[innerWidth - w - m, innerHeight - h - m], [e0, innerHeight - h - m], [innerWidth - w - m, 76], [e0, 76]], cobre = ([x, y]) => Math.max(0, Math.min(x + w, r.right) - Math.max(x, r.left)) * Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top)), [x, y] = cs.reduce((b, c) => cobre(c) < cobre(b) ? c : b);
    el.style.cssText = `left:${x}px;top:${y}px;right:auto;bottom:auto`;
  }
  let tic = 0;
  function abre() {
    if (!window.HRTour || HRTour.aberto()) return; carro = ui.pdv.cart; volta = [LE('pc_palco_garcom'), LE('pc_palco_cozinha')]; HRVoz.destrava(); document.documentElement.classList.add('apresenta');
    HRTour.iniciar(PASSOS, { fechou: fim }); clearInterval(tic); tic = setInterval(lugar, 250);
  }
  const LE = k => { try { return LS.getItem(k); } catch (e) { return null; } };
  function fim() {
    clearInterval(tic); document.documentElement.classList.remove('apresenta'); ['garcom', 'cozinha'].forEach((k, i) => { try { volta[i] === null ? LS.removeItem('pc_palco_' + k) : LS.setItem('pc_palco_' + k, volta[i]); } catch (e) { } });
    dono(0); vai('caixa'); ui.pdv.cart = carro || []; render();
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && window.HRTour && HRTour.aberto() && !$$('#modal').classList.contains('on')) HRTour.fechar(); });   // as setas já são do kit
  const s = document.createElement('style'), l = document.createElement('link'), j = document.createElement('script'); s.textContent = css; l.rel = 'stylesheet'; l.href = 'kit/apresentacao/apresentacao.css?v=3'; j.src = 'kit/apresentacao/apresentacao.js?v=4'; document.head.append(l, s, j);
  window.PCApresenta = { abre, passos: PASSOS };
})();
