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
    # forno a lenha: aparece, some, não perde nem repete o pedido; liga/desliga; acompanhamento
    c=b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Bahia'); c.add_init_script("localStorage.setItem('hr_voz','0')"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U); g.wait_for_timeout(2200)
    g.evaluate("document.querySelector('#mo-capa')?.remove();document.documentElement.classList.remove('mo-on');SS.setItem('pc_dono','1');ui.view='cliente';setMesa('delivery')")
    def monta(): g.evaluate("PCMonte.abrir(S.produtos.find(p=>p.monte==='pizza'),'cli')"); g.locator('.mt [data-mais]').first.click(); g.wait_for_timeout(300); g.click('[data-mt=por]')
    g.evaluate("PCMonte.abrir(S.produtos.find(p=>p.monte==='pizza'),'cli')"); g.wait_for_timeout(120); g.locator('.mt [data-mais]').first.click(); g.wait_for_timeout(120); diz(g.evaluate("(()=>{const s=getComputedStyle(document.querySelector('.mt-prato .mt-b'));return ['none','1'].includes(s.scale)&&s.opacity==='1'})()"),'massa','tocar no sabor termina de abrir a massa na hora'); g.wait_for_timeout(1000); diz(not g.locator('.mt-bola,.mt-farinha,.mt-concha').count(),'massa','bolinha, farinha e concha somem'); diz(g.locator('.banc .fo-banc').count()==1 and g.locator('.mt-pa svg').count()==1,'massa','monta na bancada, em cima da pá'); g.locator('.mt-ex button').filter(has_text='Catupiry').last.click(); g.wait_for_timeout(200); diz(g.locator('.mt-bis').count()==1,'borda','bisnaga passa em volta'); g.wait_for_timeout(2300); diz(not g.locator('.mt-bis').count(),'borda','bisnaga some'); g.evaluate('PCMonte.fechar(true)')
    n='forno'; monta(); g.wait_for_selector('.fo-camada',timeout=4000); diz(g.evaluate('ui.cli.cart.length')==1,n,'item já está no pedido enquanto assa'); g.wait_for_selector('.cx-camada',timeout=16000); diz(not g.locator('.fo-camada').count(),n,'forno some e vem a caixa'); g.wait_for_selector('.mt.feito .mt-pe [data-mt=ver]',timeout=20000); diz(g.evaluate('ui.cli.cart.length')==1,n,'entrou uma vez só')
    # em tempo real (não com a animação parada): a fatia tem que estar à vista enquanto o queijo estica
    monta(); g.wait_for_selector('.fo-camada'); v=g.evaluate("()=>new Promise(r=>{const f=document.querySelector('.fo-fatia'),t=()=>{const a=f.isConnected&&f.getAnimations().find(a=>a.effect.getComputedTiming().duration>100);if(!f.isConnected)return r(['sumiu']);if(a&&a.currentTime>3540&&a.currentTime<3700){const s=getComputedStyle(f);return r([s.opacity,parseFloat((s.translate||'0 0').split(' ')[1])>20,getComputedStyle(document.querySelector('.fo-ban')).zIndex])}requestAnimationFrame(t)};t()})"); diz(v==['1',True,'5'],n,'fatia aparece e puxa o queijo',v); g.wait_for_selector('.mt.feito .mt-pe [data-mt=ver]',timeout=20000); g.evaluate('ui.cli.cart.length=1')
    monta(); g.wait_for_selector('.fo-camada'); g.mouse.click(200,400); g.wait_for_selector('.cx-camada',timeout=900); diz(True,n,'um toque pula o forno'); g.wait_for_selector('.mt.feito .mt-pe [data-mt=ver]',timeout=20000)
    monta(); g.wait_for_selector('.fo-camada'); g.keyboard.press('Escape'); g.wait_for_timeout(8500); diz(g.evaluate('ui.cli.cart.length')==3 and not g.locator('.fo-camada,.mt').count(),n,'fechar no meio não perde nem trava')
    g.evaluate("S.loja.modulos={...Object.fromEntries(MODS_PC.map(x=>[x[0],modOn(x[0])])),forno:false}"); monta(); g.wait_for_selector('.cx-camada',timeout=4000); diz(not g.locator('.fo-camada').count(),n,'desligado vai direto para a caixa'); g.wait_for_selector('.mt.feito'); g.evaluate("PCMonte.fechar(true);S.loja.modulos.forno=true"); diz(g.evaluate("MODS_PC.some(m=>m[0]==='forno')"),n,'está na lista de funções')
    g.evaluate("()=>{const z=S.produtos.find(p=>p.monte==='pizza');S.pedidos.push({id:5100,tipo:'delivery',modo:'entrega',em:now(),cliente:{nome:'Exemplo',tel:'74900000001',bairro:'Centro',rua:'',consentimento_em:now()},taxa:4,pag:'Dinheiro',pago:false,desc:0,cupom:'',etapa:'recebido',itens:[{...PCMonte.refaz(z,{qtd:1,adics:[{grupo:'Tamanho',nome:'G'},{grupo:'Sabores',nome:'Calabresa',op:'Calabresa'}]}),status:'novo'}]});ui.cli.del=5100;render()}")
    for js,e in(('0','recebido'),("q.aceito=now();q.itens[0].status='preparo'",'producao'),("q.itens[0].status='pronto'",'pronto'),("q.itens[0].status='entregue';q.etapa='saiu'",'saiu'),("q.etapa='entregue'",'entregue')):
        g.evaluate("()=>{const q=S.pedidos.find(p=>p.id===5100);"+js+";save();render()}"); g.wait_for_timeout(500); diz(g.locator(f'.fo-ac[data-forno={e}] .fo-tela > *').count()>0,n,'acompanhamento mostra:',e)
    diz(g.evaluate("(()=>{const e=PCMonte.prato(S.pedidos.find(p=>p.id===5100).itens[0]);return !!e&&e.querySelectorAll('img').length>4})()"),n,'acompanhamento usa os sabores do pedido')
    diz(g.evaluate("MODS_PC.some(m=>m[0]==='fornosom')"),n,'som tem liga/desliga'); g.evaluate("ui.cli.del=5100"); monta(); g.wait_for_selector('.fo-som'); g.click('.fo-som'); diz(g.locator('.fo-camada').count()==1 and g.evaluate("localStorage.getItem('pc_forno_som')")=='0' and g.get_attribute('.fo-som','aria-label')=='Ligar o som',n,'botão desliga o som sem pular e fica guardado'); g.wait_for_selector('.mt.feito .mt-pe [data-mt=ver]',timeout=20000); diz(g.locator('.fo-camada').count()==0,n,'termina depois do botão'); g.evaluate("PCMonte.fechar(true);S.loja.modulos.fornosom=false"); monta(); g.wait_for_selector('.fo-camada'); diz(not g.locator('.fo-som').count(),n,'som desligado pela loja não mostra botão'); g.evaluate("PCMonte.fechar(true);ui.cli.del=5100;render()")
    g.evaluate("for(let i=0;i<30;i++)render()"); g.wait_for_timeout(300); diz(g.locator('.fo-ac .fo-tela').count()==1,n,'redesenhar a tela não duplica a cena')
    g.evaluate("async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready}"); g.reload(); g.wait_for_timeout(2500); c.set_offline(True); g.reload(); g.wait_for_timeout(2500); diz(g.evaluate('!!window.PCForno'),n,'funciona sem internet'); diz(not er,n,'sem erro',er); c.close()
    b.close()
print('problemas:',ruim); sys.exit(1 if ruim else 0)
