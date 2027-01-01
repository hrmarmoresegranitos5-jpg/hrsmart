# Núcleo da Sexta-feira: cada estado desenha, conversa não quebra, nada sobra para os lados, tema claro e movimento reduzido.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-nucleo.py [pasta dos prints]
import sys, os
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sx'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
SOMA = "()=>{const c=document.querySelector('.nucleo-tela'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=3;i<d.length;i+=4)s+=d[i];return s}"
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema, mov in (('celular', 390, 844, 'dark', None), ('estreito', 360, 700, 'dark', None), ('claro', 390, 844, 'light', None), ('notebook', 1366, 768, 'dark', None), ('sem-movimento', 390, 844, 'dark', 'reduce')):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, reduced_motion=mov or 'no-preference', locale='pt-BR', service_workers='block', device_scale_factor=2 if w < 900 else 1); g = c.new_page(); er = []
        c.route('**/fonts.g*/**', lambda r: r.abort())
        g.on('pageerror', lambda e: er.append(str(e))); g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('.nucleo-tela'); g.wait_for_timeout(700); g.screenshot(path=f'{D}/{nome}-0.png')
        for e in ('dorme', 'ouve', 'pensa', 'erro'):
            g.evaluate("v=>document.querySelector(`[data-act=prova][data-v=${v}]`).click()", e); g.wait_for_timeout(1500 if e != 'erro' else 450); ok(f'{nome}: {e} desenha', g.evaluate(SOMA) > 1e5)
            if nome in ('celular', 'notebook', 'claro', 'sem-movimento'): g.evaluate('scrollTo(0,0)'); g.screenshot(path=f'{D}/{nome}-{e}.png')
        ok(f'{nome}: nada sobra para os lados', g.evaluate('document.documentElement.scrollWidth<=innerWidth'), g.evaluate('document.documentElement.scrollWidth'))
        g.evaluate("[...document.querySelectorAll('[data-act=sug]')].find(x=>/devendo/.test(x.dataset.t||x.textContent)).click()"); g.wait_for_timeout(1200); ok(f'{nome}: responde quem deve', g.locator('.msg.sx').count() > 0); g.screenshot(path=f'{D}/{nome}-conversa.png')
        for v in ('resumo', 'ajustes', 'sexta'): g.evaluate("v=>document.querySelector(`[data-act=ir][data-v=${v}]`).click()", v); g.wait_for_timeout(250)
        ok(f'{nome}: um núcleo só depois de trocar de tela', g.locator('.nucleo-tela').count() == 1); ok(f'{nome}: sem erro', not er, er); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
