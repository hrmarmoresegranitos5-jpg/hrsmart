# Olho realista (capa do ramo Sobrancelhas e cílios)
Olho modelado em 3D (Blender como módulo: `pip install bpy==5.2.6 numpy scipy opencv-python-headless pillow`, Python 3.13). Não é foto de ninguém.
Ordem: `tex.py` (íris e esclera) → `cena.py 900 780 32 1` (aberto inteiro) → `seq.py 0` e `seq.py 1` (29 quadros, só a região do olho) → `faixa.py` (pele de baixo) → `antes.py 900 780 32 q/antes.png` (olho ao natural) → `junta.py` (gera `unhas/olho/pele.webp` e `abre.webp`). Os caminhos no topo dos arquivos apontam para a pasta de trabalho; ajuste antes de rodar. Leva cerca de 1 hora em 2 núcleos.
Cor da íris em `tex.py`; tom de pele, cílios e sobrancelha em `cena.py`.
