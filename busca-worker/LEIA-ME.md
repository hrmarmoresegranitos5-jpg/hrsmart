# hrsmart-busca (Cloudflare Worker)
Busca de produto pelo código de barras para todas as lojas: `GET https://hrsmart-busca.giliardhangel18.workers.dev/ean?c=CODIGO`.
- Pesquisa na internet pela Groq (gpt-oss + browser_search). Chave no segredo `GROQ_KEY` do worker (Cloudflare → Workers → hrsmart-busca → Settings → Variables and Secrets).
- Guarda cada código no KV "HR Smart busca EAN" (binding `CACHE`): achado 180 dias, não achado 7 dias.
- `GET /status`: último sucesso e último erro (conferir se a busca está funcionando).
- Publicado pela API da Cloudflare (sem Action). Para mudar: editar worker.js e publicar de novo (mesmo nome, binding CACHE id 4ee7da3965e549e6892ed49c5d54d4d4).
- O app (mercadinho/js/app.js `buscarServidor`) chama este servidor depois dos catálogos grátis; chaves próprias da loja em Ajustes são só reserva.
