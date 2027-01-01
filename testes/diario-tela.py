# "O que eu fiz nos outros chats?": entende as perguntas, mostra o cartão e não abre na frente do cliente. Uso: servidor na 8765 e python3 testes/diario-tela.py [pasta]
import sys, os
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/dt'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    b = p.chromium.launch()
    def nova(w=390, h=844, t='dark', antes=''): c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=t, locale='pt-BR', service_workers='block'); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e))); g.add_init_script(antes); g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('#orbTx'); g.wait_for_timeout(600); return g
    def diz(g, t): g.fill('#txt', t); g.press('#txt', 'Enter'); g.wait_for_timeout(900); return g.locator('.msg.sx').last.inner_text()
    g = nova()
    for t, r in (('O que eu fiz ontem?', 'Ontem: Vídeo de apresentação'), ('Sexta-feira, o que eu tava fazendo nos outros chats?', 'Por último: Sistema da padaria'), ('Onde eu parei?', 'Por último'), ('O que ficou pendente?', 'Ficou pendente'), ('O que a gente fez para a Moda Alinhada?', 'Vídeo de apresentação'), ('O que eu decidi sobre o vídeo?', 'Achei'), ('O que eu fiz com o foguete?', 'Não achei nada')): x = g.evaluate('1') and diz(g, t); ok(t, r in x, x)
    for t in ('O que eu tenho pra hoje?', 'Quem está devendo?', 'O que falta nos sistemas?', 'Coloca um botão de entrega no sistema da padaria'): n = g.locator('.dia-c').count(); diz(g, t); ok('não confunde: ' + t, g.locator('.dia-c').count() == n)
    g = nova(); x = diz(g, '"o que fizemos na padaria e o que falta?"'); ok('título certo na pergunta dupla', 'e o que falta' not in x.lower() and 'adaria' in x, x); g.wait_for_timeout(300); g.screenshot(path=f'{D}/pergunta.png')
    for t in ('Pode aplicar tudo', 'pode fazer tudo', 'resolve isso', 'manda fazer'): diz(g, 'O que ficou pendente?'); n = g.locator('[data-act=diaCopia]').count(); x = diz(g, t); ok('aplica: ' + t, g.locator('[data-act=diaCopia]').count() == n + 1 and 'Ajudante' not in x, x)
    g.wait_for_timeout(600); g.screenshot(path=f'{D}/aplica.png'); ok('só oferece fazer o que não depende de gente', g.locator('.msg.sx').last.locator('[data-act=diaFaz]').count() <= 1 and g.locator('[data-act=diaFaz]').count() == 4, g.locator('[data-act=diaFaz]').count()); print('  ', x[:400])
    ok('cabe na tela', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    if g.locator('[data-act=diaFaz]').count(): g.locator('[data-act=diaFaz]').last.click(); g.wait_for_timeout(1200); g.screenshot(path=f'{D}/manda.png'); ok('copiar continua na tela', g.locator('[data-act=diaCopia]').last.is_visible()); print('   depois:', g.locator('.msg.sx').last.inner_text()[:300])
    ok('sem erro', not g.er, g.er)
    h = nova(); diz(h, 'O que falta no sistema da padaria?'); x = diz(h, 'pode fazer tudo'); ok('pode fazer tudo vale para o cartão do andamento', h.locator('[data-act=diaCopia]').count() == 1, x)
    h = nova(); x = diz(h, 'Pode aplicar tudo'); ok('sem cartão antes não inventa', h.locator('[data-act=diaCopia]').count() == 0, x)
    for n, w, h, t in (('celular', 390, 844, 'dark'), ('claro', 360, 700, 'light'), ('notebook', 1366, 768, 'dark')): g = nova(w, h, t); diz(g, 'O que eu tava fazendo?'); g.locator('.dia-c summary').first.click(); g.wait_for_timeout(500); g.screenshot(path=f'{D}/{n}.png'); ok(f'{n}: cabe', g.evaluate('document.documentElement.scrollWidth<=innerWidth') and not g.er, g.er)
    g = nova(antes="localStorage.hr_apresenta='1';"); x = diz(g, 'O que eu fiz ontem?'); ok('na frente do cliente não conta', 'fora da apresentação' in x, x); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
