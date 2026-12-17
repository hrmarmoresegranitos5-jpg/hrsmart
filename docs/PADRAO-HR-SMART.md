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
- [ ] **IDs sem sequência**: pedido, cliente e venda com ID aleatório; nunca dá para ver o pedido de outra pessoa trocando o número no link (`/pedido/124` → `/pedido/125`).

## 2. LGPD (Lei 13.709/2018)
- [ ] **Política de privacidade** própria do sistema/loja: que dados coleta, para quê, quanto tempo guarda, quem é o responsável (a loja) e o operador (HR Smart), contato.
- [ ] **Termos de uso** (sistema para o lojista; site para o cliente final).
- [ ] **Consentimento** no cadastro do cliente final: caixa "Li e aceito a política de privacidade" (não marcada por padrão), com data/hora gravada.
- [ ] **Coletar só o necessário** (minimização). Nascimento, endereço, CPF só se a função precisar e com o motivo escrito no formulário.
- [ ] **Aviso de armazenamento/cookies** simples na primeira visita (o site guarda dados no navegador para sacola, login, preferências). Se usar Analytics/pixel, pedir aceite antes de carregar.
- [ ] **Direitos do titular**: botão/link "Meus dados" — ver, corrigir e pedir exclusão (pode ser via WhatsApp da loja), e o dono consegue apagar/anonimizar o cliente no painel.
- [ ] **Exclusão/anonimização** que não quebra relatórios (vendas ficam, nome vira "Cliente removido").
- [ ] **Contrato com o lojista** dizendo que a loja é a controladora e a HR Smart a operadora dos dados.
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
- Ao mexer em um sistema, conferir os itens que a mudança toca; ao criar coleção nova, atualizar as regras do Firestore no mesmo commit.
- Registrar o andamento em `docs/TAREFAS.md` (seção "Padrão HR Smart") e no `docs/PROGRESSO.md`.
- Textos legais: modelos em `docs/legal/` (a criar), adaptados por loja. Não são aconselhamento jurídico: o lojista deve revisar com um contador/advogado.
