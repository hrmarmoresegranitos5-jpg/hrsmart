# O Pedido Certo vai sozinho para a nuvem e para o Windows, então leva uma cópia de kit/abertura. Rodar depois de mexer lá (e depois de sobe-versao.py): python3 ferramentas/copia-abertura.py
import re, os, shutil
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(R); os.makedirs('pedidocerto/abertura', exist_ok=True)
ref = open('mercadinho/index.html').read()
V = {m[1]: m[2] for m in re.finditer(r'\.\./kit/abertura/([a-z-]+\.(?:css|js))\?v=(\d+)', ref)}
for f in V: shutil.copyfile(f'kit/abertura/{f}', f'pedidocerto/abertura/{f}')
for p in ('pedidocerto/index.html', 'pedidocerto/sw.js'):
    t = open(p).read(); n = re.sub(r'(abertura/)([a-z-]+\.(?:css|js))\?v=\d+', lambda m: f'{m[1]}{m[2]}?v={V.get(m[2], 1)}', t)
    if n != t: open(p, 'w').write(n)
print('copiados:', ', '.join(V))
