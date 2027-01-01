# "Quero ver um sistema já feito": acha por ramo e por cliente, abre de verdade e não pede login. Uso: servidor na 8765 e python3 testes/vitrine.py [pasta]
import sys, os
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/vt2'; os.makedirs(D, exist_ok=True); ruim = 0; U = 'http://localhost:8765/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
with sync_playwright() as p:
    b = p.chromium.launch()
    def nova(w=390, h=844, t='dark', antes=''):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=t, locale='pt-BR', service_workers='block'); g = c.new_page(); g.er = []; g.ab = []; g.on('pageerror', lambda e: g.er.append(str(e))); c.on('page', lambda x: g.ab.append(x.url)); g.add_init_script(antes); g.goto(U + 'sexta/?demo'); g.wait_for_selector('#orbTx'); g.wait_for_timeout(700); return g
    def diz(g, t): g.fill('#txt', t); g.press('#txt', 'Enter'); g.wait_for_timeout(900); return g.locator('.msg.sx').last.inner_text()
    g = nova()
    for t, r in (('Quero ver o sistema da padaria', 'sistema Padaria'), ('Abre o sistema de unhas', 'Abrindo o sistema Estúdio'), ('Me mostra o sistema do bar', 'Lanchonete e bar'), ('Quero ver o sistema de provedor de internet', 'Provedor'), ('Quero ver o sistema do Renato', 'Moda Alinhada tem 2 endereços'), ('Abre o sistema dele', 'Moda Alinhada tem 2'), ('Abre o sistema da Perfumaria Exemplo', 'não está na ficha'), ('Mostra o sistema de loja de roupa', 'Loja de roupas'), ('Mostra o sistema do dentista', 'Não achei'), ('Mostra um sistema que a gente já fez', 'sistemas prontos'), ('Quais sistemas a gente já tem?', 'sistemas prontos')):
        x = diz(g, t); ok(t, r in x, x)
    ok('"abre" abre na hora', any('/unhas/' in x for x in g.ab), g.ab); ok('sem erro', not g.er, g.er)
    for t in ('O que falta nos sistemas?', 'Coloca um botão de entrega no sistema da padaria', 'Quem está devendo?'): n = g.locator('.vt').count(); diz(g, t); ok('não confunde: ' + t, g.locator('.vt').count() == n)
    l = sorted({a for a in g.eval_on_selector_all('.vt a', 'a=>a.map(x=>x.href)')}); g.context.close()
    g = nova(); diz(g, 'Quais sistemas a gente já tem?'); q = []
    for k in g.eval_on_selector_all('[data-act=vtVer]', 'a=>a.map(x=>x.dataset.k)'): g.evaluate("k=>document.querySelector(`[data-act=vtVer][data-k=${k}]`).click()", k); g.wait_for_timeout(250); q.append((k, g.locator('.vt-1 a').last.get_attribute('href')))
    q += [('outro', x) for x in g.eval_on_selector_all('.vt-l a', 'a=>a.map(x=>x.href)')]; g.context.close()
    for k, u in q:
        c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); h = c.new_page(); r = h.goto(u); h.wait_for_timeout(3200); x = h.inner_text('body').strip(); ok(f'abre: {k} {u.split("8765")[-1]}', r.status == 200 and (len(x) > 40 or h.locator('canvas').count()) and 'Entrar com o Google' not in x, x[:200]); h.screenshot(path=f'{D}/s-{k}-{len(u)}.png'); c.close()
    for n, w, hh, t in (('celular', 390, 844, 'dark'), ('claro', 360, 700, 'light'), ('notebook', 1366, 768, 'dark')):
        g = nova(w, hh, t); diz(g, 'Quais sistemas a gente já tem?'); g.wait_for_timeout(1600); g.screenshot(path=f'{D}/{n}-1.png'); ok(f'{n}: começa pelo alto da lista', -10 < g.evaluate("document.querySelector('.vt-g').getBoundingClientRect().top") < 300); diz(g, 'Quero ver o sistema da barbearia'); g.wait_for_timeout(500); g.screenshot(path=f'{D}/{n}-2.png'); diz(g, 'Quero ver o sistema do Renato'); g.screenshot(path=f'{D}/{n}-3.png'); ok(f'{n}: cabe', g.evaluate('document.documentElement.scrollWidth<=innerWidth') and not g.er, g.er); g.evaluate("[...document.querySelectorAll('[data-act=vtAp]')].at(-1).click()"); g.wait_for_timeout(900); ok(f'{n}: apresentar pelo cartão', g.locator('.ap').count() == 1); g.context.close()
    g = nova(antes="localStorage.hr_apresenta='1';"); x = diz(g, 'Quais sistemas a gente já tem?'); ok('na frente do cliente: só os modelos', 'sistemas prontos' in x and 'Outros trabalhos' not in g.inner_text('#log')); x = diz(g, 'Quero ver o sistema do Renato'); ok('na frente do cliente: não mostra o de outro', 'Moda Alinhada' not in x and 'https://' not in x, x); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
