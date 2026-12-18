# hrsmart-avisos (Cloudflare Worker)

Manda os avisos no celular (Web Push) dos sistemas HR Smart. Hoje: barbearia (Bittencourtt).

- Endereço: https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev
- KV ligado com o nome **AVISOS** (namespace `hrsmart-avisos`)
- Segredo **VAPID_D** (chave privada; não fica no GitHub)
- Rotas: `GET /chave`, `POST /inscrever`, `/sair`, `/teste`, `/avisar` (todas com o login Google do sistema)
- Painel HR Smart (18/12/2026): `POST /hr/inscrever` e `/hr/teste` (só admin de `hrsm/config`), `POST /hr/pedido {id, idToken?}` — os sistemas chamam depois de gravar em `/hrsm_pedidos`; o worker confere o pedido no Firestore e manda push pros aparelhos do painel (chaves `hr:` no KV).
