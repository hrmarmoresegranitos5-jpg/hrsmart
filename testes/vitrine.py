# Produtos do link por categoria. Servidor na raiz do repositório, porta 8765. Uso: python3 testes/vitrine.py [pasta dos prints]
import sys, re, urllib.parse
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:500])
V = [dict(id=str(i), nome=n, marca=m, desc='', preco=p, categoria=c, tem=t) for i, (n, m, p, c, t) in enumerate([('Água', '', 3, 'Bebidas', True), ('Cerveja 350 ml', 'Spaten', 8, 'Bebidas', True), ('Energético 250 ml', '', 12, 'Bebidas', False), ('Bolinho', '', 2, 'Lanches', True), ('Asad 100 ml', 'Lattafa', 220, 'Perfumes', True), ('Pomada', '', 30, 'Barba e cabelo', True), ('Chaveiro', '', 5, None, True)])]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w, h, nome in ((390, 844, 'celular'), (1366, 768, 'notebook')):
        for so in (False, True):
            g = b.new_page(viewport={'width': w, 'height': h}, color_scheme='dark', service_workers='block', reduced_motion='reduce'); er = []; g.on('pageerror', lambda e: er.append(str(e)))
            u = 'http://localhost:8765/barbearia/agendar.html?demo&estilo=antigo'; g.goto(u); g.wait_for_selector('[data-s]')
            v = re.search(r"db\.js\?v=\d+", open('barbearia/js/agendar.js').read()).group(0)
            g.evaluate("async([v,l])=>{const {DB}=await import('./js/'+v);await DB.saveBar({vitrine:l})}", [v, [x for x in V if x['categoria'] == 'Bebidas'] if so else V]); g.goto(u); g.wait_for_selector('.vit')
            t = [x.strip() for x in g.locator('.vit h2').all_inner_texts()]; z = [urllib.parse.unquote(a.get_attribute('href')) for a in g.locator('.vit a').all()]
            if so: ok(nome + ': só bebidas, sem bloco de perfume', len(t) == 1 and 'Bebidas' in t[0] and not any('perfume' in x for x in z), t); g.locator('.vit').scroll_into_view_if_needed(); g.screenshot(path=f'{P}/vitrine-{nome}.png')
            else: ok(nome + ': blocos e mensagens', len(t) == 4 and sum('perfume' in x for x in z) == 1 and 'separado' in z[1] and len(z) == 6, (t, z))
            ok(nome + ': largura e sem erro', g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0 and not er, er); g.close()
    b.close()
print('ERROS:', mal); sys.exit(1 if mal else 0)
