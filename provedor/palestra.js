/* Apresentação completa com voz: o sistema se explica sozinho, do começo ao fim, mexendo nas telas de verdade da demonstração.
   Só na demonstração. Anda quando a voz termina; sem voz, pelo tamanho do texto. No fim os dados de exemplo voltam a ser os de antes.
   Falas gravadas: midia/roteiro-provedor.json (mudou uma fala, rode testes/provedor-palestra.py --roteiro e grave de novo). Abre direto em #/apresentar. */
(function () {
  'use strict';
  const { S, LD, G, I, U, L, x, fecha, render, ir, $ } = window.PROV, V = window.HRVoz, nome = x(L.nome);
  const vai = (r, f) => () => { fecha(); if (location.hash !== '#/' + r) { location.hash = '#/' + r; } render(1); scrollTo(0, 0); f?.(); };
  const slide = (t, x2, l = [], mal) => ({ t, x2, l, mal });
  const CENAS = [
    { r: 1, c: 'Abertura', s: slide(`O sistema da ${nome}`, 'Cobrança, rede, técnico e cliente no mesmo lugar'), f: `Olá! Este sistema foi feito para provedor de internet, e já está com a cara da ${L.nome}. Em poucos minutos, você vai ver como fica o seu dia com ele.` },
    { c: 'Abertura', s: slide('O que toma o seu tempo hoje', '', ['Cobrar cliente por cliente', 'Procurar Pix no extrato', 'Cortar e religar na mão', 'Atender quem ficou sem internet'], 1), f: 'Todo provedor conhece essa rotina: cobrar cliente por cliente, procurar Pix no extrato, cortar, religar, e o telefone tocando quando a internet para. Vamos ver como cada parte fica mais leve.' },
    { r: 1, c: 'O seu dia', t: 'Tudo numa tela', a: '.g4', v: vai('p/inicio'), f: 'Você abre e já sabe como está o provedor: quantos clientes estão ativos, quanto entrou, quanto está atrasado e as visitas de hoje.' },
    { c: 'O seu dia', t: 'Pergunte e ele responde', a: '#resp', v: vai('p/inicio', () => S.perg({ v: 'Quem mais me deve?' })), f: 'Quer saber quem mais deve? É só perguntar, escrevendo ou falando. A resposta sai na hora, sem procurar em lista nenhuma.' },
    { r: 1, c: 'Cobrança', t: 'Quem está atrasado', a: 'main table, [data-cob]', v: vai('p/cobrancas', () => { U.perg = ''; U.cob = 'atrasados'; render(1); }), f: 'Aqui estão os atrasados, do mais antigo para o mais novo. Você toca em cobrar, e a mensagem já sai escrita para o WhatsApp, com o valor e o Pix.' },
    { c: 'Cobrança', t: 'O aviso de 15 dias', a: '[data-cob] .pg, main table .pg', v: vai('p/cobrancas'), f: 'O sistema conta os 15 dias do aviso sozinho. Antes desse prazo, o botão de suspender nem aparece. Assim ninguém é cortado antes da hora.' },
    { r: 1, c: 'Cobrança', t: 'Do atraso à internet de volta', a: '.mo', v: vai('p/mostra', () => S.mocomeca()), ate: () => U.mo.i >= 6 && !U.mo.on, f: 'Agora, a história inteira. A fatura venceu, e o cliente recebe a cobrança com o Pix. Passou o prazo do aviso, a internet é pausada. Ele paga pelo celular, o banco avisa, a baixa entra, e a internet volta. No fim, sai a nota fiscal. Ninguém do escritório precisou parar o que estava fazendo.' },
    { r: 1, c: 'Cobrança', t: 'O Pix encontra a fatura', a: '.chg, main .c', v: vai('p/chegou', () => setTimeout(() => ativo && S.chchega?.({}), 2600)), f: 'Cada Pix que chega procura a fatura certa. O que bate, recebe baixa. Se o nome ou o valor for diferente, ele separa para você decidir. O dinheiro cai direto na sua conta.' },
    { c: 'Cobrança', t: 'Cortar e religar', a: '.dois', v: vai('p/corte'), f: 'Cortar e religar fica num toque, na mesma tela. E, se você quiser, o sistema faz isso sozinho depois do prazo. A ligação com o seu equipamento é feita na instalação.' },
    { c: 'Cobrança', t: 'As notas do mês', a: '#nfr', v: vai('p/notas', () => setTimeout(() => ativo && S.nftodas(), 1800)), f: 'As notas do mês inteiro saem de uma vez, e cada cliente recebe a dele. Essa parte é ligada depois, com os dados fiscais da empresa.' },
    { r: 1, c: 'Rede', t: 'A sua rede ao vivo', a: '', v: vai('v'), f: 'Esta é a sua rede ao vivo. Cada ponto é a casa de um cliente, e a luz mostra por onde a fibra passa. Dá para deixar numa televisão no escritório.' },
    { r: 1, c: 'Rede', t: 'Rompeu a fibra', a: '', v: () => { if (location.hash !== '#/v') vai('v')(); setTimeout(() => ativo && S.rompe(), 500); }, f: 'Rompeu a fibra? O mapa mostra entre quais caixas foi o problema. Os clientes daquele trecho são avisados, com a previsão de volta, e o técnico mais perto já recebe o lugar no celular.' },
    { c: 'Rede', t: 'Portas livres em cada caixa', a: '.mp', v: () => { if (location.hash === '#/v') S.emenda(); U.rd = 'caixas'; vai('p/rede')(); }, f: 'Cada caixa mostra quantas portas ainda estão livres. Antes de vender, você já sabe se dá para instalar naquela rua.' },
    { c: 'Rede', t: 'Antes de o cliente reclamar', a: '#sinais .c', v: vai('p/cuidar'), f: 'Vários clientes piorando na mesma caixa? O sistema percebe e aponta a caixa, antes de o telefone tocar. Ele também mostra quem está pensando em cancelar, para você ligar primeiro.' },
    { r: 1, c: 'Equipe', t: 'As visitas do dia', a: '.qd, main .lst, main .c', v: vai('p/chamados'), f: 'As visitas ficam num quadro. Você escolhe o técnico e a hora, e muda de um para outro arrastando.' },
    { r: 1, c: 'Equipe', t: 'O técnico no celular', a: 'main .c', v: vai('t'), f: 'O técnico recebe tudo no celular: endereço, rota, passo a passo, material usado, foto e assinatura do cliente. Nada de papel.' },
    { r: 1, c: 'Cliente', t: 'O cliente se resolve sozinho', a: '#fat', v: vai('c'), f: 'O seu cliente também ganha uma página só dele. Ele vê a fatura, paga com Pix e recebe ajuda quando a internet para. É menos gente ligando para pedir segunda via.' },
    { c: 'Cliente', t: 'Uma atendente que não dorme', a: 'main .g3, main .c', v: vai('p/atendente'), f: 'Se você quiser ir além, tem a atendente com inteligência artificial. Ela responde no WhatsApp a qualquer hora, manda a fatura e abre chamado. Quando precisa de uma pessoa, passa a conversa com o resumo.' },
    { c: 'Cliente', t: 'Cliente novo pelo site', a: '#bairros', v: vai('s'), f: 'E quem ainda não é cliente entra no seu site, vê se a fibra chega no bairro, escolhe o plano e pede a instalação. O pedido cai direto nos chamados.' },
    { r: 1, c: 'Resultado', t: 'Quanto sobrou no mês', a: '#lucro', v: vai('p/resultado'), f: 'No fim do mês, você vê o que entrou, o que saiu, quanto sobrou e por que alguém cancelou.' },
    { c: 'Resultado', t: 'Onde crescer', a: '#cresce, main .g2', v: vai('p/crescer'), f: 'E ele mostra onde crescer: bairros com porta livre, e clientes que já usam quase tudo do plano e podem subir de velocidade.' },
    { c: 'Resultado', t: 'Cada um vê só a sua parte', a: 'main .c', v: vai('p/equipe'), f: 'Cada pessoa da equipe entra com o próprio acesso e vê só o que precisa. O que alguém muda fica no histórico, com nome e hora.' },
    { c: 'Começar', s: slide('No celular e no computador', '', ['O mesmo sistema em todos os aparelhos', 'Abre mesmo sem internet', 'Cópia dos seus dados quando quiser']), f: 'Funciona no celular e no computador. Se a internet cair, ele continua abrindo, e envia o que você fez quando ela voltar. E os dados são seus: você baixa uma cópia quando quiser.' },
    { r: 1, c: 'Começar', s: slide('Como a gente começa', '', ['Trazemos os seus clientes', 'Ligamos o Pix na sua conta', 'Vemos a ligação com o sistema que você já usa', 'Treinamos a equipe']), f: 'Para começar é simples. Nós trazemos os seus clientes, ligamos o Pix na sua conta, vemos como conversar com o sistema que você já usa, e treinamos a sua equipe.' },
    { r: 1, c: 'Começar', s: slide('Agora é a sua vez', 'Mexa à vontade: os dados são de exemplo'), fim: 1, f: 'Agora é a sua vez. Mexa à vontade, e pergunte ao Hangel, da HR Smart, o que você quiser saber.', voz: 'Agora é a sua vez. Mexa à vontade, e pergunte ao Rangel, da H R Smart, o que você quiser saber.' },
  ];
  const fala = c => c.voz || c.f; let ativo = 0, n = 0, l = CENAS, passo = 0, t0 = 0, usado = 0, parado = 0, copia = null, el = null, repetir = 0;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, mudaA = () => document.querySelectorAll('.pa-alvo').forEach(e => e.classList.remove('pa-alvo'));
  const Ic = { ant: '<path d="M14.500 6l-6 6 6 6"/>', prox: '<path d="M9.500 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', play: G.play, pausa: G.pausa2 }, caps = () => [...new Set(l.map(c => c.c))];
  function aponta() { mudaA(); const c = l[n]; if (!c.a) return; const a = c.a.split(',').map(q => [...document.querySelectorAll(q.trim())].find(e => e.getClientRects().length)).find(Boolean); if (!a) return; a.classList.add('pa-alvo'); const r = a.getBoundingClientRect(), bx = $('#pal .pa-b')?.getBoundingClientRect().top || innerHeight, cima = 78; if (r.top < cima || r.bottom > bx - 12) scrollTo({ top: Math.max(0, scrollY + r.top - Math.max(cima, (bx + cima - r.height) / 2)), behavior: calmo ? 'auto' : 'smooth' }); }
  function pinta() {
    const c = l[n], cp = caps(), i = cp.indexOf(c.c), s = c.s; el.classList.toggle('cheia', !!s);
    el.innerHTML = `${s ? `<div class="pa-s" ${calmo ? '' : 'data-anda'}><img src="${L.logo}" alt=""><h1>${s.t}</h1>${s.x2 ? `<p>${s.x2}</p>` : ''}${s.l.length ? `<ul>${s.l.map((q, k) => `<li style="--i:${k}">${s.mal ? '<i></i>' : I(G.ok)}<span>${q}</span></li>`).join('')}</ul>` : ''}${c.fim ? `<div class="pa-f"><button class="b p" data-pa="x">Mexer no sistema</button><button class="b" data-pa="de0">Ver de novo</button></div>` : ''}</div>` : ''}
      <div class="pa-b"><div class="pa-c">${cp.map((q, k) => `<button data-pa="cap" data-n="${l.findIndex(z => z.c === q)}" class="${k === i ? 'on' : k < i ? 'ja' : ''}" ${k === i ? 'aria-current="step"' : ''}>${q}</button>`).join('')}</div>
      <div class="pa-l"><div class="pa-t" aria-live="polite">${s ? '' : `<b>${c.t}</b>`}<p>${x(c.f)}</p></div><div class="pa-k">${V.botao()}<button data-pa="ant" aria-label="Voltar" ${n ? '' : 'disabled data-porque="Esta é a primeira parte"'}>${I(Ic.ant)}</button><button data-pa="play" class="pp" aria-label="${parado ? 'Continuar' : 'Pausar'}">${I(parado ? Ic.play : Ic.pausa)}</button><button data-pa="prox" aria-label="Avançar" ${c.fim ? 'disabled data-porque="Esta é a última parte"' : ''}>${I(Ic.prox)}</button><button data-pa="x" aria-label="Sair da apresentação">${I(Ic.x)}</button></div></div>
      <div class="pa-p"><i style="width:${(n + 1) / l.length * 100}%"></i></div></div>`;
    { const o = el.querySelector('.pa-c'), q = o.querySelector('.on'); o.scrollLeft = q.offsetLeft - o.offsetLeft - (o.clientWidth - q.offsetWidth) / 2; }
    document.body.style.setProperty('--pa-h', el.querySelector('.pa-b').offsetHeight + 'px');
  }
  function mostra(i) { n = Math.max(0, Math.min(l.length - 1, i)); const c = l[n]; mudaA(); S.mopausa?.(); usado = 0; parado = 0; repetir = 0; pinta(); try { c.v?.(); } catch (e) { console.warn('apresentação', e); } V.dizer(fala(c)); setTimeout(() => { if (ativo && l[n] === c) aponta(); }, 350); }
  function anda() {   // a cada 200 ms: terminou a fala (ou o tempo de leitura) e a cena acabou?
    if (!ativo || parado) return; usado += 200; const c = l[n], e = V.estado(), fal = document.documentElement.classList.contains('hrv-falando'), leitura = Math.max(4500, c.f.length * 62); if (c.a && !document.querySelector('.pa-alvo') && usado % 600 === 0) aponta();
    const fim = V.ligada() && e && e.d ? e.fim : usado > leitura && !fal; if (!fim || c.fim || usado < 1500) { passo = 0; return; } if (c.ate && !c.ate() && usado < 45000) return; passo += 200; if (passo >= 700) { passo = 0; mostra(n + 1); }
  }
  function pausa(v) { if (parado === v) return; parado = v; if (v) { V.pausar(true); if (U.mo?.on) { S.mopausa(); U.mo.pal = 1; } } else { const e = V.estado(); if (repetir || (V.ligada() && !e)) { repetir = 0; V.dizer(fala(l[n])); } else V.pausar(false); if (U.mo?.pal) { U.mo.pal = 0; S.mosegue(); } } const p = el.querySelector('.pp'); p.innerHTML = I(v ? Ic.play : Ic.pausa); p.setAttribute('aria-label', v ? 'Continuar' : 'Pausar'); }
  function comeca(rapida) {
    fecha(); window.HRTour?.fechar(); l = rapida ? CENAS.filter(c => c.r) : CENAS; if (!copia && !window.AOVIVO?.ativo) copia = { d: JSON.stringify(DADOS.B), h: location.hash }; V.destrava(); try { localStorage.setItem('hr_voz', '1'); } catch { }
    if (!el) { el = document.createElement('div'); el.id = 'pal'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Apresentação do sistema'); document.body.append(el); } document.documentElement.classList.add('palestra');
    if (matchMedia('(min-width:1000px) and (pointer:fine)').matches && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => { }); clearInterval(t0); t0 = setInterval(anda, 200); ativo = 1; mostra(0);
  }
  function sai() {
    if (!ativo) return; ativo = 0; clearInterval(t0); V.parar(); S.mopausa?.(); mudaA(); el.remove(); el = null; document.documentElement.classList.remove('palestra'); U.perg = ''; if (U.mo) { U.mo.i = -1; U.mo.pal = 0; }
    if (copia) { localStorage.setItem(DADOS.K, copia.d); DADOS.ler(); copia = null; } if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); fecha(); location.hash = '#/p/inicio'; render(1);
  }
  const min = r => { const s = (r ? CENAS.filter(c => c.r) : CENAS).reduce((t, c) => t + c.f.length / 18.5 + 1.2, 0); return Math.max(1, Math.round(s / 60)); };
  const abre = () => PROV.abre('Apresentação com voz', `<p class="sv" style="margin-bottom:12px">O sistema se explica sozinho. Toque em pausar quando alguém quiser perguntar.</p><button class="b g p" data-a="palcheia">${I(G.play)}Completa, ${min(0)} minutos</button><button class="b g" data-a="palrapida" style="margin-top:10px">${I(G.play)}Rápida, ${min(1)} minutos</button>`);
  S.palestra = abre; S.palcheia = () => comeca(0); S.palrapida = () => comeca(1);
  LD.splice(1, 0, ['apresentar', 'Apresentação', G.play]); window.PROV.P.apresentar = () => { setTimeout(() => { ir('p/inicio'); setTimeout(abre, 60); }); return ''; };
  { const m = LD.find(q => q[0] === 'mostra'); if (m) m[2] = G.liga; }
  document.addEventListener('click', e => {
    if (e.target.closest?.('[data-hrt-ap]')) { e.stopPropagation(); e.preventDefault(); return abre(); } if (!ativo) return;
    if (e.target.closest?.('[data-hrv]')) { setTimeout(() => { if (ativo && !parado) usado = 0; }); return; }
    const b = e.target.closest?.('[data-pa]'); if (!b) { if (!e.target.closest?.('#pal,#folha') && e.isTrusted) pausa(1); return; }   // tocou no sistema: a apresentação espera
    e.stopPropagation(); const q = b.dataset.pa; if (q === 'x') sai(); if (q === 'ant') mostra(n - 1); if (q === 'prox') mostra(n + 1); if (q === 'play') pausa(parado ? 0 : 1); if (q === 'cap') mostra(+b.dataset.n); if (q === 'de0') mostra(0);
  }, true);
  addEventListener('keydown', e => { if (!ativo || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || e.ctrlKey || e.altKey || e.metaKey) return; const f = { ' ': () => pausa(parado ? 0 : 1), ArrowRight: () => l[n].fim || mostra(n + 1), ArrowLeft: () => n && mostra(n - 1), Escape: sai }[e.key]; if (f) { e.preventDefault(); e.stopImmediatePropagation(); f(); } }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden && ativo) { pausa(1); repetir = 1; } });
  // guarda as falas no aparelho: depois de aberta uma vez com internet, a apresentação fala sem internet também
  const falas = () => [...new Set(CENAS.map(c => V.codigo(V.limpar(fala(c)))))], raiz = document.querySelector('script[src*="apresentacao.js"]').src.replace(/apresentacao\.js.*/, 'voz/');
  if (navigator.serviceWorker) setTimeout(async () => { try { if (!navigator.serviceWorker.controller || navigator.connection?.saveData) return; for (const f of falas()) if (!await caches.match(raiz + f + '.mp3')) await fetch(raiz + f + '.mp3'); } catch { } }, 5000);
  window.PALESTRA = { CENAS, falas, textos: () => CENAS.map(c => V.limpar(fala(c))), comeca, sai, mostra, get n() { return n; }, get ativo() { return ativo; }, get parado() { return parado; } };
  if (location.hash === '#/apresentar') { location.hash = '#/p/inicio'; setTimeout(abre, 700); } render(1);
})();
