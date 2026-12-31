# Demonstração com a cara do cliente: logo e cores guardadas no aparelho aparecem em cada sistema, e nunca fora do ?cara=1.
# Uso: python3 -m http.server 8765 e python3 testes/cara-do-cliente.py [pasta dos prints]
import sys, os, re, io, json, base64, time, urllib.parse
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cara'; os.makedirs(D, exist_ok=True); ruim = 0; B = 'http://localhost:8765/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
im = Image.new('RGB', (320, 320), '#0f4c5c'); d = ImageDraw.Draw(im); d.ellipse((60, 60, 260, 260), fill='#e36414'); d.rectangle((140, 100, 180, 220), fill='#ffffff'); d.rectangle((100, 140, 220, 180), fill='#ffffff'); b = io.BytesIO(); im.save(b, 'PNG'); LOGO = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
N = 'Casa Aurora'; C = {'nome': N, 'logo': LOGO, 'cor': '#e36414', 'amb': '#0f4c5c', 'em': int(time.time() * 1000)}; L = '&loja=' + urllib.parse.quote(N) + '&cor=e36414'
S = {'padaria': 'mercadinho/index.html?demo&tipo=padaria', 'mercadinho': 'mercadinho/index.html?demo', 'barbearia': 'barbearia/index.html?demo', 'unhas': 'unhas/index.html?demo', 'olhar': 'unhas/index.html?demo&ramo=olhar', 'celulares': 'celulares/index.html?demo', 'marmoraria': 'marmoraria/index.html?demo', 'atelie': 'atelie/index.html?demo', 'fotos': 'fotos/index.html?demo'}
with sync_playwright() as p:
    br = p.chromium.launch()
    for k, u in S.items():
        for cara in (1, 0):
            c = br.new_context(viewport={'width': 390, 'height': 844}, color_scheme='light', locale='pt-BR', service_workers='block', device_scale_factor=2); c.route(re.compile('^https://'), lambda r: r.abort()); c.add_init_script(f"localStorage.setItem('hr_cara',{json.dumps(json.dumps(C))});localStorage.setItem('mc_vivo','0')"); g = c.new_page(); g.set_default_timeout(9000); er = []; g.on('pageerror', lambda e: er.append(str(e)))
            g.goto(B + u + L + ('&cara=1' if cara else '')); g.wait_for_timeout(700); LG = 'l=>[...document.querySelectorAll("img")].some(i=>i.src===l&&i.naturalWidth>0&&i.checkVisibility())'; tem = g.evaluate(LG, LOGO); cheio = g.evaluate('l=>document.documentElement.outerHTML.includes(l)', LOGO); nm = N in g.inner_text('body'); g.wait_for_timeout(3800)
            for t in ('Entrar e testar', 'Entrar no teste', 'Entrar para testar'):
                if g.locator(f'text={t}').count() and g.locator(f'text={t}').first.is_visible(): g.locator(f'text={t}').first.click(); g.wait_for_timeout(3500); break
            tx = g.inner_text('body')
            if cara: g.screenshot(path=f'{D}/{k}.png'); tem = tem or g.evaluate(LG, LOGO); g.set_viewport_size({'width': 1366, 'height': 768}); g.wait_for_timeout(900); g.screenshot(path=f'{D}/{k}-n.png'); ok(f'{k}: logo na abertura ou no celular', tem or k == 'celulares', tx[:200]); ok(f'{k}: logo no notebook', g.evaluate(LG, LOGO)); ok(f'{k}: nome do cliente', nm or N in tx or N in g.inner_text('body'), tx[:200]); ok(f'{k}: sem erro', not er, er)
            else: ok(f'{k}: sem o ?cara=1 a logo não entra', not g.evaluate('l=>document.documentElement.outerHTML.includes(l)', LOGO))
            c.close()
    br.close()
print('problemas:', ruim); sys.exit(bool(ruim))
