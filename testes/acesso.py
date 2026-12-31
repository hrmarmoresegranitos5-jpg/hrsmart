# Registro de acesso na tela: painel (motivo obrigatório, lista), o que o aparelho manda, e demonstração que não manda nada. Servidor na raiz, porta 8765. Uso: python3 testes/acesso.py [pasta dos prints]
import sys, json
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('cel', 390, 844, 'dark'), ('note', 1366, 768, 'light')):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500, is_mobile=w < 500, color_scheme=tema, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce', device_scale_factor=2 if w < 500 else 1)
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto('http://localhost:8765/painel/index.html?demo'); g.wait_for_timeout(5000)
        act = lambda n, d={}: g.evaluate("([n,d])=>{const e=document.createElement('button');e.dataset.act=n;Object.assign(e.dataset,d);e.hidden=true;document.body.append(e);e.click();e.remove()}", [n, d])
        if g.get_by_text('Entrar', exact=False).count() and not g.locator('#view').inner_text().strip(): g.get_by_text('Entrar', exact=False).first.click(); g.wait_for_timeout(2500)
        act('ir', {'v': 'clientes'}); g.wait_for_timeout(700); n = g.locator('[data-act=abrirCli]').count(); achou = False
        for i in range(n):
            g.locator('[data-act=abrirCli]').nth(i).evaluate('e=>e.click()'); g.wait_for_timeout(500)
            if g.locator('[data-act=acVer]').count(): achou = True; break
            act('fechar'); g.wait_for_timeout(400)
        ok(nome + ': botão na ficha do cliente', achou, n); g.locator('[data-act=acVer]').first.click(); g.wait_for_timeout(600); g.screenshot(path=f'{P}/acesso-motivo-{nome}.png')
        g.locator('[data-act=acBusca]').click(); g.wait_for_timeout(300); ok(nome + ': sem motivo não busca', not g.locator('.ac').count())
        g.select_option('#acM', 'justica'); g.locator('[data-act=acBusca]').click(); g.wait_for_timeout(300); ok(nome + ': Justiça pede o processo', not g.locator('.ac').count())
        g.select_option('#acM', 'conferencia'); g.locator('[data-act=acBusca]').click(); g.wait_for_timeout(700); ok(nome + ': mostra os acessos', g.locator('.ac').count() == 5, g.locator('.ac').count())
        ok(nome + ': nada sai da janela', g.evaluate("(()=>{const s=document.querySelector('#sheet .sh');return s.scrollWidth-s.clientWidth})()") <= 1); g.wait_for_timeout(3500); g.screenshot(path=f'{P}/acesso-lista-{nome}.png'); ok(nome + ': sem erro', not er, er); c.close()
    c = b.new_context(service_workers='block'); ped = []
    def rec(r): ped.append((r.request.method, r.request.post_data, r.request.headers.get('authorization'))); r.fulfill(status=200, body='{"ok":true}', headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'})
    c.route('https://hrsmart-acesso.giliardhangel18.workers.dev/**', rec); g = c.new_page(); g.goto('http://localhost:8765/barbearia/index.html?demo'); g.locator('#login button').first.click(timeout=20000); g.wait_for_timeout(9000); ok('demonstração não manda nada', not ped, ped)
    g.goto('http://localhost:8765/site/termos.html'); g.evaluate("import('/kit/acesso/acesso.js?v=1').then(m=>{m.registraAcesso({sistema:'barbearia',token:async()=>'TOK'});m.registraAcesso({sistema:'barbearia',token:async()=>'TOK'})})"); g.wait_for_timeout(5000); g.evaluate("document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event('online'))"); g.wait_for_timeout(800)
    pp = [x for x in ped if x[0] == 'POST']; ok('manda uma vez, só o nome do sistema e o login', len(pp) == 1 and json.loads(pp[0][1]) == {'sistema': 'barbearia'} and pp[0][2] == 'Bearer TOK', pp); b.close()
print('problemas:', mal); sys.exit(1 if mal else 0)
