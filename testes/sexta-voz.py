# Voz da Sexta-feira: fala gravada, voz natural, volta para a do aparelho quando falha ou passa do limite, e a esfera seguindo o som.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-voz.py [pasta dos prints]
import sys, os, json, base64, math, struct
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/vz'; os.makedirs(D, exist_ok=True); ruim = 0; U = 'http://localhost:8765/sexta/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
PCM = base64.b64encode(b''.join(struct.pack('<h', int(12000 * math.sin(i * .06))) for i in range(24000))).decode(); MP3 = open('kit/apresentacao/voz/d6fe152b.mp3', 'rb').read()
VOZ = """window.__fala=[];window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(u){__fala.push(u.text);setTimeout(()=>u.onend&&u.onend(),80)}}});
window.__tocou=0;const S=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){__tocou++;return S.apply(this,a)};"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); modo = ['bom']; pedidos = []
    def ia(r):
        u = r.request.url; pedidos.append(u)
        if 'tts' not in u: return r.fulfill(status=500, json={})
        if modo[0] == 'limite': return r.fulfill(status=429, json={})
        if modo[0] == 'novo' and '3.8' in u: return r.fulfill(status=404, json={})
        cru = base64.b64decode(PCM); meio = len(cru) // 4 * 2; r.fulfill(status=200, content_type='text/event-stream', body=''.join('data: ' + json.dumps({'candidates': [{'content': {'parts': [{'inlineData': {'mimeType': 'audio/L16;codec=pcm;rate=24000', 'data': base64.b64encode(x).decode()}}]}}]}) + '\r\n\r\n' for x in (cru[:meio], cru[meio:])))
    def nova(chave='k', w=390, antes=''):
        c = b.new_context(viewport={'width': w, 'height': 844}, color_scheme='dark', locale='pt-BR', service_workers='block'); c.add_init_script(VOZ + (f"localStorage.sx_ia_chave='{chave}';" if chave else '') + antes); c.route('**/generativelanguage.googleapis.com/**', ia); c.route('**/fonts.g*/**', lambda r: r.abort())
        g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e))); g.goto(U + '?demo'); g.wait_for_selector('#txt'); return g
    def fala(g, q=700): g.evaluate("document.querySelector('[data-act=ir][data-v=ajustes]').click()"); g.select_option('[data-in=vozIA]', 'Orus'); g.wait_for_timeout(q)
    g = nova(); fala(g); ok('voz natural toca aos poucos', g.evaluate('__tocou') == 2 and not g.evaluate('__fala.length'), g.evaluate('__fala')); g.screenshot(path=f'{D}/ajustes.png', full_page=True); n = len(pedidos); g.wait_for_timeout(900); g.select_option('[data-in=vozIA]', 'Algieba'); g.wait_for_timeout(500); g.select_option('[data-in=vozIA]', 'Orus'); g.wait_for_timeout(600); ok('frase repetida não gasta o limite', len(pedidos) == n + 1, len(pedidos) - n); ok('sem erro', not g.er, g.er); g.context.close()
    g = nova(antes="window.__f=0;const C=BaseAudioContext.prototype.createBiquadFilter;BaseAudioContext.prototype.createBiquadFilter=function(){__f++;return C.call(this)};"); fala(g); a = g.evaluate('__f'); g.evaluate("document.querySelector('[data-in=central]').click()"); g.wait_for_timeout(500); ok('som de central liga e desliga', a == 3 and g.evaluate('__f') == 3 and g.evaluate('__tocou') == 3, (a, g.evaluate('__f'), g.evaluate('__tocou'))); g.context.close()
    modo[0] = 'novo'; pedidos.clear(); g = nova(); fala(g); ok('modelo que saiu do ar: tenta o próximo', g.evaluate('__tocou') == 2 and len(pedidos) == 3, pedidos); g.context.close()
    modo[0] = 'limite'; pedidos.clear(); g = nova(); fala(g); ok('passou do limite: não usa a voz do Google', g.evaluate('__fala.length') == 0); g.select_option('[data-in=vozIA]', 'Algieba'); g.wait_for_timeout(400); ok('tenta os quatro e descansa 1 minuto', len(pedidos) == 4 and g.evaluate('__fala.length') == 0, pedidos); g.context.close()
    pedidos.clear(); g = nova(''); g.evaluate("document.querySelector('[data-act=ir][data-v=ajustes]').click()"); ok('sem chave: só a própria e a do aparelho', g.evaluate("[...document.querySelector('[data-in=vozIA]').options].map(o=>o.value).join()") == 'propria,aparelho'); g.evaluate("document.querySelector('[data-act=testarVoz]').click()"); g.wait_for_timeout(300); ok('e não usa a do Google', g.evaluate('__fala.length') == 0 and not pedidos); g.select_option('[data-in=vozIA]', 'aparelho'); g.wait_for_timeout(400); ok('a do aparelho só quando ele escolhe', g.evaluate('__fala.length') == 1); g.context.close()
    c = b.new_context(service_workers='block'); g = c.new_page(); g.goto(U + 'apresentar.html?s=barbearia'); r = g.evaluate("import('./js/voz.js?t').then(v=>[v.paraFala('Sou da HR Smart, fale com o Hangel. São 3 horas, a hora HRV'),v.paraFala('IA no PC')])"); ok('HR é agá erre, Hangel é Rangel', r == ['Sou da Agá Érre Smart, fale com o Rangel. São 3 horas, a hora HRV', 'i á no pê cê'], r); c.close()
    # app Android: a escuta espera a voz natural e volta no fim
    modo[0] = 'bom'; g = nova(antes="window.__n=[];window.SextaNativo=new Proxy({},{get:(t,k)=>k==='then'?undefined:(...a)=>{__n.push(k);return k==='status'?'{}':''}});"); g.evaluate("document.querySelector('[data-act=ir][data-v=ajustes]').click()"); g.select_option('[data-in=vozIA]', 'Orus'); g.wait_for_timeout(1900); n = [x for x in g.evaluate('__n') if x in ('ocupar', 'pronto', 'falar')]; ok('Android: ocupa, fala e libera', n == ['ocupar', 'pronto'], n); g.context.close()
    # apresentação com as falas gravadas
    c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); c.add_init_script(VOZ); cods = [k for k, _ in json.load(open('midia/roteiro-sexta.json'))['falas']]
    c.route('**/voz/lista.json', lambda r: r.fulfill(json=cods)); c.route('**/voz/*.mp3', lambda r: r.fulfill(body=MP3, content_type='audio/mpeg')); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
    fora = g.goto(U + 'apresentar.html?s=barbearia') and g.evaluate("(cods)=>Promise.all(['apresenta','apresenta-dados','voz'].map(x=>import(`./js/${x}.js?t`))).then(([a,d,v])=>Object.values(d.SISTEMAS).flatMap(s=>a.roteiro(s,true)).filter(c=>!cods.includes(v.codigo(v.paraFala(c.fala)))).map(c=>c.fala))", cods); ok('toda fala está no roteiro de gravação', not fora, fora)
    g.click('#go'); g.wait_for_timeout(1200); ok('apresentação usa a gravação', g.evaluate('__tocou') == 1 and not g.evaluate('__fala.length')); g.keyboard.press('ArrowRight'); g.wait_for_timeout(500); ok('trocar de cena troca a fala', g.evaluate('__tocou') == 2); g.wait_for_function("document.querySelector('.ap-palco').dataset.tipo==='tela'", timeout=15000); ok('passa sozinha quando a fala acaba', not er, er); c.close(); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
