# Pedido para cliente cujo sistema é feito em outra conversa: deixa o texto pronto para copiar, sem mandar nada. Uso: servidor na 8765 e python3 testes/a-parte.py [pasta]
import sys, re
from playwright.sync_api import sync_playwright
ruim = 0; D = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    c = p.chromium.launch().new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', service_workers='block', locale='pt-BR', device_scale_factor=2, permissions=['clipboard-read', 'clipboard-write']); fora = []; c.route(re.compile('^https://'), lambda r: (fora.append(r.request.url), r.abort())); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
    g.route('**/js/sexta.js*', lambda r: (lambda x: r.fulfill(response=x, body=x.text() + '\nwindow.__t = { S, FERR, responder };'))(r.fetch())); g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('#txt'); g.wait_for_timeout(900)
    g.evaluate("()=>{const{S,FERR,responder}=__t;S.clientes.push({id:'zz',empresa:'Loja Exemplo',nome:'Carlos Teste',sistema:'Loja e painel'});S.dito='Pode aprovar a atendente do WhatsApp do Carlos Teste';responder(FERR.pedir_mudanca.f({sistema:'barbearia',mudanca:'Aprovar a atendente do WhatsApp e ligar como a da barbearia',cliente:'Carlos Teste'}).fala)}"); g.wait_for_timeout(700)
    t = g.inner_text('.log'); ok('deixa o pedido e diz que nada mudou', 'Pedido para a conversa de Loja Exemplo' in t and 'nada foi mudado' in t and not g.locator('.obra').count(), t); ok('cabe', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); g.screenshot(path=D + '/a-parte.png')
    g.click('[data-act=diaCopia]'); g.wait_for_timeout(300); x = g.evaluate('navigator.clipboard.readText()'); ok('copia o pedido inteiro', 'Loja Exemplo' in x and 'ligar como a da barbearia' in x and 'meu sim antes de publicar' in x, x); ok('nada saiu para o servidor', not [u for u in fora if 'mudancas' in u]); ok('sem erro', not er, er)
print('problemas:', ruim); sys.exit(bool(ruim))
