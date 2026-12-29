# Padrão visual HR — aparência e acabamento (obrigatório em todo site e sistema)

Complementa o `PADRAO-HR-SMART.md` (segurança + LGPD) e segue a `BIBLIOTECA-PADROES.md` (referências que o Hangel monta a partir de vídeos). Vale para tudo que a HR Smart entrega: lojas online, painéis,
sistemas de caixa, barbearia, cartões NFC, páginas de venda. **Qualquer IA que mudar uma tela confere esta lista,
manda print no celular (390 px) e no notebook (1366×768) e diz na resposta o que conferiu.**

## 0. Tema claro e escuro seguindo o celular (obrigatório)
- [ ] Todo site e sistema acompanha o tema do aparelho: celular no escuro → tela escura; no claro → tela clara (`@media (prefers-color-scheme: dark)` + `color-scheme: light dark`).
- [ ] No escuro: fundo quase preto (nunca #000 puro), cartões um tom acima, texto claro (não branco puro), bordas discretas, e **nenhuma caixa branca sobrando** (busca, avisos, botões de opção, sacola, formulários).
- [ ] Botão principal troca de cor para continuar em destaque (ex.: Belo — preto no claro, dourado no escuro). Verdes e laranjas ficam mais claros para dar leitura.
- [ ] Fotos de produto podem continuar em fundo claro (como vitrine), o resto da tela não.
- [ ] Conferir as duas versões com print (Playwright `color_scheme='dark'` e `'light'`) **e rodar a varredura `kit/contraste.js`** no início, numa página de produto/registro e na sacola/formulário: tem que voltar vazia (nenhum texto com contraste abaixo de 3:1). Preço, título de seção, selo de desconto e links pequenos são os que mais somem.
- Feito: loja da Belo (`loja/escuro.css`). A conferir: painel da Belo, Líder, Conect Cell; sistemas HR Smart que hoje só têm escuro (painel, mercadinho, celulares, barbearia) precisam ganhar a versão clara.

## 1. Cara própria (nada de "tela de IA")
- [ ] Marca do cliente em tudo: logo, cores, nome e o jeito de falar da loja. Sem logo, usa a marca HR Smart, nunca um ícone genérico.
- [ ] Tela de entrada (login) com a marca e uma frase do que o sistema faz. Nada de "Bem-vindo de volta 👋" com campos soltos.
- [ ] Fotos reais da loja ou do fornecedor (com direito de uso). Sem foto, monograma ou ilustração própria, nunca imagem de banco "genérica de IA".
- [ ] Um único estilo de botão, cartão e aviso em cada sistema (mesmo raio de borda, mesma sombra, mesmos espaçamentos).

## 2. Cores com significado
- [ ] **Regra 60-30-10**: 60% cor principal (fundo e grandes áreas), 30% secundária (cartões, barras, textos fortes), 10% cor de impacto (botão principal, preço em destaque, selos). A cor que menos aparece é a que mais chama atenção — guarde-a para o que a pessoa deve fazer.
  Exemplos: Belo = preto 60 · marfim/creme 30 · dourado 10 (no escuro: quase-preto 60 · grafite 30 · dourado 10). Mercadinho/sistemas HR = grafite 60 · cinza-azulado 30 · verde 10.
  Paletas de referência: "enigma" 15171C · E6DCC8 · 3BE38B; "remada" E8EBEA · 0F2D4F · FF6A13; "nota" F6F3EE · 34402A · CC336B.
- [ ] **Cor da marca** = botões principais, destaques e filetes. **Nunca** usada para dizer "bom" ou "ruim".
- [ ] **Verde** = dinheiro que entrou, pago, deu certo, meta. **Vermelho** = atraso, erro, apagar. **Amarelo/âmbar** = atenção, vence logo.
- [ ] Se a cor da marca for vermelha (ex.: loja de celulares), os cartões de destaque usam só um filete da marca no topo, sem fundo vermelho.
- [ ] Contraste do texto ≥ 4,5:1 (texto claro em fundo escuro e vice-versa). Texto cinza só para informação secundária.
- [ ] Não depender só da cor: junto da cor vai uma palavra ("Atrasada 7 dias", "Pago").

## 3. Tamanhos e toque
- [ ] Letra do corpo ≥ 14 px no celular (16 px nos campos de digitar, para o celular não dar zoom).
- [ ] Botões e itens tocáveis com pelo menos 44 px de altura e espaço entre eles.
- [ ] Ícone sozinho só com `aria-label` (e `title` no computador).
- [ ] Nada cortado nem escondido em 390 px e em 1366×768: o que importa cabe sem rolar (no caixa: total, finalizar e todas as teclas).

## 4. Estados da tela (nunca tela em branco)
- [ ] **Carregando**: esqueleto no formato dos cartões ou um aviso curto, nunca a tela vazia.
- [ ] **Vazio**: diz o que é e mostra o próximo passo com botão ("Nenhum cliente ainda · Cadastrar o primeiro"; "Não achamos 'gravata' · Ver todas / Perguntar no WhatsApp").
- [ ] **Erro**: aviso na tela em português simples, com o que fazer ("Sem internet. A venda fica guardada e sobe sozinha."). Nunca botão que não faz nada.
- [ ] **Deu certo**: confirmação curta ("Cliente salvo", "Pedido enviado").
- [ ] **Sem internet**: avisa e continua funcionando quando o sistema permite.

## 5. Organização
- [ ] Grade sem buracos: cartões de resumo em número par no celular (ou o último ocupando a linha toda).
- [ ] Botões flutuantes (som, música, voltar ao topo, WhatsApp) não cobrem rodapé, botões de salvar nem links legais: somem quando o rodapé aparece.
- [ ] Um só jeito de limpar a busca (esconder o "✕" do navegador quando a tela tem o seu).
- [ ] Plural certo: "1 aparelho", "2 aparelhos" (nada de "aparelho(s)").
- [ ] Datas e dinheiro no formato brasileiro: 15/12/2026, R$ 1.234,56.
- [ ] Cada tela com um quadro de ajuda curto (some no "Entendi", volta no "?"). No caixa, a ajuda ocupa uma linha só.

## 6. Movimento — os 19 princípios (use os tempos e curvas do `kit/efeitos.css`)
Tempos: `--hr-rapido` 120 ms (resposta ao toque), `--hr-normal` 220 ms (abrir, trocar), `--hr-lento` 320 ms (tela inteira). Curvas: `--hr-suave` (entra e sai suave), `--hr-mola` (passa um pouco do ponto e volta).
1. **Exagero**: o que comemora (curtir, venda feita) cresce um pouco além do normal e volta.
2. **Origem do toque**: menu, janela e foto abrem a partir de onde a pessoa tocou.
3. **Escalonamento**: itens de lista entram um depois do outro (60–80 ms de diferença), nunca todos de uma vez.
4. **Achatar e esticar**: botão apertado achata (scale .97) e volta, pra parecer macio.
5. **Efeito elástico**: chave, aba e lente passam um tiquinho do ponto e voltam (`--hr-mola`).
6. **Resposta rápida**: o toque responde em até 100 ms (cor, achatar, "salvando…"), mesmo se o resto demorar.
7. **Antecipação**: antes de algo grande sair (enviar, apagar), um pequeno recuo ou aviso de que vai acontecer.
8. **Lei de Fitts**: o botão mais usado é maior e fica perto do dedo (embaixo no celular, F2 no caixa).
9. **Entrada e saída suaves**: nada começa nem para seco (`--hr-suave`), nunca `linear` em movimento.
10. **Lei de Hick**: poucas escolhas por tela; o resto em "Mais". Quanto menos opção, mais rápido a pessoa decide.
11. **Continuidade**: a foto do cartão cresce e vira a próxima tela; a pessoa não perde de vista o que tocou.
12. **Movimento em curva**: o que voa de um lugar a outro (item indo pra sacola) faz um arco, não uma linha reta.
13. **Destaque do diferente**: só o que pede atenção se mexe ou tem cor forte (o "Vence hoje", o botão principal).
14. **Tempo certo**: nem lento nem instantâneo — entre 120 e 320 ms; tela inteira até 400 ms.
15. **Animação interrompível**: se a pessoa tocar de novo ou desistir no meio, a animação obedece na hora (nunca trava o botão esperando acabar).
16. **Ação secundária**: um detalhe acompanha a ação principal (o número da sacola pula quando a peça entra).
17. **Profundidade**: ao abrir algo por cima, a tela de trás recua e escurece um pouco; a da frente sobe.
18. **Frequência de uso**: o que se usa toda hora (bipar, vender) é instantâneo e sem enfeite; animação maior só no que é raro (primeira entrada, venda do mês batida).
19. **Regra do pico e do fim**: toda tarefa termina numa vitória clara (✓ "Venda feita", confete na meta, "Pedido enviado"), porque é disso que a pessoa lembra.
Mais 5 detalhes (vídeo dos "10 detalhes de design"):
20. **Pulsar pra confirmar**: salvar, copiar e enviar viram "✓ Salvo/Copiado" em verde com um pulso, e voltam sozinhos (`HREfeitos.confirma(botao, 'Copiado')`). Não precisa de aviso separado.
21. **Ícone com desfoque**: quando um ícone vira outro (copiar → ✓, play → pause), o antigo desfoca e some e o novo nasce desfocado (`HREfeitos.trocaIcone`).
22. **Efeito elástico na lista**: deixe o navegador esticar no fim da lista (Android) ou quicar (iPhone); nunca usar `overscroll-behavior: none` na página.
23. **Revelar com máscara**: foto que carrega abre de baixo pra cima, sem piscar (`data-revela`, automático nas vitrines com `data-lista-viva`).
24. **Escurecer o fundo**: no computador, o item com o mouse em cima fica e os outros apagam um pouco (`data-foco`).
Mais 7 (vídeo "19 princípios de UX e animação"):
25. **Números rolando**: total, saldo e contadores sobem/descem contando até o novo valor, não pulam (`HREfeitos.rola(el, valor, {formato})`).
26. **Metamorfose**: o botão se transforma no próximo estado ("Adicionar" vira "− 1 +"), sem troca seca (`HREfeitos.metamorfose(de, para)`).
27. **Rolagem com encaixe**: carrossel sempre para num cartão inteiro (`scroll-snap-type: x mandatory` + `scroll-snap-align: start`).
28. **Ilusão de trabalho**: enquanto espera, mostra o que está fazendo ("Olhando a foto…", "Salvando a venda…"), nunca só um giro mudo.
29. **Cegueira à mudança**: mudança quieta ninguém vê — o que mudou sozinho brilha um instante (`HREfeitos.destaca(el)`), ou voa até onde foi.
30. **Arremesso**: janela de baixo (sacola, filtros) fecha arrastando e soltando com força pra baixo (`HREfeitos.arremesso(janela, fechar)`).
31. **Exagero no erro**: senha errada ou campo obrigatório vazio sacode e vibra de leve (`HREfeitos.sacode(campo)`), junto com o texto do erro.
Mais 2 (volume, 16/12/2026):
32. **Chave com volume**: liga/desliga parece interruptor de verdade — trilho afundado com aro claro, bolinha branca com sombra, verde forte quando ligado, e a bolinha estica ao apertar e passa um tiquinho do ponto (`<input type="checkbox" class="hr-chave3d">`). Use nas configurações (pausar, esgotado, controlar estoque); nas escolhas do cliente continuam as opções em lista.
33. **Botão com volume**: o botão principal tem uma "borda de baixo" e afunda 3 px ao apertar, como tecla (`class="hr-bt3d"`, cor em `--b3` e `--b3-borda`). Só no botão principal de cada tela (regra 13): o resto fica plano.
34. **Vidro fosco**: barras, cartões e janelas de baixo semitransparentes, com o fundo bem desfocado atrás (`class="hr-vidro"`, blur 22 px). Precisa de um fundo colorido suave atrás (manchas de cor da marca). Janela com muito texto fica mais opaca (86%) para ler bem; sem suporte a desfoque, vira cartão normal.
35. **Chave que estica**: a bolinha da `.hr-chave3d` estica no meio do caminho e chega redonda do outro lado (automático com `kit/micro.js`).
36. **Segurar para confirmar**: ação que não tem volta (liberar mesa, apagar dados) usa `class="hr-segure" data-segure="acao()"` — enche em 1,1 s enquanto segura; soltou antes, esvazia. Toque rápido só balança e mostra "Segure até encher". Teclado (Enter) confirma direto, para acessibilidade. `perigo` deixa vermelho.
37. **Botão ímã** (`.hr-ima`): puxa na direção do mouse; só em computador, nunca no celular.
38. **Pílula que escorrega** (`data-pilula="nome"` no grupo de abas/chips): o fundo do item ativo desliza — a borda da frente vai primeiro, a de trás alcança 90 ms depois. Lembra a posição entre um desenho e outro da tela.
39. **Foto sem troca seca** (`img.hr-foto`): brilho de carregando no lugar da foto e revelação na mesma direção do brilho.
40. **Botão que vira barra** (`HRMicro.barra(botao, promessa)`): só para espera real (envio, upload); nunca inventar espera.
41. **Menu que nasce do botão** (`.hr-nasce` + `HRMicro.origem(menu, botao)`): cresce a partir do botão que abriu.
42. **Busca que abre** (`.hr-busca`): a lupa rola até virar o campo; fecha sozinha se ficar vazia.
Limite: toda resposta visível em menos de 400 ms (princípios 6 e 14).
Sempre: respeitar "reduzir movimento" (`prefers-reduced-motion`), som desligado por padrão ou com botão visível para desligar.

### Da Biblioteca de padrões (dez/2026 — ver `docs/BIBLIOTECA-PADROES.md`)
43. **Cantos estilo Apple, iguais em tudo**: só 3 tamanhos encaixados — caixas/cartões (`--canto-c` 22 px), botões/campos/itens dentro de caixas (`--canto-i` 14 px), etiquetas (`--canto-p` 8 px) — e cápsula em chips e pílulas. Curva contínua (`corner-shape: squircle`) onde o navegador suporta. Nunca um raio "solto" numa tela: na barbearia o `cantos.css` é gerado por `ferramentas/gerar-cantos.py`.
44. **Texto nunca sai do balão**: botão com texto comprido quebra a linha (menos atalhos do topo e fileiras que rolam, que ficam numa linha só); nome comprido quebra dentro do cartão; número/valor que não cabe usa reticências ou a grade vira 2 colunas. Conferir em **360 px**.
45. **Fundo com a marca + vidro fosco claro (escolha do dono)**: fundo com a logo do cliente grande e apagada no centro (ou luz da cor da marca), desenhado no `<html>` e parado; cartões em vidro fosco claro tipo iPhone (branco ~15% + desfoque 22 px, borda clara). Avisos coloridos mantêm a cor; aparelho sem vidro volta pro cartão sólido. Em sistema de trabalho só quando o dono pedir, e sempre com o "Preto liso" como opção.
46. **Um toque = uma operação**: botão que espera o servidor trava o 2º toque, mostra que está trabalhando se passar de ~300 ms, confirma no fim (verde) e sacode no erro, sem sair do lugar (ref. 01 e 13).
47. **Dizer o que está fazendo**: espera com mais de 1 s mostra o texto da ação ("Salvando…", "Enviando…"), não só um giro (complementa o 28).
48. **Entrada por NFC/QR vai direto ao destino** (Biblioteca 107–109, decisão do Hangel 17/12/2026): placa com uma finalidade abre a tela final (cardápio, agenda, cartão) sem página intermediária, "Continuar" ou novo "Abrir"; placa com vários serviços abre a página da loja com botões de largura total (1º visível sem rolar em 360×640); abrir o link nunca grava nada (ponto, carimbo, estoque, Pix); etiqueta sem dado pessoal e só com rotas da própria empresa; QR impresso leva ao mesmo lugar.
49. **Cards inteligentes de ajuda e apresentação** (decisão do Hangel 18/12/2026, feito na padaria v65 — `mercadinho/js/app.js` `boxAjuda`/`tour`/`posTour`, `css/app.css` `.aj-smart`/`#tour`): ensinar sem cobrir a tela.
   · **Ajuda de cada tela = 1 linha**: "💡 título · como funciona"; toca e abre a explicação (lista curta, 1 frase por item); "Entendi, não mostrar mais" some de vez e o **?** traz de volta. No computador a ajuda curta pode ficar numa faixa de 1 linha com atalhos.
   · **Apresentação (tour)**: textos de 1–2 linhas (≈ 140 caracteres), título curto; no celular o card ocupa **no máximo 42% da altura** e tem fonte 13–15,5 px; barra de progresso "Apresentação · 3/15".
   · **Não cobre o que explica**: o alvo ganha contorno na cor da marca e rola pra vista; se o alvo está na metade de baixo, o card sobe pro topo (abaixo da barra).
   · **Minimiza**: botão ▾ vira uma pílula pequena (passo + Próximo); toca e abre de novo. Fechar (×) sempre visível; seta ← → no teclado.
   · **Cada passo abre a tela certa sozinho** e o tour é escrito pro ramo do cliente (ex.: padaria tem passos próprios: cadeira, fornada, timer do forno, promoção do fim do dia); botão "▶ fazer" opcional pra mostrar a ação acontecendo.
   · Com tour aberto, a ajuda da tela some (não empilhar card sobre card); respeitar movimento reduzido; contraste 4,5:1 nos dois temas.
   · Testar: 390×844 e 1366×768, todos os passos sem o card tapar o botão destacado.
   · **"Fazer cards" = isto, sempre** (decisão do Hangel 19/12/2026): quando o Hangel pedir cards de ajuda/explicação/ensinar o cliente, fazer os dois juntos — (1) card de 1 linha "💡 título · como funciona" que abre a lista curta com "▶ Me mostrar" e "Entendi, não mostrar mais" (e o ? que traz de volta) e (2) a **Apresentação** que o "Me mostrar" abre, com "Apresentação · n/N", barra de progresso, Voltar/Próximo, minimizar e fechar, contorno pulsando no campo explicado. Nunca uma lista aberta solta ou um `<details>` simples. Modelo mais novo: painel do Belo v45 (repo Cear-, ramo belo, `ajudaCartao`/`tourCartao`/`posTourC` em `painel/codigos.js`, `.aj-smart`/`#tour` em `painel/codigos.css`).
50. **Funções que ligam e desligam** (decisão do Hangel 18/12/2026, feito na padaria/mercadinho — `MODULOS`/`modOn` em `mercadinho/js/app.js`, `.mod`/`.sw` em `css/app.css`): todo sistema tem **o básico sempre ligado** e o resto em **Ajustes › Funções do sistema**, com botão liga/desliga bonito e animado.
   · Básico = o que todo cliente daquele ramo usa (ex.: padaria/mercadinho: vender, produtos, caixa, relatórios, app do dono; barbearia: agenda, clientes, caixa; lanchonete: pedido, cozinha, caixa). Mostrar como chips "Sempre ligado".
   · Cada função: ícone, nome, 1 frase do que faz e o botão (pílula 54×32, bolinha com mola ~0,42 s; ao ligar o ícone pula, o card brilha e sai um anel do botão; desligado = ícone cinza). Toque no card inteiro também liga.
   · **Loja nova começa só com o básico**; loja antiga (sem a lista salva) continua com tudo como estava. Na demonstração tudo vem ligado pra mostrar.
   · Desligar **só esconde** (menu, botões, atalhos, forma de pagamento, passos da apresentação, robô da demo); nunca apaga dados. Se tiver dinheiro pendente (ex.: fiado a receber), confirmar antes.
   · Só o dono/administrador liga e desliga; salva na nuvem da loja e vale em todos os aparelhos.
   · Testar: ligar/desligar cada função e conferir que o menu e os botões somem/voltam sem recarregar; movimento reduzido sem animação.
51. **Pedido do cliente e aviso de "Tá resolvido" / novidades** (decisão do Hangel 18/12/2026 — `pedirHR`, `cardNovidade`, `NOVIDADES` em `mercadinho/js/app.js`; card de pedidos no `painel/`): em Ajustes › Funções do sistema o dono tem **"Não gostou de algo ou sentiu falta de um botão?"** → o pedido cai no **painel HR Smart com notificação**. Quando a HR Smart marca **Resolvido** (escrevendo o que mudou e onde achar), o dono vê **uma vez** um card de novidade.
   · Card de novidade: selo com check desenhado (traço animado) e confete curto, "HR Smart · suporte", título ("Tá resolvido ✅"), frase fixa **"A HR Smart nunca te deixa na mão."**, o que o cliente pediu entre aspas, o que mudou e onde achar, botões **Ver agora** (abre a tela) e **Entendi**. Largura máx. 420 px; fundo desfocado; mola na entrada.
   · Atualização do sistema: mesma carta com "Novidades no seu sistema" e 2–4 itens (ícone + nome + 1 frase), só para o dono, uma vez por versão; não mostra novidade antiga para quem acabou de instalar; nunca durante a apresentação ou com outra janela aberta.
   · Segurança: só o dono da loja cria pedido e lê/marca como visto os da loja dele; só a HR Smart lê todos. Texto até 600 letras.
   · Sistema sem login (Pedido Certo): o painel gera **código da loja + chave** (`/hrsm_chaves`); o sistema grava pela API REST do Firestore e as regras conferem a chave; a chave nunca vai pro celular do cliente final.
   · Feito em: padaria/mercadinho, barbearia (`MODULOS_B`, `.fn`) e Pedido Certo (`MODS_PC`, aba Configurações).

52. **Números e parcelas fáceis de ler** (decisão do Hangel 19/12/2026, feito no painel do Belo v44 — cartão parcelado no Vender, `pintaCartao`/`condicoesCartao` em `painel/codigos.js`, `.vd-pc`/`.cc-*` em `painel/codigos.css` do repo Cear-, ramo belo):
   · **Escolha de número em botões grandes**: grade de 3 colunas, cada botão com ≥ 56 px de altura, o número em destaque ("6x") e o valor **inteiro com R$** embaixo, sem abreviar. O escolhido fica na cor escura da marca com texto branco.
   · **Cor com significado**: verde = bom para o cliente (sem juros, cai na conta); laranja = custo extra (com juros). Nada de pontinho sozinho ou texto minúsculo para dizer isso.
   · **Resumo em linhas alinhadas**: etiqueta-pílula ("Sem juros"/"Com juros"), a frase principal grande ("6x de R$ 59,02") e depois linhas nome à esquerda / valor à direita ("Cliente paga no total", "Juros", "Cai na sua conta"). Uma nota curta cinza no fim, nunca parágrafo.
   · **Configurar número = − valor +**: botões de 44×44 dos dois lados e uma caixa grande com a unidade junto ("10 x", "2,99 %"); também aceita digitar, com vírgula. Cada campo tem nome em negrito + 1 frase do que é.
   · **Agrupar em cartões com título e ícone** ("💳 Parcelamento", "🏦 Taxas da maquininha"); e mostrar **como o cliente vai ver** ("até 10x, sem juros até 3x, depois 2,99% ao mês") atualizando na hora.
   · Dado só do dono (taxa, lucro, quanto cai na conta) fica dito "o cliente não vê" e nunca vai para cupom ou tela do cliente.
   · Testar: 1366×768 e 390 px; no celular o − + desce para baixo do nome se não couber; texto nunca sai do botão.

53. **Barra de menu que não parece de IA** (decisão do Hangel 19/12/2026, Biblioteca 110): todo app novo da HR Smart no celular usa pelo menos 2 dos 10 jeitos da referência 110 (o padrão mínimo é **pílula flutuante com marcador que desliza** + **encolhe ao rolar** + **ícone que anima ao tocar**); sistemas de balcão podem somar o **botão do meio que vira menu** com as 4 ações do dia. Nunca a barra genérica de 5 ícones iguais em fundo branco. No notebook continua o menu na lateral esquerda.

54. **Cena de rolagem com destino útil** (manual 3.1 do Hangel, 19/12/2026 — `docs/HR-SMART-COMO-COMBINAR.md`, receita `docs/receitas/HR-Smart-Brasa.html`): site de apresentação pode ter UMA cena — seção alta com palco sticky, progresso p da rolagem, 3–6 poses com produto real, título que troca no meio do caminho (≤ 20 px), botões Assistir/Pausar/Rever e a ação principal (ex.: Pedir orçamento) sempre visível. O conteúdo estático existe sem a cena; com "reduzir movimento", tela baixa ou sem JS, mostra só a composição final. Nunca disparar pedido, som ou confete a cada cruzamento; não interceptar a rolagem. Alvos de toque ≥ 48 px e ação principal 56 px. Primeiro feito: site do Ítalo Lopes (Do traço à obra). Em página de ação (agendamento da barbearia, 24/12/2026): cena curta de 3 poses desenhadas em traço quando não há foto real do cliente, só na primeira visita; quem já marcou antes cai direto nos serviços.
55. **Abertura do app** (decisão do Hangel 20/12/2026, Biblioteca 114): todo app/painel da HR Smart abre com a marca do cliente — fundo da marca, um elemento que se fecha em volta da logo (ex.: anel na cor de destaque), nome que desliza — e, se precisa entrar, a tela da marca **vira o topo da entrada** com ondas na cor da marca (logo vai pro canto, "Bem-vindo de volta"); trocar para "Criar senha" muda o texto e as ondas deslizam. Quem já está logado **não espera**: a abertura só cobre o tempo de conferir o login e some em 0,25 s. Tocar pula; "reduzir movimento" = sem animação; total ≤ 1,6 s. Modelo: `kit/abertura/` (painel da Belo v63). **Variação suave** (22/12/2026, o Hangel achou feia a abertura com anel e fundo chapado nos estúdios de beleza): `kit/abertura/suave.css` + `class="ab ab-suave" data-saida="520"` — fundo na cor da própria logo (`--ab-cor`) para ela aparecer solta, sem anel, moldura nem ondas; a logo surge do desfoque, um brilho passa uma vez, o nome sobe, e a tela chega por trás. A apresentação só começa depois que a abertura termina.
56. **Apresentação com voz em toda demonstração** (decisão do Hangel 21/12/2026, `kit/apresentacao/`): todo aplicativo de demonstração para cliente tem a Apresentação do princípio 49, e ela fala.
   · **Motor único:** `kit/apresentacao/apresentacao.js` + `.css`. `HRVoz` narra (quem já tem `tour` só chama `HRVoz.botao()` e `HRVoz.dizer()`); `HRTour` traz o cartão, o card de 1 linha e o convite prontos. Modelo de falas: `celulares/js/apresentacao-demo.js`.
   · **Botão "Voz ligada / Voz desligada"** sempre no cartão, com barrinhas que dançam enquanto fala. Na demonstração começa ligada; no sistema de verdade começa desligada (`HRVoz.padrao = false`). A escolha fica lembrada. Trocar de passo, fechar ou sair da aba cala a voz.
   · **Falas:** título curto + 1 ou 2 frases, do jeito que se fala com o cliente, só com o que o sistema faz mesmo. Nome de loja não entra na narração: usar `voz:` com o texto geral.
   · **Voz gravada:** fala nova ou mudada entra em `midia/roteiro-apresentacao.json` (código = `HRVoz.codigo(HRVoz.limpar(texto))`); o GitHub gera os mp3 no ramo `midia-voz` e eles vão para `kit/apresentacao/voz/` com a `lista.json`. Sem gravação, só fala se o aparelho tiver uma voz natural; a voz robótica do Google **nunca** toca (decisão do Hangel, 22/12/2026). Demonstração nova só fica pronta com as falas gravadas.
   · **Modo PDV** da demonstração também mostra o card e o botão da Apresentação. Testar todos os passos em 390×844 e 1366×768.
57. **Tirar a cara de IA** (pedido do Hangel 21/12/2026; modelo: padaria, `mercadinho/css/acabamento.css`): sistema de trabalho tem cara de loja, não de tela gerada.
   · **Fora:** ~~manchas coloridas no fundo, vidro~~ (mudou em 22/12/2026: ver 59), brilho em volta de campo, degradê em botão/cartão/número, sombra colorida, filete lateral colorido, emoji como ícone, travessão nos textos, "item(s)", MAIÚSCULAS espaçadas em cabeçalho de tabela, fileira de cartões iguais com número gigante.
   · **No lugar:** fundo liso neutro (claro `#f3f3f2`, escuro `#121212`; creme com dourado também é cara de IA), linha fina de 1 px, **botão preto no claro e branco no escuro** (decisão do Hangel: botão amarelo/dourado é cara de IA; **a cor "manteiga" — champanhe, creme, dourado claro — também é cor de IA e não entra em nada**: botão, chip, aba ativa, borda, fundo, ícone, texto de rótulo. Reforço do Hangel 21/12/2026: "sem cor de IA, cor do cliente" = só as cores da logo do cliente — na Belo preto, branco e o vermelho da gravata, este só em aviso/selo; modelo de limpeza: `painel/acabamento-hr.css` da Belo, repo Cear-, e `kit/sem-ia/acabamento-hr.css`), verde só na tecla que fecha a venda, cor da marca só na logo, letra Archivo (`kit/fontes/`, sem depender de internet), ícones do próprio sistema, números numa faixa só dividida por linhas, total em visor escuro como o do caixa, produto sem foto com iniciais.
   · A lâmpada do card do princípio 49 é o ícone desenhado, não o emoji. No celular, o nome da tela aparece sempre e nenhum valor em R$ quebra de linha.
   · ~~O vidro do princípio 45 continua só onde o dono pediu (barbearia).~~ Mudou em 22/12/2026: ver 59.
58. **Chave liga/desliga HR** (decisão do Hangel 21/12/2026, `kit/chave/chave.css`): toda opção de ligar/desligar é uma chave simples e discreta, igual à imagem que o Hangel mandou — **ligada: verde vivo `#18c90f` com aro branco e bolinha branca em relevo à direita; desligada: cinza (`#c9ccd1` claro / `#4a4d52` escuro), bolinha à esquerda**. 52×30 px, a linha inteira (texto + chave) é o alvo de toque (≥ 44 px), texto à esquerda e chave à direita, sem cartão grande nem dois botões "Ligar/Deixar desligado". Usar `<label class="hr-chave-l"><span>Texto<small>o que faz</small></span><input type="checkbox" class="hr-chave"></label>`; se o sistema tiver estilo forte de `input`, travar tamanho/fundo com `!important` (ver `barbearia/css/app.css` e `kit/natal/natal-painel.js`). Salvar na hora ao tocar, mostrar aviso curto e desfazer a chave se não salvar. Primeiro uso: Tema de Natal (`kit/natal/`).
59. **Vidro jateado é a cara do Padrão HR** (decisão do Hangel 22/12/2026: "esse sim é o padrão HR"; `kit/vidro-jateado/`, vitrine em `kit/vidro-jateado/demo.html`; feito primeiro no sistema do estúdio de unhas). Todo sistema e site **novo** da HR Smart nasce com ele. Onde este princípio for diferente do 34, 45 e 57, vale este.
   · **Material:** cartão com **50% de transparência**, grão fino por cima (o jateado), aro de luz de 1 px em cima e linha fina em volta. Fundo com luz suave **só na cor da logo do cliente**, parada, no claro e no escuro. (23/12/2026, Hangel: não precisa ser a cor da logo; sem escolha do dono, usar grafite neutro `#7d8796` e deixar as cores em Ajustes.)
   · **Desfoque de verdade** só no que passa por cima de conteúdo: topo, menu, janela e placa sobre foto. Cartão comum não desfoca, para a rolagem ficar leve no celular.
   · **Mais fechado de propósito:** menu de baixo, janela com texto (88%) e o cartão principal da marca (sólido, na cor da logo).
   · **Cor tirada da logo:** `kit/cores/cores.js` (`HRCores.paletasDaLogo`, `HRCores.aplica`) dá até 5 paletas prontas da logo (Igual à logo, Mais escura, Mais viva, Discreta, Clara) com contraste acertado; ao pôr a logo o sistema já aplica a primeira e mostra as outras para o dono trocar. Primeiro uso fora das unhas: Pedido Certo (`pedidocerto/marca-pc.js`).
   · **O dono da loja escolhe** em Ajustes › Aparência: Vidro jateado (padrão), Vidro com a logo ou Liso; transparência 30, 50 (padrão) ou 70%.
   · **Leitura vem primeiro:** contraste de pelo menos 4,5:1 medido **na tela pronta** (print sem o texto, cor de trás de cada texto), nos dois temas e em 30, 50 e 70%.
   · **Continua valendo do 57:** nada de cor inventada, creme/dourado/manteiga, degradê em botão ou número, emoji como ícone, travessão nos textos; botão preto no claro e branco no escuro; chave verde (58); letra Archivo.
   · **Sistemas que já estão com o cliente** não mudam sozinhos: só quando o Hangel pedir.
60. **Todo link com foto** (decisão do Hangel 22/12/2026: "todos os nossos links têm que ter fotos"): toda página que pode ser mandada no WhatsApp/Instagram tem prévia própria.
   · Tags `og:title`, `og:description` e `og:image` logo depois do `<meta charset>`, no HTML (o robô do WhatsApp não roda JavaScript nem lê `?parâmetro`: variação precisa de página própria, ex. `mercadinho/padaria.html`).
   · Imagem JPG 1200×630, menos de 300 KB, em `kit/previas/`, com endereço completo `https://hrsmart.app.br/kit/previas/…`: tela real do sistema ou foto real do cliente, a marca dele e a HR Smart pequena. Imagem trocada = nome de arquivo novo (o WhatsApp guarda a antiga).
   · Página de um cliente usa a marca do cliente, nunca a de outro.
61. **Aviso flutuante** (decisão do Hangel 23/12/2026, `kit/aviso/`): notificação de vidro jateado no alto da tela (no notebook, no canto direito), uma por vez, com título, 1 frase e até 2 botões. Some sozinha (7 a 15 s) ou fica até fechar quando a pessoa precisa ver ("Atendemos seu pedido", fim do teste). Arrasta para cima para fechar; nunca aparece por cima de abertura, apresentação ou janela aberta. Mensagem rápida de "Salvo" continua no toast. Desde 28/12: aviso que leva a um assunto abre ao tocar (`aoTocar`), mostra o tipo no canto da logo (`selo`), diz "mais 2" quando há fila, e confirmação velha não aparece atrasada (`validade`). Sistema com equipe tem sino com os avisos recentes. No celular com o sistema fechado, nunca nome, telefone ou endereço na tela bloqueada. Texto do cliente entra como texto, nunca como HTML.
62. **Gestos** (aprovado pelo Hangel 24/12/2026, `kit/gestos/`): cada ícone do menu faz uma vez o gesto do que ele é, ao aparecer ou ao tocar; funções diferentes têm ícones diferentes. A janela de baixo sobe com mola, desce ao fechar e fecha arrastando pelo topo, com a tela de trás recuando. Puxar a linha (`data-puxa`) abre a ação mais usada, e segurar um botão da barra (`data-segura` + `HRGestos.atalhos`) abre os atalhos dele; os dois são caminhos extras, nunca o único. Valor que mudou rola só os dígitos diferentes (`HRGestos.rola`), depois que a janela fecha. O kit também faz sozinho: a beira da fileira que rola para o lado esfuma enquanto tem mais, o campo com limite mostra quantas letras faltam só no fim, e o item que sai da lista encolhe (`HRGestos.some`). Segurar uma foto mostra a prévia (`data-previa`). Arrastar para confirmar (`data-arrasta`) só no que não tem volta, como fechar o caixa. Curvas, tempos e o que não animar estão na Biblioteca 312 (entrada `cubic-bezier(.23,1,.32,1)`, fila de 30–80 ms, nunca nascer de escala zero, só `transform`/`opacity`). Limites: até 0,45 s por peça, nada se repete sozinho, quanto mais usada a função menos animação (pagamento do dia a dia nunca pede arrastar para confirmar), e "reduzir movimento" mostra tudo parado. Sistemas que usam `data-act` põem `<html data-gestos="act">`. Já está: estúdio, barbearia, Celulares, app do dono do mercadinho, Pedido Certo (cópia do kit em `pedidocerto/gestos.*`, atualizar junto), mercadinho e padaria (na tela de venda do mercadinho nada anima: caixa é instantâneo).
63. **Botões que respondem** (decisão do Hangel 24/12/2026, `kit/botoes/`, Biblioteca 313): todo sistema carrega `kit/botoes` e o botão responde sozinho. Ver e testar: `kit/botoes/demo.html`.
   · **Automático:** gira se passar de 260 ms e trava o 2º toque (`HRBotao.espera(botao, promessa)`), vira ✓ só quando a gravação deu certo, treme quando aparece aviso de erro (`HRBotao.recado(tipo, texto)` dentro do toast), mostra "Copiado" só se copiou de verdade, afunda de leve ao apertar.
   · **Desligado explica:** botão `disabled` sempre leva `data-porque="Escolha o horário primeiro"` (e `data-foco="#campo"` para balançar o que falta). Botão apagado sem motivo é erro.
   · **Segurar** para apagar ou cancelar; **deslizar** (`data-arrasta`, kit/gestos) para o que não tem volta, como fechar o caixa; **estoura** só em favorito; **"+" que vira menu** (`HRBotao.menu`) quando há 3 ou mais ações de criar; **vidro líquido** (`.hrb-vidro`) só em cima de foto, nunca no botão principal de um formulário.
   · Cores: as do próprio botão. Nada de cor nova por causa do efeito (57). Com "reduzir movimento" o botão não treme nem estoura; o aviso em texto continua.
   · Testar: `testes/botoes.py` (todos os sistemas, celular e notebook).
64. **Cliente lembrada** (decisão do Hangel 25/12/2026, `kit/cliente/`): em todo site da HR Smart a cliente escreve nome e WhatsApp **uma vez só**. Na próxima, no lugar dos campos aparece "Marcando como Joana · Trocar" (o verbo muda: Agendando, Pedindo, Comprando) e, na entrega, o endereço já vem preenchido.
   · **Usar:** `HRCliente.liga({ nome, tel, texto })` depois de desenhar o formulário e `HRCliente.guarda({...})` só quando o pedido deu certo. Conversa com atendente também não pergunta o nome de novo.
   · **Onde fica:** só no aparelho dela; a loja só recebe quando ela confirma. Mesmo endereço (hrsmart.app.br) vale para todos os sites; loja com domínio próprio guarda o dela. Demonstração guarda separado (`HRCliente.demo = true`).
   · **LGPD:** "Trocar" sempre à vista (celular emprestado), com "Apagar meus dados deste aparelho"; mostra só o final do WhatsApp; apaga sozinho depois de 1 ano parado; a política de privacidade explica. O aceite continua sendo marcado por ela, nunca vem marcado. Nunca guardar CPF, cartão, ficha de saúde nem senha.
   · Testar: `testes/cliente-lembrada.py`.
65. **Som na abertura da HR Smart** (decisão do Hangel 27/12/2026, `kit/abertura/som.js`): todo sistema que abre com a logo da HR Smart, inclusive o painel, toca a batida grave no instante em que a barrinha encaixa no R. Carregar `som.js` antes da animação e chamar `HRSom.abre(ms até o encaixe)`; uma vez por abertura, chave "Som ao abrir" em Ajustes (`data-hrsom`). Nunca em página de cliente (agendar, cardápio, catálogo, cartão). No iPhone fica em silêncio: a Apple só libera som depois de um toque.
66. **Vídeo sem pausa, animado e com voz empolgada** (decisão do Hangel 27/12/2026: "tire as pausas sempre, padrão HR, coloque animações e a voz com entusiasmo"). Vale para todo vídeo da HR Smart, de cliente ou nosso.
   · **Sem pausa:** cortar o silêncio do começo, do fim e do meio das falas (nada acima de 0,1 s), e emendar uma cena na outra. A imagem nunca fica parada esperando a voz.
   · **Voz com entusiasmo:** Francisca, `taxa` +15% e `tom` +7Hz, frases curtas com exclamação e pergunta ("Bipou, vendeu!"). Nada de voz robótica.
   · **Animado:** cada cena entra e sai com movimento, título que salta palavra por palavra, aproximação no ponto do toque, selo com o resultado ("Estoque −1") e legenda que acompanha a voz. Só mostrar o que o sistema faz mesmo.
   · **Instagram:** a conversa só aceita vídeo de até 1 minuto: entregar em partes de no máximo 58 s, cada uma com trilha própria, além do vídeo inteiro para o WhatsApp.
   · **Modelo:** `midia/modelo-video/` (`corta.py` tira as pausas, `palco.html` anima, `partes.py` divide).
67. **Vídeo mostra o notebook também** (decisão do Hangel 27/12/2026: "o vídeo tem que mostrar a tela de notebook também"). Todo vídeo de sistema mostra celular e notebook: uma cena com os dois juntos logo no começo e pelo menos 1 em cada 4 cenas no notebook, aproximando no ponto que a voz fala. Todas as configurações de vídeo (tamanho, voz, som, roteiro, conferência) estão em `docs/PADRAO-VIDEO-HR.md`.
68. **Abertura com o tema da loja** (pedido do Hangel 27/12/2026, `kit/abertura/temas.js`, `viva.js`, `detalhes.js`): quando o sistema já é do cliente, abre com a marca dele e uma cena da profissão: barbearia (navalha, poste girando, tesoura), ateliê (agulha costura em volta da logo), marmoraria (serra corta a chapa), unhas (pincel de esmalte), sobrancelhas e cílios (o olho abre); em `temas-loja.js`: mercadinho (laser e carrinho), padaria (trigo e pão), celulares (a tela acende) e, no Pedido Certo, uma por tipo de loja (`ABRE` em `pedidocerto/index.html`): lanche, hambúrguer, pizza, chopp, açaí e brasa. O Pedido Certo leva cópia da pasta: depois de mexer, `python3 ferramentas/copia-abertura.py`. Cada uma com o seu som, no instante em que a logo chega. Em Ajustes, **Detalhes do aplicativo**: ver a abertura, escolher o som (o da loja, 4 do estilo e, a um toque, os 4 do outro) e a animação (da loja, Forte ou Delicada). O sistema diz o estilo em `window.HRModelo = { estilo, tema, som, anim }`; a escolha fica na loja (`somAb`, `animAb`) e vale em todos os aparelhos; o cliente liga e desliga o som e a animação, cada um na sua chave, só naquele aparelho (`hr_som_abre`, `hr_anim_abre`). Inteira na primeira vez do dia, mais rápida nas outras. Ramo novo = cena nova em `temas.js` e som novo em `som.js`. Teste: `testes/detalhes-app.py`.
69. **A abertura vira o app** (pedido do Hangel 28/12/2026, `viva.js` › `entra`): nada de corte entre a abertura e a tela. A logo voa até o lugar dela no topo (ou na tela de entrar), o fundo se abre em círculo a partir dela, e as partes sobem em fila: topo, meio, menu de baixo. Sem logo no topo, ela chega perto e se dissolve. Dura 0,7 s e não segura o toque. Se o app ainda está carregando, a abertura espera até 3 s para não mostrar tela vazia. Vale também no painel HR Smart (`#boot`) e no app do dono do mercadinho. Sistema novo: marcar a logo do topo com `data-entra-logo`. Teste: `testes/abertura-entra.py`.

## 6b. Movimento — regras antigas
- [ ] Animações curtas (até 300 ms) e com propósito: entrada de tela, confirmação, esqueleto.
- [ ] Respeitar "reduzir movimento" do aparelho (`prefers-reduced-motion`).
- [ ] Som e música começam desligados ou com botão bem visível para desligar.

## 6c. Receita por tipo de site (o que usar em cada um)
Legenda: ● usar sempre · ○ usar se couber · — não usar.

| Detalhe | Loja online / vitrine | Site da empresa / página de venda | Caixa / PDV | Painel de gestão | Agendamento (cliente) | Cartão NFC / link |
|---|---|---|---|---|---|---|
| Tema claro/escuro do celular | ● | ● | ● | ● | ● | ● |
| Vidro nas barras (Liquid Glass) | ● barra de baixo | ○ menu do topo | — | ● barra de baixo | ● | ○ |
| Surge ao rolar / entrada em sequência | ● vitrine | ● seções | — | ○ listas | ○ | ● |
| Esqueleto ao carregar | ● | ○ | ● listas | ● | ● horários | — |
| Revelar foto com máscara | ● | ● | — | ○ | — | ○ |
| Continuidade (foto cresce até a tela) | ● | ○ | — | ○ | — | — |
| Janela abre do toque + fundo recua | ● sacola | ○ | — (instantâneo) | ● | ● | — |
| Arremesso (arrastar pra fechar) | ● sacola/filtros | — | — | ○ | ● | — |
| Rolagem com encaixe | ● carrosséis | ○ | — | — | ● dias/horários | — |
| Números rolando | ● total da sacola | ○ números da empresa | ○ total | ● resumo do dia | — | — |
| Pulsar pra confirmar / metamorfose | ● copiar Pix, sacola | ○ | ● copiar Pix | ● salvar | ● confirmar horário | ○ salvar contato |
| Sacode no erro | ● pedido incompleto | ● formulário | ● senha do fiscal | ● senha | ● | — |
| Vitória no fim | ● confete no pedido | ● contato enviado | ○ selo leve "Venda feita" | ● leve | ● confete no agendamento | — |
| Botão magnético / luz no cursor / inclina | ○ computador | ● | — | — | — | ○ |
| Menu preso que vira vidro | ○ | ● | — | — | ○ | — |
| Música / som | ○ (desligável) | — | ● bip do leitor | ○ avisos | — | — |
| Ilusão de trabalho | ● envio do pedido | ● | ● salvando venda | ● IA, importação | ● | — |

Regra de ouro: **quanto mais a pessoa repete a ação, menos animação** (caixa e balcão = rápido e seco); quanto mais é vitrine e primeira impressão, mais detalhe.

## 7. Kit HR de efeitos (pasta `kit/` do repo hrsmart; a Belo tem cópia em `loja/`)
- `kit/chave/chave.css` — chave liga/desliga HR (princípio 58). `kit/natal/` — Tema de Natal liga/desliga: luzinhas + logo + "Feliz aniversário, Jesus!", sem Papai Noel (`natal.js` no site e no sistema; `natal-painel.js` = linha com a chave para painéis Firebase). Mesmo kit: Tema de Ano Novo (28/12/2026), com as chaves escondidas em "Datas comemorativas", no fim dos Ajustes, e a saudação da HR Smart ao dono em janeiro.
- **`kit/hr-acabamento.css`** (20/12/2026): carregar por último em todo painel/sistema. Deixa iguais cantos (22/14/8 + cápsula), botões (46 px, principal 52), campos (46 px, letra 16), chaves liga/desliga (cápsula na cor da marca), títulos de seção, esqueleto `.hr-esq` e estado vazio com próximo passo. Conferir com o inventário de cantos (só 22, 14, 8 e cápsula).
- **Vidro jateado HR** (`kit/vidro-jateado/`, 22/12/2026, princípio 59): **a aparência padrão de sistema novo**. `HRVidroJateado.aplicar({ cor, transp: 50, modo: 'vidro', logo })` + classes `.vj-cartao`, `.vj-campo`, `.vj-barra` (menu de baixo: `.vj-barra.baixo`), `.vj-janela`, `.vj-placa`.
- **Vidro HR** (`kit/vidro.css` + `kit/vidro.js`), o efeito "Liquid Glass" da Apple: barra de baixo flutuando em vidro, com a lente que desliza até o item ativo. No Chrome, Edge e Android o vidro também entorta o que passa por baixo; no iPhone fica um vidro fosco.
  Uso: `HRVidro.aplicar(barra)` + `HRVidro.lente(barra, '.ativo')`, ou no HTML `data-hr-vidro` (`="claro"` em tela clara) + `data-hr-lente=".ativo"`.
  **Onde:** só nas barras de navegação e nos botões flutuantes. Nunca atrás de texto longo.
- **Efeitos de site** (`kit/efeitos.css` + `kit/efeitos.js`), cada um ligado por atributo: `data-ima` (botão magnético), `data-luz` (luz nas bordas que segue o mouse, para página escura), `data-inclina` (cartão que inclina), `data-surge` (surge ao rolar), `data-lista-viva` (vitrine: itens surgem e inclinam), `data-topo-fixo` (menu preso que vira vidro), `data-volta-topo` (no `<body>`), mais rolagem suave e resposta ao toque.
  **Onde:** sites e lojas usam todos. Sistemas de trabalho (caixa, painel, balcão) usam só vidro nas barras e resposta ao toque, porque a equipe precisa de velocidade. Exceção: quando o dono pede (princípio 45), com Preto liso como opção.
- **Peças de movimento** (`kit/efeitos.js`, funções de `HREfeitos`), uma para cada princípio:
  `abrir(janela)` (2, origem do toque), `fundo(true/false, raiz)` (17, profundidade), `pula(numero)` (16 e 1, ação secundária e exagero), `antecipa(botao)` (7), `voa(de, ate, foto)` (12, curva até a sacola), `continua(fotoTocada, fotoDaTela)` (11, continuidade), `vitoria('Venda feita', {sub, confete, leve})` (19, pico e fim; `leve` = selo no topo para ação repetida o dia todo), menu suspenso `data-menu`, chave de vidro `input.hr-chave` e deslizante de vidro `input.hr-deslize` (5, elástico + lente). Toda animação é interrompível: chamar de novo cancela a anterior (15).
  Vitrine de tudo funcionando: `kit/demo.html`.
- **Onde já está:** Belo (foto cresce até a peça, sacola abre do toque, vitória com confete no pedido; a cartola voando até a sacola já era da loja); mercadinho (janelas abrem do toque com o fundo recuando fora do PDV, total pula ao bipar, selo "Venda feita").
- **Vidro sem distorção por padrão:** a distorção em SVG cortava o texto no Chrome do celular. Ela só liga com `<html data-hr-refrata>`, e só depois de testar num celular de verdade.
- **Volume:** `input.hr-chave3d` (chave 3D) e `.hr-bt3d` (botão que afunda), no `kit/efeitos.css`. Veja os princípios 32 e 33.
- **Fora do padrão:** cursor próprio (atrapalha no celular e na acessibilidade) e animação que demora mais de 300 ms para liberar um botão.
- Todos os efeitos respeitam "reduzir movimento" e, sem JavaScript, tudo aparece normal.

## 8. Como conferir
1. Abrir no celular (390×844) e no notebook (1366×768) com dados de exemplo (`?demo`) e também vazio.
2. Passar por: entrada, tela principal, uma lista cheia, uma lista vazia, uma busca sem resultado, um erro (sem internet) e o rodapé.
3. Tirar prints, conferir esta lista e mandar os prints para o Hangel.
4. Anotar em `docs/TAREFAS.md` o que ficou para depois.
