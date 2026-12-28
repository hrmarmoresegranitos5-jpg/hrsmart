# Sexta-feira dentro do painel: abre, responde, troca a tela do painel, continua viva fechada e usa o login do painel.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-painel.py [pasta dos prints]
import sys, os
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sp'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('celular', 390, 844, 'dark'), ('estreito', 360, 700, 'dark'), ('claro', 390, 844, 'light'), ('notebook', 1366, 768, 'dark')):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', device_scale_factor=2 if w < 900 else 1); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); er = []
        g.on('pageerror', lambda e: er.append(str(e))); g.goto('http://localhost:8765/painel/index.html?demo'); g.wait_for_selector('#sxBola', timeout=15000); g.wait_for_timeout(4500); g.screenshot(path=f'{D}/{nome}-inicio.png')
        ok(f'{nome}: só carrega quando abre', g.locator('#sxCaixa iframe').count() == 0)
        g.locator('#sxBola').click(); f = g.frame_locator('#sxCaixa iframe'); f.locator('.nucleo-tela').wait_for(timeout=15000); g.wait_for_timeout(1500); g.screenshot(path=f'{D}/{nome}-aberta.png')
        ok(f'{nome}: usa o login do painel', [x for x in g.frames if '/sexta/' in x.url][0].evaluate('window.FB_APP') == 'painel')
        ok(f'{nome}: nada sobra para os lados', g.evaluate('document.documentElement.scrollWidth<=innerWidth') and [x for x in g.frames if '/sexta/' in x.url][0].evaluate('document.documentElement.scrollWidth<=innerWidth'))
        def diz(t): f.locator('#txt').fill(t); f.locator('#txt').press('Enter'); g.wait_for_timeout(1900)
        diz('Quem está devendo?'); ok(f'{nome}: responde', f.locator('.msg.sx').count() > 0); g.screenshot(path=f'{D}/{nome}-conversa.png'); n = f.locator('.msg').count()
        diz('Abre os clientes'); ok(f'{nome}: trocou a tela do painel', g.locator('#view h1').first.inner_text().startswith('Clientes'), g.locator('#view h1').first.inner_text()); g.wait_for_timeout(400); g.screenshot(path=f'{D}/{nome}-clientes.png')
        if w < 900: ok(f'{nome}: fechou para mostrar a tela', not g.evaluate("document.querySelector('#sxCaixa').classList.contains('on')")); g.locator('#sxBola').click(); g.wait_for_timeout(400)
        ok(f'{nome}: a conversa continua', f.locator('.msg').count() > n)
        diz('Abre as cobranças'); ok(f'{nome}: cobranças', g.locator('#view h1').first.inner_text().startswith('Cobran'), g.locator('#view h1').first.inner_text())
        ok(f'{nome}: última resposta não fica atrás da barra', f.locator('.msg').last.evaluate("e=>e.getBoundingClientRect().bottom<=document.querySelector('.barra').getBoundingClientRect().top+2"))
        if w > 1200 and g.locator('#hrav > *').count(): ok(f'{nome}: aviso não cobre a conversa', g.evaluate("document.querySelector('#hrav > *').getBoundingClientRect().right<=document.querySelector('#sxCaixa').getBoundingClientRect().left"))
        if w > 1200: ok(f'{nome}: janela não cobre a tela', g.evaluate("[...document.querySelectorAll('#view > *')].every(e=>e.getBoundingClientRect().right<=document.querySelector('#sxCaixa').getBoundingClientRect().left)")); g.screenshot(path=f'{D}/{nome}-cobrancas.png')
        g.keyboard.press('Escape'); g.wait_for_timeout(400); ok(f'{nome}: Esc fecha', not g.evaluate("document.querySelector('#sxCaixa').classList.contains('on')"))
        ok(f'{nome}: sem erro', not er, er); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
