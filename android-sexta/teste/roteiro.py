# Teste da Sexta-feira num Android de verdade (emulador): toca nos botões como uma pessoa
# e lê por dentro da página (DevTools) o endereço, o texto e os erros depois de cada toque.
import re, subprocess, time, os, json, urllib.request
import websocket  # pip install websocket-client
OUT = 'resultado'; os.makedirs(OUT, exist_ok=True)
REL = open(f'{OUT}/relatorio.txt', 'w')
def log(*a): s = ' '.join(str(x) for x in a); print(s); REL.write(s + '\n'); REL.flush()
def sh(c): return subprocess.run(c, shell=True, capture_output=True, text=True).stdout
def foto(n): sh(f'adb exec-out screencap -p > {OUT}/{n}.png')
def arvore(): sh('adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1'); return sh('adb shell cat /sdcard/ui.xml')
def cdp(method, params=None):
    p = pagina()
    if not p: return None
    try:
        w = websocket.create_connection(p['webSocketDebuggerUrl'], timeout=10, suppress_origin=True)
        w.send(json.dumps({'id': 7, 'method': method, 'params': params or {}}))
        while True:
            r = json.loads(w.recv())
            if r.get('id') == 7: w.close(); return r
    except Exception as e: log('  cdp erro:', e); return None
def toca(*textos, espera=3):
    # acha o botão pelo texto/rotulo na página e toca com um "dedo" de verdade (evento de toque)
    for t in textos:
        q = json.dumps(t.lower())
        r = js("(()=>{const q=" + q + ";const els=[...document.querySelectorAll('button,a,[data-act],summary,label,input')].filter(e=>e.offsetParent!==null);const e=els.find(e=>((e.getAttribute('aria-label')||'')+' '+e.textContent+' '+(e.placeholder||'')).toLowerCase().includes(q));if(!e)return null;e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
        if r:
            time.sleep(0.4)
            r = js("(()=>{const q=" + q + ";const els=[...document.querySelectorAll('button,a,[data-act],summary,label,input')].filter(e=>e.offsetParent!==null);const e=els.find(e=>((e.getAttribute('aria-label')||'')+' '+e.textContent+' '+(e.placeholder||'')).toLowerCase().includes(q));const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()") or r
            x, y = r
            for tp in ('mousePressed', 'mouseReleased'):
                cdp('Input.dispatchMouseEvent', {'type': tp, 'x': x, 'y': y, 'button': 'left', 'clickCount': 1})
            log('  tocou', repr(t)); time.sleep(espera); return True
    log('  NAO ACHOU NA PAGINA', textos); return False
def campo(tipo='text'):
    return toca('ou escreva', 'cole a chave', espera=1)
def escreve(t, enter=True):
    cdp('Input.insertText', {'text': t})
    if enter: js("(()=>{const f=document.activeElement&&document.activeElement.form;if(f)f.requestSubmit();return 1})()")
    time.sleep(5)
_ws = {}
def pagina():
    pid = sh('adb shell pidof app.hrsmart.sexta').split()
    if not pid: return None
    sh(f'adb forward tcp:9222 localabstract:webview_devtools_remote_{pid[0]}')
    try: lst = json.load(urllib.request.urlopen('http://127.0.0.1:9222/json', timeout=5))
    except Exception as e: log('  devtools:', e); return None
    pags = [p for p in lst if p.get('type') == 'page' and 'servico=1' not in p.get('url', '')]
    return pags[0] if pags else None
def js(expr):
    p = pagina()
    if not p: return None
    try:
        w = websocket.create_connection(p['webSocketDebuggerUrl'], timeout=10, suppress_origin=True)
        w.send(json.dumps({'id': 1, 'method': 'Runtime.evaluate', 'params': {'expression': expr, 'returnByValue': True, 'awaitPromise': True}}))
        while True:
            r = json.loads(w.recv())
            if r.get('id') == 1: w.close(); return r.get('result', {}).get('result', {}).get('value')
    except Exception as e: log('  js erro:', e); return None
ESPIAO = "if(!window._err){window._err=[];addEventListener('error',e=>_err.push('ERRO '+e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));addEventListener('unhandledrejection',e=>_err.push('PROMESSA '+(e.reason&&(e.reason.message||e.reason))));const ce=console.error;console.error=(...a)=>{_err.push('console '+a.join(' '));ce(...a)}};1"
def estado(n):
    foto(n)
    js(ESPIAO)
    v = js("JSON.stringify({url:location.href, nativo:!!window.SextaNativo, txt:document.body.innerText.replace(/\\s+/g,' ').slice(0,220), erros:(window._err||[]).splice(0), toasts:[...document.querySelectorAll('.toast')].map(t=>t.textContent)})")
    log(f'[{n}]', v)
def volta_app(): sh('adb shell am start -n app.hrsmart.sexta/.MainActivity'); time.sleep(4)

js(ESPIAO); estado('01-abriu')
toca('Ver com dados de exemplo', espera=12); estado('02-exemplo')
toca('Ligar microfone', espera=4); estado('03-orbe')
campo(); escreve('quem esta devendo'); estado('04-devendo')
toca('Cobrar', espera=6); estado('05-cobrar'); volta_app()
toca('Ajustes', espera=3); estado('06-ajustes')
sh("adb shell am broadcast -a clipper.set -e text x >/dev/null 2>&1"); toca('Colar', espera=2); estado('07-colar')
campo(); escreve('chave-de-teste', enter=False); toca('Salvar', espera=5); estado('08-salvar')
toca('Liberar bateria', espera=4); foto('09-bateria'); volta_app()
toca('Escolher o arquivo', 'Trocar arquivo', espera=4); foto('10-ppn'); volta_app()
for i in range(12):   # o ouvido copia os modelos na primeira vez
    st = json.loads(js("SextaNativo.status()") or '{}'); av = sh('adb shell dumpsys notification --noredact | grep -A25 "app.hrsmart.sexta" | grep -m1 "android.text"').strip()
    if st.get('ouvindo') and 'Diga' in av: break
    time.sleep(5)
OUVIU = bool(st.get('ouvindo') and not st.get('erro') and 'Diga' in av); log('[ouvido]', st, av); log('OUVIDO', 'OK' if st.get('ouvindo') and not st.get('erro') and 'Diga' in av else 'FALHOU')
js("SextaNativo.cadastrarVoz()"); time.sleep(12); estado('10b-cadastro'); js("SextaNativo.cancelarVoz()"); time.sleep(4); estado('10c-cancelou')
toca('Resumo', espera=3); estado('11-resumo')
sh('adb shell am force-stop app.hrsmart.sexta'); sh('adb shell pm clear app.hrsmart.sexta'); sh('adb shell pm grant app.hrsmart.sexta android.permission.RECORD_AUDIO')
volta_app(); time.sleep(12); estado('12-inicio-limpo')
toca('Entrar com Google', espera=15); foto('13-login'); log('[13] tela do login aberta (foto)')
sh(f'adb logcat -d > {OUT}/logcompleto.txt; grep -E "SextaWeb|Sexta |AndroidRuntime|chromium" {OUT}/logcompleto.txt | tail -300 > {OUT}/log.txt; rm {OUT}/logcompleto.txt')
import sys; caiu = 'FATAL EXCEPTION' in open(f'{OUT}/log.txt', errors='ignore').read(); log('RESULTADO', 'FALHOU' if caiu or not OUVIU else 'OK')
REL.close()
sys.exit(1 if caiu or not OUVIU else 0)   # com falha, nada é publicado
