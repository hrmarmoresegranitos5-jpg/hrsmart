# Palco da virada: boneco que fala
Programas do vídeo de Ano Novo que o Hangel aprovou, sem nada de cliente. Complementa o `estudio.py`: aqui tem **personagem com corpo, cena de palco, boca acertada pela voz, voz natural e som de cinema**. Veja `previa.jpg`. Testado do roteiro ao MP4 com voz de teste.

| Arquivo | O que faz |
|---|---|
| `roteiro.json` | falas, cor de destaque, números, letreiro, marca e qual fala vai em cada cena. **Comece por aqui** |
| `boneco.py` | boneco feito por fórmula: tronco, cabeça, 3 mãos (joinha, fechada, aberta), sapatos, braços e pernas |
| `rig.py` | `pose()`: põe o corpo em qualquer posição (cinemática inversa) |
| `cenario.py` | túnel de luz, portal de LED, feixes, números com lâmpadas, fogos, papel picado, câmera e a atuação da abertura |
| `abertura.py` | grava a abertura e o final (347 quadros) |
| `fala.py` | grava 4 cenas dele sentado, falando (332 quadros): conversa, mais perto, mão no coração, braços abertos |
| `voz.py`, `ouve.py` | leem a voz, encurtam pausas e acham o tempo de cada palavra |
| `gravador.py` | faz a página para gravar a **voz natural do Sexta-feira** (Charon) |
| `monta_fala.py`, `post.py`, `som.py` | boca, legenda, acabamento, trilha, volume e MP4 |

## Ordem
1. `pip install bpy fonttools brotli opencv-python-headless pillow numpy scipy soundfile scikit-image`
2. Copie esta pasta para a do vídeo, `export KIT=<repositório>/kit`, e escreva o `roteiro.json`. `texto` é a legenda (`|` separa os pedaços); `fala` é como se fala ("dois mil e vinte e sete").
3. **Voz**, um dos dois:
   - Robô (`voz-pedido.yml`): pasta com `c1.mp3`... e `tempos.json`. Sai sozinho.
   - Natural: `python3 gravador.py roteiro.json "Título"` e mande o `gravar-voz-pronto.html`. Ele abre **no navegador** (dentro do aplicativo a página não tem internet), cola a própria chave, grava e devolve o `voz.wav`. Depois `python3 ouve.py roteiro.json voz.wav`, que também mostra se a voz disse tudo certo. Nunca peça a chave.
4. `python3 abertura.py 84,105,151,196,270,440` e `python3 fala.py t`: olhe **todos** antes de gravar.
5. Em segundo plano: `python3 abertura.py cheio; python3 fala.py f s1,s3,s2,s4`. Não depende da voz: pode gravar antes de ela chegar.
6. `python3 monta_fala.py voz.wav tudo` → `video.mp4`, `capa.jpg`, `confere.jpg`. Leva uns 6 minutos. Trocou só a fala? Rode só este passo.

## Tempo (2 núcleos)
Cerca de 7 s por quadro em 608 × 1080 com 4 amostras: 40 min a abertura, 38 min as falas. Para caber em 60 min: use só duas cenas de fala, ou só a abertura. Os quadros pulados são completados por fluxo óptico, e não se nota em cena lenta.

## O que não deu certo (não repita)
- **Mão segurando objeto grosso:** os dedos atravessavam. Mão **apoiada** de lado ou em cima fica limpa. Confira de perto todo contato.
- **Objeto que muda de tamanho** para caber na mão: o Hangel viu na hora. Tamanho igual do começo ao fim; se não dá para carregar, ele apoia e depois dá um pisão para o objeto saltar.
- **Objeto voando perto do boneco:** passe pela frente (`y` mais negativo) e mais alto, senão corta o chapéu.
- **Mascote 2D recortado** ficou "simples e sem graça". 3D de verdade desde o começo.
- **Boca sem dente em barba preta** some. Boca com lábio, dente e fundo escuro, aberta pela altura da voz em `boca()`: não precisa regravar se a voz mudar.
- **Pedido curto de cor** ("deixa preto"): pergunte de que parte é antes de gravar uma hora.
- **Texto com data** ("antes do ano virar", "este ano"): pergunte o dia em que vai postar.
- **Feixe de luz em cone** dobra o tempo: aqui é uma folha só, com degradê.
- **Som:** o AAC do ffmpeg passava de 0 dB e estourava. A receita que funciona está no `monta_fala.py` (pico em −2).
- **Espera entre programas** com `pgrep -f nome` acha a si mesma e trava. Espere pelo arquivo.
- **Papel picado na frente do rosto:** a lista `conf` já afasta; confira se mudar a câmera.

## Personagem
O da HR Smart é a esfera do Sexta-feira (`../estudio.py`). Este boneco é base para personagem **do cliente**: copie o `boneco.py` na pasta do pedido e troque roupa, cabelo, chapéu e cor (os materiais estão em `mats()`). Cada cliente tem o seu: nunca use o de um no vídeo de outro, não guarde personagem de cliente aqui e não copie rosto de gente de verdade nem personagem famoso.

Letra dos números: Anton (licença aberta, `anton-OFL.txt`).
