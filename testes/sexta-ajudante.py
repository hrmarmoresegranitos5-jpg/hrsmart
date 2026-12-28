# Ajudante do PC sem Windows: teclas e programas são trocados por anotações. Confere código, origem, lista fechada de ações e busca de arquivos.
import importlib.util, json, os, sys, tempfile, threading, types, urllib.request, urllib.error, ctypes
T = tempfile.mkdtemp(); os.environ.update(APPDATA=T, HOME=T, USERPROFILE=T); feito = []; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:200])
class Anota:
    def __init__(s, n=''): s.n = n
    def __getattr__(s, k): return Anota(f'{s.n}.{k}')
    def __call__(s, *a): feito.append((s.n, a)); return 0
ctypes.windll = Anota('win'); os.startfile = lambda x: feito.append(('startfile', x))
sp = importlib.util.spec_from_file_location('aj', 'sexta/ajudante/sexta-ajudante.py'); m = importlib.util.module_from_spec(sp); sys.dont_write_bytecode = True; sp.loader.exec_module(m)
m.PORTA = 7999; m.subprocess = types.SimpleNamespace(Popen=lambda a, **k: feito.append(('popen', a)), run=lambda a, **k: types.SimpleNamespace(stdout='60\n'))
for n in ('Documents/Orçamento Padaria.pdf', 'Downloads/orcamento.exe', 'Documents/foto.jpg'): os.makedirs(os.path.dirname(f'{T}/{n}'), exist_ok=True); open(f'{T}/{n}', 'w').write('x')
cfg = m.carregar(); srv = m.ThreadingHTTPServer(('127.0.0.1', m.PORTA), m.Ajudante); threading.Thread(target=srv.serve_forever, daemon=True).start()
def vai(acao, d={}, tok=None, org='https://hrsmart.app.br'):
    r = urllib.request.Request(f'http://127.0.0.1:{m.PORTA}/{acao}', json.dumps(d).encode(), {'Origin': org, 'X-Sexta-Token': tok or cfg['codigo'], 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e: return {'http': e.code}
ok('site de fora é recusado', vai('lista', org='https://mau.com') == {'http': 403}); ok('código errado é recusado', vai('lista', tok='x') == {'http': 401}); ok('versão 2', vai('lista')['versao'] == 2)
for a in list(m.VK) + list(m.COMBO) + ['bloquear', 'suspender', 'desligar', 'reiniciar', 'cancelar_desligar', 'brilho_mais']: feito.clear(); r = vai('controle', {'acao': a}); ok(a, r['ok'] and (feito or 'brilho' in a), r)
ok('ação inventada não roda', not vai('controle', {'acao': 'format c:'})['ok'] and not vai('rodar', {'cmd': 'dir'})['ok'])
r = vai('procurar', {'nome': 'orcamento'})['arquivos']; ok('acha com e sem acento, e nunca programa', [x['nome'] for x in r] == ['Orçamento Padaria.pdf'], r)
feito.clear(); ok('abre o achado', vai('abrir_arquivo', {'id': r[0]['id']})['ok'] and feito[0][1].endswith('.pdf')); ok('não abre caminho solto', not vai('abrir_arquivo', {'id': 'C:/Windows/x.exe'})['ok'])
feito.clear(); ok('digita com acento', vai('digitar', {'texto': 'Olá\né'})['ok'] and sum('SendInput' in x[0] for x in feito) == 8, len(feito))
print('problemas:', ruim); sys.exit(bool(ruim))
