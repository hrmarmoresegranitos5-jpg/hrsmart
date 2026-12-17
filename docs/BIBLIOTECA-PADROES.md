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

## Onde cada sistema está
| Sistema | Referências aplicadas | Falta |
|---|---|---|
| Barbearia (v156) | 01, 02, 03, 13, 15, 18, 21, cantos e texto (princípios 43–47) | 05, 19 (arrastar a fila), tema claro (Padrão visual item 0) |
| Padaria/mercadinho | 01, 13, 21 (`caprichado.css`) | princípios 43–47 |
| Pedido Certo | 07, 08, 10, 16 | princípios 43–47 |
