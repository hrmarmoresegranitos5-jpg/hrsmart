# A abertura vira o app: a logo voa até o topo e a tela sobe, sem deixar nada fora do lugar. Uso: servidor na raiz (8765) e python3 testes/abertura-entra.py
import sys
from playwright.sync_api import sync_playwright
U = 'http://localhost:8765/'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
S = {'atelie': ('atelie/index.html?demo', 1), 'marmoraria': ('marmoraria/index.html?demo', 1), 'unhas': ('unhas/index.html?demo', 1), 'barbearia': ('barbearia/index.html?demo', 1), 'mercadinho': ('mercadinho/index.html?demo', 1), 'dono': ('mercadinho/dono/index.html?demo', 1), 'painel': ('painel/index.html?demo', 0), 'celulares': ('celulares/index.html?demo', 0), 'pedidocerto': ('pedidocerto/index.html?ramo=pizzaria#v=caixa', 0)}
CONTA = "(()=>{window.__a=[];window.__fora=0;const oa=Element.prototype.animate;Element.prototype.animate=function(k,o){const a=oa.call(this,k,o);if(document.querySelector('.ab-entra')){a.pause();__a.push([this,a])}return a}})()"
ONDE = "()=>[...document.querySelectorAll('#barra,#pilula,#bottomNav,.navbaixo,#demo,#demo button,#topo,.topo,#lado,.lateral,.d-nav,.d-topo,#nav')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width)].join()}).join(' ')"
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, (u, voa) in S.items():
        for w, h in ((390, 844), (1366, 768)):
            c = b.new_context(viewport={'width': w, 'height': h}, color_scheme='dark', locale='pt-BR', service_workers='block'); c.route('**/firebase-*.js', lambda r: r.abort() if 'gstatic' in r.request.url else r.continue_()); c.add_init_script(CONTA + (";localStorage.setItem('mc_marca',JSON.stringify({nome:'Mercadinho Modelo',cor:'#3ecf8e'}));" if n == 'dono' else '')); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(U + u)
            try: g.wait_for_selector('.en-logo', state='attached', timeout=9000)
            except Exception: ok(f'{n} {w}: a passagem acontece', False); c.close(); continue
            g.evaluate("__a.forEach(x=>{const t=x[1].effect.getComputedTiming();x[1].currentTime=t.delay+t.duration-1})"); fim = g.evaluate(ONDE); al = g.evaluate("()=>{const v=document.querySelector('.en-logo').getBoundingClientRect();return [v.left+v.width/2,v.top+v.height/2,v.width]}"); k = g.evaluate("__a.length")
            g.evaluate("__a.forEach(x=>x[1].cancel())"); g.wait_for_timeout(1000); real = g.evaluate(ONDE); ok(f'{n} {w}: nada pula quando a animação acaba', fim == real, (fim, real)); ok(f'{n} {w}: partes da tela sobem', k >= 6, k)
            if voa:
                q = g.evaluate("()=>{const e=[...document.querySelectorAll('#topo .logo,#lado .lj .logo,#marca img,.login-logo,.caixa-login .marca img,.d-logo')].map(x=>x.getBoundingClientRect()).find(r=>r.width>12);return q=q=>0,[e.left+e.width/2,e.top+e.height/2,e.width]}".replace('q=q=>0,', '')); ok(f'{n} {w}: a logo pousa no lugar', all(abs(a - z) < 4 for a, z in zip(al, q)), (al, q))
            ok(f'{n} {w}: não sobra nada por cima', g.evaluate("!document.querySelector('.ab,.en-logo,.en-onda')")); ok(f'{n} {w}: sem erro', not er, er); c.close()
    g = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce', service_workers='block').new_page(); g.goto(U + 'atelie/index.html?demo'); g.wait_for_timeout(2500); ok('reduzir movimento: entra direto', g.evaluate("!document.querySelector('.ab,.en-logo')")); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
