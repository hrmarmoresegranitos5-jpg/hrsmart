# fotos-worker: nuvem de fotos (Cloudflare Worker + R2)
Feito para o ateliê; outro sistema entra acrescentando a pasta dele em `PASTA`.
1. Cloudflare › R2 › ativar (pede cartão) e criar o bucket `hrsmart-fotos` (privado, sem endereço público).
2. Criar o Worker `hrsmart-fotos` com `worker.js`. Ligação R2 `FOTOS` = `hrsmart-fotos`. Variáveis: `PROJETO` = `hr-smart-barbearia`, `LIMITE_GB` = `10` (por ateliê), `ORIGENS` = `https://hrsmart.app.br,https://hrmarmoresegranitos5-jpg.github.io`.
3. Pôr o endereço do Worker em `atelie/fotos-config.js`.

O acesso é decidido pelas regras do Firestore: o Worker lê `/atelies/{bid}` com o login da pessoa. Nenhuma chave fica aqui. Teste: `node testes/atelie-nuvem.mjs`.
