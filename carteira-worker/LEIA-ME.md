# Carteira do Google — cartão fidelidade da barbearia

Worker `hrsmart-carteira` (conta Cloudflare giliardhangel18): https://hrsmart-carteira.giliardhangel18.workers.dev
Publicado pela API da Cloudflare (sem workflow). Ao mudar `worker.js`, publicar de novo do mesmo jeito.

- `GET /salvar?b=<barbearia>&k=<token>` → cria/atualiza o cartão do cliente no Google e abre "Salvar no Google Carteira".
- `POST /atualizar {b, k}` → atualiza os selos (o sistema chama sozinho depois de cada visita).
- `GET /status` → `{ ok: true }` quando os segredos estão configurados (o cartao.html só mostra o botão nesse caso).

O cartão leva a localização da barbearia (`barbearias/{b}.local`, marcada em Clientes › Fidelidade › Meta e prêmio › passo 4).
Com ela o Google mostra o cartão na tela de bloqueio quando o cliente passa perto (o Google decide quando).

## Ligar (uma vez, pelo dono da conta Google)
1. Google Pay & Wallet Console (pay.google.com/business/console): criar a conta de emissor → anotar o **Issuer ID**.
2. Google Cloud Console, projeto `hr-smart-barbearia`: ativar a **Google Wallet API**.
3. IAM → Contas de serviço → criar (ex.: `carteira`) → Chaves → Adicionar chave → JSON.
4. No Wallet Console → Usuários: convidar o e-mail da conta de serviço como Desenvolvedor.
5. Cloudflare → Workers → hrsmart-carteira → Configurações → Variáveis e segredos: `GW_ISSUER_ID` (número) e `GW_CONTA` (o JSON inteiro), tipo Segredo.
6. Enquanto o Google não aprova a publicação (Wallet Console → pedir acesso de produção), só as contas de teste cadastradas lá conseguem salvar.

Dados enviados ao Google: primeiro nome, selos, meta e prêmio (os mesmos do cartão público). Nada de telefone.

## Notificação de selo novo
Ao cobrar o corte, `/atualizar` atualiza os selos e manda uma notificação da própria Carteira: "✂️ Parabéns, Nome! +1 selo — faltam X pro seu prêmio" (ou "Completou o cartão"). Só para selo dado nos últimos 15 min; o Google limita a 3 notificações por dia por cartão.
