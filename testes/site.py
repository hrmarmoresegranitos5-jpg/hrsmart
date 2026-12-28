# Site da HR Smart: todo sistema aparece, as fotos carregam, os links abrem e nada passa da tela. Uso: python3 -m http.server 8765 e python3 testes/site.py [pasta]
import sys
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; U = 'http://localhost:8765/'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    b = p.chromium.launch()
    for W, H in ((360, 740), (390, 844), (1366, 768)):
        c = b.new_context(viewport={'width': W, 'height': H}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
        g.goto(U + 'site/index.html', wait_until='domcontentloaded'); g.wait_for_timeout(1500); ok(f'{W} 8 cartões', g.locator('.lj-c').count() == 8)
        for i in range(8): g.locator('.lj-c').nth(i).scroll_into_view_if_needed(); g.wait_for_timeout(250)
        ok(f'{W} fotos abrem', g.evaluate("[...document.images].every(i=>i.complete&&i.naturalWidth>0)"), g.evaluate("[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src)")); ok(f'{W} largura', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); ok(f'{W} sem erro', not er, er)
        if W == 390: ok('provedor leva ao contato, sem marca de cliente', 'ig.me' in g.locator('#s-provedor').get_attribute('href'))
        g.wait_for_timeout(900); g.locator('#sistemas').screenshot(path=f'{P}/site-sistemas-{W}.png')
        if W == 390:
            for u in g.evaluate("[...document.querySelectorAll('.lj-c')].map(a=>a.href).filter(u=>u.startsWith(location.origin))"):
                t = c.new_page(); r = t.goto(u, wait_until='domcontentloaded', timeout=60000); t.wait_for_timeout(3500); ok('abre ' + u.split('8765')[1], r.ok and len(t.inner_text('body').strip()) > 30, r.status); t.close()
        c.close()
    b.close()
print('problemas:', ruim); sys.exit(1 if ruim else 0)
