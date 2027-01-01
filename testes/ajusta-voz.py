# Ajustar à minha voz: fala o nome 3 vezes (baixinho, com outra palavra no meio) e a certeza mínima muda; microfone mudo avisa. Uso: servidor na 8765, depois de testes/sexta-ouvido.py
import sys, os, wave, subprocess, array
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/av'; os.makedirs(D, exist_ok=True); ruim = 0; UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
def fala(b, t):
    import base64; g = b.new_page(); g.goto('http://localhost:8765/sexta/manifest.json'); r = g.evaluate("""async t=>{const w=new Worker('/kit/voz/trabalhador.js?v=1',{type:'module'});const d=await new Promise(ok=>{w.onmessage=e=>e.data.id&&ok(e.data);w.postMessage({id:1,texto:t})});const b=new Uint8Array(d.som.buffer);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}""", t); f = array.array('f'); f.frombytes(base64.b64decode(r)); g.close(); return [int(max(-1, min(1, x * .12)) * 32767) for x in f]
with sync_playwright() as p:
    b = p.chromium.launch(); nome, outra = fala(b, 'Sexta-feira.'), fala(b, 'Terça-feira.'); b.close(); z = [0] * 22050; s = z * 2 + nome + z * 2 + outra + z * 2 + nome + z * 2 + nome + z * 3
    for a, d in (('voz', s), ('mudo', z * 20)):
        w = wave.open(f'{D}/{a}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes(array.array('h', d).tobytes()); w.close()
    for a, wd, tema in (('voz', 390, 'dark'), ('voz', 360, 'light'), ('mudo', 390, 'dark')):
        b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', f'--use-file-for-fake-audio-capture={D}/{a}.wav', '--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport={'width': wd, 'height': 844}, device_scale_factor=2, user_agent=UA, has_touch=True, locale='pt-BR', color_scheme=tema, service_workers='block', permissions=['microphone']); fora = []; c.route('**/generativelanguage.googleapis.com/**', lambda r: (fora.append(1), r.fulfill(status=429, json={}))); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.add_init_script("localStorage.sx_ia_chave='x';localStorage.sx_ouvido_ok='1'"); g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('#testaNome:not([hidden])', timeout=30000); g.screenshot(path=f'{D}/{a}{wd}-0.png'); g.click('#testaNome'); g.wait_for_timeout(7000 if a == 'voz' else 18000); g.screenshot(path=f'{D}/{a}{wd}-1.png')
        if a == 'mudo': ok('microfone mudo avisa', 'Não chegou som' in g.inner_text('#tn'), g.inner_text('#tn')); b.close(); continue
        for _ in range(60):
            if 'Pronto.' in g.inner_text('#tnP'): break
            g.wait_for_timeout(400)
        t = g.inner_text('#tn'); g.screenshot(path=f'{D}/{a}{wd}-2.png'); ok(f'{wd}: três chamadas baixinhas ajustam', 'Pronto.' in t and .3 <= float(g.evaluate("localStorage.sx_limiar||'0'")) <= .75, t); ok(f'{wd}: durante o ajuste nada é mandado nem atendido', not fora and not g.locator('.msg').count()); ok(f'{wd}: cabe na tela', g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        g.click('.tn-r .pri'); g.wait_for_timeout(300); ok(f'{wd}: fecha e o botão some', not g.locator('#tn').count() and not g.locator('#testaNome').is_visible())
        for _ in range(60):
            if g.get_attribute('#orb', 'class').find('ouve') >= 0 or fora: break
            g.wait_for_timeout(200)
        ok(f'{wd}: depois do ajuste atende pelo nome', 'ouve' in g.get_attribute('#orb', 'class') or fora); ok(f'{wd}: sem erro', not er, er); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
