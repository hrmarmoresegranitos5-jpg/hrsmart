# Cliente liberado de graça: ficha sem mensalidade, sem cobrança nem no mês seguinte, e o acesso do ateliê já marcado De graça.
# Uso: python3 -m http.server 8765 · node testes/conversa-servidor.mjs · python3 testes/de-graca.py [pasta]
import sys, json, urllib.request
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; ruim = 0; A = 'http://localhost:8799/conversa/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else x)
def api(p, d): return json.loads(urllib.request.urlopen(urllib.request.Request(A + p, json.dumps(d).encode(), {'content-type': 'application/json'})).read())
c = api('nova', {'nome': 'Tia Teste', 'ramo': 'atelie', 'idToken': 'adm'})['c']
for n, (p, x) in enumerate([('dono', 'Tia Teste da Silva'), ('empresa', 'Ateliê de Teste'), ('email', 'tia@example.com')]): api('texto', {'c': c, 'n': n, 'id': f'a{n:011d}', 'p': p, 'x': x})
api('fim', {'c': c, 'aceite': 1, 'dono': 'Tia Teste da Silva', 'empresa': 'Ateliê de Teste'})
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-web-security']); x = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); er = []; q = x.new_page(); q.on('pageerror', lambda e: er.append(str(e)[:200]))
    js = open('painel/js/conversas.js').read().replace("DB.modo === 'demo'", 'false').replace('await DB.token()', "'adm'").replace('fetch(API', "fetch('http://localhost:8799'"); q.route('**/painel/js/conversas.js*', lambda r: r.fulfill(content_type='text/javascript', body=js))
    ler = lambda k: q.evaluate("k=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x=>x.endsWith('root_'+k)))||'{}')", k)
    q.goto('http://localhost:8765/painel/index.html?demo'); q.click('.hrav:has-text("Tia Teste da Silva") >> text=Decidir', timeout=25000); q.wait_for_selector('#cfOk')
    q.check('[name=cfQ][value=fixo]', force=True); q.fill('#cfV', '0'); q.click('#cfOk'); q.wait_for_timeout(400); ok('fixo com 0 aponta De graça', 'escolha De graça' in q.inner_text('body'))
    q.check('[name=cfQ][value=gratis]', force=True); ok('some mensalidade e vencimento', not q.is_visible('#cfV') and not q.is_visible('#cfI') and not q.is_visible('#cfD')); ok('botão', q.inner_text('#cfOk').strip() == 'Liberar de graça')
    q.evaluate("document.querySelector('#cfOk').scrollIntoView()"); q.wait_for_timeout(700); q.screenshot(path=D + '/dg1.png'); q.click('#cfOk'); q.wait_for_selector('text=Ficha salva'); q.wait_for_timeout(400); ok('confirma', 'sem prazo e sem cobrança' in q.inner_text('#sheet')); q.screenshot(path=D + '/dg2.png')
    achar = lambda: next((i, v) for i, v in ler('hrsm_clientes').items() if v['empresa'] == 'Ateliê de Teste'); i, v = achar(); ok('ativo com valor 0', v['status'] == 'ativo' and v['plano']['valor'] == 0 and 'teste' not in v, v)
    q.click('#sheet >> text=Gerar o acesso'); q.wait_for_selector('[name=plano]'); ok('acesso preenchido e De graça', q.input_value('[data-in=ca][data-k=empresa]') == 'Ateliê de Teste' and q.input_value('[data-in=ca][data-k=email]') == 'tia@example.com' and q.is_checked('[name=plano][value=gratis]')); q.click('[data-act=criarLinkAtl]'); q.wait_for_selector('text=Link pronto'); q.wait_for_timeout(300)
    i, v = achar(); ok('licença de graça e ficha ligada', v['bid'] == 'atelie-de-teste' and ler('licencas')['atelie-de-teste'].get('plano') == 'gratis', v)
    # três meses depois, sem recarregar (a demonstração se refaz ao abrir): o painel gera as mensalidades de novo ao salvar um cliente
    q.evaluate("document.querySelector('#sheet [data-act=fechar]').click()"); q.clock.set_fixed_time('2027-03-15T12:00:00-03:00'); q.wait_for_timeout(500); q.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='clientes').click()"); q.wait_for_timeout(400); q.click('#view .ccard:has-text("Auto Peças")'); q.click('#sheet [data-act=editCli]'); q.wait_for_selector('[data-act=salvarCli]'); q.click('[data-act=salvarCli]'); q.wait_for_timeout(1500)
    cob = ler('hrsm_cobrancas'); ok('os outros ganharam a de março', any(y.get('mes') == '2027-03' for y in cob.values())); ok('três meses depois, nenhuma cobrança dela', i in ler('hrsm_clientes') and not [1 for y in cob.values() if y['cliente'] == i]); q.evaluate("document.querySelector('#sheet.on [data-act=fechar]')?.click()"); q.wait_for_timeout(500)
    q.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='clientes')?.click()"); q.wait_for_timeout(500); q.screenshot(path=D + '/dg4.png'); ca = q.locator('.ccard:has-text("Ateliê de Teste")'); ok('Clientes mostra De graça', 'De graça' in ca.inner_text() and 'R$ 0,00 ' not in ca.inner_text(), ca.inner_text()); ca.scroll_into_view_if_needed(); q.screenshot(path=D + '/dg3.png'); ok('sem erro', not er, er); b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(ruim > 0)
