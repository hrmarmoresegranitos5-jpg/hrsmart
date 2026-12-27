# Ateliê (HR Smart)
Costura sob medida e venda de tecido. Vanilla JS, sem build. Dados em `/atelies/{bid}` no Firebase `hr-smart-barbearia`; fotos no `fotos-worker` (Cloudflare R2).

| Endereço | O que é |
|---|---|
| `index.html` | sistema da dona |
| `index.html?demo` | demonstração (`&quieto` sem a apresentação) |
| `vitrine.html?a=<código>` | site do ateliê: tecidos e peças, pedido no WhatsApp |
| `convite.html?convite=` | convite do painel (tipo `atelie`) |

## Arquivos
`js/app.js` telas (`V`), toques (`A`), formulários (`F`) · `js/nuvem.js` fila e envio das fotos · `js/arte.js` imagem dos posts · `js/dados.js` medidas, etapas e exemplo · `js/vitrine.js` site · `db.js`, `entrada.js` e `util.js` vieram da marmoraria.

## Fotos
- O motivo do sistema: iPhone com pouca memória. Foto tirada pelo botão da câmera **não entra na galeria**: fica na fila do aplicativo (IndexedDB) até a nuvem confirmar e só então sai do celular.
- "Trazer do celular" não duplica o arquivo (faltaria espaço): sobe direto da galeria e, se falhar, avisa para não apagar.
- O arquivo original sobe sem recompressão, com SHA-256 conferido pelo R2 e tamanho conferido pelo celular. A lista usa miniatura de ~15 KB no banco e carrega os últimos 120 dias.
- Particular por padrão: ler exige login de quem é do ateliê. Só vai para `/v/…` (aberto) o que a dona publica, e peça só com "A cliente deixou mostrar".
- `fotos-config.js` vazio = nuvem desligada: o sistema recusa foto e avisa.

## Regras de conta
Roupa pronta guarda a quantidade por tamanho (`tams`); vender baixa 1 e cancelar devolve. "Quanto cobrar" = horas × valor da hora + tecido + aviamentos + folga. Tecido usado numa encomenda baixa do estoque ao salvar; mudou os metros, acerta a diferença; cancelar na fila devolve, depois do corte não. Cancelar venda devolve os metros. Cartão: PADRAO-HR-SMART 1b.

## Testes
`node testes/atelie-nuvem.mjs` · servidor em 8765 e `node testes/atelie-nuvem.mjs 8766`, depois `python3 testes/atelie.py 390 dark`.

## Ligar de verdade
1. Ligar o R2 na Cloudflare e publicar o `fotos-worker` (ver `LEIA-ME.md` dele). 2. Pôr o endereço em `fotos-config.js`. 3. Publicar `barbearia/firestore.rules`. 4. Painel › Apps › Novo sistema › Ateliê de costura. 5. `atelie` já está em `APPS` do `dominio-worker`. 6. Testar no iPhone dela: câmera, internet caindo no meio e as fotos voltando iguais.

## Ainda não tem
Voz gravada na apresentação, vídeo na nuvem, equipe com acesso próprio.
