# Só no Windows (workflow sexta-ajudante.yml): o Ajudante de verdade, sem nada de mentira. Não testa bloquear, suspender nem reiniciar; desligar é cancelado na hora.
import base64, json, os, subprocess, sys, time, urllib.request, urllib.error, ctypes
os.makedirs('resultado', exist_ok=True); REL = open('resultado/relatorio.txt', 'w', encoding='utf-8'); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; t = f"{'ok  ' if c else 'ERRO'} {n} {'' if c else str(x)[:300]}"; print(t); REL.write(t + '\n'); REL.flush()
docs = os.path.join(os.path.expanduser('~'), 'Documents'); os.makedirs(docs, exist_ok=True); alvo = os.path.join(docs, 'Orçamento teste da Sexta.txt'); open(alvo, 'w', encoding='utf-8').write('')
P = subprocess.Popen([sys.executable, 'sexta/ajudante/sexta-ajudante.py']); time.sleep(4)
cod = subprocess.run([sys.executable, 'sexta/ajudante/sexta-ajudante.py', '--codigo'], capture_output=True, text=True).stdout.strip()
def vai(a, d={}, org='https://hrsmart.app.br', tok=None):
    r = urllib.request.Request(f'http://127.0.0.1:7457/{a}', json.dumps(d).encode(), {'Origin': org, 'X-Sexta-Token': tok or cod, 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=40))
    except urllib.error.HTTPError as e: return {'http': e.code}
r = vai('lista'); ok('ligou e respondeu', r.get('versao') == 2, r); ok('site de fora recusado', vai('lista', org='https://mau.com') == {'http': 403}); ok('código errado recusado', vai('lista', tok='x') == {'http': 401})
r = vai('controle', {'acao': 'estado'}); ok('estado do PC: ' + str(r.get('fala')), r.get('ok') and 'gigas' in r['fala'], r)
for a in ('volume_mais', 'volume_menos', 'mudo', 'tocar_pausar', 'proxima', 'anterior', 'rolar_baixo', 'proximo_slide', 'slide_anterior'): r = vai('controle', {'acao': a}); ok(a, r.get('ok'), r)
r = vai('controle', {'acao': 'brilho_mais'}); ok('brilho responde (esta máquina não tem tela com brilho)', r.get('ok') or 'brilho' in r.get('erro', ''), r)
r = vai('procurar', {'nome': 'orcamento sexta'}); ok('acha arquivo sem acento', [x['nome'] for x in r.get('arquivos', [])] == ['Orçamento teste da Sexta.txt'], r)
i = r['arquivos'][0]['id'] if r.get('arquivos') else ''; r = vai('abrir_arquivo', {'id': i}); ok('abre o arquivo', r.get('ok'), r); time.sleep(6)
u = ctypes.windll.user32; b = ctypes.create_unicode_buffer(300); u.GetWindowTextW(u.GetForegroundWindow(), b, 300); print('janela da frente:', b.value)
txt = 'Olá, Sexta-feira! Preço: R$ 99,90 à vista. Ação, você, põe.\nSegunda linha'
r = vai('digitar', {'texto': txt, 'espera': 1}); ok('digitou', r.get('ok'), r); time.sleep(1)
u.keybd_event(0x11, 0, 0, 0); u.keybd_event(0x53, 0, 0, 0); u.keybd_event(0x53, 0, 2, 0); u.keybd_event(0x11, 0, 2, 0); time.sleep(3)   # Ctrl+S
lido = open(alvo, encoding='utf-8').read().replace('\r', ''); ok('texto chegou certo, com acentos', lido.strip() == txt, repr(lido))
r = vai('ver_tela'); im = base64.b64decode(r.get('imagem', '')); open('resultado/tela.jpg', 'wb').write(im); ok(f'foto da tela ({len(im) // 1024} KB)', im[:2] == b'\xff\xd8' and len(im) > 5000, r.get('erro')); ok('não deixou a foto no PC', not [x for x in os.listdir(os.path.join(os.environ['APPDATA'], 'SextaAjudante')) if x.startswith('tela-')])
r = vai('controle', {'acao': 'print'}); ok('print salvo', r.get('ok') and os.listdir(os.path.join(os.path.expanduser('~'), 'Pictures', 'Sexta-prints')), r)
r = vai('abrir', {'nome': 'calculadora'}); ok('abre programa da lista', r.get('ok') or 'calc' in str(r), r)
for a in ('mostrar_area_de_trabalho', 'trocar_janela'): r = vai('controle', {'acao': a}); ok(a, r.get('ok'), r); time.sleep(1)
r = vai('controle', {'acao': 'desligar'}); time.sleep(1.5); c = subprocess.run(['shutdown', '/a'], capture_output=True, text=True); ok('desligar agenda e pode ser cancelado', r.get('ok') and c.returncode == 0, (r, c.returncode, c.stderr)); vai('controle', {'acao': 'cancelar_desligar'})
ok('comando inventado não roda', not vai('rodar', {'cmd': 'dir'}).get('ok')); P.terminate(); print('problemas:', ruim); REL.write(f'problemas: {ruim}\n'); REL.close(); sys.exit(bool(ruim))
