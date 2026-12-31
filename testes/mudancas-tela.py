# Pedido de mudança pelo Sexta-feira na tela: demonstração (nada sai do aparelho) e modo apresentação com o servidor imitado.
# Uso: python3 -m http.server 8765 e python3 testes/mudancas-tela.py [pasta dos prints]
import sys, os, re, json, base64, time
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mt'; os.makedirs(D, exist_ok=True); ruim = 0; B = 'http://localhost:8765'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
JPG = base64.b64encode(open('kit/telas/padaria-c1.jpg', 'rb').read()).decode()
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('celular', 390, 844, 'dark'), ('claro', 390, 844, 'light'), ('estreito', 360, 700, 'dark'), ('notebook', 1366, 768, 'dark')):
        fora = []; c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', device_scale_factor=2 if w < 900 else 1); c.route(re.compile('^https://'), lambda r: (fora.append(r.request.url), r.abort())); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto(B + '/sexta/index.html?demo'); g.wait_for_selector('#txt', timeout=15000); g.wait_for_timeout(1200); diz = lambda t, ms=700: (g.locator('#txt').fill(t), g.locator('#txt').press('Enter'), g.wait_for_timeout(ms))
        diz('Coloca um botão de entrega no sistema da padaria', 1500); ok(f'{nome}: pergunta antes de mandar', g.locator('.conf').count() == 1 and g.locator('.obra').count() == 0); g.screenshot(path=f'{D}/{nome}-1-confirma.png')
        g.locator('[data-act=sim]').click(); g.wait_for_timeout(6800); ok(f'{nome}: código aparece escrito', 'com-entrega' in g.locator('.log .ob-c pre').inner_text(), g.locator('.log .ob-c pre').inner_text()); ok(f'{nome}: mostra o andamento', 'Trabalhando' in g.locator('.log .obra').inner_text()); g.locator('.log .obra').scroll_into_view_if_needed(); g.screenshot(path=f'{D}/{nome}-2-trabalhando.png')
        g.wait_for_selector('[data-act=obPub]', timeout=9000); g.wait_for_timeout(1500); ok(f'{nome}: chega com print', g.evaluate("[...document.querySelectorAll('.log .ob-f img')].every(i=>i.naturalWidth>0)") and g.locator('.log .obra').count() == 1); g.locator('.log .obra').evaluate("e=>e.scrollIntoView({block:'start'})"); g.wait_for_timeout(500); g.screenshot(path=f'{D}/{nome}-3-pronto.png')
        ok(f'{nome}: nada sobra para os lados', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); ok(f'{nome}: botões de 48', g.evaluate("[...document.querySelectorAll('.ob-b .btn')].every(e=>e.getBoundingClientRect().height>=48)"))
        g.locator('.log .ob-f button').first.click(); g.wait_for_timeout(300); ok(f'{nome}: print abre grande', g.locator('dialog.ob-v img').count() == 2); g.wait_for_timeout(400); g.screenshot(path=f'{D}/{nome}-5-foto.png'); g.locator('dialog.ob-v .ob-vx').click()
        g.locator('.log [data-act=obAju]').click(); g.wait_for_timeout(400); diz('Deixa o botão maior', 500); ok(f'{nome}: ajuste vai para a mesma mudança', 'ajuste 1' in g.locator('.log .obra').inner_text(), g.locator('.log .obra').inner_text()); g.wait_for_selector('[data-act=obPub]', timeout=9000); g.wait_for_timeout(600)
        g.locator('.log [data-act=obPub]').click(); g.wait_for_timeout(500); t = g.locator('.conf').last.inner_text(); ok(f'{nome}: publicar avisa que vale para todas', 'todas as lojas' in t, t); g.screenshot(path=f'{D}/{nome}-4-publicar.png'); g.locator('[data-act=sim]').last.click(); g.wait_for_timeout(3500); ok(f'{nome}: publicado', 'Publicado' in g.locator('.log .obra').inner_text())
        ok(f'{nome}: demonstração não fala com o servidor', not [u for u in fora if 'mudancas' in u], fora); ok(f'{nome}: sem erro', not er, er); c.close()
    # apresentação de verdade: sessão já aberta, dados de exemplo e só o que foi pedido ali
    st = {'l': [{'id': 'moutraxxxxxxx', 'sis': 'barbearia', 'est': 'pronto', 'arvore': 'q', 'em': 1, 'rod': 1, 'falas': ['Segredo do outro cliente'], 'prints': [], 'tarefa': 'https://claude.ai/code/x'}]}; ped = []; cai = [0]
    def api(r):
        u = r.request.url
        if 'mudancas' not in u: return r.abort()
        rota = u.split('/')[-1]; d = json.loads(r.request.post_data or '{}'); ped.append((rota, d)); H = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type'}
        if r.request.method == 'OPTIONS': return r.fulfill(status=200, headers=H)
        s, o = 200, {}
        m = next((x for x in st['l'] if x['id'] == d.get('id')), None)
        if rota == 'novo': o = {'id': d['id'], 'sis': d['sis'], 'est': 'enviado', 'em': int(time.time() * 1000), 'rod': 1, 'falas': [d['texto']], 'prints': [], 'tarefa': 'https://claude.ai/code/y'}; st['l'].append(o)
        elif rota == 'lista': o = {'l': st['l'], 'ligado': True}
        elif rota == 'print': o = {'d': JPG}
        elif rota == 'publicar': m['est'] = 'publicando'; o = m
        r.fulfill(status=s, headers=H, content_type='application/json', body=json.dumps(o))
    c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', locale='pt-BR', service_workers='block', device_scale_factor=2); c.route(re.compile('^https://'), api); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
    g.add_init_script("localStorage.setItem('hr_apresenta','1');if(!localStorage.hr_obra)localStorage.setItem('hr_obra',JSON.stringify({sessao:'f'.repeat(64),ate:Date.now()+9e6}));if(!localStorage.hr_obra_ap)localStorage.setItem('hr_obra_ap','[]')")
    g.goto(B + '/painel/index.html'); g.wait_for_selector('.ap-fx', timeout=20000); g.wait_for_timeout(3000); g.locator('#sxBola').click(); f = g.frame_locator('#sxCaixa iframe'); f.locator('#txt').wait_for(timeout=15000); g.wait_for_timeout(1500)
    f.locator('#txt').fill('Muda a cor do botão de vender no sistema da padaria'); f.locator('#txt').press('Enter'); g.wait_for_timeout(1500); f.locator('[data-act=sim]').click(); g.wait_for_timeout(1500); n = [x for x in ped if x[0] == 'novo']; ok('apresentação: pedido real sai uma vez, sem login', len(n) == 1 and 'idToken' not in n[0][1], n)
    m = st['l'][-1]; m.update(est='pronto', arvore='z', resumo='O botão de vender ficou verde.', onde='Tela de venda.', conferido='Celular e notebook na demonstração.', prints=['Venda no celular']); f.locator('[data-act=obPub]').wait_for(timeout=15000); g.wait_for_timeout(1500); t = f.locator('body').inner_text()
    ok('apresentação: não mostra pedido de outro cliente nem link de fora', 'Segredo' not in t and f.locator('a[href*=claude]').count() == 0 and not re.search('claude|gemini', t, re.I), t[-300:]); ok('print de verdade abre', f.locator('.ob-f img').first.evaluate('i=>i.naturalWidth>0')); f.locator('.log .obra').evaluate("e=>e.scrollIntoView({block:'start'})"); g.wait_for_timeout(500); g.screenshot(path=f'{D}/apresentacao.png')
    f.locator('[data-act=obPub]').click(); g.wait_for_timeout(500); ok('um toque só não publica', not [x for x in ped if x[0] == 'publicar']); f.locator('[data-act=sim]').last.click(); g.wait_for_timeout(1200); q = [x for x in ped if x[0] == 'publicar']; ok('publica a versão que ele viu', len(q) == 1 and q[0][1]['arvore'] == 'z', q); m['est'] = 'publicado'; g.wait_for_timeout(7500); ok('avisa que publicou', 'Publicado' in f.locator('.log .obra').inner_text()); ok('sem erro', not er, er)
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
