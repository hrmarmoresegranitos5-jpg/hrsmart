# Atualização do sistema (kit/loja, regra 11): parado, entra sozinha; em uso, só avisa; na abertura já entra; botão no selo da HR; venda aberta não se perde.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/atualiza-sozinho.py [pasta dos prints]
import sys, re
from playwright.sync_api import sync_playwright
U='http://localhost:8765/mercadinho/index.html?demo&tipo=padaria&loja=Padaria%20Modelo'; ruim=0; P=sys.argv[1] if len(sys.argv)>1 else ''
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
HTML=open('mercadinho/index.html').read(); V=int(re.search(r'js/app\.js\?v=(\d+)',HTML)[1]); ar={'v':V}
with sync_playwright() as p:
    b=p.chromium.launch()
    def nova(w=1366,h=680,cs='light',pdv=True):
        ar['v']=V; c=b.new_context(viewport={'width':w,'height':h},service_workers='block',color_scheme=cs,is_mobile=w<500,has_touch=w<500,timezone_id='America/Bahia'); c.add_init_script("localStorage.setItem('mc_vivo','0');sessionStorage.setItem('mc_convite','1')"+(";localStorage.setItem('mc_pdv','1')" if pdv else '')); g=c.new_page(); g.er=[]; g.on('pageerror',lambda e:g.er.append(str(e)[:200]))
        c.route(re.compile(r'/mercadinho/(index\.html)?(\?|$)'),lambda r:r.fulfill(content_type='text/html',body=HTML.replace(f'js/app.js?v={V}',f"js/app.js?v={ar['v']}")))
        g.goto(U); g.wait_for_timeout(2000); g.click('text=Entrar e testar'); g.wait_for_selector('#scan',timeout=15000); g.wait_for_timeout(1500)
        if pdv: g.evaluate("sessionStorage.removeItem('mc_pdv_pausa')"); g.reload(); g.wait_for_selector('.pdvt',timeout=15000); g.wait_for_timeout(1500)
        return c,g
    ver=lambda g:int(g.evaluate('HRLoja.versao')); selo=lambda g:g.inner_text('[data-hrselo]:visible')
    c,g=nova(); g.evaluate('HRLoja._conf()'); g.wait_for_timeout(600); diz('atualizado' in selo(g) and str(V) in selo(g),'selo em dia:',selo(g))
    r=g.evaluate("(()=>{const e=[...document.querySelectorAll('[data-hrselo]')].find(e=>e.offsetParent).getBoundingClientRect();return e.right<=innerWidth&&e.bottom<=innerHeight})()"); diz(r,'selo cabe na tela do caixa'); P and g.screenshot(path=f'{P}/selo-pdv.png')
    g.click('[data-hrselo]:visible'); g.wait_for_timeout(700); diz('é a mais nova' in selo(g),'tocou sem versão nova:',selo(g))
    # em uso, com venda: só avisa
    g.evaluate("__S.produtos.find(x=>x.nome==='Coxinha').id"); g.click('.rap[title="Coxinha"]'); g.wait_for_timeout(300); n=g.evaluate('__S.carrinho.length'); ar['v']=V+1; g.evaluate('HRLoja._conf()'); g.wait_for_timeout(900)
    diz(ver(g)==V and n==1 and 'Atualizar' in selo(g) and g.is_visible('#hrlj-n'),'vendendo: não recarrega, só avisa'); P and g.screenshot(path=f'{P}/selo-nova.png')
    # parado: entra sozinha e a venda volta
    g.evaluate('HRLoja._par();HRLoja._conf()'); g.wait_for_function(f"window.HRLoja&&+HRLoja.versao==={V+1}",timeout=20000); g.wait_for_selector('#scan',timeout=15000); g.wait_for_timeout(1500)
    diz(g.evaluate('__S.carrinho.length')==1 and g.evaluate("document.body.classList.contains('modo-pdv')"),'parado: atualizou sozinho, venda e tela do caixa voltaram'); g.wait_for_timeout(1500); diz(ver(g)==V+1,'não fica recarregando em círculo'); diz(not g.er,'sem erro',g.er[:2]); c.close()
    # abriu e ninguém tocou: entra na hora
    c,g=nova(); ar['v']=V; g.reload(); g.wait_for_function('window.HRLoja&&HRLoja.versao'); ar['v']=V+1; g.wait_for_function(f"window.HRLoja&&+HRLoja.versao==={V+1}",timeout=15000); diz(True,'primeira abertura: já entra na versão nova'); c.close()
    # botão
    c,g=nova(); ar['v']=V+1; g.click('[data-hrselo]:visible'); g.wait_for_function(f"window.HRLoja&&+HRLoja.versao==={V+1}",timeout=20000); diz(True,'botão atualiza na hora'); c.close()
    # menu lateral e celular
    c,g=nova(pdv=False); g.wait_for_timeout(500); diz(g.evaluate("(()=>{const e=document.querySelector('.lateral [data-hrselo]').getBoundingClientRect();return e.width>50&&e.right<=document.querySelector('.lateral').getBoundingClientRect().right})()"),'selo no menu do notebook'); P and g.screenshot(path=f'{P}/selo-menu.png'); c.close()
    c,g=nova(390,844,'dark',False); g.evaluate("__S.op.papel='dono'"); g.click('.navbaixo [data-mais]'); g.wait_for_timeout(500); g.locator('.modal [data-hrselo]').scroll_into_view_if_needed(); g.wait_for_timeout(200); diz(g.is_visible('.modal [data-hrselo]'),'celular: selo no fim do menu Mais'); P and g.screenshot(path=f'{P}/selo-celular.png'); c.close()
    # service worker de verdade: a conferência não enche a memória
    c=b.new_context(); g=c.new_page(); g.goto('http://localhost:8765/mercadinho/index.html?demo&tipo=padaria'); g.evaluate("navigator.serviceWorker.ready.then(()=>0)"); g.reload(); g.wait_for_timeout(4000); g.evaluate("HRLoja._conf()"); g.wait_for_timeout(800)
    k=g.evaluate("caches.keys().then(k=>Promise.all(k.map(n=>caches.open(n).then(c=>c.keys())))).then(l=>l.flat().filter(r=>r.url.includes('nc=')).length)"); diz(k==0 and g.evaluate('!!navigator.serviceWorker.controller'),'conferir a versão não guarda cópia',k)
    c.set_offline(True); g.reload(); g.wait_for_timeout(2500); diz(g.locator('text=Entrar e testar').count()>0,'abre sem internet'); c.close(); b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
