# Abertura e final: túnel, queda, chute no número velho, o novo encaixa, ele senta, a câmera abre. 15,6 s.
# Uso: python3 abertura.py 84,151,196 = só esses quadros, em teste/ · python3 abertura.py cheio = grava em fr/ (parou? rode de novo, ele continua)
import sys, os
from cenario import *
a = sys.argv[1]; pasta = 'fr' if a == 'cheio' else 'teste'; os.makedirs(pasta, exist_ok=True)
lista = list(range(0, 263)) + list(range(300, 468, 2)) + [467] if a == 'cheio' else [int(x) for x in a.split(',')]
setup(608, 1080, 4) if a == 'cheio' else setup(432, 768, 6)
bake(range(469) if a == 'cheio' else sorted({q + d for q in lista for d in (-1, 0, 1)})); falta = [f for f in lista if not os.path.exists(f'{pasta}/{f:04d}.png')]; t0 = time.time()
for i, f in enumerate(falta):
    for o in bpy.data.objects:
        if o.type == 'LIGHT' and o.data.type == 'AREA': o.visible_glossy = f > 62   # no túnel, a luz de estúdio não aparece refletida
    s.frame_set(f); perframe(f / FPS); tmp = os.path.abspath(f'{pasta}/_t.png'); s.render.filepath = tmp; bpy.ops.render.render(write_still=True); os.replace(tmp, f'{pasta}/{f:04d}.png'); m = (time.time() - t0) / (i + 1); print(f'GRAVOU {f} · {round((i + 1) / len(falta) * 100)}% · {m:.1f} s por quadro · faltam {m * (len(falta) - i - 1) / 60:.0f} min', flush=True)
