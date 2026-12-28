# fotos-worker: nuvem de fotos (Cloudflare Worker + R2)
Feito para o ateliê; outro sistema entra acrescentando a pasta dele em `PASTA`.
1. Cloudflare › R2 › ativar (pede cartão). Bucket `hrsmart-fotos`, privado, sem endereço público.
2. GitHub › Actions › "Publicar nuvem de fotos (manual)": publica em Cloudflare Pages (`hrsmart-fotos.pages.dev`) com a ligação e as variáveis de `wrangler.toml`.
3. Pôr o endereço em `atelie/fotos-config.js`.

O acesso é decidido pelas regras do Firestore: o Worker lê `/atelies/{bid}` com o login da pessoa. Nenhuma chave fica aqui. Teste: `node testes/atelie-nuvem.mjs`.

## Plano pago (mais de 10 GB)
Assinatura do Mercado Pago sem plano associado, criada como `pending`: a pessoa digita o cartão na página do Mercado Pago (`init_point`). Preços em `PLANOS` (GB: reais). O espaço só muda depois de o Worker perguntar ao Mercado Pago e conferir referência, valor e situação; trocar de plano só cancela o antigo quando o novo é autorizado; cancelar não apaga foto.
1. Mercado Pago › Suas integrações › criar aplicação de Assinaturas, na conta que vai receber.
2. Em hrsmart-fotos › Settings › Variables and Secrets, segredos `MP_TOKEN` (Access Token de produção) e `MP_SEGREDO` (assinatura secreta do webhook). Nunca no repositório nem em conversa.
3. Webhook: `https://hrsmart-fotos.pages.dev/mp`, evento Planos e assinaturas.
4. **Antes de liberar:** testar com as contas de teste e fazer uma assinatura de verdade de R$ 4 (confirmar se o valor é aceito, se pede conta no Mercado Pago, o nome que sai na fatura e o cancelamento).

## Lixeira, álbuns, conferência e medidor
Chaves no R2: `lixo/{sistema}/{loja}/{id}` (foto apagada, o arquivo fica), `alb/{sistema}/{loja}/{código}` (lista de fotos, prazo e marca). `/a/...` é aberta e só entrega a versão de tela das fotos do álbum. `/espaco` é só da HR Smart.
