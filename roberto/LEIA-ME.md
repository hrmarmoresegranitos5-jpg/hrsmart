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
- **Voz (`fala.js`), para quem não lê nem escreve:** áudio do cliente vira texto (whisper na Cloudflare, com o vocabulário da loja); quem manda áudio recebe áudio, quem escreve recebe texto, e "não sei ler" prende na voz. A voz é a mesma da Helena (Google Chirp 3 HD, `pt-BR-Chirp3-HD-Leda`, segredo `GOOGLE_TTS_KEY`; 1 milhão de letras grátis por mês na conta do Google, somando todos os sistemas que usam a mesma conta). `falado()` tira símbolo, link e preço de cada item. Áudio ruim: pede de novo, na segunda chama gente. Sem chave ou voz fora do ar: responde escrito. A equipe lê o texto e ouve o original por 7 dias.
- Conversa de voz da demonstração em `voz/` (código = texto falado). Mudou uma fala: `node testes/roberto-vozes.mjs`, gravar de novo pelos ramos `voz-roberto-pedido` e `-pronta` e atualizar a lista `GRAV` em `app.js`.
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
Celular, leitor, impressora e balança de verdade; áudio real de cliente (sotaque, barulho) na IA; conta da Meta da loja; voz da apresentação; lojas do Pelotão e Campo Alegre (hoje é uma loja por servidor); aviso com o aplicativo fechado; emissão fiscal continua no sistema do caixa. O login é por aparelho liberado e PIN (PBKDF2, bloqueio em 5 erros), e não por Firebase, como no Pedido Certo.

## Testes
`python3 -m http.server 8123` na raiz e: `python3 testes/roberto.py`; com `MODS=<pasta com miniflare@4 e esbuild>`: `node testes/roberto-servidor.mjs` e `python3 testes/roberto-real.py`.

## Marcas e saudação (28/12/2026)
- **Marca de cada produto:** campo em Loja › Produtos (`marca`) ou coluna `marca`/`fabricante` na planilha. Vazio: `marcaDe()` procura no nome pelas marcas comuns (`MARCAS` em `leitor.js`). A marca sempre faz parte do nome, para quem separa e para o papel.
- **Conversa:** mais de uma marca, ela pergunta (na voz, ou com mais de 4 opções, pergunta a marca antes do tamanho). "Tanto faz" = a mais em conta. Marca que a loja não tem: ela avisa e mostra as que tem, nunca troca calada, e o pedido aparece em Loja › Resumo › Marcas que pediram e não tem. Lembra a marca que cada cliente leva. "Oferecer esta marca primeiro" põe a preferida da loja na frente.
- **Saudação:** `saudacao(h)` pela hora da Bahia (5h bom dia, 12h boa tarde, 18h boa noite). Toda conversa nova começa com ela; mensagens automáticas usam `{saudacao}`.
- As marcas e os preços da demonstração são exemplos: conferir com o Roberto. Mudou texto da conversa de voz: rodar `testes/roberto-vozes.mjs` e regravar.
