# Sobe o ?v= de um arquivo e de todos os que o importam, até o index e o sw.js (com o CACHE). Uso, na raiz: python3 ferramentas/sobe-versao.py atelie/js/db.js [outros…]
import re, sys, os, subprocess
arqs = [f for f in subprocess.check_output(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], text=True).split('\n') if f.endswith(('.js', '.html', '.mjs', '.py')) and not f.startswith(('docs/', 'desktop-', 'ferramentas/'))]
R = re.compile(r'''(?P<q>["'`])(?P<u>[A-Za-z0-9_./-]+\.(?:js|css))\?v=(?P<v>\d+)''')
txt = {f: open(f, encoding='utf-8').read() for f in arqs}; fila = list(sys.argv[1:]); feitos = set(); caches = set()
def alvo(f, u):   # testes importam a partir da página do sistema: comparados só pelo que resolve de verdade
    return os.path.normpath(os.path.join(os.path.dirname(f), u))
while fila:
    a = os.path.normpath(fila.pop(0))
    if a in feitos: continue
    feitos.add(a); usos = [(f, int(m['v'])) for f in arqs for m in R.finditer(txt[f]) if alvo(f, m['u']) == a]
    if not usos: continue
    n = max(v for _, v in usos) + 1
    for f in {f for f, _ in usos}:
        txt[f] = R.sub(lambda m: f"{m['q']}{m['u']}?v={n}" if alvo(f, m['u']) == a else m[0], txt[f])
        if f.endswith('sw.js'): caches.add(f)
        elif f.endswith('.js'): fila.append(f)
    print(f'{a} → {n}  ({len({f for f, _ in usos})} arquivos)')
for f in caches: txt[f] = re.sub(r"(CACHE = '[a-z-]+-v)(\d+)", lambda m: m[1] + str(int(m[2]) + 1), txt[f], count=1); print('cache', f)
for f, t in txt.items():
    if open(f, encoding='utf-8').read() != t: open(f, 'w', encoding='utf-8').write(t)
