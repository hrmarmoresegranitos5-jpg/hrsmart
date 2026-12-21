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
def toca(*textos, espera=3):
    x = arvore()
    for t in textos:
        for m in re.finditer(r'<node [^>]*?(?:text|content-desc)="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x):
            if t.lower() in m.group(1).lower():
                a, b, c, d = map(int, m.groups()[1:]); sh(f'adb shell input tap {(a+c)//2} {(b+d)//2}'); log('  tocou', repr(t), 'em', (a+c)//2, (b+d)//2); time.sleep(espera); return True
    log('  NAO ACHOU NA TELA', textos); return False
def campo():
    m = re.search(r'class="android.widget.EditText"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', arvore())
    if m: a, b, c, d = map(int, m.groups()); sh(f'adb shell input tap {(a+c)//2} {(b+d)//2}'); time.sleep(1); return True
    log('  SEM CAMPO DE TEXTO'); return False
def escreve(t): sh("adb shell input text '" + t.replace(' ', '%s') + "'"); sh('adb shell input keyevent 66'); time.sleep(5)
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
toca('Colar', espera=2); estado('07-colar')
campo(); sh("adb shell input text 'chave-de-teste'"); toca('Salvar', espera=5); estado('08-salvar')
toca('Liberar bateria', espera=4); foto('09-bateria'); volta_app()
toca('Escolher o arquivo', 'Trocar arquivo', espera=4); foto('10-ppn'); volta_app()
toca('Resumo', espera=3); estado('11-resumo')
sh('adb shell am force-stop app.hrsmart.sexta'); sh('adb shell pm clear app.hrsmart.sexta'); sh('adb shell pm grant app.hrsmart.sexta android.permission.RECORD_AUDIO')
volta_app(); time.sleep(12); estado('12-inicio-limpo')
toca('Entrar com Google', espera=15); foto('13-login'); log('[13] tela do login aberta (foto)')
sh(f'adb logcat -d -s SextaWeb:V Sexta:V AndroidRuntime:E > {OUT}/log.txt')
REL.close()
