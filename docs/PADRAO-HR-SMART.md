# Padrão HR Smart — segurança e LGPD (obrigatório em todo sistema)

Todo sistema da HR Smart (mercadinho, barbearia, painel, Belo Cavalheiro, Ceará Planejados, Líder Encantadora, etc.)
precisa cumprir esta lista para sermos uma empresa de verdade. **Qualquer IA que for mexer num sistema lê este arquivo
antes (e a `BIBLIOTECA-PADROES.md`), confere os itens que a mudança toca, e marca na resposta o que conferiu.** Sistema novo só vai para o cliente
com tudo marcado.

## 1. Segurança
- [ ] **Login** só pelo Firebase Auth (senha nunca guardada pelo sistema). Nada de senha em texto no código, no banco ou no localStorage.
- [ ] **Regras do Firestore/Storage** escritas e versionadas no repositório (`firestore.rules`, `storage.rules`), nunca "allow read, write: if true".
      Cada coleção: quem lê, quem escreve, com que campos. Público só o que a loja mostra (produtos, vitrine) e criação controlada (pedidos, avaliações, avisos).
- [ ] **Dados de uma loja só acessíveis pela própria loja** (dono/equipe da loja). Testar com outra conta.
- [ ] **PIN de dono/fiscal**: hash forte (PBKDF2 com sal, ≥100 mil voltas, via WebCrypto), nunca hash simples; bloqueio de 5 min após 5 erros; o hash só legível pela equipe da loja.
- [ ] **Limite de tentativas** em login e PIN; mensagens de erro que não revelam se o e-mail existe.
- [ ] **Chaves de API** (Gemini, Cosmos, etc.) só no aparelho do dono ou em Cloud Function; nunca no repositório público. `firebase-config` público é ok (é feito para isso), desde que as regras estejam certas.
- [ ] **Ações sensíveis** (cancelar venda, desconto acima do limite, sangria, fechar caixa, excluir) pedem senha e ficam registradas (quem, quando, o quê).
- [ ] **Sem dados pessoais no repositório público** (hrsmart): nada de Gmail, CPF, endereço, telefone de cliente.
- [ ] **Backup**: exportação dos dados da loja (CSV/JSON) disponível para o dono.
- [ ] **HTTPS** sempre (Pages já dá); domínio próprio quando o cliente tiver.
- [ ] **Sem duplicidade** (Biblioteca 04): pagamento, reembolso, selo de fidelidade e baixa de estoque protegidos contra repetição (mesmo pedido 2 vezes = 1 efeito); reserva de estoque atômica (duas compras da última unidade = uma venda).
- [ ] **Sessões encerráveis** (Biblioteca 09): sair, bloquear conta ou tirar acesso derruba a sessão no servidor; o dono vê e encerra acessos ativos.
- [ ] **Cotas e limites** (Biblioteca 04): limite de requisições e de uso de IA por loja; logs sem dados pessoais nem credenciais.
- [ ] **Pagamento pendente nunca aparece como pago** (Biblioteca 16).
- [ ] **Banco SQL sem texto colado** (Biblioteca 303; D1, Supabase etc.): valor digitado vai sempre separado do comando (`prepare("… = ?").bind(valor)`), nunca concatenado; nome de tabela, coluna e ordenação só de lista fixa no código; validar o campo não substitui isso.
- [ ] **Celular novo na mesa espera a equipe** (decisão do Hangel, 26/12/2026; todo sistema em que o cliente pede sozinho por QR de mesa, comanda ou balcão): o QR leva código sorteado, nunca o número; o primeiro pedido de cada celular fica fora da cozinha e da conta até a equipe confirmar que a pessoa está ali; vale até a mesa fechar. Vem **ligado**, com chave para o dono desligar. Quem decide é o servidor, nunca a tela do cliente. O cliente vê que está esperando, pode desistir e fica sabendo se foi negado. Modelo: Pedido Certo (`pedidocerto/libera.js` e `liberado` em `pedidocerto-worker/regras.js`).
- [ ] **IDs sem sequência**: pedido, cliente e venda com ID aleatório; nunca dá para ver o pedido de outra pessoa trocando o número no link (`/pedido/124` → `/pedido/125`).
- [ ] **Duas etapas para quem manda** (aprovado pelo Hangel, 30/12/2026, Biblioteca 322): a conta Google do dono e as da HR Smart com a verificação em duas etapas ligada. Conferir na implantação, junto com o dono. As contas da HR Smart vêm primeiro, porque enxergam várias lojas.
- [ ] **Registro de quem fez o quê** (idem): cancelar, apagar, mudar preço, dar desconto, sangria e mexer na equipe gravam quem, quando e o quê, sem dado pessoal do cliente. O dono vê; ninguém edita nem apaga, e quem garante é a regra do servidor, não a tela.
- [ ] **Registro de acesso por 6 meses** (aprovado pelo Hangel, 31/12/2026, Biblioteca 326): quem entrou, data, hora e endereço IP, gravado no servidor (página estática não vê o IP). Fica em sigilo, separado dos dados da loja, e é apagado depois do prazo. O Marco Civil (Lei 12.965/2014, art. 15) obriga empresa que oferece aplicação com fim econômico; aqui vale para todos os sistemas. Não entregar a terceiros sem ordem judicial, e avisar dessa guarda na política de privacidade. Usar `kit/acesso/acesso.js` (servidor em `acesso-worker/`).
- [ ] **Backup automático** (idem): cópia diária sem ninguém lembrar, guardada fora do banco e com acesso só da HR Smart e do dono. Só conta depois de **trazer de volta** num teste. O botão de baixar cópia continua.
- [ ] **Cabeçalhos de segurança e barreira na frente** (idem): `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security` e proibição de abrir dentro de outro site. O GitHub Pages não deixa pôr cabeçalho: a política vai no `<meta>` e o resto no domínio pelo Cloudflare, onde também fica a barreira (WAF e limite por endereço). A política entra primeiro só avisando, para não quebrar login nem pagamento.
- [ ] **Peças de terceiros conferidas** (idem): `npm audit` antes de publicar programa ou servidor; biblioteca da internet com versão fixa e `integrity`, ou guardada no repositório; a que tem falha conhecida é trocada.

## 1b. Pagamentos (toda tela que recebe dinheiro: caixa, balcão, delivery, carnê/fiado)
Decisão do Hangel (19/12/2026). Modelo pronto: painel do Belo v44 (repo Cear-, ramo belo: `condCartao`, `pintaCartao`, `cardsCartaoHtml`/`ligaCardsCartao` em Dados da loja e no Vender, `imprimeCupom`). Visual no princípio 52 do `PADRAO-VISUAL-HR.md`.
- [ ] **Formas padrão**: Pix, Dinheiro, Cartão de débito, Cartão de crédito (com parcelas) e Carnê/Fiado. As que o ramo não usa ficam desligadas pelo botão liga/desliga (princípio 50), nunca apagadas do código.
- [ ] **Dinheiro**: campo "Recebido" e troco calculado na hora; recebido menor que o total não finaliza; troco sai no cupom.
- [ ] **Pix**: só vira "pago" quando confirmado (pelo banco/Mercado Pago ou pela pessoa do caixa, registrando quem confirmou); pendente fica pendente.
- [ ] **Crédito parcelado — tabela da maquininha** (decisão do Hangel 19/12/2026):
      · o dono copia a **tabela de taxas da maquininha** (débito e crédito 1x a 12x) e escolhe "parcelar em até" e "sem juros até";
      · **até o sem juros**: o cliente paga o preço normal e a loja paga a taxa (mostrar "cai na conta ≈ R$ …");
      · **acima do sem juros**: o cliente paga a taxa daquela parcela, para a loja receber o preço cheio: total = preço × (1 + margem) ÷ (1 − taxa); parcela arredondada para cima no centavo;
      · **margem**: o dono pode pôr uma porcentagem a mais em cima da taxa (0 = só repassa);
      · antes de finalizar mostra parcelas, valor de cada uma, total a pagar e o acréscimo (CDC art. 52); a venda grava `parcelasCartao`, `valorParcela`, `jurosCartao`, `taxaMaquina`, `liquidoMaquina`; o cupom mostra "12x de R$ … com/sem juros";
      · o site da loja só promete "sem juros" até o limite sem juros.
- [ ] **Taxas da maquininha** só o dono vê; nunca vão para cupom, tela do cliente ou vitrine.
- [ ] **Preço diferente por forma** (à vista no Pix/dinheiro ou acréscimo no cartão) só se a loja informar ao cliente de forma clara (etiqueta/cupom/vitrine) — permitido pela Lei 13.455/2017.
- [ ] **Carnê/Fiado**: cliente obrigatório (com telefone), entrada opcional, número de parcelas e 1º vencimento; recibo de cada parcela; atrasadas em destaque; cobrança pelo WhatsApp com texto educado; consentimento do cliente gravado (LGPD).
- [ ] **Uma venda = um registro**: botão trava o 2º toque e mostra "Finalizando…"; baixa de estoque e venda na mesma transação; cancelar estorna o estoque e fica registrado (quem, quando).
- [ ] **Resumo do dia por forma** (Pix, dinheiro, débito, crédito por parcelas, carnê) e fechamento de caixa impresso.
- [ ] **Testar**: venda em cada forma, crédito 1x / sem juros / com juros (conferir a parcela na mão), dinheiro com troco, carnê com cliente, cancelamento; em 1366×768 e 390 px.
- **Boleto e cobrança automática (Asaas)** — opcional, ligável, vem desligado. Modelo: painel do Belo v70 (`painel-api/functions/api/asaas` + `painel/asaas.js`, doc `docs/ASAAS.md` no repo do cliente).
  - A chave do Asaas do cliente é colada no painel e vai **só para o servidor** (Cloudflare Pages Functions no mesmo domínio): conferida no Asaas, guardada **cifrada** (AES-GCM, senha `ASAAS_MESTRA` só no Cloudflare, criada aleatória pelo workflow). O navegador nunca recebe a chave de volta.
  - Toda rota confere o login do Firebase (assinatura, projeto, validade, e-mail confirmado) e lê a configuração **com o login da pessoa**, para as regras do Firestore decidirem quem é dono. Valores, CPF e nome são lidos do banco no servidor, nunca do navegador.
  - A chave liga/desliga só libera depois de: conta conectada + regras (multa ≤ 2%, juros ≤ 1% a.m.) + **teste aprovado** (conta real: cria e cancela um boleto de R$ 5; conta de teste: cria, simula o pagamento e confere). Trocar teste → real desliga e pede o teste de novo.
  - Sem duplicidade: `externalReference` por parcela e busca antes de criar. Pago **só** com CONFIRMED/RECEIVED/RECEIVED_IN_CASH do Asaas; recebimento entra no caixa com forma própria (não na gaveta).
  - Recebeu no balcão → avisa o Asaas (para de cobrar); parcela já paga no Asaas não pode ser recebida de novo; venda cancelada → cancela os boletos abertos.
  - Cobrança ao cliente (WhatsApp/e-mail/SMS) é configurada no próprio Asaas; o painel traz o passo a passo e o guia do dono.
  - **Taxas**: a taxa do boleto/Pix e dos avisos é da loja e **nunca** vira cobrança à parte para o consumidor (CDC art. 39, V e 51, IV): fica embutida no preço a prazo. O painel guarda as taxas configuráveis (padrão 1,99 por recebimento, 0,55 por aviso de WhatsApp), mostra o custo estimado na venda, a taxa real (valor − líquido do Asaas) no caixa e desconta taxas de maquininha + Asaas no lucro dos Resultados.

## 2. LGPD (Lei 13.709/2018)
- [ ] **Política de privacidade** própria do sistema/loja: que dados coleta, para quê, quanto tempo guarda, quem é o responsável (a loja) e o operador (HR Smart), contato.
- [ ] **Termos de uso** (sistema para o lojista; site para o cliente final).
- [ ] **Consentimento** no cadastro do cliente final: caixa "Li e aceito a política de privacidade" (não marcada por padrão), com data/hora gravada.
- [ ] **Coletar só o necessário** (minimização). Nascimento, endereço, CPF só se a função precisar e com o motivo escrito no formulário.
- [ ] **Aviso de armazenamento/cookies** simples na primeira visita (o site guarda dados no navegador para sacola, login, preferências). Se usar Analytics/pixel, pedir aceite antes de carregar.
- [ ] **Direitos do titular**: botão/link "Meus dados" — ver, corrigir e pedir exclusão (pode ser via WhatsApp da loja), e o dono consegue apagar/anonimizar o cliente no painel.
- [ ] **Exclusão/anonimização** que não quebra relatórios (vendas ficam, nome vira "Cliente removido").
- [ ] **Contrato com o lojista** dizendo que a loja é a controladora e a HR Smart a operadora dos dados.
- [ ] **Contrato também diz de quem é o sistema** (aprovado pelo Hangel, 31/12/2026, Biblioteca 326): o código é da HR Smart e a loja recebe licença de uso enquanto paga; os dados são da loja, que pode levá-los se sair. Escrever isso, porque a Lei do Software (9.609/1998, art. 4º) pode dar os direitos a quem contratou o desenvolvimento quando o contrato não diz o contrário. Um advogado revisa o modelo antes do uso. O dono aceita os termos dentro do sistema: usar `kit/termos/pede.js`.
- [ ] **Licenças em dia** (idem): biblioteca, fonte, som, imagem e modelo 3D só com licença que permita uso comercial, anotada junto do arquivo (nome, origem, licença). Nada de programa pirata, nem nosso nem instalado para o cliente.
- [ ] **Plano para vazamento** (idem): seguir `docs/PLANO-VAZAMENTO.md`. A HR Smart avisa a loja no mesmo dia; a loja comunica a ANPD e as pessoas atingidas em 3 dias úteis quando houver risco relevante.
- [ ] **Sem avaliações falsas** (só de clientes reais; com foto, só depois de o dono aprovar) e **sem promessas falsas** ("o mais barato da cidade", prazo que não cumpre).
- [ ] **Imagens com direito de uso**: fotos próprias da loja, do fornecedor com autorização ou de banco gratuito com licença; nunca imagem tirada do Google/Instagram de outra loja.
- [ ] **Loja online**: política de troca, devolução e prazo de arrependimento (7 dias, CDC art. 49) visível; identificação da empresa (nome, CNPJ/CPF do lojista, endereço, contato) no rodapé.

## 3. Acessibilidade e qualidade
Aparência e acabamento completos em **`docs/PADRAO-VISUAL-HR.md`** (cara própria, cores com significado, estados vazio/carregando/erro, botões flutuantes, plural, prints no celular e no notebook).
- [ ] Contraste legível (texto ≥ 4,5:1), fonte ≥ 14 px no celular.
- [ ] Tudo usável pelo teclado (Tab/Enter/Esc) e com rótulos (`aria-label`) nos botões só de ícone.
- [ ] Imagens com `alt`; não depender só de cor para informar.
- [ ] Funciona no celular (390 px) e no notebook (1366×768) sem cortar botões.
- [ ] Erros aparecem como aviso na tela (nunca botão "que não faz nada").
- [ ] **Estado vazio** com o próximo passo ("Nenhum cliente ainda · Cadastrar o primeiro") e **carregando** com esqueleto ou aviso, nunca tela em branco.
- [ ] Visual próprio da marca do cliente (logo, cores, textos), não a tela genérica que a IA entrega.

## 4. Como aplicar
- Sistema com caixa, estoque, papel impresso ou equipe: cumprir também o **`PADRAO-LOJA-HR.md`** (o que a loja exige no dia a dia).
- Ao mexer em um sistema, conferir os itens que a mudança toca; ao criar coleção nova, atualizar as regras do Firestore no mesmo commit.
- Registrar o andamento em `docs/TAREFAS.md` (seção "Padrão HR Smart") e no `docs/PROGRESSO.md`.
- Textos legais: modelos em `docs/legal/` (a criar), adaptados por loja. Não são aconselhamento jurídico: o lojista deve revisar com um contador/advogado.
