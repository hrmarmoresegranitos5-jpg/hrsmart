# Sertão Bruto Rally como aplicativo: guarda tudo, abre e corre sem internet, atualiza baixando só o que mudou, voltar do celular.
# Uso, na raiz: python3 testes/poeira.py [pasta dos prints]   (sobe o próprio servidor numa cópia)
import http.server, json, os, re, shutil, socketserver, subprocess, sys, tempfile, threading, functools
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else ''; ruim = 0; R = tempfile.mkdtemp(); pedidos = []
for p in ('poeira', 'kit/instalar', 'kit/marca/apps', 'kit/telas'): shutil.copytree(p, f'{R}/{p}')
def diz(ok, *a):
    global ruim; ruim += not ok; print('ok  ' if ok else 'ERRO', *a, flush=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self): pedidos.append(self.path); super().do_GET()
    def end_headers(self): self.send_header('Cache-Control', 'max-age=600' if 'sw.js' not in self.path else 'no-cache'); super().end_headers()
socketserver.ThreadingTCPServer.allow_reuse_address = True; S = socketserver.ThreadingTCPServer(('', 8791), functools.partial(H, directory=R)); S.daemon_threads = True; threading.Thread(target=S.serve_forever, daemon=True).start()
U = 'http://localhost:8791/poeira/index.html'; PRONTO = "window.JOGO&&(Glb.cheio||window.POUCO)&&document.getElementById('carrega').hidden"
AND = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
GUARDADOS = "caches.open('poeira-arquivos').then(c=>c.keys()).then(k=>k.length)"
with sync_playwright() as p:
    exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
    b = p.chromium.launch(executable_path=exe, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, user_agent=AND, is_mobile=True, has_touch=True, locale='pt-BR'); g = c.new_page(); g.set_default_timeout(120000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
    g.goto(U); g.wait_for_function(PRONTO); tot = len(json.loads(re.search(r'L=(\{.*?\})', open('poeira/sw.js').read())[1])); g.wait_for_function(f"{GUARDADOS}.then(n=>n=={tot})", timeout=90000); diz(True, 'guardou os', tot, 'arquivos')
    duas = [x for x in set(pedidos) if pedidos.count(x) > 1 and not x.endswith(('sw.js', 'index.html'))]; print('     pedidos', len(pedidos), 'repetidos', len(duas), duas[:4])
    m = c.new_cdp_session(g).send('Page.getInstallabilityErrors'); diz(not [x for x in m['installabilityErrors'] if x['errorId'] != 'in-incognito'], 'o celular aceita instalar', m['installabilityErrors'])
    # instalar: página leve, sem abrir o jogo; o link antigo cai nela; na aba do navegador nada recarrega sozinho
    h = b.new_context(viewport={'width': 390, 'height': 844}, user_agent=AND, is_mobile=True, has_touch=True).new_page(); h.goto(U + '?instalar'); h.wait_for_selector('#hrin'); h.wait_for_timeout(1500)
    diz(h.url.endswith('/instalar.html'), 'link antigo vai para a página leve', h.url); pedidos.clear(); h.goto(U.replace('index.html', 'instalar.html')); h.wait_for_selector('#hrin'); h.wait_for_timeout(1500); diz(not [x for x in pedidos if 'three' in x or 'modelos/' in x], 'não baixa o jogo para instalar')
    h.evaluate("dispatchEvent(new Event('appinstalled'))"); h.wait_for_function("/Pode abrir/.test(document.getElementById('guarda').textContent)", timeout=90000); diz(True, 'guarda o jogo depois de instalar')
    if D: h.screenshot(path=D + '/instalar-ok.png'); h.reload(); h.wait_for_selector('#hrin'); h.wait_for_timeout(900); h.screenshot(path=D + '/instalar.png'); h.click('.in-x'); h.wait_for_timeout(400); h.screenshot(path=D + '/instalar-fora.png')
    h.context.close()
    g.evaluate("localStorage.setItem('poeira_teste','1')"); S.shutdown(); S.server_close(); c.set_offline(True); g.goto(U); g.wait_for_function(PRONTO); g.evaluate('JOGO.sel=14;JOGO.largar(0)'); g.wait_for_function("JOGO.est=='corrida'"); g.wait_for_timeout(1500)
    diz(g.evaluate("JOGO.est") == 'corrida' and not er, 'abre e corre sem internet', er)
    if D: g.evaluate("for(let i=0;i<260;i++)JOGO.logica(1/60)"); g.wait_for_timeout(1500); g.screenshot(path=D + '/poeira-sem-internet.png')
    diz(g.evaluate("[CASCA.volta(),!document.getElementById('pausa').hidden]") == [True, True], 'voltar pausa a corrida'); g.evaluate("document.getElementById('pAj').click()"); g.wait_for_timeout(300); tx = g.inner_text('#pVersao'); diz('Versão 1' in tx or 'Versão' in tx, tx)
    if D: g.screenshot(path=D + '/poeira-ajustes.png')
    diz(g.evaluate("[CASCA.volta(),CASCA.volta()]") == [True, True] and g.evaluate("document.getElementById('pausa').hidden"), 'voltar sai dos ajustes e da pausa')
    c.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")  # daqui em diante, dentro do aplicativo
    # versão nova: muda um arquivo só
    open(R + '/poeira/dados.js', 'a').write('\nwindow.NOVA=1;\n'); os.makedirs(R + '/ferramentas'); import hashlib
    sw = open(R + '/poeira/sw.js').read(); h = lambda f: hashlib.sha256(open(R + '/poeira/' + f, 'rb').read()).hexdigest()[:12]
    k = open(R + '/poeira/casca.js').read(); open(R + '/poeira/casca.js', 'w').write(re.sub(r'V=\d+', 'V=99', k, count=1).replace('toque>20000', 'toque>3000'))
    for f in ('dados.js', 'casca.js'): sw = re.sub(rf'"{re.escape(f)}":"\w+"', f'"{f}":"{h(f)}"', sw)
    open(R + '/poeira/sw.js', 'w').write(re.sub(r'V=\d+', 'V=99', sw, count=1)); pedidos.clear(); S = socketserver.ThreadingTCPServer(('', 8791), functools.partial(H, directory=R)); S.daemon_threads = True; threading.Thread(target=S.serve_forever, daemon=True).start(); c.set_offline(False)
    g.goto(U); g.wait_for_function(PRONTO); g.wait_for_timeout(9000); print('    ', g.evaluate("navigator.serviceWorker.getRegistration().then(r=>[r.active?.state,r.installing?.state,r.waiting?.state,CASCA.nova,CASCA.V])"), pedidos[-6:]); g.wait_for_function("window.CASCA&&CASCA.V==99&&window.NOVA==1", timeout=90000)
    diz(True, 'atualizou sozinho parado no menu'); lev = [x for x in pedidos if '/poeira/' in x and 'sw.js' not in x]; diz(len(lev) <= 5, 'baixou só o que mudou', lev); diz(g.evaluate("localStorage.getItem('poeira_teste')") == '1', 'o progresso ficou'); diz(not er, 'sem erro', er)
    # aparelho sem espaço, no navegador: a versão nova chega mesmo sem conseguir guardar, e quem já tocou na tela vê o botão
    c2 = b.new_context(viewport={'width': 844, 'height': 390}, user_agent=AND, is_mobile=True, has_touch=True, locale='pt-BR'); g = c2.new_page(); g.set_default_timeout(120000); g.goto(U); g.wait_for_function(PRONTO); g.wait_for_function(f"{GUARDADOS}.then(n=>n=={tot})", timeout=90000)
    g.reload(); g.wait_for_function(PRONTO); g.evaluate("dispatchEvent(new PointerEvent('pointerdown'))"); g.on('console', lambda m: print('     ', m.text[:160]) if 'guardar' in m.text else None)
    k = open(R + '/poeira/casca.js').read(); open(R + '/poeira/casca.js', 'w').write(re.sub(r'V=\d+', 'V=100', k, count=1)); sw = open(R + '/poeira/sw.js').read(); sw = re.sub(r'"casca.js":"\w+"', f'"casca.js":"{h("casca.js")}"', sw)
    sw = sw.replace('await c.put(', "throw new DOMException('cheio','QuotaExceededError');await c.put("); open(R + '/poeira/sw.js', 'w').write(re.sub(r'V=\d+', 'V=100', sw, count=1))
    g.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update())'); g.wait_for_selector('#pNova', timeout=20000); g.wait_for_function("!document.getElementById('ab')"); g.wait_for_timeout(1500)
    if D: g.screenshot(path=D + '/poeira-versao-nova.png')
    g.evaluate("document.getElementById('pNova').click()"); g.wait_for_function("window.CASCA?.V==100"); g.wait_for_function(PRONTO); diz(True, 'sem espaço: atualizou pelo botão')
    g.wait_for_timeout(9000); print('     ', g.inner_text('#pVersao') or g.evaluate("document.getElementById('pVersao').textContent"))
    g.wait_for_function("/espaço/.test(document.getElementById('pVersao').textContent)", timeout=60000); diz(True, 'avisa que não cabe para jogar sem internet'); c2.close()
    b.close()
shutil.rmtree(R); print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
