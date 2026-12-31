# Proposta na hora: traz a marca da Demonstração e as notas da visita, monta o PDF, soma certo, não vaza de uma loja para outra e cabe na página.
# Uso: python3 -m http.server 8765 e python3 testes/proposta.py [pasta]   (precisa do pdftoppm)
import sys, os, re, subprocess
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/pp'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
im = Image.new('RGB', (600, 600), '#0f4c5c'); d = ImageDraw.Draw(im); d.ellipse((130, 130, 470, 470), fill='#e36414'); d.rectangle((275, 190, 325, 410), fill='#fff'); d.rectangle((190, 275, 410, 325), fill='#fff'); im.save(D + '/logo.jpg')
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('celular', 390, 844, 'dark'), ('claro', 360, 700, 'light'), ('notebook', 1366, 768, 'dark')):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', device_scale_factor=2 if w < 900 else 1, permissions=['clipboard-read', 'clipboard-write'], accept_downloads=True); c.route(re.compile('^https://'), lambda r: r.abort()); c.add_init_script("delete Navigator.prototype.share;delete Navigator.prototype.canShare"); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto('http://localhost:8765/sexta/index.html?demo'); g.wait_for_selector('#txt', timeout=15000); g.wait_for_timeout(700); ir = lambda v: (g.evaluate("v=>document.querySelector((innerWidth<900?'#nav':'#lado')+` [data-v=${v}]`).click()", v), g.wait_for_timeout(400))
        ir('visita'); g.fill('#vsO', 'Casa Aurora'); g.click('[data-act=vsOutra]'); g.wait_for_timeout(300)
        for t in ('Quer anotar as encomendas de bolo com a data e o sinal já pago', 'Mostrar no celular quanto vendeu no dia, porque ela não fica na loja à tarde'): g.fill('#vsT', t); g.click('[data-act=vsGuarda]'); g.wait_for_timeout(500)
        ir('cara'); g.locator('[data-cara-f]').last.set_input_files(D + '/logo.jpg'); g.click('[data-act=crUsa]'); g.wait_for_selector('.cr-tem img'); g.fill('#crN', 'Casa Aurora'); g.click('[data-k=padaria]'); g.click('.cr [data-act=ppAbre]'); g.wait_for_selector('.pp-ver canvas', timeout=15000)
        ok(f'{nome}: trouxe nome, logo, sistema, preço e pedidos', g.input_value('#ppN') == 'Casa Aurora' and g.locator('.pp-loja img').count() == 1 and g.input_value('#ppMes') == '99,90' and g.input_value('#ppImp') == '299' and g.locator('.pp-ped textarea').count() == 2, [g.input_value('#ppMes'), g.locator('.pp-ped textarea').count()])
        g.wait_for_timeout(700); g.screenshot(path=f'{D}/{nome}-1.png', full_page=w < 900); ok(f'{nome}: nada sobra para os lados', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        g.locator('[data-pp-sw=zap]').evaluate('e=>e.click()'); g.wait_for_timeout(300); g.select_option('#ppParc', '3'); g.fill('#ppObs', 'A impressora de comanda fica por conta da loja.'); g.wait_for_function("!document.querySelector('[data-act=ppBaixa]').disabled", timeout=15000); g.wait_for_timeout(900); g.wait_for_function("!document.querySelector('[data-act=ppBaixa]').disabled", timeout=15000)
        with g.expect_download() as dl: g.click('[data-act=ppBaixa]')
        f = f'{D}/{nome}.pdf'; dl.value.save_as(f); ok(f'{nome}: nome do arquivo', dl.value.suggested_filename == 'proposta-casa-aurora.pdf', dl.value.suggested_filename); r = subprocess.run(['pdfinfo', f], capture_output=True, text=True); ok(f'{nome}: PDF abre, A4, com título', 'Pages:           2' in r.stdout and 'A4' in r.stdout and 'Casa Aurora' in r.stdout and not r.stderr, r.stdout + r.stderr); ok(f'{nome}: até 2 MB', os.path.getsize(f) < 2e6, os.path.getsize(f))
        g.click('[data-act=ppManda]'); g.wait_for_timeout(500); ok(f'{nome}: texto que acompanha', 'proposta para Casa Aurora' in g.evaluate('navigator.clipboard.readText()'))
        if nome == 'celular':   # outra loja não herda nada; muitos pedidos compridos não atropelam a página; sem logo também sai
            ir('sexta'); g.fill('#txt', 'Faz a proposta da barbearia para o Salão Modelo'); g.press('#txt', 'Enter'); g.wait_for_selector('.pp-ver canvas', timeout=15000); ok('outra loja começa limpa', g.input_value('#ppN') == 'Salão Modelo' and not g.locator('.pp-loja img').count() and not g.locator('.pp-ped textarea').count() and g.input_value('#ppMes') == '99,90', g.input_value('#ppN'))
            for i in range(11): g.fill('#ppMais', f'Pedido {i+1}: quer que o sistema mostre a agenda de cada barbeiro com foto, avise o cliente um dia antes e separe a comissão'); g.press('#ppMais', 'Enter')
            g.wait_for_timeout(700); g.wait_for_function("!document.querySelector('[data-act=ppBaixa]').disabled", timeout=15000)
            with g.expect_download() as dl: g.click('[data-act=ppBaixa]')
            dl.value.save_as(D + '/longa.pdf'); g.fill('#ppMes', ''); g.wait_for_timeout(600); ok('sem mensalidade não manda', g.is_disabled('[data-act=ppManda]'))
            ir('sexta'); ir('proposta'); ok('volta e o rascunho continua', g.input_value('#ppN') == 'Salão Modelo' and g.locator('.pp-ped textarea').count() == 11)
        ok(f'{nome}: sem erro', not er, er); c.close()
    b.close()
for n in ('celular', 'longa'): subprocess.run(['pdftoppm', '-r', '80', '-png', f'{D}/{n}.pdf', f'{D}/{n}-p'])
print('problemas:', ruim); sys.exit(bool(ruim))
