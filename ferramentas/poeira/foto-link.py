"""Monta a foto do link do Sertão Bruto Rally (1200x630) a partir de uma cena do modo foto.
Uso, na raiz do repositório: python3 ferramentas/poeira/foto-link.py cena.jpg
Trocou a foto? Aumente o ?v= em poeira/index.html, instalar.html, privacidade.html e ferramentas/gerar-poeira.py,
senão o WhatsApp continua mostrando a antiga."""
import asyncio, base64, io, sys
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright
b = lambda p: base64.b64encode(Path(p).read_bytes()).decode()
H = f'''<style>@font-face{{font-family:B;font-weight:800;src:url(data:font/woff2;base64,{b('poeira/bc800.woff2')})}}@font-face{{font-family:B;font-weight:700;src:url(data:font/woff2;base64,{b('poeira/bc700.woff2')})}}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;overflow:hidden;position:relative;font-family:B;color:#fff;background:url(data:image/jpeg;base64,{b(sys.argv[1])}) center/cover}}
body:before{{content:"";position:absolute;inset:0;background:radial-gradient(900px 480px at 8% 12%,rgba(14,17,24,.86),rgba(14,17,24,.5) 52%,transparent 100%),linear-gradient(0deg,rgba(14,12,10,.82),transparent 34%)}}
h1{{position:absolute;left:56px;top:40px;font-size:124px;line-height:.84;font-weight:800;letter-spacing:-1px}}h1 i{{display:inline-block;background:#d92b1c;padding:8px 22px 10px;margin-left:12px;font-size:92px;line-height:.84;transform:skewX(-10deg) translateY(-6px);font-style:normal}}h1 i b{{display:block;transform:skewX(-2deg);font-style:italic}}
div{{position:absolute;left:56px;bottom:40px;display:flex;gap:18px;align-items:center;font-size:33px;line-height:1.08;font-weight:700}}img{{width:78px;border-radius:19px}}</style>
<h1>SERTÃO<br>BRUTO<i><b>RALLY</b></i></h1><div><img src="data:image/png;base64,{b('kit/marca/hr-icone-192.png')}"><span>Jogo de rali no sertão<br>HR Smart</span></div>'''
async def main():
    async with async_playwright() as p:
        n = await p.chromium.launch(); g = await n.new_page(viewport={'width': 1200, 'height': 630})
        await g.set_content(H); await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(400)
        i = Image.open(io.BytesIO(await g.screenshot())).convert('RGB'); await n.close()
    for q in range(90, 60, -3):
        i.save('kit/previas/poeira.jpg', quality=q, optimize=True, progressive=False)
        if Path('kit/previas/poeira.jpg').stat().st_size < 290_000: break
    print(q, Path('kit/previas/poeira.jpg').stat().st_size)
asyncio.run(main())
