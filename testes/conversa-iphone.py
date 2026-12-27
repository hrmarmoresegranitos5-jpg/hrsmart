# Conversa no jeito do iPhone (imitado no Chromium, não é o Safari): áudio em MP4 e teclado por cima da página. Mesmos servidores do conversa.py
import sys, json, urllib.request
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; ruim = 0; A = 'http://localhost:8799/conversa/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else x)
def api(r, d): x = urllib.request.urlopen(urllib.request.Request(A + r, json.dumps(d).encode(), {'content-type': 'application/json'})); b = x.read(); return x.headers['content-type'], b
c = json.loads(api('nova', {'nome': 'Hugo', 'ramo': 'bar', 'idToken': 'adm'})[1])['c']
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']); x = b.new_context(**{k: v for k, v in p.devices['iPhone 13'].items() if k != 'default_browser_type'}, color_scheme='dark', locale='pt-BR', permissions=['microphone'])
    x.add_init_script("window.API_TESTE='http://localhost:8799';const o=MediaRecorder.isTypeSupported.bind(MediaRecorder);MediaRecorder.isTypeSupported=t=>/webm|ogg/.test(t)?false:o(t);const vv=new EventTarget();vv.height=innerHeight;vv.scale=1;Object.defineProperty(window,'visualViewport',{value:vv});window.tecla=h=>{vv.height=innerHeight-h;vv.dispatchEvent(new Event('resize'))}")
    g = x.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto('http://localhost:8765/conversa/#' + c); g.check('#ac'); g.tap('#come'); g.wait_for_selector('.m.perg'); g.wait_for_timeout(700)
    g.tap('#tx'); g.evaluate('tecla(300)'); g.wait_for_timeout(300); cx = g.locator('#escreve').bounding_box(); H = g.evaluate('innerHeight'); ok('campo fica acima do teclado', cx['y'] + cx['height'] <= H - 300, (cx, H)); ok('topo à vista', g.locator('#topo').bounding_box()['y'] == 0); ul = g.locator('.m').last.bounding_box(); ok('última pergunta à vista', ul['y'] + ul['height'] <= cx['y'], (ul, cx)); g.screenshot(path=D + '/i1.png')
    g.fill('#tx', 'Hugo da Silva Teste'); g.tap('#btVai'); g.wait_for_timeout(1200); g.evaluate('tecla(0)'); g.wait_for_timeout(200); ok('volta ao tamanho', g.evaluate('document.body.offsetHeight===innerHeight'))
    g.tap('#btVai'); g.wait_for_timeout(2500); g.tap('#gOk'); g.wait_for_timeout(1500); ok('áudio recebido', g.locator('.m.aud [aria-label=Recebido]').count() == 1, g.inner_text('.m.aud .h') if g.locator('.m.aud').count() else 'sem áudio')
    m = [y for y in json.loads(api('abrir', {'c': c, 'idToken': 'adm'})[1])['msgs'] if y['t'] == 'audio']; t, u = api('baixar', {'c': c, 'n': m[0]['n'], 'idToken': 'adm'}) if m else ('', b''); ok('guardado como MP4', t == 'audio/mp4' and u[4:8] == b'ftyp', t); ok('sem erro', not er, er); b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(ruim > 0)
