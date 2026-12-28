# Produto "Fotos na nuvem" (fotos/): usa o mesmo programa do ateliê, com nome, ícone e textos próprios. Gera index, convite, manifests e sw.js a partir de atelie/.
# Uso, na raiz, SEMPRE que mudar algo em atelie/: python3 ferramentas/gerar-fotos-app.py   (testes/fotos-app.py acusa se esqueceu)
import re, json, sys, os
L = lambda p: open(p, encoding='utf-8').read(); saida = {}
D = 'Tire a foto sem encher o celular, guarde na qualidade original e mande um álbum por link.'
def troca(s, l):
    for a, b in l:
        if a not in s: sys.exit('mudou em atelie/: ' + a[:90])
        s = s.replace(a, b)
    return s
s = troca(L('atelie/index.html'), [('data-app="atelie"', 'data-app="fotos"'), ('<meta charset="utf-8">', '<meta charset="utf-8"><script>window.HR_FOTOS = 1;</script>'), ('Sistema para ateliê · HR Smart', 'Fotos na nuvem · HR Smart'),
  ('Encomendas com medidas e provas, tecidos por metro, fotos na nuvem e posts prontos.', D), ('kit/previas/atelie.jpg', 'kit/previas/fotos.jpg'), ('<title>Ateliê · HR Smart</title>', '<title>Fotos na nuvem · HR Smart</title>'),
  ('apps/atelie-', 'apps/fotos-'), ('content="Ateliê"', 'content="Fotos"'), ('<b>Seu ateliê</b>', '<b>Fotos na nuvem</b>'), ('Entre para cuidar do seu ateliê.', 'Entre para ver suas fotos.'),
  ("sub: 'Seu sistema de ateliê'", "sub: 'Suas fotos na nuvem'"), ("'Ateliê Modelo'", "'Doce Modelo'"), ("sub: 'Costura sob medida e tecidos', cor: hex('#' + q.get('cor')) ? '#' + q.get('cor') : '#1a1512'", "sub: 'Fotos na nuvem', cor: hex('#' + q.get('cor')) ? '#' + q.get('cor') : '#8a4b2a'"), ("sub: 'Sistema para ateliê'", "sub: 'Fotos na nuvem'"), ("register('sw.js')", "register('sw.js')"), ('href="css/', 'href="../atelie/css/'), ('src="js/', 'src="../atelie/js/'), ('src="firebase-config.js', 'src="../atelie/firebase-config.js'), ('src="fotos-config.js', 'src="../atelie/fotos-config.js')])
saida['index.html'] = s
saida['convite.html'] = troca(L('atelie/convite.html'), [('convite do ateliê', 'convite do Fotos na nuvem'), ('Seu convite para o sistema do ateliê', 'Seu convite: Fotos na nuvem'), ('hrsmart.app.br/atelie/', 'hrsmart.app.br/fotos/')])
m = json.loads(L('atelie/manifest.json')); m.update(name='Fotos na nuvem', short_name='Fotos', description=D); m['icons'] = json.loads(json.dumps(m['icons']).replace('apps/atelie-', 'apps/fotos-')); n = ['Suas fotos', 'Mais fotos', 'Ajustes', 'No computador']
m['screenshots'] = [{**x, 'src': x['src'].replace('atelie-', 'fotos-'), 'label': n[i]} for i, x in enumerate(m['screenshots'])]; saida['manifest.json'] = json.dumps(m, ensure_ascii=False, indent=1) + '\n'
i = json.loads(L('atelie/manifest-ios.json')); i.update(hr_nome='Fotos', description=D, screenshots=m['screenshots'][:3]); saida['manifest-ios.json'] = json.dumps(i, ensure_ascii=False, indent=1) + '\n'
w = L('atelie/sw.js'); w = troca(w, [("CACHE = 'atelie-v", "CACHE = 'fotos-v"), ("startsWith('atelie-')", "startsWith('fotos-')"), ('apps/atelie-', 'apps/fotos-'), ("'Seu ateliê'", "'Fotos na nuvem'")])
w = re.sub(r'"\./([^"]+)"', lambda x: x[0] if re.match(r'index\.html|privacidade\.html|manifest', x[1]) else f'"../atelie/{x[1]}"', w); saida['sw.js'] = '// Gerado por ferramentas/gerar-fotos-app.py a partir de atelie/sw.js\n' + w
if '--confere' in sys.argv:
    mal = [k for k, v in saida.items() if not os.path.exists('fotos/' + k) or L('fotos/' + k) != v]; print('desatualizado: ' + ', '.join(mal) + ' (rode ferramentas/gerar-fotos-app.py)' if mal else 'fotos/ em dia com atelie/'); sys.exit(bool(mal))
for k, v in saida.items(): open('fotos/' + k, 'w', encoding='utf-8').write(v)
print('ok', len(saida))
