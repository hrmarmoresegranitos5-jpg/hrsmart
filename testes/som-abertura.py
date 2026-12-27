# Som da abertura em todo sistema que abre com a logo da HR Smart, inclusive o painel; loja com logo própria na barbearia e página do cliente ficam em silêncio; painel que não abre mostra saída.
# Uso: python3 -m http.server 8765 e python3 testes/som-abertura.py [pasta dos prints]
import sys, os, json
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; os.makedirs(D, exist_ok=True); U = 'http://localhost:8765/'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:200])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    def abre(u, antes='', espera=2600):
        c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', locale='pt-BR', service_workers='block'); c.route('**/firebase-*.js', lambda r: r.abort() if 'gstatic' in r.request.url else r.continue_())
        c.add_init_script("window.__som=0;const A=window.AudioContext;window.AudioContext=class extends A{createConvolver(){window.__som++;return super.createConvolver()}};" + antes); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200])); g.goto(U + u); g.wait_for_timeout(espera); return g
    for n, u in (('painel', 'painel/index.html'), ('barbearia', 'barbearia/index.html'), ('ateliê', 'atelie/index.html'), ('marmoraria', 'marmoraria/index.html'), ('estúdio', 'unhas/index.html')):
        g = abre(u); ok(f'{n}: som na abertura', g.evaluate('__som') == 1, g.evaluate('__som')); g.reload(); g.wait_for_timeout(2500); ok(f'{n}: não repete ao recarregar', g.evaluate('__som') == 0); g.context.close()
        g = abre(u, "localStorage.hr_som_abre='0';"); ok(f'{n}: desligado fica quieto', g.evaluate('__som') == 0); g.context.close()
    g = abre('barbearia/index.html', "localStorage.bb_marca=JSON.stringify({nome:'Barbearia X',logo:'img/logo.png'});"); ok('barbearia com a marca dela: toca o som dela', g.evaluate('__som') == 1); g.context.close()
    g = abre('barbearia/agendar.html?demo'); ok('página do cliente: em silêncio', g.evaluate('__som') == 0); g.context.close()
    g = abre('painel/index.html?demo', espera=4000); g.evaluate("v=>[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v===v).click()", 'ajustes'); g.wait_for_timeout(600); i = g.locator('[data-hrsom]'); ok('painel: chave em Ajustes', i.count() == 1 and i.is_checked()); i.scroll_into_view_if_needed(); g.screenshot(path=f'{D}/som-painel.png'); i.click(); ok('painel: desliga', g.evaluate('localStorage.hr_som_abre') == '0'); ok('painel sem erro', not g.er, g.er); g.context.close()
    c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', service_workers='block'); c.route('**/js/painel.js*', lambda r: r.abort()); g = c.new_page(); g.goto(U + 'painel/index.html'); g.wait_for_selector('#bootPresa button', timeout=20000); ok('painel que não abre mostra a saída', True); g.screenshot(path=f'{D}/presa-painel.png'); c.close(); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
