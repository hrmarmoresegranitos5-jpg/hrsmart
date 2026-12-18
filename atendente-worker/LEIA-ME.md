# Atendente das lanchonetes (Pedido Certo · HR Smart)

Atendente de IA no WhatsApp para várias lanchonetes ao mesmo tempo, feita para **não deixar ninguém sem resposta**.

## Como funciona
- **WhatsApp oficial em coexistência**: o dono continua usando o WhatsApp Business no celular, e a atendente responde pela API oficial da Meta no mesmo número. Sem QR Code de WhatsApp Web, sem notebook ligado, sem risco de banimento.
- **Cada loja separada**: a loja é descoberta pelo `phone_number_id` da Meta; tudo no banco é filtrado por loja. Uma loja cheia não atrasa a outra (Cloudflare escala sozinho).
- **Nada se perde**: a mensagem é gravada no D1 antes de a Meta receber o "ok"; se o banco falhar, a Meta manda de novo.
- **Nada repete**: o código da mensagem (`wamid`) é único e quem vai responder "trava" a mensagem no banco.
- **Várias mensagens seguidas = uma resposta** (espera 3,5 s e responde lendo todas).
- **IA com reserva**: Gemini (8 s) → Groq (8 s) → resposta fixa com o link do cardápio. Cota de IA por loja/dia; passou, vai a fixa.
- **Dono respondeu pelo celular** (`smb_message_echoes`) → a atendente fica quieta naquela conversa por 30 min.
- **Loja fechada** → avisa o horário de abrir e manda o link do cardápio.
- **Vigia (Cron a cada minuto)**: retoma o que ficou parado, tenta de novo o envio que falhou e avisa o Hangel (`ALERTA_URL`) se alguém passar de 90 s sem resposta. `GET /saude` mostra se o vigia parou (para a Helena conferir de fora).
- **LGPD**: texto das conversas apagado depois de 30 dias; registros sem dados pessoais; token da Meta de cada loja guardado cifrado (AES-GCM).

## Teste de carga e falhas
```
cd atendente-worker && node --no-warnings teste/carga.mjs 600
```
Duas lanchonetes ao mesmo tempo, centenas de clientes, a Meta reenviando 20% dos avisos, 5% do Worker "morrendo" no meio,
Gemini lento, as duas IAs fora do ar e a Meta instável/fora por alguns segundos. Passa só se: ninguém sem resposta,
nenhuma resposta repetida, nenhuma loja misturada e nenhuma conversa do dono atropelada.
Resultado em 17/12/2026 (600 clientes por loja, 2.444 mensagens): 0 sem resposta, 0 repetidas, 0 misturadas; metade respondida em 0,8 s.

## Para colocar no ar (falta)
1. App da Meta com cadastro incorporado (Embedded Signup) com a opção de **coexistência**; assinar os campos `messages` e `smb_message_echoes` no webhook.
2. `wrangler d1 create atendente` + `wrangler d1 execute atendente --remote --file=schema.sql`; trocar o `database_id` no `wrangler.toml`.
3. Segredos: `APP_SECRET`, `VERIFY_TOKEN`, `CHAVE_TOKENS` (`openssl rand -base64 32`), `ADMIN_TOKEN`, `GEMINI_KEY`, `GROQ_KEY`, `ALERTA_URL`/`ALERTA_TOKEN`.
4. Cadastrar a loja: `POST /admin/loja` (Bearer ADMIN_TOKEN) com `id, phone_id, nome, cardapio_url, cardapio, horario, extra, token`.
5. Rota de alerta na Helena (recebe o aviso e manda no WhatsApp do Hangel) e a Helena conferindo `/saude` a cada 5 min.
