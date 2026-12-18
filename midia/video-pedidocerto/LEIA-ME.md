# Vídeo de prévia do Pedido Certo (padrão Reels HR Smart)
Loja de exemplo **fictícia**: Brasa do Velho Chico Hamburgueria (logo em `logo.py`, cardápio em `marca.js`).
1. Fotos: `midia/fotos-pedidocerto.txt` → workflow "Baixar fotos de banco livre" → ramo `midia-fotos` (Unsplash, uso comercial liberado).
2. Narração: `midia/roteiro-pedidocerto-1.json` → workflow "Gerar voz" → ramo `midia-voz` (edge-tts, Francisca, "Agá Érre" pra pronunciar HR).
3. `filmar.py`: abre o Pedido Certo com a marca (cópia com `marca.js` injetado antes do script) e grava cada cena pelo screencast do Chrome (celular 390x844 @2x, toque marcado).
4. `montar.py`: 1080x1920 30 fps — fundo com brasas, celular com moldura, título da etapa, legenda palavra por palavra (palavra falada em laranja), abertura e final com fotos reais.
5. `audio.py`: música sintetizada (sem direitos de terceiros), efeitos (whoosh, ding do Pix, sino da cozinha) e mixagem com a voz abaixando a música.
