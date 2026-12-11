# hrsmart-dominio (Cloudflare Worker)

Endereços profissionais da HR Smart no domínio **hrsmart.app.br** (registrado no Registro.br, DNS na Cloudflare).

- `bittencourtt.hrsmart.app.br` → link de agendamento da Bittencourtt Barbershop
- `hrsmart.app.br/bittencourtt` → redireciona pro endereço acima

Pra uma barbearia nova: acrescente o código dela em `BARBEARIAS` no worker.js, publique o worker e adicione o domínio personalizado `codigo.hrsmart.app.br` em Workers → hrsmart-dominio → Configurações → Domínios e rotas.
