# Abre a Sexta-feira num Android de teste, toca nos botões e guarda prints + erros da página.
import re, subprocess, time, os
OUT = 'resultado'; os.makedirs(OUT, exist_ok=True)
def sh(c): return subprocess.run(c, shell=True, capture_output=True, text=True).stdout
def foto(n): sh(f'adb exec-out screencap -p > {OUT}/{n}.png'); print('foto', n)
def arvore():
    sh('adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1'); return sh('adb shell cat /sdcard/ui.xml')
def toca(*textos, espera=3):
    x = arvore()
    for t in textos:
        for m in re.finditer(r'<node [^>]*?(?:text|content-desc)="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x):
            if t.lower() in m.group(1).lower():
                a, b, c, d = map(int, m.groups()[1:]); sh(f'adb shell input tap {(a+c)//2} {(b+d)//2}'); print('tocou', t); time.sleep(espera); return True
    print('NAO ACHOU', textos); return False
def escreve(t): sh("adb shell input text '" + t.replace(' ', '%s') + "'"); sh('adb shell input keyevent 66'); time.sleep(4)
def campo():
    m = re.search(r'class="android.widget.EditText"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', arvore())
    if m: a, b, c, d = map(int, m.groups()); sh(f'adb shell input tap {(a+c)//2} {(b+d)//2}'); time.sleep(1); return True
    print('SEM CAMPO'); return False
def volta_app(): sh('adb shell am start -n app.hrsmart.sexta/.MainActivity'); time.sleep(4)
foto('01-abriu')
toca('Ver com dados de exemplo', espera=12); foto('02-exemplo')
toca('Ligar microfone', espera=4); foto('03-orbe')
campo(); escreve('quem esta devendo'); foto('04-devendo')
toca('Cobrar', espera=6); foto('05-cobrar'); volta_app()
toca('Ajustes', espera=3); foto('06-ajustes')
campo(); sh("adb shell input text 'chave-de-teste'"); toca('Salvar', espera=4); foto('07-salvar')
toca('Liberar bateria', espera=4); foto('08-bateria'); volta_app()
toca('Sexta-feira', espera=2); toca('Resumo', espera=3); foto('09-resumo')
sh('adb shell am force-stop app.hrsmart.sexta'); sh('adb shell pm clear app.hrsmart.sexta'); sh('adb shell pm grant app.hrsmart.sexta android.permission.RECORD_AUDIO'); volta_app(); time.sleep(12); foto('10-inicio-limpo')
toca('Entrar com Google', espera=15); foto('11-login')
sh(f'adb logcat -d -s SextaWeb:V Sexta:V AndroidRuntime:E ActivityTaskManager:I > {OUT}/log.txt')
print(open(f'{OUT}/log.txt').read()[-6000:])
