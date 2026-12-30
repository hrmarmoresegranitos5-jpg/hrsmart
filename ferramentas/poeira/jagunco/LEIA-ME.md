# Receita da Jagunço V8
Ordem: `corpo.py` (forma) → `fecha.py` (UV e sombra de contato) → `pinta.py` (cor, brilho, relevo, adesivos) → `exporta.py <pasta poeira>` (arquivos do jogo).
Precisa: `pip install bpy shapely triangle scipy pillow opencv-python-headless fonttools brotli`; `gcc -O3 -shared -fPIC ras.c -o ras.so -lm`; as fontes `poeira/b*.woff2` e `bo.woff2` convertidas em `.ttf` e `arte/lonas.webp` em `f/lonas.png`, na pasta de trabalho. Os caminhos `/home/claude/v` apontam para essa pasta: trocar.
Medidas que o jogo exige: eixos em z ±1,42, rodas em x ±0,90, porta em `J_.vao` (`liga_r303.js`), capô em `CAPO.r303` e faróis em `FAR.r303` (`jogo.js`).
Rodas: `roda.py` (forma, UV e sombra, gera `roda.pkl`) → `rodapinta.py <pasta poeira>` (pintura e arquivos).
