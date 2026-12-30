# Modo apresentação do painel + sigilo dos nomes no que o Sexta-feira manda para a IA (Gemini imitado aqui, nada sai de verdade).
# Uso: python3 -m http.server 8765 e python3 testes/apresentacao.py [pasta dos prints]
import sys, os, json, re
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ap'; os.makedirs(D, exist_ok=True); ruim = 0; B = 'http://localhost:8765'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
REAIS = r'bar[aã]o|doce lar|maya|gomes|bittencourt|noemi|ellen|parlandim|madson|jacob|claude|gemini'
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('celular', 390, 844, 'dark'), ('claro', 390, 844, 'light'), ('estreito', 360, 700, 'dark'), ('notebook', 1366, 768, 'dark')):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', device_scale_factor=2 if w < 900 else 1); c.route(re.compile(r'^https://'), lambda r: r.abort()); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto(B + '/painel/index.html?demo'); g.wait_for_selector('.kpis', timeout=20000); ok(f'{nome}: demonstração comum não tem a faixa', g.locator('.ap-fx').count() == 0)
        g.evaluate("localStorage.setItem('hr_apresenta','1')"); g.goto(B + '/painel/index.html'); g.wait_for_selector('.ap-fx', timeout=20000); g.wait_for_timeout(4500)
        ok(f'{nome}: abrir o painel real cai no exemplo', '?demo' in g.url, g.url); g.evaluate("document.querySelectorAll('#hrav > *').forEach(e=>e.remove())"); g.screenshot(path=f'{D}/{nome}-inicio.png')
        for v in ('inicio', 'vendas', 'clientes', 'cobrancas', 'apps', 'ajustes', 'cerebro'):
            g.evaluate("v=>{const b=document.createElement('button');b.dataset.act='ir';b.dataset.v=v;document.querySelector('#view').append(b);b.click()}", v); g.wait_for_timeout(700)
            t = g.evaluate('document.body.innerText'); a = re.findall(REAIS, t, re.I); ok(f'{nome}: {v} sem nome real nem de IA', not a, a)
            ok(f'{nome}: {v} com a faixa e sem sobra', g.locator('.ap-fx').count() == 1 and g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            if v in ('vendas', 'ajustes'): g.screenshot(path=f'{D}/{nome}-{v}.png')
        g.locator('.ap-fx [data-act=apSair]').click(); g.wait_for_timeout(400); g.screenshot(path=f'{D}/{nome}-sair.png'); g.locator('.sh-foot [data-act=fechar]').click(); g.wait_for_timeout(400); ok(f'{nome}: continuar mantém', g.evaluate("localStorage.getItem('hr_apresenta')") == '1')
        g.goto(B + '/sexta/index.html'); g.wait_for_timeout(1500); ok(f'{nome}: Sexta-feira também fica no exemplo', '?demo' in g.url, g.url)
        g.goto(B + '/painel/index.html'); g.wait_for_selector('.ap-fx', timeout=20000); g.wait_for_timeout(2500); g.evaluate("document.querySelectorAll('#hrav > *').forEach(e=>e.remove())"); g.locator('.ap-fx [data-act=apSair]').click(); g.wait_for_timeout(300); g.locator('[data-act=apSaiJa]').click(); g.wait_for_timeout(1500)
        ok(f'{nome}: sair volta ao painel real', '?demo' not in g.url and g.evaluate("localStorage.getItem('hr_apresenta')") is None, g.url); ok(f'{nome}: sem erro', not er, er); c.close()
    # sigilo
    c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', locale='pt-BR', service_workers='block'); g = c.new_page(); foi = []; er = []; g.on('pageerror', lambda e: er.append(str(e)))
    def ia(r):
        if 'generateContent' not in r.request.url: return r.abort()
        t = r.request.post_data; foi.append(t); j = json.loads(t); u = j['contents'][-1]['parts'][0]; txt = u.get('text', '')
        if 'functionResponse' in u: part = {'text': 'Pronto, pergunto sobre ' + (re.findall(r'NOME_\d+', t) or ['?'])[-1] + '. Confirma?'}
        elif 'recebi' in txt.lower(): part = {'functionCall': {'name': 'registrar_pagamento', 'args': {'cliente': re.search(r'NOME_\d+', txt).group(0)}}}
        elif 'consulta' in txt.lower(): part = {'functionCall': {'name': 'consultar_cliente', 'args': {'cliente': re.search(r'NOME_\d+', txt).group(0)}}}
        else: part = {'text': 'Certo: ' + txt[:80]}
        r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'candidates': [{'content': {'role': 'model', 'parts': [part]}}]}))
    c.route(re.compile(r'^https://'), ia); g.add_init_script("localStorage.setItem('sx_ia_chave','teste');localStorage.setItem('sx_voz_ia','aparelho');localStorage.setItem('sx_memoria','[\"segredo do uso real\"]')")
    g.goto(B + '/sexta/index.html?demo'); g.wait_for_selector('#txt', timeout=15000); g.wait_for_timeout(1500)
    def diz(t): g.locator('#txt').fill(t); g.locator('#txt').press('Enter'); g.wait_for_timeout(2000)
    diz('Olha, recebi hoje do Carlos, o telefone dele é 74 99945-6789'); g.screenshot(path=f'{D}/sigilo.png'); t = g.evaluate('document.body.innerText')
    ok('achou o cliente certo pela ferramenta', 'Assistência Exemplo' in t, t[-500:]); diz('não'); diz('Me conta uma ideia para a Loja Primavera e a Marta, marta@exemplo.com'); t = g.evaluate('document.body.innerText'); ok('na tela volta o nome de verdade', 'ideia para a Loja Primavera e a Marta, marta@exemplo.com' in t.split('Certo:')[-1], t[-400:]); ok('nenhum código na tela', not re.search(r'(NOME|FONE|EMAIL)_\d', t))
    tudo = '\n'.join(foi).replace('ligar para o Paulo', '')   # exemplo fixo na descrição da ferramenta, não é dado
    a = re.findall(r'carlos|marta|renato|paulo|primavera|alinhada|assist[êe]ncia exemplo|barbearia modelo|boa compra|brasa viva|99945|@exemplo', tudo, re.I); ok(f'{len(foi)} idas à IA sem nome, telefone nem e-mail', len(foi) >= 2 and not a, a); ok('memória do uso real fica fora do exemplo', 'segredo do uso real' not in tudo); ok('sem erro', not er, er)
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
