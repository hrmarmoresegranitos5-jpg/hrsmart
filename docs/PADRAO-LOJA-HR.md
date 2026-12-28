# Padrão HR — Loja no dia a dia (obrigatório em todo sistema com caixa, estoque, papel impresso ou equipe)

Decisão do Hangel em 23/12/2026: aproveitar em todos os sistemas o que o dono de uma loja de verdade exigiu usando o sistema no balcão.
Origem: painel do **Belo Cavalheiro**, v44 a v92 (repositório privado do cliente, ramo `belo`; o histórico completo está no `docs/HANDOFF.md` de lá).
**P** = pedido do dono ou do Hangel. **L** = lição de um erro que aconteceu na loja. Onde houver código pronto, está escrito qual arquivo copiar.
Completa o `PADRAO-HR-SMART.md` (segurança, pagamentos, LGPD) e o `PADRAO-VISUAL-HR.md` (aparência). Não repete o que já está neles.

## 1. Nada que o dono cadastrou some (L, o erro mais grave)
- [ ] Abrir e salvar sem mexer **não muda nada**. É teste obrigatório de todo formulário de edição, com cadastros antigos e de formatos diferentes.
- [ ] Mudou tamanho, cor, unidade ou nome: a quantidade e o código que já existiam **vão junto**. O sistema nunca zera sozinho.
- [ ] Grafia diferente ("Azul marinho" e "azul Marinho") é a mesma coisa. Comparar sem maiúscula e sem acento.
- [ ] Rascunho guarda tudo, inclusive código de barras e quantidade.
- [ ] Modelo: `levaEstoque` em `painel.js`; `herdaCodigos` e `chavesReais` em `codigos.js`.

## 2. Configuração que não carregou não é configuração vazia (L)
- [ ] Se a leitura falhou, mostrar "Lendo as configurações…" e insistir. Nunca seguir com os campos em branco.
- [ ] Enquanto não leu, **recusar salvar** configuração e venda, para não gravar vazio por cima do que está na nuvem.
- [ ] Importação só aparece depois de o **servidor** confirmar que ainda não foi feita. Mostra o resumo antes e nunca regrava o que já existe.

## 3. Internet ruim não derruba a loja (L)
- [ ] A tela de entrar só aparece quando o login **confirma** que não há ninguém. Nunca por demora ou por tempo esgotado.
- [ ] O aparelho guarda o necessário para abrir sem internet: páginas, letras e as bibliotecas de fora (Firebase). Mudou o `?v=` de um arquivo, atualizar a lista do `sw.js`.
- [ ] Caiu: aviso claro de que pode continuar e que tudo sobe sozinho depois. O aviso some quando a internet volta.
- [ ] "Sem internet" na hora de entrar é uma mensagem; "senha errada" é outra.

## 4. Venda no balcão rápida (P)
- [ ] Venda sem cliente não pede nome nem telefone. Só pede quando a forma precisa (carnê, fiado, boleto).
- [ ] Procurar aceita código, nome sem acento e palavras em qualquer ordem. **F3** abre a tabela e as setas mais Enter escolhem.
- [ ] Ao vender, mostrar **só o que tem no estoque**, na ordem natural (P, M, G). O que acabou fica em "Ver sem estoque". Na devolução aparece tudo.
- [ ] O botão principal (Finalizar) fica sempre à vista no notebook, ao lado do total.
- [ ] Teclas rápidas F1 a F15 e "Ir para" (Ctrl+K). Não usar F5 nem F11, que são do navegador.
- [ ] Pagamento dividido em 2 formas. O troco é só sobre a parte em dinheiro, e o resumo do dia soma cada parte na sua forma.
- [ ] **Localizar venda**: por período, cliente, produto, forma e só canceladas.
- [ ] **Número da venda em sequência**, criado dentro da mesma operação que grava a venda. Cliente que vem de outro sistema continua do último número de lá. O número é para a pessoa ler; o endereço e o banco continuam com ID aleatório (`PADRAO-HR-SMART.md`, seção 1).

## 5. Orçamento (P; onde se vende com preço na hora)
- [ ] Monta com os itens da venda e mostra à vista, no cartão e a validade. Envia no WhatsApp, imprime em A4 ou bobina e fica guardado.
- [ ] Não baixa nem reserva estoque, e isso está escrito na tela.
- [ ] **Virar venda** em um toque: dentro da validade vale o preço do orçamento; vencido, vale o de hoje.
- [ ] O botão de fazer fica onde a pessoa procura. Se já há itens na venda, abre direto o orçamento, e não a lista (L).
- [ ] Modelo: `orcamento.js`.

## 6. Carnê e venda a prazo (P)
- [ ] Carnê, promissória e boleto exigem **CPF ou CNPJ válido**. Cliente antigo sem CPF: o sistema pede na hora e guarda. O formulário diz para que serve (LGPD).
- [ ] Fiado simples de caderno, de valor pequeno: basta nome e telefone. CPF obrigatório é uma chave que o dono liga.
- [ ] Limite e bloqueio por cliente, conferidos na hora da venda.
- [ ] Depois da venda abre **uma janela só**, "O que imprimir?", com todos os papéis: cupom, carnê, promissória, carnê completo em A4 e capa. Nada imprime sozinho na impressora errada.
- [ ] Papéis com o número da venda, a logo e os dados da loja, e o valor por extenso na promissória.

## 7. Impressão (P e L)
- [ ] Letra de bobina **em negrito e maior**. Letra fina sai apagada na impressora térmica.
- [ ] Medir a largura que a impressora realmente imprime: bobina de 58 mm costuma imprimir uns 48 mm. Centralizar e testar com valor grande e nome comprido, sem cortar dos lados.
- [ ] No programa do Windows, cada papel vai para a sua impressora (bobina ou A4), sem a tela de impressão, com botão de teste e chave para ligar e desligar.
- [ ] O cupom diz o prazo de troca e "Não é documento fiscal". Não repetir linha: "Total da venda" só aparece se houver desconto.
- [ ] Etiquetas: entram só os itens com estoque, já na quantidade de cada um. Códigos curtos, que cabem na etiqueta pequena.
- [ ] Toda mudança em papel só fica pronta depois da **foto do papel impresso**.

## 8. Entrada de mercadoria (P)
- [ ] Foto da nota do fornecedor: a IA lê e a pessoa **confere** antes de gravar.
- [ ] "Já tenho, só repor" soma na peça que existe, sem criar outra igual.
- [ ] Grade rápida de quantidades: Enter pula para a próxima e os totais aparecem. Guarda só o que tem quantidade.
- [ ] O que chegou já sai com código de barras e etiqueta. Se havia cliente esperando, avisa o dono.

## 9. Apagar e esconder (P)
- [ ] Apagar conta em quantas vendas o item aparece e oferece **"Só desativar"** ou "Excluir de vez". Desativado sai da venda, da busca e do site, e volta com Reativar. Os relatórios não mudam.
- [ ] Apagou: some da lista **na hora**.
- [ ] Chave "Ocultar esgotados no site". No item esgotado, o botão principal vira **"Avise-me quando chegar"**.

## 10. Telas que respondem (P e L)
- [ ] **Todo número de resumo é um botão** que abre a lista já filtrada (12 esgotados → os 12).
- [ ] Com o **teclado do celular aberto**, o menu some e as barras fixas saem de cima do campo. Modelo: `teclado()` em `vida.js` e a classe `html.teclado`.
- [ ] Nenhum aviso ou cartão cobre o botão de comprar ou de salvar. Avisos iguais não empilham.
- [ ] Botão tocado sem nada preenchido **diz o que falta**. Nunca fica mudo.
- [ ] Formulário longo: Salvar fixo, com "Alterações não salvas".
- [ ] Antes de entregar: um robô clica em **todos os botões** de todas as telas e janelas, no celular e no notebook, claro e escuro, sem erro.

## 11. Programa instalado e atualização (P e L)
- [ ] O programa se atualiza sozinho **quando está parado**. No meio de venda ou cadastro, só avisa. A versão aparece na tela.
- [ ] No celular, instalar é uma tela só (`kit/instalar`): botão no Android, passos desenhados no iPhone. Convite instala primeiro; a conta nasce dentro do aplicativo.
- [ ] Abriu o aplicativo, aparece só a abertura animada. No manifesto, dois `maskable`: a logo em 332 px (tela inicial) e um liso de 1024 px na cor do `background_color` (`kit/marca/abertura-<cor>.png`), que o Chrome usa na tela de abertura dele. Nunca um maskable de 512.
- [ ] Um sistema só por computador. Se ficaram dois ícones, o programa ensina a tirar o antigo, depois de conferir que os dados estão no novo.
- [ ] O Google não aceita login dentro de programa. Abrir o navegador de verdade e voltar com o acesso (modelo: `entrar.html`), ou usar e-mail e senha.
- [ ] Computador novo: antes de vender, conferir configurações, impressoras e o número da próxima venda.
- [ ] "Ver o site" abre em outra janela e não tira a pessoa do caixa.

## 12. Virada do sistema antigo (P)
- [ ] Trazer produtos, estoque, clientes e contas a receber pelos relatórios em Excel. O dono confere os totais antes.
- [ ] **Escolher um dia** e vender só no novo dali em diante. Vender nos dois desencontra o estoque.
- [ ] Os papéis novos seguem o modelo que a loja já usava, para a equipe não estranhar.
- [ ] A cada entrega: mensagem curta para o dono com o que mudou e **até 3 coisas para ele testar**.

## 13. Computador do caixa é do funcionário (P, decisão do Hangel em 28/12/2026)
- [ ] No computador da loja o sistema **abre no Caixa**, pronto para o funcionário atender. No celular do dono, abre na aba dele.
- [ ] A **aba Dono só abre com o PIN do dono**: exatamente 8 caracteres, com letras e números. Maiúscula e minúscula valem igual. Recusar o fácil (poucos caracteres diferentes, PIN de demonstração). O PIN do funcionário continua curto, de 4 a 6 números.
- [ ] **Fecha sozinha**: ao trocar de aba ou após 10 minutos parada, volta ao Caixa. Abrir o programa de novo também pede o PIN.
- [ ] PIN antigo ninguém perde: entra e o sistema pede para criar o novo. Loja já em uso só passa a ser obrigada quando o Hangel pedir.
- [ ] Guardar e bloquear como no `PADRAO-HR-SMART.md` (PBKDF2 com sal, 5 erros = 5 minutos). Se o dono não quiser o funcionário vendo o total do dia, pôr o PIN também no fechamento.
- Modelo: `noCaixa`, `donoEntrou`, `pinNovo` e `PIN8` em `pedidocerto/index.html` (Barão).

## O que cada sistema já tem (busca no código em 23/12/2026)
● achei no código · ○ não achei · ? precisa testar para saber · — não se aplica

| Regra | Mercadinho e padaria | Barbearia | Estúdio | Pedido Certo | Celulares |
|---|---|---|---|---|---|
| 3. Firebase guardado para abrir sem internet | ● | ● | ● | — | — |
| 4. Pagamento dividido | ● | ● | ● | ● | ● |
| 4. Localizar venda e "Ir para" (`kit/irpara`) | ● | ? | ? | ? | ? |
| 10. Aviso de "Alterações não salvas" | ● | ? | ? | ? | ? |
| 4. Número da venda em sequência | ● | ? | ○ | ? | ? |
| 5. Orçamento | ○ | — | ○ | — | ● |
| 7. Impressão direta pelo programa | ● | ● | — | ? | — |
| 9. Só desativar em vez de apagar | ● | ● | ● | ○ | ○ |
| 10. Teclado do celular não cobre o campo | ● | ● | ● | ○ | ○ |
| 10. Números do resumo abrem a lista | ● | ● | ● | ? | ? |
| 11. Atualiza sozinho quando está parado | ● | ● | ● | ○ | ○ |

As regras 1 e 2 só dá para confirmar testando com cadastro de verdade: entram na primeira mexida em cada sistema.

**Já pronto (23/12), copiar daqui:** `kit/loja/loja.js|css` (teclado, "Lendo os dados", "Sem conexão"), `DB.le` e a espera da nuvem em `DB.listen`/`DB.ouve` (`db.js` da barbearia, mercadinho e estúdio), `_segue` (gravação que não trava com internet lenta) e o Firebase guardado à parte no `sw.js` (`hr-firebase-…`). Ao salvar cadastro, quantidade só vai para a nuvem se a pessoa mexeu nela.

**Também pronto (23/12):** `HRLoja.atualiza({ ver, cache, ocupado })` no kit; número do resumo como botão (`ACT.verNum` na barbearia, `ligarKpis`/`numVendas` no mercadinho, `A.verNum` no estúdio); só desativar (`ativo: false` na barbearia e no estúdio, `desativado: true` no mercadinho, onde `ativo: false` já quer dizer excluído). Item desativado continua valendo para devolver estoque e abrir registro antigo (`S.prodTodos`, `S.svTodos`, `S.inativos`).

**Ordem sugerida:** (1) regras 1, 2 e 3 em todos, porque evitam perda de dados e venda parada; (2) teclado do celular e números que abrem a lista; (3) só desativar e atualização sozinha; (4) orçamento, onde fizer sentido.
