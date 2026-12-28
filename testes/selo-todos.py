# Selo da HR com a versão em cada sistema: aparece no menu, está em dia, toque confere, versão nova entra ou é oferecida, cabe na tela, sem erro.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/selo-todos.py [pasta dos prints]
import sys, re
from playwright.sync_api import sync_playwright
B='http://localhost:8765/'; ruim=0; P=sys.argv[1] if len(sys.argv)>1 else ''
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a,flush=True)
L=[('barbearia','barbearia/','?demo','app'),('unhas','unhas/','?demo','app'),('olhar','unhas/','?demo&tipo=olhar','app'),('ateliê','atelie/','?demo','app'),('fotos','fotos/','?demo','app'),('marmoraria','marmoraria/','?demo','app'),('celulares','celulares/','?demo','cel'),('dono','mercadinho/dono/','?demo','dono'),('painel','painel/','?demo','painel')]
so=sys.argv[2].split(',') if len(sys.argv)>2 else None
VIS="[...document.querySelectorAll('[data-hrselo]')].find(e=>e.offsetParent&&e.getClientRects().length)"
with sync_playwright() as p:
    b=p.chromium.launch()
    for n,d,q,arq in L:
        if so and n not in so: continue
        H=open(d+'index.html').read(); R=re.compile(rf'(js/{arq}\.js\?v=)(\d+)'); V=int(R.search(H)[2])
        for w,h,cs in ((1366,768,'light'),(390,844,'dark')):
            ar={'v':V}; c=b.new_context(viewport={'width':w,'height':h},service_workers='block',color_scheme=cs,is_mobile=w<500,has_touch=w<500,timezone_id='America/Bahia'); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
            c.route(re.compile(re.escape('/'+d)+r'(index\.html)?(\?|$)'),lambda r:r.fulfill(content_type='text/html',body=R.sub(lambda m:m[1]+str(ar['v']),H,count=1)))
            g.goto(B+d+q); g.wait_for_timeout(4500)
            for t in ('Entrar e testar','Entrar com Google','Continuar com Google','Entrar e ver','Entrar com o Gmail','Ver a demonstração','#dEntrar'):
                e=g.locator(f'text={t}').first
                if e.count() and e.is_visible(): e.click(); g.wait_for_timeout(3500); break
            if arq=='dono' and not g.locator('.d-nav').count(): g.locator('.caixa-login button, #app button, button.btn-google').first.click(); g.wait_for_timeout(3500)
            g.evaluate("document.querySelectorAll('#hrt,#tour,.hrc,#abertura').forEach(e=>e.remove())"); m=n+(' celular' if w<500 else ' notebook')
            if not g.evaluate(f'!!{VIS}') and w<500:
                for s in ('[data-a="mais"]:visible','[data-mais]:visible','[data-v="mais"]:visible','[data-v="ajustes"]:visible','[data-act="ir"][data-v="mais"]:visible','[data-v="config"]:visible'):
                    if g.locator(s).count():
                        g.locator(s).last.click(); g.wait_for_timeout(900)
                        if g.evaluate(f'!!{VIS}'): break
            t=g.evaluate(f"({VIS})?.innerText"); 
            if not t: diz(False,m,'selo não apareceu',g.evaluate("location.hash+' '+document.body.innerText.slice(0,120)")); P and g.screenshot(path=f'{P}/st-{n}-{w}.png'); c.close(); continue
            g.evaluate(f"({VIS}).scrollIntoView({{block:'center'}})"); g.wait_for_timeout(300)
            diz(str(V) in t and 'HRLoja' in g.evaluate("typeof HRLoja.procura==='function'?'HRLoja':''"),m,t.strip()); cabe=g.evaluate(f"(()=>{{const r=({VIS}).getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth+1}})()"); diz(cabe,m,'cabe na tela'); P and g.screenshot(path=f'{P}/st-{n}-{w}.png')
            g.evaluate(f'({VIS}).click()'); g.wait_for_timeout(900); t=g.evaluate(f"({VIS})?.innerText"); diz('mais nova' in (t or ''),m,'toque confere:',t)
            ar['v']=V+1; g.wait_for_timeout(3200); g.evaluate(f'({VIS}).click()')
            try: g.wait_for_function(f"document.documentElement.innerHTML.includes('js/{arq}.js?v={V+1}')",timeout=25000); diz(True,m,'atualizou no toque')
            except Exception as x: diz(False,m,'não atualizou',g.evaluate(f"({VIS})?.innerText"))
            diz(not er,m,'sem erro',er[:2]); c.close()
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
