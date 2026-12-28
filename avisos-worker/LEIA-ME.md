# hrsmart-avisos (Cloudflare Worker)

Manda os avisos no celular (Web Push) dos sistemas HR Smart. Hoje: barbearia (Bittencourtt).

- Endereço: https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev
- KV ligado com o nome **AVISOS** (namespace `hrsmart-avisos`)
- Segredo **VAPID_D** (chave privada; não fica no GitHub)
- Rotas: `GET /chave`, `POST /inscrever`, `/sair`, `/teste`, `/avisar` (todas com o login Google do sistema)
- Painel HR Smart (18/12/2026): `POST /hr/inscrever` e `/hr/teste` (só admin de `hrsm/config`), `POST /hr/pedido {id, idToken?}` — os sistemas chamam depois de gravar em `/hrsm_pedidos`; o worker confere o pedido no Firestore e manda push pros aparelhos do painel (chaves `hr:` no KV).
- Estúdio de unhas (22/12/2026): `POST /unhas/novo` (sem login, confere o pedido no Firestore), `POST /unhas/dias` (dona; só dias e quantidades) e gatilho **cron `0 12 * * *`** (9h na Bahia), que avisa a dona das manutenções do dia. O gatilho precisa ser criado no painel da Cloudflare.
- Áudio do cliente (22/12/2026): `POST /ouvir {idToken, audio(base64)}` → `{texto}` com Whisper na Cloudflare (vínculo **AI**, ligado pelo workflow `publicar-avisos.yml` do repo Hr). Só quem tem acesso à barbearia; 200 áudios por dia por loja; o áudio não é guardado nem escrito em log. Aparelho que entrou pelo link (login anônimo) vale como `anon_<uid>`.
- Erros dos sistemas (28/12/2026): `POST /erro` (sem login, só de hrsmart.app.br e do GitHub Pages; tudo conferido no servidor; 20 por hora por endereço, 40 erros novos e 5 avisos por dia), `/erros/lista` e `/erros/ok` (só admin). Chaves `er:` e `erd:` no KV, somem em 30 e 2 dias.
