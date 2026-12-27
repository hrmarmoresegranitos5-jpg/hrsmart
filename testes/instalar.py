# Confere se cada sistema instala como aplicativo: manifest, ícones e fotos no tamanho certo, tudo que o sw guarda existe, sem erro na tela.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/instalar.py
import json, os, re, sys
from urllib.parse import urljoin, urlsplit
from PIL import Image
from playwright.sync_api import sync_playwright
U = 'http://localhost:8765/'; ruim = 0
def diz(*a):
    global ruim; ruim += 1; print('  ERRO', *a)
P = ['barbearia/index.html', 'mercadinho/index.html', 'mercadinho/index.html?app=padaria', 'mercadinho/dono/index.html', 'mercadinho/dono/index.html?app=padaria', 'celulares/index.html', 'pedidocerto/index.html', 'unhas/index.html', 'atelie/index.html', 'marmoraria/index.html', 'painel/index.html', 'sexta/index.html']
AND = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
P = [x for x in P if os.path.exists(x.split('?')[0])]
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for x in P:
        c = b.new_context(viewport={'width': 390, 'height': 780}, user_agent=AND, is_mobile=True, has_touch=True, locale='pt-BR'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:140])); g.goto(U + x); g.wait_for_timeout(3500)
        cdp = c.new_cdp_session(g); m = cdp.send('Page.getAppManifest'); ie = [i['errorId'] for i in cdp.send('Page.getInstallabilityErrors')['installabilityErrors']]; d = json.loads(m['data'] or '{}'); print(x, '|', d.get('name'), '|', len(d.get('screenshots', [])), 'fotos', '|', 'sw' if g.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!r)") else 'sem sw')
        if m['errors']: diz(m['errors'])
        if ie and ie != ['in-incognito']: diz('não instala:', ie)
        if er: diz(er[:3])
        if not d.get('description'): diz('sem descrição')
        for i in d.get('icons', []) + d.get('screenshots', []):
            f = urlsplit(urljoin(m['url'], i['src'])).path[1:]
            if not os.path.exists(f): diz('falta', f); continue
            s = '%dx%d' % Image.open(f).size
            if s != i['sizes']: diz(f, s, '≠', i['sizes'])
        sw = os.path.join(os.path.dirname(x.split('?')[0]), 'sw.js'); t = open(sw).read()
        for a in re.findall(r"'(\.{1,2}/[^']*)'", t) + re.findall(r'"(\.{1,2}/[^"]*)"', t):
            f = os.path.normpath(os.path.join(os.path.dirname(sw), a.split('?')[0]))
            if not os.path.exists(f): diz('sw pede e não existe:', a)
        c.close()
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
