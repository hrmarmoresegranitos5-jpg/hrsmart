# Tela do pedido trabalhando: diz que está lendo, quanto demora e há quanto tempo veio a última novidade. Uso: servidor na 8765 e python3 testes/sala-espera.py [pasta]
import sys, os
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/se'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, w, h, t in (('celular', 390, 844, 'dark'), ('estreito', 360, 700, 'light'), ('notebook', 1366, 768, 'dark')):
        g = b.new_context(viewport={'width': w, 'height': h}, color_scheme=t, service_workers='block').new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('#txt'); g.wait_for_timeout(500)
        g.fill('#txt', 'Coloca um botão de entrega no sistema da padaria'); g.press('#txt', 'Enter'); g.wait_for_timeout(1200); g.locator('[data-act=sim]').click(); g.wait_for_selector('.sl-nota'); g.wait_for_timeout(300)
        x = g.locator('.sl-nota').inner_text(); ok(f'{n}: avisa que pode fechar', 'eu aviso' in x, x); ok(f'{n}: diz que está lendo', 'Lendo o sistema' in x, x); g.screenshot(path=f'{D}/{n}.png')
        ok(f'{n}: cabe', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); ok(f'{n}: sem erro', not er, er)
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
