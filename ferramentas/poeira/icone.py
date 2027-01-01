"""Ícones do Sertão Bruto Rally a partir de uma foto quadrada do modo foto (1400x1400, caminhonete de frente).
Na raiz do repositório: python3 ferramentas/poeira/icone.py foto.png
Trocou? Aumente o ?v= dos ícones em poeira/manifest.json, index.html e instalar.html, senão o celular guarda o antigo."""
import sys
from PIL import Image, ImageEnhance, ImageFilter
i = Image.open(sys.argv[1]).convert('RGB'); k = i.width / 540
for f, v in ((ImageEnhance.Brightness, 1.0), (ImageEnhance.Contrast, 1.1), (ImageEnhance.Color, 1.28)): i = f(i).enhance(v)
corta = lambda x, y, t, n: i.crop([int(v * k) for v in (x, y, x + t, y + t)]).resize((n, n), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
for n in (180, 192, 512): corta(52, 50, 436, n).quantize(256, dither=Image.Dither.FLOYDSTEINBERG).save(f'kit/marca/apps/poeira-{n}.png', optimize=True)
corta(3, 3, 534, 512).quantize(256, dither=Image.Dither.FLOYDSTEINBERG).save('kit/marca/apps/poeira-m-512.png', optimize=True)
