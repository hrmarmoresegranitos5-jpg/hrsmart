# Armazém Roberto: pedidos pelo WhatsApp, separação e entrega
Pedido do Hangel (27/12/2026): o cliente escreve no WhatsApp, os funcionários montam a compra e levam. Ainda é prospect. Tela em `roberto/`, servidor em `roberto-worker/`.

## Arquivos
- `regras.js`: todas as regras (etapas, valores, quem pode o quê). **O mesmo arquivo roda na tela e no servidor.** Mudou aqui, publicar os dois.
- `leitor.js`: lê a mensagem e monta a lista, sem IA e sem custo. Dúvida vira pergunta em amarelo, nunca chute.
- `rede.js`: demonstração (guarda no aparelho) ou loja de verdade (servidor ao vivo, com fila para queda de internet).
- `app.js`, `app.css`: telas. `dados.js`: exemplos. `config.js`: vazio = demonstração; com `servidor` = loja de verdade.

## A atendente (`atendente.js`)
- Conversa por regras, com preço, estoque e taxa sempre do cadastro. Uma pergunta por vez; oferece até 2 produtos (combinação do dono, hábito do cliente, o que sai junto na loja, lista `PARES`) e para no primeiro "não". Nunca oferece bebida alcoólica.
- IA (Cloudflare, llama-3.3-70b) só no servidor e só quando a regra não entendeu: devolve linhas padronizadas, que passam pela mesma regra. Não vê telefone, não fala com o cliente. Teto `IA_DIA` (800).
- Espera 4 s para juntar mensagens seguidas. Chama gente se pedirem, em reclamação, foto, 2 mensagens sem entender ou pergunta repetida. Se alguém da loja escrever, fica quieta por 30 min.
- Localização: pede com o botão do WhatsApp (`location_request_message`). Em tempo real chega como `unsupported` do tipo `location`, e ela explica e manda `video/localizacao.mp4` (voz da Francisca a -8%, com pausas e letras grandes, para idosos; fonte em `midia/video-localizacao/`, voz nos ramos `voz-localizacao-pedido` e `-pronta`). Aceita link do Google Maps e endereço escrito. **Conferir com um WhatsApp real.**
- Mudou uma regra: rodar `node testes/roberto-atendente.mjs` (`-v -x` mostra as conversas).

## O que é de verdade e o que é exemplo
Tudo funciona na demonstração, menos o WhatsApp (botão "Chegar mensagem" simula). Clientes, bairros, taxas e vendas são inventados. Dez produtos usam o preço do encarte de 26 e 27/12/2026; os outros são inventados. A logo foi recortada de um print: **pedir o arquivo original**.

## Dois jeitos de usar o WhatsApp
1. **Sem API:** o atendente copia a mensagem, toca em "Colar mensagem" e envia as respostas pelo WhatsApp do celular. Não custa nada por mensagem.
2. **WhatsApp oficial (API da Meta, em coexistência):** a mensagem entra sozinha, áudio vira texto e as respostas saem sozinhas. Desde 01/10/2026 a Meta cobra as respostas depois de 1.000 por mês por número.

## Instalar
1. `cd roberto-worker && wrangler deploy`; segredos `ADMIN_TOKEN` e, com a API, `APP_SECRET`, `VERIFY_TOKEN`, `WHATSAPP_TOKEN`, `PHONE_ID`.
2. `POST /admin/criar` com `dono`, `pin` (6 números), `nome`, `tel`, `end`. Devolve o código do primeiro aparelho (15 minutos).
3. Copiar `roberto/` para o endereço da loja com `config.js` apontando para o servidor. Trazer os produtos em Loja › Produtos › Trazer lista (CSV).
4. Na Meta: webhook em `/webhook`, campos `messages` e `smb_message_echoes`.

## Falta
Celular, leitor, impressora e balança de verdade; áudio real na IA; conta da Meta da loja; voz da apresentação; lojas do Pelotão e Campo Alegre (hoje é uma loja por servidor); aviso com o aplicativo fechado; emissão fiscal continua no sistema do caixa. O login é por aparelho liberado e PIN (PBKDF2, bloqueio em 5 erros), e não por Firebase, como no Pedido Certo.

## Testes
`python3 -m http.server 8123` na raiz e: `python3 testes/roberto.py`; com `MODS=<pasta com miniflare@4 e esbuild>`: `node testes/roberto-servidor.mjs` e `python3 testes/roberto-real.py`.
