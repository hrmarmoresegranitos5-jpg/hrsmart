# Tela "Demonstração" do Sexta-feira: foto da logo, recorte, cores, nome e ramo; abre o sistema com a marca e o link sai sem a logo.
# Uso: python3 -m http.server 8765 e python3 testes/cara-tela.py [pasta dos prints]
import sys, os, re
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ct'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
im = Image.new('RGB', (1200, 800), '#cfc8bb'); d = ImageDraw.Draw(im); d.rectangle((350, 150, 850, 650), fill='#0f4c5c'); d.ellipse((450, 250, 750, 550), fill='#e36414'); d.rectangle((575, 310, 625, 490), fill='#fff'); d.rectangle((510, 375, 690, 425), fill='#fff'); im.save(D + '/placa.jpg')
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('celular', 390, 844, 'dark'), ('claro', 360, 700, 'light'), ('notebook', 1366, 768, 'dark')):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', device_scale_factor=2 if w < 900 else 1, permissions=['clipboard-read', 'clipboard-write']); c.route(re.compile('^https://'), lambda r: r.abort()); c.add_init_script("delete Navigator.prototype.share;try{localStorage.setItem('mc_vivo','0')}catch{}"); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto('http://localhost:8765/sexta/index.html?demo'); g.wait_for_selector('#txt', timeout=15000); g.wait_for_timeout(800)
        g.fill('#txt', 'Mostra o sistema da padaria com a logo dele'); g.press('#txt', 'Enter'); g.wait_for_selector('.cr', timeout=5000); ok(f'{nome}: a frase abre a tela com o ramo', g.get_attribute('[data-k=padaria]', 'aria-checked') == 'true')
        g.locator('[data-act=crAbre]').click(); g.wait_for_timeout(300); ok(f'{nome}: sem logo não abre', not g.locator('.cr-palco').count())
        g.locator('[data-cara-f]').last.set_input_files(D + '/placa.jpg'); g.wait_for_selector('#crCv'); g.locator('[data-cara-z]').evaluate("e=>{e.value=1.6;e.dispatchEvent(new Event('input',{bubbles:true}))}"); g.wait_for_timeout(300); g.screenshot(path=f'{D}/{nome}-1-recorte.png')
        x = g.evaluate("[...document.querySelector('#crCv').getContext('2d').getImageData(3,3,1,1).data]"); ok(f'{nome}: aproximar centraliza na logo', abs(x[0] - 15) < 12 and abs(x[1] - 76) < 14, x)
        g.locator('[data-act=crUsa]').click(); g.wait_for_selector('.cr-tem img'); g.wait_for_timeout(500); g.fill('#crN', 'Casa "Aurora" <b>'); ok(f'{nome}: tira as cores da logo', g.locator('.cr-pal button').count() >= 3); g.screenshot(path=f'{D}/{nome}-2-tela.png'); ok(f'{nome}: nada sobra para os lados', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        g.locator('[data-act=crAbre]').click(); g.wait_for_timeout(1300); g.screenshot(path=f'{D}/{nome}-3-abertura.png'); f = g.frame_locator('.cr-palco iframe'); g.wait_for_selector('.cr-palco.foi', timeout=12000); f.locator('text=Entrar e testar').first.click(timeout=9000); g.wait_for_timeout(4000); g.screenshot(path=f'{D}/{nome}-4-sistema.png')
        ok(f'{nome}: o sistema abriu com o nome limpo e a logo', f.locator('html').evaluate("()=>window.HRCara?.nome") == 'Casa Aurora b' and g.locator('.cr-palco header b').inner_text() == 'Casa Aurora b', f.locator('body').inner_text()[:200])
        g.locator('[data-act=crFecha]').click(); ok(f'{nome}: fecha e volta', not g.locator('.cr-palco').count() and g.locator('.cr').count() == 1); g.locator('[data-act=crLink]').click(); g.wait_for_timeout(400); l = g.evaluate('navigator.clipboard.readText()'); ok(f'{nome}: link com nome e cor, sem a logo', 'hrsmart.app.br/mercadinho/index.html?demo&tipo=padaria&loja=Casa%20Aurora%20b&cor=' in l and 'cara' not in l, l)
        ok(f'{nome}: sem erro', not er, er); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
