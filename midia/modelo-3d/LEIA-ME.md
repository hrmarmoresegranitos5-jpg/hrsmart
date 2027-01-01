# Estúdio 3D da HR Smart
Base dos vídeos em 3D. Já vem com a aparência aprovada: chão escuro que reflete, números de metal, aros de luz e o Sexta-feira (esfera de luz). Cada vídeo novo é só uma cena curta em cima disto.

| Arquivo | O que faz |
|---|---|
| `estudio.py` | `palco()`, `texto3d()`, `Esfera`, `material()`, `caminho()`, `voa()` (queda com peso), `cacos()`, `onda()`, `chuva()`, `treme()`, `camera()`, `grava()` |
| `ano_novo.py` | cena modelo, 13,5 s: a esfera derruba o 6 e põe o 7 |
| `ano_novo.json` | falas com a hora de cada uma, clarões, efeitos, letreiro final e capa |
| `monta.py` | brilho, cor, legenda acesa na palavra, música e efeitos próprios, MP4 e capa |

**Precisa de personagem que fala, palco com números acesos ou a voz natural do Sexta-feira?** Está em `palco/` (leia o `LEIA-ME.md` de lá).

## Ordem
1. `pip install bpy fonttools brotli opencv-python-headless pillow numpy scipy`
2. Copie os arquivos para a pasta do vídeo e use `KIT=<repositório>/kit` na frente dos comandos.
3. Voz primeiro: a duração das falas manda na cena. Ponha os `.mp3` e o `tempos.json` em `voz/`.
4. `python3 cena.py 45,90,150` grava só esses quadros em `teste/`. `python3 cena.py prev` faz um a cada meio segundo, pequeno. Olhe todos.
5. `python3 cena.py cheio` em segundo plano. Parou? Rode de novo: ele continua. Medido em 2 núcleos: 7 a 8 s por quadro, uns 40 minutos para 13,5 s com `calmo=7.5`.
6. `python3 monta.py cena.json 72,150` mostra quadros prontos (`ver-72.jpg`). Sem números, faz `video.mp4` e `capa.jpg`.

## Cuidados
- No vídeo em pé cabem uns 5 m de largura a 13 m da câmera (lente 35). Quatro números com altura 1,46 ocupam a tela toda.
- Luz forte demais fica branca: cor de luz vem de força baixa (1 a 3), o brilho entra no acabamento.
- Batida boa: recuo antes, chegada acelerando (`entra`), clarão de um instante, tremida, aro no chão, cacos, e o que foi atingido voa com peso. Objeto voando na direção da câmera impressiona mais que saindo de lado.
- No `.json`, `2026{6}` quer dizer "escrito numa palavra, falado em seis".
- Música e efeitos são feitos em `monta.py`. `vira` é a hora em que a batida entra.
