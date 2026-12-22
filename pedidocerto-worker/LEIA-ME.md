# Pedido Certo pela internet

O mesmo `pedidocerto/index.html`, com os dados num servidor da Cloudflare: o cliente pede de qualquer lugar e a cozinha recebe na hora. **Ainda não publicado** (22/12/2026).

- `worker.js`: rotas e a classe `Loja` (um Durable Object por loja, banco SQLite próprio; uma loja não enxerga a outra).
- `regras.js`: o que o cliente vê e pode fazer. Preço, taxa, cupom, estoque, 18 anos e encomenda são refeitos no servidor. Cliente nunca marca como pago.
- `../pedidocerto/nuvem.js`: parte do aparelho (envia só o que mudou, WebSocket que hiberna, guarda o que ficou sem internet, Pix copia e cola da loja).
- `montar.js`: copia as telas para `publico/` (não vai para o git).

## Endereços
`/<loja>/` cardápio · `/<loja>/m/<código>` QR da mesa · `/<loja>/equipe/<chave>` liga um aparelho.
O link do dono liga **um** aparelho e vence. O da equipe vale até o dono trocar (Celulares e QR › Ver aparelhos ligados). Cada aparelho tem acesso próprio e pode ser desconectado. Só o aparelho do dono muda chave Pix, cupons, bairros, planos e PIN do dono.

## Publicar
Actions › "Publicar Pedido Certo na internet (manual)". Precisa dos segredos `CF_TOKEN_GILIARD` com "Workers Scripts: Edit" e `PEDIDOCERTO_ADMIN` (senha longa, guardar fora do repositório).

## Criar loja (só HR Smart)
```
curl -X POST https://ENDERECO/admin/lojas -H "Authorization: Bearer SENHA" -d '{"loja":"pizzaria-x","nome":"Pizzaria X","ramo":"pizzaria"}'
```
Volta o link do cardápio, o link do dono e o PIN do dono (aparece uma vez). Ramos: lanchonete, hamburgueria, pizzaria, pastelaria, padaria, adega, acaiteria, churrascaria.
Outras ações (POST): `/admin/lojas/<loja>/pausar`, `/ativar`, `/linkdono`, `/apagar` (com `{"confirma":"<loja>"}`, apaga tudo). `GET /admin/lojas` lista.

## Testar
`npm i`, criar `.dev.vars` com `ADMIN_TOKEN=...`, `npm run teste` (regras). Com `npm run dev` ligado: `python3 teste/aparelhos.py` e `python3 teste/sem-internet.py` (Playwright).

## Limites de hoje
- Pix: a loja confere no banco e confirma. Confirmação automática precisa de Mercado Pago, Efí ou Asaas de cada loja.
- Dono entra por link de aparelho + PIN. Falta o login pelo Firebase Auth que o PADRAO-HR-SMART pede.
- O PIN separa funções na tela; um aparelho da equipe ligado lê todos os dados da loja.
- Pontos de fidelidade somam, mas o cliente ainda não troca sozinho (precisa confirmar que o telefone é dele).
- Pedidos fechados há mais de 120 dias e vendas com mais de 400 dias saem da tela e ficam guardados até 5 anos.
- Sem aviso com a tela fechada (push) e sem impressão automática.
