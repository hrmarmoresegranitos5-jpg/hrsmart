# No navegador do celular: diz "Sexta-feira, quem está devendo?" no microfone e ele atende sozinho, sem o ouvido do Chrome; frase comum não acorda.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-ouvido.py [pasta dos prints] · a fala sai da voz de kit/voz
import sys, os, json, base64, wave, array
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sxouv'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36'
def grava(b, texto, arq, antes=9):
    g = b.new_page(); g.goto('http://localhost:8765/sexta/manifest.json'); r = g.evaluate("""async t=>{const w=new Worker('/kit/voz/trabalhador.js?v=1',{type:'module'});const d=await new Promise(ok=>{w.onmessage=e=>e.data.id&&ok(e.data);w.postMessage({id:1,texto:t})});const b=new Uint8Array(d.som.buffer);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}""", texto); f = array.array('f'); f.frombytes(base64.b64decode(r)); g.close()
    w = wave.open(arq, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes(array.array('h', [0] * 22050 * antes + [int(max(-1, min(1, x * .7)) * 32767) for x in f] + [0] * 22050 * 20).tobytes()); w.close()
with sync_playwright() as p:
    b = p.chromium.launch(); grava(b, 'Sexta-feira, quem está devendo?', f'{D}/chama.wav'); grava(b, 'Na segunda-feira eu vou na padaria comprar pão.', f'{D}/outra.wav'); grava(b, 'Sexta-feira, cadastra um cliente novo.', f'{D}/ia.wav'); b.close()
    def cena(arq):
        b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', f'--use-file-for-fake-audio-capture={arq}%noloop', '--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, user_agent=UA, locale='pt-BR', timezone_id='America/Bahia', color_scheme='dark', service_workers='block', permissions=['microphone']); g = c.new_page(); g.er = []; g.aud = []; g.on('pageerror', lambda e: g.er.append(str(e))); c.route('**/fonts.g*/**', lambda r: r.abort())
        def ia(r):
            if 'tts' in r.request.url: return r.fulfill(status=429, json={})
            j = json.loads(r.request.post_data); a = [x for x in j['contents'][0]['parts'] if 'inlineData' in x]; g.aud.extend(a); r.fulfill(json={'candidates': [{'content': {'role': 'model', 'parts': [{'text': 'Sexta-feira, quem está devendo?' if a else 'Certo.'}]}}]})
        c.route('**/generativelanguage.googleapis.com/**', ia); g.add_init_script("localStorage.sx_ia_chave='x';window.SRN=0;window.O=0;window.SpeechRecognition=window.webkitSpeechRecognition=function(){SRN++;this.start=this.abort=()=>{}};const co=BaseAudioContext.prototype.createOscillator;BaseAudioContext.prototype.createOscillator=function(){O++;return co.call(this)}")
        g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('.nucleo-tela'); return b, g
    b, g = cena(f'{D}/chama.wav'); g.wait_for_timeout(7500); tx = g.inner_text('.palco'); ok('liga sozinho e convida pelo nome', 'Diga “Sexta-feira”' in tx, tx[:200]); g.screenshot(path=f'{D}/1-espera.png'); ok('nada sai do celular antes do nome', not g.aud)
    for _ in range(40):
        if g.locator('.msg.sx').count(): break
        g.wait_for_timeout(400)
    ok('ouviu o nome e o pedido na mesma frase, sem mandar o som para a internet', not g.aud and 'quem está devendo' in g.inner_text('#log').lower(), g.inner_text('#log')[:200]); ok('respondeu', 'Moda Alinhada' in g.inner_text('#log')); g.screenshot(path=f'{D}/2-respondeu.png'); ok('sem o ouvido do Chrome e sem apito', g.evaluate('SRN+O') == 0); g.wait_for_timeout(6000); g.evaluate("document.querySelector('[data-act=ir][data-v=ajustes]').click()"); tt = g.inner_text('#tempoTx'); ok('mede a demora', 'Última resposta' in tt, tt); print('    ', tt); g.evaluate("document.querySelector('[data-in=sons]').click()"); g.wait_for_timeout(1800); ok('sons discretos ligam', g.evaluate('O') > 0); g.locator('#tempoTx').scroll_into_view_if_needed(); g.evaluate('scrollBy(0,120)'); g.wait_for_timeout(300); g.screenshot(path=f'{D}/3-ajustes.png'); ok('sem erro', not g.er, g.er); b.close()
    b, g = cena(f'{D}/ia.wav'); g.wait_for_timeout(18000); ok('pedido diferente vai para a IA', len(g.aud) == 1, len(g.aud)); b.close()
    b, g = cena(f'{D}/outra.wav'); g.wait_for_timeout(17000); ok('frase comum não acorda nem sai do celular', not g.aud and not g.locator('.msg').count(), g.inner_text('#log')); g.evaluate("document.querySelector('[data-act=ir][data-v=ajustes]').click()"); g.evaluate("document.querySelector('[data-in=ouvir]').click()"); g.wait_for_timeout(400); ok('desliga em Ajustes', g.evaluate("localStorage.sx_nome") == '0'); ok('sem erro', not g.er, g.er); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
