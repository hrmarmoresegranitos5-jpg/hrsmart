# Padrão HR Smart — segurança e LGPD (obrigatório em todo sistema)

Todo sistema da HR Smart (mercadinho, barbearia, painel, Belo Cavalheiro, Ceará Planejados, Líder Encantadora, etc.)
precisa cumprir esta lista para sermos uma empresa de verdade. **Qualquer IA que for mexer num sistema lê este arquivo
antes, confere os itens que a mudança toca, e marca na resposta o que conferiu.** Sistema novo só vai para o cliente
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

## 2. LGPD (Lei 13.709/2018)
- [ ] **Política de privacidade** própria do sistema/loja: que dados coleta, para quê, quanto tempo guarda, quem é o responsável (a loja) e o operador (HR Smart), contato.
- [ ] **Termos de uso** (sistema para o lojista; site para o cliente final).
- [ ] **Consentimento** no cadastro do cliente final: caixa "Li e aceito a política de privacidade" (não marcada por padrão), com data/hora gravada.
- [ ] **Coletar só o necessário** (minimização). Nascimento, endereço, CPF só se a função precisar e com o motivo escrito no formulário.
- [ ] **Aviso de armazenamento/cookies** simples na primeira visita (o site guarda dados no navegador para sacola, login, preferências). Se usar Analytics/pixel, pedir aceite antes de carregar.
- [ ] **Direitos do titular**: botão/link "Meus dados" — ver, corrigir e pedir exclusão (pode ser via WhatsApp da loja), e o dono consegue apagar/anonimizar o cliente no painel.
- [ ] **Exclusão/anonimização** que não quebra relatórios (vendas ficam, nome vira "Cliente removido").
- [ ] **Contrato com o lojista** dizendo que a loja é a controladora e a HR Smart a operadora dos dados.
- [ ] **Loja online**: política de troca, devolução e prazo de arrependimento (7 dias, CDC art. 49) visível; identificação da empresa (nome, CNPJ/CPF do lojista, endereço, contato) no rodapé.

## 3. Acessibilidade e qualidade
- [ ] Contraste legível (texto ≥ 4,5:1), fonte ≥ 14 px no celular.
- [ ] Tudo usável pelo teclado (Tab/Enter/Esc) e com rótulos (`aria-label`) nos botões só de ícone.
- [ ] Imagens com `alt`; não depender só de cor para informar.
- [ ] Funciona no celular (390 px) e no notebook (1366×768) sem cortar botões.
- [ ] Erros aparecem como aviso na tela (nunca botão "que não faz nada").

## 4. Como aplicar
- Ao mexer em um sistema, conferir os itens que a mudança toca; ao criar coleção nova, atualizar as regras do Firestore no mesmo commit.
- Registrar o andamento em `docs/TAREFAS.md` (seção "Padrão HR Smart") e no `docs/PROGRESSO.md`.
- Textos legais: modelos em `docs/legal/` (a criar), adaptados por loja. Não são aconselhamento jurídico: o lojista deve revisar com um contador/advogado.
