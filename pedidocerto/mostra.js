/* Apresentação do bar (Padrão HR 49 e 56): capa em filme, uma noite de exemplo, dedo que toca nos botões de verdade, foco de luz, capítulos e voz.
   Anda sozinha no tempo da voz; dá para pausar, voltar, pular e escolher o capítulo. Só na demonstração. */
(function () {
  'use strict';
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches, el = id => document.getElementById(id);
  const visto = e => e && e.getClientRects().length > 0;
  const acha = q => typeof q === 'function' ? q() : [...document.querySelectorAll(q)].find(visto);
  const bt = (rx, raiz) => () => [...document.querySelectorAll(`${raiz || '#app'} button,${raiz || '#app'} .pc,${raiz || '#app'} label.opt`)].find(e => visto(e) && rx.test(e.innerText.trim()));
  const cartao = rx => () => { const h = [...document.querySelectorAll('#app h3')].find(e => visto(e) && rx.test(e.innerText)); return h && h.closest('.card'); };

  /* ---------- a noite de exemplo: sempre a mesma, monta de novo a cada passo ---------- */
  let base = null, guardaQuem = null;
  const item = (id, q, quem, op, st) => ({ ...montaItem(S.produtos.find(p => p.id === id), q, { op }), ...(quem ? { quem } : {}), status: st || 'novo' });
  // ontem até esta hora: o mesmo movimento, um pouco menor, para a comparação fazer sentido
  const comOntem = t => { const hj = vendasEntre(ini(0), ini(-1)).filter(v => v.em <= t); S.vendas = S.vendas.filter(v => !(v.em >= ini(1) && v.em <= t - DIA)).concat(hj.slice(0, Math.max(1, hj.length - 1)).map(v => ({ ...v, id: v.id + 'o', em: v.em - DIA, total: Math.round(v.total * 98) / 100, formas: (v.formas || []).map(f => ({ ...f, valor: Math.round(f.valor * 98) / 100 })) }))); };
  let noiteDeExemplo = function () {
    const L = S.loja, t = now(), hoje = PCBar.noite();
    S.mesas.forEach(m => { m.status = 'livre'; m.abertaEm = 0; m.garcom = ''; delete m.couv; }); S.pedidos = []; S.pagamentos = []; S.chamados = [['Ana', 5, 38], ['João', 8, 64], ['Ana', 11, 45], ['Ana', 5, 52], ['João', 2, 81], ['João', 12, 70]].map(([por, mesa, s], i) => { const em = Date.now() - (i * 9 + 14) * 6e4; return { id: 'moa' + i, mesa, tipo: 'garcom', em, por, indo: em + s * 1e3, ini: em + s * 1e3, fim: em + s * 1e3 + 9e4, ok: true }; }); S.rascunhos = {};
    L.respeitarHorario = false; L.pausado = false; S.natal = false; L.natal = false; L.anonovo = false;
    if (!(L.shows || []).some(s => s.d === hoje && +s.couvert)) L.shows = [{ id: 'mo', d: hoje, h: '20:00', nome: 'Voz e violão', couvert: 10 }, ...(L.shows || [])];
    if (vendasEntre(ini(0), ini(-1)).length < 4) try { gerarDemoJa(true); } catch (e) { console.warn(e); }
    comOntem(t);
    let id = 4100; const abre = (n, min, quem, origem, itens) => { const m = mesaByN(n); if (m.status === 'livre') { m.status = 'aberta'; m.abertaEm = t - (min + 12) * 6e4; m.garcom = quem; m.serv = true; } const p = { id: id += 7, tipo: 'mesa', mesa: n, origem, em: t - min * 6e4, itens }; marcaPrevisao(p); p.prometido = Math.max(p.prometido || 0, t + 4 * 6e4); S.pedidos.push(p); };
    abre(2, 26, 'João', 'garçom João', [item('b1', 2, '', ['300 ml'], 'entregue'), item('b12', 1, '', 0, 'entregue')]);
    abre(5, 24, 'Ana', 'cliente', [item('b1', 2, 'Bia', ['Caneca 500 ml'], 'entregue'), item('b3', 1, 'Beto', ['Morango', 'Vodca', 'Normal'], 'entregue')]);
    abre(5, 11, 'Ana', 'garçom Ana', [item('b9', 1, '', 0, 'novo')]);
    abre(8, 7, 'João', 'cliente', [item('b5', 2), item('b10', 1, '', ['Ao ponto'])]);
    abre(11, 3, 'Ana', 'cliente', [item('b2', 3, '', ['300 ml']), item('b14', 1)]);
    abre(12, 38, 'João', 'garçom João', [item('b7', 2, '', 0, 'entregue'), item('b13', 1, '', ['Carne'], 'entregue')]); mesaByN(12).status = 'conta';
    const c = (k, nome, pedidos, pontos, dias, of) => { S.clientes['7490000000' + k] = { nome, pedidos, pontos, ultimo: t - dias * 864e5, consentimento_em: t - 60 * 864e5, ...(of ? { ofertas_em: t - 60 * 864e5 } : {}) }; };
    c(1, 'Marina (exemplo)', 9, 62, 1, 1); c(2, 'Rafael (exemplo)', 6, 41, 3, 1); c(3, 'Dona Célia (exemplo)', 7, 55, 24, 1); c(4, 'Jonas (exemplo)', 3, 18, 31, 1); c(5, 'Tati (exemplo)', 1, 6, 2);
    S.produtos.forEach((p, i) => { p.estoque = [48, 30, null, 22, 18, 15, 24, null, 9, 11, 14, 20, 12, 16, 25, 40, null, 36, 60][i] ?? null; p.minimo = p.estoque == null ? 0 : 6; });
  };
  const volta = () => { S = JSON.parse(base); };
  const cliente = () => { SS.setItem('pc_quem_ok', '1'); LS.setItem('pc_quem', 'Bia'); ui.view = 'cliente'; setMesa(mesaByN(5).codigo); };
  const garcom = (mesa, lancando) => { ui.gar.user = 'Ana'; SS.setItem('pc_gar', 'Ana'); Object.assign(ui.gar, { mesa: mesa || null, lancando: !!lancando, cart: [], quem: '' }); setView('garcom'); };
  const dono = tab => { SS.setItem('pc_dono', '1'); ui.pn.tab = tab; setView('painel'); };
  const couvert = () => { mesaByN(5).couv = { n: 2, v: 10 }; };

  const preco0 = () => document.querySelector('#app td input[type=number]'), PROD = () => [...document.querySelectorAll('#lista .pc')].find(e => visto(e) && e.innerText.includes(S.produtos[0].nome)); // o mesmo produto que mudou de preço: o 1º do cardápio
  const aoPreco = () => { let r = preco0(); while (r && r !== document.body) { r = r.parentElement; if (/auto|scroll/.test(getComputedStyle(r).overflowX)) { r.scrollLeft += preco0().getBoundingClientRect().right - r.getBoundingClientRect().right + 10; return; } } };
  /* ---------- roteiro ---------- */
  let CAPS = ['O cliente na mesa', 'O garçom', 'Bar e cozinha', 'O caixa', 'O dono'];
  let P = [
    { c: 0, t: 'O cardápio abre na mesa', x: 'O cliente aponta a câmera para o código da mesa. Não instala nada.',
      voz: 'Comece pela mesa. O cliente aponta a câmera do celular para o código da mesa, e o cardápio abre na hora, com o filme e a marca do seu bar. Ele não precisa instalar nada.', vai: cliente },
    { c: 0, t: 'Foto e filme de cada produto', x: 'Mudou o tamanho ou a fruta, a foto e o preço mudam junto.',
      voz: 'Cada produto tem foto, e alguns têm filme. O cliente escolhe o tamanho do chopp, ou a fruta da caipirinha, e a foto e o preço mudam na hora.', solto: 1, vai() { cliente(); abrirProd('cli', 'b1', 1); }, ev: [[2.6, 'toca', bt(/^300 ml/, '#mbox')], [5.2, 'faz', () => abrirProd('cli', 'b3', 1)], [6.8, 'toca', bt(/^Morango/, '#mbox')], [7.9, 'faz', () => clearTimeout(window._pmRola) || el('mbox').scrollTo({ top: 0, behavior: calmo() ? 'auto' : 'smooth' })]] },
    { c: 0, t: 'Cada um pede no seu nome', x: 'O pedido chega no caixa e entra na comanda da pessoa.',
      voz: 'Cada pessoa da mesa coloca o próprio nome e envia o pedido. Ele chega no caixa na mesma hora, já separado na comanda dela.', vai() { cliente(); SS.removeItem('pc_quem_ok'); LS.setItem('pc_quem', ''); ui.cli.cart = [montaItem(S.produtos.find(p => p.id === 'b1'), 1, { op: ['300 ml'] }), montaItem(S.produtos.find(p => p.id === 'b12'), 1)]; render(); verCart('cli'); }, min: 11.5,
      ev: [[2.2, 'toca', bt(/Enviar/, '#mbox')], [3.8, 'escreve', '#quemIn', 'Bia'], [5, 'toca', bt(/minha comanda/, '#mbox')], [8.6, 'alvo', () => [...document.querySelectorAll('.npd')].filter(visto).pop()]] },
    { c: 0, t: 'Um toque chama o garçom', x: 'O aviso aparece no celular do garçom, com o número da mesa.',
      voz: 'Precisou de alguma coisa? Um toque chama o garçom. O aviso chega no celular dele com o número da mesa.', vai: cliente, alvo: '.cli>.mbar', ev: [[2.6, 'toca', '.cli>.mbar .btn'], [4.2, 'alvo', '.cli>.mbar']] },
    { c: 0, t: 'Cada um paga a sua parte', x: 'O cliente vê só o que é dele e paga com Pix, sem sair da mesa.',
      voz: 'Na hora da conta, acabou a confusão. Cada um vê a sua parte e paga só o que é seu, com Pix, ali mesmo na mesa. Confirmou, a tela avisa na hora.', vai() { cliente(); contaCliente(5); }, alvo: '#mbox .at-q', min: 14.5, ev: [[3.6, 'toca', '#mbox .at-ok'], [5, 'alvo', '#mbox .qr'], [9.6, 'alvo', null]] },

    { c: 1, k: 'garcom', t: 'Todas as mesas no celular', x: 'Ocupadas, livres, quem está chamando e o que já ficou pronto.',
      voz: 'Este é o aplicativo do garçom. Ele vê todas as mesas, quanto cada uma já consumiu, quem está chamando e o que já ficou pronto.', vai: () => garcom(), alvo: '.gmesas', ev: [[4.6, 'faz', () => { S.chamados.push({ id: 'mo1', mesa: 11, tipo: 'garcom', em: now(), ok: false }); S.pedidos.filter(p => p.mesa === 8)[0].itens[0].status = 'pronto'; save(); }], [4.8, 'alvo', '.gavisos']] },
    { c: 1, t: 'Um chamado, um garçom', x: 'Quem toca em Tô indo assume. O aviso some para os outros.',
      voz: 'Quando um cliente chama, ou toca em pagar, o aviso cai na tela de todos os garçons. Quem toca em, tô indo, assume a mesa, e o aviso some para os outros. Assim não vão dois na mesma mesa, e nenhuma fica esperando.', vai: () => garcom(), min: 13, ev: [[1.2, 'faz', () => { const m = mesaByN(2); S.chamados.push({ id: 'moc' + now(), mesa: 2, tipo: 'conta', forma: 'Cartão', valor: conta(m).resta, em: now(), ok: false }); m.status = 'conta'; save(); }], [2.4, 'alvo', '#atQ .at-cai'], [6.4, 'toca', '#atQ .at-vou'], [8.2, 'alvo', '#mbox .ct-topo'], [10.6, 'faz', () => closeModal()], [10.9, 'alvo', '.at-minha']] },
    { c: 1, t: 'Pedido lançado sem papel', x: 'Escolhe a pessoa, toca no produto e envia.',
      voz: 'Para lançar, ele escolhe de quem é o pedido, toca nos produtos e envia. Sem papel, sem letra ruim, e sem correr até o balcão.', vai: () => garcom(5, 1), min: 11, ev: [[1.8, 'toca', bt(/^Beto$/)], [3.6, 'toca', bt(/^Mojito/)], [5.2, 'toca', bt(/^Adicionar ·/, '#mbox')], [6.8, 'toca', bt(/Ver meu pedido|Ver pedido/)], [8.4, 'toca', bt(/Enviar/, '#mbox')]] },
    { c: 1, t: 'Couvert e conta por pessoa', x: 'Conta só quem aceitou. A conta de cada um já sai pronta.',
      voz: 'Tem música ao vivo? O couvert entra com um toque, só para quem aceitou. E a conta de cada pessoa já sai pronta.', vai: () => garcom(5), alvo: '.bcv', ev: [[2.6, 'toca', '.bcv [aria-label="Mais uma pessoa"]'], [3.9, 'toca', '.bcv [aria-label="Mais uma pessoa"]'], [5.6, 'alvo', '.gpn .ct-box']] },
    { c: 1, t: 'Pagou, alguém vai agradecer', x: 'O garçom chega sabendo o nome, o valor e a forma de pagamento.',
      voz: 'Quando o cliente paga, o aplicativo pede para o garçom passar na mesa e agradecer. Ele já chega sabendo o nome, quanto a pessoa pagou, e como pagou.', vai() { S.chamados.forEach(c => { c.ok = true; }); garcom(); }, min: 11.5, ev: [[1, 'faz', () => { S.pagamentos.push({ id: 'mog' + now(), mesa: 5, quem: 'Bia', valor: PCBar.porPessoa(mesaByN(5)).l.find(x => x.quem === 'Bia').falta, forma: 'Pix', por: 'cliente', em: now() }); save(); }], [2.2, 'alvo', '#atQ .at-cai'], [4.8, 'toca', '#atQ .at-vou'], [6.6, 'alvo', '#mbox .ct-topo'], [8.6, 'alvo', '#mbox .ct-box']] },
    { c: 1, t: 'Quem já pagou aparece na hora', x: 'Mesa paga fica verde. Ninguém sai devendo, ninguém é cobrado duas vezes.',
      voz: 'E o garçom sempre sabe quem já pagou. Pagou no caixa ou no celular, a mesa fica verde na hora, com o nome de quem pagou. Assim ninguém sai sem pagar, e ninguém é cobrado duas vezes.', vai() { const pg = (n, v, quem, forma, por) => S.pagamentos.push({ id: 'mop' + n, mesa: n, valor: v, forma, ...(quem ? { quem } : {}), por, em: now() - 9e4 }); pg(5, PCBar.porPessoa(mesaByN(5)).l.find(x => x.quem === 'Bia').falta, 'Bia', 'Pix', 'cliente'); pg(12, conta(mesaByN(12)).resta, '', 'Dinheiro', 'Caixa'); garcom(); save(); }, alvo: '.gavisos', ev: [[3.4, 'alvo', '.gm.ct-paga'], [6, 'toca', '.gav-it.ct-paga .btn'], [7.6, 'alvo', '#mbox .ct-box']] },

    { c: 2, k: 'cozinha', t: 'Na cozinha, só uma televisão', x: 'O mais antigo primeiro, com o tempo de espera de cada um.',
      voz: 'Na cozinha, basta uma televisão. Os pedidos aceitos aparecem sozinhos, o mais antigo primeiro, com o tempo de cada um. Passou de dez minutos, fica amarelo. Passou de vinte, vermelho.', vai() { ui.coz.setor = 'todos'; ui.coz.tv = 1; setView('cozinha'); }, alvo: '.kc' },
    { c: 2, t: 'Quem comanda é o caixa', x: 'Aceita o pedido, dá o pronto, e o garçom e o cliente ficam sabendo.',
      voz: 'Quem comanda é o caixa. Chegou pedido do cliente, toca em aceitar, e ele aparece na televisão. Saiu da cozinha, toca em pronto, e o garçom e o cliente ficam sabendo na mesma hora, sem ninguém gritar.', vai() { S.pedidos = S.pedidos.filter(p => p.id !== 4990); S.pedidos.push({ id: 4990, tipo: 'mesa', mesa: 5, origem: 'cliente', em: now() - 2e4, itens: [{ ...montaItem(S.produtos.find(p => p.id === 'b12'), 1), status: 'novo', quem: 'Bia' }] }); ui.cx.sel = null; ui.cx.aba = 'pedidos'; ui.atd.on = false; setView('caixa'); }, alvo: '.cmc.nv', ev: [[3.2, 'toca', bt(/^Aceitar$/, '.cmc')], [5, 'alvo', cartao(/^Na cozinha$/)], [7.4, 'toca', bt(/^(Tudo pronto|Pronto)$/, '.cmc .row')]] },

    { c: 3, k: 'caixa', t: 'A conta já chega somada', x: 'Consumo, serviço e couvert, sem fazer conta na mão.',
      voz: 'No caixa, a conta já chega somada: o que consumiu, os dez por cento e o couvert. Ninguém faz conta na mão, e nada fica esquecido.', vai() { couvert(); ui.cx.sel = 'm5'; ui.cx.aba = ''; ui.cx.div = 1; ui.atd.on = false; setView('caixa'); }, alvo: () => [...document.querySelectorAll('.cols .tot.big')].find(visto), ev: [[5.4, 'alvo', '.cols .ct-box']] },
    { c: 3, t: 'Pix, cartão ou dinheiro', x: 'No dinheiro, o troco aparece calculado. Dá para receber de cada um.',
      voz: 'Recebe em Pix, cartão ou dinheiro, com o troco já calculado. Dá para receber a conta inteira ou só a parte de cada um, e imprimir se quiser.', vai() { couvert(); ui.cx.sel = 'm5'; ui.cx.aba = ''; ui.cx.div = 1; ui.atd.on = false; setView('caixa'); }, alvo: '#cxv', ev: [[2.6, 'toca', bt(/^Dinheiro$/)], [4.8, 'toca', () => [...document.querySelectorAll('#mbox button')].filter(e => visto(e) && /^R\$/.test(e.innerText)).pop()]] },
    { c: 3, t: 'O dia fechado em um toque', x: 'Quantas vendas, quanto entrou em cada forma e o total.',
      voz: 'No fim da noite, um toque fecha o dia: quantas vendas, quanto entrou em cada forma de pagamento, e o total.', vai() { ui.cx.sel = null; ui.atd.on = false; setView('caixa'); }, ev: [[1.8, 'toca', bt(/Fechamento do dia/)]] },

    { c: 4, k: 'inicio', t: 'O bar no seu celular', x: 'Vendas de hoje, comparação com ontem e o que está acontecendo agora.',
      voz: 'E você, que é o dono, acompanha tudo do celular, mesmo longe do bar: quanto vendeu hoje, a comparação com ontem, e quantas mesas estão ocupadas agora.', vai: () => dono('inicio'), alvo: '.kgrid', ev: [[6.4, 'alvo', '.atal']] },
    { c: 4, k: 'relatorios', t: 'Relatórios sem planilha', x: 'O que mais vende, os melhores horários e quem mais atendeu.',
      voz: 'Nos relatórios você vê o que mais vende, os melhores dias e horários, e quanto entrou em cada período. Sem planilha.', vai: () => dono('relatorios'), alvo: cartao(/^Faturamento por/), ev: [[4.6, 'alvo', cartao(/^Produtos/)]] },
    { c: 4, k: 'cardapio', t: 'Mudou o preço? Muda uma vez', x: 'Vale na hora no cardápio, no garçom e no caixa.',
      voz: 'Mudou o preço, ou acabou um produto? Você altera uma vez aqui, e vale na hora para o cliente, para o garçom e para o caixa.', vai() { dono('cardapio'); aoPreco(); setTimeout(aoPreco, 120); }, alvo: () => preco0(), min: 11,
      ev: [[2.4, 'toca', () => preco0()], [3.1, 'escreve', () => preco0(), '10.90'], [4.6, 'faz', () => { const i = preco0(); i.value = '10.90'; i.dispatchEvent(new Event('change')); aoPreco(); }], [5.8, 'faz', () => { cliente(); const a = acha(PROD); a && a.scrollIntoView({ block: 'center', behavior: 'instant' }); }], [6, 'alvo', () => acha(PROD)]] },
    { c: 4, k: 'estoque', t: 'O estoque baixa sozinho', x: 'Cada venda dá baixa, e o sistema avisa antes de acabar.',
      voz: 'O estoque dá baixa sozinho a cada venda, e o sistema avisa antes de faltar.', vai: () => dono('estoque'), alvo: '#app table tr:nth-child(2)' },
    { c: 4, k: 'loja', t: 'Happy hour automático', x: 'Você marca os dias e o horário. O preço muda e volta sozinho.',
      voz: 'O happy hour também é automático. Você marca os dias e o horário, e o preço muda e volta sozinho no cardápio e no caixa. Ninguém precisa lembrar.', vai: () => dono('loja'), alvo: cartao(/^Happy hour/) },
    { c: 4, t: 'O show já sai no cardápio', x: 'Quem vai tocar, o horário e o couvert, avisados antes.',
      voz: 'Marcou um show? Ele aparece no cardápio na mesma hora, com o dia, o horário e o valor do couvert. O cliente já chega sabendo.', vai: () => dono('loja'), alvo: cartao(/^Shows/), ev: [[4.4, 'faz', cliente], [4.6, 'alvo', '.bsh']] },
    { c: 4, k: 'clientes', t: 'Cliente que volta', x: 'Veja quem sumiu e chame de volta pelo WhatsApp. Só recebe quem autorizou.',
      voz: 'O sistema também mostra quem é fiel e quem sumiu. Você manda uma oferta pelo WhatsApp para chamar de volta, só para quem autorizou receber.', vai: () => dono('clientes'), ev: [[2.4, 'toca', bt(/^Sumidos/)]] },
    { c: 4, t: 'Ligue só o que você usa', x: 'Cada função tem um botão. Precisa de outra? A HR Smart faz.',
      voz: 'E o sistema fica do seu jeito. Você liga só o que usa, e desliga o resto. Precisa de alguma coisa diferente? É só pedir, que a gente faz.', vai: () => dono('loja'), alvo: () => { const f = [...document.querySelectorAll('.fn')].find(visto); return f && f.closest('.card') || f; } }];
  let FALA_FIM = 'Esse é o sistema do seu bar: da mesa até o caixa, tudo no mesmo lugar. Agora é com você. Toque em qualquer tela e teste à vontade.';

  let CAPA = { foto: 'fotos/bar/filme.webp', filme: 'filme', texto: 'Veja uma noite inteira no seu bar com o sistema: a mesa, o garçom, a cozinha, o caixa e o dono.', fimFoto: 'fotos/bar/brinde.webp', fimFilme: 'brinde', fim: 'Pronto para a próxima noite', fimTexto: 'Da mesa até o caixa, tudo no mesmo lugar. Toque em qualquer tela e teste à vontade.', quero: 'Quero no meu bar', zap: n => `Vi a apresentação do sistema do ${n} e quero usar no meu bar.` };
  // outro tipo de loja com marca própria traz o seu roteiro (mostra-pizza.js); o motor é o mesmo
  const ROT = window.PCRoteiros && window.MARCA_LOJA && PCRoteiros[window.PC_RAMO];
  if (ROT) { const r = ROT({ el, visto, acha, bt, cartao, dono, garcom, comOntem, calmo }); P = r.P; CAPS = r.CAPS; FALA_FIM = r.FALA_FIM; CAPA = r.CAPA; noiteDeExemplo = r.noite; }

  /* ---------- motor ---------- */
  let n = -1, t = 0, feitos = 0, pausado = false, relogio = 0, alvo = null, falou = false, falouEm = 0, tela = '', lista = false, antesT = 0;
  const aberta = () => n >= 0;
  const ligada = () => window.HRVoz && HRVoz.ligada();
  const leitura = p => Math.max(6, (p.t.length + p.x.length) / 13 + 2.5);
  function altura() { const c = el('mo'); const h = c ? c.offsetHeight : 0; const R = document.documentElement.style; R.setProperty('--mo-h', (innerWidth < 900 ? h : 0) + 'px'); R.setProperty('--mo-vh', innerHeight + 'px'); }
  // até onde dá para ver: o cartão da apresentação e, dentro da janela, a barra presa embaixo (Adicionar, Confirmar)
  function chaoDe(a) { let y = innerWidth < 900 ? (innerHeight - el('mo').offsetHeight) : innerHeight; const m = a.closest('#mbox'); if (m) { y = Math.min(y, m.getBoundingClientRect().bottom); m.querySelectorAll('.qtdrow,.ck-pe').forEach(b => { if (visto(b) && !b.contains(a)) y = Math.min(y, b.getBoundingClientRect().top); }); } else if (a.closest('.mt-meio')) y = Math.min(y, a.closest('.mt').querySelector('.mt-pe').getBoundingClientRect().top); else document.querySelectorAll('.cartbar .btn').forEach(b => { if (visto(b) && !b.contains(a)) y = Math.min(y, b.getBoundingClientRect().top); }); return y; }
  const topoDe = a => { const m = a.closest('#mbox,.mt-meio'); if (m) return Math.max(0, m.getBoundingClientRect().top); const c = [...document.querySelectorAll('.cli .chips')].find(x => visto(x) && getComputedStyle(x).position === 'sticky' && !x.contains(a)); return c && c.getBoundingClientRect().top <= 2 ? c.getBoundingClientRect().bottom : 0; };
  function rola() {
    const a = alvo && acha(alvo); if (!a || getComputedStyle(a).position === 'fixed') return; const m = a.closest('#mbox,.mt-meio'), r = a.getBoundingClientRect(), chao = chaoDe(a), topo = topoDe(a) + (innerWidth < 900 ? 14 : 40), livre = chao - topo;
    const quer = r.height < livre - 24 ? topo + (livre - r.height) / 2 : topo, d = r.top - quer; if (Math.abs(d) < 24) return;
    (m || window).scrollBy({ top: d, behavior: calmo() ? 'auto' : 'smooth' });
  }
  function foca() {
    const f = el('mo-foco'); if (!f) return; const a = alvo && acha(alvo), r = a && a.getBoundingClientRect(); if (!r || r.bottom < 0 || r.top > innerHeight) { f.className = ''; return; }
    const m = 6, x = Math.max(4, r.left - m), y = Math.max(4, r.top - m), chao = innerWidth < 900 ? (innerHeight - el('mo').offsetHeight) - 6 : innerHeight - 4;
    f.style.cssText = `left:${x}px;top:${y}px;width:${Math.min(innerWidth - 4, r.right + m) - x}px;height:${Math.max(0, Math.min(chao, r.bottom + m) - y)}px`; f.className = 'on';
  }
  function dedo(a, depois) {
    const d = el('mo-dedo'), r = a.getBoundingClientRect(), vez = n; if (calmo()) return depois();
    d.style.transform = `translate(${r.left + Math.min(r.width / 2, 200)}px,${r.top + Math.min(r.height / 2, 60)}px)`; d.className = 'on';
    setTimeout(() => { if (vez !== n) return; d.className = 'on bate'; setTimeout(() => { if (vez === n) depois(); setTimeout(() => { if (vez === n) d.className = ''; }, 260); }, 170); }, 480);
  }
  function acao(e) {
    const [, q, a, v] = e;
    if (q === 'faz') return a(); if (q === 'alvo') { alvo = a; setTimeout(rola, 60); setTimeout(rola, 800); return; }
    const x = acha(a); if (!x) return console.warn('apresentação: não achei', P[n].t, e[0]);
    if (q === 'escreve') { x.value = ''; let i = 0; const vez = n, f = () => { if (vez !== n || i >= v.length) return; x.value += v[i++]; setTimeout(f, 130); }; return f(); }
    alvo = null; x.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    // traz o botão inteiro (e as opções em volta) para a parte livre antes de tocar
    const m = x.closest('#mbox,.mt-meio') || window, grupo = x.closest('#mbox .grp') || x, chao = chaoDe(x), topo = topoDe(x) + 8, g = grupo.getBoundingClientRect(), r = x.getBoundingClientRect(), alvoR = g.height < chao - topo - 16 ? g : r;
    if (alvoR.bottom > chao - 10) m.scrollBy({ top: alvoR.bottom - chao + 18, behavior: 'instant' }); else if (alvoR.top < topo) m.scrollBy({ top: alvoR.top - topo - 8, behavior: 'instant' });
    { const q = x.getBoundingClientRect(), v = document.elementsFromPoint(q.left + q.width / 2, q.top + q.height / 2).find(e => !e.closest('#mo-foco,#mo-dedo')); if (!v || !(x.contains(v) || v.contains(x) && !v.matches('.qtdrow,.ck-pe'))  || q.bottom > chaoDe(x) + 1) console.warn('apresentação: escondido', P[n].t, e[0], v && v.className); }
    dedo(x, () => { const y = acha(a) || x; y.click(); document.querySelectorAll('#mbox input').forEach(i => i.setAttribute('inputmode', 'none')); });   // o teclado do celular não abre sozinho
  }
  function bate() {
    if (!aberta()) return; const agora = performance.now(), dt = Math.min(.4, (agora - antesT) / 1000); antesT = agora; foca(); if (pausado || document.hidden) return; t += dt; const p = P[n];
    while (p.ev && feitos < p.ev.length && t >= p.ev[feitos][0]) { const e = p.ev[feitos++]; try { acao(e); } catch (x) { console.warn('apresentação', x); } }
    const v = ligada() && HRVoz.estado ? HRVoz.estado() : null; if (v && v.t > 0) falou = true; if (falou && !falouEm && (!v || v.fim)) falouEm = t;
    const ultima = p.ev && p.ev.length ? p.ev[p.ev.length - 1][0] + 2.2 : 0, dur = Math.max(p.min || 0, ultima, falou ? (falouEm || (v && v.d ? v.d : 99)) + .9 : leitura(p) + (ligada() ? 1.5 : 0));
    const b = document.querySelector('#mo .mo-seg i.agora'); if (b) b.style.setProperty('--p', Math.min(1, t / dur));
    if (t >= dur && (!falou || falouEm)) n < P.length - 1 ? passo(n + 1) : fim();
  }
  function desenha() {
    const p = P[n], c = el('mo'); if (!p || !c) return; const doCap = P.map((x, i) => [x, i]).filter(([x]) => x.c === p.c);
    c.innerHTML = `<div class="mo-seg" aria-hidden="true">${doCap.map(([, i]) => `<i class="${i < n ? 'foi' : i === n ? 'agora' : ''}"></i>`).join('')}</div>
      <div class="mo-cab"><button type="button" class="mo-cap" data-m="lista" aria-expanded="${lista}"><small>Capítulo ${p.c + 1} de ${CAPS.length}</small><b>${CAPS[p.c]}</b></button>${window.HRVoz ? HRVoz.botao() : ''}<button type="button" class="mo-ic" data-m="x" aria-label="Fechar a apresentação"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      ${lista ? `<div class="mo-lista">${CAPS.map((x, i) => `<button type="button" data-c="${i}" ${i === p.c ? 'aria-current="true"' : ''}><span>${i + 1}</span>${x}</button>`).join('')}</div>` : `<div class="mo-tx" aria-live="polite"><h3>${p.t}</h3><p>${p.x}</p></div>
      <div class="mo-bts"><button type="button" data-m="ant" ${n ? '' : 'disabled'}>Voltar</button><button type="button" data-m="pausa">${pausado ? 'Continuar' : 'Pausar'}</button><button type="button" class="pri" data-m="prox">${n === P.length - 1 ? 'Terminar' : 'Próximo'}</button></div>`}`;
    altura();
  }
  function passo(i) {
    const p = P[n = i]; t = 0; feitos = 0; falou = false; falouEm = 0; lista = false; alvo = null; antesT = performance.now(); el('mo-dedo').className = '';
    document.querySelectorAll('.bbr,.vit,#barAb').forEach(e => e.remove()); el('toast')?.classList.remove('on'); window.PCMonte?.fechar(true); closeModal(); volta(); desenha();
    document.documentElement.classList.toggle('mo-solto', !!p.solto); try { p.vai(); } catch (e) { console.warn('apresentação', p.t, e); }
    if (ligada()) HRVoz.dizer(p.voz); setTimeout(() => { if (n !== i) return; if (!alvo && p.alvo && !feitos) alvo = p.alvo; altura(); rola(); }, 260); setTimeout(() => { if (n === i && t < 2) rola(); }, 1100);
  }
  function pausa(v) { pausado = v; window.HRVoz?.pausar?.(v); desenha(); }
  function comeca(i) {
    window.HRVoz?.destrava?.(); capaFora(); if (typeof fimTour === 'function' && ui.tour != null) fimTour(); window._tourOn = true; pausado = false;
    if (!base) { guardaQuem = [LS.getItem('pc_quem'), SS.getItem('pc_quem_ok')]; } noiteDeExemplo(); base = JSON.stringify(S);
    if (!el('mo')) { document.body.insertAdjacentHTML('beforeend', '<div id="mo-foco"></div><div id="mo-dedo"><i></i></div><section id="mo" role="dialog" aria-label="Apresentação"></section>'); el('mo').onclick = toque; }
    document.documentElement.classList.add('mo-on'); clearInterval(relogio); relogio = setInterval(bate, 100); passo(i || 0);
  }
  function toque(e) {
    const b = e.target.closest('button'); if (!b) return; const m = b.dataset.m; if (b.dataset.c) { pausado = false; return passo(P.findIndex(p => p.c === +b.dataset.c)); }
    if (m === 'x') return sai(); if (m === 'ant' && n) return passo(n - 1); if (m === 'prox') { if (pausado) pausado = false; return n < P.length - 1 ? passo(n + 1) : fim(); } if (m === 'pausa') return pausa(!pausado); if (m === 'lista') { lista = !lista; desenha(); }
  }
  function sai() {
    clearInterval(relogio); n = -1; window.HRVoz?.parar(); ['mo', 'mo-foco', 'mo-dedo'].forEach(i => el(i)?.remove()); document.documentElement.classList.remove('mo-on'); window._tourOn = false; window.PCMonte?.fechar(true); closeModal(); if (base) volta();
    if (guardaQuem) { const [q, o] = guardaQuem; q == null ? LS.removeItem('pc_quem') : LS.setItem('pc_quem', q); o == null ? SS.removeItem('pc_quem_ok') : SS.setItem('pc_quem_ok', o); guardaQuem = null; } base = null; ui.gar.mesa = null; ui.gar.lancando = false; save(); scrollTo(0, 0);
  }

  /* ---------- capa e final ---------- */
  function capa(final) {
    capaFora(); const d = document.createElement('div'), lg = im('logo'); d.id = 'mo-capa'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Apresentação do sistema');
    d.innerHTML = `<div class="mo-filme${(final ? CAPA.fimFilme : CAPA.filme) ? '' : ' mo-foto'}"><span class="bfm"${(final ? CAPA.fimFilme : CAPA.filme) ? ` data-filme="${final ? CAPA.fimFilme : CAPA.filme}"` : ''}><img src="${final ? CAPA.fimFoto : CAPA.foto}" alt=""></span></div><div class="mo-capa-in">${lg ? `<img src="${esc(lg)}" alt="">` : ''}
      <h2>${final ? CAPA.fim : esc(S.loja.nome)}</h2><p>${final ? CAPA.fimTexto : CAPA.texto}</p>
      <button type="button" class="pri" data-k="${final ? 'x' : 'ir'}">${final ? 'Testar o sistema' : 'Começar a apresentação'}</button>${final ? `<a class="mo-zap" target="_blank" rel="noopener" href="${zap()}">${CAPA.quero}</a>` : ''}<button type="button" data-k="${final ? 'ir' : 'x'}">${final ? 'Ver de novo' : 'Explorar sozinho'}</button>${final ? '' : '<small>Cerca de 4 minutos, com voz. Dá para pausar e pular.</small>'}</div>`;
    d.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; if (k === 'ir') comeca(0); else { capaFora(); window.HRVoz?.parar(); } }; document.body.append(d); setTimeout(() => d.querySelector('.pri')?.focus({ preventScroll: true }), 80);
  }
  // WhatsApp da HR Smart: vem no link (?w=55...), como no site; sem número, a pessoa escolhe a conversa
  const zap = () => { const w = (new URLSearchParams(location.search).get('w') || '').replace(/\D/g, ''); return `https://wa.me/${/^\d{12,13}$/.test(w) ? w : ''}?text=${encodeURIComponent(CAPA.zap(S.loja.nome))}`; };
  const capaFora = () => el('mo-capa')?.remove();
  function fim() { sai(); dono('inicio'); capa(true); if (ligada()) HRVoz.dizer(FALA_FIM); }

  addEventListener('resize', () => { if (aberta()) { altura(); rola(); } });
  addEventListener('keydown', e => { if (!aberta() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return; const k = { ArrowRight: 'prox', ArrowLeft: 'ant', ' ': 'pausa', Escape: 'x' }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); document.querySelector(`#mo [data-m="${k}"]`)?.click(); } }, true);
  document.addEventListener('visibilitychange', () => { if (aberta() && document.hidden && !pausado) pausa(true); });
  const vale = () => typeof DEMO_PC !== 'undefined' && DEMO_PC && !SO_CARDAPIO && (!!ROT || !!window.PCBar && PCBar.bar());
  window.PCMostra = { vale, capa, comeca, sai, passos: P, noite: () => noiteDeExemplo(), falas: () => [...P.map(p => p.voz), FALA_FIM], aberta, onde: () => n, tem: k => vale() && P.some(p => p.k === k), abre: k => comeca(P.findIndex(p => p.k === k)),
    convite() { if (!vale() || SS.getItem('pc_mostra_ok')) return; SS.setItem('pc_mostra_ok', '1'); capa(); } };
})();
