# App do dono: o QR da demonstração abre a loja e o ramo certos, também num aparelho que já tinha outro exemplo.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/dono-link.py [pasta dos prints]
import sys
from playwright.sync_api import sync_playwright
B='http://localhost:8765/mercadinho/'; ruim=0; P=sys.argv[1] if len(sys.argv)>1 else ''
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
def dono(g,u):
    g.goto(u); g.wait_for_timeout(2500)
    if g.locator('#btG').count(): g.click('#btG')
    try: g.wait_for_selector('.d-tit b',timeout=25000)
    except Exception: pass
    g.wait_for_timeout(1500); return g.inner_text('#app')
with sync_playwright() as p:
    b=p.chromium.launch(); cel=dict(viewport={'width':390,'height':844},service_workers='block',is_mobile=True,has_touch=True,color_scheme='dark',timezone_id='America/Bahia')
    links={}
    for n,q in (('padaria com nome','?demo&tipo=padaria&loja=Padaria%20da%20Ana'),('padaria','?demo&tipo=padaria'),('mercadinho','?demo')):
        c=b.new_context(**cel); g=c.new_page()
        g.route('**/js/app.js*',lambda r:r.fulfill(content_type='text/javascript',body=open('mercadinho/js/app.js').read()+'\n;window.T={linkDono,linkDonoDemo};'))
        g.goto(B+'index.html'+q); g.wait_for_timeout(2500); g.click('text=Entrar e testar'); g.wait_for_timeout(3000)
        a,d=g.evaluate('[T.linkDono(),T.linkDonoDemo()]'); links[n]=a; diz(a==d and a.count('?')==1 and '?demo' in a,n,'link',a); c.close()
    quer={'padaria com nome':('Padaria da Ana','na padaria'),'padaria':('Padaria Modelo','na padaria'),'mercadinho':('Mercadinho HR','no mercadinho')}
    for n,u in links.items():
        c=b.new_context(**cel); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        t=dono(g,u); diz(all(x in t for x in quer[n]) and not er,n,'aparelho novo',t[:40].replace('\n',' '),er)
        if P: g.wait_for_timeout(5000); g.screenshot(path=f"{P}/dono-{n.replace(' ','-')}.png")
        c.close()
    c=b.new_context(**cel); g=c.new_page()   # mesmo aparelho, um exemplo depois do outro
    for n in ('mercadinho','padaria com nome','padaria','mercadinho'):
        t=dono(g,links[n]); diz(all(x in t for x in quer[n]),n,'depois de outro exemplo',t[:40].replace('\n',' '))
    t=dono(g,B+'dono/index.html?demo&app=padaria'); diz('Padaria Modelo' in t,'?app=padaria também abre padaria')
print('Tudo certo' if not ruim else f'{ruim} problemas'); sys.exit(bool(ruim))
