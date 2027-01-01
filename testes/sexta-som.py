# Sons do Sexta-feira: voz própria no aparelho (nunca a do Google), sem apito, valores e datas lidos direito, e no celular grava sem o ouvido do navegador.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-som.py [pasta: guarda as falas em .f32, 22050 Hz]
import sys, os, json, base64, re
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sxsom'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
VIGIA = """window.G=[];window.O=0;window.F=0;const sp=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{G.push(u.text)};const co=BaseAudioContext.prototype.createOscillator;BaseAudioContext.prototype.createOscillator=function(){O++;return co.call(this)};const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){F++;return st.apply(this,arguments)};"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
    def abre(ini='', **k):
        c = b.new_context(locale='pt-BR', timezone_id='America/Bahia', color_scheme='dark', service_workers='block', reduced_motion='reduce', **k); g = c.new_page(); g.er = []; g.pediu = []; g.on('pageerror', lambda e: g.er.append(str(e))); c.route('**/fonts.g*/**', lambda r: r.abort())
        def ia(r):
            j = json.loads(r.request.post_data); g.pediu.append((r.request.url, j)); aud = any('inlineData' in x for x in j['contents'][0]['parts']); r.fulfill(json={'candidates': [{'content': {'role': 'model', 'parts': [{'text': 'Sexta-feira, quem está devendo?' if aud else 'Certo.'}]}}]}) if 'tts' not in r.request.url else r.fulfill(status=429, json={'error': {}})
        c.route('**/generativelanguage.googleapis.com/**', ia); g.add_init_script(VIGIA + ini); g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('.nucleo-tela'); return g
    # o que ele lê
    g = abre(viewport={'width': 1366, 'height': 768}); L = g.evaluate("async l=>{const u=performance.getEntriesByType('resource').map(x=>x.name).find(x=>/sexta\\/js\\/voz\\.js/.test(x));const m=await import(u);return l.map(m.lido)}", ['R$\u00a01.250,50', 'R$ 60,00', 'R$ 1,00', 'vence 22/12', 'dia 01/01/2027', 'amanhã às 9h', 'às 15:30', '10% em 3x', 'da HR Smart'])
    ok('lê valores, datas e horas', L == ['1250 reais e 50 centavos', '60 reais', '1 real', 'vence 22 de dezembro', 'dia primeiro de janeiro de 2027', 'amanhã às 9 horas', 'às 15 e 30', '10 por cento em 3 vezes', 'da ága érre Smart'], L)
    g.fill('#txt', 'quem está devendo?'); g.press('#txt', 'Enter'); g.wait_for_timeout(300); ok('baixando a voz: não usa a do Google', g.evaluate('G.length') == 0)
    for _ in range(80):
        if g.evaluate("import(performance.getEntriesByType('resource').map(x=>x.name).find(x=>/sexta\\/js\\/voz\\.js/.test(x))).then(m=>m.vozPronta)"): break
        g.wait_for_timeout(500)
    g.wait_for_timeout(2600); f0 = g.evaluate('F'); g.fill('#txt', 'me dá um resumo'); g.press('#txt', 'Enter'); g.wait_for_function('n=>F>n', arg=f0, timeout=20000)
    ok('fala com a voz própria', True); ok('nem Google, nem apito', g.evaluate('G.length') == 0 and g.evaluate('O') == 0, g.evaluate('[G,O]')); g.wait_for_function("document.querySelector('#orb').className.includes('dorme')", timeout=30000); ok('terminou e voltou a esperar', True); ok('voz guardada no aparelho', g.evaluate("caches.open('hr-voz-1').then(c=>c.keys()).then(k=>k.length)") == 4); ok('sem erro', not g.er, g.er)
    if len(sys.argv) > 1:
        for i, t in enumerate(['Pronto, dei baixa em R$ 60,00 da Perfumaria, pago com perfume. Está tudo em dia.', 'Eu sou o Sexta-feira, da HR Smart. Abri a cobrança no WhatsApp com o Pix.', 'Hoje tem 3 cobranças. A mensalidade venceu dia 22/12. Quer que eu comece?']):
            r = g.evaluate("""async t=>{const u=performance.getEntriesByType('resource').map(x=>x.name).find(x=>/sexta\\/js\\/voz\\.js/.test(x)),m=await import(u),w=new Worker('/kit/voz/trabalhador.js?v=1',{type:'module'});const d=await new Promise(ok=>{w.onmessage=e=>e.data.id&&ok(e.data);w.postMessage({id:1,texto:m.lido(t)})});const b=new Uint8Array(d.som.buffer);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}""", t); open(f'{D}/fala{i}.f32', 'wb').write(base64.b64decode(r))
    # celular: toca, grava, entende, sem SpeechRecognition
    g = abre("localStorage.sx_ia_chave='x';window.SRN=0;window.webkitSpeechRecognition=window.SpeechRecognition=function(){SRN++;this.start=this.abort=()=>{}};", viewport={'width': 390, 'height': 844}, user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36', permissions=['microphone'])
    ok('celular: convida a falar', any(x in g.inner_text('.palco') for x in ('Toque no microfone e fale', 'Diga “Sexta-feira”', 'Toque na tela', 'Preparando o ouvido'))) ; g.wait_for_timeout(5000); g.screenshot(path=f'{D}/celular.png'); g.click('#orb'); g.wait_for_timeout(3500); ok('está ouvindo', 'ouve' in g.get_attribute('#orb', 'class'), g.get_attribute('#orb', 'class')); g.click('#orb'); g.wait_for_timeout(1500)
    a = [j for u, j in g.pediu if any('inlineData' in x for x in j['contents'][0]['parts'])]; w = base64.b64decode(a[0]['contents'][0]['parts'][0]['inlineData']['data']) if a else b''; ok('mandou o som gravado', w[:4] == b'RIFF' and len(w) > 40000, len(w)); ok('fez o pedido', 'quem está devendo' in g.inner_text('#log')); ok('não ligou o ouvido do navegador', g.evaluate('SRN') == 0); ok('celular sem apito', g.evaluate('O') == 0); ok('celular sem erro', not g.er, g.er)
    # sem internet, depois da primeira vez
    c = b.new_context(locale='pt-BR'); g = c.new_page(); g.add_init_script(VIGIA); g.goto('http://localhost:8765/sexta/?demo'); PR = "import(performance.getEntriesByType('resource').map(x=>x.name).find(x=>/sexta\\/js\\/voz\\.js/.test(x))).then(m=>m.vozPronta)"
    def pronta():
        for _ in range(60):
            if g.evaluate(PR): return True
            g.wait_for_timeout(500)
    g.wait_for_timeout(1500); g.reload(); pronta(); g.wait_for_timeout(1000); c.set_offline(True); g.reload(); ok('sem internet: a voz abre', pronta()); g.fill('#txt', 'me dá um resumo'); g.press('#txt', 'Enter'); g.wait_for_timeout(5000); ok('sem internet: fala', g.evaluate('F') > 0 and g.evaluate('G.length') == 0, g.evaluate('[F,G]'))
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
