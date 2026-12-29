# Ajustes da loja e ensaio pelo app da HR Smart (sexta/js/loja-hr.js + pedidocerto-worker/hr.js): marca com a loja fechada, o dono abre e o ajuste entra sozinho; nada de vendas, clientes ou Pix passa na rede.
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
POST = "([u,d])=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(r=>r.status)"
with sync_playwright() as p:
    b = p.chromium.launch(); apaga('barao'); apaga('barao-treino')
    def tela(w, h, tok, tema='dark'):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', has_touch=w < 900, is_mobile=w < 900, reduced_motion='reduce'); c.route('**/fonts.g*/**', lambda r: r.abort())
        # o painel de exemplo não tem login: só isso é trocado, o caminho até a loja é o de verdade
        v = open('sexta/js/loja-hr.js').read(); assert v.count('await DB.token()') == 1 and v.count('demo()') == 3; novo = v.replace('demo()', 'false').replace('await DB.token()', repr(K[tok])); c.route('**/sexta/js/loja-hr.js*', lambda r: r.fulfill(content_type='text/javascript', body=novo))
        g = c.new_page(); g.er = []; g.rede = []; g.on('pageerror', lambda e: g.er.append(str(e))); g.on('response', lambda r: '/api/hr' in r.url and g.rede.append(r)); return c, g
    def visita(g):
        g.goto(O + '/painel/index.html?demo'); g.wait_for_selector('#sxBola', timeout=15000); g.wait_for_timeout(3500); g.evaluate("document.querySelector('#hrav')?.remove()"); g.locator('[data-act=visita]').first.click(); g.wait_for_timeout(3000); f = g.frame_locator('#sxCaixa iframe')
        if f.locator('#vsO').count(): f.locator('#vsO').fill('Barão Chopp Bar'); f.locator('[data-act=vsOutra]').click()
        g.wait_for_timeout(2500); return f
    dono = b.new_context().new_page(); dono.goto(O + '/barao/dono')
    c, g = tela(390, 844, 'ruim'); f = visita(g); aj = f.locator('#vsAj'); ok('loja fechada avisa', 'ainda não foi aberta' in aj.inner_text(), aj.inner_text()); f.locator('#ajM').fill('22'); f.locator('#ajM').press('Tab'); f.locator('.aj-f[data-k=garcons] input').fill('Bia, Caio e Duda'); f.locator('.aj-f[data-k=garcons] .btn').click(); g.wait_for_timeout(500)
    ok('guarda para depois', aj.inner_text().count('Guardado. Entra quando a loja abrir') == 2 and aj.locator('.aj-t').count() == 3, aj.inner_text()); aj.scroll_into_view_if_needed(); g.screenshot(path=D + '/aj-1.png')
    f.locator('[data-act=vsEnsaio]').click(); g.wait_for_timeout(1500); ok('ensaio explica o que falta', 'ainda não foi aberta' in f.locator('.vis-ens').inner_text()); f.locator('.vis-ens [data-e=fecha]').click()
    dono.evaluate(POST, ['/barao/api/dono', {'token': K['ruim']}]); dono.evaluate(POST, ['/barao/api/dono/pronto', {'pin': 'chopp2k7', 'email': 'dono@gmail.com'}]); dono.goto(O + '/barao/'); dono.wait_for_timeout(5000)
    f = visita(g); aj = f.locator('#vsAj'); g.wait_for_timeout(2500); ok('abriu a loja: entrou sozinho no sistema dele', dono.evaluate("S.mesas.filter(m=>!m.cmd&&!m.teste).length+'|'+S.garcons.map(x=>x.nome).join()") == '22|Bia,Caio,Duda', dono.evaluate("S.garcons.length+' '+S.mesas.length")); ok('avisa que está pronto', 'Pronto no sistema dele' in aj.inner_text() and 'falta o PIN' in aj.inner_text(), aj.inner_text()); aj.scroll_into_view_if_needed(); g.screenshot(path=D + '/aj-2.png')
    f.locator('[data-aj=mais]').click(); f.locator('[data-aj=mais]').click(); g.wait_for_timeout(2200); f.locator('[data-aj=taxa][data-v="8"]').click(); f.locator('[data-chave=garrecebe]').click(); f.locator('[data-hora=abre]').fill('18:30'); f.locator('[data-hora=abre]').press('Tab'); f.locator('.aj-f[data-k=latas] input').fill('Guaraná, Coca-Cola'); f.locator('.aj-f[data-k=latas] input').press('Enter'); g.wait_for_timeout(2500)
    ok('todos os ajustes chegam', dono.evaluate("JSON.stringify([S.mesas.filter(m=>!m.cmd&&!m.teste).length,S.loja.taxa,S.loja.modulos.garrecebe,S.loja.abre,S.produtos.find(p=>p.nome==='Refrigerante lata').grupos.map(g=>g.opcoes.map(o=>o.nome).join()).join('|')])") == '[24,8,false,"18:30","Guaraná,Coca-Cola"]', aj.inner_text())
    t = f.locator('.aj-t button').first; t.click(); g.wait_for_timeout(200); t.click(); g.wait_for_timeout(1200); ok('tirar pede certeza e tira', dono.evaluate("S.garcons.length") == 2); g.evaluate("0"); q = [x for x in g.frames if '/sexta/' in x.url][0]
    for i, y in enumerate((300, 900)): q.evaluate("y=>scrollTo(0,y)", y); g.wait_for_timeout(300); g.screenshot(path=f'{D}/aj-3{i}.png')
    ok('nada sobra para os lados e toque de 44', q.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.aj button,.aj input:not(.hr-chave)')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth+1&&r.height>=43.5})"))
    c.set_offline(True); f.locator('[data-aj=taxa][data-v="12"]').click(); g.wait_for_timeout(500); ok('sem internet guarda', 'Entra quando a internet voltar' in aj.inner_text(), aj.inner_text()); c.set_offline(False); g.wait_for_timeout(2500); ok('voltou a internet: entra sozinho', dono.evaluate('S.loja.taxa') == 12, aj.inner_text())
    dono.evaluate("S.loja.pixChave='SEGREDO';S.gContas=[{id:'z',nome:'SEGREDO',valor:1}];S.clientes={'1':{nome:'SEGREDO'}};save()"); dono.wait_for_timeout(1000); dono.evaluate("PC.linkEquipe")
    f.locator('[data-act=vsEnsaio]').click(); g.wait_for_timeout(2200); E = f.locator('.vis-ens'); g.screenshot(path=D + '/en-1.png'); ok('avisa que falta PIN', 'PIN de cada garçom' in E.inner_text(), E.inner_text()); E.locator('[data-e=certeza]').click(); E.locator('[data-e=comecar]').click(); g.wait_for_timeout(1500); ok('começou', 'Quem está pronto' in E.inner_text(), E.inner_text())
    dono.evaluate("S.ens.pres={Caio:now(),Duda:now()};save()"); g.wait_for_timeout(3000); E.locator('[data-e=chama]').click(); g.wait_for_timeout(1500); E.locator('[data-e=ped][data-n="3"]').click(); g.wait_for_timeout(2500); ok('disparou para os dois', E.locator('.ens-l').count() == 2 and dono.evaluate("S.ens.l.length+'|'+S.pedidos.length") == '2|3', E.inner_text()); g.screenshot(path=D + '/en-2.png'); E.locator('.ens').evaluate('e=>e.scrollTo(0,520)'); g.wait_for_timeout(200); g.screenshot(path=D + '/en-3.png'); ok('cabe na tela', E.locator('.ens').evaluate('e=>e.scrollWidth<=e.clientWidth'))
    E.locator('[data-e=acaba]').click(); E.locator('[data-e=acabar]').click(); g.wait_for_timeout(1800); ok('resultado', 'Resultado do ensaio' in E.inner_text() and 'Caio: parou em' in E.inner_text(), E.inner_text()); g.screenshot(path=D + '/en-4.png'); E.locator('[data-e=guarda]').click(); g.wait_for_timeout(800); E.locator('[data-e=fecha]').click(); ok('resultado vai para as anotações', 'Ensaio da equipe' in f.locator('.vis').inner_text()); ok('loja voltou', dono.evaluate("!S.ens&&!S.pedidos.length&&S.mesas.every(m=>m.status==='livre')"))
    tx = ' '.join(r.text() for r in g.rede if r.status == 200); ok(f'nada pessoal na rede ({len(g.rede)} respostas)', len(tx) > 500 and 'SEGREDO' not in tx and 'dono@gmail' not in tx and 'pinH' not in tx); ok('sem erro', not g.er, g.er); c.close()
    c, g = tela(1366, 768, 'ruim'); f = visita(g); f.locator('#vsAj').scroll_into_view_if_needed(); g.screenshot(path=D + '/aj-note.png'); ok('notebook abre com os valores', f.locator('#ajM').input_value() == '24'); c.close()
    c, g = tela(360, 700, 'bom', 'light'); f = visita(g); ok('quem não é da HR Smart não entra', 'não é da HR Smart' in f.locator('#vsAj').inner_text(), f.locator('#vsAj').inner_text()); f.locator('#vsAj').scroll_into_view_if_needed(); g.screenshot(path=D + '/aj-claro.png'); c.close(); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
