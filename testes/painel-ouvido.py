# No celular, com a janela do Sexta-feira fechada: o painel deixa ela pronta para ouvir o nome e ela aparece sozinha quando chamam. Sem microfone liberado, não liga nem pergunta.
# Uso: python3 -m http.server 8765 e python3 testes/painel-ouvido.py  (precisa ter rodado testes/sexta-ouvido.py antes: usa o áudio dele)
import sys, os
from playwright.sync_api import sync_playwright
A = '/tmp/sxouv/chama.wav'; ruim = 0; UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    for libera in (1, 0):
        b = p.chromium.launch(args=['--use-fake-device-for-media-stream', f'--use-file-for-fake-audio-capture={A}'] + (['--use-fake-ui-for-media-stream'] if libera else [])); c = b.new_context(viewport={'width': 390, 'height': 844}, user_agent=UA, has_touch=True, locale='pt-BR', service_workers='block', permissions=['microphone'] if libera else []); c.route('**/generativelanguage.googleapis.com/**', lambda r: r.fulfill(status=429, json={})); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.add_init_script("localStorage.sx_ia_chave='x';localStorage.sx_ouvido_ok='1'"); g.goto('http://localhost:8765/painel/index.html?demo'); g.wait_for_selector('#sxBola', state='attached', timeout=20000); g.wait_for_timeout(1000); g.mouse.click(200, 5); g.wait_for_timeout(4000)
        if not libera: ok('sem microfone liberado: não liga', not g.locator('#sxCaixa iframe').count()); b.close(); continue
        ok('a escuta liga com a janela fechada', g.locator('#sxCaixa iframe').count() == 1 and not g.evaluate("document.querySelector('#sxCaixa').classList.contains('on')")); g.mouse.click(200, 5)
        abriu = 0
        for _ in range(110):
            if g.evaluate("document.querySelector('#sxCaixa').classList.contains('on')"): abriu = 1; break
            g.wait_for_timeout(300)
        ok('chamou pelo nome: ela aparece', abriu); ok('sem erro', not er, er); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
