# Biblioteca de padrões HR Smart (obrigatória junto com o Padrão HR)

O Hangel junta vídeos e ideias de como deixar um sistema **bonito, seguro, funcional e animado** e monta uma
biblioteca de referências (arquivo `HR-Smart-Catalogo.html`, versão 02.1, dez/2026, com os vídeos; fica com ele,
**não vai para o repositório**, que é público). Este arquivo é a versão em texto que toda IA segue.

Quando chegar uma versão nova da biblioteca: atualizar este arquivo (referências novas no fim, mesma numeração),
ligar no `PADRAO-VISUAL-HR.md` / `PADRAO-HR-SMART.md` o que virar regra, e anotar no `HANDOFF.md`.

## Critérios para todo projeto
- [ ] Começar pelo celular. **Uma ação principal por etapa**, com rótulo em português claro.
- [ ] Conferir 360 px, notebook, teclado (Tab/Enter/Esc), foco visível, contraste e áreas de toque confortáveis (≥ 44 px).
- [ ] Toda ação que espera o servidor tem **espera, sucesso e falha** desenhados. Lista tem **estado vazio**.
- [ ] Ao tentar de novo, os dados digitados **continuam lá**. Estado sempre também em texto, não só em cor.
- [ ] Respeitar "reduzir movimento" (`prefers-reduced-motion`).
- [ ] Validar no servidor (regras do Firestore / worker): permissão, loja, preço, estoque e pagamento.
- [ ] Operação que pode repetir (pagar, reembolsar, dar selo, baixar estoque) é **protegida contra duplicidade**.
- [ ] Dados privados e chaves **fora do aparelho do cliente e fora dos registros (logs)**.
- [ ] Reusar componentes e estilos do projeto (`kit/`). Sem identidade definida, sugestão HR Smart:
      fundo `#0D0F14`, destaque `#6C7BFF`, confirmação `#4FC3A1`, texto `#F5F7FF` (texto escuro em botão claro).
- [ ] Antes de entregar: rodar os testes da referência usada, dizer **quais referências usou, o resultado dos testes e o que
      ficou sem testar**, e separar o que é protótipo do que está ligado de verdade.

## As referências
Formato: **o que é** · **na HR Smart** · **como testar** · *onde já está*.

**01 · Interface — Movimento que explica a ação.** Segurar para confirmar, aba deslizante, botão que vira progresso.
· Salvar → Salvando → Salvo **no mesmo lugar**; marca deslizando até a aba ativa; efeito decorativo só em ação leve.
· Toque e teclado; soltar antes cancela; alternativa com diálogo; se falhar, campos preservados e dá pra tentar de novo.
*Barbearia: apagar/excluir/cancelar = segurar (`pergunta`), pílula nos filtros, `esperaBotao`.*

**02 · Fidelidade — O próximo corte.** Cartão na carteira digital, selos, QR, histórico pra lembrar de voltar.
· Painel filtra por tempo desde a última visita; cliente vê saldo e regra; só lembrete autorizado e dá pra desligar.
· Visita confirmada = 1 selo; repetir leitura **não duplica**; visita nova cancela lembrete antigo.
*Barbearia: cartão, Google Carteira, aviso de "passou perto" só pra quem sumiu, "parar".*

**03 · Fidelidade — Do cadastro ao cartão digital.** Formulário curto, preferências, cartão com QR, carteira, avaliação.
· Mostrar o benefício antes do cadastro; essencial separado do opcional; cartão pela web onde não há carteira.
· Recusar marketing não impede o cadastro; reabrir recupera o cartão; confirmação só depois de emitir de verdade.

**04 · Segurança — Onze verificações de negócio.** Acesso, saldo, reembolso, planilhas, estoque, sessão, cotas de IA, cadastro, cliente exposto, logs, volume.
· No servidor: plano pago e saldo; reembolso idempotente; reserva de estoque atômica; planilhas restritas; sessão de conta
  bloqueada revogada; cota de IA; e-mail único conforme a política; segredos fora do cliente; logs sem dado sensível; limite de requisições.
· Duas compras ao mesmo tempo da última unidade = **uma** venda; repetir o mesmo reembolso = **um** crédito; isolamento entre lojas.

**05 · Interface — Código de acesso em seis dígitos.** Dígitos se agrupam ao verificar; erro mostra tentativas; vira visto.
· Campo acessível com cara de quadradinhos, aceita colar e preenchimento automático, destino mascarado, reenviar com contagem; validar no servidor.
· Colar inteiro, apagar, expirar, reenviar; erro e sucesso anunciados em texto; código usado não serve de novo.

**06 · Interface — Vinte formas de mostrar espera.**
· Esqueleto em lista, pontinhos em conversa, indicador local pra espera incerta, barra com % só quando há medição. **Nunca travar a tela toda pra atualizar um item.**
· Simular demora, falha e resposta vazia: a tela mantém o tamanho, explica a falha e tenta de novo sem repetir o que já foi feito.

**07 · Comércio — Da placa NFC ao cardápio.**
· Gravar endereço HTTPS estável da loja; indicar onde encostar; QR e endereço curto como alternativa; abre no navegador sem instalar.
· Testar a placa montada em aparelhos com e sem NFC; preço muda sem regravar a etiqueta. *Pedido Certo, Belo (cartão NFC).*

**08 · Comércio — Da mesa ao caixa.** Pedido no celular → cozinha → salão, divisão da conta, pagamento, indicadores. *Pedido Certo.*

**09 · Segurança — Sessões que podem ser encerradas.**
· Expiração e revogação no servidor; mostrar sessões ativas e permitir encerrar; nunca gravar credencial em log.
· Depois de sair ou bloquear, a sessão perde acesso; expiração e renovação em duas abas ao mesmo tempo.

**10 · Comércio — Seis seletores de quantidade.**
· Contador no varejo, atalhos de pacote, entrada direta em pedido grande, conversão por embalagem com subtotal; pedra: peças separadas de medidas em cm.
· 12 por caixa: 2 caixas = 24 unidades; trocar a visão mantém o total; mínimo, máximo e estoque no servidor.

**11 · Design — Escolher uma direção visual.** Uma direção por produto: caixa = grade simples, números alinhados; portfólio de pedras = editorial com fotos grandes.
· Início, lista e detalhe compartilham cores, letras, espaços e a mesma prioridade de ação.

**12 · Interface — Revelar detalhes de um cartão.** Na galeria, máscara revela o acabamento; nome, preço e ação **sempre** visíveis; igual no foco e no toque.

**13 · Interface — Botões que respondem ao toque.** Um efeito por função (pressão curta = adicionar; progresso = enviar arquivo); o botão mantém nome e lugar.
· Duplo toque, Enter, espera e erro: **uma intenção = uma operação**. *Barbearia: `esperaBotao` trava o 2º toque.*

**14 · Interface — Guiar a atenção pelo movimento.** Depois de salvar, confirmar perto do botão e atualizar a lista; datas em formato local, mostrando o valor entendido.
· Com animação desligada o resultado continua claro; data inválida mantém o texto e explica como corrigir.

**15 · Design — Alinhamento óptico em botões.** Botão com ícone + texto centrado pelo peso visual; valores registrados no componente, nunca um ajuste por tela.
· Texto a 200%: sem corte, alinhado e com área de toque. *Barbearia: `.btn > svg:first-child`.*

**16 · Interface — Resposta imediata sem confundir.** Filtro abre do botão e devolve o foco; favorito muda na hora e volta se der erro;
**pagamento fica "pendente" até a confirmação** (nunca aparece pago antes).

**17 · Desempenho — 31 verificações de velocidade.** Cenário reproduzível, achar a espera, começar pelo maior gargalo; painel sem consultas repetidas.
· Medir antes e depois em celular e rede lenta (bytes, chamadas, tempo até a ação principal). **Não declarar ganho sem medição.**

**18 · Design — Vidro fosco e refração.** Vidro numa camada curta (barra flutuante); começar com fundo sólido legível; tabela com fundo opaco.
· Testar sobre fundo claro, escuro e detalhado; com o filtro desligado continua legível; rolagem em aparelho simples.
*Exceção decidida pelo Hangel (dez/2026): na barbearia o dono quis vidro fosco claro em todos os cartões — ver princípio 45 do Padrão visual.*

**19 · Interface — Transições de listas e indicadores.** Na fila, a linha sobe ao arrastar, mostra o destino e a lista se acomoda; **sempre** comando visível pra mover sem arrastar e desfazer.
· Teclado, toque, cancelar e falha ao gravar: a ordem volta e o foco fica num item válido.

**20 · Design — Menu adaptável e temas.** Uma estrutura de rotas e permissões; rótulos em tela larga, menu recolhe quando falta espaço; tema e preferência salvos por usuário.
· Trocar tema e largura sem perder rota, filtro ou seleção; a barra não cobre o último campo.

**21 · Interface — Oito controles para alternar estados.** Chave com rótulo fixo (som); grade/lista mostrando as duas opções; bloqueio confirmado no servidor antes de dizer que deu certo.
· Toque, teclado, movimento reduzido, estado visível sem cor, preferência que volta ao reabrir; falha ao gravar restaura o valor anterior.

*O catálogo do Hangel já passa da 100; as referências 22–106 ainda não foram enviadas para este arquivo. As que chegam entram com o número dele.*

**107 · NFC e navegação — NFC direto (padrão obrigatório de entrada, ed. 2.7).** Aproximou o celular → cai **direto** no que a placa promete.
· Placa com uma finalidade ("Ver cardápio", "Agendar corte", "Cartão fidelidade"): a etiqueta tem **um só** endereço HTTPS estável, com uma rota por finalidade (ex.: `/loja/{slug}/cardapio`), e a 1ª tela depois do aviso do celular já é o destino. **Proibido**: página inicial com link pequeno, "Continuar", "Clique aqui", "Abrir" de novo, pedir instalação ou nova aproximação.
· O aviso do celular é do sistema (iPhone e Android 17 mostram aviso para abrir; pode pedir desbloqueio): não prometer abertura automática nem tamanho do aviso. O cartão grande nativo do vídeo é App Clip (iOS nativo); PWA não faz isso.
· Placa: a finalidade numa frase, marca de onde encostar, QR com o mesmo destino e a legenda "Se aparecer um aviso, toque para abrir. Ou use a câmera no QR.". Carregando = nome da loja + "Abrindo cardápio…", sem botão.
· Segurança: a etiqueta é pública e copiável; só rotas da própria empresa (sem redirecionamento livre); **abrir o link nunca dá ponto, baixa estoque, cobra ou confirma Pix**; nada de CPF, telefone, senha ou token na etiqueta. Pix abre só a conferência do recebedor e do valor.
· Testar: placa no material definitivo (metal incluso), iPhone e Android com e sem o app instalado; NFC desligado → o QR leva ao mesmo lugar; URL copiada e dois celulares não geram nenhum efeito; sem internet = aviso honesto e "Tentar novamente". Reprovado se o cliente precisar achar link pequeno ou tocar "Abrir" de novo.

**108 · NFC e navegação — Página da loja com botões de largura total.** Placa com vários serviços abre esta página (é ela o destino).
· Capa de 120–160 px, logo de 64 px sobre a borda, nome 22 px; **1ª ação de largura total com 64 px de altura visível sem rolar em 360×640**, as outras com 56 px, ícone em disco de 36 px, texto 16 px peso 600; a linha inteira é o link; rótulo quebra linha, nunca corta.
· Só opções úteis daquela loja (tirar jogo, item sem destino). Ex. loja de roupas: "Ver vitrine", "Meu cartão fidelidade", "Falar com a loja", "Instagram". Com um destino só, pula a lista (107).
· Foto falhou → nome e botões continuam; ao voltar, foco e posição mantidos; nada de abrir conversa, envio ou pagamento sozinho; rede social só pelo toque da pessoa; sem senha do Wi-Fi da loja no site.
· Testar: 200% de zoom, tema claro e escuro (contraste 4,5:1 até nos subtítulos), cada linha chega ao serviço certo.

**109 · Fidelidade — Adesão em painel que sobe.** Toque em "Cartão fidelidade" abre painel com o benefício, nome e e-mail.
· Já tem cartão e está identificado → abre o cartão, não pede cadastro de novo. Aniversário só aparece se a loja der benefício e é opcional (se preencher um, pede o outro; 29/02 válido). "Quero receber ofertas" **desmarcado** e separado da adesão; recusar não impede o cartão.
· Painel: 200 ms abrindo, 160 ms fechando (sem animação com movimento reduzido), foco preso no painel e devolvido ao fechar, "Fechar" visível, rótulos fixos, campos ≥ 48 px, teclado de e-mail.
· Enviar: trava no 1º toque, "Salvando…", servidor valida loja, programa e duplicidade sem revelar cartão de outra pessoa; **cadastro e leitura da placa não dão carimbo**. Guardar o aceite de ofertas com data, finalidade e versão do aviso.
· Testar: duplo toque = 1 cadastro; falha de rede preserva o digitado e confere antes de repetir.

**110 · Navegação — Dez barras de menu que não parecem feitas por IA** (vídeo enviado pelo Hangel em 19/12/2026). A barra genérica (5 ícones iguais, fundo branco, roxo) é o que mais denuncia "cara de IA". Escolher 2 a 4 destas por sistema, nunca todas:
· **1. Encolhe ao rolar**: rolando pra baixo a barra some ou afina; subindo um pouco, volta inteira.
· **2. Pílula flutuante**: barra solta da borda, cantos de cápsula, e um marcador que **desliza** até a aba tocada (é a "lente" do Vidro HR).
· **3. Botão do meio que cresce e vira menu**: o + do centro abre um painel com as 4 ações principais (ex.: Nova venda, Foto, Relatório, Cliente) e vira ✕ para fechar.
· **4. Deslizar pro lado troca de aba**: arrastar a tela para a esquerda/direita passa para a aba vizinha, com o marcador acompanhando o dedo.
· **5. Ícone que anima ao tocar**: a aba tocada pula, enche de cor ou desenha o traço (casa, coração, sino), sem demorar mais que ~300 ms.
· **6. Busca embaixo, no alcance do dedão**: campo de busca no rodapé; ao tocar sobe com sugestões e buscas recentes acima do teclado.
· **7. Menu lateral que empurra a tela**: o menu entra pela esquerda e a tela atual recua/escala para o lado (não só cobre).
· **8. Segurar a aba abre atalhos**: toque longo numa aba abre um mini-menu com 3 atalhos (ex.: Nova venda, Buscar cliente, Últimos pedidos).
· **9. Título grande que encolhe ao rolar**: título grande no topo vira título pequeno centralizado na barra quando a lista rola.
· **10. Deslizar pra voltar de qualquer parte**: arrastar da borda (ou da tela) para a direita volta à tela anterior, com a tela de trás aparecendo por baixo.
· Regras: um toque = uma ação; alvo ≥ 44 px; rótulo sempre visível ou no toque longo; atalhos 4, 8 e 10 sempre têm também um caminho por botão (acessibilidade); respeitar "reduzir movimento" (sem deslizes, só troca); no notebook o menu fica na lateral esquerda (Padrão HR), estas barras são para o celular.
· Testar: 390×844 rolando uma lista longa, trocar de aba por toque e por deslize, abrir e fechar o menu do meio, voltar por deslize, teclado (Tab) e movimento reduzido.

**111 · Movimento — 20 animações de app que não parecem feitas por IA** (vídeo enviado pelo Hangel em 20/12/2026). Cada uma tem ~1 s, cores quentes (laranja, creme, carvão) e só aparece quando ajuda a entender o que aconteceu. ✅ = já existe no kit HR (`kit/efeitos.js`/`vidro.js`), ⚪ = falta fazer.
· ⚪ **1. Cartão que vira em 3D** — frente/verso (ex.: cartão fidelidade, verso com regras). Usar em vitrine e cartão NFC.
· ✅ **2. Chuva de confete ao confirmar** — `HREfeitos.vitoria({confete})`. Só em conquista real (pedido feito), nunca em pendência.
· ✅ **3. Skeleton que vira conteúdo** — esqueleto no formato do cartão e troca suave pelo conteúdo (loja Belo).
· ✅ **4. Preço que conta até o valor** — `HREfeitos.rola`. Totais e resumo do dia.
· ✅ **5. Aba que desliza com mola** — lente do Vidro HR (`HRVidro.lente`), marcador que corre até a aba.
· ⚪ **6. Barra de progresso que enche com onda** — metas, envio de fotos, "faltam 2 compras pro brinde".
· ⚪ **7. Toast que entra quicando** — aviso entra de cima com leve quique e sai sozinho; erro não quica (treme).
· ✅ **8. Botão que pulsa pra confirmar** — `HREfeitos.confirma` (Pix copiado, salvo).
· ⚪ **9. Texto que entra letra por letra** — só em título de vitrine/site, nunca em sistema de trabalho.
· ⚪ **10. Mapa que dá zoom no ponto** — página "Como chegar" da loja; pino cai e o mapa aproxima.
· ⚪ **11. Botão líquido que estica** — o botão principal estica como gota ao tocar (o `data-ima` é parecido, sem a gota).
· ✅ **12. Campo com erro que treme** — `HREfeitos.sacode` + borda vermelha + frase do que corrigir.
· ✅ **13. Menu que nasce do botão** — `HREfeitos.metamorfose` (a janela sai do botão tocado).
· ✅ **14. Foto que dá zoom suave** — `HREfeitos.continua` / `revela` (foto cresce até a tela da peça).
· ⚪ **15. Ícone que desenha sozinho** — traço do ícone se desenha (casa, ✓ de "salvo"). Usar no ✓ de sucesso.
· ✅ **16. Card que expande sem trocar de tela** — `HREfeitos.continua` (cartão vira a tela de detalhe).
· ⚪ **17. Fundo que muda de cor com a rolagem** — site de apresentação (manhã → tarde → noite); não em sistema.
· ⚪ **18. Galeria que gira em carrossel 3D** — vitrine de coleção/lookbook; no caixa nunca.
· ⚪ **19. Sino que balança com notificação** — pedido novo no painel: sino balança 1 vez e a bolinha conta.
· ⚪ **20. Logo que se monta peça por peça** — abertura de site/cartão NFC, só na primeira visita.
· Regras: respeitar "reduzir movimento" (aparece direto, sem animar); no caixa/balcão só as rápidas (4, 7, 8, 12, 19); vitrine e site podem usar as de efeito (1, 9, 17, 18, 20) com moderação, uma por tela.
· Testar: 390×844 e 1366×768, claro e escuro, movimento reduzido, e que nenhuma atrase um toque (o botão responde na hora; a animação vem junto).

**112 · Painel — Dashboard em blocos ("bento")** (vídeo enviado pelo Hangel em 20/12/2026, painel de viagens). A tela inicial de um sistema mostra tudo de uma vez em cartões de tamanhos diferentes, encaixados como uma marmita japonesa, em vez de uma lista comprida.
· **Grade de blocos**: 1 bloco grande (o assunto principal, com foto ou número grande), 2–3 médios e vários pequenos; cantos iguais (princípio 43), espaço igual entre todos, fundo claro com um degradê bem leve.
· **Gráfico de barras em pílula**: barras arredondadas cinza-claro, o mês atual em pílula **escura** com o valor em cima ("+R$ 850" em selo verde). Sem eixo, sem grade, só os números que importam.
· **Um bloco escuro de destaque** por tela (no vídeo, "próximo voo"): o que vem a seguir — ex.: próxima parcela a vencer, próximo agendamento, meta do dia.
· **Lista com selo de situação**: cada linha com ícone, nome e data, e à direita um selo ("Pago" escuro / "Cobrar" claro) — o selo é o botão.
· **Cartões de foto com botão redondo ↗** no canto: tocar abre a peça/serviço; a foto **cresce até a tela inteira** (continuidade, princípio 14) e volta ao mesmo lugar.
· **Calendário compacto** com os dias marcados em pílula escura contínua (período reservado).
· **Esqueleto ao carregar**: os blocos aparecem como cartões cinza no formato final e o conteúdo surge por cima (Biblioteca 111 item 3).
· **Menu de ícones na lateral** no notebook (Padrão HR) e saudação com foto no topo ("Bom dia, Janiel").
· Onde usar: tela inicial do painel (Belo: Resultados/Loja; barbearia: agenda do dia; mercadinho: resumo do caixa). Não usar no caixa/PDV, que precisa de uma ação só.
· Testar: 1366×768 cabe sem rolar o essencial; 390 px vira uma coluna na ordem de importância; claro e escuro; reduzir movimento.

## Onde cada sistema está
| Sistema | Referências aplicadas | Falta |
|---|---|---|
| Barbearia (v156) | 01, 02, 03, 13, 15, 18, 21, cantos e texto (princípios 43–47) | 05, 19 (arrastar a fila), tema claro (Padrão visual item 0) |
| Padaria/mercadinho | 01, 13, 21 (`caprichado.css`), princípio 49 (cards inteligentes, v65) | princípios 43–47 |
| Pedido Certo | 07, 08, 10, 16 | princípios 43–48, 107 (conferir placa da mesa e QR), 108 |

**113 · Menus — 20 animações de menu** (vídeo enviado pelo Hangel em 20/12/2026). Cada menu mostra onde a pessoa está e para onde vai, com movimento curto (0,2–0,4 s) e mola leve. ✅ = já está no painel da Belo (v61), ⚪ = falta.
1. ⚪ Hambúrguer que vira X (o ícone de 3 linhas gira e vira fechar).
2. ✅ Barra de abas com bolha que desliza até a aba tocada (pílula do celular, princípio 53).
3. ⚪ Lateral que recolhe só nos ícones (notebook, ganha espaço na tela).
4. ⚪ Menu radial (botão do meio abre ações em leque — balcão).
5. ⚪ Lista que desce em cascata (submenu no notebook).
6. ⚪ Caminho (Início / … / Tela) que abre os níveis escondidos.
7. ✅ Folha que sobe de baixo com as ações (o "Mais" e as fichas).
8. ⚪ Menu que gira em 3D ao abrir.
9. ⚪ Menu de contexto (segurar ou botão direito → Abrir, Renomear, Compartilhar, Apagar em vermelho).
10. ✅ Paleta de comandos "Ir para" (Ctrl+K ou /; no celular dentro do "Mais"): procura telas e ações pelo nome.
11. ⚪ Aba que estica e mostra o nome só quando ativa.
12. ✅ Barra que some/encolhe ao rolar para baixo e volta ao subir.
13. ⚪ Dock que aumenta o ícone sob o mouse (notebook).
14. ⚪ Menu em níveis com "‹ Voltar" (configurações longas).
15. ⚪ Pontinhos de página que esticam como minhoca (carrossel, apresentação guiada).
16. ✅ Ícone que pula ao tocar.
17. ✅ Marcador dourado que desliza na lateral do notebook.
18. ⚪ Botão ⋯ que abre ações com estouro suave.
19. ⚪ Abas que trocam arrastando o dedo para o lado (com sublinhado que acompanha).
20. ✅ Chips que rolam sozinhos até o escolhido.
Regra: todo sistema novo tem no mínimo 2, 7, 12, 16 e — no notebook — 10 e 17. Respeitar "reduzir movimento".

**114 · Entrada — abertura do app que vira a tela de login** (vídeo enviado pelo Hangel em 20/12/2026, app "Duet"). Sequência: (1) tela cheia na cor da marca; (2) as duas metades da logo chegam girando e se encaixam; (3) o nome aparece deslizando ao lado; (4) ondas em camadas sobem de baixo e a tela da marca encolhe até virar o topo da entrada, com a logo no canto e "Bem-vindo de volta"; (5) o formulário sobe por baixo; (6) "Criar conta" troca o título e as ondas mudam de forma. No Padrão HR virou o princípio 55 (ver `kit/abertura/`). Regra de ouro: nunca atrasar quem já está logado.

---
**Numeração a partir daqui (22/12/2026):** o Manual 3.1 já usa números do catálogo do Hangel até o 268, e alguns (ex.: 114) não são os mesmos desta Biblioteca. Para não misturar, as referências novas começam no **301**. As de 301 a 306 vêm de vídeos enviados pelo Hangel em 22/12/2026, analisados pela imagem (sem o áudio).

**301 · Comércio — Monte o seu (pizza, lanche, açaí, marmita).** O cliente toca no ingrediente, ele cai em cima do prato e o preço muda no próprio botão.
· Tela única: tamanho no topo (P/M/G), prato grande no meio, ingredientes em círculos com foto e nome, botão fixo embaixo com o total e o acréscimo do último toque ("+R$ 2,60").
· Ingrediente escolhido: contorno, ✓ ou "×2" e um "−" para tirar. O botão começa apagado e ganha cor quando há escolha.
· Adicionar: o prato "assa" por um instante, o botão fica verde ("✓ Adicionado") e depois vira "Ver pedido" com quantidade e total.
· Pedido: item com a lista de ingredientes e − 1 +, escolha entre retirar, comer no local ou entrega, dados e "Fazer pedido".
· Depois de enviar: **número grande do pedido** ("mostre no balcão"), etapas Enviado → Preparando → Pronto, "Me avise quando ficar pronto" e cancelar grátis só até a cozinha começar.
· Regras: preço, limite de ingredientes e estoque conferidos no servidor; fotos reais do cliente; a animação nunca segura o toque; o pagamento segue a seção 1b.
· Testar: tocar rápido em vários ingredientes, tirar e pôr de novo, trocar o tamanho com ingredientes escolhidos, duplo toque em "Fazer pedido" = 1 pedido, cancelar depois que a cozinha começou, 360 px e movimento reduzido.
*Feito no Pedido Certo v46 (`pedidocerto/monte.js`): hambúrguer, pizza e açaí. Falta o botão "Me avise" com notificação; hoje a tela aberta toca e avisa.*

**302 · Desempenho — 21 ajustes para o site abrir rápido.** Lista prática que completa a 17 (medir antes e depois continua valendo).
· **Imagens:** 1 converter para WebP; 2 declarar largura e altura; 3 carregar sob demanda o que está fora da primeira tela; 4 mandar o tamanho certo para cada tela; 5 dar prioridade à imagem do topo (essa nunca com lazy load).
· **Letras e código:** 6 só os pesos de fonte usados (normal e negrito bastam); 7 tirar JavaScript sem uso; 8 deixar pixel, chat e analytics para depois do conteúdo.
· **Servidor:** 9 compressão (Brotli); 10 cache no navegador; 11 páginas que não mudam já prontas; 12 arquivos em CDN.
· **Banco e envio:** 13 índice nas buscas; 14 acabar com consulta repetida por item (N+1); 15 e-mail do formulário em fila, sem fazer o cliente esperar.
· **Tela:** 16 vídeo só carrega no clique; 17 uma imagem forte no lugar do slider; 18 link simples no lugar do widget de WhatsApp; 19 sem popup na entrada.
· **Medição e hospedagem:** 20 testar no celular, não só no notebook; 21 hospedagem que aguenta o movimento.
· Na HR Smart: com cache no PWA, trocar a versão do `sw.js` a cada publicação, senão o cliente fica com a tela antiga.

**303 · Segurança — O que a pessoa digita nunca vira comando (SQL injection).** Texto colado dentro da consulta pode ler, alterar ou apagar dados.
· Vale para D1, Supabase e qualquer banco SQL: o comando vai primeiro, com `?` no lugar do valor, e o valor vai separado (no D1, `prepare("… WHERE nome = ?").bind(nome)`).
· Três pegadinhas: montar o texto antes e "preparar" depois não protege; nome de tabela, coluna e ordenação não aceitam `?`, então vêm de lista fixa no código; validar o campo ajuda, mas não substitui o parâmetro.
· Testar em ambiente de teste, nunca com dados de cliente: digitar aspas, ponto e vírgula e trechos de comando na busca e no cadastro; o sistema trata tudo como texto comum.
*Virou regra na seção 1 do `PADRAO-HR-SMART.md`.*

**304 · Interface — 10 microinterações.** Oito já são princípios do Padrão visual: chave que estica (35), segurar para confirmar (36), botão ímã (37), pílula que escorrega (38), esqueleto sem troca seca (39), botão que vira barra (40), menu que nasce do botão (41) e busca que abre (42). As duas novas:
· **Balão de valor que balança**: ao arrastar um controle deslizante, o balão com o número inclina conforme a velocidade e volta ao centro ao parar. Usar em desconto, margem e filtro de preço, sempre com − e + ao lado (52).
· **Coração que enche como líquido**: ao favoritar, a cor sobe com uma ondinha e assenta. Usar em favorito de vitrine; não usar no caixa.
· Testar: teclado, toque, movimento reduzido (só troca a cor e o número) e falha ao salvar o favorito (o coração volta).

**305 · Vídeo — Efeitos sonoros no quadro certo.** Três ferramentas em sequência: **Openverse** (busca de áudios com licença aberta), **Earshot** (escuta e classifica qual som combina com a descrição, em vez de confiar no nome do arquivo; o vídeo diz que roda sem placa de vídeo) e **Real SFX** (encaixa o efeito no quadro exato e equilibra com a voz).
· Repositórios citados no vídeo: `WordPress/openverse`, `Leonxlnx/earshot`, `Clipwing/skills`. São de terceiros: ler o código antes de instalar.
· Regras: conferir a **licença de cada som** antes de publicar (preferir CC0; se pedir crédito, dar o crédito; não usar as que proíbem uso comercial); guardar nome, autor, link e licença; o efeito fica mais baixo que a voz.
· Onde usar: editor de vídeos da HR e vídeos da HR Smart. Em sistema, vale a regra de som desligado por padrão. *Ainda não testado.*

**306 · Site — Hambúrguer que se abre em camadas com legenda.** Completa a linha "Hamburgueria" do Manual 3.1 e segue o princípio 54.
· Sequência: as camadas caem e montam o lanche → o molho desce por cima → o lanche se abre e **cada camada mostra o nome** (pão, molho da casa, carne, picles) → fecha → termina na fileira de lanches com "Ver cardápio".
· Regras: "Peça agora" visível o tempo todo; os nomes são os ingredientes de verdade do lanche do cliente; no movimento reduzido mostra só o lanche aberto com as legendas.
· Testar: legendas sem cortar em 360 px e a mesma pose rolando para baixo e para cima.

**307 · Movimento — Ícone que faz o próprio gesto (`kit/gestos/`).** 40 vídeos do Hangel de 24/12/2026; feito primeiro no estúdio (v46); virou o princípio 62 do Padrão visual.
· Cada ícone repete o que ele é, uma vez, ao aparecer ou ao tocar: relógio gira, barras sobem, olho pisca, elo se junta, QR se monta. Menu "Mais" em grupos, com os botões entrando um atrás do outro.
· A tela nova nasce do botão tocado, ou entra do lado para onde o menu andou. A folha sobe com mola, desce ao fechar e fecha arrastando pelo topo.
· Regras: até 0,45 s por peça; o toque responde na hora; nada se repete sozinho; ícones diferentes para funções diferentes; movimento reduzido mostra tudo parado.

**308 · Interface — Detalhes que fazem o aplicativo parecer caro.** Dos mesmos vídeos.
· ✅ Etiqueta "última vez" no jeito de entrar que a pessoa usou (guarda só o jeito, nunca o e-mail). ✅ Iniciais coloridas no lugar do boneco. ✅ Foto que se revela ao rolar (`animation-timeline: view()`, sem JavaScript).
· ✅ Fileira que rola para o lado esfuma na beira enquanto tem mais (automático no `kit/gestos`; fileira nova: `data-beira`). ✅ Contador de letras só perto do limite (automático em campo de texto com `maxlength` a partir de 20). ✅ Segurar mostra a prévia sem abrir (`data-previa`, no `kit/gestos`; soltar fecha, tocar continua abrindo). ✅ Só os números que mudaram rolam no saldo (`HRGestos.rola`). ✅ Segurar a aba abre atalhos (`data-segura`). ✅ Arrastar para confirmar só o que não tem volta (`data-arrasta`; feito no fechar caixa do mercadinho; mouse e teclado continuam clicando). Pagamento do dia a dia não usa.

**309 · Movimento — Puxar a linha, recibo e tela que recua.** Outros 40 vídeos do Hangel (24/12/2026); feito no estúdio (v47).
· ✅ `data-puxa` em `kit/gestos`: puxar a linha para um lado ou outro dispara a ação mais usada; na primeira vez a linha se mexe sozinha para ensinar. O mesmo caminho continua existindo por toque.
· ✅ Recibo que sai da maquininha ao receber, com o selo carimbado no fim. ✅ A tela de trás recua quando a folha sobe.
· Regra repetida em vários vídeos: quanto mais usada a função, menos animação. Por isso o recebimento do dia a dia não pede arrastar para confirmar; arrastar ou segurar fica para o que não tem volta.
· ⚪ Pilha de avisos. ✅ Item que sai da lista encolhe (`HRGestos.some(el)`, ou 4º valor `1` na opção do `data-puxa`). ⚪ Formulário que continua de onde parou. ✅ Quantidade mostra o estoque (mercadinho e padaria: "tem 24 no estoque", etiqueta "só tem 24" na linha; avisa, nunca impede a venda).

**310 · Negócio — Ideias de produto dos mesmos vídeos.**
· Barbearia: lista de quem sumiu há mais de 30 dias com quanto isso representa, e ranking de quem mais vem. · Restaurante: QR na mesa abre o cardápio, o pedido cai na cozinha, dá para dividir a conta e avaliar no fim (Pedido Certo). · Fidelidade: cadastro curto e cartão pronto na hora.
· Segurança e LGPD: preço e cupom conferidos fora do aparelho do cliente; pagamento só vale quando o banco confirma; sair encerra a sessão; registro do aceite e resposta a pedido de dados no prazo.

**311 · Site — Três vídeos do Hangel de 24/12/2026.** ✅ O da barbearia virou a abertura do agendamento (`barbearia/js/agendar.js`, `cenaHTML`/`cenaLiga`); os outros dois ainda não.
· Painel montado em peças: cada caixa da tela é uma peça com nome, a mesma peça serve no claro e no escuro, e as telas são montadas só com essas peças. É o que o `kit/` já busca; serve de conferência ao criar tela nova.
· Site de barbearia que conta uma história ao rolar: a cadeira, a máquina e a tesoura entram em cena uma de cada vez, com um título curto e o botão de agendar sempre à vista. Encaixa no princípio 54 (uma cena de rolagem, com produto real).
· Site de imóveis: busca já na primeira tela, números que contam ao aparecer, vitrine em grade, depoimentos e uma chamada grande no fim. Depoimento só entra se for real (manual 3.1).

**312 · Movimento — Como fazer animação com cara profissional (estudo de 24/12/2026).** Revisão dos 84 vídeos do Hangel + guias: emilkowal.ski/ui/7-practical-animation-tips, github.com/emilkowalski/skills (review-animations/STANDARDS.md), webkit.org/blog/17101, developer.chrome.com/docs/css-ui/scroll-driven-animations. Primeiro feito: agendamento da Bittencourtt (`barbearia/css/agendar.css`, bloco "Animação v3").
· Vocabulário dos vídeos (pedir e fazer por nome): recuo de câmera (começa perto e afasta), pausa curta antes do movimento seguinte, máscara (o texto sai de trás de uma borda), letra a letra, corte/varredura entre cenas, brilho que mostra onde olhar, cartão que inclina ao entrar, desfoque que entra em foco, pilha de cartões, paralaxe, palco preso, odômetro.
· Curvas: entrada e saída com `cubic-bezier(.23,1,.32,1)`; mover na tela com `cubic-bezier(.77,0,.175,1)`; nunca `ease-in`. Quique só em arrastar.
· Tempos: toque 100–160 ms; janelas 200–500 ms; resto da interface abaixo de 300 ms; só apresentação pode passar disso. Em fila, 30–80 ms entre um item e o outro.
· Nunca nascer de `scale(0)`: entrar de 0,9–0,97 com opacidade. Botão apertado encolhe para 0,97.
· Animar só `transform` e `opacity` (e `clip-path`). Não animar largura, altura, margem nem espaço entre letras. Desfoque abaixo de 20 px.
· Preso à rolagem sem JavaScript: `animation-timeline: view()` e `scroll()`, hoje em todos os navegadores atuais (Chrome 115, Safari 26, Firefox 159). Sempre dentro de `@supports ((animation-timeline: view()) and (animation-range: 0% 100%))`, e o conteúdo aparece parado sem suporte.
· Movimento reduzido: tirar o deslocamento e manter só opacidade e cor.
· Sem foto real do cliente, a riqueza vem de um elemento de assinatura do ramo (na barbearia: o poste listrado, no carregando e no divisor) e de tipografia de época, não de imagem inventada.

**313 · Botões — 11 botões de app que respondem (vídeo do Hangel, 24/12/2026, @oluan.cstr).** Vira carregando, segurar pra confirmar, deslizar pra confirmar, treme no erro, coração que estoura, cresce e vira tela, avisa que copiou, desligado que explica o motivo, "+" que vira menu, chave que quica e vidro líquido.
· Virou o princípio 63 e a peça `kit/botoes`. Já existiam: segurar (`data-segure`, `.seg`), deslizar (`data-arrasta`) e tela que nasce do botão (kit/gestos).
· Ficou de fora de propósito: as cores do vídeo (creme, vinho, dourado), a letra com serifa e o vidro com degradê colorido, que têm cara de IA (57).

**314 · Comércio — O pedido é embalado na tela (vídeo do Hangel, 28/12/2026).** ✅ No fim do "Monte o seu", o que o cliente montou entra na embalagem com a marca da loja, voa em curva até o pedido e desce o aviso "Foi para o seu pedido" (`pedidocerto/embala.js`).
· A embalagem é a que a loja usa de verdade: hambúrguer no papel e depois na sacola de papel (nunca em caixa), pizza na caixa, açaí com tampa. Etiqueta com os ingredientes escolhidos.
· Até 2,5 s, um toque pula para o fim, e o item entra no pedido antes da animação: fechar no meio não perde nada.
· Só para o cliente, com liga/desliga. No caixa e no garçom nunca (princípio 18). Serve de modelo para marmita e loja de roupa (peça na sacola).

**315 · Interface — Acompanhar o pedido (vídeo do Hangel, 28/12/2026, @oelderlucas).** ⚪ A mesma tela melhora em seis passos, com os mesmos dados.
· **1. Hierarquia**: o número que importa vem primeiro e bem grande ("12 min"). **2. Grade de 8**: todo espaço é múltiplo de 8. **3. Só 4 tamanhos de letra** (no vídeo: 72, 28, 16 e 13). **4. Foto de ponta a ponta** no fundo. **5. Vidro em camadas** por cima (princípio 59). **6. Luz do dia**: a cena escurece quando anoitece.
· Na HR Smart: tela do cliente no Pedido Certo e nas entregas. A foto é da loja ou do entregador dela, ou ilustração; nunca foto inventada como se fosse real. O tema claro/escuro continua seguindo o celular; a luz do dia muda só a foto.
· Tempo é previsão: mostrar "chega por volta de" e atualizar pela situação real do pedido. Sem dado, mostrar a etapa (na cozinha, saiu para entrega), nunca um número inventado.
· Testar: contraste de 4,5:1 sobre a foto de dia e de noite, 360 px, internet ruim (mostra a última atualização) e pedido atrasado.

**316 · Interface — Montar a pizza com o dedo e pilha de escolhidos (dois vídeos do Hangel, 28/12/2026, @sheikh_raihan08 e @ofuqlabs).**
· ⚪ **Escolher girando**: a pizza grande no centro, as vizinhas aparecem nas beiras; passar o dedo troca o sabor, e os adicionais caem na pizza com o preço mudando na hora.
· ⚪ **Arrastar para pôr na sacola**: só como enfeite do cliente, sempre com um botão de toque fazendo o mesmo. Emenda na embalagem (314).
· ⚪ **Pilha de escolhidos**: fotos ou itens marcados se juntam numa pilha com o número em cima. Serve para mandar fotos (Fotos na nuvem) e escolher peças.
· ⚪ **Tema que se espalha a partir da chave**: a troca claro/escuro abre em círculo a partir do botão tocado.
· ✅ Do mesmo vídeo, já no padrão: esqueleto (39), segurar para confirmar (36) e campo que responde enquanto digita (63).
· Testar: teclado, um toque = um item, movimento reduzido (troca direta) e preço conferido no servidor.

**317 · Comércio — Três combos, com o do meio em destaque (vídeo do Hangel, 28/12/2026, @obaraodosnegocios).** ⚪ Para Pedido Certo, padaria e bar.
· Três opções lado a lado: a simples, a que a loja quer vender e a maior. A do meio leva o destaque. **Nome de ocasião, não de tamanho** ("Par Perfeito", "Banquete").
· Para o cliente: "separado R$ 50, no combo R$ 38". O preço separado é calculado pelo cardápio de verdade, nunca digitado à mão, e o combo maior tem que existir e poder ser comprado.
· Para o dono: o sistema mostra quanto sobra em cada combo (preço menos custo) e avisa se sobra menos que no item sozinho. O custo só o dono vê.
· O ganho do vídeo (R$ 4 a mais em 30 pedidos = R$ 120 por dia) é exemplo dele, não promessa. Não usar como resultado garantido na venda.
· Testar: item do combo em falta, troca de item, desconto que não soma com cupom e preço mudado depois do pedido.

**318 · Vídeo — Seis recursos de edição (quatro vídeos do Hangel, 28/12/2026, @gabeberaldo, @wallacebz.dev e @vitorioias).** Virou a seção 7 do `PADRAO-VIDEO-HR.md`.

**319 · Trabalho — Aproveitar o limite da semana (vídeo do Hangel, 28/12/2026, @vitorioias).** Antes de o limite do Claude renovar, usar a sobra em tarefa que adianta a semana seguinte.
· Três pedidos: achar no material do negócio o que está velho, repetido ou se contradizendo, **sem mudar nada antes de o Hangel aprovar**; listar as dez dúvidas que os clientes mais mandam; escrever uma resposta pronta e uma ideia de post para cada uma.
· Conversa de cliente entra sem nome, telefone nem dado pessoal, e nunca vai para este repositório.

**320 · Jogo — Gráficos, física e som (nove vídeos do Hangel, 28/12/2026).** Tudo em `PADRAO-JOGO-HR.md`.

**321 · Comércio — A pizza vai ao forno (pedido do Hangel, 28/12/2026).** No fim de montar, a pizza do cliente vai na pá, entra no forno a lenha com a logo da loja na parede, assa (borda dourada e manchas de tostado) a pá tira, o cortador faz 8 fatias, uma puxa e o queijo estica; depois vem a caixa (314). Som baixo de lenha, pá e cortador, com botão para desligar. (`pedidocerto/forno.js`)
· **Uma cena só, do começo ao fim**: a pizza é montada na mesma bancada e na mesma pá que vão ao forno. Animação forte numa etapa só fica estranha; dar vida às outras e não correr (forno em 7,5 s na primeira vez, com toque para pular).
· No acompanhamento, a cena segue a etapa de verdade: esperando, sendo feita, saiu do forno, na moto. O texto nunca promete mais do que a loja marcou.
· O item entra no pedido antes da animação, um toque pula, e a segunda pizza passa mais rápido. Liga/desliga; no caixa e no garçom nunca.

**322 · Segurança — O mínimo para o aplicativo não ser invadido (vídeo do Hangel, 30/12/2026, @okauanbattista).** Onze proteções: cada um só vê o que é seu, limite de tentativas, duas etapas, chaves fora do código, conferir o que foi digitado, consulta sem texto colado, cabeçalhos, checagem de peças de terceiros, registro de ações, barreira (WAF) e backup automático. *Cinco delas viraram itens novos da seção 1 do `PADRAO-HR-SMART.md`.*

**323 · Interface — Nove regras para parecer rápido (vídeo do Hangel, 30/12/2026, @zeusporai).** ✅ Já no padrão: esqueleto (39), resposta em até 0,1 s (6) e mostrar aos poucos. As novas:
· ⚪ **O sistema arruma o que a pessoa digita**: telefone, CPF e valor aceitam qualquer jeito e aparecem formatados.
· ⚪ **Erro no campo, na hora**: ao sair do campo, com a frase do que falta. Nunca enquanto a pessoa ainda está no meio.
· ⚪ **O mais usado já vem marcado**: forma de pagamento e entrega. Não vale para gasto a mais, assinatura ou aceite de dados (LGPD): esses a pessoa marca.
· ⚪ **Espera com prazo**: mostra quanto falta ou em que passo está, só com número verdadeiro. Mostrar o que está sendo feito, nunca trabalho fingido.
· ⚪ **Responde antes do servidor**: favorito e curtida acendem na hora e voltam se falhar. **Nunca** em pagamento, estoque ou pedido.

**324 · Vídeo — Do desenho em linhas ao pronto (vídeo do Hangel, 28/12/2026, @relatando__historias).** A cena começa só em linhas, como planta, e vai ficando pronta em volta do personagem. Virou item da seção 7 do `PADRAO-VIDEO-HR.md`.

**325 · Jogo — Etapas, peso, câmera de dentro, desempenho e personagem (nove vídeos do Hangel, 28 e 30/12/2026).** Tudo em `PADRAO-JOGO-HR.md`.

**326 · Sistemas — O que evita processo e retrabalho (dois vídeos do Hangel, 31/12/2026).** De @lotus_sistemas_manutencoes ("Seu sistema dá processo?") entraram no `PADRAO-HR-SMART.md` o registro de acesso por 6 meses, o contrato que diz de quem é o sistema, as licenças em dia e o plano para vazamento (`PLANO-VAZAMENTO.md`); os outros itens da lista já existiam. De @jorgedaweb ("passagem de plantão") entrou no `AGENTS.md` anotar o que foi tentado e não deu certo. A parte de lei foi conferida no Planalto e no texto da resolução da ANPD, não só no vídeo.

**327 · Vídeo — Lista que se completa e dois personagens (mesmo vídeo de @lotus_sistemas_manutencoes, 31/12/2026).** Virou dois itens da seção 7 do `PADRAO-VIDEO-HR.md`.

**328 · Site e sistema — Antes e depois arrastando a barra (vídeo do Hangel, 01/01/2027, @a_novaera.ai, parte 7).** Duas fotos do mesmo lugar, uma barra no meio. Peça pronta em `kit/antes-depois/` (vitrine em `demo.html`, modo de usar no começo do `.js`).
· **Usar quando** o trabalho muda o lugar ou a pessoa: pedra, obra, móvel, piscina, cabelo, unha, sobrancelha, lataria. Também para mostrar a melhoria de uma tela.
· Arrastar para o lado mexe na barra; para cima e para baixo a página continua rolando. Tocar leva a barra até ali. Tocar em "Antes" ou "Depois" mostra a foto inteira. Setas do teclado também mexem.
· Balança uma vez quando aparece, para a pessoa entender que arrasta. Com movimento reduzido, não balança.
· **As duas fotos com o mesmo lugar, ângulo e distância.** Sem isso a barra não compara nada: melhor pôr uma embaixo da outra.
· **Só foto verdadeira do serviço.** Desenho, 3D ou montagem leva o aviso na própria foto (`data-exemplo`). Rosto ou corpo de cliente, só com a autorização dela registrada.
· Testar: `testes/antes-depois.py` (dedo, mouse, teclado, foto que não abre, sem JavaScript).
· Do mesmo vídeo, para jogo: cor do menu acompanhando o veículo escolhido (ainda não feito no Sertão Bruto). Qualidade para aparelho fraco e girar em 360° já existiam.
