# Vídeo pedido pelo Sexta-feira
O Hangel conta a ideia na tela **Vídeos** do app e toca em Mandar fazer. O vídeo volta para o app dele, pronto para mandar. Usa o mesmo caminho das mudanças (`docs/MUDANCAS-PELO-SEXTA.md`): tarefa → ramo `pedido/<id>` → robô do GitHub → servidor `hrsmart-mudancas` → app. **Nada entra na `main`.**

O pedido traz `sistema: "video"`, `pedido` (a ideia) e `video: { para, segundos, jeito, voz }`.

## Para quem faz o vídeo
1. Rodada 1: crie o ramo a partir da `main`. Rodada 2 em diante: continue no mesmo ramo, aproveite as cenas que já existem e refaça só o que ele pediu. Mexa **só** em `pedidos/<id>/`; o robô recusa o resto.
2. Grave `pedidos/<id>/estado.json` logo no começo e a cada etapa de verdade, com `passo` em português simples ("Escrevendo o roteiro", "Montando as cenas em 3D", "Gravando as imagens, 40%", "Juntando a voz e a música", "Conferindo quadro a quadro"). **Prévia:** assim que a cena estiver de pé, antes da gravação longa, grave `pedidos/<id>/previa.jpg` (um quadro já acabado, 540 × 960, até 400 KB) e envie junto com o passo: ele vê o rumo do vídeo sem esperar o fim. Gravação longa: mande um passo novo pelo menos a cada 15 minutos, com a porcentagem medida. Envie também o código das cenas (`.py`, `.js`, `.html`): ele acompanha linha por linha.
3. Siga `docs/PADRAO-VIDEO-HR.md` (tamanho, voz, pausa, som, legenda e recursos da seção 7). `segundos` é o máximo.
4. **Jeito:** `telas` = telas de verdade dos sistemas no modo `?demo`, com `midia/modelo-video/`, celular e notebook. `3d` = o estúdio da HR Smart, em `midia/modelo-3d/` (leia o `LEIA-ME.md` de lá: palco, luz, letras, a esfera, batida, queda, som e acabamento já prontos). Copie para a pasta do pedido e escreva só a cena nova; **não comece do zero**. `deixa` = escolha o que conta melhor a ideia.
5. **3D caprichado, sem passar do tempo:** rode `prev` primeiro, olhe todos os quadros e só então `cheio`; mire em até 60 minutos (o `grava` diz quanto falta). Para caber: menos amostras, `calmo=` na parte lenta, cena mais curta. Grave em segundo plano, quadro a quadro em arquivo, para poder retomar. Luz de estúdio com recorte, material com brilho e reflexo no chão, câmera que anda, impacto com peso (antecipação, batida, poeira, tremida curta). Objeto não atravessa objeto nem muda de tamanho de repente. Antes de gravar tudo, olhe um quadro de cada cena.
6. **Personagem da HR Smart:** o Sexta-feira, a esfera de luz azul e violeta com aros de tecnologia (`sexta/`). Não use personagem, rosto ou logo de outra pessoa ou marca, nem gente de verdade.
7. **Voz:** grave `pedidos/<id>/roteiro.json` (`{"voz","taxa","tom","falas":[["c1","texto"]]}`, como em `midia/`) e envie. O fluxo `voz-pedido.yml` devolve os áudios e o tempo de cada palavra no ramo `voz-pedido/<id>`, pasta `voz/roteiro/`. Leva cerca de 1 minuto; confira com `git fetch`. `francisca` = `pt-BR-FranciscaNeural`, +15%, +7Hz. `sexta` = `pt-BR-AntonioNeural`, +6%, -3Hz. `sem` = só música e legenda. "HR" se escreve "Agá Érre" e "Hangel" se escreve "Rangel" no texto falado.
8. Música e efeitos feitos no próprio vídeo (`midia/modelo-video/som.py`). Nunca música dos outros.
9. **Conferir antes de dizer que está pronto:** um quadro por segundo lado a lado, texto dentro da tela, letra legível no celular, nenhuma pausa acima de 0,1 s, volume, duração e se a legenda bate com a fala.
10. Entregue `pedidos/<id>/video.mp4` (H.264 `yuv420p`, AAC, `+faststart`, até 25 MB) e `pedidos/<id>/capa.jpg` (1080 × 1920, até 400 KB, o quadro mais bonito). Não envie quadros soltos nem arquivos pesados de trabalho. Por último, o `estado.json` com `pronto`.

```json
{ "sistema": "video", "rodada": 1, "estado": "pronto", "passo": "", "titulo": "ano novo",
  "resumo": "A esfera derruba o 6, põe o 7 e deseja um bom ano.",
  "conferido": "Duração 28 s, legenda, volume e um quadro por segundo.",
  "falta": "Ouvir a voz.",
  "prints": [{ "arquivo": "capa.jpg", "legenda": "Capa do vídeo" }] }
```
`resumo`, `conferido` e `falta` aparecem para ele: português simples, sem nome de arquivo e sem citar IA. Ninguém aqui ouve o som: diga isso em `falta`.

O repositório é público. Telefone, valor de cliente, documento e dado pessoal não entram em arquivo nem no vídeo. Não invente preço, prêmio, depoimento ou número de clientes. Pedido que fuja disso: `falhou`, com o motivo em uma frase.

## Limites
Um vídeo aberto por vez, até 45 MB, dentro dos 20 pedidos por dia. Com o Gostei, o vídeo entra na **Galeria** (tela Vídeos) e não vence. Lá também entram os do celular dele, até 50 MB cada, 300 vídeos ou 2,5 GB ao todo (`/galeria` no worker, `sexta/js/galeria.js`). O ramo sai sozinho no vídeo seguinte.
Teste: `node testes/video-pedido.mjs`, `python3 testes/video-tela.py`, `python3 testes/galeria-videos.py`.
