# O botão "Atualizar agora" aparece logo depois de sair versão nova. Servidor na raiz, porta 8765. Uso: python3 testes/atualiza-barbearia.py
import re, sys
from playwright.sync_api import sync_playwright
mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else x)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); c = b.new_context(viewport={'width': 1366, 'height': 768}, service_workers='block'); g = c.new_page(); g.clock.install()
    nova = [False]; n = [0]
    def pag(r):
        n[0] += 1; t = open('barbearia/index.html').read(); r.fulfill(body=re.sub(r'(app\.js\?v=)\d+', r'\g<1>9999', t) if nova[0] else t, content_type='text/html')
    g.route('**/index.html?nc=*', pag); g.goto('http://localhost:8765/barbearia/index.html?demo'); g.clock.run_for(5000)
    if g.locator('#login').is_visible(): g.locator('#login button').first.click()
    g.clock.run_for(20000); g.wait_for_timeout(300); ok('sem versão nova: sem botão', g.locator('#upd').count() == 0); a = n[0]
    g.clock.run_for(60000); g.wait_for_timeout(300); ok('confere umas 3 vezes por minuto', 2 <= n[0] - a <= 4, n[0] - a)
    g.mouse.click(700, 5); nova[0] = True; g.clock.run_for(21000); g.wait_for_timeout(500); ok('botão aparece em até 20 segundos', g.locator('#updBt').count() == 1); b.close()
print('ERROS:', mal); sys.exit(1 if mal else 0)
