# Antes e agora: acha os lugares que mudaram, aproxima neles e aponta. Uso: servidor na 8765 e python3 testes/troca-lugares.py
import sys
from playwright.sync_api import sync_playwright
ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
JS = """async ([w, h, mud]) => { const { achaTroca } = await import('/sexta/js/troca.js'); const faz = async m => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#223'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (const [a, b, l, t] of m) x.fillRect(a, b, l, t); const i = new Image(); i.src = c.toDataURL('image/jpeg', .7); await i.decode(); return i; }; return achaTroca(await faz([]), await faz(mud)); }"""
with sync_playwright() as p:
    g = p.chromium.launch().new_page(); g.goto('http://localhost:8765/sexta/?demo')
    r = g.evaluate(JS, [780, 1688, [[60, 500, 200, 120], [500, 500, 200, 120]]]); ok('dois lugares separados', r and len(r['l']) == 2, r); ok('recorte pega os dois', r['x'] <= 60 / 780 and r['x'] + r['w'] >= 700 / 780 and r['y'] <= 500 / 1688 and r['y'] + r['h'] >= 620 / 1688 and r['h'] < .5, r)
    r = g.evaluate(JS, [1366, 768, [[1200, 40, 100, 40]]]); ok('botão no canto do notebook: aproxima', r and r['w'] < .5 and r['x'] + r['w'] <= 1.001 and len(r['l']) == 1, r)
    ok('nada mudou: mostra inteira', g.evaluate(JS, [780, 1688, []]) is None); ok('mudou tudo: mostra inteira', g.evaluate(JS, [780, 1688, [[0, 0, 780, 1688]]]) is None)
    r = g.evaluate(JS, [780, 1688, [[40 + 180 * (k % 4), 200 + 300 * (k // 4), 90, 90] for k in range(12)]]); ok('muitos pedacinhos: não aponta', not r or r['l'] == [], r)
print('problemas:', ruim); sys.exit(bool(ruim))
