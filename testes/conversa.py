# Conversa de entrada do cliente e tela Conversas do painel. Uso, na raiz: python3 -m http.server 8765, node testes/conversa-servidor.mjs e python3 testes/conversa.py [pasta]
import sys, json, urllib.request, urllib.error, subprocess
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; ruim = 0; A = 'http://localhost:8799/conversa/'; U = 'http://localhost:8765/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else x)
def api(r, d=None, raw=None, h=None):
    q = urllib.request.Request(A + r, raw if raw is not None else json.dumps(d).encode(), h or {'content-type': 'application/json'})
    try: x = urllib.request.urlopen(q); b = x.read(); return x.status, (json.loads(b) if 'json' in x.headers['content-type'] else b)
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read())
ok('sem login não cria', api('nova', {'nome': 'X', 'ramo': 'bar'})[0] == 401); ok('outro Gmail não cria', api('nova', {'nome': 'X', 'ramo': 'bar', 'idToken': 'outro'})[0] == 403)
c = api('nova', {'nome': 'Hugo Teste', 'ramo': 'bar', 'idToken': 'adm'})[1]['c']; ok('código longo', len(c) == 20)
ok('cliente não lê as respostas', api('abrir', {'c': c})[0] == 401 and api('baixar', {'c': c, 'n': 0})[0] == 401); ok('link inventado', api('info', {'c': 'a' * 20})[0] == 404)
H = lambda t, n=140: {'content-type': t, 'x-conversa': f'{c}.{n}.{"a" * 12}.fotos'}
ok('arquivo disfarçado não entra', api('arquivo', raw=b'<html>oi</html>', h=H('image/jpeg'))[0] == 415 and api('arquivo', raw=b'<svg/>', h=H('image/svg+xml'))[0] == 415); ok('foto gigante não entra', api('arquivo', raw=b'\xff\xd8\xff' + b'0' * 2600000, h=H('image/jpeg'))[0] == 413); ok('número fora do limite', api('texto', {'c': c, 'n': 150, 'id': 'a' * 12, 'p': 'fotos', 'x': 'oi'})[0] == 400)
subprocess.run(['convert', '-size', '3000x2200', 'plasma:orange-black', '/tmp/_f.jpg'])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'])
    def pag(w=390, h=844, cs='dark'):
        x = b.new_context(viewport={'width': w, 'height': h}, color_scheme=cs, locale='pt-BR', permissions=['microphone'], service_workers='block'); x.add_init_script("window.API_TESTE='http://localhost:8799'"); g = x.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200])); return g
    g = pag(); g.goto(U + 'conversa/#' + c); g.wait_for_selector('#come'); g.screenshot(path=D + '/c1.png'); g.click('#come'); ok('sem aceite não começa', g.is_visible('#come'))
    g.check('#ac'); g.click('#come'); g.wait_for_selector('.m.perg'); g.wait_for_timeout(500); g.screenshot(path=D + '/c2.png')
    g.fill('#tx', 'Hugo'); g.click('#btVai'); g.wait_for_timeout(900); ok('pede o sobrenome', 'sobrenome' in g.locator('.m.hr').last.inner_text()); g.fill('#tx', 'da Silva Teste'); g.click('#btVai'); g.wait_for_timeout(1300); ok('passa sozinho para o negócio', 'Nome do negócio' in g.locator('.m.perg').last.inner_text()); g.fill('#tx', 'Bar de Teste'); g.click('#btVai'); g.wait_for_timeout(1300); ok('chega no cardápio', 'Cardápio' in g.locator('.m.perg').last.inner_text()); g.screenshot(path=D + '/c2b.png')
    g.set_input_files('#arq', '/tmp/_f.jpg'); g.wait_for_selector('.m.foto img'); g.fill('#tx', 'Chopp 300 ml é 8 reais, caneca é 12'); g.click('#btVai'); g.wait_for_timeout(1200)
    ok('foto e texto recebidos', g.locator('.m.eu [aria-label=Recebido]').count() == 5); g.click('text=Pronto, próxima'); g.wait_for_timeout(900)
    g.click('#btVai'); g.wait_for_timeout(2600); g.screenshot(path=D + '/c3.png'); g.click('#gOk'); g.wait_for_timeout(1300); ok('áudio recebido', g.locator('.m.aud [aria-label=Recebido]').count() == 1); g.screenshot(path=D + '/c4.png')
    g.click('#btVai'); g.wait_for_timeout(1300); g.click('#gX'); g.wait_for_timeout(400); ok('áudio apagado não vai', g.locator('.m.aud').count() == 1)
    g.fill('#tx', '4111 1111 1111 1111'); g.click('#btVai'); ok('número de cartão não sai', g.locator('.m.eu').count() == 6); g.fill('#tx', '')
    g.click('text=Pronto, próxima'); g.wait_for_timeout(900); g.click('text=Ainda não tenho logo'); g.wait_for_timeout(1500); ok('resposta pronta passa para a próxima', 'Mesas' in g.locator('.m.perg').last.inner_text())
    g.context.set_offline(True); g.fill('#tx', '14 mesas'); g.click('#btVai'); g.wait_for_timeout(500); ok('sem internet fica guardado', 'guardada' in g.inner_text('#sit'), g.inner_text('#sit')); g.context.set_offline(False); g.wait_for_timeout(1500); ok('volta e envia sozinho', g.locator('.m.eu [aria-label=Recebido]').count() == 8)
    n = g.locator('.m').count(); g.reload(); g.wait_for_timeout(900); ok('recarrega e continua', g.locator('.m').count() == n and g.locator('.m.foto img').evaluate('i=>i.naturalWidth') == 2000)
    g.click('#btLista'); g.wait_for_timeout(300); g.screenshot(path=D + '/c5.png'); g.click('[data-fim]'); g.wait_for_timeout(1600); ok('terminou', 'Tudo recebido' in g.inner_text('#sit')); g.screenshot(path=D + '/c6.png')
    g.fill('#tx', 'Esqueci: fecha na segunda'); g.click('#btVai'); g.wait_for_timeout(800); ok('ainda aceita depois', api('abrir', {'c': c, 'idToken': 'adm'})[1]['msgs'][-1]['x'].startswith('Esqueci'))
    # outro aparelho com o mesmo link não apaga o que já foi
    g2 = pag(360, 640, 'light'); g2.goto(U + 'conversa/#' + c); g2.check('#ac'); g2.click('#come'); g2.wait_for_timeout(700); g2.fill('#tx', 'Do outro celular'); g2.click('#btVai'); g2.wait_for_timeout(1500); ms = api('abrir', {'c': c, 'idToken': 'adm'})[1]['msgs']; ok('dois celulares, nada se perde', len(ms) == 10 and ms[-1]['x'] == 'Do outro celular', [m.get('x') for m in ms]); g2.screenshot(path=D + '/c7.png')
    ok('não passa da largura', all(x.evaluate('document.documentElement.scrollWidth<=innerWidth') for x in (g, g2)))
    ok('todas as conversas-exemplo abrem', all([(g2.goto('about:blank'), g2.goto(U + 'conversa/#demo-' + r), g2.check('#ac'), g2.click('#come'), g2.wait_for_selector('.m.perg'))[-1] for r in ('bar', 'comida', 'beleza', 'loja', 'outro')])); ok('sem erro na página', not g.er and not g2.er, g.er + g2.er)
    # painel, com o servidor de teste no lugar do verdadeiro
    for w, h, cs in ((390, 844, 'dark'), (1366, 768, 'light')):
        q = pag(w, h, cs); q.add_init_script("window.open=u=>{window.__z=u}"); q.goto(U + 'painel/index.html?demo#conversas'); q.wait_for_selector('.cv-l', timeout=20000); q.wait_for_timeout(1500); q.screenshot(path=f'{D}/p1-{w}.png'); q.click('[data-act=cvNova]'); q.fill('#cvN', 'Hugo'); q.click('[data-act=cvCria]'); q.wait_for_selector('[data-act=cvZap]'); q.wait_for_timeout(400); q.screenshot(path=f'{D}/p2-{w}.png'); q.click('[data-act=cvZap]'); ok(f'mensagem pronta {w}', 'conversa' in q.evaluate('__z') and 'Hugo' in q.evaluate('__z'))
        q.evaluate("document.querySelector('#sheet [data-act=fechar]').click()"); q.wait_for_timeout(400); q.click('.cv-l:has-text("João")'); q.wait_for_selector('.cv-g'); q.wait_for_timeout(500); q.screenshot(path=f'{D}/p3-{w}.png'); ok(f'painel sem erro {w}', not q.er and q.evaluate('document.documentElement.scrollWidth<=innerWidth'), q.er)
    # respostas de verdade na tela do painel
    q = pag(); q.route('**/painel/js/conversas.js*', lambda r: r.fulfill(content_type='text/javascript', body=open('painel/js/conversas.js').read().replace("DB.modo === 'demo'", 'false').replace('await DB.token()', "'adm'").replace('fetch(API', "fetch('http://localhost:8799'"))); q.goto(U + 'painel/index.html?demo#conversas'); q.wait_for_selector('.cv-l', timeout=20000); q.click('.cv-l:has-text("Hugo Teste")'); q.wait_for_selector('.cv-a img'); q.wait_for_selector('audio'); q.wait_for_timeout(1500); ok('áudio vira texto', 'quinta a domingo' in q.inner_text('#sheet')); q.screenshot(path=D + '/p4.png')
    q.click('[data-act=cvFicha]'); q.wait_for_timeout(400); v = lambda s: q.input_value(s); ok('ficha preenchida', v('#cfN') == 'Hugo da Silva Teste' and v('#cfE') == 'Bar de Teste' and v('#cfV') == '119.9', [v('#cfN'), v('#cfE'), v('#cfV')]); q.screenshot(path=D + '/f1.png'); q.click('[data-act=cvFichaOk]'); q.wait_for_timeout(900); q.screenshot(path=D + '/f2.png'); q.click('#sheet [data-act=abrirCli]'); q.wait_for_timeout(500); ok('ficha em Clientes', 'Bar de Teste' in q.inner_text('#sheet') and 'não começou' in q.inner_text('#sheet')); q.screenshot(path=D + '/f3.png')
    ler = lambda col: q.evaluate("k=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x=>x.endsWith('root_'+k)))||'{}')", col); ID = [k for k, x in ler('hrsm_clientes').items() if x['empresa'] == 'Bar de Teste']; ok('uma ficha só, em teste', len(ID) == 1 and ler('hrsm_clientes')[ID[0]]['status'] == 'teste'); cobra = lambda: [x for x in ler('hrsm_cobrancas').values() if x['cliente'] == ID[0]]
    q.evaluate("document.querySelector('#sheet [data-act=fechar]').click()"); q.wait_for_timeout(300); q.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='inicio').click()"); q.wait_for_timeout(400); q.click('[data-act=cvTeste][data-k=de]'); q.wait_for_timeout(700); ok('teste conta 7 dias', 'faltam 7 dias' in q.inner_text('#view')); q.locator('.ped-i:has-text("Bar de Teste")').screenshot(path=D + '/f4.png'); ok('teste não gera cobrança', not cobra())
    q.click('[data-act=cvVirou]'); q.wait_for_timeout(400); q.click('[data-act=salvarCli]'); q.wait_for_timeout(1200); c1 = ler('hrsm_clientes')[ID[0]]; ok('virou cliente ativo', c1['status'] == 'ativo' and c1['plano']['valor'] == 119.9 and c1['email'] == '' and c1['respostas'], c1); ok('sem cobrança do mês do teste', all(x['mes'] >= c1['inicio'] for x in cobra()))
    ok('abre sem erro', not q.er, q.er)
    b.close()
ok('apaga tudo', api('apagar', {'c': c, 'idToken': 'adm'})[0] == 200 and api('info', {'c': c})[0] == 404); print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(ruim > 0)
