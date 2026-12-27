# Comanda impressa: caixa aceita, sai uma vez, bar e cozinha separados, falha avisa. Uso, na raiz: python3 -m http.server 8765 e python3 testes/comanda.py [pasta]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html?ramo='; D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
I="sessionStorage.setItem('pc_mostra_ok','1');sessionStorage.setItem('pc_dono','1');localStorage.setItem('pc_aviso_ok','1');sessionStorage.setItem('pc_quem_ok','1');window.__p=[];new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.tagName==='IFRAME'&&n.srcdoc)__p.push(n.srcdoc)}))).observe(document,{childList:true,subtree:true});"
PROG="window.__q=[];window.__falha='';window.PCImp={lista:async()=>[{nome:'Balcao'},{nome:'Bar'}],imprime:async o=>{__q.push(o);return __falha?{ok:false,erro:__falha}:{ok:true}}};"
NOVO="""([id,b,c])=>{const a=S.produtos.find(p=>p.setor==='bar'&&!p.grupos.length),k=S.produtos.find(p=>p.setor!=='bar'&&!p.grupos.length);if(mesaByN(5).status==='livre')abrirMesa(5);
  S.pedidos.push({id,tipo:'mesa',mesa:5,origem:'cliente',em:now(),itens:[...(b?[montaItem(a,b)]:[]),...(c?[montaItem(k,c)]:[])].map(i=>({...i,status:'novo'}))});save();render()}"""
txt=lambda g:g.evaluate("__p.map(h=>new DOMParser().parseFromString(h,'text/html').body.innerText.replace(/\\s+/g,' '))")
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    for cs in ('dark','light'):
        def abre(ramo='bar',ini=''):
            c=b.new_context(viewport={'width':1366,'height':768},service_workers='block',color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia'); c.add_init_script(I+ini); return c
        def pag(c,ramo='bar'):
            g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U+ramo); g.wait_for_timeout(1300); g.evaluate("S.loja.respeitarHorario=false;setView('caixa')"); return g
        foto=lambda g,n:D and (g.wait_for_timeout(600),g.screenshot(path=f'{D}/{cs}-{n}.png'))
        c=abre(); g=pag(c); g.evaluate("S.pedidos=[];save();render()"); g.click('text=Impressora: desligada'); foto(g,'ajuste-nav')
        g.locator('.impl input').first.click(); g.wait_for_timeout(300); diz(g.evaluate("impAuto()&&impCfg().sep"),cs,'bar: ligou, já separado'); g.evaluate("closeModal()")
        h=pag(c); h.wait_for_timeout(300) # segunda janela no mesmo computador
        g.evaluate(NOVO,[9001,2,1]); g.wait_for_timeout(500); diz(len(txt(g))+len(txt(h))==0,cs,'antes de aceitar não sai nada')
        g.click('.cmc.nv >> text=Aceitar'); g.wait_for_timeout(1800); t=txt(g)+txt(h)
        diz(len(t)==2 and 'COZINHA' in t[0] and 'Mais 2 itens no bar' in t[0] and 'BARMESA' in t[1] and 'Mais 1 item na cozinha' in t[1],cs,'aceitou: uma da cozinha e uma do bar, sem repetir com 2 janelas',t)
        g.evaluate("save();render()"); h.evaluate("render()"); g.wait_for_timeout(900); diz(len(txt(g)+txt(h))==2,cs,'não repete')
        g.evaluate(NOVO,[9002,0,1]); g.evaluate("cxAceita(9002)"); g.wait_for_timeout(1200); diz(len(txt(g)+txt(h))==3,cs,'só comida: só a da cozinha')
        g.evaluate("impGrava({faz:{coz:false,bar:true}})"); g.evaluate(NOVO,[9003,1,1]); g.evaluate("cxAceita(9003)"); g.wait_for_timeout(1500); t=txt(g)+txt(h); diz(len(t)==4 and 'BARMESA' in t[-1],cs,'aparelho do bar imprime só o bar')
        g.evaluate("impGrava({faz:{coz:true,bar:true},sep:false})"); g.evaluate(NOVO,[9004,1,1]); g.evaluate("cxAceita(9004)"); g.wait_for_timeout(1500); diz(len(txt(g)+txt(h))==5,cs,'sem separar: uma só')
        with c.expect_page() as w: g.evaluate("impGrava({sep:true});window.open_=open;impCozinha(9001)")
        w.value.wait_for_timeout(200); diz('COZINHA' in w.value.inner_text('body') and 'BAR' in w.value.inner_text('body'),cs,'reimprimir na mão: os dois papéis'); c.close()
        # programa do Windows (ponte simulada)
        c=abre(ini=PROG); g=pag(c); g.evaluate("S.pedidos=[];save();render()"); g.click('text=Impressora: desligada'); g.wait_for_timeout(400); g.locator('.impl input').first.click(); g.wait_for_timeout(200)
        g.select_option('#imp_bar','Bar'); g.select_option('#imp_coz','Balcao'); foto(g,'ajuste-prog'); g.set_viewport_size({'width':390,'height':844}); foto(g,'ajuste-390'); diz(g.evaluate("document.querySelector('#mbox').scrollWidth<=document.querySelector('#mbox').clientWidth"),cs,'janela sem sobra em 390'); g.set_viewport_size({'width':1366,'height':768}); g.evaluate("closeModal()")
        g.evaluate(NOVO,[9001,2,1]); g.evaluate("cxAceita(9001)"); g.wait_for_timeout(1500); q=g.evaluate("__q.map(o=>o.impressora+o.w)"); diz(q==['Balcao80','Bar80'],cs,'cada papel na sua impressora',q)
        g.evaluate("impConta(5)"); g.wait_for_timeout(200); diz(g.evaluate("__q.length===3&&__q[2].impressora===''"),cs,'conta sai direto, sem janela')
        g.evaluate("__falha='A impressora não respondeu.'"); g.evaluate(NOVO,[9002,1,1]); g.evaluate("cxAceita(9002)"); g.wait_for_timeout(1600)
        diz('2 comandas não saíram' in g.inner_text('.aviso[role=alert]'),cs,'falhou: o caixa vê'); foto(g,'falha')
        g.evaluate("__falha=''"); g.click('text=Imprimir de novo'); g.wait_for_timeout(1400); diz(g.locator('.aviso[role=alert]').count()==0 and g.evaluate("__q.length")==7,cs,'imprimir de novo resolve',g.evaluate("__q.length"))
        for w in (360,390,820): g.set_viewport_size({'width':w,'height':844}); g.wait_for_timeout(250); diz(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),cs,'caixa sem sobra',w)
        c.close()
    diz(not er,'sem erro',er)
print('Tudo certo' if not ruim else f'{ruim} problema(s)'); sys.exit(bool(ruim))
