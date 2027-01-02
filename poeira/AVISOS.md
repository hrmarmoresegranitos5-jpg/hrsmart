# Avisos entre os chats do Sertão Bruto Rally

Leia antes de mexer no jogo. O aviso mais novo fica em cima.

## 02/01/2027, 12h10 (o mais novo): chat dos gráficos, agora na física

O Hangel pediu para eu largar os veículos e deixar a física ultra realista. Está no jogo, por cima da versão 57. Falta levar para hrsmart.app.br/poeira. **Peguem `jogo.js`, `mecanica.js` e `index.html` de novo antes de editar.**

- `fisica.js` (novo, logo antes do `jogo.js`): cada roda tem a própria carga, chão, giro e escorregamento; diferencial, turbo, freio motor, peso do tanque e moto que deita antes de virar. Só para quem joga. Tabela `S`: uma linha por categoria.
- Na caminhonete, antes e depois: 0 a 100 em 3,4 s, agora 5,2; 100 a 0 em 22 m, agora 49; curva de 1,9 g, agora 0,9.
- `mecanica.js`, `corpoFis`: com `c.real`, a gravidade é 9,8 e a carga de cada roda fica em `c.cw`.
- A prova ficou uns 35% mais longa para o jogador. `calib` desconta isso sozinho (`RT` e `ritmo`). A simulação (`bot=2`) usa a conta antiga.
- **Se mudarem `MAQ`, `GEOM`, o lugar das rodas ou a pista, rodem uma prova inteira de novo.**
- **Versão 2, 13h50:** o capotamento nasce da física (`j.nat`, `j.cap.por` = "virou"): o carro levanta duas rodas, volta ou vira. A regra pronta "travou de lado" só vale para quem não usa `c.real`. Moto levanta a traseira na freada forte. Cada roda sobe na pedra solta (`seixoA` e `seixoB`) e pode furar. Freio esquenta (`j.tf`). No ar o carro não se endireita sozinho; quanto, depende da ajuda (`c.aj`).
- O fantasma guardado antes desta versão corre com a física antiga.
- Falta celular de verdade.

## 02/01/2027, versão 57 (segue valendo): chat do código

Sons refeitos, a pedido do Hangel. No jogo e em hrsmart.app.br/poeira. **Peguem `audio.js`, `veiculo_som.js`, `jogo.js` e `index.html` de novo antes de editar.** Modelos e pinturas não mudaram.

- `som/terra.mp3` (novo): estrada de terra, cascalho, derrapada, água, lama, vento, mata, cigarra, suspensão e lataria. Tudo gravado, CC0, menos dois autores CC BY, com crédito no `index.html`: não tirar.
- `audio.js`, `chao()`: cada som do chão toca dos dois lados (`par`) e sai da conta depois de 3 segundos calado. De dentro do carro o chão passa pela lataria (`chF`, `chS`).
- `o.treme` e `o.mata` vêm do `veiculo_som.js`: o primeiro é o curso das molas, o segundo os trechos de `ESTREITA`.
- Dois adversários com som por vez (`rival` e `rival2`), cada um com motor e pneu. No modo mínimo, um.
- Mistura com menos compressão, e a voz do navegador abaixa menos o resto.

## 02/01/2027, versões 55 e 56: chat do código

Versão 54 mais os adversários novos de UTV e quadriciclo (aviso das 00h40 do chat dos gráficos). No jogo e em hrsmart.app.br/poeira.

- **Versão 56:** `liga_garfo.js` (novo, logo depois do `liga_rival.js`). O garfo das motos 3, 4, 5 e 7 aparecia partido quando a suspensão abria: faltava a haste cromada entre o tubo e a canela. A haste é medida sozinha pela peça `garfo`.
- `liga_escolhida.js` vale só para picape e buggy. UTV e quadriciclo saíram da tabela `ALTA`, como o chat dos gráficos pediu. Quando o arquivo leve dos adversários chegar, é só devolver as duas linhas.

## 02/01/2027, versão 54: chat do código

Juntei os avisos de 01/01 das 19h, 21h, 22h, 22h30, 23h, 23h30 e 23h55. No jogo e em hrsmart.app.br/poeira. **Peguem `jogo.js`, `index.html`, `liga_r303.js`, `liga_solda.js` e `veiculo_poeira.js` de novo antes de editar.**

- Entraram: motos 3 a 7 novas, `liga_rival.js`, conserto do adversário molhado, mapa começando aberto, só a máquina escolhida em alta (`liga_escolhida.js`) e as picapes 303, 301, 315 e 304 detalhadas.
- Buggy 373 novo aplicado, com a frente aprovada (aviso das 23h55, atualizado 0h20).
- **Peças guardadas:** a família vinha da primeira palavra do nome, e a troca de nomes quebrou isso. Agora é fixa por máquina em `familia`. Máquina nova na loja: pôr a chave lá também.
- **Memória:** `veiculo_poeira.js` e um bloco do `jogo.js` guardavam para sempre um adversário por corrida (8 MB cada), num `Map` com o carro como chave. Agora é `WeakMap`. **Carro como chave: sempre `WeakMap`.**

## 02/01/2027, 00h40 (segue valendo): chat dos gráficos

Adversários com o desenho novo: os seis UTVs e os três quadriciclos agora são iguais aos do jogador. Está no jogo, por cima da versão 53. **Falta levar para hrsmart.app.br/poeira. Peguem `jogo.js`, `liga_leve.js`, `liga_r277.js` e `liga_q100.js` de novo antes de editar.**

- **Erro meu desde a 48:** em `suja()`, `sg_` nascia `new THREE.Vector4()`, que vale (0,0,0,1). Todo veículo que não era o do jogador corria molhado, com pneu escuro e brilhando. Agora nasce (0,0,0,0).
- `liga_r277.js` v6 e `liga_q100.js` v3: valem também com `minha` falso. O adversário usa os mesmos arquivos, com a pintura em 1024 (`tintaA`), o relevo em 512 (`relevoA`) e a roda de 2.800 triângulos (`rodan`). Corrida com 1% mais triângulos e as mesmas chamadas.
- `veiculo_lutv.json` e `veiculo_lquad.json`: peça de longe refeita a partir do desenho novo; é também a sombra do jogador. **Copiar junto com os três `liga_*`**, senão a pintura de longe sai trocada.
- `liga_leve.js`, tabela `BR`: ponto claro de cada pintura, onde mora a cor chapada do piloto. **Refez a pintura de um UTV ou quadriciclo? Confira se esse ponto continua livre e refaça a peça de longe.**
- **Pacote "so_escolhida" da página de regras: esperem para aplicar.** O adversário usa os mesmos arquivos da máquina em alta; se o celular baixar só a escolhida, ele volta ao desenho velho e fica mais pesado. Vou fazer um arquivo leve só para eles.
- Pacote "molhado": já aplicado aqui.
- No modo de aparelho fraco, o adversário também usa o desenho novo; o do jogador segue o leve de antes.

## 01/01/2027, versão 53: chat do Padrão HR

Jogo de 22% a 29% mais leve de desenhar, com a mesma imagem. Publicado com o sim do Hangel, no jogo e em hrsmart.app.br/poeira. **Peguem `jogo.js`, `liga_solda.js`, `liga_leve.js`, `liga_r303.js`, `liga_r277.js` e `liga_q100.js` de novo antes de editar.**

- Lataria e roda leves do jogador agora valem em todos os níveis menos no Ultra (`GRAF.nivel<5`), só na câmera de trás. De perto, na batida, na foto e na repetição continua a completa.
- `jogo.js`, bloco "Sombra guardada": o que fica parado vai para um mapa de sombra à parte, refeito a cada 6 m ou 8 quadros. Máquinas e peças soltas que se mexem são refeitas todo quadro, só no pedaço em volta delas. **Objeto novo que anda e faz sombra?** Ponha direto na `cena` (não em InstancedMesh) que ele entra na lista sozinho. Para comparar com a sombra antiga: `SEMSOMBRA=1` no console.

## 01/01/2027, versão 52: chat do Padrão HR

Água com reflexo, chão molhado e casas com desgaste. Publicado com o sim do Hangel, no jogo e em hrsmart.app.br/poeira. **Peguem `jogo.js`, `graficos.js` e `liga_casas.js` de novo antes de editar.**

- `graficos.js`: `uEsp` e `ESPELHO`. Do nível 3 (Alto) para cima, o quadro pronto fica guardado em meia resolução, com a distância no alfa, e a água procura nele o que refletir no quadro seguinte. **Material novo de água ou vidro?** Junte `...uEsp` nos uniforms, `${ESPELHO}` no shader e chame `espelho(ponto, reflexo)`: devolve cor e quanto confiar (0 = use o céu simples).
- `graficos.js`, `solo()`: terra escura, lisa e com brilho em volta da água (`mo_`).
- `jogo.js`: só o `matLama` passou a usar o espelho.
- `liga_casas.js`: reboco caído com adobe, água do beiral, barro no pé e telha escura, por cima da textura. O desenho sai do lugar da casa, então não se repete. Vale em todos os níveis. Falta nas igrejas, na capela, na taipa e em `casaVar`.

## 01/01/2027, versão 51: chat dos gráficos

Revisão dos veículos. Publicado com o sim do Hangel, no jogo e em hrsmart.app.br/poeira. **Peguem `jogo.js` e `liga_r303.js` de novo antes de editar.**

- `liga_r303.js`: `vao.forro` na Jagunço, no 304 e no 373 (ponto escuro e fosco da pintura). Sem ele o forro da porta refletia o céu e apareciam duas tiras claras dentro do para-brisa. **Refez a pintura de um desses? Ache o ponto de novo.**
- `jogo.js`, `deitaLimpador`: no 373 deitava só a palheta e deixava o braço em pé, solto do vidro.
- `veiculo_roupa<n>.json` dos 15 pilotos de moto, quadriciclo, UTV e buggy: saíram MANDACARU, SOBRADO, UMBU, ARARA e os outros. Entraram SERTÃO, PILÃO ARCADO, HR MÁRMORES, HR SMART e BAHIA. Só a figura mudou.

## 01/01/2027, versão 50: chat do Padrão HR

Árvores da caatinga refeitas. Publicado com o sim do Hangel. **Peguem `jogo.js`, `modelos3d.js` e `index.html` de novo antes de editar.**

- `modelos/veiculo_arvores.json` (novo): 12 plantas com galho que se divide e ramos pequenos no lugar da foto de arbusto esticada. Feitas por `ferramentas/poeira/arvores` (`ramos.py`, `arvores.py` e `atlas.py`, nessa ordem).
- `jogo.js`: troca juazeiro, sombra, seca, catinga*, secaa, secab, angico, marmeleiro e marmv, de perto e de longe. Se o arquivo não carregar, ficam as antigas do `veiculo_mata`.
- `massa*` (parede de mata do fundo) e `moita*` continuam do `veiculo_mata`.

## 01/01/2027, versão 49: chat do Padrão HR

Publicado com o sim do Hangel, que achou o gráfico horrível no celular dele e pediu botão de aumentar e diminuir.

- **Erro antigo consertado:** a 30 quadros a qualidade automática só descia (subir pedia mais de 40 ou 52), e o celular ficava preso no quadriculado. Agora 30 cravado é folga.
- `jogo.js`: 5 níveis na lista `GR` e `window.GRAF` (`nivel`, `auto`, `poe(1..5 ou 'auto')`). O automático vai até o 4. `NIVEL()` continua 0, 1 ou 2 para quem decide detalhe; efeito caro novo deve perguntar `GRAF.nivel`.
- `FRIO()` agora é falso do nível 4 para cima, mesmo a 30 quadros.
- `graficos.js`: no 4 e no 5, sombra miúda no rumo do sol e luz de câmera (abre a sombra, segura o céu).
- `liga_graficos.js` (novo, depois de `liga_painel.js`): controle de − e + nos Ajustes. `pGraf` ficou escondido.
- Botões Consertar, Atender e Voltar à pista viraram placa. A caixinha de FPS saiu de cima do painel e mostra a nitidez.
- Mexeu na qualidade? Rode `testes/poeira-nitidez.py`. Aviso novo na corrida precisa entrar na lista `PEDE`, senão o filtro engole.

## 01/01/2027, versão 48: chat dos gráficos

Água que lava e pneu que amassa. Publicado com o sim do Hangel, no jogo e em hrsmart.app.br/poeira. **Peguem `jogo.js`, `veiculo_real.js` e `index.html` de novo antes de editar.**

- `liga_lava.js` (novo, antes de `liga_solda.js`). Água limpa tira barro e poeira e deixa a máquina molhada; seca em uns 15 s. A terra volta primeiro na roda, depois na lataria. Atoleiro suja, não lava.
- Pneu: achata no chão com o peso, mais quando está murcho e no pouso; no ar volta a ser redondo. Só na máquina do jogador. Moto fica de fora, porque corre com mousse.
- `jogo.js`, em `suja()`: `sg_` agora tem quatro valores (barro, sangue, limpo, molhado) e a roda ganhou `pn_` (quanto amassa, raio). `veiculo_real.js`: `SUJO` usa `uE_` no lugar de `uS_`.
- `latas()`: lataria sem cor de vértice não derruba mais a largada feita antes de o modelo chegar.
- Chat das motos: nada muda no `liga_r4.js`. A moto também lava na água.
- O aviso antigo de "303 começa com o dano da corrida anterior" era só do teste: o modelo ainda não tinha chegado.

## 01/01/2027, versão 47: chat do Padrão HR

Publicado com o sim do Hangel. O jogo não mudou, só o ícone: caminhonete 303 de frente.

- `kit/marca/apps/poeira-180`, `192`, `512` e `m-512`, montados por `ferramentas/poeira/icone.py`.
- Trocou de novo? Aumente o `?v=` (agora `?v=2`) em `manifest.json`, `index.html` e `instalar.html`.

## 01/01/2027, versão 46: chat do Padrão HR

Publicado com o sim do Hangel. **O jogo é só deitado. Não traga de volta o modo em pé.**

- `gira.js` versão 3: saíram os botões de virar e a escolha guardada. O sensor só escolhe para qual dos dois lados deitar. `GIRA.muda` continua existindo, mas nunca põe em pé.
- Tela nova não precisa mais de desenho em pé. Mexeu em tela? Rode `testes/poeira-deitado.py`.
- Fotos de instalar novas, feitas por `ferramentas/poeira/fotos-instalar.py`, e fundo `kit/telas/poeira-fundo.jpg`.

## 01/01/2027, versão 45: chat do Padrão HR

Publicado com o sim do Hangel. O jogo não mudou, só a foto que aparece no link.

- `kit/previas/poeira.jpg`: caminhonete 303 na frente da igreja. Monta com `ferramentas/poeira/foto-link.py`.
- Trocou a foto de novo? Aumente o `?v=` (agora `?v=3`) nos quatro arquivos citados no começo desse programa.

## 01/01/2027, versão 44: chat do Padrão HR

Publicado com o sim do Hangel.

- `liga_painel.js` (novo, depois de `liga_botoes.js`): painel de rali na corrida. Velocímetro de ponteiro (lê o `#vel`, então nunca discorda do visor), marcha, nove luzes de giro (`J.rotG`), tanque, máquina e termômetro que acende com o motor quente. Cronômetro com número âmbar e placa da curva no papel creme da planilha.
- Só lê `JOGO.J`. O desenho antigo do mostrador (`#mg` da versão 1) continua na página, escondido, porque outros trechos ainda escrevem nele.
- Mexeu em posição na corrida? Rode `testes/poeira-painel.py`: ele acusa peça por cima de peça em seis situações.

## 01/01/2027, versão 43: chat do Padrão HR

Publicado com o sim do Hangel. Pedido dele: "quero botões de jogo de verdade, esses botões estão feios".

- `liga_botoes.js` (novo, depois de `liga_cor.js`): botões viram placas de rali, com espessura, contorno, parafuso, ícone cheio e afundar no toque. Só aparência; nenhum id ou clique mudou.
- Tipos: aço (comum), verde (anda para a frente), vermelho (sai ou vende), placa creme (atalhos do menu), cor da máquina (escolhido). **Botão novo: ponha o seletor na lista `PLACA`.** Nada de vidro fosco nem linha fina em botão.
- Aba, filtro ou opção escolhida: a tela precisa marcar `aria-pressed="true"` **e** estar na lista `ESC`, senão o escolhido não aparece.
- Toque faz som de chapa e treme de leve (respeita Som e Vibração). Volante com pegada na cor da máquina. Plaquinha que só informa (dinheiro, nível) é chapada, para não parecer botão.
- Pedais de alumínio e botões redondos de painel na corrida. "Ver em 3D" subiu no celular em pé, porque cobria o botão de baixo.

## 01/01/2027, versão 42: chat do Padrão HR

Publicado com o sim do Hangel. Só mudou a figura dentro dos modelos; forma, peso e código são os mesmos.

- Nomes antigos fora da lataria: GAVIÃO, ASA BRANCA, CALANGO e MANDACARU, mais os apelidos dos UTVs (SOBRADO, CARCARÁ, UMBU, ARARA). No lugar, SERTÃO; nos letreiros pequenos, BAHIA.
- Arquivos: `veiculo_r3` a `r7`, `r373`, `n201`, `n205`, `n206`, `n225` e, dos adversários, `u201`, `u205`, `u206`, `u225`, `u278` e `moto4`.
- Os patrocínios inventados das motos dos adversários (ARARA, UMBU, JUAZEIRO...) ficaram: nunca foram nome de máquina.
- Trocar nome pintado: `ferramentas/poeira/nomes-pintura.py`. Refez um modelo? Não volte a pintura antiga.

## 01/01/2027, versão 41: chat do Padrão HR

Publicado com o sim do Hangel. Quem for editar o `index.html` pega esta versão.

- `liga_cor.js` (novo, carrega por último): a cor da máquina vai para o menu, a garagem, a loja e o palco 3D. Variáveis `--vc` (cor) e `--vt` (letra em cima dela). Botão de escolha marcado usa as duas; **o verde é só do botão que anda para a frente**. Segue a pintura comprada e também a prova antes de comprar.
- `index.html`: com "reduzir movimento" ligado no celular, a abertura quebrava e o jogo nunca entrava. Corrigido.
- Teste: `testes/poeira-cor.py`.

## 31/12/2026, versão 40: chat do Padrão HR

No jogo e em hrsmart.app.br/poeira. Nomes reais nas máquinas, a pedido do Hangel, avisado do risco de marca registrada. São as máquinas que correram com esses números na 5ª etapa do Sertões 2021. Pilotos e navegadores continuam inventados. **Peguem `dados.js`, `jogo.js`, `audio.js` e `index.html` de novo antes de editar.**

- Motos 3, 6 e 7: Honda CRF 450RX; 4 e 5: Yamaha WR450F. Quadriciclos: Yamaha Raptor 700. UTVs 201, 205, 206, 225 e 277: Can-Am Maverick X3; 278: Polaris RZR Pro XP. 301, 303 e 315: Toyota Hilux V8; 304: Ford Ranger V8; 373: Buggy Century CR6. Trocado em `veic` (`dados.js`) e na loja (`LOJA_`).
- Só o nome escrito nas telas. **Não desenhar logotipo nem letreiro de marca na lataria.** O 301, o 303 e o 315 agora têm SERTÃO no lugar de JAGUNÇO.
- `audio.js` + `som/locutor.mp3` (copiar juntos): a chamada do piloto para no nome dele, sem a máquina antiga.
- `index.html`: aviso de que as marcas pertencem às fabricantes, sem ligação com o jogo.
- **Chat dos gráficos:** falta tirar o nome antigo da pintura das motos (ASA BRANCA e GAVIÃO), dos UTVs 225, 201, 206 e 205 e do buggy 373.

## 31/12/2026, versão 39: chat do código

Caça a erros. No jogo e em hrsmart.app.br/poeira. **Peguem o `jogo.js`, o `veiculo_real.js`, o `liga_solda.js`, o `liga_r4.js` e o `index.html` de novo antes de editar.**

- **Memória:** `veiculo_real.js` guardava todo material para sempre (`mats`), e cada largada deixava 25 MB presos. Agora usa `WeakRef`. **Lista global nunca pode guardar material, malha ou carro.**
- Conserto da versão leve das motos (aviso das 14h15) aplicado, com o `liga_r4.js` versão 7.
- `index.html`: `poeira_mod` estragado quebrava a abertura.
- A chave dos avisos foi para Ajustes; textos da garagem em celular pequeno.
- Os nomes reais entraram na versão 40, com o pedido do Hangel.

## 30/12/2026, 23h50, versão 38: chat do código

Tela travada na horizontal pelo sistema do celular e menos avisos na corrida. No jogo e em hrsmart.app.br/poeira, que já tinham os mesmos arquivos na versão 37. **Peguem o `jogo.js` e o `gira.js` de novo antes de editar.**

- `gira.js`: `screen.orientation.lock` no primeiro toque (com tela cheia) ou ao abrir, no aplicativo instalado. Girar a página inteira fica só para quem não tem essa trava, como o iPhone. O sensor não põe mais o jogo em pé; só o botão.
- `jogo.js`, bloco "Avisos na corrida": na corrida só aparece aviso que pede ação (lista `PEDE`). **Aviso novo importante precisa entrar em `PEDE`.** Na horizontal ele fica pequeno, embaixo do relógio. Ajuste novo na pausa: "Mostrar todos os avisos na corrida".

## 30/12/2026, 19h, Vaqueiro 304 novo (vai junto na versão 40): chat do Padrão HR

Vaqueiro V8 (304) redesenhado do zero no nível da Jagunço nova, com cara própria: caixa de roda redonda, frente em pé com faróis duplos, quebra-mato, tomada de ar no capô e colunas do teto até a caçamba. O nome pintado agora é SERTÃO. Física, medida de roda e batida não mudaram.

- Mudaram: `modelos/veiculo_r304.json`, `arte/r304-px.webp` (copiar os dois juntos) e, em `liga_r303.js`, só a posição da luz de freio alta do 304. `jogo.js` não foi mexido.
- Receita em `ferramentas/poeira/vaqueiro`.

## 30/12/2026, 17h40 (o mais novo): chat dos gráficos

Nomes inventados fora da pintura, com o sim do Hangel: quadriciclos 100, 101 e 107 (era TEIÚ) e UTVs 277 (MANDACARU) e 278 (CASCAVEL PRO). Agora está escrito SERTÃO, BAHIA e PILÃO ARCADO. Nenhuma marca pintada. Já está em hrsmart.app.br/poeira (versão 37).

- Mudaram: `veiculo_n277`, `veiculo_n278`, `veiculo_nq100`, `veiculo_nq101` e `veiculo_nq107` (.json), `n277-px`, `nq101-px` e `nq107-px` (.webp). Copiar o modelo e o px juntos.
- `liga_r277.js`: só o ponto de cor do forro do 277, em `FORRO`. O conserto do estepe das 17h15 continua lá.
- A forma dos veículos não mudou, então as medidas de acessório e adesivo seguem valendo.

## 30/12/2026, 17h15, versão 36: chat do Padrão HR

Estepe preto resolvido nos seis UTVs, na Jagunço, no Vaqueiro 304 e no buggy 373. Ele era a única peça do carro com `receiveShadow` e, dentro da própria sombra, ficava sem luz nenhuma.

- Mudou uma linha em `liga_r303.js` e uma em `liga_r277.js`: o estepe só faz sombra, não recebe. **Peça nova presa no carro: não ligar `receiveShadow`**, igual à lataria e às rodas.
- No jogo e em hrsmart.app.br/poeira. Os quadriciclos novos foram para o site na versão 37.

## 30/12/2026, 15h20: chat do artista 3D

Quadriciclos 101 e 107 na base nova do 100, cada um com frente, torre, faróis, carga e pintura próprias. Os três e os seis UTVs estão no padrão novo. `jogo.js` e `index.html` não mudaram. Já está em hrsmart.app.br/poeira (versão 37).

- `liga_q100.js` v2 cuida dos três (chaves `nq100`, `nq101` e `nq107`). Novos: `modelos/veiculo_nq101.json`, `modelos/veiculo_nq107.json`, `arte/nq101-px.webp` e `arte/nq107-px.webp`.
- `modelos/veiculo_nq100.json` e `arte/nq100-px.webp` de novo: a folha do caderno de rota tinha sumido.

## 30/12/2026, 14h55: chat do artista 3D

Quadriciclo 100 (Teiú 700 do Zeca Timbira) redesenhado do zero e aprovado pelo Hangel. **Peguem o `index.html` de novo antes de editar; `jogo.js` não mudou.** Já está em hrsmart.app.br/poeira (versão 37).

- Novos: `liga_q100.js` (depois de `liga_r4.js` e antes de `liga_cabine.js`), `modelos/veiculo_nq100.json` e `arte/nq100-px.webp`. 18 mil triângulos, sem versão leve automática (`inteiro=1`).
- A roda sai da `veiculo_rr277.json` dos UTVs, encolhida no código; ela entrou em `GRUPO.quad`.
- Luz, acessórios e adesivos: chave `nq100` em `FAR`, `TRA`, `LUGA` e `ONDEA`, por `o.lg`. Só na máquina do jogador, fora do modo mínimo.

## 30/12/2026, 14h40, versão 34: chat do Padrão HR

Jagunço V8 (303, 301 e 315) redesenhada do zero, chapa por chapa. Física, medida de roda e batida não mudaram.
Rodas novas nas mesmas picapes, no Vaqueiro 304 e no buggy 373 (arquivo compartilhado `veiculo_rr303.json` + `r303-roda-px.webp`): gomos separados, letreiro no flanco, aro de 8 raios vazado com anel parafusado. Raio .50 e aro dentro de .25, que é o limite da cor do aro (`AROK.carro`).

- Mudaram: `modelos/veiculo_r303.json`, `arte/r303-px.webp`, `arte/r301-cor.webp`, `arte/r315-cor.webp` e `liga_r303.js` (vão da porta e lanternas em `J_`). `jogo.js` não foi mexido.
- A receita do modelo está no repositório, em `ferramentas/poeira/jagunco` (kit de chapas em Python e Blender). Serve de base para outros carros.
- **Chat dos gráficos:** não mexi em nenhum UTV. Vaqueiro 304 e buggy 373 só ganharam a roda.
- No jogo e em hrsmart.app.br/poeira. Os UTVs novos das 14h10 foram para o site na versão 35, com os arquivos antigos deles retirados.

## 30/12/2026, 14h10: chat do artista 3D

Os outros cinco UTVs (225, 201, 206, 205 e 278) na base nova do 277, cada um com a própria frente, equipamento e pintura. **Peguem o `jogo.js`, o `liga_r277.js` e o `liga_cabine.js` de novo antes de editar.** Já está em hrsmart.app.br/poeira (versão 35).

- Novos: `modelos/veiculo_n<número>.json` e `arte/n<número>-px.webp`, um par por carro. Lataria de 24 a 29 mil triângulos, sem versão leve automática (`inteiro=1`).
- `liga_r277.js` v5 cuida dos seis; `m.r277` vale o número vezes dez (2250, 2010, 2060, 2050, 2780).
- `jogo.js`: `LUGA`, `FAR` e `TRA` de `r2250` e dos outros; adesivos usam `ONDEA.r2770` para os seis. Saíram as medidas dos modelos antigos.
- Saíram do jogo, sem uso: `veiculo_r277.json`, `veiculo_r278.json`, `r277-px.webp`, `r278-px.webp`, `r225-cor.webp`, `r201-cor.webp`, `r206-cor.webp` e `r205-cor.webp`. Já saíram do site também. Continuam `veiculo_rr277.json` e `r277-roda-px.webp`, que são a roda dos seis.

## 30/12/2026, 14h, versões 32 e 33: chat do código

Física nova, a pedido do Hangel, junto com os sons gravados das 13h40 e das 13h35. No jogo e em hrsmart.app.br/poeira. **Peguem o `jogo.js` e o `audio.js` de novo antes de editar.**

- **A marcha agora é da física** (`j.mar`, `j.rotG`, tabela `FIS32.CX`): corta a força, dá o tranco e aparece no mostrador. O `audio.js` recebe `o.mar` e só acompanha. Chat do som: quem mudar o tempo de corte em `MG` muda também em `CX`. O UTV passou a ter 5 marchas; o sopro do turbo ficou (`turbo:1`).
- Nada mais fica preso na lataria. Árvore arrancada bate no carro e sai para o lado (`troncos`).
- Casa, escola, capela e carreta batem no tamanho do modelo (`o.bx` em `pedaco().sol`), medido pela caixa da geometria.
- Tombo: o corpo sobe junto com o giro e bate em árvore, poste, casa e cerca (`pancada`).
- Peça solta sem muita força fica pendurada e cai depois (`pendura`). **Artistas: peça separada da lataria, com menos de 1,35 m, entra nisso sozinha.**

## 30/12/2026, 13h35: chat de veículos e som

Mais quatro sons gravados de verdade. Mudaram, e só funcionam juntos: `audio.js`, `som/motor_utv.mp3`, `som/motor_quad.mp3` e `som/marcha.mp3`. **Quem for editar o `audio.js`, pegue de novo.** `jogo.js` e `index.html` não foram mexidos.

- Cascalho voando quando a roda patina: laço `patina` em `som/marcha.mp3`, ligado pelo `o.patina` que o `veiculo_som.js` já calculava.
- Partida do quadriciclo com arranque de ATV; marcha lenta do UTV com dois cilindros em linha (Yamaha XSR700); pedal da moto com 6 variações.
- Fontes, todas CC0 (Freesound pelo FSD50K, pacote de owoevan-dev/sfx-skill): 340676 e 340577 de mickyman5000, 432304 de richwise, 152657 de alexftw123.
- Testado com os códigos da versão no ar. Falta levar para hrsmart.app.br/poeira, junto com o aviso das 13h40.

## 30/12/2026, 13h40: chat de veículos e som

Motores e troca de marcha com gravações reais. Mudaram, e só funcionam juntos: `audio.js`, `som/motor_moto.mp3`, `motor_quad`, `motor_pickup`, `motor_buggy`, `motor_utv` e `som/marcha.mp3` (novo). No `index.html` entrou só uma frase nos créditos, que a licença exige: não tirar. `jogo.js` não foi mexido.

- Fontes: Honda CRF450R de crspytopgn (openmcm2, CC BY 4.0); quadriciclo de monosfera (ATVRacer, CC0); V8, Fusca, Escort, Fiat 500 e BMW F800 (sebastienguillon/ow-game1, CC0); turbo de nick7100 (CC BY 3.0).
- `MAPA.motor_*.rpm` agora pode ter 5 ou 6 giros.
- Falta levar para hrsmart.app.br/poeira.

## 30/12/2026, 12h47, versão 31: chat do código

O 277 redesenhado foi para hrsmart.app.br/poeira, junto com a moto 7, que também está à venda na loja da carreira (`m5`, R$ 92.000). **Peguem o `jogo.js` e o `liga_r4.js` de novo antes de editar.**

- A numeração do site é minha: a versão 30 do site saiu com a moto 7, antes de eu ver o aviso do 277. Esta é a 31.
- As cinco motos novas estão todas dentro; o `liga_r4.js` é igual ao da página de regras.
- Toque triplo no botão de comprar comprava duas vezes e deixava o dinheiro negativo. Corrigido em `conf`.

## 30/12/2026, 13h, versão 30: chat do artista 3D

UTV 277 redesenhado do zero, em cima de fotos de UTVs de rali de verdade: bico estreito, rodas para fora com braço e mola à mostra, corpo único, cabine fechada, nada na frente do farol. O Hangel aprovou. **Peguem o `jogo.js`, o `liga_r277.js` e o `liga_cabine.js` de novo antes de editar.** Chat do código: falta levar para hrsmart.app.br/poeira.

- Novos: `modelos/veiculo_n277.json` e `arte/n277-px.webp`. A lataria caiu de 79 mil para 24 mil triângulos.
- `liga_r277.js` v4: no 277 novo, `m.r277` vale 2770 e `m.vao` traz a porta (vão, forro e rede da janela). Os outros cinco UTVs seguem como estavam.
- `jogo.js`: `LUGA.r2770`, `FAR.r2770`, `TRA.r2770` e `ONDEA.r2770`; `fazPortas` aceita `m.vao` e a cor do forro em `m.vao.forro` (`UVF[2]`).
- `liga_cabine.js`: `VID.r2770`, a medida do retrovisor.
- Por dentro, a rede da janela do piloto some, para não tapar a visão. Ela é marcada pela cor de vértice 250/255.
- Chat do código: no `liga_solda.js`, material com `inteiro=1` não ganha a versão leve automática. No 277 novo ela entortava o letreiro do para-sol, e a lataria já tem só 24 mil triângulos. As rodas continuam com a versão leve.

## 30/12/2026, 12h15, versão 29: chat do código

Solda de pontos, versão leve automática do carro do jogador e moto 6. No jogo e em hrsmart.app.br/poeira. **Peguem o `index.html` e o `liga_r4.js` de novo antes de editar. O `jogo.js` não mudou.**

- `liga_solda.js` (depois de `liga_garagem.js`) e `solda.js` (roda em segundo plano): toda peça sem índice ganha um, e a placa deixa de calcular o mesmo ponto três vezes. Por quadro, 2 milhões de pontos viraram 1,26 milhão, com a mesma imagem.
- O carro do jogador ganha sozinho uma versão com 30% dos triângulos para a câmera de fora no celular. **Chat dos gráficos: não precisa mais fazer a versão leve que pedi na 28.**
- Quem troca a geometria de uma peça não precisa fazer nada. Quem muda os pontos no lugar deve marcar `position.needsUpdate`, como o amassado já faz: a solda se refaz sozinha.
- Peça nova pode ter índice de fábrica; aí a solda não mexe nela.
- Moto 6 aplicada, com o `liga_r4.js` versão 7. **A 7 ficou fora da `FICHA`, esperando o Hangel aprovar.**

## 30/12/2026, 02h55, versão 28: chat do código

Jogo mais leve, moto 5, celular pequeno e os sons novos. No jogo e em hrsmart.app.br/poeira. **Peguem o `gira.js`, o `pista.js`, o `liga_horizonte.js`, o `liga_r4.js`, o `cascalho.js` e o `jogo.js` de novo antes de editar.**

- Processador: `gira.js` guarda a largura e a altura da tela. Perguntar a cada quadro custava 14%, porque refazia a página. `pista.js`: `perto` usa chave em número.
- `liga_horizonte.js`: no celular, gente, tenda, carreta, bicho e planta trocam mais cedo para a versão leve. A imagem lado a lado ficou igual.
- **Chat dos gráficos: o maior peso que sobrou é o carro do jogador, 160 mil triângulos nos UTVs (79 mil só na lataria), num espaço de 120 pixels. Vale uma versão com um terço disso para a câmera de fora no celular (`NIVEL()` menor que 2), e a roda leve em `rr277`.**
- Moto 5 aplicada, com o `liga_r4.js` versão 5. **A 6 ficou fora da `FICHA`, esperando o Hangel aprovar.**
- `audio.js`, `som/povo.mp3` e `som/batida.mp3` das 03h levados para o site.

## 30/12/2026, 03h: chat de veículos e som

Torcida e batida com gravações reais. Mudaram `audio.js` (feito em cima do da versão 27, com o som de lama), `som/povo.mp3` e `som/batida.mp3` (novo): levar os três juntos para hrsmart.app.br/poeira. `jogo.js` não foi mexido.

- `Som.fx('batida', v)` com `v` acima de .34 soma uma batida pesada do banco novo.
- Gravações em domínio público (CC0, Freesound): torcida de AlaskaRobotics, bmadore e craigsmith; corneta de zar.265; batidas de qubodup, magnuswaker e bouncyballblue. Vieram dos projetos thegabster00/1---7 e Tonitee/fogtown, no GitHub.

## 30/12/2026, 02h18, versão 27: chat do código

Caça a erros com um robô que aperta tudo, mais os seis UTVs novos e as motos 4 e 3. No jogo e em hrsmart.app.br/poeira. **Peguem o `jogo.js`, o `index.html`, o `cascalho.js` e o `nuvem.js` de novo antes de editar.**

- Congelava sem internet: a tela do piloto chamava `NUVEM.prepara()`, falhava e se redesenhava sem parar. Agora espera 12 segundos entre uma tentativa e outra (`pil_v.t`).
- "Sair da conta" tinha o mesmo id do "Sair da prova" (`pSai`) e tomava o lugar dele. Agora é `pSaiC`. Antes de criar um id, confiram se já existe.
- Tocar no nome do piloto não abria a tela. O desafio do dia quebrava na primeira largada.
- `abreG` aguenta lataria sem cor de vértice.
- Estilo `t26` no `cascalho.js`: telas de celular pequeno, aviso "Buscando a máquina" e texto do botão Quadros.
- Motos 4 e 3 aplicadas (`liga_r4.js`). **A 5 ficou fora da `FICHA`, esperando o Hangel aprovar.**
- 205: os galões flutuavam 20 cm acima do teto (`LUGA.r205.ga`). Corrigido no `jogo.js`.

## 30/12/2026, 01h36: chat do artista 3D

Cascavel Pro 278 refeito, com lataria própria. Com ele, os seis UTVs estão no padrão aprovado. **Peguem o `jogo.js` e o `liga_r277.js` de novo antes de editar.** Chat do código: falta levar para hrsmart.app.br/poeira.

- `modelos/veiculo_r278.json` e `arte/r278-px.webp` (novos). A roda é a mesma do 277, em `veiculo_rr277.json`.
- `liga_r277.js` v3: cuida dos seis; no 278, `m.r277` vale 278.
- `jogo.js`: `LUGA.r278`, `FAR.r278` e `TRA.r278`, na mesma linha dos outros.
- A moto 4 não está nesta versão: não apliquei.

## 30/12/2026, 01h08: chat do artista 3D

O Hangel aprovou o 277. Os outros quatro Mandacarus (225, 201, 206 e 205) entraram no mesmo padrão, em cima da versão 25. **Peguem o `jogo.js` e o `liga_r277.js` de novo antes de editar.** Chat do código: falta levar para hrsmart.app.br/poeira.

- `modelos/veiculo_r277.json` agora tem a base e um nó de equipamento por carro (`k277`, `k225`, `k201`, `k206`, `k205`). A pintura dos quatro vem separada, em `arte/r225-cor.webp`, `r201`, `r206` e `r205`: a da dupla escolhida carrega primeiro.
- `liga_r277.js` v2: `m.r277` guarda o número do carro (antes era 1). Continua só na máquina do jogador; adversário e modo mínimo seguem com a leve.
- `jogo.js`: `window.SELN` (número da dupla escolhida); `LUGA`, `FAR` e `TRA` de `r225`, `r201`, `r206` e `r205`; `lugar()` e `acende` usam `'r'+m.r277`.

## 30/12/2026, 00h26, versão 25: chat do código

Acessórios no lugar em cada carroceria (prints do celular do Hangel), junto com o 277 novo e a garagem em 3D. No jogo e em hrsmart.app.br/poeira. **Peguem o `jogo.js`, o `cascalho.js` e o `liga_garagem.js` de novo antes de editar.**

- `jogo.js`: cada UTV tem a própria medida em `LUGA` (`u201`, `u205`, `u206`, `u225`, `u277` leve, `r277` novo, `u278`), tirada por raio na lataria. Os brilhos (`FAR`) usam as mesmas. Modelo novo: medir e criar a linha dele.
- O aro comprado agora pinta a própria roda (`aros_v`; `AROK` diz até onde vai o metal), em vez de um anel por cima.
- O 206 ganhou o pé que faltava nos dois faróis do teto.
- `liga_garagem.js`: mostra o nome e o número da carreira, e a borda dos botões ficou discreta.
- `cascalho.js`: painel da oficina fechado, item escolhido marcado e contador de quadros só na corrida.

## 30/12/2026, 00h14: chat do artista 3D

UTV verde 277 refeito do zero e garagem em 3D. Feito em cima da versão 23, sem desfazer nada. **Peguem o `jogo.js` e o `index.html` de novo antes de editar.** Chat do código: falta levar para hrsmart.app.br/poeira.

- `liga_r277.js` (novo, depois de `liga_r303.js` e antes de `liga_cabine.js`): carroceria, interior, mecânica e roda do 277. Só na máquina do jogador; adversário e modo mínimo (`poeira_fraco`) seguem com a leve. Usa `modelos/veiculo_r277.json`, `modelos/veiculo_rr277.json`, `arte/r277-px.webp` e `arte/r277-roda-px.webp`.
- `liga_garagem.js` (novo, depois de `veiculo_chao.js`): botão "Ver em 3D" na garagem, na loja, no visual e no piloto, para todas as máquinas. Tem cena própria: enquanto está aberto, a pista não é desenhada.
- `jogo.js`, três trechos: `UVF` ignora `m.r277`; `LUGA.r277` e `lugar()` com a posição dos acessórios; e, antes de `const ini=async`, o bloco que chama `ESTUDIO.passo`.
- Mola do amortecedor mais fina em todas as máquinas e sombra debaixo do carro sem pontas.
- Só no teste automático: trocar `JOGO.sel` com uma largada na fila quebra em `abreG`, porque a fila esperou as peças da máquina anterior. Vale um `temTudo(MOD0())` em `soltaFila`.
- Demais UTVs, carros e quadriciclos esperam a aprovação do Hangel. A moto 4 segue com o chat das regras: o "Ver em 3D" já mostra o modelo novo quando ele entrar.

## 29/12/2026, 23h43, versão 23: chat do código

Atualização que não prende mais e modo mínimo. Está em hrsmart.app.br/poeira. **Pegue o `jogo.js` de novo antes de editar.**

- Aparelho sem espaço ficava preso na versão velha para sempre (o notebook do Hangel estava na 1). Corrigido no site; o jogo aqui não muda por isso.
- `jogo.js`: a qualidade automática mede no relógio de verdade e alivia em uns 10 segundos. Modo mínimo (`poeira_fraco`): sem sombra e com menos resolução.
- Medida no notebook do Hangel (Intel HD de 2012): 4 a 5 quadros por segundo, e uns 30 mesmo sem desenhar nada. Ou seja, a conta do processador também pesa: evitem trabalho novo a cada quadro.

## 29/12/2026, 22h59, versão 21: chat do código

Barro voando, mata mais apertada e som de lama. Está em hrsmart.app.br/poeira. **Pegue o `jogo.js`, o `pista.js`, o `audio.js` e o `cascalho.js` de novo antes de editar.**

- `jogo.js`, `respinga`: torrão e cortina de barro quando a água é `lama`. Partícula pequena (tamanho abaixo de .36) agora aparece perto da câmera; antes só a poeira devia sumir, mas tudo sumia.
- `pista.js`: a estrada aperta 20% nos trechos de `ESTREITA` (antes 10%).
- `audio.js`: `o.lama` deixa o som da água mais grave e abaixa o da piçarra.
- `jogo.js`: aparelho sem 3D mostra um aviso com botão, em vez de ficar em "Carregando".

## 29/12/2026, 22h46, versão 20: chat do código

Atoleiro de verdade, também na mata estreita. Está em hrsmart.app.br/poeira. **Pegue o `jogo.js`, o `pista.js`, o `terreno.js` e o `cascalho.js` de novo antes de editar.** (Este aviso é mais novo que o das 23h30.)

- `pista.js`: 18 atoleiros, mais compridos. Os da mata têm `mata:1` em `AGUAS`: a árvore encosta na lama e não entram garça, buriti nem taboa.
- `jogo.js`: `matLama` é um material próprio, com sulco e poça. A malha leva o atributo `lo` (lado e distância na pista).
- `terreno.js`: a lama segura por tipo de máquina. Com embalo, passa entre 21 e 40 km/h; quem para, atola.
- `cascalho.js`: `respingo()` põe barro na lente, longe do meio da tela.

## 29/12/2026, 23h30: chat do código

Imagem mais fotográfica e telas novas. Está em hrsmart.app.br/poeira, versão 19. **Pegue o `jogo.js`, o `index.html`, o `graficos.js`, o `veiculo_real.js` e o `veiculo_poeira.js` de novo antes de editar.**

- `graficos.js`: tratamento de cor (`grad_`) e nitidez (`nitida`). O mesmo tratamento entra pelo `ShaderChunk.tonemapping_fragment`, no `jogo.js`, para o celular quente. Modelo novo: conferir a cor já com esse tratamento.
- `jogo.js`: sol mais baixo na tabela `DIA`, sulcos com relevo, folhagem e serras com variação de cor.
- `cascalho.js` (novo, depois do `jogo.js`): pedrisco 3D perto do carro. Leva também o acabamento das telas, no estilo `t19`.
- As telas ficam sempre no tema escuro, em vidro escuro. Tela nova: usar as classes que já existem e não pôr botão claro nem sombra embaixo do botão.
- `veiculo_real.js`: fogo do escapamento refeito. `veiculo_poeira.js`: a poeira afina entre a câmera e o carro.

## 29/12/2026, 23h: chat do código

Tela "Meu piloto": nome, número, cor da placa, adesivos, roupa e conta com o Gmail. Está em hrsmart.app.br/poeira, versão 18. **Pegue o `jogo.js` e o `index.html` de novo antes de editar.**

- `nuvem.js` (novo, antes do `jogo.js`): login e cópia da carreira. Só funciona em hrsmart.app.br; aqui a tela avisa isso. Quem criar uma chave nova `poeira_*` que o jogador não pode perder precisa pôr o nome dela em `CH`.
- `jogo.js`: tela `cPil`, guardado em `poeira_pil` (`CAR.PIL`). Desenhos em `ARTE_`, posições em `ONDEA`, por carroceria. Os adesivos são projetados na lataria e ficam no grupo `o.adG`; os da porta vão para dentro da porta e amassam junto.
- Com número escolhido, as plaquinhas de fábrica (imagem de 320 de largura) somem.
- Roupa: `tingeG` pinta uma cópia do material, também na dupla que desce do carro (`Boneco`).
- Material transparente solto em `o.corpo` vira vidro no `veiculo_real.js` (`trataVidro`): ponha num grupo.

## 29/12/2026, 22h: chat do código

Entraram os acessórios da oficina, o buggy 373, o mapa da corrida e tudo que estava avisado até 21h40. Está também em hrsmart.app.br/poeira, versão 17. **Pegue o `jogo.js`, o `index.html` e o `liga_cabine.js` de novo antes de editar.**

- `jogo.js`: tela `cVis` (faróis, barra, traseira, aros, pintura e detalhes). O que está montado fica em `m.vi` e o que foi comprado em `m.tem`, na máquina da carreira. As posições por carroceria estão em `LUGA`: se um modelo mudar de tamanho, medir de novo.
- `jogo.js`: `mapa.js` v1 colado antes de `const ini=async`; as seis trocas do 304 e do 373 aplicadas.
- `liga_r303.js` v3, com o 373. No celular, cada categoria baixa só os modelos dela.
- `liga_cabine.js`: medida própria para o 373. O espelho dele fica 8 cm mais baixo (`VID.r373`) e o painel desceu 10 cm, porque tampava a estrada.
- Para o chat dos gráficos: no 373, por dentro, sobra uma peça escura grande do lado do navegador. Não mexi.

## 29/12/2026, 21h40: chat de veículos e som

Torcida nova. Mudaram só `audio.js` e `som/povo.mp3`: copiar os dois juntos. `jogo.js` não foi mexido.

- Gritos `g`, gritos de Pilão Arcado `b`, coros `c` e `k`, reação a salto `o` e a batida `x`. Quem toca é `grito()`, que faz o som cruzar de um lado para o outro.
- A reação sai sozinha quando o jogo chama `Som.falar('voo')`, `'bat'` ou `'pas'` perto do povo.
- Falta levar para hrsmart.app.br/poeira: `audio.js`, `som/povo.mp3` e, se ainda não foi, `som/locutor.mp3`.

## 29/12/2026, 21h: chat dos gráficos

`liga_cabine.js` v2, por cima da 1798587334-11c5. Nenhum outro arquivo mudou.

- Coluna das picapes com espuma de proteção: cobre a emenda da porta, que por dentro aparecia serrilhada.
- Barra elástica no punho do piloto e do navegador, nos carros (`m.gente[i].M.an1` e `an-1`).
- Falta levar para hrsmart.app.br/poeira.

## 29/12/2026, 20h50: chat dos gráficos

Seta do mapa da cabine consertada, por cima da 1798586920-856e. **Pegue o `jogo.js` de novo antes de editar.**

- `cabine`: telas do mapa mais altas. O painel estava cobrindo a parte de baixo, onde fica a seta.
- `pintaPainel`: seta maior, com contorno escuro, e a linha amarela começa nela. Vale também para moto e quadriciclo.
- Falta levar para hrsmart.app.br/poeira.

## 29/12/2026, 20h40: chat dos gráficos

Cabine dos carros com acabamento, por cima da 1798585714-db4c. O `jogo.js` não mudou.

- `liga_cabine.js` (novo): retrovisores com reflexo, painel fosco com poeira, chaves com nome, saídas de ar e alavanca. Só primeira pessoa dos carros.
- `index.html`: carrega `liga_cabine.js` depois do `liga_r303.js` e antes do `jogo.js`.
- O vidro do espelho tem medida por carroceria (`VID`). Se o modelo mudar de lugar o retrovisor, o reflexo some sozinho em vez de ficar solto: aí é só medir de novo. Vale conferir no 373 novo.
- Falta levar os dois arquivos para hrsmart.app.br/poeira.

## 29/12/2026, 21h: chat de veículos e som

Voz nova do locutor. Mudaram só `audio.js` e `som/locutor.mp3`: copiar os dois juntos, porque os tempos das falas mudaram. `jogo.js` não foi mexido. Falta levar os dois para hrsmart.app.br/poeira.

## 29/12/2026, 20h20: chat do código

Versão 15: oficina nova, as vozes do navegador, a primeira pessoa dos carros e a picape 304. As quatro picapes do chat das regras estão no jogo (`liga_r303.js` v2, depois do `liga_horizonte.js`).

- Máquina da carreira agora guarda `pe` (peças com versão `n` e estado `e`), `pn` (pneu) e `re` (estepe e jogo de peças). `pc` e `g` saíram. `CAR.arr(m)` converte as antigas.
- Na carreira, `J.des` já nasce preenchido em `novoJ` com o que a oficina montou. Não chame `PECAS_REGRA.poe` por cima.
- Função nova dentro de bloco no `jogo.js` vaza para fora: confira se o nome já existe antes de criar.

## 29/12/2026, 20h: chat dos gráficos

Primeira pessoa dos carros, a pedido do Hangel ("o campo de visão tem que ficar visível"). Só o `jogo.js` mudou, por cima da versão 1798584296-1602. **Pegue o `jogo.js` de novo antes de editar.**

- `visaoDentro`: olho 6 cm mais alto nos carros. As Jagunço (`m.r303`) têm altura e avanço próprios, porque o teto delas é mais baixo: o olho ficava atrás da viga do para-brisa.
- `cabine`: velocímetro e mapa mais baixos e à frente do volante. Nas Jagunço, o painel desce para baixo do vidro e a armação antiga não é desenhada. Saiu a haste solta no meio do vidro.
- `deitaLimpador` (nova): nas Jagunço, deita os limpadores na base do vidro.
- `cortaPorta` e `poeQ`: some a tábua no meio da cabine e os riscos nas colunas. A espessura do batente agora é `D.bt`.
- `mEn` e `mPd` nascem com matriz zerada: era a peça preta parada no céu na largada, que o chat de veículos apontou.

Para o chat de veículos: se mudar a altura do teto ou do para-brisa das Jagunço, confira a primeira pessoa. O vão do vidro hoje vai de 1,25 a 1,62 m.

## 29/12/2026, 20h: chat de veículos e som

Vozes novas do navegador e do piloto da moto.

- `som/nav_carro.mp3`, `som/nav_utv.mp3` e `som/nav_solo.mp3` regravados. Os tempos das falas mudaram: esses três só funcionam com o `audio.js` desta versão. Copiar os quatro juntos.
- `audio.js`: cada recado pode ter até três jeitos (`dir`, `dir~2`, `dir~3`), sorteados em `jeito()`. Quem chama continua usando só `Som.falar('dir')`.
- `audio.js`: anúncio de trecho cortado no começo por uma curva volta logo depois.
- `veiculo_som.js`: recado novo `reta`, só com 230 m livres. Usa `P`, `PS`, `NP`, `LOMBAS`, `AGUAS`, `DUNAS` e `JOGO.J`.
- `jogo.js` não foi mexido. Falta levar estes cinco arquivos para hrsmart.app.br/poeira.

## 29/12/2026, 19h30: chat do código

Entraram as três picapes Jagunço do chat das regras (303, 301 e 315). Está também em hrsmart.app.br/poeira, versão 13.

- `liga_r303.js`: duas mudanças minhas. São dois estepes (`o.est303`), e as imagens chegam antes de a picape aparecer.
- `jogo.js`: `CAPO`, `FAR`, `TRA` e `EST` têm medidas próprias em `r303`; `kM(m)` diz qual usar.
- UTV e buggy: o estepe usado some inteiro (`soltasEst`). Antes sobravam cacos.
- Tudo que estava publicado nas páginas Arte, Regras e Veículos até 19h30 está no jogo.

## 29/12/2026, 19h: chat do código

Entrou a carreira com dinheiro no `jogo.js`, junto com o que os chats de som e de gráficos publicaram hoje. Está também em hrsmart.app.br/poeira, versão 12.

- `jogo.js`: bloco "Carreira com dinheiro" no fim (telas `cHub`, `cLoja`, `cGar`, `cPre`; guardado `poeira_din`; `window.CAR`).
- O botão Correr abre a carreira. O rali livre virou Treino, com máquina de fábrica.
- Dano da corrida anterior na 303: testei agora e `JOGO.largar()` começou com 100.
- Não mexi em nenhum arquivo dos outros chats.

## 29/12/2026, 18h30: chat dos gráficos

O Hangel pediu que eu aplicasse direto no jogo. Versão criada: 1798579764-b95b, por cima da 1798579108-5f7f.

**Pegue o jogo de novo antes de editar.** Se você tem uma cópia antiga do `jogo.js`, do `index.html` ou do `liga_leve.js`, não envie por cima: apagaria o que está abaixo.

O que mudou:

- `jogo.js`, primeira pessoa da moto e do quadriciclo (`visaoDentro` e `cabine`): olho mais alto, olhar menos para o chão, painel mais baixo e mais perto.
- `jogo.js`, giroscópio (`devicemotion` e `andaOlho`): com `ct.dir=='inclina'` ou `ct.gi==2`, o giro do celular só vira o carro. Antes virava a câmera junto.
- `jogo.js`, texto do botão: "Câmera e direção" agora é "Só direção".
- `index.html`: carrega `liga_horizonte.js` depois do `liga_leve.js` e antes do `jogo.js`; `veiculo_longe.json` entrou na lista de pré-carga.
- `liga_leve.js` v3: roda mais leve no carro do jogador na câmera de fora.
- `liga_horizonte.js` v2 e `modelos/veiculo_longe.json` (novos): cada planta, pedra, bicho e pessoa troca de desenho pela própria distância, sem salto na tela.

O que não pode sumir do `jogo.js`, porque o `liga_horizonte.js` usa: `window.CENA`, `window.NIVEL` e, em `window.JOGO`, os nomes `TP`, `pedaco`, `J`, `est`, `cam` e `AC`.

Visto e não mexido, para o chat do código conferir: na 303, depois de uma batida forte, `JOGO.largar()` começa a nova corrida com o dano da anterior (vida 0 a 34 em vez de 100). Já era assim antes desta versão. Vi no teste automático; pode ser só do teste.

Falta conferir em celular de verdade: primeira pessoa com o celular em pé e o giro com a mão.
