# Ensaio com a equipe comandado pelo app da HR Smart: painel › Visita › Barão › Ensaio com a equipe abre a loja de verdade em ./?ensaio, sem PIN.
# Uso: servidor do Pedido Certo na 8787 (como no teste/dono-gmail.py), python3 -m http.server 8765 e um proxy na 8791 que junta os dois no mesmo endereço, como o hrsmart.app.br. python3 testes/visita-ensaio.py [prints]
import sys, os, json, base64, threading, http.server, urllib.request
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/vis'; os.makedirs(D, exist_ok=True); ruim = 0; O = 'http://localhost:8791'; K = json.load(open('pedidocerto-worker/.chaves-teste.json'))
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(s):
        t = s.rfile.read(int(s.headers['Content-Length'])).decode().split('.')[1]; e = json.loads(base64.urlsafe_b64decode(t + '=='))['email']
        r = {'users': [{'email': e, 'emailVerified': True}]} if 'lookup' in s.path else {'fields': {'admins': {'arrayValue': {'values': [{'stringValue': 'outro@gmail.com'}]}}}}
        s.send_response(200); s.end_headers(); s.wfile.write(json.dumps(r).encode())
    def log_message(*a): 0
threading.Thread(target=http.server.ThreadingHTTPServer(('0.0.0.0', 8799), H).serve_forever, daemon=True).start()
def ok(n, c, x=''):
    global ruim; ruim += c is not True; print('ok  ' if c is True else 'ERRO', n, '' if c is True else str(x)[:400])
def apaga(l):
    t = open('pedidocerto-worker/.dev.vars').read().split('ADMIN_TOKEN=')[1].split('\n')[0].strip().strip('"')
    try: urllib.request.urlopen(urllib.request.Request('http://localhost:8787/admin/lojas/' + l + '/apagar', json.dumps({'confirma': l}).encode(), {'Authorization': 'Bearer ' + t, 'Content-Type': 'application/json'}))
    except Exception as e: print('apagar', l, e)
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tok in (('celular', 390, 844, 'ruim'), ('notebook', 1366, 768, 'ruim'), ('estranho', 390, 844, 'bom')):
        if nome == 'celular': apaga('barao'); apaga('barao-treino')
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme='dark', locale='pt-BR', service_workers='block', has_touch=w < 900, is_mobile=w < 900, reduced_motion='reduce'); c.route('**/fonts.g*/**', lambda r: r.abort())
        # o modo de exemplo não tem login: só o login é trocado por uma chave de teste, o resto é o caminho de verdade
        v = open('sexta/js/visita.js').read(); a = "if (demo()) return toast('No modo de exemplo o ensaio não abre', 'erro'); "; assert v.count(a) == 1 and v.count('await DB.token()') == 1
        novo = v.replace(a, '').replace('await DB.token()', repr(K[tok])); c.route('**/sexta/js/visita.js*', lambda r: r.fulfill(content_type='text/javascript', body=novo))
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto(O + '/painel/index.html?demo'); g.wait_for_selector('#sxBola', timeout=15000); g.wait_for_timeout(3500); g.evaluate("document.querySelector('#hrav')?.remove()"); g.locator('[data-act=visita]').first.click(); g.wait_for_timeout(3500); f = g.frame_locator('#sxCaixa iframe')
        f.locator('#vsO').fill('Barão Chopp Bar'); f.locator('[data-act=vsOutra]').click(); g.wait_for_timeout(500); bt = f.locator('[data-act=vsEnsaio]'); ok(f'{nome}: botão do ensaio', bt.count() == 1); g.screenshot(path=f'{D}/ens-{nome}-1.png'); bt.click(); g.wait_for_timeout(2500)
        if tok == 'bom': ok('quem não é da HR Smart não entra', f.locator('.vis-ens').count() == 0, f.locator('body').inner_text()[-200:]); g.screenshot(path=f'{D}/ens-{nome}-2.png'); c.close(); continue
        ok(f'{nome}: loja fechada explica o que fazer', 'ainda não foi aberta' in f.locator('.vis-ens').inner_text()); g.screenshot(path=f'{D}/ens-{nome}-2.png')
        f.locator('[data-ex]').click(); g.wait_for_timeout(2500)
        if nome == 'celular':
            ok('exemplo também avisa se não abriu', 'Apresentar com a noite' in f.locator('.vis-ens').inner_text()); f.locator('.vis-ens [data-f]').click(); ok('fecha', f.locator('.vis-ens').count() == 0)
            x = c.new_page(); x.goto(O + '/barao-treino/dono'); x.evaluate("t=>fetch('api/dono',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:t})})", K['ruim']); x.goto(O + '/barao-treino/'); x.wait_for_timeout(9000); x.close(); bt.click(); g.wait_for_timeout(1500); f.locator('[data-ex]').click(); g.wait_for_timeout(2500)
        q = f.frame_locator('.vis-ens iframe'); g.wait_for_timeout(4500); g.screenshot(path=f'{D}/ens-{nome}-3.png'); ok(f'{nome}: comando do ensaio dentro do app, sem PIN', q.locator('#ensT .ens-c').count() == 1 and not q.locator('main#app').is_visible(), er)
        if q.locator('[data-ens=comecar]').count(): q.locator('[data-ens=comecar]').click(); g.wait_for_timeout(500); q.locator('[data-ens=vai]').click(); g.wait_for_timeout(3000)
        ok(f'{nome}: começou', 'andamento' in q.locator('#ensT').inner_text(), q.locator('#ensT').inner_text()); q.locator('.ens-q summary').click(); g.wait_for_timeout(2500); ok(f'{nome}: códigos continuam abertos', q.locator('.ens-q figure svg').first.is_visible()); g.screenshot(path=f'{D}/ens-{nome}-4.png')
        z = [y for y in g.frames if '?ensaio' in y.url][0]; ok(f'{nome}: nada sobra para os lados', z.evaluate('document.documentElement.scrollWidth<=innerWidth')); q.locator('[data-ens=acabar]').click(); g.wait_for_timeout(500); q.locator('[data-ens=fim]').click(); g.wait_for_timeout(2500); g.screenshot(path=f'{D}/ens-{nome}-5.png'); ok(f'{nome}: terminou e voltou', z.evaluate('!S.ens') is True)
        ok(f'{nome}: sem erro', not er, er); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
