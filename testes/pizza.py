# Pizzaria no Pedido Certo: do celular do cliente até a comanda, pelo caminho de verdade (toques), nas duas regras de preço.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/pizza.py [pasta dos prints]
import sys,re
from playwright.sync_api import sync_playwright
P=sys.argv[1] if len(sys.argv)>1 else None; ruim=0; U='http://localhost:8765/pedidocerto/index.html?loja=italiana&sistema'
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,H,cs in((390,844,'dark'),(1366,768,'light')):
        n=f'{W}'; c=b.new_context(viewport={'width':W,'height':H},color_scheme=cs,is_mobile=W<900,has_touch=W<900,service_workers='block',locale='pt-BR',timezone_id='America/Bahia',reduced_motion='reduce'); c.add_init_script("localStorage.setItem('hr_voz','0')"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U); g.wait_for_timeout(2200)
        g.evaluate("document.querySelector('#mo-capa')?.remove();document.documentElement.classList.remove('mo-on');SS.setItem('pc_dono','1');setView('cliente')")
        def foto(x):
            if P: g.wait_for_timeout(500); g.screenshot(path=f'{P}/{n}-{x}.png')
        for regra,certo in(('media',60.5+8-8),('maior',63.0)):   # G (22 a mais) + Calabresa 28 e Portuguesa 33 + borda 8
            g.evaluate("r=>{S.loja.regraSabor=r;ui.cli.cart=[];PCMonte.abrir(S.produtos.find(p=>p.monte==='pizza'),'cli')}",regra); g.wait_for_timeout(300)
            g.get_by_role('button',name='G',exact=True).or_(g.get_by_role('radio',name='G',exact=True)).first.click()
            for s in('Calabresa','Portuguesa'): g.locator('.mt [data-mais]').filter(has_text=s).first.click(); g.wait_for_timeout(250)
            g.locator('.mt button').filter(has_text='Catupiry').last.click(); g.wait_for_timeout(300); foto('monta-'+regra); tela=g.inner_text('.mt [data-mt=por]')
            g.click('.mt [data-mt=por]'); g.wait_for_function('ui.cli.cart.length===1'); v=g.evaluate('itemTotal(ui.cli.cart[0])')
            diz(abs(v-certo)<.01 and f'{certo:.2f}'.replace('.',',') in tela,n,regra,'preço igual no botão e no carrinho',v,tela.replace('\n',' '))
            t=g.evaluate("juntaAd(ui.cli.cart[0].adics).map(a=>a.nome).join(' | ')"); diz(len(re.findall('borda',t,re.I))==1 and '1/2 Calabresa' in t and '1/2 Portuguesa' in t,n,regra,'comanda diz sabores e borda uma vez só:',t)
            g.evaluate('PCMonte.fechar()')
        diz(g.evaluate("juntaAd([{grupo:'Borda',nome:'Catupiry'}])[0].nome")=='Borda Catupiry',n,'borda sem o nome escrito também sai como borda')
        g.evaluate("ui.pn.tab='entregadores';setView('painel')"); g.wait_for_timeout(500); foto('entregadores')
        diz(min(g.eval_on_selector_all('.ent-l input','l=>l.map(e=>e.clientWidth)'))>=110,n,'nome e WhatsApp do entregador cabem'); diz(g.locator('.aj-smart').count()==1,n,'ajuda na tela de entregadores')
        diz(g.evaluate('document.documentElement.scrollWidth')<=W,n,'nada passa da largura'); diz(not er,n,'sem erro',er); c.close()
    b.close()
print('problemas:',ruim); sys.exit(1 if ruim else 0)
