# Põe as falas das apresentações da Sexta-feira em midia/roteiro-sexta.json. O robô "Gerar voz" grava os mp3 (ramo midia-voz), que vão para sexta/voz (com lista.json).
# Uso, na raiz: python3 -m http.server 8765 e python3 ferramentas/falas-sexta.py
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.goto('http://localhost:8765/sexta/apresentar.html?s=barbearia')
    novas = g.evaluate("""async()=>{const [a,d,v]=await Promise.all(['apresenta','apresenta-dados','voz'].map(x=>import(`./js/${x}.js?t`)));return Object.values(d.SISTEMAS).flatMap(s=>a.roteiro(s,true)).map(c=>[v.codigo(v.paraFala(c.fala)),v.paraFala(c.fala)])}"""); b.close()
A = 'midia/roteiro-sexta.json'; r = json.load(open(A, encoding='utf-8')); r['falas'] = []; tem = {k for k, _ in r['falas']}; n = 0
for k, t in novas:
    if k not in tem: r['falas'].append([k, t]); tem.add(k); n += 1
json.dump(r, open(A, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(n, 'falas novas de', len({k for k, _ in novas}))
