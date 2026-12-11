# hrsmart-avisos (Cloudflare Worker)

Manda os avisos no celular (Web Push) dos sistemas HR Smart. Hoje: barbearia (Bittencourtt).

- Endereço: https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev
- KV ligado com o nome **AVISOS** (namespace `hrsmart-avisos`)
- Segredo **VAPID_D** (chave privada; não fica no GitHub)
- Rotas: `GET /chave`, `POST /inscrever`, `/sair`, `/teste`, `/avisar` (todas com o login Google do sistema)
