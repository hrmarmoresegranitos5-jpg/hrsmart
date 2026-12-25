# Padrão HR 64: a cliente escreve nome e WhatsApp uma vez. Servidor na raiz do repositório, porta 8765. Uso: python3 testes/cliente-lembrada.py [pasta dos prints]
import sys, json
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; B = 'http://localhost:8765/'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:400])
LE = "k=>JSON.parse(localStorage.getItem(k)||'null')"
with sync_playwright() as p:
    b = p.chromium.launch()
    def novo(w=390, h=844, cor='dark'):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=cor, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce'); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200])); return g
    larg = lambda g: g.evaluate('document.documentElement.scrollWidth-innerWidth')
    # ---- estúdio
    def est(g, url='unhas/agendar.html?demo'):
        g.goto(B + url); g.wait_for_selector('[data-c=vaga]', timeout=15000); g.locator('[data-c=vaga]').nth(1).evaluate('e=>e.click()'); g.wait_for_timeout(700)
        if not g.locator('#clDados').count(): g.locator('.cl-sv').first.evaluate('e=>e.click()'); g.wait_for_timeout(300); g.locator('.cl-barra .pri').click()
        g.wait_for_selector('#clDados')
    g = novo(); est(g); ok('estúdio: 1ª vez pede os dados', g.locator('.hrc').count() == 0 and g.locator('[name=nome]').is_visible())
    g.fill('[name=nome]', 'Joana Souza'); g.fill('[name=tel]', '(74) 9 8888-1234'); g.check('[name=aceite]'); g.click('#clOk'); g.wait_for_selector('.cl-st')
    est(g); ok('estúdio: 2ª vez já sabe quem é', 'Joana Souza' in g.inner_text('.hrc') and '1234' in g.inner_text('.hrc') and not g.locator('[name=nome]').is_visible(), g.inner_text('body')); g.screenshot(path=f'{P}/lembra-estudio.png'); ok('estúdio: largura', larg(g) <= 0)
    g.check('[name=aceite]'); g.click('#clOk'); g.wait_for_selector('.cl-st'); ok('estúdio: marca sem escrever nada', 'Pedido enviado' in g.inner_text('body'))
    est(g); g.click('.hrc button'); ok('estúdio: Trocar abre os campos preenchidos', g.input_value('[name=nome]') == 'Joana Souza' and g.locator('[name=nome]').is_visible() and not g.locator('.hrc').is_visible()); g.screenshot(path=f'{P}/lembra-trocar.png')
    g.click('.hrc-ap'); ok('estúdio: apagar limpa tudo', g.input_value('[name=nome]') == '' and g.input_value('[name=tel]') == '' and g.evaluate(LE, 'hr_cliente_demo') is None)
    g.fill('[name=nome]', 'Bia Lima'); g.fill('[name=tel]', '74977775678'); g.check('[name=aceite]'); g.click('#clOk'); g.wait_for_selector('.cl-st'); est(g); ok('estúdio: passa a lembrar a outra pessoa', 'Bia Lima' in g.inner_text('.hrc'))
    # ---- mesmo aparelho, outro site
    est(g, 'unhas/agenda.html?demo&ramo=olhar'); ok('sobrancelhas: aproveita o mesmo nome', 'Bia Lima' in g.inner_text('.hrc'))
    def barb(g):
        g.goto(B + 'barbearia/agendar.html?demo'); g.wait_for_selector('[data-s]', timeout=15000); g.wait_for_timeout(600); g.locator('[data-s]').first.evaluate('e=>e.click()'); g.wait_for_timeout(400)
        for i in range(12):
            if g.locator('#horas [data-h]:not([disabled])').count(): break
            g.locator('.dia:not([disabled])').nth(i + 1).evaluate('e=>e.click()'); g.wait_for_timeout(500)
        g.locator('#horas [data-h]:not([disabled])').last.evaluate('e=>e.click()'); g.wait_for_timeout(500)
    barb(g); ok('barbearia: aproveita o mesmo nome', g.locator('.hrc').count() == 1 and 'Bia Lima' in g.inner_text('.hrc'), g.inner_text('#pDados')); g.locator('#pDados').scroll_into_view_if_needed(); g.screenshot(path=f'{P}/lembra-barbearia.png'); ok('barbearia: largura', larg(g) <= 0)
    g.locator('#rodape button').last.click(); g.wait_for_timeout(1500); ok('barbearia: agenda sem escrever nada', not g.locator('#pDados').count() or not g.locator('#pDados').is_visible(), g.inner_text('body')); ok('estúdio e barbearia: sem erro', not g.er, g.er)
    # ---- barbearia do zero, com quem já tinha usado a versão antiga
    g = novo(); barb(g); ok('barbearia: 1ª vez pede os dados', g.locator('#nome').is_visible()); g.fill('#nome', 'Caio Reis'); g.fill('#tel', '74966664321'); g.locator('#rodape button').last.click(); g.wait_for_timeout(1500); barb(g); ok('barbearia: 2ª vez já sabe', 'Caio Reis' in g.inner_text('.hrc'))
    g.goto(B + 'kit/demo.html'); g.evaluate("localStorage.setItem('bb_cliente',JSON.stringify({nome:'Antigo Cliente',tel:'5574955550000'}))"); g.add_script_tag(url=B + 'kit/cliente/cliente.js'); x = g.evaluate('HRCliente.le()'); ok('quem já usava a versão antiga não escreve de novo', x.get('nome') == 'Antigo Cliente' and x.get('tel') == '74955550000', x)
    g.evaluate("(()=>{const x=HRCliente.le();x.em=Date.now()-366*864e5;localStorage.setItem('hr_cliente',JSON.stringify(x))})()"); ok('mais de um ano parado: esquece', g.evaluate('HRCliente.le()') == {} and g.evaluate(LE, 'bb_cliente') is None)
    g.evaluate("HRCliente.guarda({nome:'<img src=x onerror=window.mau=1>',tel:'74955550000'});document.body.innerHTML='<label>n<input id=a></label><label>t<input id=c></label>';HRCliente.liga({nome:document.getElementById('a'),tel:document.getElementById('c')})"); g.wait_for_timeout(200); ok('nome com código não executa', not g.evaluate('window.mau') and g.locator('.hrc img').count() == 0)
    # ---- pedido certo
    g = novo()
    def pc(g):
        g.goto(B + 'pedidocerto/index.html'); g.wait_for_timeout(1500); g.evaluate("ui.view='cliente';ui.cli.mesa='delivery';render();const q=S.produtos.find(x=>!x.alc&&!(x.adics||[]).length&&!x.enc)||S.produtos[0];ui.cli.cart=[{pid:q.id,nome:q.nome,preco:q.preco||30,qtd:4,adics:[],tirar:[],obs:''}]"); g.evaluate(g.nome_fn + '()'); g.wait_for_selector('#dnome', state='attached')
    fonte = open('pedidocerto/index.html').read(); i = fonte.index('<h3>Finalizar pedido</h3>'); g.nome_fn = fonte[fonte.rfind('\nfunction ', 0, i) + 10:].split('(')[0]
    pc(g); ok('pedido certo: 1ª vez pede os dados', g.locator('#dnome').is_visible() and g.locator('.hrc').count() == 0); g.fill('#dnome', 'Rita Alves'); g.fill('#dtel', '74944441111'); g.select_option('#dbairro', index=1); bai = g.evaluate("S.bairros[1].nome"); g.fill('#drua', 'Rua das Flores, 10'); g.fill('#dref', 'Perto da praça'); g.check('#dok'); g.locator('.ck-b[data-v="Cartão na entrega"]').evaluate('e=>e.click()'); g.evaluate('confirmaDelivery()'); g.wait_for_timeout(600); ok('pedido certo: guardou', (g.evaluate(LE, 'hr_cliente_demo') or {}).get('rua') == 'Rua das Flores, 10', g.inner_text('body')[:500])
    pc(g); ok('pedido certo: 2ª vez com nome e endereço prontos', 'Rita Alves' in g.inner_text('.hrc') and g.input_value('#drua') == 'Rua das Flores, 10' and g.input_value('#dref') == 'Perto da praça' and g.evaluate("S.bairros[+$('#dbairro').value].nome") == bai); g.wait_for_timeout(400); g.screenshot(path=f'{P}/lembra-pedido.png'); ok('pedido certo: largura', larg(g) <= 0)
    n = g.evaluate('S.pedidos.length'); g.check('#dok'); g.locator('.ck-b[data-v="Cartão na entrega"]').evaluate('e=>e.click()'); g.wait_for_timeout(3200); g.evaluate('confirmaDelivery()'); g.wait_for_timeout(500); ok('pedido certo: pede de novo sem escrever', g.evaluate('S.pedidos.length') == n + 1 and g.evaluate("S.pedidos.at(-1).cliente.nome") == 'Rita Alves')
    pc(g); g.click('.hrc button'); g.click('.hrc-ap'); ok('pedido certo: apagar leva o endereço junto', g.input_value('#drua') == '' and g.input_value('#dnome') == ''); ok('pedido certo: sem erro', not g.er, g.er)
    # ---- Ítalo
    g = novo(); g.goto(B + 'italo/index.html'); g.wait_for_timeout(1200); g.evaluate("abrirChat('casa')"); g.wait_for_timeout(700)
    for t in ('Pedro Nunes', 'Terreno 10 por 25', 'Remanso', 'Pode passar'): g.fill('#envIn', t); g.press('#envIn', 'Enter'); g.wait_for_timeout(500)
    g.reload(); g.wait_for_timeout(1200); g.evaluate("abrirChat('casa')"); g.wait_for_timeout(900); t = g.inner_text('#msgs'); ok('Ítalo: não pergunta o nome de novo', 'Pedro' in t and 'Qual é o seu nome' not in t, t); g.screenshot(path=f'{P}/lembra-italo.png'); ok('Ítalo: sem erro', not g.er, g.er)
    # ---- notebook, claro
    g = novo(1366, 768, 'light'); g.goto(B + 'kit/demo.html'); g.evaluate("localStorage.setItem('hr_cliente_demo',JSON.stringify({nome:'Joana Souza',tel:'74988881234',em:Date.now()}))"); est(g); ok('notebook: cartão', g.locator('.hrc').is_visible() and larg(g) <= 0); g.screenshot(path=f'{P}/lembra-notebook.png')
    b.close()
print('problemas:', mal); sys.exit(bool(mal))
