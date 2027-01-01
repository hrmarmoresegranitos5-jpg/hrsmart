# A escuta pelo nome não morre calada: desligada mostra o botão, microfone ocupado tenta de novo, tomado por outro app volta. Uso: servidor na 8765 e python3 testes/ouvido-volta.py [pasta]
import sys, os
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ov'; os.makedirs(D, exist_ok=True); ruim = 0; UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'])
    def abre(ini, w=390, tema='dark'):
        c = b.new_context(viewport={'width': w, 'height': 844}, device_scale_factor=2, user_agent=UA, has_touch=True, locale='pt-BR', color_scheme=tema, service_workers='block', permissions=['microphone']); c.route('**/generativelanguage.googleapis.com/**', lambda r: r.fulfill(status=429, json={})); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)))
        g.add_init_script("localStorage.sx_ia_chave='x';localStorage.sx_ouvido_ok='1';const m=navigator.mediaDevices,o=m.getUserMedia.bind(m);window.N=0;m.getUserMedia=async a=>{N++;if(window.FALHA-->0)throw new DOMException('x','NotReadableError');return window.MIC=await o(a)};" + ini); g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('#orbTx'); return g
    tx = lambda g: g.inner_text('#orbTx')
    for w, tema in ((390, 'dark'), (360, 'light')):
        g = abre("if(!sessionStorage.j){sessionStorage.j=1;localStorage.sx_nome='0'}", w, tema); g.wait_for_timeout(1500); ok(f'{w}: desligada diz que não ouve e mostra o botão', tx(g) == 'Não estou ouvindo' and g.locator('#ligaNome').is_visible(), tx(g)); g.screenshot(path=f'{D}/{w}-1.png')
        g.fill('#txt', 'Quem está devendo?'); g.press('#txt', 'Enter'); g.wait_for_timeout(3500); g.screenshot(path=f'{D}/{w}-2.png'); ok(f'{w}: na conversa o botão continua', g.locator('#ligaNome').is_visible(), tx(g)); ok(f'{w}: nada sobra para os lados e o menu fica livre', g.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#ligaNome').getBoundingClientRect().right<=document.querySelector('.nv-m').getBoundingClientRect().left"))
        g.click('#ligaNome'); g.wait_for_timeout(9000); ok(f'{w}: um toque liga de vez', 'Diga “Sexta-feira”' in tx(g) and g.evaluate("localStorage.sx_nome") == '1' and not g.locator('#ligaNome').is_visible(), tx(g)); g.screenshot(path=f'{D}/{w}-3.png'); ok(f'{w}: sem erro', not g.er, g.er); g.context.close()
    g = abre('window.FALHA=2;'); g.wait_for_timeout(900); ok('microfone ocupado: avisa e não desliga', 'ocupado' in tx(g), tx(g)); g.wait_for_timeout(11000); ok('e volta sozinho', 'Diga “Sexta-feira”' in tx(g), tx(g))
    n = g.evaluate('N'); g.evaluate("MIC.getTracks().forEach(t=>t.onended&&t.onended())"); g.wait_for_timeout(300); ok('outro aplicativo tomou: avisa', 'ocupado' in tx(g), tx(g)); g.wait_for_timeout(4000); ok('e volta a ouvir', g.evaluate('N') > n and 'Diga “Sexta-feira”' in tx(g), tx(g)); ok('sem erro', not g.er, g.er); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
